// Baut aus src/index.html zwei Varianten nach dist/:
//   Diashow.html  Einzeldatei, Mediabunny eingebettet (file:// und offline)
//   index.html    + vendor/mediabunny.min.mjs (für einen Webserver)
// Aufruf: node build.mjs
import { readFile, writeFile, mkdir, copyFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const SRC = join(root, 'src', 'index.html');
const DIST = join(root, 'dist');
const kB = n => (n / 1024).toFixed(1) + ' kB';

const quelle = await readFile(SRC, 'utf8');

// Eine Wahrheit für die Version: die CDN-URL in der Quelle.
const urlZeile = /^const MB_URL = '(https:\/\/cdn\.jsdelivr\.net\/npm\/mediabunny@([\d.]+)\/[^']+)';$/m;
const m = quelle.match(urlZeile);
if (!m) throw new Error('MB_URL-Zeile in src/index.html nicht gefunden.');
const [, cdnUrl, version] = m;

// Lib einmalig holen und in vendor/ cachen.
const libPfad = join(root, 'vendor', `mediabunny-${version}.min.mjs`);
if (!existsSync(libPfad)) {
  console.log(`Lade Mediabunny ${version} …`);
  const res = await fetch(cdnUrl);
  if (!res.ok) throw new Error(`Download fehlgeschlagen: HTTP ${res.status}`);
  await mkdir(dirname(libPfad), { recursive: true });
  await writeFile(libPfad, Buffer.from(await res.arrayBuffer()));
}
const lib = await readFile(libPfad, 'utf8');

// Ersetzt genau eine Stelle; bricht ab, wenn die Quelle sich geändert hat.
function ersetze(text, alt, neu) {
  if (text.split(alt).length !== 2) throw new Error(`Erwartet genau ein Vorkommen von: ${alt}`);
  return text.replace(alt, () => neu);
}
const HINWEIS_ALT = 'Mediabunny wird erst beim Start aus dem Internet geladen.';
const IMPORT_ALT = 'try { MB = await import(MB_URL); }';

// --- Diashow.html: Lib als text/plain einbetten, per Blob-URL importieren ---
if (lib.includes('<!--')) throw new Error('Lib enthält "<!--", Einbettung unsicher.');
const eingebettet = lib.replace(/<\/script/gi, '<\\/script');
let einzel = quelle;
einzel = ersetze(einzel, urlZeile.exec(quelle)[0],
  `const MB_QUELLE = () => document.getElementById('mb-src').textContent;`);
einzel = ersetze(einzel, IMPORT_ALT,
  `try { MB = await import(URL.createObjectURL(new Blob([MB_QUELLE()], { type: 'text/javascript' }))); }`);
einzel = ersetze(einzel, HINWEIS_ALT, 'Mediabunny ist eingebaut, das funktioniert auch offline.');
einzel = ersetze(einzel, '</body>',
  `<script type="text/plain" id="mb-src">${eingebettet}</script>\n</body>`);

// --- index.html: Lib lokal neben der Datei ---
let server = quelle;
server = ersetze(server, urlZeile.exec(quelle)[0], `const MB_URL = './vendor/mediabunny.min.mjs';`);
server = ersetze(server, HINWEIS_ALT, 'Mediabunny wird erst beim Start vom eigenen Server geladen.');

await mkdir(join(DIST, 'vendor'), { recursive: true });
await writeFile(join(DIST, 'Diashow.html'), einzel);
await writeFile(join(DIST, 'index.html'), server);
await copyFile(libPfad, join(DIST, 'vendor', 'mediabunny.min.mjs'));

// --- Kontrolle: keine Netzreferenzen mehr in den Ergebnissen ---
for (const datei of ['Diashow.html', 'index.html']) {
  const text = await readFile(join(DIST, datei), 'utf8');
  const treffer = text.replace(eingebettet, '').match(/https?:\/\/[^\s'"<>)]+/g);
  if (treffer) throw new Error(`${datei} enthält Netzreferenzen: ${[...new Set(treffer)].join(', ')}`);
}

console.log(`Mediabunny ${version}`);
for (const d of ['Diashow.html', 'index.html', 'vendor/mediabunny.min.mjs'])
  console.log(`  dist/${d}  ${kB((await stat(join(DIST, d))).size)}`);
