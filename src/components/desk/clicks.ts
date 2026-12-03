// Keyboard click sounds: 12 trimmed recordings, a random one per hover, overlapping freely.
// Web Audio (not <audio>) so rapid, overlapping clicks are cheap and low-latency.
const URLS = Array.from({ length: 12 }, (_, i) => `/clicks/click_${String(i).padStart(2, '0')}.wav`);

let ctx: AudioContext | null = null;
let buffers: AudioBuffer[] = [];

export function initClicks() {
  if (ctx || typeof AudioContext === 'undefined') return;
  ctx = new AudioContext();
  const audio = ctx;
  Promise.all(URLS.map((u) => fetch(u).then((r) => r.arrayBuffer()).then((b) => audio.decodeAudioData(b))))
    .then((b) => { buffers = b; })
    .catch(() => { buffers = []; }); // no sound is fine; never break the page over it
}

/** Call from a click/keypress: browsers keep audio muted until the visitor interacts (hover doesn't count). */
export function enableSound() {
  initClicks();
  void ctx?.resume();
}

export function playClick() {
  if (!ctx || ctx.state !== 'running' || !buffers.length) return;
  const src = ctx.createBufferSource();
  src.buffer = buffers[Math.floor(Math.random() * buffers.length)];
  const gain = ctx.createGain();
  gain.gain.value = 0.6;
  src.connect(gain).connect(ctx.destination);
  src.start();
}
