(function(){
  var wrap=document.getElementById('searchwrap'), q=document.getElementById('sq'), list=document.getElementById('sresults'), status=document.getElementById('sstatus');
  var items=null, results=[], sel=0, filter='all', lastFocus=null;
  function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();}
  function textOf(el){ // texto visible, sin las anotaciones TeX de MathML
    var out='', w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.parentElement.closest('annotation,summary')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
    while(w.nextNode()) out+=w.currentNode.nodeValue;
    return out.replace(/\s+/g,' ').trim();
  }
  function ctx(el){
    var s2=el.closest('section.level2'), s1=el.closest('section.level1'), h;
    if(s2){h=s2.querySelector(':scope > h2');} else if(s1){h=s1.querySelector(':scope > h1');}
    return h? textOf(h).replace(/^(\d+(\.\d+)*)\s*/,'$1  ') : '';
  }
  function build(){
    items=[];
    document.querySelectorAll('main section h1, main section h2, main section h3').forEach(function(h){
      items.push({el:h,type:'titulo',title:textOf(h),text:'',ctx:ctx(h)});
    });
    document.querySelectorAll('main .box').forEach(function(b){
      var k=b.classList.contains('defin')?'defin':(b.classList.contains('prop')||b.classList.contains('teo'))?'prop':b.classList.contains('ejemplo')?'ejemplo':b.classList.contains('ejercicios')?'ejercicios':b.classList.contains('nota')?'nota':'algoritmo';
      var t=b.querySelector('.boxtitle'), body=b.querySelector('.boxbody');
      items.push({el:b,type:k,title:t?textOf(t):'',text:body?textOf(body):'',ctx:ctx(b)});
    });
    document.querySelectorAll('main section > p, main section > ul > li, main section > ol > li, main details.demo .demobody > p').forEach(function(p){
      if(p.closest('.box')) return;
      var t=textOf(p); if(t.length<3) return;
      items.push({el:p,type:p.closest('details.demo')?'prop':'texto',title:'',text:t,ctx:ctx(p)});
    });
    items.forEach(function(it){it.nt=norm(it.title); it.nx=norm(it.text);});
  }
  var LABEL={titulo:'Sección',defin:'Definición',prop:'Propiedad',ejemplo:'Ejemplo',ejercicios:'Ejercicios',nota:'Nota',algoritmo:'Algoritmo',texto:'Texto'};
  function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function mark(s,terms){ // resalta términos en un texto ya recortado
    var ns=norm(s), marks=[];
    terms.forEach(function(t){var i=0; while((i=ns.indexOf(t,i))>-1){marks.push([i,i+t.length]); i+=t.length;}});
    marks.sort(function(a,b){return a[0]-b[0]});
    var out='',p=0; marks.forEach(function(m){ if(m[0]<p) return; out+=esc(s.slice(p,m[0]))+'<mark>'+esc(s.slice(m[0],m[1]))+'</mark>'; p=m[1]; });
    return out+esc(s.slice(p));
  }
  function snippet(text,nx,terms){
    var i=nx.indexOf(terms[0]); if(i<0) i=0;
    var a=Math.max(0,i-60), b=Math.min(text.length,i+110);
    return (a>0?'… ':'')+mark(text.slice(a,b),terms)+(b<text.length?' …':'');
  }
  function search(){
    if(!items) build();
    var raw=q.value.trim(), terms=norm(raw).split(/\s+/).filter(Boolean);
    results=[];
    if(terms.length){
      items.forEach(function(it){
        if(filter!=='all' && it.type!==filter) return;
        var score=0, ok=terms.every(function(t){
          var inT=it.nt.indexOf(t), inX=it.nx.indexOf(t);
          if(inT<0&&inX<0) return false;
          score += (inT>-1 ? (it.type==='titulo'?60:40) : 0) + (inX>-1?10:0) + (inT===0?15:0);
          return true;
        });
        if(!ok) return;
        if(it.type==='defin') score+=8; if(it.type==='titulo') score+=5;
        results.push({it:it,score:score,terms:terms});
      });
      results.sort(function(a,b){return b.score-a.score});
    }
    render(raw);
  }
  function render(raw){
    sel=0; list.innerHTML='';
    if(!raw){ status.textContent='Escribe para buscar en los 6 capítulos.'; return; }
    status.textContent = results.length ? (results.length>60?'Más de 60 resultados, mostrando los más relevantes':results.length+(results.length===1?' resultado':' resultados')) : 'No hay coincidencias para "'+raw+'". Prueba con otra palabra o quita el filtro.';
    results.slice(0,60).forEach(function(r,i){
      var it=r.it, li=document.createElement('li');
      li.setAttribute('role','option'); li.id='sr'+i; li.className='sr-item t-'+it.type;
      var title = it.title ? mark(it.title,r.terms) : '';
      var snip = it.text ? snippet(it.text,it.nx,r.terms) : '';
      li.innerHTML='<span class="srtag">'+LABEL[it.type]+'</span><span class="srmain">'+(title?'<span class="srtitle">'+title+'</span>':'')+(snip?'<span class="srsnip">'+snip+'</span>':'')+'<span class="srctx">'+esc(it.ctx)+'</span></span>';
      li.addEventListener('mousemove',function(){setSel(i)});
      li.addEventListener('click',function(){go(i)});
      list.appendChild(li);
    });
    setSel(0);
  }
  function setSel(i){
    var lis=list.children; if(!lis.length) return;
    sel=(i+lis.length)%lis.length;
    for(var k=0;k<lis.length;k++) lis[k].setAttribute('aria-selected',k===sel);
    q.setAttribute('aria-activedescendant','sr'+sel);
    lis[sel].scrollIntoView({block:'nearest'});
  }
  function highlightIn(el,terms){
    if(!(window.CSS&&CSS.highlights&&window.Highlight)) return;
    var ranges=[], w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.parentElement.closest('annotation,math')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
    while(w.nextNode()){
      var n=w.currentNode, nv=norm(n.nodeValue);
      if(nv.length!==n.nodeValue.length) continue;
      terms.forEach(function(t){var i=0; while((i=nv.indexOf(t,i))>-1){var r=new Range(); r.setStart(n,i); r.setEnd(n,i+t.length); ranges.push(r); i+=t.length;}});
    }
    CSS.highlights.delete('busqueda'); if(ranges.length) CSS.highlights.set('busqueda', new Highlight(...ranges));
    clearTimeout(window.__hlT); window.__hlT=setTimeout(function(){CSS.highlights.delete('busqueda')},6000);
  }
  function go(i){
    var r=results[i]; if(!r) return;
    var el=r.it.el;
    if(window.abrirCapitulo){ var cap=abrirCapitulo(el); if(cap && location.hash!=='#'+cap.id) history.pushState(null,'','#'+cap.id); }
    if(document.body.dataset.view!=='todo' && el.offsetParent===null){ var b=document.querySelector('.viewswitch button[data-view="todo"]'); if(b) b.click(); }
    var d=el.closest('details'); while(d){ d.open=true; d=d.parentElement.closest('details'); }
    close(false);
    el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    highlightIn(el,r.terms);
    setTimeout(function(){ el.classList.remove('flash'); },2400);
  }
  function open(){
    lastFocus=document.activeElement; wrap.hidden=false; document.body.classList.add('noscroll');
    q.focus(); q.select(); if(!q.value) render(''); else search();
  }
  function close(restore){
    wrap.hidden=true; document.body.classList.remove('noscroll');
    if(restore!==false && lastFocus) lastFocus.focus();
  }
  document.getElementById('searchbtn').addEventListener('click',open);
  document.getElementById('sclose').addEventListener('click',function(){close()});
  wrap.addEventListener('mousedown',function(e){ if(e.target===wrap) close(); });
  q.addEventListener('input',search);
  document.querySelectorAll('.sfilters button').forEach(function(b){
    b.addEventListener('click',function(){
      filter=b.dataset.f;
      document.querySelectorAll('.sfilters button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
      search(); q.focus();
    });
  });
  document.addEventListener('keydown',function(e){
    var k=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey) && (k==='f'||k==='k')){
      if(!wrap.hidden && k==='f'){ close(); return; } // segunda vez: búsqueda nativa del navegador
      e.preventDefault(); open(); return;
    }
    if(k==='/' && wrap.hidden && !/input|textarea/i.test(document.activeElement.tagName)){ e.preventDefault(); open(); return; }
    if(wrap.hidden) return;
    if(e.key==='Escape'){ e.preventDefault(); close(); }
    else if(e.key==='ArrowDown'){ e.preventDefault(); setSel(sel+1); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); setSel(sel-1); }
    else if(e.key==='Enter'){ e.preventDefault(); go(sel); }
    else if(e.key==='Tab'){ // mantener el foco dentro del diálogo
      var f=wrap.querySelectorAll('input,button'); var first=f[0], last=f[f.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    }
  });
})();
