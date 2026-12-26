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
// IDs refer only to mock records in the dedicated pilot, never to actual inventory.
const pictures = new Map([[1,['MERIDIANO']], [2,['LINHA_NORTE']], [3,['CARTIER_LATERAL', 'CARTIER_FRONTAL']]]);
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
  const params = {client_id:client,redirect_uri:callback,response_type:'code',scope:'openid collection/read',state,code_challenge:b64url(digest),code_challenge_method:'S256',prompt:'login',acr_values:'urn:cognito:loa:3',max_age:'0'};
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
async function records(gql, signal){
  const out=await gql('query PrivateCatalog { recordsJson }');
  const payload=JSON.parse(out.recordsJson);
  if(!Array.isArray(payload?.pieces) || payload.pieces.length>10 || !Array.isArray(payload.sampleSeries) || payload.sampleSeries.length!==12 || !payload.sampleSeries.every(Number.isFinite) || !Number.isFinite(payload.seriesBasis)) throw Error('data');
  async function photo(id) {
    if(!id)return undefined;
    const {photo}=await gql('query PrivatePhoto($id: DemoPhoto!) { photo(id:$id) { mime base64 } }',{id});
    if(signal.aborted)throw Error('aborted');
    if(!photo || !['image/jpeg','image/png','image/webp'].includes(photo.mime) || typeof photo.base64!=='string' || photo.base64.length>230000)throw Error('data');
    const newUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob(photo.base64),c=>c.charCodeAt(0))],{type:photo.mime}));
    urls.add(newUrl); return newUrl;
  }
  const pieces=[];
  for (const record of payload.pieces) {
    const p=pictures.get(record.id) || [];
    pieces.push({...record, image:await photo(p[0]), front:await photo(p[1])});
  }
  return {pieces,sampleSeries:payload.sampleSeries,seriesBasis:payload.seriesBasis};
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
      const payload=await records(query(token,signal),signal);
      const [{montarPainel},{mostrarPainel}]=await Promise.all([import('./estrutura.js'),import('./painel.js')]);
      if(!signal.aborted && !document.hidden) {
        panel.replaceChildren(montarPainel());
        mostrarPainel(payload);
        shell.hidden=true; panel.hidden=false; leave.hidden=false;
        document.title='Coleção | Meus portais';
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
