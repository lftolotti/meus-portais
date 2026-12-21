'use strict';
const scope = new URL(self.registration.scope);
const prefix = `meus-portais-publicos:${scope.pathname}:`;
const cacheName = `${prefix}v6-portais-light`;
const publicFiles = new Set([
  './', './index.html', './radar.html', './relogios.html', './site.css', './portais.css', './portal-capa.svg', './radar.webp', './icone.svg',
  './icone-iphone.png', './icone-192.png', './icone-512.png', './manifest.json', './instalar.js', './filtros-relogios.js',
  './foto-seiko.webp', './foto-knot.webp', './foto-dennison.webp', './foto-citizen.webp', './foto-formula.webp', './foto-senna.webp',
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    Array.from(publicFiles, url => new Request(url, { cache: 'reload', credentials: 'omit' }))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  // Exact, versioned public allowlist: never intercept other paths, queries, or origins.
  if (request.method !== 'GET' || !publicFiles.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected && response.url === request.url) {
        try { await cache.put(request, response.clone()); } catch (_) { /* Network still works. */ }
      }
      return response;
    } catch (error) {
      const offline = await cache.match(request);
      if (offline) return offline;
      throw error;
    }
  })());
});
