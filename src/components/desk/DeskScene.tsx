import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  ContactShadows, Environment, RoundedBox, useCursor, useGLTF, useTexture,
} from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, Noise, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { initClicks, playClick } from './clicks';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

RectAreaLightUniformsLib.init();

export const MONO = '"JetBrains Mono", monospace';
const go = (hash: string) => { window.location.hash = hash; };

// Sketchfab models (CC-BY, see public/models/CREDITS.md). Each item falls back to a
// stand-in shape if its file is missing, so the page works while models are being added.
const MODELS = {
  macMini: '/models/mac-mini.glb',
  macbook: '/models/macbook.glb',
  monitor: '/models/monitor-office.glb', // alt: /models/monitor-dell.glb
  mouse: '/models/mouse.glb',
};

// ---------- helpers ----------
function useCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[] = []) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function fillRound(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

class ModelBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Loads a glTF and scales it so its longest horizontal side is `width` metres, centred, sitting on y=0. */
function Fitted({ url, width, rotation = [0, 0, 0], tint, prepare, children }: {
  url: string; width: number; rotation?: [number, number, number]; tint?: string;
  prepare?: (g: THREE.Group) => void; children?: (height: number) => React.ReactNode;
}) {
  const { scene } = useGLTF(url);
  const { obj, height } = useMemo(() => {
    const inner = scene.clone(true);
    inner.rotation.set(...rotation);
    const g = new THREE.Group();
    g.add(inner);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      if (tint) { m.material = (m.material as THREE.MeshStandardMaterial).clone(); (m.material as THREE.MeshStandardMaterial).color.multiply(new THREE.Color(tint)); }
    });
    prepare?.(g);
    const size = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
    g.scale.setScalar(width / Math.max(size.x, size.z));
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    g.position.set(-c.x, -box.min.y, -c.z);
    return { obj: g, height: box.max.y - box.min.y };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, width, rotation.join(), tint, prepare]);
  return <><primitive object={obj} />{children?.(height)}</>;
}

/** Model if available, stand-in otherwise. Children get the item's top height to place stickers on. */
function Item({ url, width, rotation, tint, prepare, standInHeight, standIn, children }: {
  url: string; width: number; rotation?: [number, number, number]; tint?: string; prepare?: (g: THREE.Group) => void;
  standInHeight: number; standIn: React.ReactNode; children?: (height: number) => React.ReactNode;
}) {
  const fallback = <>{standIn}{children?.(standInHeight)}</>;
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Fitted url={url} width={width} rotation={rotation} tint={tint} prepare={prepare}>{children}</Fitted>
      </Suspense>
    </ModelBoundary>
  );
}

// ---------- Hotspot: lift + glow on hover, navigate on click ----------
function useGlowTexture() {
  return useCanvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,214,160,1)');
    g.addColorStop(0.45, 'rgba(255,190,120,0.55)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  });
}

type HL = { highlight: string | null; onHover: React.Dispatch<React.SetStateAction<string | null>> };

function Hotspot({ id, href, highlight, onHover, position, rotation = 0, scale = 1, glowSize = [0.4, 0.4], base, children }: {
  id?: keyof typeof LIFT; href: string; position: [number, number, number]; rotation?: number; scale?: number;
  glowSize?: [number, number];
  base?: React.ReactNode; // stays on the desk when the item lifts (e.g. a lanyard strap)
  children: React.ReactNode;
} & HL) {
  const ref = useRef<THREE.Group>(null!);
  const halo = useRef<THREE.MeshBasicMaterial>(null!);
  const glowTex = useGlowTexture();
  const [hovered, setHovered] = useState(false);
  const active = hovered || highlight === href; // hovered on the desk or in the nav bar
  useCursor(hovered);
  useFrame((_, dt) => {
    const g = ref.current;
    g.position.y = THREE.MathUtils.damp(g.position.y, active ? 0.015 : 0, 10, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, active ? 1.04 : 1, 10, dt));
    if (id) { LIFT[id].y = g.position.y; LIFT[id].s = g.scale.x; }
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, active ? 0.42 : 0, 8, dt);
  });
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {/* soft light pooling on the desk around the object */}
      <mesh position={[0, 0.0009, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={glowSize} />
        <meshBasicMaterial ref={halo} map={glowTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {base}
      <group
        ref={ref}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover(href); }}
        onPointerOut={() => { setHovered(false); onHover((h) => (h === href ? null : h)); }} // don't clear a neighbour that just took over
        onClick={(e) => { e.stopPropagation(); go(href); }}
      >
        {children}
      </group>
    </group>
  );
}

// ---------- Room ----------
function Desk() {
  const tex = useTexture({ map: '/textures/oak_diff_2k.jpg', roughnessMap: '/textures/oak_rough_1k.jpg', normalMap: '/textures/oak_nor_1k.jpg' });
  useMemo(() => {
    Object.values(tex).forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.center.set(0.5, 0.5);
      t.rotation = Math.PI / 2; // grain runs along the desk
      t.repeat.set(2.2, 4.4);
      t.anisotropy = 8;
    });
    tex.map.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  return (
    <group>
      <RoundedBox args={[1.6, 0.035, 0.8]} radius={0.004} smoothness={2} position={[0, -0.0175, 0]} receiveShadow castShadow>
        <meshStandardMaterial {...tex} color="#ffffff" normalScale={new THREE.Vector2(0.4, 0.4)} />
      </RoundedBox>
    </group>
  );
}

// ---------- Monitor ----------
// Seen from straight above the panel is edge-on, so only its warm spill on the desk is kept.
function ScreenGlow({ width, height }: { width: number; height: number }) {
  return <rectAreaLight width={width} height={height} intensity={2.5} color="#ffd2b0" />;
}

function MonitorStandIn() {
  return (
    <group>
      <mesh position={[0, 0.006, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.012, 0.18]} />
        <meshStandardMaterial color="#141414" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.17, -0.02]} castShadow>
        <boxGeometry args={[0.07, 0.3, 0.02]} />
        <meshStandardMaterial color="#141414" roughness={0.5} metalness={0.5} />
      </mesh>
      <RoundedBox args={[0.62, 0.37, 0.02]} radius={0.004} position={[0, 0.36, 0]} castShadow>
        <meshStandardMaterial color="#0b0b0b" roughness={0.35} metalness={0.4} />
      </RoundedBox>
    </group>
  );
}

function Monitor() {
  return (
    <group position={[0, 0, -0.3]}>
      <Item url={MODELS.monitor} width={0.7} rotation={[0, -Math.PI / 2, 0]} tint="#3a3a3c" standInHeight={0.39} standIn={<MonitorStandIn />}>
        {(h) => <group position={[0, h * 0.6, 0.06]}><ScreenGlow width={0.68} height={h * 0.6} /></group>}
      </Item>
    </group>
  );
}

// ---------- Keyboard (procedural on purpose: the custom legends are the point) ----------
const U = 0.019;
// 65% layout, 15u wide. [legend, width]
const LAYOUT: [string, number][][] = [
  [['esc', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['⌫', 2]],
  [['tab', 1.5], ['q', 1], ['w', 1], ['e', 1], ['r', 1], ['t', 1], ['y', 1], ['u', 1], ['i', 1], ['o', 1], ['p', 1], ['[', 1], [']', 1], ['\\', 1.5]],
  [['caps', 1.75], ['a', 1], ['s', 1], ['d', 1], ['f', 1], ['g', 1], ['h', 1], ['j', 1], ['k', 1], ['l', 1], [';', 1], ["'", 1], ['return', 2.25]],
  [['shift', 2.25], ['z', 1], ['x', 1], ['c', 1], ['v', 1], ['b', 1], ['n', 1], ['m', 1], [',', 1], ['.', 1], ['/', 1], ['shift', 1.75], ['↑', 1]],
  [['ctrl', 1.25], ['opt', 1.25], ['cmd', 1.25], ['', 6.25], ['cmd', 1], ['fn', 1], ['←', 1], ['↓', 1], ['→', 1]],
];
// "hello" / "i'm" / "brandon" stepping down the board, like the sketch
const MESSAGE: Record<number, [number, string]> = { 1: [1, 'hello'], 2: [4, "i'm"], 3: [3, 'brandon'] };

function Key({ x, z, w, legend, kind }: { x: number; z: number; w: number; legend: string; kind: 'msg' | 'accent' | 'base' }) {
  const ref = useRef<THREE.Group>(null!);
  const [down, setDown] = useState(false);
  const tex = useCanvasTexture(256, 256, (ctx) => {
    const msg = kind === 'msg';
    ctx.fillStyle = msg ? '#1b1b1b' : kind === 'accent' ? 'rgba(255,255,255,0.9)' : 'rgba(235,235,235,0.75)';
    const big = msg || legend.length === 1;
    ctx.font = `${msg ? 700 : 500} ${msg ? 150 : big ? 64 : 40}px ${MONO}`;
    ctx.textAlign = msg ? 'center' : 'left'; ctx.textBaseline = msg ? 'middle' : 'top';
    if (msg) ctx.fillText(legend, 128, 138); else ctx.fillText(legend, 34, 30);
  }, [legend, kind]);
  useFrame((_, dt) => { ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, down ? -0.003 : 0, 25, dt); });
  const color = kind === 'msg' ? '#efe8da' : kind === 'accent' ? '#e5552b' : '#2f3236';
  const kw = w * U - 0.0026;
  const kd = U - 0.0026;
  return (
    <group
      ref={ref}
      position={[x, 0, z]}
      onPointerOver={(e) => { e.stopPropagation(); setDown(true); if (kind === 'msg') playClick(); }}
      onPointerOut={() => setDown(false)}
    >
      <RoundedBox args={[kw, 0.0065, kd]} radius={0.0018} smoothness={3} position={[0, 0.0145, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.55} clearcoat={0.15} clearcoatRoughness={0.6} />
      </RoundedBox>
      {legend && (
        // printed legend ignores the pointer, so moving across the letter doesn't count as a second hover
        <mesh position={[0, 0.01785, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[kd * 0.86 * (kind === 'msg' ? 1 : Math.min(w, 2)), kd * 0.86]} />
          <meshStandardMaterial map={tex} transparent roughness={0.55} />
        </mesh>
      )}
    </group>
  );
}

function Keyboard() {
  useEffect(initClicks, []);
  const keys = useMemo(() => LAYOUT.flatMap((row, r) => {
    let u = 0;
    return row.map(([legend, w], c) => {
      const msg = MESSAGE[r];
      const isMsg = !!msg && c >= msg[0] && c < msg[0] + msg[1].length;
      const k = {
        x: (u + w / 2 - 7.5) * U, z: (r - 2) * U, w,
        legend: isMsg ? msg[1][c - msg[0]] : legend,
        kind: (isMsg ? 'msg' : r === 0 && c === 0 ? 'accent' : 'base') as 'msg' | 'accent' | 'base',
      };
      u += w;
      return k;
    });
  }), []);
  return (
    <group position={[-0.02, 0, 0.22]} scale={1.55}>
      {/* aluminium frame, slightly wedged */}
      <RoundedBox args={[15 * U + 0.014, 0.012, 5 * U + 0.014]} radius={0.003} smoothness={3} position={[0, 0.006, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#26282c" roughness={0.38} metalness={0.85} />
      </RoundedBox>
      <mesh position={[0, 0.0121, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15 * U + 0.004, 5 * U + 0.004]} />
        <meshStandardMaterial color="#0c0c0d" roughness={0.9} />
      </mesh>
      {keys.map((k, i) => <Key key={i} {...k} />)}
    </group>
  );
}

// ---------- Placements (shared with the cords so they stay plugged in) ----------
type Placement = { position: [number, number, number]; rotation: number; scale: number };
const PLACE: Record<'macMini' | 'macbook', Placement> = {
  macMini: { position: [0.52, 0, -0.08], rotation: -0.22, scale: 1.4 },
  macbook: { position: [-0.5, 0, -0.02], rotation: 0.42, scale: 1.3 },
};
/** Live hover lift/scale of each hotspot, written by Hotspot every frame. */
const LIFT = { macMini: { y: 0, s: 1 }, macbook: { y: 0, s: 1 }, badge: { y: 0, s: 1 } };
const UP = new THREE.Vector3(0, 1, 0);
/** A point in an item's own fitted coordinates (before the placement scale), in desk coordinates. */
function onItem(p: Placement, x: number, y: number, z: number) {
  return new THREE.Vector3(x, y, z).multiplyScalar(p.scale).applyAxisAngle(UP, p.rotation).add(new THREE.Vector3(...p.position));
}

// ---------- Cords ----------
// Port positions were measured from the model files (models-src/), converted into each item's fitted coordinates:
//  - Mac mini M1 back panel: HDMI opening ~15x5 mm, centred x -0.0157; AC inlet ~18x10 mm, centred x 0.0713;
//    both ~22.5 mm up, on the back face at z -0.0984 (the model is turned 180 degrees so its ports face the wall).
//  - MacBook Pro 13" 2020 has no HDMI port; the realistic cable is USB-C -> HDMI, plugged into the right-hand
//    Thunderbolt port (~28 mm from the back edge, ~5 mm up the 8.5 mm-thick base).
const ON_DESK = -1; // route y meaning "lying on the desk"
const MM = 0.001; // plug dimensions are real millimetres in item units, then scaled with the item

type PlugKind = 'hdmi' | 'power' | 'usbc';
/** Real-world plug shapes, built along +z from the port face. Returns total length so the cable starts behind it. */
const PLUGS: Record<PlugKind, { cable: number; length: number; parts: { size: [number, number, number]; radius: number; z: number; color: string; metal?: boolean }[]; relief: [number, number, number] }> = {
  // HDMI type A: metal shell sits inside the port, moulded housing tapers toward a ribbed strain relief
  hdmi: {
    cable: 3.6, length: 34 + 14,
    parts: [
      { size: [13.9, 4.4, 9], radius: 0.6, z: -4.5, color: '#9a9ca0', metal: true },
      { size: [21, 11.5, 22], radius: 2.6, z: 11, color: '#151516' },
      { size: [17.5, 9.8, 12], radius: 2.6, z: 28, color: '#151516' },
    ],
    relief: [4.6, 3.8, 14],
  },
  // Apple's figure-8 style Mac mini power plug: soft obround body
  power: {
    cable: 3.0, length: 26 + 12,
    parts: [{ size: [19.5, 12, 26], radius: 5.2, z: 13, color: '#141415' }],
    relief: [4.2, 3.1, 12],
  },
  // USB-C: pill-shaped overmould, slim relief, thin cable
  usbc: {
    cable: 2.3, length: 19 + 10,
    parts: [
      { size: [8.2, 2.4, 6], radius: 1.1, z: -3, color: '#a3a5aa', metal: true },
      { size: [12.4, 6.4, 19], radius: 3.1, z: 9.5, color: '#151516' },
    ],
    relief: [2.9, 2.35, 10],
  },
};

function Plug({ kind }: { kind: PlugKind }) {
  const spec = PLUGS[kind];
  const bodyEnd = spec.parts.reduce((m, p) => Math.max(m, p.z + p.size[2] / 2), 0);
  return (
    <group scale={MM}>
      {spec.parts.map((p, i) => (
        <RoundedBox key={i} args={p.size} radius={p.radius} smoothness={4} position={[0, 0, p.z]} castShadow>
          <meshStandardMaterial color={p.color} roughness={p.metal ? 0.3 : 0.62} metalness={p.metal ? 0.9 : 0} />
        </RoundedBox>
      ))}
      {/* strain relief: tapered boot from the housing to the cable */}
      <mesh position={[0, 0, bodyEnd + spec.relief[2] / 2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[spec.relief[1], spec.relief[0], spec.relief[2], 20]} />
        <meshStandardMaterial color="#151516" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * A cable plugged square into a port: plug aligned with the port's outward normal, cable leaving straight
 * out of the strain relief, sagging to the desk, then following `route` (desk coordinates) to its far end.
 * The plug and the first stretch of cable follow the device's hover lift so nothing pops out of the port.
 */
function Cord({ device, port, normal, kind, route }: {
  device: keyof typeof PLACE; port: [number, number, number]; normal: [number, number, number]; kind: PlugKind; route: [number, number, number][];
}) {
  const place = PLACE[device];
  const spec = PLUGS[kind];
  const radius = spec.cable * MM * place.scale;
  const base = useMemo(() => {
    const center = new THREE.Vector3(...place.position);
    const face = onItem(place, ...port);
    const dir = new THREE.Vector3(...normal).applyAxisAngle(UP, place.rotation).normalize();
    const plugLen = spec.length * MM * place.scale;
    const start = face.clone().addScaledVector(dir, plugLen - 0.001); // overlap the boot slightly
    const desk = radius;
    // [point, how much it follows the device lift]
    const pts: [THREE.Vector3, number][] = [
      [start, 1],
      [start.clone().addScaledVector(dir, 0.015 * place.scale), 0.9], // straight out of the boot
      [start.clone().addScaledVector(dir, 0.03 * place.scale).setY((start.y + desk) / 2), 0.4], // sagging toward the desk
      ...route.map((r) => [new THREE.Vector3(r[0], r[1] === ON_DESK ? desk : r[1], r[2]), 0] as [THREE.Vector3, number]),
    ];
    return { center, face, dir, pts };
  }, [place, port, normal, spec, radius, route]);

  const tube = useRef<THREE.Mesh>(null!);
  const plug = useRef<THREE.Group>(null!);
  const last = useRef({ y: -1, s: -1 });
  const moved = (v: THREE.Vector3, w: number, y: number, s: number) =>
    v.clone().sub(base.center).multiplyScalar(1 + (s - 1) * w).add(base.center).add(new THREE.Vector3(0, y * place.scale * w, 0));

  useFrame(() => {
    const { y, s } = LIFT[device];
    if (Math.abs(y - last.current.y) < 1e-5 && Math.abs(s - last.current.s) < 1e-5) return;
    last.current = { y, s };
    const curve = new THREE.CatmullRomCurve3(base.pts.map(([v, w]) => moved(v, w, y, s)), false, 'centripetal', 0.5);
    tube.current.geometry.dispose();
    tube.current.geometry = new THREE.TubeGeometry(curve, 160, radius, 12, false);
    plug.current.position.copy(moved(base.face, 1, y, s));
    plug.current.scale.setScalar(place.scale * s);
  });

  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), base.dir), [base]);
  return (
    <group>
      <mesh ref={tube} castShadow receiveShadow>
        <meshStandardMaterial color="#141415" roughness={0.6} />
      </mesh>
      <group ref={plug} quaternion={quat}>
        <Plug kind={kind} />
      </group>
    </group>
  );
}

function Cords() {
  const D = ON_DESK;
  // Route points in desk coordinates, starting where each cable first rests on the desk (~8 cm out from its port).
  // The desk behind the monitor panel (z < -0.28, |x| < 0.35) is hidden from the camera, so cables end there,
  // and they steer around / over the monitor's stand base (|x| < 0.164, z -0.406..-0.194, 18.5 mm tall).
  return (
    <>
      {/* Mac mini HDMI: out the back, sweeping left in a ~6 cm radius curve, along the desk and over the stand base */}
      <Cord device="macMini" kind="hdmi" port={[-0.0157, 0.0225, -0.0984]} normal={[0, 0, -1]}
        route={[[0.548, D, -0.348], [0.53, D, -0.366], [0.497, D, -0.378], [0.445, D, -0.382], [0.37, D, -0.379], [0.29, D, -0.372], [0.21, D, -0.362], [0.15, 0.03, -0.348], [0.08, 0.085, -0.31], [0.05, 0.15, -0.284]]} />
      {/* Mac mini power: sweeps left behind the HDMI cable and drops off the back edge behind the monitor */}
      <Cord device="macMini" kind="power" port={[0.0713, 0.0226, -0.0984]} normal={[0, 0, -1]}
        route={[[0.67, D, -0.31], [0.664, D, -0.338], [0.645, D, -0.363], [0.612, D, -0.382], [0.56, D, -0.394], [0.48, D, -0.3965], [0.38, D, -0.397], [0.31, D, -0.397], [0.285, 0.0, -0.404], [0.275, -0.06, -0.42]]} />
      {/* MacBook USB-C -> HDMI: out of the right-hand port, curving back behind the monitor, over the stand base */}
      <Cord device="macbook" kind="usbc" port={[0.1518, 0.0051, -0.078]} normal={[1, 0, 0]}
        route={[[-0.256, D, -0.24], [-0.232, D, -0.288], [-0.2, D, -0.33], [-0.18, D, -0.352], [-0.14, 0.035, -0.342], [-0.07, 0.085, -0.305], [-0.05, 0.15, -0.284]]} />
    </>
  );
}

// ---------- Mac mini: "projects" label-maker tape ----------
// Handheld label-maker tape (P-touch style): 18 mm white laminated tape, black sans print, square-ish cut corners.
// Square to the Mac mini's front edge and centred on it.
const TAPE: [number, number] = [0.08, 0.0175]; // metres in the Mac mini's own units (real size)
function LabelTape({ y }: { y: number }) {
  const tex = useCanvasTexture(1100, 240, (ctx) => {
    ctx.fillStyle = '#f3f3ef'; fillRound(ctx, 0, 0, 1100, 240, 12);
    // label makers print big: the lettering fills most of the tape height
    ctx.fillStyle = '#0a0a0a'; ctx.font = '600 168px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('projects', 550, 112);
  });
  return (
    <mesh position={[0, y + 0.0003, 0.062]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <planeGeometry args={TAPE} />
      <meshPhysicalMaterial map={tex} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.25} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

function MacMini(hl: HL) {
  const p = PLACE.macMini;
  return (
    <Hotspot id="macMini" href="projects" {...hl} position={p.position} rotation={p.rotation} scale={p.scale} glowSize={[0.5, 0.5]}>
      <Item
        url={MODELS.macMini} width={0.197} rotation={[0, Math.PI, 0]} standInHeight={0.036}
        standIn={
          <RoundedBox args={[0.197, 0.036, 0.197]} radius={0.012} smoothness={5} position={[0, 0.018, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial color="#d8d9db" roughness={0.3} metalness={0.9} />
          </RoundedBox>
        }
      >
        {(h) => <LabelTape y={h} />}
      </Item>
    </Hotspot>
  );
}

// ---------- MacBook Pro (closed): "WRITING" sticker ----------
// Die-cut vinyl sticker: chunky soft serif with a white border that follows the letter shapes.
const STICKER_FONT = '900 200px Fraunces, "Cooper Black", Georgia, serif';
function WritingSticker({ y }: { y: number }) {
  const tex = useCanvasTexture(1200, 400, (ctx) => {
    ctx.font = STICKER_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const draw = (stroke: string, width: number) => { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.strokeText('writing', 600, 190); };
    draw('rgba(0,0,0,0.18)', 92); // faint cut edge so the white border reads against the lid
    draw('#ffffff', 84);          // the die-cut white border
    ctx.fillStyle = '#0c0c0c'; ctx.fillText('writing', 600, 190);
  });
  return (
    <mesh position={[0.03, y + 0.0004, 0.055]} rotation={[-Math.PI / 2, 0, 0.35]}>
      <planeGeometry args={[0.135, 0.045]} />
      <meshStandardMaterial map={tex} roughness={0.42} transparent alphaTest={0.5} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

function MacBook(hl: HL) {
  return (
    <Hotspot id="macbook" href="blog" {...hl} position={PLACE.macbook.position} rotation={PLACE.macbook.rotation} scale={PLACE.macbook.scale} glowSize={[0.64, 0.52]}>
      <Item
        url={MODELS.macbook} width={0.304} standInHeight={0.0156}
        standIn={
          <RoundedBox args={[0.304, 0.0156, 0.212]} radius={0.006} smoothness={5} position={[0, 0.00775, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial color="#2e2f33" roughness={0.38} metalness={0.85} />
          </RoundedBox>
        }
      >
        {(h) => <WritingSticker y={h} />}
      </Item>
    </Hotspot>
  );
}

// ---------- Staff ID card ----------
// ---------- ID badge (modelled in Blender: models-src/badge.glb) ----------
// Real-size model (metres): clear vinyl holder 68x112 mm with a CR80 card inside, steel bulldog clip, swivel and D-ring, and a flat
// woven strap lanyard. In the hotspot's frame the clip end points to -z. The card print is painted here so text stays sharp.
const BADGE = { position: [0.02, 0, 0.025] as [number, number, number], rotation: 0.12, scale: 1.6 };

function useCardPrint() {
  const photo = useLoader(THREE.ImageLoader, '/images/id-photo.png');
  return useCanvasTexture(540, 856, (ctx) => {
    const W = 540, M = 50;
    ctx.fillStyle = '#f6f6f4'; fillRound(ctx, 0, 0, W, 856, 28);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    // name: heavy condensed caps, as large as fits inside the margins
    ctx.fillStyle = '#000000';
    let size = 150;
    const nameFont = (px: number) => `400 ${px}px Anton, "Oswald", Impact, sans-serif`;
    for (; size > 60; size -= 2) {
      ctx.font = nameFont(size);
      if (Math.max(ctx.measureText('BRANDON').width, ctx.measureText('WOODING').width) <= W - M * 2) break;
    }
    size = Math.round(size * 0.88); // a touch smaller than "as big as fits"
    ctx.font = nameFont(size);
    const nameTop = 46;
    ctx.fillText('BRANDON', W / 2, nameTop + size * 0.95);
    ctx.fillText('WOODING', W / 2, nameTop + size * 0.95 + size * 0.98);
    // square photo with a thin black frame
    const pw = 356, ph = 356, px = (W - pw) / 2, py = nameTop + size * 1.93 + 22;
    ctx.fillStyle = '#e8e9ec'; ctx.fillRect(px, py, pw, ph);
    ctx.save();
    ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    ctx.filter = 'brightness(1.08) contrast(0.95) saturate(0.95)';
    const s = photo.width * 0.7;
    ctx.drawImage(photo, photo.width * 0.15, photo.height * 0.05, s, s, px, py, pw, ph);
    ctx.restore();
    ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 2; ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    // title
    ctx.fillStyle = '#1e1e20'; ctx.font = '700 54px Oswald, "Arial Narrow", sans-serif';
    ctx.fillText('DEVELOPER', W / 2, py + ph + 60);
    // barcode
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    ctx.fillStyle = '#6b6b6b';
    const by = py + ph + 80, bh = 52;
    for (let x = 135; x < 405;) { const w = 2 + Math.floor(rand() * 5); ctx.fillRect(x, by, w, bh); x += w + 2 + Math.floor(rand() * 5); }
  }, [photo]);
}

function Badge(hl: HL) {
  const { scene } = useGLTF('/models/badge.glb');
  const print = useCardPrint();
  const { body, lanyard } = useMemo(() => {
    const body = scene.clone(true);
    body.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.name === 'CardPrint') {
        print.flipY = false; print.needsUpdate = true; // glTF UV convention
        // matte print: the key light is behind the monitor, so specular would bounce straight at the camera
        m.material = new THREE.MeshLambertMaterial({ map: print, color: '#d4dae6' });
      } else if (mat.name === 'Steel') {
        // brushed, not mirror: under the key light + spotlight a polished clip blooms into a white blob
        mat.roughness = 0.45; mat.color.set('#7d8188'); mat.envMapIntensity = 0.5;
      } else if (mat.name === 'Lanyard') {
        mat.color.setRGB(0.75, 2.15, 1.3); // filmic tone mapping + warm light push pure blue toward violet; extra green lands it on royal blue
        (mat as THREE.MeshPhysicalMaterial).sheen = 0; // exported fabric sheen adds a pale violet rim
        // the 3 mm weave blurs to flat blue at desk distance: make it ~1.7x chunkier with deeper relief
        for (const t of [mat.map, mat.normalMap]) t?.repeat.set(0.7, 1);
        mat.normalScale.set(1.8, 1.8);
      } else if (mat.name === 'Vinyl' || mat.name === 'VinylRim') {
        mat.depthWrite = false; // see the card through the sleeve
        if (mat.name === 'Vinyl') {
          // clear plastic has no colour of its own, only reflections: a black base dims slightly instead of washing
          // the warm-lit sleeve over the print (which turned the black ink brown)
          mat.color.set('#000000'); mat.opacity = 0.1; mat.roughness = 0.2;
        } else {
          mat.roughness = 0.4;
        }
        mat.envMapIntensity = 0.3;
        m.castShadow = false;
      }
    });
    // the lanyard is rendered outside the lifting group; LanyardFollow raises just the stretch near the clip
    const lanyard = body.getObjectByName('Lanyard') as THREE.Mesh;
    lanyard.removeFromParent();
    lanyard.updateMatrix();
    const src = lanyard.geometry.attributes.position;
    const pos = new Float32Array(src.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < src.count; i++) v.fromBufferAttribute(src, i).applyMatrix4(lanyard.matrix).toArray(pos, i * 3);
    const geo = lanyard.geometry.clone();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    lanyard.geometry = geo;
    lanyard.position.set(0, 0, 0); lanyard.quaternion.identity(); lanyard.scale.set(1, 1, 1);
    return { body, lanyard };
  }, [scene, print]);
  return (
    <Hotspot
      id="badge" href="contact" {...hl} position={BADGE.position} rotation={BADGE.rotation} scale={BADGE.scale}
      glowSize={[0.11, 0.15]}
      base={<LanyardFollow lanyard={lanyard} />}
    >
      <primitive object={body} />
    </Hotspot>
  );
}

// Deforms the lanyard each time the badge's hover lift changes: the strap folded through the D-ring (bar at badge-space
// x 0, z -0.088) moves fully with the badge, then eases back to the desk over the next ~6.5 cm of strap.
const RING_XZ = new THREE.Vector2(0, -0.088);
function LanyardFollow({ lanyard }: { lanyard: THREE.Mesh }) {
  const { rest, weight } = useMemo(() => {
    const attr = lanyard.geometry.attributes.position as THREE.BufferAttribute;
    const rest = (attr.array as Float32Array).slice();
    const weight = new Float32Array(attr.count);
    for (let i = 0; i < attr.count; i++) {
      const d = Math.hypot(rest[i * 3] - RING_XZ.x, rest[i * 3 + 2] - RING_XZ.y);
      const t = THREE.MathUtils.clamp(1 - (d - 0.025) / 0.065, 0, 1);
      weight[i] = t * t * (3 - 2 * t); // smoothstep: 1 for the fold + sewn joint, 0 from 9 cm out
    }
    return { rest, weight };
  }, [lanyard]);
  const last = useRef({ y: -1, s: -1 });
  useFrame(() => {
    const { y, s } = LIFT.badge;
    if (Math.abs(y - last.current.y) < 1e-6 && Math.abs(s - last.current.s) < 1e-6) return;
    last.current = { y, s };
    const attr = lanyard.geometry.attributes.position as THREE.BufferAttribute;
    const out = attr.array as Float32Array;
    for (let i = 0; i < weight.length; i++) {
      const w = weight[i], k = 1 + (s - 1) * w;
      out[i * 3] = rest[i * 3] * k;
      out[i * 3 + 1] = rest[i * 3 + 1] * k + y * w;
      out[i * 3 + 2] = rest[i * 3 + 2] * k;
    }
    attr.needsUpdate = true;
  });
  return <primitive object={lanyard} />;
}

// Neutral spotlight picking the badge out of the warm room light.
function CardSpotlight() {
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(BADGE.position[0], 0, BADGE.position[2]); return o; }, []);
  return (
    <>
      <primitive object={target} />
      <spotLight position={[0.05, 1.1, 0.22]} target={target} angle={0.17} penumbra={1} intensity={0.7} decay={1.5} distance={3} color="#f2f5ff" />
    </>
  );
}

// ---------- Mouse ----------
function Mouse() {
  return (
    <group position={[0.4, 0, 0.23]} rotation={[0, -0.1, 0]} scale={1.25}>
      <Item
        url={MODELS.mouse} width={0.124} rotation={[0, -Math.PI / 2, 0]} standInHeight={0.045}
        standIn={
          <mesh scale={[0.034, 0.024, 0.062]} castShadow>
            <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial color="#2b2c2f" roughness={0.5} />
          </mesh>
        }
      />
    </group>
  );
}

// Static view looking down at 75 degrees: frame the whole desk with a small margin on any screen shape.
function DeskCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 30;
    cam.updateProjectionMatrix();
    const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / size.height;
    const dist = Math.max(0.86 / (tanV * aspect), 0.52 / tanV); // half desk width 0.8 / depth 0.4, plus margin
    const tilt = THREE.MathUtils.degToRad(15); // 75 degrees down instead of straight overhead
    cam.up.set(0, 1, 0);
    cam.position.set(0, Math.cos(tilt) * dist, Math.sin(tilt) * dist);
    cam.lookAt(0, 0, 0);
  }, [camera, size.width, size.height]);
  return null;
}

export default function DeskScene(hl: HL) {
  return (
    <>
      {/* no scene background: the canvas is transparent over the page's white, so tone mapping and bloom can't grey or haze it */}

      {/* soft room bounce from a real interior HDRI (CC0, Poly Haven) */}
      <Environment files="/hdri/lythwood_room_1k.hdr" environmentIntensity={0.25} />
      <ambientLight intensity={0.04} />
      {/* warm key light from behind/above the monitor */}
      <spotLight position={[0.1, 1.3, -0.75]} angle={0.9} penumbra={1} intensity={6} color="#ffcf9e" distance={4} decay={1.2}
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0002} shadow-normalBias={0.02} shadow-radius={8} shadow-intensity={0.4} />
      {/* bias light washing the wall behind the monitor */}
      <pointLight position={[0, 0.45, -0.4]} color="#ffb070" intensity={2.2} distance={1.4} decay={1.4} />
      <spotLight position={[-0.9, 1.2, 0.4]} target-position={[-0.6, 0.4, -0.5]} angle={0.6} penumbra={1} intensity={1.2} color="#9fc2b0" distance={3} />

      <Suspense fallback={null}>
        <Desk />
      </Suspense>
      <Monitor />
      <Keyboard />
      <MacMini {...hl} />
      <MacBook {...hl} />
      <Suspense fallback={null}>
        <Badge {...hl} />
      </Suspense>
      <CardSpotlight />
      <Mouse />
      <Cords />

      {/* soft grounding shadows under every object */}
      <ContactShadows position={[0, 0.0005, 0]} scale={[1.6, 0.8]} resolution={1024} far={0.12} blur={3} opacity={0.35} color="#3a2412" />

      <DeskCamera />

      <EffectComposer multisampling={4}>
        <N8AO aoRadius={0.06} distanceFalloff={0.4} intensity={2.2} halfRes />
        {/* gentle: the spot-lit desk around the badge is the brightest area, and strong bloom hazes the card's black print brown */}
        <Bloom luminanceThreshold={1.5} luminanceSmoothing={0.2} intensity={0.2} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Noise opacity={0.035} premultiply />
      </EffectComposer>
    </>
  );
}
