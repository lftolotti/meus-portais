'use strict';
(() => {
  const main=document.querySelector('main[data-editions]'); if(!main) return;
  const dated=[...main.querySelectorAll('[data-published]')];
  const cards=dated.filter(x=>x.matches('.watch-item,.story'));
  const sections=[...main.querySelectorAll('.watch-section')];
  const control=main.querySelector('.editions-control'), tabs=control?.querySelector('.editions-tabs');
  const status=control?.querySelector('.editions-status'), empty=main.querySelector('.editions-empty');
  const sp=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
  const label=new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',day:'2-digit',month:'2-digit'});
  const full=new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
  const date=value=>new Date(value+'T12:00:00Z');
  const categories=new Map(), group=main.dataset.editions;
  let today='', dates=[], selected='', timer;
  const dateMatches=x=>dates.includes(x.dataset.published)&&(!selected||selected===x.dataset.published);
  function render(){
    let matched=0,visible=0;
    const target=group==='articles'&&location.hash?cards.find(x=>x.id===location.hash.slice(1)||x.dataset.previousId===location.hash.slice(1)):null;
    const missingTarget=group==='articles'&&location.hash&&(!target||!dateMatches(target));
    for(const item of dated){
      const isCard=cards.includes(item), dayOk=!missingTarget&&dateMatches(item);
      const category=categories.get(item.closest('.watch-section'))||'todas';
      const topicOk=!item.matches('.watch-item')||category==='todas'||(item.dataset.topics||'').split(/\s+/).includes(category);
      item.hidden=!(dayOk&&topicOk);
      if(isCard&&dayOk)matched++;
      if(isCard&&!item.hidden)visible++;
    }
    for(const section of sections){
      const all=[...section.querySelectorAll('.watch-item[data-published]')];
      section.hidden=group!=='chapter'&&!all.some(dateMatches);
      const hits=all.filter(x=>!x.hidden).length;
      const local=section.querySelector('.watch-filter-status');
      if(local)local.textContent=hits?`${hits} ${hits===1?'pauta':'pautas'} nesta seção`:'Nenhuma pauta para este filtro.';
      for(const a of main.querySelectorAll('.radar-themes a'))if(a.hash===`#${section.getAttribute('aria-labelledby')}`)a.hidden=section.hidden;
    }
    const themes=main.querySelector('.radar-themes');
    if(themes)themes.hidden=![...themes.querySelectorAll('a')].some(a=>!a.hidden);
    const edition=main.querySelector('.radar-intro .edition time');
    if(edition){const matching=cards.filter(dateMatches), latest=matching.map(x=>x.dataset.published).sort().at(-1);
      edition.parentElement.hidden=!latest;if(latest){
        const retro=matching.filter(x=>x.dataset.published===latest).every(x=>x.dataset.retrospective==='true');
        const prefix=edition.previousSibling;if(prefix?.nodeType===Node.TEXT_NODE)prefix.textContent=retro?'Retrospectiva de ':'Edição de ';
        edition.dateTime=latest;edition.textContent=full.format(date(latest));
      }}
    if(empty)empty.hidden=matched!==0;
    if(status)status.textContent=visible?`${visible} ${visible===1?'pauta disponível':'pautas disponíveis'}`:'';
    main.dispatchEvent(new Event('editionfilterchange',{bubbles:true}));
    return target&&!target.hidden?target:null;
  }
  function markTabs(){
    for(const b of tabs?.querySelectorAll('button[data-edition-day]')||[]) b.setAttribute('aria-pressed',String(b.dataset.editionDay===selected));
  }
  function renderTabs(){
    if(!tabs)return;
    const focused=tabs.contains(document.activeElement)?document.activeElement.dataset.editionDay:null;
    const makeButton=(value,text)=>{
      const button=document.createElement('button'); button.type='button'; button.dataset.editionDay=value;
      if(control.classList.contains('editions-control-minimal')){button.textContent=text;}else{
      const svgNS='http://www.w3.org/2000/svg', icon=document.createElementNS(svgNS,'svg');
      icon.setAttribute('viewBox','0 0 24 24'); icon.setAttribute('aria-hidden','true'); icon.setAttribute('focusable','false');
      const strokes=document.createElementNS(svgNS,'path');
      strokes.setAttribute('d',value?'M15.5 3.5v4m-7-4v4M4 10h16M6 5.5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Zm2.5 9h.01m3.5 0h.01m3.5 0h.01M8.5 17.5h.01m3.5 0h.01':'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01');
      icon.append(strokes); button.append(icon,text);
      }
      button.setAttribute('aria-label',value?full.format(date(value)):'Todas as pautas dos últimos 5 dias'); return button;
    };
    tabs.replaceChildren(makeButton('','Todos'),...dates.map(d=>makeButton(d,label.format(date(d)))));markTabs();control.hidden=false;
    if(focused!==null)([...tabs.children].find(x=>x.dataset.editionDay===focused)||tabs.firstElementChild).focus({preventScroll:true});
  }
  function check(first=false){
    if(typeof first!=='boolean')first=false;
    const next=sp.format(new Date());
    if(next!==today||first){
      today=next;const stamp=date(today).getTime();
      dates=Array.from({length:5},(_,i)=>new Date(stamp-(4-i)*864e5).toISOString().slice(0,10));
      if(!dates.includes(selected))selected='';
      renderTabs();
      const target=render();if(first&&target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
    clearTimeout(timer);timer=setTimeout(check,Math.min(60000,Math.max(1000,Date.parse(today+'T00:00:00-03:00')+864e5-Date.now()+150)));
  }
  for(const section of sections){
    const bar=section.querySelector('.watch-filter-bar');if(!bar)continue;
    const buttons=[...bar.querySelectorAll('button[data-filter]')];
    for(const b of buttons)b.addEventListener('click',()=>{categories.set(section,b.dataset.filter);for(const item of buttons)item.setAttribute('aria-pressed',String(item===b));render();});
    bar.hidden=!buttons.length;
  }
  tabs?.addEventListener('click',event=>{const button=event.target.closest('button[data-edition-day]');if(!button)return;selected=button.dataset.editionDay;markTabs();render();});
  window.addEventListener('pageshow',check);
  window.addEventListener('hashchange',()=>{if(group==='articles'){const target=render();target?.scrollIntoView({block:'start'});}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
  check(true);
})();
