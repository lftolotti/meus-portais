/* Preserva a posição de scroll ao voltar para a página anterior. */
(function () {
  'use strict';

  var KEY = 'portais-scroll';
  var url = location.pathname + location.search;

  function readMap() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function save() {
    var map = readMap();
    map[url] = window.scrollY || window.pageYOffset || 0;
    /* guarda só as últimas 40 páginas para não crescer sem limite */
    var keys = Object.keys(map);
    if (keys.length > 40) {
      keys.slice(0, keys.length - 40).forEach(function (k) { delete map[k]; });
    }
    try {
      sessionStorage.setItem(KEY, JSON.stringify(map));
    } catch (e) { /* modo privado pode bloquear */ }
  }

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  window.addEventListener('pagehide', save);
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') save();
  });

  function restore() {
    /* com âncora na URL o destino é a âncora, não a posição antiga */
    if (location.hash) return;
    var y = readMap()[url];
    if (!y || y < 1) return;
    var tries = 0;
    (function tick() {
      window.scrollTo(0, y);
      tries += 1;
      /* o conteúdo dos cards só aparece depois do JS; insiste até a página ter altura */
      if (tries < 40 && Math.abs((window.scrollY || 0) - y) > 2) {
        setTimeout(tick, 50);
      }
    })();
  }

  window.addEventListener('load', function () { setTimeout(restore, 0); });
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted) setTimeout(restore, 0);
  });
})();
