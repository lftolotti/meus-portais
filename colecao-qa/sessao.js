const auth = 'https://colecao-5c532a0222.auth.sa-east-1.amazoncognito.com';
const graphql = 'https://ksdthxwuxjgl7lsbzdu3ryxemq.appsync-api.sa-east-1.amazonaws.com/graphql';
const client = '2735fn2mvdre3ktkefqn0omagg';
const callback = new URL('./', location.href).href;
const key = 'meus-portais:area-privada:oauth';
const home = new URL('../', callback).href;
const loginHintKey = 'meus-portais:area-privada:login-hint';
const isEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value);
function deviceLoginHint() {
  try {
    const value = localStorage.getItem(loginHintKey);
    return isEmail(value) ? value : null;
  } catch { return null; }
}
function rememberDeviceLogin(token) {
  // Only called after the server accepts the token and the private screen opens.
  // The claim is a display hint, never authority. Do not persist any token.
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const {username} = JSON.parse(new TextDecoder().decode(Uint8Array.from(json, c => c.charCodeAt(0))));
    if (isEmail(username)) localStorage.setItem(loginHintKey, username);
  } catch { /* A missing hint or unavailable storage never blocks sign-in. */ }
}
const $ = id => document.getElementById(id);
const prefs = $('lembrar-email'), email = $('email-do-aparelho'), confirmEmail = $('confirmar-email');
const enter = $('entrar'), leave = $('fechar-colecao'), status = $('mensagem'), shell = $('entrada'), panel = $('sessao');
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
let active, timeout;
const urls = new Set();
function lock(message = 'Conteúdo com acesso restrito.') {
  clearTimeout(timeout);
  if (active) active.abort();
  active = undefined;
  panel.hidden = true;
  panel.querySelectorAll('dialog[open]').forEach(d => d.close());
  panel.replaceChildren();
  urls.forEach(url => URL.revokeObjectURL(url));
  urls.clear();
  document.title = 'Área privada | Meus portais';
  leave.hidden = true;
  shell.hidden = false;
  status.textContent = message;
  prefs.hidden = true;
  enter.hidden = self !== top;
  enter.disabled = false;
}
function begin() {
  const hint = deviceLoginHint();
  if (hint) {
    start(hint).catch(()=>lock('Não consegui iniciar o acesso. Tente de novo.'));
    return;
  }
  status.textContent = 'Informe seu e-mail uma vez para continuar.';
  enter.hidden = true;
  prefs.hidden = false;
  confirmEmail.disabled = false;
}
async function start(hint) {
  enter.disabled = true;
  status.textContent = 'Abrindo o acesso seguro…';
  prefs.hidden = true;
  const state = random(), verifier = random(), at = Date.now();
  sessionStorage.setItem(key, JSON.stringify({state, verifier, at}));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const to = new URL('/oauth2/authorize', auth);
  const params = {client_id:client,redirect_uri:callback,response_type:'code',scope:'openid collection/read collection/write',state,code_challenge:b64url(digest),code_challenge_method:'S256',prompt:'login',acr_values:'urn:cognito:loa:3',max_age:'0'};
  if (isEmail(hint)) params.login_hint = hint;
  to.search = new URLSearchParams(params);
  location.replace(to);
}
async function exchange(code, state, signal) {
  const attempt = JSON.parse(sessionStorage.getItem(key) || 'null');
  sessionStorage.removeItem(key);
  if (!attempt || !state || state !== attempt.state || typeof attempt.at !== 'number' || Date.now() < attempt.at || Date.now()-attempt.at > 300000 || typeof attempt.verifier !== 'string') throw Error('state');
  const r = await fetch(new URL('/oauth2/token',auth), {method:'POST', body:new URLSearchParams({grant_type:'authorization_code',client_id:client,redirect_uri:callback,code,code_verifier:attempt.verifier}), credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal});
  if(!r.ok) throw Error('exchange');
  const token = await r.json();
  if(token.token_type !== 'Bearer' || typeof token.access_token !== 'string') throw Error('exchange');
  return token.access_token;
}
function query(token, signal) { return async (document,variables={}) => {
  const r=await fetch(graphql,{method:'POST',headers:{Authorization:token,'Content-Type':'application/json'},body:JSON.stringify({query:document,variables}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal});
  if(r.status===401 || r.status===403)throw Error('denied');
  if(!r.ok)throw Error('network');
  const result=await r.json();
  if(result.errors?.some(err=>['Unauthorized','UnauthorizedException'].includes(err.errorType)))throw Error('denied');
  if(!result.data || result.errors?.length)throw Error('data');
  return result.data;
}; }
const kinds={active_ask:'Anúncio ativo',manufacturer_retail:'Preço oficial de varejo',auction_hammer:'Lance final, sem taxas'};
const shortDate=iso=>typeof iso==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso.split('-').reverse().join('/'):null;
function moneyMinor(value,currency){
 if(!Number.isSafeInteger(value)||!/^([A-Z]{3})$/.test(currency))return '';
 const format=new Intl.NumberFormat('pt-BR',{style:'currency',currency});
 return format.format(value/(10**format.resolvedOptions().maximumFractionDigits));
}
function toPiece(record){
 if(!record||!/^watch-[a-z0-9-]{3,74}$/.test(record.id)||!Number.isInteger(record.version)||record.version<1||![record.brand,record.name,record.ref].every(t=>typeof t==='string'&&t.length>0))throw Error('data');
 const compared=(Array.isArray(record.comparables)?record.comparables:[]).map(c=>({label:[c.source,kinds[c.kind]||'Preço de referência',shortDate(c.eventDate??c.checkedDate)].filter(Boolean).join(' · '),displayPrice:moneyMinor(c.amountMinor,c.currency),url:c.url}));
 return {id:record.id,version:record.version,brand:record.brand,name:record.name,ref:record.ref,year:record.year,paid:Number.isSafeInteger(record.paidCents)?record.paidCents/100:null,estimate:Number.isSafeInteger(record.estimateCents)?record.estimateCents/100:null,updated:shortDate(record.estimatedAt),estimateSource:record.estimateSource,specs:record.specs,caseMm:record.caseMm,lugWidthMm:record.lugWidthMm,movementType:record.movementType,watchKind:record.watchKind,caseShape:record.caseShape,comparables:compared,marketNote:'Anúncios, preços de varejo e lances têm naturezas diferentes. Não foram usados para recalcular a estimativa.'};
}
async function records(gql){
 const out=await gql('query PrivateWatchCatalog { collectionCatalog }');
 const payload=JSON.parse(out.collectionCatalog);
 if(!Array.isArray(payload)||payload.length>200||!payload.every(x=>typeof x==='string'))throw Error('data');
 return payload.map(x=>toPiece(JSON.parse(x))).sort((a,b)=>a.brand.localeCompare(b.brand,'pt-BR')||a.name.localeCompare(b.name,'pt-BR'));
}
function watchApi(gql,signal){
 const generationUrls=new Set();
 const accepted=(payload,key)=>{if(!payload[key]?.accepted)throw Error('not-saved');};
 async function preview(item){
  if(item.status!=='AGUARDA_CONFIRMACAO'||!/^ref-[a-f0-9]{24}$/.test(item.reviewVersion??''))throw Error('photo-state');
  const {collectionReviewPhoto:p}=await gql('query ReviewPhoto($id: ID!, $version: String!) { collectionReviewPhoto(id:$id,reviewVersion:$version){ mime base64 } }',{id:item.id,version:item.reviewVersion});
  if(signal.aborted||!p||p.mime!=='image/webp'||typeof p.base64!=='string'||p.base64.length<20||p.base64.length>220000)throw Error('photo');
  const decoded=atob(p.base64);
  if(decoded.slice(0,4)!=='RIFF'||decoded.slice(8,12)!=='WEBP')throw Error('photo');
  const u=URL.createObjectURL(new Blob([Uint8Array.from(decoded,c=>c.charCodeAt(0))],{type:p.mime}));
  urls.add(u);return u;
 }
 function releasePreview(url){if(urls.delete(url))URL.revokeObjectURL(url);}
 async function review(item){
  if(item.status!=='AGUARDA_CONFIRMACAO')return item;
  const u=await preview(item);generationUrls.add(u);return {...item,preview:u};
 }
 return {
  preview,releasePreview,
  async forWatch(watchId){
   if(!/^watch-[a-z0-9-]{3,74}$/.test(watchId??''))throw Error('data');
   const {collectionRequests:list}=await gql('query PieceReview { collectionRequests { id watchId status reviewVersion candidate } }');
   if(!Array.isArray(list)||list.length>200)throw Error('data');
   const matches=list.filter(x=>x.watchId===watchId);
   if(matches.length>1)throw Error('ambiguous');
   return matches[0]??null;
  },
  async list(){
   const {collectionRequests:list}=await gql('query OwnerRequests { collectionRequests { id reference brand status reviewVersion candidate } }');
   if(!Array.isArray(list)||list.length>200)throw Error('data');
   generationUrls.forEach(releasePreview);generationUrls.clear();
   const output=[];for(const item of list){try{output.push(await review(item));}catch{output.push(item);}}
   return output;
  },
  async create(input){accepted(await gql('mutation CreateRequest($input:CreateCollectionRequest!) { createCollectionRequest(input:$input){ accepted } }',{input}),'createCollectionRequest');},
  async decide(input){accepted(await gql('mutation DecideRequest($input:DecideCollectionRequest!) { decideCollectionRequest(input:$input){ accepted } }',{input}),'decideCollectionRequest');},
  async remove(input){accepted(await gql('mutation RemoveWatch($input:RemoveCollectionWatch!) { removeCollectionWatch(input:$input){ accepted } }',{input}),'removeCollectionWatch');},
  reload:()=>records(gql),
 };
}
if (self === top) {
  enter.addEventListener('click',begin);
  email.addEventListener('input',()=>email.setCustomValidity(''));
  prefs.addEventListener('submit',event=>{
    event.preventDefault();
    const hint = email.value.trim();
    if (!isEmail(hint)) {
      email.setCustomValidity('Digite o e-mail completo.');
      email.reportValidity();
      return;
    }
    confirmEmail.disabled = true;
    try { localStorage.setItem(loginHintKey,hint); } catch { /* Prefill still works once. */ }
    email.value = '';
    start(hint).catch(()=>lock('Não consegui iniciar o acesso. Tente de novo.'));
  });
  leave.addEventListener('click',()=>{
    lock();
    leave.hidden = true;
    enter.hidden = true;
    location.replace(home);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden && active)lock();});
  addEventListener('pagehide',()=>{if(active)lock();});
  addEventListener('pageshow',e=>{if(e.persisted)lock();});
  const args=new URL(location.href).searchParams;
  const hadCallback = ['code','error','state','result'].some(x=>args.has(x));
  if(hadCallback)history.replaceState({privateReturn:true},'',callback);
  if(args.has('error') || args.has('result') || (args.has('state') && !args.has('code'))) {
    sessionStorage.removeItem(key); lock('Acesso não concluído. Você pode tentar de novo.');
  } else if(args.has('code')) {
    active=new AbortController(); const signal=active.signal;
    status.textContent='Conferindo o acesso…';
    try {
      const token=await exchange(args.get('code'),args.get('state'),signal);
      if (signal.aborted) throw Error("aborted");
      timeout=setTimeout(()=>lock(),9*60*1000);
      const gql=query(token,signal);
      const network=watchApi(gql,signal);
      const approvedTest=new Map();
      const requestApi={...network,
       async list(){return (await network.list()).map(row=>approvedTest.has(row.id)?{...row,preview:undefined,status:approvedTest.get(row.id)}:row);},
       async forWatch(id){const row=await network.forWatch(id);return row&&approvedTest.has(row.id)?{...row,status:approvedTest.get(row.id)}:row;},
       async decide({id,approved}){approvedTest.set(id,approved?'APROVADO':'REVISAO');},
       async create(){throw Error('qa-read-only');}
      };
      delete requestApi.remove;
      const payload={pieces:await records(gql),live:true,requestApi,qaPreview:true};
      const [{montarPainel},{mostrarPainel}]=await Promise.all([import('./estrutura.js?v=colecao-qa-1'),import('./painel.js?v=colecao-qa-1')]);
      if(!signal.aborted && !document.hidden) {
        panel.replaceChildren(montarPainel());
        mostrarPainel(payload);
        shell.hidden=true; panel.hidden=false; leave.hidden=false;
        document.title='Prévia privada da Coleção | Meus portais';
        rememberDeviceLogin(token);
      } else if (!signal.aborted) lock();
    } catch(e) {
      if(!signal.aborted)lock(e.message==='denied'?'Este acesso não está liberado.':'Não consegui concluir o acesso. Tente de novo.');
    }
  } else {
    try {
      if (sessionStorage.getItem(key) || history.state?.privateReturn) {
        sessionStorage.removeItem(key);
        lock('Acesso não concluído. Você pode tentar de novo.');
      } else {
        begin();
      }
    } catch { lock('Não consegui iniciar o acesso. Tente de novo.'); }
  }
}
