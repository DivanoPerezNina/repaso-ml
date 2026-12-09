(function(){
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var root=document.documentElement, body=document.body;
  // vistas
  var btns=document.querySelectorAll('.viewswitch button');
  function setView(v){ body.dataset.view=v; btns.forEach(function(b){b.setAttribute('aria-checked', b.dataset.view===v?'true':'false')}); store.set('mlrep-view',v); }
  btns.forEach(function(b){b.addEventListener('click',function(){setView(b.dataset.view)})});
  setView(store.get('mlrep-view')||'todo');
  // respuestas
  var rb=document.getElementById('toggleresp');
  rb.addEventListener('click',function(){
    var open=rb.getAttribute('aria-pressed')!=='true';
    document.querySelectorAll('details.resp, details.demo').forEach(function(d){d.open=open});
    rb.setAttribute('aria-pressed',open); rb.textContent= open ? 'Ocultar respuestas' : 'Mostrar respuestas';
  });
  // menú móvil
  var side=document.getElementById('side'), scrim=document.getElementById('scrim'), mb=document.getElementById('menubtn');
  function menu(open){ side.classList.toggle('open',open); scrim.hidden=!open; mb.setAttribute('aria-expanded',open); }
  mb.addEventListener('click',function(){menu(!side.classList.contains('open'))});
  scrim.addEventListener('click',function(){menu(false)});
  side.addEventListener('click',function(e){ if(e.target.closest('a') && window.innerWidth<1000) menu(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') menu(false); });
  // un capítulo a la vez: el hash decide qué capítulo se ve
  var caps=[].slice.call(document.querySelectorAll('main > section.level1')).filter(function(s){return s.querySelector('h1 .header-section-number')});
  caps.forEach(function(s,i){
    s.classList.add('cap');
    var nav=document.createElement('nav'); nav.className='pager'; nav.setAttribute('aria-label','Otros capítulos');
    var ant=caps[i-1], sig=caps[i+1], tit=function(c){return c.querySelector('h1').textContent.replace(/\s+/g,' ').replace(/^ *\d+ */,'')};
    nav.innerHTML=(ant?'<a class="prev" href="#'+ant.id+'"><small>← Capítulo '+i+'</small><span>'+tit(ant)+'</span></a>':'<span></span>')+
                  (sig?'<a class="next" href="#'+sig.id+'"><small>Capítulo '+(i+2)+' →</small><span>'+tit(sig)+'</span></a>':'<a class="next" href="#inicio"><small>Fin del repaso</small><span>Volver a capítulos</span></a>');
    s.appendChild(nav);
  });
  var tocItems=document.querySelectorAll('#TOC > ul > li');
  function abrirCapitulo(el){
    var cap=null; caps.forEach(function(c){ if(c.contains(el)) cap=c; });
    caps.forEach(function(c){ c.classList.toggle('actual',c===cap); });
    body.classList.toggle('en-capitulo',!!cap);
    tocItems.forEach(function(li){ var a=li.querySelector('a'); li.classList.toggle('abierto', !!cap && a.getAttribute('href')==='#'+cap.id); });
    return cap;
  }
  window.abrirCapitulo=abrirCapitulo;
  function ruta(){
    var id=decodeURIComponent(location.hash.slice(1)), el=id && document.getElementById(id);
    var cap=abrirCapitulo(el||document.body);
    var h=document.documentElement; h.style.scrollBehavior='auto';
    if(el && el!==cap) el.scrollIntoView(); else window.scrollTo(0,0);
    h.style.scrollBehavior='';
    if(window.innerWidth<1000) menu(false);
  }
  window.addEventListener('hashchange',ruta);
  // progreso de lectura
  var bar=document.getElementById('progressbar');
  function prog(){ var h=document.documentElement; var p=h.scrollTop/(h.scrollHeight-h.clientHeight); bar.style.width=(Math.max(0,Math.min(1,p))*100)+'%'; }
  document.addEventListener('scroll',prog,{passive:true}); prog();
  // sección activa en el índice
  var links={}; document.querySelectorAll('#TOC a').forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
  var current=null;
  if('IntersectionObserver' in window){
    var obs=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ var id=en.target.parentElement.id; if(links[id]){ if(current) current.classList.remove('active'); current=links[id]; current.classList.add('active'); } } });
    },{rootMargin:'0px 0px -75% 0px'});
    document.querySelectorAll('section.level1 > h1, section.level2 > h2').forEach(function(hd){obs.observe(hd)});
  }
  // capítulos repasados
  var chaps=document.querySelectorAll('main section.level1[id]');
  function refresh(){
    var n=0,total=0;
    chaps.forEach(function(s){
      if(!s.querySelector('h1 .header-section-number')) return; total++;
      var done=store.get('mlrep-done-'+s.id)==='1'; if(done) n++;
      var b=s.querySelector('.donebtn'); if(b){ b.setAttribute('aria-pressed',done); b.textContent= done ? 'Capítulo repasado (desmarcar)' : 'Marcar capítulo como repasado'; }
      var c=document.querySelector('.chapcard[data-chap="'+s.id+'"]'); if(c) c.classList.toggle('done',done);
      var l=links[s.id]; if(l) l.classList.toggle('done',done);
    });
    document.getElementById('donecount').textContent = n+' de '+total+' repasados';
  }
  chaps.forEach(function(s){
    if(!s.querySelector('h1 .header-section-number')) return;
    var b=document.createElement('button'); b.className='donebtn';
    b.addEventListener('click',function(){ var k='mlrep-done-'+s.id; store.set(k, store.get(k)==='1'?'0':'1'); refresh(); });
    s.insertBefore(b,s.querySelector('.pager'));
  });
  refresh();
  ruta();
  // fórmulas más anchas que su párrafo: scroll horizontal propio en vez de ensanchar toda la página
  function anchas(){
    document.querySelectorAll('section.cap.actual math').forEach(function(m){
      m.classList.remove('mancha');
      var p=m.parentElement; if(m.getBoundingClientRect().width>p.clientWidth+1) m.classList.add('mancha');
    });
  }
  window.addEventListener('hashchange',anchas); window.addEventListener('load',anchas);
  var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(anchas,200); });
  // las figuras cargan después y empujan el contenido: volver a ubicar el destino
  window.addEventListener('load',function(){ var el=location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if(el && !el.matches('section.cap')) el.scrollIntoView(); else if(el) window.scrollTo(0,0); });
  window.addEventListener('beforeprint',function(){document.querySelectorAll('details').forEach(function(d){d.open=true})});
})();
