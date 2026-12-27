'use strict';
const scope = new URL(self.registration.scope);
const prefix = `meus-portais-publicos:${scope.pathname}:`;
const cacheName = `${prefix}v33-relogios-27-dezembro`;
const publicFiles = new Set([
  './capa-ed27-corniche-visionnaire-retangular-24.webp',
  './capa-ed27-mickey-bicentenario-1976-bradley.webp',
  './capa-ed27-seiko-star-time-the-moment-705.webp',
  './capa-ed27-tag-f1-primeira-geracao-fibra-de-vidro.webp',
  './foto-ed27-corniche-visionnaire-retangular-24.webp',
  './foto-ed27-mickey-bicentenario-1976-bradley.webp',
  './foto-ed27-seiko-star-time-the-moment-705.webp',
  './foto-ed27-tag-f1-primeira-geracao-fibra-de-vidro.webp',

  './capa-ed26-knis-koku-seigaiha-37.webp',
  './capa-ed26-nivada-super-antarctic-centenario-38.webp',
  './capa-ed26-tag-formula1-ceramica-branca-37-2010.webp',
  './capa-ed26-timex-electric-mickey-balanco.webp',
  './foto-ed26-knis-koku-seigaiha-37.webp',
  './foto-ed26-nivada-super-antarctic-centenario-38.webp',
  './foto-ed26-tag-formula1-ceramica-branca-37-2010.webp',
  './foto-ed26-timex-electric-mickey-balanco.webp',

  './home-relogios-coeso.webp',
  './home-colecao-coeso.webp',
  './capa-ed25-barkoutsiders-naval-watch-howl003.webp',
  './capa-ed25-bradley-mickey-cabeca-movel.webp',
  './capa-ed25-tag-f1-calibre-5-calibre-16-o-que-mudou.webp',
  './capa-ed25-tissot-gentleman-38-azul.webp',
  './foto-ed25-barkoutsiders-naval-watch-howl003.webp',
  './foto-ed25-bradley-mickey-cabeca-movel.webp',
  './foto-ed25-tag-f1-calibre-5-calibre-16-o-que-mudou.webp',
  './foto-ed25-tissot-gentleman-38-azul.webp',

  './materia-casio-cmk-100-titanio.webp',
  './materia-citizen-disney-timeless-treasure.webp',
  './materia-citizen-eco-drive-one-36.webp',
  './materia-fossil-mickey-big-tic.webp',
  './materia-ingersoll-mickey-smithsonian.webp',
  './materia-jpw-jp003-cronografo.webp',
  './materia-knot-cordovan-patina.webp',
  './materia-kuoe-old-smith-reposicao-osaka.webp',
  './materia-orient-bambino-36-sem-data.webp',
  './materia-radar-acm-lojas.webp',
  './materia-radar-adocao-zeroheight.webp',
  './materia-radar-afm-auditoria.webp',
  './materia-radar-browserstack-leitores-tela.webp',
  './materia-radar-china-gbt37668.webp',
  './materia-radar-cloudscape-escape-ordenacao.webp',
  './materia-radar-en301549.webp',
  './materia-radar-figma-diretrizes.webp',
  './materia-radar-haia-tokens-formularios.webp',
  './materia-radar-lbi-nbr.webp',
  './materia-radar-meta-agentes.webp',
  './materia-radar-migracao-fixa.webp',
  './materia-radar-nys-mcp.webp',
  './materia-radar-pl981-apps.webp',
  './materia-radar-rubrica-gds.webp',
  './materia-radar-smarthr-lint-formularios.webp',
  './materia-radar-storybook-11.webp',
  './materia-radar-strapi-foco-componentes.webp',
  './materia-radar-wcag3.webp',
  './materia-tag-f1-kith-molde.webp',
  './materia-tag-f1-vintage-teste-vedacao.webp',
  './materia-tag-solargraph-red-bull-10-anos.webp',

  './', './index.html', './radar.html', './relogios.html', './pautas-relogios.html', './relogios-mercado.html', './relogios-microbrands.html', './relogios-mickey.html', './relogios-formula-1.html', './site.css', './portais.css', './portal-capa.svg', './radar.webp', './icone.svg',
  './icone-iphone.png', './icone-192.png', './icone-512.png', './manifest.json', './instalar.js', './filtros-relogios.js', './edicoes.js',
  './foto-seiko.webp', './foto-knot.webp', './foto-dennison.webp', './foto-citizen.webp', './foto-formula.webp', './foto-senna.webp',
  './foto-outline-lemon.webp', './foto-citizen-kei.webp', './foto-fossil-big-tic.webp',
  './radar-migracao-fixa.webp', './radar-migracao-fixa.html', './radar-rubrica-gds.webp', './radar-rubrica-gds.html',
  './radar-adocao-zeroheight.webp', './radar-adocao-zeroheight.html', './radar-storybook-11.webp', './radar-storybook-11.html',
  './radar-nys-mcp.webp', './radar-nys-mcp.html', './radar-pl981-apps.webp', './radar-pl981-apps.html',
  './radar-afm-auditoria.webp', './radar-afm-auditoria.html', './radar-en301549.webp', './radar-en301549.html',
  './radar-wcag3.webp', './radar-wcag3.html', './radar-lbi-nbr.webp', './radar-lbi-nbr.html',
  './radar-meta-agentes.html', './radar-meta-agentes.webp',
  './radar-figma-diretrizes.html', './radar-figma-diretrizes.webp',
  './radar-acm-lojas.html', './radar-acm-lojas.webp',
  './radar-china-gbt37668.html', './radar-china-gbt37668.webp',
  './radar-browserstack-leitores-tela.html', './radar-browserstack-leitores-tela.webp',
  './radar-strapi-foco-componentes.html', './radar-strapi-foco-componentes.webp',
  './radar-cloudscape-escape-ordenacao.html', './radar-cloudscape-escape-ordenacao.webp',
  './radar-haia-tokens-formularios.html', './radar-haia-tokens-formularios.webp',
  './radar-smarthr-lint-formularios.html', './radar-smarthr-lint-formularios.webp',
  './foto-retro-citizen-eco-drive-one-36.webp',
  './foto-retro-jpw-jp003-cronografo.webp',
  './foto-retro-citizen-disney-timeless-treasure.webp',
  './foto-retro-tag-f1-kith-molde.webp',
  './foto-retro-orient-bambino-36-sem-data.webp',
  './foto-retro-knot-cordovan-patina.webp',
  './foto-retro-tag-solargraph-red-bull-10-anos.webp',
  './foto-retro-casio-cmk-100-titanio.webp',
  './foto-retro-kuoe-old-smith-reposicao-osaka.webp',
  './foto-retro-ingersoll-mickey-smithsonian.webp',
  './foto-retro-tag-f1-vintage-teste-vedacao.webp',
  './radar-decidim-design-system-v1.html',
  './radar-decidim-migracao.png',
  './radar-polonia-acessibilidade-telecom.html',
  './radar-polonia-atendimento.png',
  './radar-nigeria-design-system.html',
  './radar-nigeria-design-system.png',
  './radar-nz-mercado-online.html',
  './radar-nz-canal-unico.png',
  './colecao.html',
  './colecao-grand-seiko-sbgw231.html',
  './colecao-grand-seiko-sbgw231.webp',
  './colecao-grand-seiko-sbgw231-ficha.webp',
  './colecao-cartier.html',
  './colecao-tag-f1.html',
  './colecao-seiko-spb524.html',
  './colecao-seiko-spb524.webp',
  './colecao-seiko-spb524-ficha.webp',
  './colecao-cartier.webp',
  './colecao-cartier-ficha.webp',
  './colecao-tag-f1.webp',
  './colecao-tag-f1-ficha.webp',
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
