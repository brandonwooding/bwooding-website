// Content lives in folders: src/content/<kind>/<slug>/index.md, with its media alongside.
// Callers pass their own import.meta.glob results (Vite needs those as literals).

export type Entry = {
  slug: string;
  fm: Record<string, unknown>;
  body: string;
  media: string[]; // urls of the folder's images/videos, in filename order
  asset: (src: string) => string; // resolves ./file inside the folder
};

// frontmatter is `key: value` lines; values are JSON when they parse ("..." / [...]), else plain text
export const parseFrontmatter = (raw: string): [Record<string, unknown>, string] => {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return [{}, raw];
  const data: Record<string, unknown> = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const v = line.slice(i + 1).trim();
    try { data[line.slice(0, i).trim()] = JSON.parse(v); } catch { data[line.slice(0, i).trim()] = v; }
  }
  return [data, raw.slice(m[0].length)];
};

export const loadEntries = (files: Record<string, string>, assets: Record<string, string>): Entry[] =>
  Object.entries(files).map(([path, raw]) => {
    const dir = path.slice(0, -'index.md'.length);
    const [fm, body] = parseFrontmatter(raw);
    const own = Object.keys(assets).filter((p) => p.startsWith(dir)).sort();
    return {
      slug: dir.split('/').at(-2)!,
      fm,
      body,
      media: own.map((p) => assets[p]),
      asset: (src) => (src.startsWith('./') ? assets[dir + src.slice(2)] ?? src : src),
    };
  });

export const str = (v: unknown) => (v == null || v === '' ? undefined : String(v));
