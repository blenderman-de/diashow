import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Dev-Server für src/index.html. Das Release-Bauen übernimmt build.mjs, nicht Vite.
// server/ (config.yaml, Demo-Bilder) wird im Dev-Betrieb wie auf dem Server ausgeliefert.
export default defineConfig({
  root: 'src',
  publicDir: fileURLToPath(new URL('./server', import.meta.url)),
  server: { open: true },
});
