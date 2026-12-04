import React from 'react';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Post } from '../../types';
import { POSTS } from '../data/posts';
import { HEADING, formatDate } from '../layout/Layout';

const date = 'block mt-1 text-[11px] tabular-nums';

// headings render as text: "> " + bold italic for #, ">> " + italic for ## and below
// (gfm's hidden "Footnotes" label is a h2 too, so drop it)
const heading = (bold: boolean) => ({ id, children }: { id?: string; children?: React.ReactNode }) =>
  id === 'footnote-label' ? null : (
    <p className={`italic !mt-8 first:!mt-0 ${bold ? 'font-bold' : ''}`}>
      <span aria-hidden>{bold ? '> ' : '>> '}</span>{children}
    </p>
  );

const components = (post: Post): Components => ({
  h1: heading(true), h2: heading(false), h3: heading(false), h4: heading(false),
  img: ({ src, alt, title }) => (
    <span className="block my-6">
      <img src={post.asset(String(src))} alt={alt ?? title ?? ''} loading="lazy" className="w-full" />
      {title && <span className="block mt-2 text-[11px] italic">{title}</span>}
    </span>
  ),
  a: ({ href, children, ...rest }) => {
    const local = href?.startsWith('#');
    return <a href={href} {...(local ? rest : { target: '_blank', rel: 'noopener noreferrer' })}>{children}</a>;
  },
});

// footnote links are #anchors, which the hash router would read as a page: scroll to them instead
const scrollToAnchor = (e: React.MouseEvent) => {
  const a = (e.target as HTMLElement).closest('a[href^="#user-content-"]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.getAttribute('href')!.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

// wide screens: the 560px column is centred on the window; 604 = 280 (half the column) + 324 (main starts at 300 + px-6)
const column = 'max-w-[560px] flex-1 min-w-0 xl:ml-[calc(50vw-604px)]';

// the substack link and tags share a row with the divider, so their top lines up with it however long the title is
const PostView: React.FC<{ post: Post }> = ({ post }) => (
  <article>
    <div className={column}>
      <h1 className="font-bold italic text-[17px] leading-snug">{post.title}</h1>
      <time className={date}>{formatDate(post.date)}</time>
    </div>
    <div className="md:flex gap-10 mt-4">
      <div className={column}>
        <hr className="mb-4 border-rule" />
        <div className="writeup" onClick={scrollToAnchor}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components(post)}>{post.body}</ReactMarkdown>
        </div>
      </div>
      <aside className="flex md:flex-col md:items-end flex-wrap gap-2 mt-8 md:mt-0 md:ml-auto md:sticky md:top-14 self-start text-[11px]">
        {post.href && (
          <a href={post.href} target="_blank" rel="noopener noreferrer" className="px-2 py-[2px] bg-[#ec662b] text-white hover:opacity-80">substack {/* \uFE0E: draw the arrow as text, not as an emoji on phones */}{"\u2197\uFE0E"}</a>
        )}
        {post.tags.map((t) => <span key={t} className="px-2 py-[1px] border border-rule text-ink/50 italic">{t}</span>)}
      </aside>
    </div>
  </article>
);

const WritingsView: React.FC<{ postId?: string }> = ({ postId }) => {
  const post = postId && POSTS.find((p) => p.id === postId);
  if (post) return <PostView post={post} />;
  return (
    <div className="max-w-[560px]">
      <h1 className={HEADING}>Writing</h1>
      <ul className="mt-8 border-t border-rule">
        {POSTS.map((p) => (
          <li key={p.id} className="border-b border-rule">
            <a href={`/blog/${p.id}`} className="block py-4 hover:[&>span]:underline">
              <span>{p.title}</span>
              <time className={date}>{formatDate(p.date)}</time>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WritingsView;
