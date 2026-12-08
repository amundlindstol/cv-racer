import type { Lang, ProjectSource, ProjectText } from './types';

/**
 * Reads the Markdown project files in ./projects/<slug>/{no,en}.md.
 *
 * Each file is a frontmatter block followed by `## ` sections:
 *
 *   ---
 *   title: Givy
 *   customer: Givy
 *   from: 2025-03          (shared fields: only in no.md)
 *   ---
 *
 *   ## Kunde               (en.md: ## Customer)
 *   ## Prosjekt            (en.md: ## Project)
 *   ## Rolle: <title>      (en.md: ## Role: <title>), one per role
 *
 * Projects with `hobby: true` have no customer or dates, so they skip those fields and the customer section.
 *
 * This file has no runtime imports so Node can run it directly
 * (scripts/check-content.mjs).
 */

/** Most chips on a project page; the CV shows the full cvTech list. */
export const MAX_TECH = 4;

const SHARED = ['from', 'to', 'size', 'featured', 'hobby', 'tech', 'cvTech', 'cover', 'coverAlt', 'color'] as const;
const PER_LANG = ['title', 'customer', 'tagline'] as const;

const HEADINGS: Record<Lang, { customer: string; project: string; role: string }> = {
  no: { customer: 'Kunde', project: 'Prosjekt', role: 'Rolle' },
  en: { customer: 'Customer', project: 'Project', role: 'Role' },
};

interface ParsedFile {
  fields: Record<string, string>;
  text: ProjectText;
}

/** `hobby` is only written in no.md, so en.md gets it passed in. */
function parseFile(src: string, lang: Lang, where: string, hobby = false): ParsedFile {
  const fail = (msg: string): never => {
    throw new Error(`${where}: ${msg}`);
  };
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  if (lines[0].trim() !== '---') fail('must start with a "---" frontmatter line');
  const end = lines.indexOf('---', 1);
  if (end < 0) fail('frontmatter has no closing "---" line');

  const fields: Record<string, string> = {};
  for (const [i, line] of lines.slice(1, end).entries()) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z]+):(.*)$/);
    if (!m) fail(`line ${i + 2}: expected "key: value", got "${line}"`);
    const [, key, value] = m!;
    const allowed: readonly string[] = lang === 'no' ? [...SHARED, ...PER_LANG] : PER_LANG;
    if (!allowed.includes(key)) {
      fail(
        (SHARED as readonly string[]).includes(key)
          ? `"${key}" belongs in no.md only (it is shared by both languages)`
          : `unknown field "${key}" (allowed: ${allowed.join(', ')})`,
      );
    }
    fields[key] = value.trim();
  }

  const h = HEADINGS[lang];
  const sections: { heading: string; body: string[] }[] = [];
  for (const line of lines.slice(end + 1)) {
    const m = line.match(/^## (.*)$/);
    if (m) sections.push({ heading: m[1].trim(), body: [] });
    else if (sections.length) sections[sections.length - 1].body.push(line);
    else if (line.trim()) fail(`text before the first "## ${h.customer}" heading`);
  }

  let customerText: string | undefined;
  let projectText: string | undefined;
  const roles: { title: string; text: string }[] = [];
  const roleRe = new RegExp(`^${h.role}:\\s*(.+)$`);
  for (const s of sections) {
    const body = s.body.join('\n').trim();
    const role = s.heading.match(roleRe);
    if (s.heading === h.customer) customerText = body;
    else if (s.heading === h.project) projectText = body;
    else if (role) roles.push({ title: role[1].trim(), text: body });
    else fail(`unknown heading "## ${s.heading}" (use ${h.customer}, ${h.project} or "${h.role}: <title>")`);
  }

  if (!fields.title) fail('missing "title"');
  if (hobby || fields.hobby === 'true') {
    if (fields.customer || customerText) fail('hobby projects have no customer');
  } else {
    if (fields.customer === undefined) fail('missing "customer"');
    if (customerText === undefined) fail(`missing "## ${h.customer}" section`);
  }
  if (projectText === undefined) fail(`missing "## ${h.project}" section`);

  const text: ProjectText = { title: fields.title, customer: fields.customer ?? '', customerText: customerText ?? '', projectText: projectText!, roles };
  if (fields.tagline) text.tagline = fields.tagline;
  return { fields, text };
}

/** Builds one project from the text of its no.md and en.md. */
export function parseProject(slug: string, noSrc: string | undefined, enSrc: string | undefined): ProjectSource {
  const where = (l: Lang) => `src/content/projects/${slug}/${l}.md`;
  if (noSrc === undefined) throw new Error(`${where('no')} is missing`);
  if (enSrc === undefined) throw new Error(`${where('en')} is missing`);
  const no = parseFile(noSrc, 'no', where('no'));
  const f = no.fields;
  const en = parseFile(enSrc, 'en', where('en'), f.hobby === 'true');
  const fail = (msg: string): never => {
    throw new Error(`${where('no')}: ${msg}`);
  };

  const month = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (f.hobby === 'true') {
    if (f.from || f.to) fail('hobby projects have no "from" or "to"');
  } else if (!month.test(f.from ?? '')) fail(`"from" must be YYYY-MM, got "${f.from ?? ''}"`);
  if (f.to && !month.test(f.to)) fail(`"to" must be YYYY-MM or empty, got "${f.to}"`);
  if (f.size !== 'major' && f.size !== 'minor') fail(`"size" must be major or minor, got "${f.size ?? ''}"`);

  const p: ProjectSource = { slug, size: f.size as ProjectSource['size'], no: no.text, en: en.text };
  if (f.from) p.from = f.from;
  if (f.to) p.to = f.to;
  for (const key of ['featured', 'hobby'] as const) {
    if (f[key] && f[key] !== 'true' && f[key] !== 'false') fail(`"${key}" must be true or false, got "${f[key]}"`);
    if (f[key] === 'true') p[key] = true;
  }
  if (f.cover) p.cover = f.cover;
  if (f.coverAlt !== undefined) p.coverAlt = f.coverAlt;
  if (f.color) p.color = f.color;
  if (f.tech) p.tech = f.tech.split(',').map((t) => t.trim()).filter(Boolean);
  // The site shows only a few key technologies; the full list goes in cvTech.
  if (p.tech && p.tech.length > MAX_TECH) fail(`"tech" lists ${p.tech.length} technologies; keep the ${MAX_TECH} most relevant and put the rest in "cvTech"`);
  if (f.cvTech) p.cvTech = f.cvTech.split(',').map((t) => t.trim()).filter(Boolean);
  return p;
}
