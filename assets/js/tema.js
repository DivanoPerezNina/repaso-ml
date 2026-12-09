// Tema y preferencias de lectura, compartidos por todas las páginas.
// Se carga en <head> para aplicar las preferencias antes de pintar (sin parpadeo).
(function(){
  var root=document.documentElement;
  var get=function(k){try{return localStorage.getItem('mlrep-'+k)}catch(e){return null}};
  var set=function(k,v){try{localStorage.setItem('mlrep-'+k,v)}catch(e){}};
  var t=get('theme');
  root.dataset.theme = t || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dataset.tam = get('tam') || 'm';
  root.dataset.letra = get('letra') || 'serif';


  // Avance: lista de secciones revisadas en localStorage (por navegador; se puede exportar e importar).
  var prog={
    lista:function(){ try{ return JSON.parse(localStorage.getItem('mlrep-prog'))||[]; }catch(e){ return []; } },
    guardar:function(l){ set('prog',JSON.stringify(l)); window.dispatchEvent(new Event('mlrep-prog')); },
    total:function(){ return +get('prog-total')||0; },
    pct:function(){ var t=prog.total(); return t ? Math.round(100*Math.min(prog.lista().length,t)/t) : null; }
  };
  window.mlrepProg=prog;
  document.addEventListener('DOMContentLoaded',function(){
    var tb=document.getElementById('themebtn');
    tb.addEventListener('click',function(){
      root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark'; set('theme',root.dataset.theme);
    });
    // Botón Aa con panel nativo (atributo popover)
    var btn=document.createElement('button');
    btn.className='iconbtn aabtn'; btn.id='aabtn'; btn.type='button'; btn.textContent='Aa';
    btn.title='Preferencias de lectura'; btn.setAttribute('aria-label','Preferencias de lectura');
    btn.setAttribute('popovertarget','lectura');
    tb.parentNode.insertBefore(btn,tb);
    var p=document.createElement('div'); p.id='lectura'; p.className='lectura'; p.setAttribute('popover',''); p.setAttribute('role','dialog'); p.setAttribute('aria-label','Preferencias de lectura');
    p.innerHTML='<h2>Lectura</h2>'+
      '<fieldset><legend>Tamaño de letra</legend><div class="seg" data-k="tam">'+
        '<button data-v="s" aria-label="Pequeño">A−</button><button data-v="m" aria-label="Normal">A</button><button data-v="l" aria-label="Grande">A+</button><button data-v="xl" aria-label="Muy grande">A++</button></div></fieldset>'+
      '<fieldset><legend>Tipo de letra</legend><div class="seg" data-k="letra">'+
        '<button data-v="serif" class="f-serif">Serif</button><button data-v="sans" class="f-sans">Sans</button><button data-v="ancha" class="f-ancha">Ancha</button></div></fieldset>'+
      '<p class="nota20">Prueba las tres letras: cada persona lee más rápido con una distinta. Cada 20 minutos mira algo lejano por 20 segundos.</p>'+
      '<button type="button" class="reset">Restablecer</button>';
    document.body.appendChild(p);
    function pintar(){ p.querySelectorAll('.seg').forEach(function(g){ g.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', root.dataset[g.dataset.k]===b.dataset.v); }); }); }
    p.addEventListener('click',function(e){
      var b=e.target.closest('.seg button');
      if(b){ var k=b.parentNode.dataset.k; root.dataset[k]=b.dataset.v; set(k,b.dataset.v); pintar(); }
      if(e.target.closest('.reset')){ root.dataset.tam='m'; root.dataset.letra='serif'; set('tam','m'); set('letra','serif'); pintar(); }
    });
    if(!p.showPopover){ btn.addEventListener('click',function(){ p.hidden=!p.hidden; }); p.hidden=true; } // navegadores sin popover
    pintar();
    // insignia de avance en el enlace "Repaso" del menú (todas las páginas)
    function insignia(){
      var v=prog.pct();
      document.querySelectorAll('.mainnav a[href="index.html"], .tabbar a[href="index.html"]').forEach(function(a){
        var b=a.querySelector('.navpct'); if(!b){ b=document.createElement('span'); b.className='navpct'; a.appendChild(b); }
        b.hidden = v===null; b.textContent = v+'%'; b.title='Avance total del repaso';
      });
    }
    insignia(); window.addEventListener('mlrep-prog',insignia);
    window.addEventListener('storage',function(e){ if(e.key==='mlrep-prog'||e.key==='mlrep-prog-total') insignia(); });
  });
})();
