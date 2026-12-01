#!/usr/bin/env node
/**
 * One-time import of projectExperience documents from Sanity into
 * src/content/projects/<slug>.ts (one file per project, NO + EN together).
 *
 *   npm run import:sanity            # writes only files that don't exist yet
 *   npm run import:sanity -- --force # overwrites everything (loses your edits!)
 *
 * Needs SANITY_TOKEN (and optionally SANITY_PROJECT_ID / SANITY_DATASET) in
 * .env.local. The token is only used here, never shipped to the browser.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');

// --- env ---
const env = { ...process.env };
for (const f of ['.env', '.env.local']) {
  const p = join(root, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && !(m[1] in process.env)) env[m[1]] = m[2];
  }
}
const token = env.SANITY_TOKEN;
const projectId = env.SANITY_PROJECT_ID ?? '1momxza1';
const dataset = env.SANITY_DATASET ?? 'production';
if (!token) {
  console.error('Missing SANITY_TOKEN in .env.local');
  process.exit(1);
}

const query = `*[_type == "projectExperience"]{
  language, title, customer, dateFrom, dateTo, "slug": slug.current,
  cover { "url": asset->url, alt },
  customerDescription, projectDescription,
  projectRole[]{ title, description }
} | order(dateFrom desc)`;

const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${encodeURIComponent(query)}`;
const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
if (!res.ok) {
  console.error(`Sanity responded ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const docs = (await res.json()).result;

// --- portable text -> small markdown subset ---
function spans(block) {
  const links = Object.fromEntries((block.markDefs ?? []).filter((d) => d._type === 'link').map((d) => [d._key, d.href]));
  return (block.children ?? [])
    .map((c) => {
      let t = c.text ?? '';
      if (!t.trim()) return t;
      const marks = c.marks ?? [];
      const lead = t.match(/^\s*/)[0];
      const trail = t.match(/\s*$/)[0];
      t = t.trim();
      if (marks.includes('strong')) t = `**${t}**`;
      if (marks.includes('em')) t = `*${t}*`;
      const link = marks.find((m) => links[m]);
      if (link) t = `[${t}](${links[link]})`;
      return lead + t + trail;
    })
    .join('');
}
function toMarkdown(blocks) {
  if (!Array.isArray(blocks)) return '';
  const out = [];
  let prevList = false;
  for (const b of blocks) {
    if (b._type !== 'block') continue;
    const text = spans(b).trim();
    if (!text) continue;
    if (b.listItem) {
      out.push(`${prevList ? '' : '\n'}${b.listItem === 'number' ? '1.' : '-'} ${text}`);
      prevList = true;
    } else {
      const prefix = /^h\d$/.test(b.style ?? '') ? '### ' : '';
      out.push(`\n${prefix}${text}`);
      prevList = false;
    }
  }
  return out.join('\n').trim();
}

// --- group by slug ---
const bySlug = new Map();
for (const d of docs) {
  if (!d.slug || !['no', 'en'].includes(d.language)) continue;
  if (!bySlug.has(d.slug)) bySlug.set(d.slug, {});
  bySlug.get(d.slug)[d.language] = d;
}

const contentDir = join(root, 'src/content/projects');
const coverDir = join(root, 'public/covers');
mkdirSync(contentDir, { recursive: true });
mkdirSync(coverDir, { recursive: true });

const month = (d) => (d ? d.slice(0, 7) : undefined);
const str = (s) => '`' + String(s ?? '').replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';

function lang(d) {
  if (!d) return 'null';
  const roles = (d.projectRole ?? [])
    .map((r) => `      { title: ${str(r.title)}, text: ${str(toMarkdown(r.description))} },`)
    .join('\n');
  return `{
    title: ${str(d.title)},
    customer: ${str(d.customer)},
    customerText: ${str(toMarkdown(d.customerDescription))},
    projectText: ${str(toMarkdown(d.projectDescription))},
    roles: [
${roles}
    ],
  }`;
}

let written = 0;
let skipped = 0;
for (const [slug, pair] of bySlug) {
  const file = join(contentDir, `${slug}.ts`);
  if (existsSync(file) && !force) {
    skipped++;
    continue;
  }
  const base = pair.no ?? pair.en;
  let cover;
  const coverUrl = base.cover?.url ?? pair.en?.cover?.url;
  if (coverUrl) {
    const ext = coverUrl.split('.').pop().split('?')[0];
    const name = `${slug}.${ext}`;
    const img = await fetch(`${coverUrl}?w=1200&fit=max&auto=format`);
    if (img.ok) {
      writeFileSync(join(coverDir, name), Buffer.from(await img.arrayBuffer()));
      cover = `covers/${name}`;
    }
  }
  const minor = /undervisningsassistent/.test(slug);
  const src = `import { project } from '../types';

export default project({
  slug: '${slug}',
  from: '${month(base.dateFrom) ?? ''}',
  to: ${month(base.dateTo) ? `'${month(base.dateTo)}'` : 'undefined'},
  // 'major' = on the ring road, 'minor' = hidden further out in the woods.
  size: '${minor ? 'minor' : 'major'}',
  cover: ${cover ? `'${cover}'` : 'undefined'},
  coverAlt: ${str(base.cover?.alt ?? '')},
  no: ${lang(pair.no ?? pair.en)},
  en: ${lang(pair.en ?? pair.no)},
});
`;
  writeFileSync(file, src);
  written++;
}
console.log(`Projects: ${written} written, ${skipped} skipped (already exist). Use --force to overwrite.`);
