import { parseProject } from './parse';
import type { ProjectSource } from './types';

/**
 * Every folder in ./projects is a project: <slug>/no.md and <slug>/en.md.
 * To add one, copy a folder, rename it (the folder name is the slug) and edit the texts.
 */
const files = import.meta.glob<string>('./projects/*/*.md', { query: '?raw', import: 'default', eager: true });

const bySlug = new Map<string, { no?: string; en?: string }>();
for (const [path, src] of Object.entries(files)) {
  const [, slug, lang] = path.match(/^\.\/projects\/([^/]+)\/(no|en)\.md$/) ?? [];
  if (!slug) throw new Error(`${path}: project files must be named no.md or en.md`);
  const entry = bySlug.get(slug) ?? {};
  entry[lang as 'no' | 'en'] = src;
  bySlug.set(slug, entry);
}

const PALETTE = ['#ff6b35', '#2ec4b6', '#ffbf00', '#e84855', '#5b8cff', '#9b5de5', '#00bb6e', '#f15bb5', '#ff9f1c'];

const all = [...bySlug].map(([slug, { no, en }]) => parseProject(slug, no, en));
// Projects that start in the same month go by slug, so the order is stable.
const work = all.filter((p) => !p.hobby).sort((a, b) => b.from!.localeCompare(a.from!) || b.slug.localeCompare(a.slug));
const hobby = all.filter((p) => p.hobby).sort((a, b) => a.slug.localeCompare(b.slug));
const paint = (list: ProjectSource[]) => list.map((p, i) => ({ ...p, color: p.color ?? PALETTE[i % PALETTE.length] }));

/** Work first, newest first; then hobby projects, which have no dates, by slug. */
export const PROJECTS: ProjectSource[] = [...paint(work), ...paint(hobby)];
