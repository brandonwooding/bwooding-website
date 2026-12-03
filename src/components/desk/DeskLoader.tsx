import React, { useEffect, useRef } from 'react';

// The one loading screen for the 3D desk. App shows it while the 3D code downloads, then Home3DView keeps
// the same screen up while models load, so the visitor never sees two different loaders swap.
// No three.js imports here, so App can use it without pulling in the 3D bundle.
export default function DeskLoader({ progress, ready = false, entered = false, onEnter }: {
  progress: number; ready?: boolean; entered?: boolean; onEnter?: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (ready) button.current?.focus(); }, [ready]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white transition-opacity duration-700 ${entered ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <span className="technical-mono text-[10px] uppercase tracking-[0.3em] text-neutral-900/50">brandon wooding</span>

      <div className="relative flex h-10 w-56 items-center justify-center">
        <div
          className={`absolute h-px w-40 overflow-hidden bg-black/10 transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`}
          role="progressbar"
          aria-label="Loading the desk"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div className="h-full bg-neutral-900/70 transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <button
          ref={button}
          type="button"
          onClick={onEnter}
          disabled={!ready}
          tabIndex={ready ? 0 : -1}
          className={`technical-mono rounded-full border border-black/15 bg-black/5 px-6 py-2.5 text-[10px] uppercase tracking-[0.3em] text-neutral-900/85 backdrop-blur-md transition-all duration-500 hover:border-black/30 hover:bg-black/10 hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-black/60 ${ready ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-1 opacity-0'}`}
        >
          click to enter
        </button>
      </div>

      <span className="technical-mono h-3 text-[9px] uppercase tracking-[0.3em] text-neutral-900/30" aria-live="polite">
        {ready ? '' : `${Math.round(progress)}%`}
      </span>
    </div>
  );
}
