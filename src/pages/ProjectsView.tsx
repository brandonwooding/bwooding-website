import React, { useRef, useState } from 'react';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { HEADING, formatDate } from '../layout/Layout';

const round = 'grid place-items-center rounded-full bg-ink/55 text-white hover:bg-ink/75';
const arrow = `absolute inset-0 m-auto w-8 h-8 ${round}`;

const Media: React.FC<{ src: string; alt: string; className: string }> = ({ src, alt, className }) =>
  /\.(mp4|webm)$/i.test(src)
    ? <video src={src} className={className} muted loop playsInline autoPlay aria-label={alt} />
    : <img src={src} alt={alt} className={className} />;

// current item in the middle, its neighbours either side; wraps round both ways, starts on the first file.
// Clicking the middle one opens the same carousel full screen (a native <dialog>: Esc closes, focus stays inside).
const Gallery: React.FC<{ media: string[]; alt: string }> = ({ media, alt }) => {
  const [i, setI] = useState(0);
  const full = useRef<HTMLDialogElement>(null);
  const n = media.length;
  const at = (k: number) => media[(k + n) % n];
  const go = (dir: number) => setI((k) => (k + dir + n) % n);
  const label = `${alt} ${i + 1} of ${n}`;

  // phones: swipe left/right to move (a mostly-sideways drag of 40px+, so scrolling the page still works)
  const start = useRef<{ x: number; y: number } | null>(null);
  const swipe = n > 1 ? {
    onTouchStart: (e: React.TouchEvent) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x, dy = e.changedTouches[0].clientY - start.current.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      start.current = null;
    },
  } : {};

  // the neighbours only show on wider screens; on phones the current photo takes the full width
  const side = (dir: -1 | 1) => (
    <div className="relative max-md:hidden">
      <Media src={at(i + dir)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
      <button onClick={() => go(dir)} aria-label={dir < 0 ? 'Previous' : 'Next'} className={arrow}>
        {dir < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
    </div>
  );
  const middle = (
    <button onClick={() => full.current?.showModal()} aria-label={`${label}, open full screen`} className="block cursor-zoom-in" {...swipe}>
      <Media key={at(i)} src={at(i)} alt={label} className={n === 1 ? 'w-full h-auto max-h-[420px] object-contain' : 'w-full aspect-[16/9] object-cover'} />
    </button>
  );

  return (
    <>
      {n === 1 ? <div className="mb-5">{middle}</div> : (
        <div className="mb-5" aria-roledescription="carousel">
          <div className="grid md:grid-cols-[1fr_2fr_1fr] gap-3">{side(-1)}{middle}{side(1)}</div>
          <p className="md:hidden mt-2 text-center text-[11px] tabular-nums">{i + 1} / {n}</p>
        </div>
      )}
      <dialog
        ref={full}
        aria-label={alt}
        // dvh, not vh: on phones vh is taller than the visible screen, which pushed the photo off centre.
        // touch-none: a drag can't scroll or slide the view (swipes still arrive as touch events)
        className="fixed inset-0 w-full h-[100dvh] max-w-none max-h-none m-0 p-0 bg-white backdrop:bg-white text-ink touch-none"
        onClick={(e) => { if (e.target === e.currentTarget) full.current?.close(); }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}
        {...swipe}
      >
        <div className="flex items-center justify-center w-full h-full pointer-events-none">
          <Media key={at(i)} src={at(i)} alt={label} className="max-w-full md:max-w-[calc(100vw-9rem)] max-h-[calc(100dvh-7rem)] object-contain pointer-events-auto" />
        </div>
        <button onClick={() => full.current?.close()} aria-label="Close" className={`absolute top-5 right-5 w-9 h-9 ${round}`}><X size={18} /></button>
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous" className={`absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 max-md:hidden ${round}`}><ChevronLeft size={20} /></button>
            <button onClick={() => go(1)} aria-label="Next" className={`absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 max-md:hidden ${round}`}><ChevronRight size={20} /></button>
            <p className="absolute bottom-5 inset-x-0 text-center text-[11px] tabular-nums">{i + 1} / {n}</p>
          </>
        )}
      </dialog>
    </>
  );
};

// headings render as italic labels at body size: "## Overview" -> "Overview:"
const label = ({ children }: { children?: React.ReactNode }) => {
  const text = React.Children.toArray(children).join('');
  return <p className="italic !mt-5 first:!mt-0">{text.endsWith(':') ? text : `${text}:`}</p>;
};
const components: Components = {
  h1: label, h2: label, h3: label, h4: label,
  // links in write-ups open in a new tab, so the projects page stays open
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
};

const ProjectsView: React.FC = () => {
  // the gallery only mounts once a row is opened, so closed projects don't download their photos
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
  <div className="max-w-[560px]">
    <h1 className={HEADING}>Projects</h1>
    <div className="mt-8 border-t border-rule">
      {PROJECTS.map((p) => (
        <details key={p.id} className="group border-b border-rule" onToggle={(e) => { const o = e.currentTarget.open; setOpen((s) => ({ ...s, [p.id]: o })); }}>
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer py-4 grid grid-cols-[28px_minmax(0,1fr)] items-center hover:[&_.title]:underline">
            <ChevronRight aria-hidden size={18} strokeWidth={1} className="text-ink/30 transition-transform group-open:rotate-90" />
            <span>
              <span className="title">{p.title} [ {formatDate(p.date, false)} ]</span>
              <span className="block mt-1 text-[11px]">
                {[p.type, p.context && (p.contextUrl
                  // stopPropagation: a click on the link shouldn't also open/close the row
                  ? <a key="c" href={p.contextUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="underline">{p.context}</a>
                  : p.context), p.partners].filter(Boolean).map((part, k) => <React.Fragment key={k}>{k > 0 && ' // '}{part}</React.Fragment>)}
              </span>
            </span>
          </summary>
          <div className="pl-[14px] pb-6">
            {open[p.id] && p.media.length > 0 && <Gallery media={p.media} alt={p.title} />}
            <div className="writeup">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} urlTransform={p.asset}>{p.body}</ReactMarkdown>
            </div>
          </div>
        </details>
      ))}
    </div>
  </div>
  );
};

export default ProjectsView;
