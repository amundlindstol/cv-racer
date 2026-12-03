/**
 * Loads src/content/parse.ts from a plain Node script on any Node version:
 * esbuild (which Vite already installs) strips the types first.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const file = join(dirname(fileURLToPath(import.meta.url)), '../src/content/parse.ts');
const { code } = transformSync(readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm' });
export const { parseProject } = await import(`data:text/javascript,${encodeURIComponent(code)}`);
