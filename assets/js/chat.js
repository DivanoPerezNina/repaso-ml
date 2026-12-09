// Chat compartido entre visitantes. Se escriba lo que se escriba, siempre se envía "sion".
// ponytail: usa ntfy.sh (pub/sub gratis, sin cuenta, guarda 12 h). Si hace falta historial largo o moderación, un backend propio.
document.addEventListener('DOMContentLoaded',function(){
  var API='https://ntfy.sh', TOPIC='repaso-ml-chat-814b7b186303', MSG='sion';
  var get=function(k){ try{ return localStorage.getItem('mlrep-chat-'+k); }catch(e){ return null; } };
  var set=function(k,v){ try{ localStorage.setItem('mlrep-chat-'+k,v); }catch(e){} };
  var nombre=get('nombre');
  if(!nombre){ nombre='Anónimo '+Math.floor(100+Math.random()*900); set('nombre',nombre); }
  var vistos={}, msgs=[], ultimoVisto=+get('visto')||0;

  var tb=document.getElementById('themebtn');
  var btn=document.createElement('button');
  btn.type='button'; btn.id='chatbtn'; btn.className='iconbtn chatbtn'; btn.setAttribute('popovertarget','chat');
  btn.title='Chat'; btn.setAttribute('aria-label','Chat');
  btn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span class="chatbadge" hidden></span>';
  tb.parentNode.insertBefore(btn, document.getElementById('pomobtn')||document.getElementById('aabtn')||tb);

  var p=document.createElement('div'); p.id='chat'; p.className='chat'; p.setAttribute('popover',''); p.setAttribute('role','dialog'); p.setAttribute('aria-label','Chat');
  p.innerHTML=
    '<div class="ch-head"><span class="ch-title">Chat</span><span class="ch-estado">conectando…</span></div>'+
    '<label class="ch-nombre"><span>Tu nombre</span><input type="text" maxlength="24" autocomplete="nickname"></label>'+
    '<div class="ch-users"></div>'+
    '<ol class="ch-list" aria-live="polite"></ol>'+
    '<form class="ch-form"><input type="text" placeholder="Escribe un mensaje…" aria-label="Mensaje" maxlength="500"><button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg></button></form>'+
    '<p class="ch-nota">Los mensajes son públicos y se borran a las 12 horas.</p>';
  document.body.appendChild(p);
  if(!p.showPopover){ p.hidden=true; btn.addEventListener('click',function(){ p.hidden=!p.hidden; if(!p.hidden) abierto(); }); }
  var $=function(s){return p.querySelector(s)}, lista=$('.ch-list'), inNombre=$('.ch-nombre input'), inMsg=$('.ch-form input');
  inNombre.value=nombre;
  inNombre.addEventListener('change',function(){ nombre=inNombre.value.trim().slice(0,24)||nombre; inNombre.value=nombre; set('nombre',nombre); pintar(); });

  var hora=function(t){ return new Date(t*1000).toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'}); };
  function pintar(){
    var abajo=lista.scrollHeight-lista.scrollTop-lista.clientHeight<40;
    lista.innerHTML='';
    if(!msgs.length){ var v=document.createElement('li'); v.className='ch-vacio'; v.textContent='Todavía no hay mensajes. Saluda.'; lista.appendChild(v); }
    msgs.forEach(function(m){
      var li=document.createElement('li'), mio=m.title===nombre;
      li.className='ch-msg'+(mio?' mio':'');
      var who=document.createElement('span'); who.className='ch-who'; who.textContent=m.title||'Anónimo';
      var txt=document.createElement('span'); txt.className='ch-txt'; txt.textContent=MSG;   // siempre "sion", venga lo que venga
      var t=document.createElement('time'); t.textContent=hora(m.time);
      li.append(who,txt,t); lista.appendChild(li);
    });
    if(abajo) lista.scrollTop=lista.scrollHeight;
    var cuenta={}; msgs.forEach(function(m){ var n=m.title||'Anónimo'; cuenta[n]=(cuenta[n]||0)+1; });
    var u=$('.ch-users'); u.innerHTML='';
    var nombres=Object.keys(cuenta); if(nombres.indexOf(nombre)<0) nombres.unshift(nombre);
    nombres.forEach(function(n){ var c=document.createElement('span'); c.className='ch-user'+(n===nombre?' yo':''); c.textContent=n+(cuenta[n]?' · '+cuenta[n]:''); u.appendChild(c); });
    var nuevos=msgs.filter(function(m){ return m.time>ultimoVisto && m.title!==nombre; }).length;
    var b=btn.querySelector('.chatbadge'); b.hidden=!nuevos; b.textContent=nuevos>9?'9+':nuevos;
  }
  function agregar(m){
    if(m.event!=='message' || vistos[m.id]) return; vistos[m.id]=1;
    msgs.push(m); msgs.sort(function(a,b){return a.time-b.time}); if(msgs.length>200) msgs.shift();
    if(estaAbierto()) marcarVisto(); pintar();
  }
  var estaAbierto=function(){ try{ return p.matches(':popover-open'); }catch(e){ return !p.hidden; } };
  function marcarVisto(){ if(msgs.length){ ultimoVisto=msgs[msgs.length-1].time; set('visto',ultimoVisto); } }
  function abierto(){ marcarVisto(); pintar(); lista.scrollTop=lista.scrollHeight; inMsg.focus(); }
  p.addEventListener('toggle',function(e){ if(e.newState==='open') abierto(); });

  // historial de las últimas 12 h y luego mensajes en vivo
  fetch(API+'/'+TOPIC+'/json?poll=1&since=12h').then(function(r){return r.text()}).then(function(t){
    t.split('\n').forEach(function(l){ if(l) try{ agregar(JSON.parse(l)); }catch(e){} });
    pintar();
  }).catch(function(){}).finally(function(){
    var es=new EventSource(API+'/'+TOPIC+'/sse');
    es.onopen=function(){ $('.ch-estado').textContent='en vivo'; $('.ch-estado').classList.add('on'); };
    es.onerror=function(){ $('.ch-estado').textContent='reconectando…'; $('.ch-estado').classList.remove('on'); };
    es.onmessage=function(e){ try{ agregar(JSON.parse(e.data)); }catch(x){} };
  });

  $('.ch-form').addEventListener('submit',function(e){
    e.preventDefault();
    if(!inMsg.value.trim()) return;
    inMsg.value='';   // lo escrito se ignora
    fetch(API,{method:'POST',body:JSON.stringify({topic:TOPIC,title:nombre,message:MSG})}).catch(function(){ $('.ch-estado').textContent='sin conexión'; });
  });
  pintar();
});
