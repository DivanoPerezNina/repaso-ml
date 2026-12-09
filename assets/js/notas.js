// Calculadora de nota final según el sílabo: (2Pb + 3Ta1 + 2Ex1 + 2Ex2) / 9.
// Pb: promedio de 5 prácticas. Se elimina la más baja de Lab 1 a 4 y la más baja de Lab 5 a 7.
(function(){
  var form=document.getElementById('calcnotas'); if(!form) return;
  var KEY='mlrep-notas', campos=['l1','l2','l3','l4','l5','l6','l7','ta1','ex1','ex2'];
  var nombre={l1:'Lab 1',l2:'Lab 2',l3:'Lab 3',l4:'Lab 4',l5:'Lab 5',l6:'Lab 6',l7:'Lab 7',ta1:'Ta1',ex1:'Ex1',ex2:'Ex2'};
  var out=document.getElementById('calcout');
  var f=function(x){return (Math.round(x*100)/100).toFixed(2)};
  try{ var g=JSON.parse(localStorage.getItem(KEY)||'{}'); Object.keys(g).forEach(function(k){ if(form.elements[k]) form.elements[k].value=g[k]; }); }catch(e){}

  function sinMin(a){ var i=a.indexOf(Math.min.apply(null,a)); return {resto:a.filter(function(_,j){return j!==i}), fuera:i}; }
  function calc(v){
    var A=sinMin([v.l1,v.l2,v.l3,v.l4]), B=sinMin([v.l5,v.l6,v.l7]);
    var pb=A.resto.concat(B.resto).reduce(function(s,x){return s+x},0)/5;
    return {pb:pb, fin:(2*pb+3*v.ta1+2*v.ex1+2*v.ex2)/9, fuera:['l'+(A.fuera+1),'l'+(B.fuera+5)]};
  }
  function leer(){
    var v={},falta=[],mal=false;
    campos.forEach(function(k){ var el=form.elements[k], s=el.value.trim().replace(',','.');
      el.classList.remove('bad');
      if(s===''){ falta.push(k); return; }
      var x=Number(s); if(!isFinite(x)||x<0||x>20){ el.classList.add('bad'); mal=true; return; }
      v[k]=x; });
    return {v:v,falta:falta,mal:mal};
  }
  function render(){
    var r=leer(), obj=Number(form.elements.obj.value.replace(',','.'));
    try{ var g={}; campos.concat('obj').forEach(function(k){g[k]=form.elements[k].value}); localStorage.setItem(KEY,JSON.stringify(g)); }catch(e){}
    form.querySelectorAll('.drop').forEach(function(el){el.classList.remove('drop')});
    if(r.mal){ out.innerHTML='<p>Las notas van de 0 a 20.</p>'; return; }
    if(!r.falta.length){
      var c=calc(r.v); c.fuera.forEach(function(k){form.elements[k].parentElement.classList.add('drop')});
      out.innerHTML='<p>Promedio de prácticas Pb = <b>'+f(c.pb)+'</b> (se eliminan '+c.fuera.map(function(k){return nombre[k]}).join(' y ')+').</p>'+
        '<p class="calcfin">Nota final: <b>'+f(c.fin)+'</b></p>';
      return;
    }
    if(!isFinite(obj)||obj<0||obj>20){ out.innerHTML='<p>Escribe una nota objetivo entre 0 y 20.</p>'; return; }
    // Misma nota x en todo lo que falta; la nota final crece con x, así que basta bisección.
    var con=function(x){ var w={}; campos.forEach(function(k){w[k]=k in r.v? r.v[k] : x}); return calc(w).fin; };
    var lista=r.falta.map(function(k){return nombre[k]}).join(', ');
    if(con(0)>=obj){ out.innerHTML='<p>Aunque saques 0 en lo que falta ('+lista+'), llegas a '+f(obj)+'. Con 0 tendrías '+f(con(0))+'.</p>'; return; }
    if(con(20)<obj){ out.innerHTML='<p>Ni con 20 en lo que falta ('+lista+') se llega a '+f(obj)+'. El máximo posible es '+f(con(20))+'.</p>'; return; }
    var lo=0,hi=20; for(var i=0;i<40;i++){ var m=(lo+hi)/2; if(con(m)>=obj) hi=m; else lo=m; }
    out.innerHTML='<p>Para llegar a <b>'+f(obj)+'</b> necesitas al menos <b>'+f(Math.ceil(+(hi*100).toFixed(4))/100)+'</b> en cada evaluación que falta: '+lista+'.</p>'+
      '<p class="calcnota">Con 0 en lo que falta tendrías '+f(con(0))+'; con 20, '+f(con(20))+'.</p>';
  }
  form.addEventListener('input',render);
  form.addEventListener('submit',function(e){e.preventDefault()});
  document.getElementById('calcreset').addEventListener('click',function(){ campos.forEach(function(k){form.elements[k].value=''}); form.elements.obj.value='11'; render(); });
  render();
})();
