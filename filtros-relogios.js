'use strict';
// Cada faixa funciona sozinha, por deslize, teclado ou setas.
for (const section of document.querySelectorAll('.watch-section')) {
  const track = section.querySelector('.watch-edition');
  if (!track) continue;
  if(track.matches('div[aria-label]')){
    track.setAttribute('role','group');
    const heading=section.querySelector('.section-title h2');
    if(heading)track.setAttribute('aria-label', `Pautas da seção: ${heading.textContent.trim()}`);
  }
  const pager = section.querySelector('.watch-pager');
  const medium = window.matchMedia('(min-width:48rem)');
  let visible = [], page = 0;
  const updatePager = () => {
    if (!pager) return;
    const canScroll = track.scrollWidth - track.clientWidth > 5;
    pager.hidden = visible.length < 2 || !canScroll;
    if(track.matches('div[role=group]'))track.tabIndex=canScroll?0:-1;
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
    for (const button of pager.querySelectorAll('button')) {
      if(track.id)button.setAttribute('aria-controls',track.id);
      button.addEventListener('click', () => {
      const direction = Number(button.dataset.direction);
      const next = visible[Math.min(visible.length - 1, Math.max(0, page + direction))];
      const first = visible[0];
      track.scrollTo({left: next.offsetLeft - first.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      });
    }
    track.addEventListener('scroll', updatePager, {passive:true});
    medium.addEventListener('change', updatePager);
    new ResizeObserver(updatePager).observe(track);
  }
  document.addEventListener('editionfilterchange', reset);
  reset();
}
