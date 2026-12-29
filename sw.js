'use strict';
const scope = new URL(self.registration.scope);
const prefix = `meus-portais-publicos:${scope.pathname}:`;
const cacheName = `${prefix}v78-ed29`;
const publicFiles = new Set([
 './capa-ed25-barkoutsiders-naval-watch-howl003.webp',
 './capa-ed25-bradley-mickey-cabeca-movel.webp',
 './capa-ed25-tag-f1-calibre-5-calibre-16-o-que-mudou.webp',
 './capa-ed25-tissot-gentleman-38-azul.webp',
 './capa-ed26-knis-koku-seigaiha-37.webp',
 './capa-ed26-nivada-super-antarctic-centenario-38.webp',
 './capa-ed26-tag-formula1-ceramica-branca-37-2010.webp',
 './capa-ed26-timex-electric-mickey-balanco.webp',
 './capa-ed27-corniche-visionnaire-retangular-24.webp',
 './capa-ed27-mickey-bicentenario-1976-bradley.webp',
 './capa-ed27-seiko-star-time-the-moment-705.webp',
 './capa-ed27-tag-f1-primeira-geracao-fibra-de-vidro.webp',
 './capa-ed28-bradley-mickey-angels-and-demons-tom-hanks.webp',
 './capa-ed28-farer-alert-navy-36-mm-calibre-la-joux-perret.webp',
 './capa-ed28-seiko-presage-hcb012-hcb013-jardim-de-inverno.webp',
 './capa-ed28-tag-f1-nome-veio-da-mclaren.webp',
 './capa-ed29-citizen-sorcerer-mickey-macys-100-anos.webp',
 './capa-ed29-horage-revolution-3-superjust-microreg.webp',
 './capa-ed29-rolex-aumento-2027-so-no-aco.webp',
 './capa-ed29-tag-f1-2004-volta-e-o-nome-no-mostrador.webp',
 './colecao-anders-ac1-ficha.webp',
 './colecao-anders-ac1.html',
 './colecao-anders-ac1.webp',
 './colecao-anders-ac2-ficha.webp',
 './colecao-anders-ac2.html',
 './colecao-anders-ac2.webp',
 './colecao-bradley-mickey-ficha.webp',
 './colecao-bradley-mickey.html',
 './colecao-bradley-mickey.webp',
 './colecao-cartier-ficha.webp',
 './colecao-cartier.html',
 './colecao-cartier.webp',
 './colecao-casio-a700wm-7a-ficha.webp',
 './colecao-casio-a700wm-7a.html',
 './colecao-casio-a700wm-7a.webp',
 './colecao-casio-ca53w-ficha.webp',
 './colecao-casio-ca53w.html',
 './colecao-casio-ca53w.webp',
 './colecao-casio-f91w-ficha.webp',
 './colecao-casio-f91w.html',
 './colecao-casio-f91w.webp',
 './colecao-champion-bob-esponja-ficha.webp',
 './colecao-champion-bob-esponja.html',
 './colecao-champion-bob-esponja.webp',
 './colecao-disney-quartz-mickey-ficha.webp',
 './colecao-disney-quartz-mickey.html',
 './colecao-disney-quartz-mickey.webp',
 './colecao-fc-270-ficha.webp',
 './colecao-fc-270.html',
 './colecao-fc-270.webp',
 './colecao-grand-seiko-sbgw231-ficha.webp',
 './colecao-grand-seiko-sbgw231.html',
 './colecao-grand-seiko-sbgw231.webp',
 './colecao-helbros-mickey-ficha.webp',
 './colecao-helbros-mickey.html',
 './colecao-helbros-mickey.webp',
 './colecao-ingersoll-mickey-ficha.webp',
 './colecao-ingersoll-mickey.html',
 './colecao-ingersoll-mickey.webp',
 './colecao-ingersoll-mod-mickey-ficha.webp',
 './colecao-ingersoll-mod-mickey.html',
 './colecao-ingersoll-mod-mickey.webp',
 './colecao-kiwame-mune-ficha.webp',
 './colecao-kiwame-mune.html',
 './colecao-kiwame-mune.webp',
 './colecao-lorus-mickey-dourado-ficha.webp',
 './colecao-lorus-mickey-dourado.html',
 './colecao-lorus-mickey-dourado.webp',
 './colecao-lorus-mickey-feiticeiro-ficha.webp',
 './colecao-lorus-mickey-feiticeiro.html',
 './colecao-lorus-mickey-feiticeiro.webp',
 './colecao-lorus-mickey-ficha.webp',
 './colecao-lorus-mickey.html',
 './colecao-lorus-mickey.webp',
 './colecao-michael-graves-ficha.webp',
 './colecao-michael-graves.html',
 './colecao-michael-graves.webp',
 './colecao-mickey-club-ficha.webp',
 './colecao-mickey-club.html',
 './colecao-mickey-club.webp',
 './colecao-omega-seamaster-ficha.webp',
 './colecao-omega-seamaster.html',
 './colecao-omega-seamaster.webp',
 './colecao-orient-3star-469ss083f-ficha.webp',
 './colecao-orient-3star-469ss083f.html',
 './colecao-orient-3star-469ss083f.webp',
 './colecao-orient-ra-ac0r04n-ficha.webp',
 './colecao-orient-ra-ac0r04n.html',
 './colecao-orient-ra-ac0r04n.webp',
 './colecao-seiko-5-mickey-ficha.webp',
 './colecao-seiko-5-mickey.html',
 './colecao-seiko-5-mickey.webp',
 './colecao-seiko-5000-7000-mickey-ficha.webp',
 './colecao-seiko-5000-7000-mickey.html',
 './colecao-seiko-5000-7000-mickey.webp',
 './colecao-seiko-credor-2f70-5340-ficha.webp',
 './colecao-seiko-credor-2f70-5340.html',
 './colecao-seiko-credor-2f70-5340.webp',
 './colecao-seiko-sbtr053-ficha.webp',
 './colecao-seiko-sbtr053.html',
 './colecao-seiko-sbtr053.webp',
 './colecao-seiko-seikomatic-r-ficha.webp',
 './colecao-seiko-seikomatic-r.html',
 './colecao-seiko-seikomatic-r.webp',
 './colecao-seiko-spb524-ficha.webp',
 './colecao-seiko-spb524.html',
 './colecao-seiko-spb524.webp',
 './colecao-sugess-s465-sr-s-ficha.webp',
 './colecao-sugess-s465-sr-s.html',
 './colecao-sugess-s465-sr-s.webp',
 './colecao-swatch-ap-royal-pop-ficha.webp',
 './colecao-swatch-ap-royal-pop.html',
 './colecao-swatch-ap-royal-pop.webp',
 './colecao-swatch-spot-mickey-ficha.webp',
 './colecao-swatch-spot-mickey.html',
 './colecao-swatch-spot-mickey.webp',
 './colecao-tag-f1-372513-ficha.webp',
 './colecao-tag-f1-372513.html',
 './colecao-tag-f1-372513.webp',
 './colecao-tag-f1-373513-ficha.webp',
 './colecao-tag-f1-373513.html',
 './colecao-tag-f1-373513.webp',
 './colecao-tag-f1-381513-ficha.webp',
 './colecao-tag-f1-381513.html',
 './colecao-tag-f1-381513.webp',
 './colecao-tag-f1-385513-ficha.webp',
 './colecao-tag-f1-385513.html',
 './colecao-tag-f1-385513.webp',
 './colecao-tag-f1-ficha.webp',
 './colecao-tag-f1.html',
 './colecao-tag-f1.webp',
 './colecao-tag-wa1211-ficha.webp',
 './colecao-tag-wa1211.html',
 './colecao-tag-wa1211.webp',
 './colecao.html',
 './edicoes.js',
 './filtros-relogios.js',
 './foto-ed25-barkoutsiders-naval-watch-howl003.webp',
 './foto-ed25-bradley-mickey-cabeca-movel.webp',
 './foto-ed25-tag-f1-calibre-5-calibre-16-o-que-mudou.webp',
 './foto-ed25-tissot-gentleman-38-azul.webp',
 './foto-ed26-knis-koku-seigaiha-37.webp',
 './foto-ed26-nivada-super-antarctic-centenario-38.webp',
 './foto-ed26-tag-formula1-ceramica-branca-37-2010.webp',
 './foto-ed26-timex-electric-mickey-balanco.webp',
 './foto-ed27-corniche-visionnaire-retangular-24.webp',
 './foto-ed27-mickey-bicentenario-1976-bradley.webp',
 './foto-ed27-seiko-star-time-the-moment-705.webp',
 './foto-ed27-tag-f1-primeira-geracao-fibra-de-vidro.webp',
 './foto-ed28-bradley-mickey-angels-and-demons-tom-hanks.webp',
 './foto-ed28-farer-alert-navy-36-mm-calibre-la-joux-perret.webp',
 './foto-ed28-seiko-presage-hcb012-hcb013-jardim-de-inverno.webp',
 './foto-ed28-tag-f1-nome-veio-da-mclaren.webp',
 './foto-ed29-citizen-sorcerer-mickey-macys-100-anos.webp',
 './foto-ed29-horage-revolution-3-superjust-microreg.webp',
 './foto-ed29-rolex-aumento-2027-so-no-aco.webp',
 './foto-ed29-tag-f1-2004-volta-e-o-nome-no-mostrador.webp',
 './home-colecao-coeso.webp',
 './home-relogios-coeso.webp',
 './icone-192.png',
 './icone-512.png',
 './icone-iphone.png',
 './icone.svg',
 './index.html',
 './instalar.js',
 './manifest.json',
 './materia-radar-acm-lojas.webp',
 './materia-radar-browserstack-leitores-tela.webp',
 './materia-radar-china-gbt37668.webp',
 './materia-radar-figma-diretrizes.webp',
 './materia-radar-meta-agentes.webp',
 './pautas-relogios.html',
 './portais.css',
 './portal-capa.svg',
 './radar-acm-lojas.html',
 './radar-acm-lojas.webp',
 './radar-browserstack-leitores-tela.html',
 './radar-browserstack-leitores-tela.webp',
 './radar-china-gbt37668.html',
 './radar-china-gbt37668.webp',
 './radar-decidim-design-system-v1.html',
 './radar-decidim-migracao.png',
 './radar-euro-digital-acessivel.html',
 './radar-euro-digital.png',
 './radar-figma-diretrizes.html',
 './radar-figma-diretrizes.webp',
 './radar-meta-agentes.html',
 './radar-meta-agentes.webp',
 './radar-nigeria-design-system.html',
 './radar-nigeria-design-system.png',
 './radar-nz-canal-unico.png',
 './radar-nz-mercado-online.html',
 './radar-polonia-acessibilidade-telecom.html',
 './radar-polonia-atendimento.png',
 './radar-validacao-cognitiva-andaluzia.html',
 './radar-validacao-cognitiva.png',
 './radar.html',
 './radar.webp',
 './relogios-formula-1.html',
 './relogios-mercado.html',
 './relogios-mickey.html',
 './relogios-microbrands.html',
 './relogios.html',
 './site.css',
 './',
].map(path => new URL(path, scope).href));
// Exact versioned stylesheet used by Home, also available offline.
const homeStylesheet = new URL('./portais.css?v=colecao-publica-v1', scope).href;
publicFiles.add(homeStylesheet);
const homeFresh = new Set([scope.href, new URL('./index.html', scope).href, homeStylesheet]);

self.addEventListener('install', event => {
 event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
 Array.from(publicFiles, url => new Request(url, { cache: 'reload', credentials: 'omit' }))
 )).then(() => self.skipWaiting()));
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
 if (request.method !== 'GET') return;
 const cacheURL = new URL(request.url);
 // A same-page anchor selects a story, not another network resource.
 if (request.mode === 'navigate') cacheURL.hash = '';
 const key = cacheURL.href;
 if (!publicFiles.has(key)) return;
 event.respondWith((async () => {
 const cache = await caches.open(cacheName);
 try {
 const response = await fetch(request, homeFresh.has(key) ? { cache: 'no-cache' } : undefined);
 if (response.ok && !response.redirected && response.url.split('#', 1)[0] === key) {
 try { await cache.put(key, response.clone()); } catch (_) { /* Network still works. */ }
 }
 return response;
 } catch (error) {
 const offline = await cache.match(key);
 if (offline) return offline;
 throw error;
 }
 })());
});


