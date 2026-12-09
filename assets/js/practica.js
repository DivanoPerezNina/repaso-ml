// Ejercicios aleatorios para resolver a mano, con solución paso a paso.
// Cada generador devuelve {q: enunciado, s: solución} en HTML.
(function(){
  var R=function(a,b){return a+Math.floor(Math.random()*(b-a+1))};           // entero en [a,b]
  var pick=function(a){return a[R(0,a.length-1)]};
  var shuffle=function(a){for(var i=a.length-1;i>0;i--){var j=R(0,i),t=a[i];a[i]=a[j];a[j]=t}return a};
  function f(x,d){ if(d===undefined)d=3; var r=+x.toFixed(d); return String(Object.is(r,-0)?0:r).replace('-','−'); }
  function tabla(head,rows){
    return '<table><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
  }
  function mat(M,d){ return '<table class="mat"><tbody>'+M.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+(typeof c==='number'?f(c,d):c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>'; }
  var sub=function(n,i){return '<i>'+n+'</i><sub>'+i+'</sub>'};
  var pt=function(p){return '('+f(p[0])+', '+f(p[1])+')'};
  var euc=function(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])};
  var sig=function(z){return 1/(1+Math.exp(-z))};
  function puntos(n,max){ var s={},out=[]; while(out.length<n){var p=[R(0,max),R(0,max)],k=p+''; if(!s[k]){s[k]=1;out.push(p)}} return out; }

  var G={};

  G.kmeans=function(){
    var k=pick([2,3]), X=puntos(8,10), ini=shuffle([0,1,2,3,4,5,6,7]).slice(0,k).sort();
    var mu=ini.map(function(i){return X[i].slice()}), asg=null, s='', it=0;
    while(it<8){
      it++;
      var rows=[], nuevo=X.map(function(p,i){
        var d=mu.map(function(m){return euc(p,m)}), best=0;
        d.forEach(function(v,j){ if(v<d[best]-1e-9) best=j; });
        rows.push([sub('A',i+1)+' '+pt(p)].concat(d.map(function(v){return f(v)}),[best+1]));
        return best;
      });
      s+='<p><b>Iteración '+it+'.</b> Centroides: '+mu.map(function(m,j){return sub('μ',j+1)+' = '+pt(m)}).join(', ')+'.</p>'+
        tabla(['Punto'].concat(mu.map(function(_,j){return 'd(·, '+sub('μ',j+1)+')'}),['Cluster']),rows);
      var igual=asg && nuevo.every(function(c,i){return c===asg[i]});
      asg=nuevo;
      if(igual){ s+='<p>Las asignaciones no cambiaron: el algoritmo convergió.</p>'; break; }
      mu=mu.map(function(m,j){
        var P=X.filter(function(_,i){return asg[i]===j}); if(!P.length) return m;
        return [P.reduce(function(a,p){return a+p[0]},0)/P.length, P.reduce(function(a,p){return a+p[1]},0)/P.length];
      });
      s+='<p>Nuevos centroides: '+mu.map(function(m,j){return sub('μ',j+1)+' = '+pt(m)}).join(', ')+'.</p>';
    }
    var J=X.reduce(function(a,p,i){var d=euc(p,mu[asg[i]]);return a+d*d},0);
    s+='<p><b>Resultado.</b> '+mu.map(function(_,j){return 'C'+(j+1)+' = {'+X.map(function(_,i){return i}).filter(function(i){return asg[i]===j}).map(function(i){return sub('A',i+1)}).join(', ')+'}'}).join('; ')+
      '. Costo <i>J</i> = Σ‖<i>x</i> − <i>μ</i>‖² = '+f(J)+'.</p>';
    return {
      q:'<p>Aplique k-means con <i>k</i> = '+k+' y distancia euclidiana a los puntos '+X.map(function(p,i){return sub('A',i+1)+pt(p)}).join(', ')+
        '. Centroides iniciales: '+ini.map(function(i,j){return sub('μ',j+1)+' = '+sub('A',i+1)}).join(', ')+
        '. Itere hasta que las asignaciones no cambien y calcule el costo final <i>J</i>. En caso de empate, asigne al cluster de menor índice.</p>',
      s:s
    };
  };

  G.jerarquico=function(){
    var n=5, link=pick(['individual (single)','completo (complete)','promedio (average)']);
    var vals=shuffle(Array.from({length:20},function(_,i){return i+1})).slice(0,10), D=[], c=0;
    for(var i=0;i<n;i++){D[i]=[];} for(i=0;i<n;i++){D[i][i]=0; for(var j=i+1;j<n;j++){D[i][j]=D[j][i]=vals[c++];}}
    var dist=function(A,B){ var v=[]; A.forEach(function(a){B.forEach(function(b){v.push(D[a][b])})});
      return link[1]==='n'? Math.min.apply(null,v) : link[1]==='o'? Math.max.apply(null,v) : v.reduce(function(x,y){return x+y},0)/v.length; };
    var nom=function(A){return A.length===1? sub('P',A[0]+1) : '{'+A.map(function(a){return sub('P',a+1)}).join(', ')+'}'};
    var Cs=[[0],[1],[2],[3],[4]], s='', paso=0;
    while(Cs.length>1){
      paso++;
      var M=[[''].concat(Cs.map(nom))], bi=0, bj=1, bd=Infinity;
      Cs.forEach(function(A,i){ var fila=[nom(A)]; Cs.forEach(function(B,j){ var d=i===j?0:dist(A,B); fila.push(f(d,2)); if(i<j && d<bd-1e-9){bd=d;bi=i;bj=j;} }); M.push(fila); });
      s+='<p><b>Paso '+paso+'.</b> Matriz actual:</p>'+mat(M)+'<p>Mínimo: '+f(bd,2)+'. Se fusionan '+nom(Cs[bi])+' y '+nom(Cs[bj])+' a altura '+f(bd,2)+'.</p>';
      var U=Cs[bi].concat(Cs[bj]).sort(); Cs=Cs.filter(function(_,i){return i!==bi&&i!==bj}); Cs.push(U);
      Cs.sort(function(a,b){return a[0]-b[0]});
    }
    var M0=[[''].concat([0,1,2,3,4].map(function(i){return sub('P',i+1)}))].concat(D.map(function(r,i){return [sub('P',i+1)].concat(r)}));
    return {
      q:'<p>Con la matriz de distancias de abajo, aplique clustering jerárquico aglomerativo con enlace <b>'+link+'</b>. Indique el orden de las fusiones, la altura de cada una y dibuje el dendrograma.</p>'+mat(M0),
      s:s+'<p>Con esas alturas se dibuja el dendrograma de abajo hacia arriba.</p>'
    };
  };

  G.dbscan=function(){
    var eps=pick([1.5,2]), minPts=pick([3,4]), X=[], s={};
    function add(p){ if(p[0]<0||p[1]<0||p[0]>9||p[1]>9) return; var k=p+''; if(!s[k]){s[k]=1;X.push(p)} }
    for(var g=0;g<2;g++){ var c=[R(1,8),R(1,8)], m=R(3,4); for(var t=0;t<12 && m>0;t++){ var L=X.length; add([c[0]+R(-1,1),c[1]+R(-1,1)]); if(X.length>L) m--; } }
    while(X.length<9) add([R(0,9),R(0,9)]);
    X=shuffle(X);
    var N=X.map(function(p){return X.map(function(q,j){return euc(p,q)<=eps+1e-9?j:-1}).filter(function(j){return j>=0})});
    var core=N.map(function(v){return v.length>=minPts}), lab=X.map(function(){return 0}), C=0;
    X.forEach(function(_,i){
      if(lab[i]||!core[i]) return; C++; var cola=[i]; lab[i]=C;
      while(cola.length){ var p=cola.shift(); if(!core[p]) continue; N[p].forEach(function(q){ if(!lab[q]){ lab[q]=C; cola.push(q); } }); }
    });
    var tipo=X.map(function(_,i){return core[i]?'núcleo':lab[i]?'borde':'ruido'});
    var rows=X.map(function(p,i){return [sub('A',i+1)+' '+pt(p), N[i].map(function(j){return sub('A',j+1)}).join(', '), N[i].length, tipo[i], lab[i]?'C'+lab[i]:'ruido']});
    return {
      q:'<p>Aplique DBSCAN con <i>ε</i> = '+eps+', MinPts = '+minPts+' y distancia euclidiana a '+X.map(function(p,i){return sub('A',i+1)+pt(p)}).join(', ')+
        '. La <i>ε</i>-vecindad incluye al propio punto. Clasifique cada punto como núcleo, borde o ruido e indique los clusters. Recorra los puntos en orden de índice.</p>',
      s:tabla(['Punto','<i>N<sub>ε</sub></i>','|<i>N<sub>ε</sub></i>|','Tipo','Cluster'],rows)+
        '<p>Se obtienen '+C+' cluster'+(C===1?'':'s')+'. Un punto es núcleo si |<i>N<sub>ε</sub></i>| ≥ '+minPts+'. Los clusters crecen desde cada núcleo no visitado, en orden de índice; un borde queda en el primer cluster que lo alcanza.</p>'
    };
  };

  G.reglin=function(){
    var m=4, xs=shuffle([1,2,3,4,5,6,7,8]).slice(0,m).sort(function(a,b){return a-b}), a=R(-3,5), b=R(1,4);
    var ys=xs.map(function(x){return a+b*x+R(-2,2)}), xm=xs.reduce(function(p,c){return p+c})/m, ym=ys.reduce(function(p,c){return p+c})/m;
    var Sxy=0,Sxx=0; xs.forEach(function(x,i){Sxy+=(x-xm)*(ys[i]-ym);Sxx+=(x-xm)*(x-xm)});
    var t1=Sxy/Sxx, t0=ym-t1*xm, J=xs.reduce(function(p,x,i){var e=t0+t1*x-ys[i];return p+e*e},0)/(2*m), xn=R(9,12), al=0.01;
    var g0=xs.reduce(function(p,x,i){return p-ys[i]},0)/m, g1=xs.reduce(function(p,x,i){return p-ys[i]*x},0)/m;
    return {
      q:'<p>Datos: '+xs.map(function(x,i){return '('+x+', '+ys[i]+')'}).join(', ')+'. Modelo <i>h<sub>θ</sub></i>(<i>x</i>) = '+sub('θ',0)+' + '+sub('θ',1)+'<i>x</i>.</p>'+
        '<ol type="a"><li>Halle '+sub('θ',0)+' y '+sub('θ',1)+' por mínimos cuadrados.</li><li>Calcule <i>J</i>(<i>θ</i>) = (1/2<i>m</i>) Σ (<i>h<sub>θ</sub></i>(<i>x</i>) − <i>y</i>)² en el óptimo.</li><li>Prediga <i>y</i> para <i>x</i> = '+xn+'.</li><li>Desde <i>θ</i> = (0, 0), haga un paso de descenso por gradiente con <i>α</i> = '+al+'.</li></ol>',
      s:'<p>a) <span class="nowrap"><i>x̄</i> = '+f(xm)+'</span>, <span class="nowrap"><i>ȳ</i> = '+f(ym)+'</span>, Σ(<i>x</i> − <i>x̄</i>)(<i>y</i> − <i>ȳ</i>) = '+f(Sxy)+', Σ(<i>x</i> − <i>x̄</i>)² = '+f(Sxx)+'. '+
        sub('θ',1)+' = '+f(Sxy)+' / '+f(Sxx)+' = '+f(t1,4)+'; '+sub('θ',0)+' = <i>ȳ</i> − '+sub('θ',1)+'<i>x̄</i> = '+f(t0,4)+'.</p>'+
        '<p>b) <i>J</i> = '+f(J,4)+'.</p><p>c) <i>h<sub>θ</sub></i>('+xn+') = '+f(t0+t1*xn,4)+'.</p>'+
        '<p>d) Con <i>θ</i> = (0, 0) todas las predicciones son 0. ∂<i>J</i>/∂'+sub('θ',0)+' = (1/<i>m</i>)Σ(<i>h</i> − <i>y</i>) = '+f(g0,4)+', ∂<i>J</i>/∂'+sub('θ',1)+' = (1/<i>m</i>)Σ(<i>h</i> − <i>y</i>)<i>x</i> = '+f(g1,4)+
        '. Nuevo <i>θ</i> = ('+f(-al*g0,4)+', '+f(-al*g1,4)+').</p>'
    };
  };

  G.logistica=function(){
    var th=[R(-20,20)/10,R(-15,15)/10,R(-15,15)/10], al=0.1;
    var X=[0,1,2].map(function(){return [1,R(-2,3),R(-2,3)]}), y=[0,1,R(0,1)];
    var z=X.map(function(x){return th[0]*x[0]+th[1]*x[1]+th[2]*x[2]}), h=z.map(sig);
    var J=-h.reduce(function(p,hi,i){return p+(y[i]?Math.log(hi):Math.log(1-hi))},0)/3;
    var g=[0,1,2].map(function(j){return h.reduce(function(p,hi,i){return p+(hi-y[i])*X[i][j]},0)/3});
    var rows=X.map(function(x,i){return ['('+x[1]+', '+x[2]+')',y[i],f(z[i],4),f(h[i],4),h[i]>=0.5?1:0]});
    return {
      q:'<p>Regresión logística con <i>θ</i> = ('+th.map(function(v){return f(v)}).join(', ')+') y <i>h<sub>θ</sub></i>(<b>x</b>) = <i>σ</i>('+sub('θ',0)+' + '+sub('θ',1)+sub('x',1)+' + '+sub('θ',2)+sub('x',2)+'). Muestras (<i>x</i><sub>1</sub>, <i>x</i><sub>2</sub>; <i>y</i>): '+
        X.map(function(x,i){return '('+x[1]+', '+x[2]+'; '+y[i]+')'}).join(', ')+'.</p>'+
        '<ol type="a"><li>Calcule <i>z</i>, <i>h<sub>θ</sub></i> y la clase predicha (umbral 0.5) para cada muestra.</li><li>Calcule el costo <i>J</i>(<i>θ</i>) de entropía cruzada.</li><li>Haga un paso de descenso por gradiente con <i>α</i> = '+al+'.</li><li>Escriba la frontera de decisión.</li></ol>',
      s:'<p>a)</p>'+tabla(['<b>x</b>','<i>y</i>','<i>z</i>','<i>h<sub>θ</sub></i>','<i>ŷ</i>'],rows)+
        '<p>b) <i>J</i> = −(1/3)Σ[<i>y</i> log <i>h</i> + (1 − <i>y</i>) log(1 − <i>h</i>)] = '+f(J,4)+'.</p>'+
        '<p>c) ∂<i>J</i>/∂<i>θ<sub>j</sub></i> = (1/<i>m</i>)Σ(<i>h</i> − <i>y</i>)<i>x<sub>j</sub></i> = ('+g.map(function(v){return f(v,4)}).join(', ')+'). Nuevo <i>θ</i> = ('+th.map(function(t,j){return f(t-al*g[j],4)}).join(', ')+').</p>'+
        '<p>d) <i>h<sub>θ</sub></i> = 0.5 cuando <i>z</i> = 0: '+f(th[0])+' + '+f(th[1])+sub('x',1)+' + '+f(th[2])+sub('x',2)+' = 0.</p>'
    };
  };

  G.red=function(){
    var w=function(){return R(-5,5)/10}, W1=[[w(),w(),w()],[w(),w(),w()]], W2=[w(),w(),w()], x=[R(0,2)/2,R(0,2)/2], y=R(0,1), eta=0.5;
    var z1=W1.map(function(r){return r[0]+r[1]*x[0]+r[2]*x[1]}), a1=z1.map(sig), z2=W2[0]+W2[1]*a1[0]+W2[2]*a1[1], yh=sig(z2), L=0.5*(yh-y)*(yh-y);
    var d2=(yh-y)*yh*(1-yh), gW2=[d2,d2*a1[0],d2*a1[1]], d1=[0,1].map(function(i){return W2[i+1]*d2*a1[i]*(1-a1[i])});
    var gW1=d1.map(function(d){return [d,d*x[0],d*x[1]]});
    var upd=function(W,G){return W.map(function(r,i){return Array.isArray(r)? r.map(function(v,j){return v-eta*G[i][j]}) : r-eta*G[i]})};
    return {
      q:'<p>Red 2-2-1 con activación sigmoide en todas las capas y pérdida ℒ = ½(<i>ŷ</i> − <i>y</i>)². Con el sesgo en la primera columna:</p>'+
        '<div class="mats"><span>W̄<sup>(1)</sup> =</span>'+mat(W1,1)+'<span>W̄<sup>(2)</sup> =</span>'+mat([W2],1)+'</div>'+
        '<p>Entrada <b>x</b> = ('+f(x[0])+', '+f(x[1])+'), salida deseada <i>y</i> = '+y+', <i>η</i> = '+eta+'. Haga una iteración completa: forward, backward y actualización de pesos.</p>',
      s:'<p><b>Forward.</b> <b>z</b><sup>(1)</sup> = W̄<sup>(1)</sup>(1, '+f(x[0])+', '+f(x[1])+')<sup>⊤</sup> = ('+z1.map(function(v){return f(v,4)}).join(', ')+'), '+
        '<b>a</b><sup>(1)</sup> = <i>σ</i>(<b>z</b><sup>(1)</sup>) = ('+a1.map(function(v){return f(v,4)}).join(', ')+').<br>'+
        '<i>z</i><sup>(2)</sup> = W̄<sup>(2)</sup>(1, '+a1.map(function(v){return f(v,4)}).join(', ')+')<sup>⊤</sup> = '+f(z2,4)+', <i>ŷ</i> = <i>σ</i>('+f(z2,4)+') = '+f(yh,4)+', ℒ = '+f(L,4)+'.</p>'+
        '<p><b>Backward.</b> <i>δ</i><sup>(2)</sup> = (<i>ŷ</i> − <i>y</i>)<i>ŷ</i>(1 − <i>ŷ</i>) = '+f(d2,4)+'; ∂ℒ/∂W̄<sup>(2)</sup> = <i>δ</i><sup>(2)</sup>(1, <b>a</b><sup>(1)</sup>) = ('+gW2.map(function(v){return f(v,4)}).join(', ')+').<br>'+
        '<b>δ</b><sup>(1)</sup> = (<b>W</b><sup>(2)</sup>)<sup>⊤</sup><i>δ</i><sup>(2)</sup> ⊙ <b>a</b><sup>(1)</sup>(1 − <b>a</b><sup>(1)</sup>) = ('+d1.map(function(v){return f(v,4)}).join(', ')+'); ∂ℒ/∂W̄<sup>(1)</sup> = <b>δ</b><sup>(1)</sup>(1, <b>x</b>):</p>'+mat(gW1,4)+
        '<p><b>Actualización</b> W̄ := W̄ − <i>η</i> ∂ℒ/∂W̄:</p><div class="mats"><span>W̄<sup>(1)</sup> =</span>'+mat(upd(W1,gW1),4)+'<span>W̄<sup>(2)</sup> =</span>'+mat([upd(W2,gW2)],4)+'</div>'
    };
  };

  G.cnn=function(){
    var I=[0,1,2,3,4].map(function(){return [0,1,2,3,4].map(function(){return R(0,2)})}), K=[0,1,2].map(function(){return [0,1,2].map(function(){return R(-1,1)})});
    var O=[0,1,2].map(function(i){return [0,1,2].map(function(j){var s=0;for(var u=0;u<3;u++)for(var v=0;v<3;v++)s+=I[i+u][j+v]*K[u][v];return s})});
    var P=[0,1,2,3].map(function(){return [0,1,2,3].map(function(){return R(0,9)})});
    var MP=[0,1].map(function(i){return [0,1].map(function(j){return Math.max(P[2*i][2*j],P[2*i][2*j+1],P[2*i+1][2*j],P[2*i+1][2*j+1])})});
    var N,F,S,Pd;
    do{ N=pick([28,32,64,96,128,224,227]); F=pick([3,5,7,11]); S=pick([1,2,4]); Pd=pick([0,1,2]); }while((N+2*Pd-F)%S);
    var Osz=(N+2*Pd-F)/S+1, Kf=pick([16,32,64]);
    return {
      q:'<ol type="a"><li>Calcule la convolución (stride 1, sin padding) de la imagen <i>I</i> con el filtro <i>K</i>, y luego aplique ReLU.</li></ol>'+
        '<div class="mats"><span><i>I</i> =</span>'+mat(I)+'<span><i>K</i> =</span>'+mat(K)+'</div>'+
        '<ol type="a" start="2"><li>Aplique max pooling 2×2 con stride 2 a la matriz de abajo.</li></ol>'+mat(P)+
        '<ol type="a" start="3"><li>Una entrada de '+N+'×'+N+'×3 pasa por '+Kf+' filtros de '+F+'×'+F+' con stride '+S+' y padding '+Pd+'. ¿Qué dimensión tiene la salida y cuántos parámetros tiene la capa?</li></ol>',
      s:'<p>a) <i>O</i>(<i>i</i>, <i>j</i>) = Σ<sub><i>u</i>,<i>v</i></sub> <i>I</i>(<i>i</i> + <i>u</i>, <i>j</i> + <i>v</i>) <i>K</i>(<i>u</i>, <i>v</i>). Salida 3×3 y, tras ReLU:</p>'+
        '<div class="mats"><span><i>O</i> =</span>'+mat(O)+'<span>ReLU(<i>O</i>) =</span>'+mat(O.map(function(r){return r.map(function(v){return Math.max(0,v)})}))+'</div>'+
        '<p>b) Máximo de cada bloque 2×2:</p>'+mat(MP)+
        '<p>c) <i>O</i> = ⌊('+N+' + 2·'+Pd+' − '+F+') / '+S+'⌋ + 1 = '+Osz+', así que la salida es '+Osz+'×'+Osz+'×'+Kf+'. Parámetros: ('+F+'·'+F+'·3 + 1)·'+Kf+' = '+((F*F*3+1)*Kf)+'.</p>'
    };
  };

  G.evaluacion=function(){
    var TP=R(20,90), FP=R(5,40), FN=R(5,40), TN=R(50,200), n=TP+FP+FN+TN;
    var acc=(TP+TN)/n, pre=TP/(TP+FP), rec=TP/(TP+FN), esp=TN/(TN+FP), f1=2*pre*rec/(pre+rec);
    var sc=shuffle([0.95,0.9,0.85,0.8,0.7,0.6,0.55,0.4,0.3,0.2]).slice(0,6).sort(function(a,b){return b-a}), cl=shuffle([1,1,1,0,0,0]);
    var fav=0, pares=[]; sc.forEach(function(s,i){ if(cl[i]===1){ var c=0; sc.forEach(function(t,j){ if(cl[j]===0 && s>t) c++; }); fav+=c; pares.push(f(s,2)+': '+c); } });
    return {
      q:'<ol type="a"><li>Con la matriz de confusión (filas: predicción, columnas: clase real, como en las diapositivas), calcule accuracy, precision, recall, especificidad y <i>F</i><sub>1</sub>.</li></ol>'+
        tabla(['','Real +','Real −'],[['Pred +',TP,FP],['Pred −',FN,TN]])+
        '<ol type="a" start="2"><li>Puntuaciones '+sc.map(function(v){return f(v,2)}).join(', ')+' con clases reales '+cl.join(', ')+'. Calcule el AUC contando pares.</li></ol>',
      s:'<p>a) TP = '+TP+', FP = '+FP+', FN = '+FN+', TN = '+TN+', <i>n</i> = '+n+'.<br>Accuracy = (TP + TN)/<i>n</i> = '+f(acc,4)+'; precision = TP/(TP + FP) = '+f(pre,4)+'; recall = TP/(TP + FN) = '+f(rec,4)+
        '; especificidad = TN/(TN + FP) = '+f(esp,4)+'; <i>F</i><sub>1</sub> = 2PR/(P + R) = '+f(f1,4)+'.</p>'+
        '<p>b) Para cada positivo, cuántos negativos tienen puntuación menor: '+pares.join('; ')+'. AUC = '+fav+'/9 = '+f(fav/9,4)+'.</p>'
    };
  };

  document.querySelectorAll('.box[data-ej]').forEach(function(box){
    var body=box.querySelector('.boxbody'), gen=G[box.dataset.ej];
    function nuevo(){
      var e=gen();
      body.innerHTML='<div class="ejq">'+e.q+'</div><div class="ejacc"><button type="button" class="ejbtn">Otro ejercicio</button></div>'+
        '<details class="resp"><summary>Ver solución</summary><div class="ejsol">'+e.s+'</div></details>';
      body.querySelector('.ejbtn').addEventListener('click',nuevo);
    }
    nuevo();
  });
})();
