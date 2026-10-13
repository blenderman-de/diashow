import { defineConfig } from 'vite';

// Dev-Server für src/index.html. Das Release-Bauen übernimmt build.mjs, nicht Vite.
export default defineConfig({
  root: 'src',
  server: { open: true },
});
