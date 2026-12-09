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
  // avance por sección: cada subsección (h2) se marca como revisada; el capítulo se completa con todas
  var prog=window.mlrepProg, secs={};
  caps.forEach(function(c){ secs[c.id]=[].slice.call(c.querySelectorAll(':scope > section.level2[id]')); });
  var todas=[].concat.apply([],caps.map(function(c){return secs[c.id]})).map(function(x){return x.id});
  store.set('mlrep-prog-total',todas.length);
  (function migrar(){ // marcas antiguas por capítulo
    var l=prog.lista(), cambio=false;
    caps.forEach(function(c){ if(store.get('mlrep-done-'+c.id)==='1'){ secs[c.id].forEach(function(x){ if(l.indexOf(x.id)<0){ l.push(x.id); cambio=true; } }); try{localStorage.removeItem('mlrep-done-'+c.id)}catch(e){} } });
    if(cambio) prog.guardar(l);
  })();
  function hecho(id){ return prog.lista().indexOf(id)>=0; }
  function marcar(ids,on){ var l=prog.lista().filter(function(x){return ids.indexOf(x)<0}); if(on) l=l.concat(ids); prog.guardar(l.filter(function(x){return todas.indexOf(x)>=0})); }
  var chk='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  todas.forEach(function(id){
    var sec=document.getElementById(id), b=document.createElement('button');
    b.type='button'; b.className='secbtn'; b.dataset.sec=id;
    b.addEventListener('click',function(){ marcar([id],!hecho(id)); });
    sec.appendChild(b);
  });
  caps.forEach(function(c){
    var b=document.createElement('button'); b.className='donebtn';
    b.addEventListener('click',function(){ var ids=secs[c.id].map(function(x){return x.id}); marcar(ids, !ids.every(hecho)); });
    c.insertBefore(b,c.querySelector('.pager'));
    var cc=document.querySelector('.chapcard[data-chap="'+c.id+'"]');
    if(cc){ var bar=document.createElement('span'); bar.className='chapprog'; bar.innerHTML='<span class="chapbar"><i></i></span><span class="chappct"></span>'; cc.appendChild(bar); }
  });
  // tarjeta de avance en el inicio
  var ov=document.querySelector('.overview .chapgrid');
  var card=document.createElement('div'); card.className='progcard';
  card.innerHTML='<div class="progring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="pr-bg"/><circle cx="22" cy="22" r="19" class="pr-fg" pathLength="100"/></svg><span class="progpct"></span></div>'+
    '<div class="progtxt"><strong>Tu avance</strong><span class="progsub"></span><span class="progacc"><button type="button" data-a="exp">Exportar</button><button type="button" data-a="imp">Importar</button><button type="button" data-a="reset">Reiniciar</button></span></div>'+
    '<input type="file" accept="application/json,.json" hidden>';
  ov.parentNode.insertBefore(card,ov);
  var file=card.querySelector('input');
  card.addEventListener('click',function(e){
    var a=e.target.closest('button'); if(!a) return;
    if(a.dataset.a==='exp'){
      var blob=new Blob([JSON.stringify({app:'repaso-ml',version:1,fecha:new Date().toISOString(),secciones:prog.lista()},null,1)],{type:'application/json'});
      var u=URL.createObjectURL(blob), l=document.createElement('a'); l.href=u; l.download='avance-repaso-ml.json'; l.click(); setTimeout(function(){URL.revokeObjectURL(u)},1000);
    }
    if(a.dataset.a==='imp') file.click();
    if(a.dataset.a==='reset' && confirm('¿Borrar todo el avance guardado en este navegador?')) prog.guardar([]);
  });
  file.addEventListener('change',function(){
    var f=file.files[0]; if(!f) return;
    f.text().then(function(t){
      var d=JSON.parse(t); if(!d || !Array.isArray(d.secciones)) throw 0;
      var l=prog.lista(); d.secciones.forEach(function(x){ if(todas.indexOf(x)>=0 && l.indexOf(x)<0) l.push(x); });
      prog.guardar(l); alert('Avance importado: '+l.length+' de '+todas.length+' secciones.');
    }).catch(function(){ alert('El archivo no es un avance válido.'); });
    file.value='';
  });
  function refresh(){
    var l=prog.lista(), n=0, cdone=0;
    todas.forEach(function(id){
      var on=l.indexOf(id)>=0; if(on) n++;
      var b=document.querySelector('.secbtn[data-sec="'+id+'"]');
      b.setAttribute('aria-pressed',on); b.innerHTML=chk+(on?'Sección revisada':'Marcar sección como revisada');
      if(links[id]) links[id].classList.toggle('done',on);
    });
    caps.forEach(function(c){
      var ids=secs[c.id].map(function(x){return x.id}), k=ids.filter(function(x){return l.indexOf(x)>=0}).length, done=k===ids.length;
      if(done) cdone++;
      var b=c.querySelector('.donebtn'); b.setAttribute('aria-pressed',done); b.textContent= done ? 'Capítulo repasado (desmarcar todo)' : 'Marcar todo el capítulo como repasado';
      var cc=document.querySelector('.chapcard[data-chap="'+c.id+'"]');
      if(cc){ cc.classList.toggle('done',done); cc.querySelector('.chapbar i').style.width=Math.round(100*k/ids.length)+'%'; cc.querySelector('.chappct').textContent=k+'/'+ids.length; }
      if(links[c.id]) links[c.id].classList.toggle('done',done);
    });
    var pct=Math.round(100*n/todas.length);
    document.getElementById('donecount').textContent = pct+'% revisado';
    card.querySelector('.progpct').textContent=pct+'%';
    card.querySelector('.pr-fg').style.strokeDasharray=pct+' 100';
    card.querySelector('.progsub').textContent=n+' de '+todas.length+' secciones · '+cdone+' de '+caps.length+' capítulos completos';
  }
  window.addEventListener('mlrep-prog',refresh);
  window.addEventListener('storage',function(e){ if(e.key==='mlrep-prog') refresh(); });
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
