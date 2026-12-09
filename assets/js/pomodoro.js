// Pomodoro compartido por todas las páginas y pestañas.
// El estado vive en localStorage con la hora de término, así sigue corriendo al cambiar de página.
document.addEventListener('DOMContentLoaded',function(){
  var KEY='mlrep-pomo';
  var MODOS={enfoque:{min:25,nom:'Enfoque'},corto:{min:5,nom:'Descanso'},largo:{min:15,nom:'Descanso largo'}};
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

  // botón en la barra superior
  var tb=document.getElementById('themebtn');
  var btn=document.createElement('button');
  btn.type='button'; btn.id='pomobtn'; btn.className='iconbtn pomobtn'; btn.setAttribute('popovertarget','pomo');
  btn.title='Pomodoro'; btn.setAttribute('aria-label','Pomodoro');
  btn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="pomomini"></span>';
  tb.parentNode.insertBefore(btn, document.getElementById('aabtn')||tb);

  // panel
  var p=document.createElement('div'); p.id='pomo'; p.className='lectura pomo'; p.setAttribute('popover',''); p.setAttribute('role','dialog'); p.setAttribute('aria-label','Pomodoro');
  p.innerHTML='<h2>Pomodoro</h2>'+
    '<div class="seg" role="group" aria-label="Modo">'+Object.keys(MODOS).map(function(k){return '<button type="button" data-modo="'+k+'">'+MODOS[k].nom+' '+MODOS[k].min+'</button>'}).join('')+'</div>'+
    '<div class="pomotime" aria-live="off"></div><div class="pomobar"><div></div></div>'+
    '<div class="pomobtns"><button type="button" class="pomoplay"></button><button type="button" class="pomoreset">Reiniciar</button><button type="button" class="pomoskip">Saltar</button></div>'+
    '<p class="nota20 pomohechos"></p>';
  document.body.appendChild(p);
  if(!p.showPopover){ p.hidden=true; btn.addEventListener('click',function(){ p.hidden=!p.hidden; }); }
  var $=function(s){return p.querySelector(s)};

  function pintar(){
    var r=restante(st), corre=!!st.fin;
    $('.pomotime').textContent=mmss(r);
    $('.pomobar > div').style.width=(100*(1-r/total(st)))+'%';
    $('.pomoplay').textContent= corre ? 'Pausar' : (st.resta!=null ? 'Continuar' : 'Iniciar');
    p.querySelectorAll('.seg button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.modo===st.modo); });
    $('.pomohechos').textContent='Pomodoros de hoy: '+st.hechos+'. Cada 4 toca un descanso largo.';
    p.dataset.modo=st.modo; btn.dataset.modo=st.modo;
    var activo=corre || st.resta!=null;
    btn.classList.toggle('activo',activo);
    btn.querySelector('.pomomini').textContent= activo ? mmss(r) : '';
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
    if(s.modo==='enfoque'){ if(!saltado) s.hechos++; sig = !saltado && s.hechos%4===0 ? 'largo' : 'corto'; } else sig='enfoque';
    st=s; if(!saltado) aviso();
    guardar({modo:sig,fin:null,resta:null,hechos:s.hechos,dia:s.dia});
  }

  $('.pomoplay').addEventListener('click',function(){
    var s=leer();
    if(s.fin){ s.resta=s.fin-Date.now(); s.fin=null; }
    else { s.fin=Date.now()+restante(s); s.resta=null;
      if(window.Notification && Notification.permission==='default') Notification.requestPermission(); }
    guardar(s);
  });
  $('.pomoreset').addEventListener('click',function(){ var s=leer(); s.fin=null; s.resta=null; guardar(s); });
  $('.pomoskip').addEventListener('click',function(){ var s=leer(); s.fin=Date.now()-1; guardar(s); terminar(true); });
  p.querySelectorAll('.seg button').forEach(function(b){ b.addEventListener('click',function(){ var s=leer(); s.modo=b.dataset.modo; s.fin=null; s.resta=null; guardar(s); }); });
  window.addEventListener('storage',function(e){ if(e.key===KEY){ st=leer(); pintar(); } });

  // ponytail: intervalo de 1 s; en pestañas ocultas el navegador puede retrasar el aviso, pero el tiempo se calcula con la hora real
  setInterval(function(){ if(st.fin && st.fin<=Date.now()) terminar(); else if(st.fin) pintar(); },1000);
  if(st.fin && st.fin<=Date.now()) terminar(); else pintar();
});
