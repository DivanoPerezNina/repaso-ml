// Tema claro u oscuro, compartido por todas las páginas.
(function(){
  var root=document.documentElement, t=null;
  try{ t=localStorage.getItem('mlrep-theme'); }catch(e){}
  if(t){ root.dataset.theme=t; }
  else if(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches){ root.dataset.theme='dark'; }
  document.getElementById('themebtn').addEventListener('click',function(){
    root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark';
    try{ localStorage.setItem('mlrep-theme',root.dataset.theme); }catch(e){}
  });
})();
