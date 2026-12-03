import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import DeskScene, { MONO } from '../components/desk/DeskScene';
import HomeView from './HomeView';
import DeskLoader from '../components/desk/DeskLoader';
import { enableSound } from '../components/desk/clicks';

const go = (hash: string) => { window.location.hash = hash; };

// [label, page hash]; hovering one lights up its object on the desk
const NAV: [string, string][] = [['writing', 'blog'], ['profile', 'contact'], ['projects', 'projects']];

const Home3DView: React.FC = () => {
  // canvas textures need the web font loaded first, or they bake in the fallback font
  const [fontsReady, setFontsReady] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  // undo index.html's early background colour when leaving for the regular pages
  useEffect(() => () => { document.body.style.background = ''; }, []);
  useEffect(() => {
    Promise.all([document.fonts.load(`700 64px ${MONO}`), document.fonts.load(`400 32px ${MONO}`), document.fonts.load('900 64px Fraunces'), document.fonts.load('400 64px Anton'), document.fonts.load('700 40px Oswald')])
      .catch(() => undefined)
      .finally(() => setFontsReady(true));
  }, []);

  // keep the loading screen up until models/textures are in, so the desk never appears half-built
  const { active, progress } = useProgress();
  const [created, setCreated] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!created || active) return;
    const t = setTimeout(() => setLoaded(true), 500); // grace period: loads can start a beat after mount
    return () => clearTimeout(t);
  }, [created, active]);
  // three.js restarts its count for each new batch of files, so its % can jump backwards; never show that,
  // and hold just short of 100 until loading has really settled
  const peak = useRef(0);
  peak.current = Math.max(peak.current, fontsReady ? 5 + progress * 0.9 : 3);
  const shown = loaded ? 100 : Math.min(peak.current, 96);

  return (
    <div className="fixed inset-0 z-40 bg-white">
      {fontsReady && (
        <Canvas
          flat // tone mapping happens in the post-processing chain
          shadows
          dpr={[1, 2]}
          gl={{ antialias: false }}
          camera={{ position: [0, 1.15, 1.2], fov: 36, near: 0.05, far: 20 }}
          fallback={<HomeView />}
          onCreated={() => setCreated(true)}
        >
          <DeskScene highlight={highlight} onHover={setHighlight} />
        </Canvas>
      )}

      {/* the entering click is also the visitor's first interaction, which browsers require before playing sound */}
      <DeskLoader progress={shown} ready={loaded} entered={entered} onEnter={() => { enableSound(); setEntered(true); }} />

      {/* real HTML links: keyboard/screen-reader access and a plain way in */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-6 text-neutral-900/80">
        <h1 className="technical-mono text-sm font-bold uppercase tracking-tighter">Brandon Wooding</h1>
        <div className="pointer-events-auto flex gap-5 rounded-full border border-black/10 bg-white/60 px-4 py-2 backdrop-blur-md technical-mono text-[10px] uppercase tracking-[0.2em]">
          <a className="hover:text-black" href="https://www.linkedin.com/in/brandonwooding" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="hover:text-black" href="https://www.github.com/brandonwooding" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="hover:text-black" href="/cv.pdf" target="_blank" rel="noopener noreferrer">CV</a>
        </div>
      </div>
      <nav className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-6 pb-24 md:pb-6 text-neutral-900/55 technical-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="pointer-events-none text-neutral-900/35">click something on the desk</span>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 rounded-full border border-black bg-white/60 px-5 py-2 text-black backdrop-blur-md">
          {NAV.map(([label, hash]) => (
            <a
              key={hash}
              className={`transition-colors hover:text-blue-600 focus-visible:text-blue-600 ${highlight === hash ? 'text-blue-600' : ''}`}
              href={`#${hash}`}
              onMouseEnter={() => setHighlight(hash)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(hash)}
              onBlur={() => setHighlight(null)}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Home3DView;
