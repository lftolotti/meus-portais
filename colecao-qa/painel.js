'use strict';
export function mostrarPainel({pieces, sampleSeries, seriesBasis, live = false, requestApi = null, qaPreview = false}) {
const presets=[['#dce7ee','#164361','#c7d6df'],['#e9e1d3','#173f39','#e1ca94'],['#ede1de','#561f31','#e6bcb0'],['#e5e5e9','#394254','#b8c3d4']];
const $=(s)=>document.querySelector(s), format=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}), pct=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'});
const money=(val)=>!Number.isFinite(val)?'Não informado':format.format(val);
const hasHistory=Array.isArray(sampleSeries)&&sampleSeries.length===12&&sampleSeries.every(Number.isFinite)&&Number.isFinite(seriesBasis)&&seriesBasis>0;
const exactMoney=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const compactDate=(date)=>date?date.replace(/^(\d{2})\/(\d{2})\/\d{2}(\d{2})$/,'$1.$2.$3'):'';
const mid=(rec)=>Number.isFinite(rec.estimate)?rec.estimate:rec.range?(rec.range[0]+rec.range[1])/2:null;
const valued=rec=>Number.isFinite(mid(rec));
const normalized=(s)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
const el=(tag,cls='',txt='')=>{const node=document.createElement(tag);if(cls)node.className=cls;node.textContent=txt;return node;};
const dims=[
 {key:'movementType',name:'Movimento',source:'pedido-movimento'},
 {key:'watchKind',name:'Tipo',source:'pedido-tipo'},
 {key:'caseShape',name:'Formato',source:'pedido-formato'},
 {key:'caseMm',name:'Caixa',bounds:[36,40,44]},
];
const filters=new Map();
const opt=(label,value)=>{const node=el('option','',label);node.value=value;return node;};
function facetValues(dim){
 if(dim.bounds){const [a,b,c]=dim.bounds;return [['0',`Menos de ${a} mm`],['1',`${a} a menos de ${b} mm`],['2',`${b} a menos de ${c} mm`],['3',`${c} mm ou mais`]];}
 return [...document.querySelectorAll('#'+dim.source+' option')].filter(o=>o.value).map(o=>[o.value,o.textContent]);
}
const facetLabel=(dim,value)=>facetValues(dim).find(x=>x[0]===value)?.[1]??null;
function facetKey(dim,p){
 const value=p[dim.key];
 if(dim.bounds)return Number.isFinite(value)&&value>0?String(dim.bounds.filter(b=>value>=b).length):'unset';
 return typeof value==='string'&&facetLabel(dim,value)?value:'unset';
}
function mountFacets(){
 const css=$('#facet-filter'),chart=$('#facet-chart'),group=$('#facet-group');css.hidden=false;chart.hidden=false;
 for(const dim of dims){
  const label=el('label','facet-select'),select=el('select');select.setAttribute('aria-label',`Filtrar por ${dim.name}`);
  select.append(opt(dim.name,''),...facetValues(dim).map(([v,label])=>opt(label,v)),opt('Não informado','unset'));
  select.addEventListener('change',()=>{filters.set(dim.key,select.value);select.dataset.active=select.value?'true':'false';render();});
  select.dataset.facet=dim.key;label.append(select);css.append(label);group.append(opt(dim.name,dim.key));
 }
 const clear=el('button','facet-clear','Limpar');clear.type='button';clear.id='facet-clear';clear.hidden=true;clear.addEventListener('click',()=>{filters.clear();for(const s of css.querySelectorAll('select')){s.value='';s.dataset.active='false';}render();$('#search').focus();});css.append(clear);
 group.addEventListener('change',render);
}
function renderFacets(items){
 if(!live)return;
 $('#facet-clear').hidden=![...filters.values()].some(Boolean);
 const dim=dims.find(item=>item.key===$('#facet-group').value)??dims[0];
 const list=$('#facet-bars'), counts=new Map();for(const p of items){const key=facetKey(dim,p);counts.set(key,(counts.get(key)??0)+1);}
 $('#facet-summary').textContent=`${items.length} ${items.length===1?'relógio':'relógios'} neste recorte`;
 list.replaceChildren();
 if(!items.length){list.append(el('li','facet-empty','Nenhum relógio com esses filtros.'));return;}
 for(const [key,label] of [...facetValues(dim),['unset','Não informado']]){
  const count=counts.get(key)??0;if(!count)continue;
  const row=el('li','facet-bar'),labelNode=el('span','facet-label',label),n=el('strong','',String(count));
  const rail=el('span','facet-rail'),bar=el('span','facet-fill');bar.style.inlineSize=`${100*count/items.length}%`;rail.setAttribute('aria-hidden','true');rail.append(bar);
  row.append(labelNode,n,rail);list.append(row);
 }
}
let artId=0;
function art(tone){
 tone=Number.isInteger(tone)&&presets[tone]?tone:0;
 const [back,dial,accent]=presets[tone], id=`portrait${++artId}`, square=tone===1, strap=tone===2;
 const shape=(n,attrs)=>square?`<rect x="${65-n}" y="${91-n}" width="${n*2}" height="${n*2}" rx="${n*.32}" ${attrs}/>`:`<circle cx="65" cy="91" r="${n}" ${attrs}/>`;
 const marks=Array.from({length:60},(_,i)=>`<line x1="65" y1="54" x2="65" y2="${i%5===0?60:56}" stroke-width="${i%5===0?2.1:.65}" opacity="${i%5===0?'.97':'.67'}" transform="rotate(${i*6} 65 91)"/>`).join('');
 const links=Array.from({length:15},(_,i)=>`<path d="M44 ${11+i*11}h42" stroke="#2a3546" opacity=".31"/><path d="M44 ${12+i*11}h42" stroke="#fff" opacity=".46"/>`).join('');
 const pic=el('div','piece-art');pic.style.setProperty('--portrait',back);pic.setAttribute('aria-hidden','true');
 pic.innerHTML=`<svg class="watch-shape" width="130" height="182" viewBox="0 0 130 182" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}band"><stop stop-color="${strap?'#261921':'#767d87'}"/><stop offset=".2" stop-color="${strap?'#713446':'#d9dde4'}"/><stop offset=".42" stop-color="${strap?'#5f2b39':'#99a4af'}"/><stop offset=".57" stop-color="${strap?'#824052':'#e3e8ef'}"/><stop offset=".82" stop-color="${strap?'#713446':'#b4bac3'}"/><stop offset="1" stop-color="${strap?'#32222a':'#697481'}"/></linearGradient><linearGradient id="${id}bezel" x2="85%" y2="100%"><stop stop-color="#fdfdff"/><stop offset=".37" stop-color="#9da7b1"/><stop offset=".5" stop-color="#ebedf3"/><stop offset=".83" stop-color="#66717f"/><stop offset="1" stop-color="#d6dde3"/></linearGradient><radialGradient id="${id}dial" cx="28%" cy="20%" r="85%"><stop stop-color="${dial}"/><stop offset="1" stop-color="#101725"/></radialGradient></defs><rect x="44" y="4" width="42" height="174" rx="7" fill="url(#${id}band)"/>${strap?'<path d="M48 10v162M82 10v162" stroke="#e3a2a3" opacity=".5" stroke-dasharray="2 3"/>':links}<path d="M43 40h44l6 19H37zM37 125h56l-6 17H43z" fill="url(#${id}bezel)"/><rect x="105" y="86" width="11" height="12" rx="3" fill="url(#${id}band)"/>${shape(46,`fill="url(#${id}bezel)" stroke="#6a7382" stroke-width="1.4"`)}${shape(40,`fill="url(#${id}dial)" stroke="#fff" stroke-opacity=".67"`)}<g fill="none" stroke="${accent}" stroke-linecap="round">${marks}</g>${strap?'<g fill="none" stroke="#dfb5c1" opacity=".7"><circle cx="54" cy="96" r="7"/><circle cx="76" cy="96" r="7"/><path d="M54 96v-4m22 4 2 3"/></g>':''}<path d="m65 91-14-9m14 9 15-19" fill="none" stroke="#fff8e9" stroke-width="3.5" stroke-linecap="round"/><path d="m65 91 2 25" stroke="${accent}" stroke-width="1.1"/><circle cx="65" cy="91" r="3" fill="${accent}"/><path d="M33 75c10-26 38-35 60-15" fill="none" stroke="#fff" opacity=".18" stroke-width="2"/></svg>`;
 return pic;
}
function render(){
 const sum=pieces.filter(valued), basis=sum.filter(p=>Number.isFinite(p.paid) && p.paid>0);
 const ranged=sum.reduce((a,p)=>a+mid(p),0), matchedCost=basis.reduce((a,p)=>a+p.paid,0), matchedValue=basis.reduce((a,p)=>a+mid(p),0);
 const change=matchedCost>0?(matchedValue-matchedCost)/matchedCost:null;
 $('#estimated').textContent=sum.length?money(ranged):'Sem estimativa';$('#gain').textContent=change===null?'Variação sem base':`${pct.format(change)} sobre o valor pago`;$('#gain').className=change===null?'':change<0?'negative':'positive';
 $('#basis').textContent=`${sum.length} de ${pieces.length} com estimativa`;
 const query=normalized($('#search').value.trim());const visible=pieces.filter(p=>normalized(`${p.brand} ${p.name} ${p.ref}`).includes(query)&&(!live||dims.every(d=>!filters.get(d.key)||filters.get(d.key)===facetKey(d,p)))); const cont=$('#pieces');cont.replaceChildren();
 for(const p of visible){
  const li=el('li'),button=el('button','piece');button.type='button';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label',`Abrir ficha de ${p.brand} ${p.name}, ${p.ref}. ${valued(p)?`${money(mid(p))}, estimativa de ${p.updated}${p.paid>0?`, variação de ${pct.format((mid(p)-p.paid)/p.paid)} sobre o valor pago`:''}`:'Sem estimativa'}.`);
  const txt=el('span','piece-text'), value=el('span','piece-line'), price=el('span','piece-quote');
  price.append(el('strong','piece-val',valued(p)?exactMoney.format(mid(p)):'Sem estimativa'));
  if(valued(p)&&p.updated){const bullet=el('span','price-bullet','•');bullet.setAttribute('aria-hidden','true');const time=el('time','piece-date',compactDate(p.updated));time.dateTime=p.updated.split('/').reverse().join('-');price.append(bullet,time);}
  value.append(price);
  if(valued(p)&&p.paid>0){const delta=(mid(p)-p.paid)/p.paid;value.append(el('span',`piece-delta ${delta<0?'negative':'positive'}`,pct.format(delta)));}
  txt.append(el('strong','piece-name',`${p.brand} ${p.name}`),el('span','piece-ref',p.ref),value);
  if(p.image){const photo=el('span','piece-cover');const img=el('img');img.src=p.image;img.alt='';img.decoding='async';photo.append(img);button.classList.add('piece-photo');button.classList.add('piece-square');button.append(photo,txt);}else{button.classList.add('square-unavailable');if(live){const emptyPic=el('div','piece-art');emptyPic.append(el('span','fine-print','Foto ainda não aprovada'));button.append(emptyPic,txt);}else button.append(art(p.tone),txt);}li.append(button);cont.append(li);button.addEventListener('click',()=>showDetail(p));
 }
 renderFacets(visible);$('#empty').hidden=!!visible.length;$('#total').textContent=`${visible.length} ${visible.length===1?'peça':'peças'}${query||[...filters.values()].some(Boolean)?' no recorte':''}`;
}
function row(label,value){const e=el('div');e.append(el('dt','',label),el('dd','',value));return e;}
const reviewBox=$('#detail-photo-review');
let sheetVersion=0,sheetPreview=null;
const reviewCaption=(node,text)=>{const p=el('p','fine-print',text);node.append(p);return p;};
function reviewButton(label,type='primary'){
 const button=el('button','detail-photo-button is-'+type,label);button.type='button';return button;
}
function clearSheetReview(){
 ++sheetVersion;
 if(sheetPreview){requestApi?.releasePreview(sheetPreview);sheetPreview=null;}
 reviewBox.replaceChildren();reviewBox.hidden=true;
}
$('#detail').addEventListener('close',()=>{if(!$('#detail').open)clearSheetReview();});
function mountSheetReview(piece){
 clearSheetReview();
 if(!live||!requestApi?.forWatch)return;
 const version=sheetVersion;
 const current=()=>version===sheetVersion&&$('#detail').open;
 let writing=false;
 const state=(chip,title)=>{
  reviewBox.replaceChildren();reviewBox.hidden=false;
  if(chip)reviewBox.append(el('p','detail-photo-chip',chip));
  const h=el('h3','',title);h.tabIndex=-1;reviewBox.append(h);return h;
 };
 const signal=(text)=>{
  const line=el('p','fine-print',text);line.setAttribute('role','status');reviewBox.append(line);return line;
 };
 function error(text,attempt){
  const head=state(null,'Foto de referência');signal(text);
  const retry=reviewButton('Tentar novamente','secondary');retry.addEventListener('click',attempt,{once:true});reviewBox.append(retry);return head;
 }
 async function load(initial=false){
  if(!current())return;
  if(!initial){state(null,'Foto de referência');signal('Conferindo o pedido…');}
  try{
   const item=await requestApi.forWatch(piece.id);if(!current())return;
   if(!item){reviewBox.replaceChildren();reviewBox.hidden=true;return;}
   if(item.status==='APROVADO'){
    state('Referência confirmada','Imagens finais');reviewCaption(reviewBox,qaPreview?'Teste de confirmação. Nenhuma resposta foi enviada à coleção.':'As prévias aparecem aqui quando estiverem prontas.');return;
   }
   if(item.status==='REVISAO'){
    state('Em revisão','Foto de referência');reviewCaption(reviewBox,qaPreview?'Teste de ajuste. Nenhuma resposta foi enviada à coleção.':'A foto está sendo revista. Quando houver outra referência, você poderá conferi-la aqui.');return;
   }
   if(item.status!=='AGUARDA_CONFIRMACAO'){reviewBox.replaceChildren();reviewBox.hidden=true;return;}
   state('Aguardando sua confirmação','Foto de referência');
   reviewCaption(reviewBox,'Confira se a foto é do modelo certo. Esta etapa não publica nenhuma imagem.');
   const button=reviewButton('Conferir foto de referência');button.addEventListener('click',()=>openPhoto(item),{once:true});reviewBox.append(button);
  }catch{if(current())error('Não deu para consultar o pedido de foto.',()=>load());}
 }
 async function openPhoto(item){
  if(!current())return;
  const head=state('Aguardando sua confirmação','Foto de referência');head.focus({preventScroll:true});
  signal('Abrindo a foto de referência…');let url;
  try{
   url=await requestApi.preview(item);
   if(!current()){requestApi.releasePreview(url);return;}
   sheetPreview=url;
   const image=el('img','detail-review-img');image.alt=item.candidate?`Foto de referência: ${item.candidate}`:'Foto de referência do modelo';
   const loaded=new Promise((resolve,reject)=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',reject,{once:true});});
   image.src=url;await loaded;
   if(!current()){requestApi.releasePreview(url);return;}
   if(!image.naturalWidth)throw Error('decode');
   const title=state('Aguardando sua confirmação','Foto de referência');reviewBox.append(image);reviewCaption(reviewBox,'Esta foto é do modelo certo?');
   const yes=reviewButton('Sim, é esse'),no=reviewButton('Não é esse','secondary');
   const group=el('div','detail-photo-actions');group.append(yes,no);reviewBox.append(group);
   const output=signal('');title.focus({preventScroll:true});
   for(const [button,decision] of [[yes,true],[no,false]])button.addEventListener('click',async()=>{
    if(writing||!current())return;writing=true;yes.disabled=no.disabled=true;output.textContent='Salvando sua resposta…';
    try{
     await requestApi.decide({id:item.id,reviewVersion:item.reviewVersion,approved:decision});
     if(current())await load();
    }catch{
     if(current())error('Não deu para confirmar o resultado. Confira o estado do pedido antes de responder de novo.',()=>load());
    }finally{
     writing=false;
     if(sheetPreview===url){requestApi.releasePreview(url);sheetPreview=null;}
    }
   });
  }catch{
   if(url){requestApi.releasePreview(url);if(sheetPreview===url)sheetPreview=null;}
   if(current())error('A foto de referência não abriu. Sua resposta não foi registrada.',()=>load());
  }
 }
 // Initial load runs after showModal, so a stale reply cannot update a different piece.
 load(true);
}

function showDetail(p){
 $('#detail-title').textContent=`${p.brand} ${p.name}`;
 $('#piece-reference').textContent=p.ref;
 const pic=$('#detail-art');pic.classList.toggle('floating-front',!!p.front);
 pic.hidden=false;
 if(p.front||(!live&&p.image)){const img=el('img');img.src=p.front||p.image;img.alt=p.front?`${p.brand} ${p.name} de frente. Foto de referência.`:`Imagem ilustrativa para ${p.name}`;pic.replaceChildren(img);}
 else if(live){pic.replaceChildren();pic.hidden=true;}
 else {const demo=art(p.tone);pic.style.setProperty('--portrait',presets[p.tone||0]?.[0]||presets[0][0]);pic.replaceChildren(demo.firstElementChild);}
 $('#detail-values').textContent=valued(p)?money(mid(p)):'Sem estimativa';
 const rangeNote=p.range&&p.updated?`${p.updated} · Faixa de ${money(p.range[0])} a ${money(p.range[1])}`:'';
 $('#valuation-note').textContent=valued(p)?(live?([p.updated,p.estimateSource,p.range?rangeNote:null].filter(Boolean).join(' · ')||'Estimativa sem data informada'):`${p.updated} · Demonstração`):'Nenhuma avaliação cadastrada.';
 const facet=(field,value)=>value?document.querySelector(`#${field} option[value="${CSS.escape(String(value))}"]`)?.textContent:null;
 const mm=x=>Number.isFinite(x)&&x>0?`${x.toLocaleString('pt-BR')} mm`:null;
 const facts=[['Referência',p.ref],['Tamanho da caixa',mm(p.caseMm)],['Lug (entre asas)',mm(p.lugWidthMm)],['Tipo de movimento',facet('pedido-movimento',p.movementType)],['Tipo de relógio',facet('pedido-tipo',p.watchKind)],['Formato',facet('pedido-formato',p.caseShape)],['Ano',p.year],['Valor pago',Number.isFinite(p.paid)?exactMoney.format(p.paid):null],['Diâmetro',p.size],['Movimento',p.movement],...(Array.isArray(p.specs)?p.specs.filter(pair=>Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string'&&!/^(?:lug(?:[^a-z0-9]*to[^a-z0-9]*lug)?\b|largura\s+entre\s+asas\b)/.test(normalized(pair[0].trim()))):[])];
 $('#specs').replaceChildren(...facts.filter(([,v])=>v!==null&&v!==undefined&&v!=='').map(([k,v])=>row(k,String(v))));
 const links=$('#pricing-sources');links.replaceChildren();
 for (const item of Array.isArray(p.comparables)?p.comparables:[]) {
  if(!item||typeof item.label!=='string')continue;
  const li=el('li'),name=el('span','',item.label),amount=el('span','',item.displayPrice||'');
  try {const u=new URL(item.url);if(u.protocol==='https:'&&!u.username&&!u.password){const anchor=el('a','',item.label);anchor.href=u.href;anchor.target='_blank';anchor.rel='noopener noreferrer';name.replaceChildren(anchor);}} catch {}
  li.append(name,amount);links.append(li);
 }
 links.hidden=links.childElementCount===0;
 $('#pricing').textContent=links.hidden?(live?'Sem comparáveis registrados.':'Área para exemplos de avaliação e histórico.'):(p.marketNote||'Preços anunciados não equivalem a vendas concluídas.');
 const removal=$('#remover-peca'), confirm=$('#confirmar-remocao'), message=$('#aviso-remocao');
 removal.hidden=!(live&&requestApi?.remove&&typeof p.id==='string'&&Number.isInteger(p.version));
 confirm.hidden=true;message.textContent='';
 removal.onclick=()=>{confirm.hidden=false;confirm.querySelector('button').focus();};
 $('#cancelar-remocao').onclick=()=>{confirm.hidden=true;removal.focus();};
 $('#efetivar-remocao').onclick=async()=>{
  if(confirm.hidden || $('#efetivar-remocao').disabled)return;
  $('#efetivar-remocao').disabled=true;$('#cancelar-remocao').disabled=true;message.textContent='Removendo da coleção…';
  try {
   await requestApi.remove({id:p.id,version:p.version,confirmRemoval:true});
   pieces=pieces.filter(item=>item.id!==p.id);render();$('#detail').close();$('#collection-status').textContent='Relógio removido da coleção.';$('#search').focus();
  } catch {
   try{pieces=await requestApi.reload();render();if(!pieces.some(item=>item.id===p.id)){$('#detail').close();$('#collection-status').textContent='A peça não está mais na coleção.';$('#search').focus();}}
   catch{/* Keep current display if no confirmed response. */}
   message.textContent='Não confirmei a remoção. Volte à coleção e tente de novo.';
  } finally {$('#efetivar-remocao').disabled=false;$('#cancelar-remocao').disabled=false;}
 };
 $('#detail').showModal();$('#detail').scrollTop=0;mountSheetReview(p);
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
$('#open-trend').disabled=!hasHistory;
$('#open-trend').querySelector('.overview-caption svg').style.display=hasHistory?'':'none';
$('#collection-spark').toggleAttribute('hidden',!hasHistory);
if(hasHistory){
 $('#open-trend').addEventListener('click',()=>{drawTrend();trend.showModal();});
 const allMonths=sampleSeries.slice(-6), minSpark=Math.min(...allMonths), maxSpark=Math.max(...allMonths), sparkPoints=allMonths.map((v,i)=>`${3+i*114/(allMonths.length-1)},${39-(v-minSpark)/(maxSpark-minSpark||1)*34}`).join(' ');
 $('.spark polyline').setAttribute('points',sparkPoints);
}
$('#detail-demo').hidden=live;
if(live)$('#collection-disclosure').textContent='Estimativas de mercado, não ofertas de compra. As fotos são de referência.';
if(requestApi)mountRequests(requestApi);
if(live)mountFacets();
render();

function mountRequests(api){
 const form=$('#novo-pedido'), modal=$('#pedidos'), list=$('#pedido-lista'), announcement=$('#pedidos-aviso'), open=$('#abrir-pedidos');
 const statusText={RECEBIDO:'Pedido recebido',AGUARDA_CONFIRMACAO:'Confira a referência',REVISAO:'Em revisão',APROVADO:'Referência confirmada',PUBLICADO:'Adicionado à coleção'};
 const submit=form.querySelector('button[type=submit]');if(qaPreview)form.hidden=true;
 let draftStamp=null, active=false, model=[];
 function busy(flag){active=flag;submit.disabled=flag;for(const button of list.querySelectorAll('button'))button.disabled=flag||button.dataset.preview!=='ready';}
 function draw(){
  list.replaceChildren();
  if(!model.length){list.append(el('li','','Nenhum pedido por aqui.'));return;}
  for(const item of model){
   const card=el('li'), line=[item.brand,item.reference].filter(Boolean).join(' · ');
   card.append(el('strong','',line),el('p','',statusText[item.status]||'Em análise'));
   if(item.status==='AGUARDA_CONFIRMACAO'&&item.preview?.startsWith('blob:')&&typeof item.reviewVersion==='string'){
    const image=el('img');image.alt=item.candidate?`Foto de referência: ${item.candidate}`:'Foto de referência do modelo';card.append(image);
    if(item.candidate)card.append(el('p','',item.candidate));
    const controls=el('div','pedido-acoes');
    image.addEventListener('load',()=>{for(const button of controls.children){button.dataset.preview='ready';button.disabled=active;}},{once:true});
    image.addEventListener('error',()=>{if(image.isConnected){image.remove();controls.replaceWith(el('p','','A foto de referência não abriu. Abra os pedidos novamente para tentar.'));}},{once:true});
    for(const [choice,label,cls] of [[true,'Sim, é esse','button-primary'],[false,'Não é esse','secondary']]){
     const button=el('button',cls,label);button.type='button';button.disabled=true;controls.append(button);
     button.addEventListener('click',async()=>{
      if(active)return;busy(true);announcement.textContent='Salvando sua resposta…';
      try {await api.decide({id:item.id,reviewVersion:item.reviewVersion,approved:choice});model=await api.list();draw();announcement.textContent=qaPreview?'Teste concluído. Nenhuma resposta foi enviada à coleção.':choice?'Referência confirmada. As imagens finais serão preparadas agora.':'Marcado para rever a referência.';}
      catch{announcement.textContent='Não deu para confirmar o resultado. Abra a lista de pedidos de novo para conferir.';}
      finally{busy(false);}
     });
    }
    card.append(controls);image.src=item.preview;
   }else if(item.status==='AGUARDA_CONFIRMACAO'){card.append(el('p','','Foto temporariamente indisponível. Abra os pedidos de novo para tentar.'));}
   list.append(card);
  }
 }
 open.hidden=false;
 open.addEventListener('click',async()=>{
  if(active)return;modal.showModal();list.replaceChildren();busy(true);announcement.textContent='Buscando seus pedidos…';
  try{model=await api.list();draw();announcement.textContent='';}
  catch{announcement.textContent='Não deu para consultar seus pedidos agora.';}
  finally{busy(false);}
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(active)return;
  const reference=$('#pedido-ref').value.trim(), brand=$('#pedido-marca').value.trim();
  const dims=n=>Number.isFinite(n.valueAsNumber)?n.valueAsNumber:null;
  const extra={caseMm:dims($('#pedido-caixa')),lugWidthMm:dims($('#pedido-largura-lug')),movementType:$('#pedido-movimento').value||null,watchKind:$('#pedido-tipo').value||null,caseShape:$('#pedido-formato').value||null};
  const values=JSON.stringify([reference,brand,extra]);
  if(reference.length<2||reference.length>64||brand.length>48){announcement.textContent='Confira a referência e a marca.';return;}
  if(!draftStamp||draftStamp.values!==values)draftStamp={values,id:crypto.randomUUID()};
  busy(true);announcement.textContent='Enviando o pedido…';
  try {
   await api.create({idempotencyKey:draftStamp.id,reference,brand:brand||null,...extra});
   draftStamp=null;form.reset();announcement.textContent='Pedido recebido. Volte aqui para confirmar a foto de referência.';
   try{model=await api.list();draw();}catch{/* Receipt is already confirmed. */}
  }
  catch{announcement.textContent='Não confirmei o recebimento. Tente de novo com a mesma referência.';}
  finally{busy(false);}
 });
}
}
