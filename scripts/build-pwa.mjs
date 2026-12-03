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

const paths = (await walk(root)).filter(path => /\.(html|css|js|png|json|woff2?)$/.test(path) && !/[\/](?:sw\.js|version\.json)$/.test(path)).sort();
const hash = createHash('sha256');
for (const path of paths) hash.update(path).update(await readFile(path));
const cache = 'fitness50-shell-' + hash.digest('hex').slice(0,16);
const assets = paths.map(path=>path.slice(root.length+1).replaceAll('\\','/'));
const worker = `const CACHE = ${JSON.stringify(cache)};
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL("index.html", SCOPE).pathname;
const ASSETS = ${JSON.stringify(assets)}.map(path => new URL(path, SCOPE).pathname);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('fitness50-shell-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === INDEX)) {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then(cache => cache.match(INDEX))));
  } else if (ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname)).then(hit => hit || fetch(request)));
  }
});`;
await writeFile(join(root,'sw.js'),worker);
