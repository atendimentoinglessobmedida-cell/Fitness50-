import {readdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

const root = 'dist';
async function walk(directory) {
  const files = await readdir(directory,{withFileTypes:true});
  const paths = await Promise.all(files.map(entry => {
    const path = join(directory,entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }));
  return paths.flat();
}

const all = await walk(root);
const isOcr = path => path.split('\\').join('/').startsWith(root + '/ocr/');
const paths = all.filter(path => /\.(html|css|js|png|json)$/.test(path) && !/[\/](?:sw\.js|version\.json)$/.test(path) && !isOcr(path)).sort();
const ocrHash = createHash('sha256');
for (const path of all.filter(isOcr).sort()) ocrHash.update(path).update(await readFile(path));
const ocrCache = 'fitness50-ocr-' + ocrHash.digest('hex').slice(0,12);
const hash = createHash('sha256');
for (const path of paths) hash.update(path).update(await readFile(path));
const cache = 'fitness50-shell-' + hash.digest('hex').slice(0,16);
const assets = paths.map(path=>'/'+path.slice(root.length+1).replaceAll('\\','/'));
const worker = `const CACHE = ${JSON.stringify(cache)};
const OCR_CACHE = ${JSON.stringify(ocrCache)};
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => (key.startsWith('fitness50-shell-') && key !== CACHE) || (key.startsWith('fitness50-ocr-') && key !== OCR_CACHE))
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/ocr/')) {
    event.respondWith(caches.open(OCR_CACHE).then(cache => cache.match(request).then(hit => hit || fetch(request).then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    }))));
    return;
  }
  if (request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then(cache => cache.match('/index.html'))));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname)).then(hit => hit || fetch(request)));
  }
});`;
await writeFile(join(root,'sw.js'),worker);
