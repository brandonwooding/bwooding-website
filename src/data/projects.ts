import { Project } from '../../types';
import { loadEntries, str } from './content';

const files = import.meta.glob('../content/projects/*/index.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// gallery media: every image/video in the project folder, in filename order (01.png, 02.mp4, ...); either case of extension
const assets = import.meta.glob('../content/projects/*/*.{png,jpg,jpeg,gif,webp,svg,mp4,webm,PNG,JPG,JPEG,GIF,WEBP,SVG,MP4,WEBM}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export const PROJECTS: Project[] = loadEntries(files, assets).map(({ slug, fm, body, media, asset }) => ({
  id: slug,
  title: str(fm.title) ?? slug,
  date: str(fm.date) ?? '',
  type: str(fm.type) ?? '',
  context: str(fm.context),
  contextUrl: str(fm.contextUrl),
  partners: str(fm.partners),
  body,
  media,
  asset,
})).sort((a, b) => b.date.localeCompare(a.date));
