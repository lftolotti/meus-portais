(function(){
  var KEY='desejos-state-v1';
  function read(){try{return JSON.parse(localStorage.getItem(KEY))||{comprar:{},excluir:{}};}catch(e){return {comprar:{},excluir:{}};}}
  function write(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  var s=read();
  if(!s.comprar)s.comprar={}; if(!s.excluir)s.excluir={};

  var corpo=document.body;
  var slug=corpo?corpo.getAttribute('data-desejo'):null;

  /* ---- página interna ---- */
  if(slug){
    var acoes=document.querySelector('.desejo-actions');
    var main=document.querySelector('.col-main');
    function aviso(txt){
      if(!main)return;
      var d=document.createElement('p'); d.className='desejo-aviso'; d.innerHTML=txt;
      if(acoes&&acoes.parentNode)acoes.parentNode.insertBefore(d,acoes);
      else main.appendChild(d);
    }
    if(s.excluir[slug]){
      if(acoes)acoes.hidden=true;
      aviso('<strong>Removido da lista de desejos.</strong> Esse relógio saiu dos Desejos.');
    }else if(s.comprar[slug]){
      if(acoes)acoes.hidden=true;
      aviso('<strong>Na coleção.</strong> Esse relógio saiu dos Desejos e foi para a Coleção.');
    }
    var btnC=document.getElementById('btn-comprei');
    var btnX=document.getElementById('btn-excluir');
    var mC=document.getElementById('modal-comprei');
    var mX=document.getElementById('modal-excluir');
    function fecha(m){if(m)m.hidden=true;}
    if(btnC&&mC)btnC.onclick=function(){mC.hidden=false;};
    if(btnX&&mX)btnX.onclick=function(){mX.hidden=false;};
    document.querySelectorAll('.modal-actions button').forEach(function(b){
      b.onclick=function(){fecha(b.closest('.modal'));};
    });
    if(mC){
      var simC=mC.querySelector('button.sim');
      if(simC)simC.onclick=function(){
        var nome=document.querySelector('.detail-head h1');
        var ref=document.querySelector('.col-ref');
        var val=document.querySelector('.valuation');
        s.comprar[slug]={nome:nome?nome.textContent.trim():'',ref:ref?ref.textContent.trim():'',valor:val?val.textContent.trim():'',quando:new Date().toISOString()};
        delete s.excluir[slug]; write(s);
        location.href='./colecao.html#colecao';
      };
    }
    if(mX){
      var simX=mX.querySelector('button.sim');
      if(simX)simX.onclick=function(){
        s.excluir[slug]={quando:new Date().toISOString()};
        delete s.comprar[slug]; write(s);
        location.href='./colecao.html#desejos';
      };
    }
    return;
  }

  /* ---- lista (colecao.html) ---- */
  var grid=document.querySelector('.desejo-grid');
  if(!grid)return;
  var colGrid=document.querySelector('.card-grid:not(.desejo-grid)');
  var nD=document.getElementById('n-desejos');
  var nC=document.getElementById('n-colecao');
  var contD=0,contC=0;
  [].slice.call(grid.children).forEach(function(li){
    var id=li.getAttribute('data-desejo');
    if(!id)return;
    if(s.excluir[id]){li.remove();return;}
    if(s.comprar[id]){
      li.remove();
      if(colGrid){
        var copia=li.cloneNode(true);
        copia.setAttribute('data-desejo-comprado',id);
        colGrid.insertBefore(copia,colGrid.firstChild);
        contC++;
      }
      return;
    }
  });
  if(nD)nD.textContent=String(grid.children.length);
  if(nC&&contC)nC.textContent=String(parseInt(nC.textContent,10)+contC);
})();
