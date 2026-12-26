'use strict';
export function mostrarPainel({pieces, sampleSeries, seriesBasis}) {
const presets=[['#dce7ee','#164361','#c7d6df'],['#e9e1d3','#173f39','#e1ca94'],['#ede1de','#561f31','#e6bcb0'],['#e5e5e9','#394254','#b8c3d4']];
const $=(s)=>document.querySelector(s), format=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}), pct=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'});
const money=(val)=>val===null?'Não informado':format.format(val);
const exactMoney=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const compactDate=(date)=>date?date.replace(/^(\d{2})\/(\d{2})\/\d{2}(\d{2})$/,'$1.$2.$3'):'';
const mid=(rec)=>rec.range?(rec.range[0]+rec.range[1])/2:null;
const normalized=(s)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
const el=(tag,cls='',txt='')=>{const node=document.createElement(tag);if(cls)node.className=cls;node.textContent=txt;return node;};
let artId=0;
function art(tone){
 const [back,dial,accent]=presets[tone], id=`portrait${++artId}`, square=tone===1, strap=tone===2;
 const shape=(n,attrs)=>square?`<rect x="${65-n}" y="${91-n}" width="${n*2}" height="${n*2}" rx="${n*.32}" ${attrs}/>`:`<circle cx="65" cy="91" r="${n}" ${attrs}/>`;
 const marks=Array.from({length:60},(_,i)=>`<line x1="65" y1="54" x2="65" y2="${i%5===0?60:56}" stroke-width="${i%5===0?2.1:.65}" opacity="${i%5===0?'.97':'.67'}" transform="rotate(${i*6} 65 91)"/>`).join('');
 const links=Array.from({length:15},(_,i)=>`<path d="M44 ${11+i*11}h42" stroke="#2a3546" opacity=".31"/><path d="M44 ${12+i*11}h42" stroke="#fff" opacity=".46"/>`).join('');
 const pic=el('div','piece-art');pic.style.setProperty('--portrait',back);pic.setAttribute('aria-hidden','true');
 pic.innerHTML=`<svg class="watch-shape" width="130" height="182" viewBox="0 0 130 182" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}band"><stop stop-color="${strap?'#261921':'#767d87'}"/><stop offset=".2" stop-color="${strap?'#713446':'#d9dde4'}"/><stop offset=".42" stop-color="${strap?'#5f2b39':'#99a4af'}"/><stop offset=".57" stop-color="${strap?'#824052':'#e3e8ef'}"/><stop offset=".82" stop-color="${strap?'#713446':'#b4bac3'}"/><stop offset="1" stop-color="${strap?'#32222a':'#697481'}"/></linearGradient><linearGradient id="${id}bezel" x2="85%" y2="100%"><stop stop-color="#fdfdff"/><stop offset=".37" stop-color="#9da7b1"/><stop offset=".5" stop-color="#ebedf3"/><stop offset=".83" stop-color="#66717f"/><stop offset="1" stop-color="#d6dde3"/></linearGradient><radialGradient id="${id}dial" cx="28%" cy="20%" r="85%"><stop stop-color="${dial}"/><stop offset="1" stop-color="#101725"/></radialGradient></defs><rect x="44" y="4" width="42" height="174" rx="7" fill="url(#${id}band)"/>${strap?'<path d="M48 10v162M82 10v162" stroke="#e3a2a3" opacity=".5" stroke-dasharray="2 3"/>':links}<path d="M43 40h44l6 19H37zM37 125h56l-6 17H43z" fill="url(#${id}bezel)"/><rect x="105" y="86" width="11" height="12" rx="3" fill="url(#${id}band)"/>${shape(46,`fill="url(#${id}bezel)" stroke="#6a7382" stroke-width="1.4"`)}${shape(40,`fill="url(#${id}dial)" stroke="#fff" stroke-opacity=".67"`)}<g fill="none" stroke="${accent}" stroke-linecap="round">${marks}</g>${strap?'<g fill="none" stroke="#dfb5c1" opacity=".7"><circle cx="54" cy="96" r="7"/><circle cx="76" cy="96" r="7"/><path d="M54 96v-4m22 4 2 3"/></g>':''}<path d="m65 91-14-9m14 9 15-19" fill="none" stroke="#fff8e9" stroke-width="3.5" stroke-linecap="round"/><path d="m65 91 2 25" stroke="${accent}" stroke-width="1.1"/><circle cx="65" cy="91" r="3" fill="${accent}"/><path d="M33 75c10-26 38-35 60-15" fill="none" stroke="#fff" opacity=".18" stroke-width="2"/></svg>`;
 return pic;
}
function render(){
 const sum=pieces.filter(p=>p.range), basis=sum.filter(p=>p.paid!==null);
 const ranged=sum.reduce((a,p)=>a+mid(p),0), matchedCost=basis.reduce((a,p)=>a+p.paid,0), matchedValue=basis.reduce((a,p)=>a+mid(p),0);
 const change=matchedCost>0?(matchedValue-matchedCost)/matchedCost:null;
 $('#estimated').textContent=money(sum.length?ranged:null);$('#gain').textContent=change===null?'Variação sem base':`${pct.format(change)} sobre o valor pago`;$('#gain').className=change===null?'':change<0?'negative':'positive';
 $('#basis').textContent=`${sum.length} de ${pieces.length} com estimativa`;
 const query=normalized($('#search').value.trim());const visible=pieces.filter(p=>normalized(`${p.brand} ${p.name} ${p.ref}`).includes(query)); const cont=$('#pieces');cont.replaceChildren();
 for(const p of visible){
  const li=el('li'),button=el('button','piece');button.type='button';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label',`Abrir ficha de ${p.brand} ${p.name}, ${p.ref}. ${p.range?`${money(mid(p))}, estimativa de ${p.updated}${p.paid>0?`, variação de ${pct.format((mid(p)-p.paid)/p.paid)} sobre o valor pago`:''}`:'Sem estimativa'}.`);
  const txt=el('span','piece-text'), value=el('span','piece-line'), price=el('span','piece-quote');
  price.append(el('strong','piece-val',p.range?exactMoney.format(mid(p)):'Sem estimativa'));
  if(p.range&&p.updated){const bullet=el('span','price-bullet','•');bullet.setAttribute('aria-hidden','true');const time=el('time','piece-date',compactDate(p.updated));time.dateTime=p.updated.split('/').reverse().join('-');price.append(bullet,time);}
  value.append(price);
  if(p.range&&p.paid>0){const delta=(mid(p)-p.paid)/p.paid;value.append(el('span',`piece-delta ${delta<0?'negative':'positive'}`,pct.format(delta)));}
  txt.append(el('strong','piece-name',`${p.brand} ${p.name}`),el('span','piece-ref',p.ref),value);
  if(p.image){const photo=el('span','piece-cover');const img=el('img');img.src=p.image;img.alt='';img.decoding='async';photo.append(img);button.classList.add('piece-photo');if(p.front)button.classList.add('piece-square');button.append(photo,txt);}else{button.append(art(p.tone),txt);}li.append(button);cont.append(li);button.addEventListener('click',()=>showDetail(p));
 }
 $('#empty').hidden=!!visible.length;$('#total').textContent=`${visible.length} ${visible.length===1?'peça':'peças'}${query?' na busca':''}`;
}
function row(label,value){const e=el('div');e.append(el('dt','',label),el('dd','',value));return e;}
function showDetail(p){
 $('#detail-title').textContent=`${p.brand} ${p.name}`;
 $('#piece-reference').textContent=p.ref;
 const pic=$('#detail-art');pic.classList.toggle('floating-front',!!p.front);
 if(p.front||p.image){const img=el('img');img.src=p.front||p.image;img.alt=p.front?`${p.brand} ${p.name} de frente. Foto ilustrativa.`:`Imagem ilustrativa para ${p.name}`;pic.replaceChildren(img);}else{const demo=art(p.tone);pic.style.setProperty('--portrait',presets[p.tone][0]);pic.replaceChildren(demo.firstElementChild);}
 $('#detail-values').textContent=p.range?money(mid(p)):'Sem estimativa';
 $('#valuation-note').textContent=p.range?`${p.updated} · Demonstração`:'Nenhuma avaliação cadastrada.';
 $('#specs').replaceChildren(row('Referência',p.ref),row('Diâmetro',p.size||'Não informado'),row('Movimento',p.movement||'Não informado'));
 $('#pricing').textContent='Área para exemplos de avaliação e histórico.';
 $('#detail').showModal();$('#detail').scrollTop=0;
}
$('#search').addEventListener('input',render);
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>b.closest('dialog').close());
const months=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const chartPct=new Intl.NumberFormat('pt-BR',{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:1});
function formatChartChange(difference){return [chartPct.format(difference/seriesBasis),difference>0?'up':difference<0?'down':'flat'];}
const deltaMoney=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0,signDisplay:'exceptZero'});
const trend=$('#trend'), figure=$('#trend-figure');
let period=6, mode='value', selected=11, graph, dragging=false;
function drawTrend(){
 const gain=mode==='gain',basis=seriesBasis, start=12-period, data=sampleSeries.slice(start).map(v=>gain?v-basis:v), labels=months.slice(start);
 const formatValue=gain?(v)=>deltaMoney.format(v):money;
 const low=gain?Math.min(0,Math.floor(Math.min(...data)/500)*500):Math.floor(Math.min(...data)/500)*500, high=Math.ceil(Math.max(...data,low+1)/500)*500;
 const bounds={left:13,right:327,top:17,bottom:201}, y=v=>bounds.top+(high-v)/(high-low)*(bounds.bottom-bounds.top), x=i=>bounds.left+i/(data.length-1)*(bounds.right-bounds.left);
 const points=data.map((v,i)=>[x(i),y(v)]);
 function smoothPath(points){
  return points.reduce((d,[bX,bY],i)=>{
   if(i===0)return `M${bX},${bY}`;
   const [aX,aY]=points[i-1], step=(bX-aX)/3;
   return `${d} C${aX+step},${aY} ${bX-step},${bY} ${bX},${bY}`;
  },'');
 }
 const line=smoothPath(points), baseline=gain?y(0):bounds.bottom, {left,right,top,bottom}=bounds;
 const colors={blue:['#2456cc','#8cb1ff'],green:['#16734c','#8dd0aa'],red:['#b32e42','#f28d9f']};
 function paint(name,anchor,edge){
  const [stroke,fill]=colors[name], clip=gain?` clip-path="url(#plot-clip-${name})"`:'';
  return `<defs><linearGradient id="plot-wash-${name}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${anchor}" y2="${edge}"><stop stop-color="${fill}" stop-opacity=".36"/><stop offset="1" stop-color="${fill}" stop-opacity="0"/></linearGradient>${gain?`<clipPath id="plot-clip-${name}"><rect x="${left-3}" y="${name==='green'?top-3:baseline}" width="${right-left+6}" height="${name==='green'?baseline-top+3:bottom-baseline+3}"/></clipPath>`:''}</defs><g${clip}><path d="${line} L${right},${baseline} H${left}Z" fill="url(#plot-wash-${name})"/><path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>`;
 }
 const trace=gain?paint('green',top,baseline)+(baseline<bottom?paint('red',bottom,baseline):''):paint('blue',top,baseline);
 const ticks=[...new Set([high,(high+low)/2,low,...(gain?[0]:[])])].sort((a,b)=>b-a).filter((v,i,arr)=>v===0||!arr.some(other=>other===0&&v!==0&&Math.abs(y(v)-y(0))<16));
 const axisLabels=ticks.map(v=>`<line ${gain&&v===0?'class="zero"':''} x1="${bounds.left}" x2="${bounds.right}" y1="${y(v)}" y2="${y(v)}"/><text x="376" y="${y(v)+4}" text-anchor="end">${v===0?'0':(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:2})+'k'}</text>`).join('');
 const dateAxes=[0,Math.round((data.length-1)/2),data.length-1].map((i,j)=>`<text x="${x(i)}" y="225" text-anchor="${['start','middle','end'][j]}">${labels[i].slice(0,3)}.</text>`).join('');
 figure.innerHTML=`<svg viewBox="0 0 384 232" role="img" aria-labelledby="trend-svg-title trend-svg-desc"><title id="trend-svg-title">${gain?'Ganho ou perda estimados':'Valor estimado da coleção'}</title><desc id="trend-svg-desc">Série fictícia de ${labels[0]} a dezembro de 2026, de ${formatValue(data[0])} a ${formatValue(data.at(-1))}. Escala em reais. ${gain?'Valores negativos ficam abaixo de zero. ':''}Os valores de todos os meses também estão listados abaixo.</desc><g class="chart-grid">${axisLabels}</g>${trace}<g aria-hidden="true"><line id="chart-rule" stroke="#687898" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/><circle id="chart-dot" r="5" fill="#2456cc" stroke="white" stroke-width="2"/></g><g>${dateAxes}</g></svg>`;
 graph={data,start,labels,formatValue,bounds,x,y,gain,colors,svg:figure.firstElementChild};
 $('#chart-note').textContent=gain?'Estimativa menos o valor pago, só para as duas peças com ambos os valores na demonstração.':'A série simula as mesmas duas peças em todos os meses. Não mede entradas ou saídas da coleção.';
 $('#chart-numbers').replaceChildren(...data.map((v,i)=>{const item=el('li');item.append(el('span','',labels[i]+' de 2026'),el('strong','',formatValue(v)));return item;}));
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 for(const b of document.querySelectorAll('[data-period]'))b.setAttribute('aria-pressed',String(Number(b.dataset.period)===period));
 selectMonth(selected);
}
function selectMonth(index){
 selected=Math.min(11,Math.max(graph.start,index));
 const i=selected-graph.start, x=graph.x(i), y=graph.y(graph.data[i]), label=graph.labels[i], value=graph.formatValue(graph.data[i]);
 const dateText=`${label.charAt(0).toUpperCase()+label.slice(1)} de 2026`;
 if($('#trend-date').textContent!==dateText)$('#trend-date').textContent=dateText;
 if($('#trend-value').textContent!==value)$('#trend-value').textContent=value;
 const [pctText,direction]=formatChartChange(sampleSeries[selected]-seriesBasis),badge=$('#trend-badge');
 if(badge.firstChild?.textContent!==pctText)badge.replaceChildren(document.createTextNode(pctText),el('span','visually-hidden',' sobre o valor pago'));
 badge.dataset.direction=direction;
 for(const [key, val] of Object.entries({x1:x,x2:x,y1:graph.bounds.top,y2:graph.bounds.bottom}))$('#chart-rule').setAttribute(key,val);
 $('#chart-dot').setAttribute('cx',x);$('#chart-dot').setAttribute('cy',y);
 $('#chart-dot').setAttribute('fill',graph.colors[graph.gain?(graph.data[i]<0?'red':'green'):'blue'][0]);
 $('#prev-month').setAttribute('aria-disabled',String(i===0));$('#next-month').setAttribute('aria-disabled',String(i===graph.data.length-1));
}
function pointFromPointer(e){
 const r=graph.svg.getBoundingClientRect(), pos=(e.clientX-r.left)/r.width*384, {left,right}=graph.bounds;
 selectMonth(graph.start+Math.round((pos-left)/(right-left)*(graph.data.length-1)));
}
figure.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging=true;figure.setPointerCapture(e.pointerId);pointFromPointer(e);});
figure.addEventListener('pointermove',e=>{if(dragging)pointFromPointer(e);});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])figure.addEventListener(evt,()=>{dragging=false;});
$('#prev-month').addEventListener('click',()=>selectMonth(selected-1));$('#next-month').addEventListener('click',()=>selectMonth(selected+1));
for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{mode=b.dataset.mode;drawTrend();});
for(const b of document.querySelectorAll('[data-period]'))b.addEventListener('click',()=>{period=Number(b.dataset.period);selected=11;drawTrend();});
$('#open-trend').addEventListener('click',()=>{drawTrend();trend.showModal();});
let allMonths=sampleSeries.slice(-6), minSpark=Math.min(...allMonths), maxSpark=Math.max(...allMonths), sparkPoints=allMonths.map((v,i)=>`${3+i*114/(allMonths.length-1)},${39-(v-minSpark)/(maxSpark-minSpark)*34}`).join(' ');
$('.spark polyline').setAttribute('points',sparkPoints);
render();

}
