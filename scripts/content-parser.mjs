/**
 * Loads the content parsers (src/content/parse.ts, src/content/cv-parse.ts)
 * from a plain Node script on any Node version: esbuild (which Vite already
 * installs) strips the types first.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const load = async (name) => {
  const file = join(dirname(fileURLToPath(import.meta.url)), '../src/content', name);
  const { code } = transformSync(readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm' });
  return import(`data:text/javascript,${encodeURIComponent(code)}`);
};

export const { parseProject } = await load('parse.ts');
export const { parseCv } = await load('cv-parse.ts');
