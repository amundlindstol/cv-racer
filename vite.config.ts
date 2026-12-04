import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { yearsInWords } from './src/content/experience';

// Two pages: the game (/) and the printable CV (/cv/).
export default defineConfig({
  plugins: [
    {
      // index.html's structured data says how long Amund has worked: fill it in at build time.
      name: 'years-of-experience',
      transformIndexHtml: (html) => html.replace(/%YEARS_NO%/g, yearsInWords('no')),
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        cv: resolve(__dirname, 'cv/index.html'),
      },
    },
  },
});
