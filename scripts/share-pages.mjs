// After `vite build`: write dist/blog/<id>.html (served at /blog/<id>: vercel.json cleanUrls) for each post, a copy of the app's page with the post's
// title and first image as Open Graph tags, so a shared link previews like a news article.
// (Link previewers don't run JavaScript or see the #hash, which is why a post needs a real path of its own.)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'fs';
import assert from 'assert';

const SITE = 'https://brandonwooding.com';
const BLOG = 'src/content/blog';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const field = (md, key) => {
  const v = md.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim();
  return v && v.startsWith('"') ? JSON.parse(v) : v;
};
const firstImage = (md) => md.match(/!\[[^\]]*\]\(\.\/([^)\s"]+)/)?.[1];

export const page = (html, { id, title, description, image }) => {
  const url = `${SITE}/blog/${id}`;
  const tags = [
    `<title>${esc(title)} · Brandon Wooding</title>`,
    `<link rel="canonical" href="${url}"/>`,
    `<meta property="og:type" content="article"/>`,
    `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:title" content="${esc(title)}"/>`,
    description && `<meta property="og:description" content="${esc(description)}"/>`,
    description && `<meta name="description" content="${esc(description)}"/>`,
    image && `<meta property="og:image" content="${url}/${image}"/>`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"/>`,
  ].filter(Boolean).join('\n    ');
  assert(html.includes('<title>Brandon Wooding</title>'), 'dist/index.html has no <title> to replace');
  return html.replace('<title>Brandon Wooding</title>', tags);
};

// self-check
const t = page('<title>Brandon Wooding</title>', { id: 'x', title: 'A "b" <c>', image: 'image-1.png' });
assert(t.includes('content="A &quot;b&quot; &lt;c&gt;"') && t.includes(`${SITE}/blog/x/image-1.png`));
assert.equal(firstImage('text\n![](./image-1.png "cap")\n![](./b.jpg)'), 'image-1.png');
assert.equal(field('title: "Why? \\"x\\""\n', 'title'), 'Why? "x"');

const html = readFileSync('dist/index.html', 'utf8');
for (const id of readdirSync(BLOG)) {
  const file = `${BLOG}/${id}/index.md`;
  if (!existsSync(file)) continue;
  const md = readFileSync(file, 'utf8');
  const image = firstImage(md);
  mkdirSync(`dist/blog/${id}`, { recursive: true });
  if (image) copyFileSync(`${BLOG}/${id}/${image}`, `dist/blog/${id}/${image}`);
  writeFileSync(`dist/blog/${id}.html`, page(html, { id, title: field(md, 'title'), description: field(md, 'subtitle'), image }));
  console.log(`share page: /blog/${id}${image ? ` (image ${image})` : ''}`);
}
