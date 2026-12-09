// Pomodoro compartido por todas las páginas y pestañas.
// El estado vive en localStorage con la hora de término, así sigue corriendo al cambiar de página.
document.addEventListener('DOMContentLoaded',function(){
  var KEY='mlrep-pomo', CICLO=4;
  var MODOS={enfoque:{min:25,nom:'Enfoque',sub:'Concéntrate en una sola cosa'},corto:{min:5,nom:'Descanso',sub:'Levántate y mira lejos'},largo:{min:15,nom:'Largo',sub:'Descanso largo, te lo ganaste'}};
  var hoy=function(){return new Date().toDateString()};
  function leer(){
    var s=null; try{ s=JSON.parse(localStorage.getItem(KEY)); }catch(e){}
    s=s||{modo:'enfoque',fin:null,resta:null,hechos:0,dia:hoy()};
    if(s.dia!==hoy()){ s.hechos=0; s.dia=hoy(); }
    return s;
  }
  function guardar(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} st=s; pintar(); }
  var total=function(s){return MODOS[s.modo].min*60000};
  var restante=function(s){ return s.fin ? Math.max(0,s.fin-Date.now()) : (s.resta!=null ? s.resta : total(s)); };
  var mmss=function(ms){ var t=Math.ceil(ms/1000); return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'); };
  var st=leer(), titulo=document.title;
  var ICON={
    reloj:'<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v4l2.5 1.5M10 2.5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    play:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pausa:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" fill="currentColor"/></svg>',
    reset:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4.5H9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    saltar:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l8 6-8 6zM17 6v12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // botón en la barra superior: icono en reposo; anillo y tiempo cuando hay una sesión
  var tb=document.getElementById('themebtn');
  var btn=document.createElement('button');
  btn.type='button'; btn.id='pomobtn'; btn.className='iconbtn pomobtn'; btn.setAttribute('popovertarget','pomo');
  btn.title='Pomodoro'; btn.setAttribute('aria-label','Pomodoro');
  btn.innerHTML='<span class="pb-ico">'+ICON.reloj+'</span><svg class="pb-ring" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" class="r-bg"/><circle cx="10" cy="10" r="8" class="r-fg" pathLength="100"/></svg><span class="pb-txt"></span>';
  tb.parentNode.insertBefore(btn, document.getElementById('aabtn')||tb);

  // panel
  var p=document.createElement('div'); p.id='pomo'; p.className='pomo'; p.setAttribute('popover',''); p.setAttribute('role','dialog'); p.setAttribute('aria-label','Pomodoro');
  p.innerHTML=
    '<div class="pm-head"><span class="pm-title">Pomodoro</span><span class="pm-hoy"></span></div>'+
    '<div class="pm-tabs" role="tablist">'+Object.keys(MODOS).map(function(k){return '<button type="button" role="tab" data-modo="'+k+'"><b>'+MODOS[k].nom+'</b><small>'+MODOS[k].min+' min</small></button>'}).join('')+'</div>'+
    '<div class="pm-dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="d-bg"/><circle cx="60" cy="60" r="52" class="d-fg" pathLength="100"/></svg>'+
      '<div class="pm-center"><span class="pm-time"></span><span class="pm-state"></span></div></div>'+
    '<p class="pm-sub"></p>'+
    '<div class="pm-ctrl"><button type="button" class="pm-sec pm-reset" title="Reiniciar" aria-label="Reiniciar">'+ICON.reset+'</button>'+
      '<button type="button" class="pm-play"></button>'+
      '<button type="button" class="pm-sec pm-skip" title="Saltar al siguiente" aria-label="Saltar al siguiente">'+ICON.saltar+'</button></div>'+
    '<div class="pm-ciclo"><span class="pm-dots"></span><span class="pm-ciclotxt"></span></div>';
  document.body.appendChild(p);
  if(!p.showPopover){ p.hidden=true; btn.addEventListener('click',function(){ p.hidden=!p.hidden; }); }
  var $=function(s){return p.querySelector(s)};

  function pintar(){
    var r=restante(st), corre=!!st.fin, pausa=!corre && st.resta!=null, frac=1-r/total(st);
    p.dataset.modo=btn.dataset.modo=st.modo;
    $('.pm-time').textContent=mmss(r);
    $('.pm-state').textContent= corre ? 'en curso' : pausa ? 'en pausa' : 'listo';
    $('.d-fg').style.strokeDasharray=(frac*100)+' 100';
    $('.pm-sub').textContent=MODOS[st.modo].sub;
    var pl=$('.pm-play'); pl.innerHTML= corre ? ICON.pausa : ICON.play; pl.setAttribute('aria-label', corre ? 'Pausar' : (pausa ? 'Continuar' : 'Iniciar')); pl.title=pl.getAttribute('aria-label');
    p.querySelectorAll('.pm-tabs button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.modo===st.modo); });
    $('.pm-hoy').textContent='Hoy: '+st.hechos;
    var enCiclo=st.hechos%CICLO, dots='';
    for(var i=0;i<CICLO;i++) dots+='<i class="'+(i<enCiclo?'on':'')+(st.modo==='enfoque'&&i===enCiclo?' now':'')+'"></i>';
    $('.pm-dots').innerHTML=dots;
    $('.pm-ciclotxt').textContent= st.modo==='largo' ? 'Ciclo completo' : (CICLO-enCiclo)+' para el descanso largo';
    var activo=corre||pausa;
    btn.classList.toggle('activo',activo); btn.classList.toggle('pausado',pausa);
    btn.querySelector('.pb-txt').textContent= activo ? mmss(r) : '';
    btn.querySelector('.r-fg').style.strokeDasharray=(frac*100)+' 100';
    btn.setAttribute('aria-label', activo ? 'Pomodoro, '+MODOS[st.modo].nom+', quedan '+mmss(r) : 'Pomodoro');
    document.title= corre ? '('+mmss(r)+') '+titulo : titulo;
  }
  function aviso(){
    try{ var c=new (window.AudioContext||window.webkitAudioContext)();
      [0,0.35,0.7].forEach(function(t){ var o=c.createOscillator(), g=c.createGain(); o.frequency.value=880; o.connect(g); g.connect(c.destination);
        g.gain.setValueAtTime(0.0001,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.25,c.currentTime+t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+0.25);
        o.start(c.currentTime+t); o.stop(c.currentTime+t+0.3); });
    }catch(e){}
    if(navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([200,100,200]);
    var msg= st.modo==='enfoque' ? 'Toca descansar.' : 'Hora de volver a enfocarte.';
    try{ if(window.Notification && Notification.permission==='granted') new Notification('Pomodoro terminado',{body:msg}); }catch(e){}
  }
  function terminar(saltado){
    var s=leer(); if(!s.fin || s.fin>Date.now()) { st=s; return; }   // otra pestaña ya lo resolvió
    var sig;
    if(s.modo==='enfoque'){ if(!saltado) s.hechos++; sig = !saltado && s.hechos%CICLO===0 ? 'largo' : 'corto'; } else sig='enfoque';
    st=s; if(!saltado) aviso();
    guardar({modo:sig,fin:null,resta:null,hechos:s.hechos,dia:s.dia});
  }

  $('.pm-play').addEventListener('click',function(){
    var s=leer();
    if(s.fin){ s.resta=s.fin-Date.now(); s.fin=null; }
    else { s.fin=Date.now()+restante(s); s.resta=null;
      if(window.Notification && Notification.permission==='default') Notification.requestPermission(); }
    guardar(s);
  });
  $('.pm-reset').addEventListener('click',function(){ var s=leer(); s.fin=null; s.resta=null; guardar(s); });
  $('.pm-skip').addEventListener('click',function(){ var s=leer(); s.fin=Date.now()-1; guardar(s); terminar(true); });
  p.querySelectorAll('.pm-tabs button').forEach(function(b){ b.addEventListener('click',function(){ var s=leer(); s.modo=b.dataset.modo; s.fin=null; s.resta=null; guardar(s); }); });
  window.addEventListener('storage',function(e){ if(e.key===KEY){ st=leer(); pintar(); } });

  // ponytail: intervalo de 1 s; en pestañas ocultas el navegador puede retrasar el aviso, pero el tiempo se calcula con la hora real
  setInterval(function(){ if(st.fin && st.fin<=Date.now()) terminar(); else if(st.fin) pintar(); },1000);
  if(st.fin && st.fin<=Date.now()) terminar(); else pintar();
});
