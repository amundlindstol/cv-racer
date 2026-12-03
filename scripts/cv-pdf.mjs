#!/usr/bin/env node
/**
 * Prints the /cv/ page to public/cv/Amund-Lindstol-CV.pdf (Norwegian) and
 * public/cv/Amund-Lindstol-CV-en.pdf (English) with headless Chrome.
 *
 *   npm run cv:pdf
 *
 * Run it after editing src/content/cv/*.md or a project, then commit the PDFs.
 * Uses Google Chrome (or Chromium / Edge); set CHROME=/path/to/chrome if it
 * is installed somewhere unusual.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { build, preview } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = { no: 'Amund-Lindstol-CV.pdf', en: 'Amund-Lindstol-CV-en.pdf' };

const candidates = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) {
  console.error('✗ Could not find Chrome. Set CHROME=/path/to/chrome and try again.');
  process.exit(1);
}

// Print the production build, exactly what lindstol.dev/cv/ serves.
// Chrome must run async: a sync call would block this process's server.
const tmp = mkdtempSync(join(tmpdir(), 'cv-pdf-'));
const outDir = join(tmp, 'dist');
await build({ root, logLevel: 'error', build: { outDir, emptyOutDir: true } });
const server = await preview({ root, logLevel: 'error', build: { outDir }, preview: { port: 0 } });
const base = server.resolvedUrls.local[0];

try {
  for (const [lang, name] of Object.entries(OUT)) {
    const out = join(root, 'public/cv', name);
    await promisify(execFile)(
      chrome,
      [
        '--headless',
        '--disable-gpu',
        '--no-first-run',
        '--no-pdf-header-footer',
        `--user-data-dir=${join(tmp, 'chrome')}`,
        `--print-to-pdf=${out}`,
        `${base}cv/?lang=${lang}`,
      ],
      { timeout: 60_000 },
    );
    console.log(`✓ public/cv/${name} (${Math.round(statSync(out).size / 1024)} kB)`);
  }
} finally {
  await server.close();
  rmSync(tmp, { recursive: true, force: true });
}
