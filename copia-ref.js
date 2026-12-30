/* Referência copiável: sublinha o número de referência e copia ao toque. */
(function () {
  'use strict';

  var REF = /^(?=.*\d)[A-Z0-9][A-Z0-9.\-\/]*$/i;

  function injectStyles() {
    if (document.getElementById('ref-copy-style')) return;
    var css = ''
      + '.ref-copy{text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px;'
      + 'cursor:pointer;-webkit-user-select:text;user-select:text;'
      + '-webkit-touch-callout:default;border-radius:3px;}'
      + '.ref-copy:focus-visible{outline:2px solid currentColor;outline-offset:2px;}'
      + '.ref-copy:active{opacity:.65;}'
      + '.ref-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));'
      + 'transform:translate(-50%,8px);background:rgba(17,19,24,.92);color:#fff;'
      + 'font:500 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;'
      + 'padding:9px 14px;border-radius:999px;opacity:0;pointer-events:none;'
      + 'transition:opacity .18s ease,transform .18s ease;z-index:9999;}'
      + '.ref-toast.show{opacity:1;transform:translate(-50%,0);}';
    var st = document.createElement('style');
    st.id = 'ref-copy-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.ref-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ref-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    /* força reflow para a transição reiniciar em cliques seguidos */
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1400);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copy(text) {
    var done = false;
    function ok() { if (!done) { done = true; toast('Referência copiada'); } }
    function fail() {
      if (done) return;
      done = true;
      toast(legacyCopy(text) ? 'Referência copiada' : 'Não deu pra copiar');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(text).then(ok, fail);
      } catch (e) {
        fail();
        return;
      }
      /* se a permissão não responder, cai no método antigo em vez de ficar mudo */
      setTimeout(fail, 350);
    } else {
      fail();
    }
  }

  function makeCopyable(node, text) {
    if (!text || node.querySelector('.ref-copy')) return;
    var span = document.createElement('span');
    span.className = 'ref-copy';
    span.setAttribute('role', 'button');
    span.setAttribute('tabindex', '0');
    span.setAttribute('title', 'Toque para copiar');
    span.textContent = text;
    node.textContent = '';
    node.appendChild(span);
    span.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      copy(text);
    });
    span.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        copy(text);
      }
    });
  }

  /* Desejos: linha "Referência" do card de especificações */
  function wireSpecRows() {
    var rows = document.querySelectorAll('.spec-row, .col-specs > div, .spec-list > div');
    Array.prototype.forEach.call(rows, function (row) {
      var dt = row.querySelector('dt');
      var dd = row.querySelector('dd');
      if (!dt || !dd) return;
      var label = (dt.textContent || '').trim().toLowerCase();
      if (label.indexOf('refer') !== 0) return;
      var value = (dd.textContent || '').trim();
      if (!value) return;
      makeCopyable(dd, value);
    });
  }

  /* Coleção: linha "Referência XXX · ..." no cabeçalho da página */
  function wireHeaderRef() {
    var nodes = document.querySelectorAll('.col-ref');
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.querySelector('.ref-copy')) return;
      var full = (node.textContent || '').trim();
      if (!full) return;
      var prefix = '';
      var rest = full;
      var m = full.match(/^(Refer[êe]ncia)\s+(.*)$/i);
      if (m) { prefix = m[1] + ' '; rest = m[2]; }
      var seg = rest.split('·')[0].trim();
      if (!seg) return;
      if (/sem refer[êe]ncia/i.test(full)) return;
      if (!REF.test(seg) || /^\d{4}$/.test(seg)) return;
      node.textContent = '';
      if (prefix) node.appendChild(document.createTextNode(prefix));
      var span = document.createElement('span');
      span.className = 'ref-copy';
      span.setAttribute('role', 'button');
      span.setAttribute('tabindex', '0');
      span.setAttribute('title', 'Toque para copiar');
      span.textContent = seg;
      node.appendChild(span);
      var tail = rest.slice(rest.indexOf(seg) + seg.length);
      if (tail) node.appendChild(document.createTextNode(tail));
      span.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        copy(seg);
      });
      span.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
          ev.preventDefault();
          copy(seg);
        }
      });
    });
  }

  function init() {
    injectStyles();
    wireSpecRows();
    wireHeaderRef();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
