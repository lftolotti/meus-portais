'use strict';
for (const section of document.querySelectorAll('.watch-section')) {
  const bar = section.querySelector('.watch-filter-bar');
  if (!bar) continue;
  const controls = Array.from(bar.querySelectorAll('button[data-filter]'));
  const cards = Array.from(section.querySelectorAll('.watch-item'));
  const status = bar.querySelector('.watch-filter-status');
  if (!controls.length || !status) continue;
  const applyFilter = (active) => {
    const key = active.dataset.filter;
    for (const button of controls) button.setAttribute('aria-pressed', String(button === active));
    let visible = 0;
    for (const card of cards) {
      card.hidden = key !== 'todas' && !(card.dataset.topics || '').split(/\s+/).includes(key);
      if (!card.hidden) visible++;
    }
    const label = active.textContent.trim();
    if (!visible) status.textContent = `Nenhuma pauta em “${label}” nesta edição. Toque em “Todos” para limpar.`;
    else if (key === 'todas') status.textContent = visible === 1 ? '1 pauta nesta seção' : `${visible} pautas nesta seção`;
    else status.textContent = visible === 1 ? `1 pauta em “${label}”` : `${visible} pautas em “${label}”`;
  };
  for (const button of controls) button.addEventListener('click', () => applyFilter(button));
  applyFilter(controls[0]);
  bar.hidden = false;
}

// Cada faixa funciona sozinha, por deslize, teclado ou setas.
for (const section of document.querySelectorAll('.watch-section')) {
  const track = section.querySelector('.watch-edition');
  if (!track) continue;
  const pager = section.querySelector('.watch-pager');
  const medium = window.matchMedia('(min-width:48rem)');
  let visible = [], page = 0;
  const updatePager = () => {
    if (!pager) return;
    const canScroll = track.scrollWidth - track.clientWidth > 5;
    pager.hidden = visible.length < 2 || !canScroll;
    if (pager.hidden) return;
    const bounds = track.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    page = visible.reduce((best, item, i) => Math.abs(item.getBoundingClientRect().left - bounds.left - padding) < Math.abs(visible[best].getBoundingClientRect().left - bounds.left - padding) ? i : best, 0);
    const max = track.scrollWidth - track.clientWidth;
    const buttons = pager.querySelectorAll('button');
    buttons[0].disabled = track.scrollLeft < 4;
    buttons[1].disabled = track.scrollLeft >= max - 4;
    if (buttons[1].disabled) page = visible.length - 1;
    pager.querySelector('.watch-pager-count').textContent = `${page + 1} / ${visible.length}`;
  };
  const reset = () => {
    visible = Array.from(track.querySelectorAll('.watch-item:not([hidden])'));
    track.classList.toggle('has-more', visible.length > 1);
    track.scrollLeft = 0;
    updatePager();
  };
  if (pager) {
    for (const button of pager.querySelectorAll('button')) button.addEventListener('click', () => {
      const direction = Number(button.dataset.direction);
      const next = visible[Math.min(visible.length - 1, Math.max(0, page + direction))];
      const first = visible[0];
      track.scrollTo({left: next.offsetLeft - first.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
    track.addEventListener('scroll', updatePager, {passive:true});
    medium.addEventListener('change', updatePager);
    new ResizeObserver(updatePager).observe(track);
  }
  section.querySelector('.watch-filter-bar')?.addEventListener('click', event => { if (event.target.closest('button[data-filter]')) reset(); });
  reset();
}
