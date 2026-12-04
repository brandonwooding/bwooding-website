// Pulls a Substack post into src/content/blog/<slug>/ as index.md + images.
//   npm run import-substack                -> newest post in the feed
//   npm run import-substack -- <post-url>  -> that post (must still be in the feed)
//   add --force to overwrite an existing folder
import TurndownService from 'turndown';
import { mkdir, writeFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';

const FEED = 'https://brandonmarkuswooding.substack.com/feed';
const OUT = new URL('../src/content/blog/', import.meta.url);

const decode = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]).trim() : ''; };

// shortcut: regex over Substack's RSS, which has a fixed shape; switch to an XML parser if it ever breaks
export const parseFeed = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
  title: tag(item, 'title'),
  subtitle: tag(item, 'description'), // kept in frontmatter, not shown on the page
  link: tag(item, 'link'),
  date: new Date(tag(item, 'pubDate')).toISOString().slice(0, 10),
  html: item.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1] ?? '',
}));

// images get collected here as [url, filename] while converting, then downloaded
export const toMarkdown = (html, images = []) => {
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*' });
  td.remove(['button', 'svg', 'script', 'style', 'source']);
  td.remove((n) => /subscription-widget|button-wrapper|image-link-expand/.test(n.getAttribute?.('class') ?? ''));
  td.addRule('image', {
    filter: (n) => n.nodeName === 'FIGURE' || (n.nodeName === 'IMG' && !n.closest('figure')),
    replacement: (_, n) => {
      const img = n.nodeName === 'IMG' ? n : n.querySelector('img');
      if (!img) return '';
      const name = `image-${images.length + 1}`;
      images.push([img.getAttribute('src'), name]);
      const caption = n.querySelector?.('figcaption')?.textContent.trim().replace(/"/g, "'") ?? '';
      return `\n\n![${img.getAttribute('alt') ?? ''}](./${name}${caption ? ` "${caption}"` : ''})\n\n`;
    },
  });
  td.addRule('footnoteRef', {
    filter: (n) => n.nodeName === 'A' && n.classList.contains('footnote-anchor'),
    replacement: (c) => `[^${c.trim()}]`,
  });
  td.addRule('footnote', {
    filter: (n) => n.nodeName === 'DIV' && n.classList.contains('footnote'),
    replacement: (_, n) => {
      const num = n.querySelector('.footnote-number')?.textContent.trim();
      const body = td.turndown(n.querySelector('.footnote-content')?.innerHTML ?? '').replace(/\n+/g, ' ');
      return `\n\n[^${num}]: ${body}\n\n`;
    },
  });
  // bold inside a heading would fight the site's heading style (# bold italic, ## italic), so drop it
  return td.turndown(html).replace(/^(#+ .*)$/gm, (h) => h.replace(/\*\*/g, '')).trim() + '\n';
};

const extFor = (type) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' })[type.split(';')[0]] ?? 'png';

const selfCheck = () => {
  const imgs = [];
  const md = toMarkdown(
    '<h2>Head</h2><h3><strong>Bold head:</strong></h3><p>Text<a class="footnote-anchor" href="#footnote-1">1</a>.</p>' +
    '<div class="captioned-image-container"><figure><img src="https://x/a.png" alt=""><figcaption class="image-caption">Cap</figcaption></figure></div>' +
    '<div class="footnote"><a class="footnote-number" href="#footnote-anchor-1">1</a><div class="footnote-content"><p>A <em>note</em>.</p></div></div>', imgs);
  assert.match(md, /^## Head/);
  assert.match(md, /^### Bold head:$/m);
  assert.match(md, /Text\[\^1\]\./);
  assert.match(md, /!\[\]\(\.\/image-1 "Cap"\)/);
  assert.match(md, /\[\^1\]: A \*note\*\./);
  assert.deepEqual(imgs, [['https://x/a.png', 'image-1']]);
};

const main = async () => {
  selfCheck();
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const url = args.find((a) => a.startsWith('http'));

  const res = await fetch(FEED);
  if (!res.ok) throw new Error(`feed ${res.status}`);
  const posts = parseFeed(await res.text());
  const slugOf = (link) => new URL(link).pathname.split('/').filter(Boolean).at(-1);
  const post = url ? posts.find((p) => slugOf(p.link) === slugOf(url)) : posts[0];
  if (!post) throw new Error(url ? `not in the feed: ${url}` : 'feed has no posts');

  const slug = slugOf(post.link);
  const dir = new URL(`${slug}/`, OUT);
  if (!force && await access(dir).then(() => true, () => false)) {
    console.log(`already imported: ${slug} (use --force to overwrite)`);
    return;
  }
  await mkdir(dir, { recursive: true });

  const images = [];
  let md = toMarkdown(post.html, images);
  for (const [src, name] of images) {
    const img = await fetch(src);
    if (!img.ok) throw new Error(`image ${img.status}: ${src}`);
    const file = `${name}.${extFor(img.headers.get('content-type') ?? '')}`;
    await writeFile(new URL(file, dir), Buffer.from(await img.arrayBuffer()));
    md = md.replace(`(./${name}`, `(./${file}`);
  }

  const fm = [`title: ${JSON.stringify(post.title)}`, `subtitle: ${JSON.stringify(post.subtitle)}`, `date: ${JSON.stringify(post.date)}`, `substack: ${JSON.stringify(post.link)}`, 'tags: []'];
  await writeFile(new URL('index.md', dir), `---\n${fm.join('\n')}\n---\n\n${md}`);
  console.log(`imported ${slug}: ${images.length} images -> src/content/blog/${slug}/ (add tags in index.md)`);
};

main().catch((e) => { console.error(e.message); process.exit(1); });
