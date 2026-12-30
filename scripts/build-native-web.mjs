import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'www');

const requiredFiles = [
  'index.html',
  'app.js',
  'styles.css',
  'manifest.webmanifest',
];
const requiredDirectories = ['assets', 'data'];

for (const file of requiredFiles) {
  if (!existsSync(resolve(root, file))) {
    throw new Error(`Arquivo obrigatório ausente: ${file}`);
  }
}
for (const directory of requiredDirectories) {
  if (!existsSync(resolve(root, directory))) {
    throw new Error(`Pasta obrigatória ausente: ${directory}`);
  }
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of requiredFiles) {
  cpSync(resolve(root, file), resolve(output, file));
}
for (const directory of requiredDirectories) {
  cpSync(resolve(root, directory), resolve(output, directory), { recursive: true });
}

// The web/PWA build keeps its own service worker. The bundled Android WebView
// uses the native app lifecycle and must not register the PWA service worker.
const appPath = resolve(output, 'app.js');
const originalApp = readFileSync(appPath, 'utf8');
const serviceWorkerGuard = "if('serviceWorker' in navigator){";
const nativeServiceWorkerGuard = "if(!window.__MEUTREINO_NATIVE_BUILD__ && 'serviceWorker' in navigator){";
const occurrences = originalApp.split(serviceWorkerGuard).length - 1;

if (occurrences !== 1) {
  throw new Error(
    `Esperava encontrar exatamente 1 ponto de registro do Service Worker; encontrados: ${occurrences}. Build cancelado para evitar alteração incompleta.`
  );
}

const nativeApp = originalApp.replace(serviceWorkerGuard, nativeServiceWorkerGuard);
writeFileSync(
  appPath,
  `window.__MEUTREINO_NATIVE_BUILD__ = true;\n${nativeApp}`,
  'utf8'
);

/*
 * Android edge-to-edge: reserve the status-bar inset inside the sticky header.
 * Only the generated native bundle receives this override; the PWA stays unchanged.
 */
const nativeSafeAreaCss = `
/* Meu Treino Android: keep the header below the Android status bar. */
.topbar {
  padding-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) !important;
  height: calc(72px + var(--safe-area-inset-top, env(safe-area-inset-top, 0px))) !important;
}
@media (max-width: 420px) {
  .topbar {
    height: calc(66px + var(--safe-area-inset-top, env(safe-area-inset-top, 0px))) !important;
  }
}
`;
appendFileSync(resolve(output, 'styles.css'), `\n${nativeSafeAreaCss}\n`, 'utf8');

if (existsSync(resolve(output, 'sw.js'))) {
  throw new Error('O Service Worker não deveria ser copiado para o pacote Android.');
}

console.log('Web assets do Meu Treino preparados em ./www');
console.log('Service Worker PWA desativado somente na cópia Android; arquivos originais preservados.');
