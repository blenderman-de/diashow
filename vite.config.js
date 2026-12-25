import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Dev-Server für src/index.html. Das Release-Bauen übernimmt build.mjs, nicht Vite.
// web/ (config.yaml, Demo-Bilder) wird im Dev-Betrieb wie auf dem Server ausgeliefert.
export default defineConfig({
  root: 'src',
  publicDir: fileURLToPath(new URL('./web', import.meta.url)),
  server: { open: true },
});
