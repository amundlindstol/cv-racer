#!/usr/bin/env node
/**
 * Parses every src/content/projects/<slug>/{no,en}.md and src/content/cv/{no,en}.md
 * and fails with a clear message if one is malformed. Runs before `npm run build` (the game itself
 * only parses them in the browser, so a broken file would otherwise ship).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCv, parseProject } from './content-parser.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../src/content/projects');
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : undefined);
let errors = 0;
let count = 0;
for (const slug of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  try {
    parseProject(slug, read(join(dir, slug, 'no.md')), read(join(dir, slug, 'en.md')));
    count++;
  } catch (e) {
    console.error(`✗ ${e.message}`);
    errors++;
  }
}
const cvDir = join(dir, '../cv');
for (const lang of ['no', 'en']) {
  try {
    parseCv(read(join(cvDir, `${lang}.md`)), lang);
  } catch (e) {
    console.error(`✗ ${e.message}`);
    errors++;
  }
}
if (errors) process.exit(1);
console.log(`✓ ${count} projects and the CV OK`);
