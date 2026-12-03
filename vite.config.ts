import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Two pages: the game (/) and the printable CV (/cv/).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        cv: resolve(__dirname, 'cv/index.html'),
      },
    },
  },
});
