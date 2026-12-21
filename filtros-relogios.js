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
