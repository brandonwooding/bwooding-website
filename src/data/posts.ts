import { Post } from '../../types';
import { loadEntries, str } from './content';

const files = import.meta.glob('../content/blog/*/index.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const assets = import.meta.glob('../content/blog/*/*.{png,jpg,jpeg,gif,webp,svg,PNG,JPG,JPEG,GIF,WEBP,SVG}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export const POSTS: Post[] = loadEntries(files, assets).map(({ slug, fm, body, asset }) => ({
  id: slug,
  title: str(fm.title) ?? slug,
  date: str(fm.date) ?? '',
  href: str(fm.substack),
  tags: (fm.tags as string[]) ?? [],
  body,
  asset,
})).sort((a, b) => b.date.localeCompare(a.date));
