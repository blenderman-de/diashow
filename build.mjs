// Baut aus src/index.html zwei Varianten nach dist/:
//   Diashow.html  Einzeldatei, Mediabunny eingebettet, ohne Konfigurationsdatei (file:// und offline)
//   web/          index.html, vendor/ und der Inhalt von web/ (config.yaml, Demo-Bilder) für einen Webserver
// Aufruf: node build.mjs
import { readFile, writeFile, mkdir, copyFile, stat, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const SRC = join(root, 'src', 'index.html');
const WEB = join(root, 'web');
const DIST = join(root, 'dist');
const DIST_WEB = join(DIST, 'web');
const kB = n => (n / 1024).toFixed(1) + ' kB';

const quelle = await readFile(SRC, 'utf8');

// Ersetzt genau eine Stelle; bricht ab, wenn die Quelle sich geändert hat.
function ersetze(text, alt, neu) {
  if (text.split(alt).length !== 2) throw new Error(`Erwartet genau ein Vorkommen von: ${alt}`);
  return text.replace(alt, () => neu);
}

// Eine Wahrheit für die Version: die CDN-URL in der Quelle. Die Lib wird einmal geholt und in vendor/ gecacht.
async function holeLib(konstante, paket, datei) {
  const re = new RegExp(`^const ${konstante} = '(https:\\/\\/cdn\\.jsdelivr\\.net\\/npm\\/${paket}@([\\d.]+)\\/[^']+)';$`, 'm');
  const m = quelle.match(re);
  if (!m) throw new Error(`${konstante}-Zeile in src/index.html nicht gefunden.`);
  const [zeile, url, version] = m;
  const pfad = join(root, 'vendor', `${paket}-${version}.${datei}`);
  if (!existsSync(pfad)) {
    console.log(`Lade ${paket} ${version} …`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Download fehlgeschlagen (${paket}): HTTP ${res.status}`);
    await mkdir(dirname(pfad), { recursive: true });
    await writeFile(pfad, Buffer.from(await res.arrayBuffer()));
  }
  return { zeile, pfad, version, text: await readFile(pfad, 'utf8') };
}
const mb = await holeLib('MB_URL', 'mediabunny', 'min.mjs');
const yaml = await holeLib('YAML_URL', 'js-yaml', 'min.mjs');

await rm(DIST, { recursive: true, force: true });

// Versionsnummer für die Hilfe, einzige Quelle ist package.json ("npm version"); im Dev-Betrieb steht dort "dev"
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const basis = ersetze(quelle, '<span id="version">dev</span>', `<span id="version">v${version}</span>`);

// --- Diashow.html: Mediabunny als text/plain einbetten, per Blob-URL importieren; keine config.yaml ---
if (mb.text.includes('<!--')) throw new Error('Lib enthält "<!--", Einbettung unsicher.');
const eingebettet = mb.text.replace(/<\/script/gi, '<\\/script');
let einzel = basis;
einzel = ersetze(einzel, mb.zeile, `const MB_QUELLE = () => document.getElementById('mb-src').textContent;`);
einzel = ersetze(einzel, 'try { MB = await import(MB_URL); }',
  `try { MB = await import(URL.createObjectURL(new Blob([MB_QUELLE()], { type: 'text/javascript' }))); }`);
einzel = ersetze(einzel, yaml.zeile, `const YAML_URL = '';`);
einzel = ersetze(einzel, `const MODUS = 'server';`, `const MODUS = 'offline';`);
einzel = ersetze(einzel, '</body>', `<script type="text/plain" id="mb-src">${eingebettet}</script>\n</body>`);

// --- web/index.html: Libs lokal neben der Datei, config.yaml und Demo-Bilder aus web/ ---
let web = basis;
web = ersetze(web, mb.zeile, `const MB_URL = './vendor/mediabunny.min.mjs';`);
web = ersetze(web, yaml.zeile, `const YAML_URL = './vendor/js-yaml.min.mjs';`);

await mkdir(join(DIST_WEB, 'vendor'), { recursive: true });
await writeFile(join(DIST, 'Diashow.html'), einzel);
await writeFile(join(DIST_WEB, 'index.html'), web);
await copyFile(mb.pfad, join(DIST_WEB, 'vendor', 'mediabunny.min.mjs'));
await copyFile(yaml.pfad, join(DIST_WEB, 'vendor', 'js-yaml.min.mjs'));
if (existsSync(WEB)) await cp(WEB, DIST_WEB, { recursive: true });

// --- Kontrolle: keine Netzreferenzen mehr in den HTML-Dateien ---
for (const datei of ['Diashow.html', 'web/index.html']) {
  const text = await readFile(join(DIST, datei), 'utf8');
  const treffer = text.replace(eingebettet, '').match(/https?:\/\/[^\s'"<>)]+/g);
  if (treffer) throw new Error(`${datei} enthält Netzreferenzen: ${[...new Set(treffer)].join(', ')}`);
}

console.log(`Mediabunny ${mb.version}, js-yaml ${yaml.version}`);
for (const d of ['Diashow.html', 'web/index.html', 'web/vendor/mediabunny.min.mjs', 'web/vendor/js-yaml.min.mjs'])
  console.log(`  dist/${d}  ${kB((await stat(join(DIST, d))).size)}`);
