(function(){
var H=Huella,$=function(i){return document.getElementById(i)};
var cv=$('scene'),ctx=cv.getContext('2d'),W=900,HT=470,GY=360;
var S={m:'c'},C=H.coef(),E0=1,E=1,parts=[],veh=[],walk=[],run=null,cloudR=40,cloudT=40,smog=0,tt=0;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var BLUE='#5b7a99',GREY='#4b4b4b',GREEN='#74c43a';
function rd(){return{x:+$('x').value,y:+$('y').value,z:+$('z').value}}
function pms(){return{kwh:+$('kwh').value||1,d:+$('d').value||1,auto:+$('auto').value||0,rs:+$('rs').value||0,fer:+$('fer').value||0}}
/* vehículos: 8 autos, 6 combis, 2 autobuses; se muestran según y */
var T=[{n:4,mx:8,w:1,c:'#d9534f',len:34},{n:3,mx:6,w:1.6,c:'#f0ad4e',len:50},{n:1,mx:2,w:2.4,c:'#ffd23f',len:78}];
T.forEach(function(t,ti){for(var i=0;i<t.mx;i++)veh.push({t:ti,i:i,x:Math.random()*W,sp:0.8+Math.random()*0.8+(2-ti)*0.15})});
for(var i=0;i<28;i++)walk.push({x:Math.random()*W,i:i,ph:Math.random()*6});
function spawn(x,y,vx,vy,col,r,life){if(parts.length<650)parts.push({x:x,y:y,vx:vx,vy:vy,c:col,r:r,l:life,L:life})}
function update(){
 C=H.coef(pms());var v=rd(),m=S.m;
 E0=H.val(C,1,1,1,m);E=H.val(C,v.x,v.y,v.z,m);
 var pc=function(a){return(a>=1?'+':'−')+Math.abs(Math.round((a-1)*100))+' %'};
 $('xv').textContent=v.x.toFixed(2)+' ('+pc(v.x)+')';$('yv').textContent=v.y.toFixed(2)+' ('+pc(v.y)+')';$('zv').textContent=v.z.toFixed(2)+' ('+pc(v.z)+')';
 $('E').textContent=E.toFixed(1);
 var r=(1-E/E0)*100;
 $('delta').textContent=(r>=0?'Reducción de ':'Aumento de ')+Math.abs(r).toFixed(1)+' % · '+(E*1000/H.ALU).toFixed(0)+' kg por alumno';
 var p=H.parts(C,v.x,v.y,v.z,m),tot=p[0]+p[1]+p[2],nm=['Electricidad','Transporte','Residuos'],cl=[BLUE,'#e8a900','#2a9d6f'];
 $('stack').innerHTML=p.map(function(a,i){return'<div style="width:'+a/tot*100+'%;background:'+cl[i]+'"></div>'}).join('');
 $('legend').innerHTML=p.map(function(a,i){return'<span><i style="background:'+cl[i]+'"></i>'+nm[i]+': '+a.toFixed(1)+' t ('+Math.round(a/tot*100)+' %)</span>'}).join('');
 var inF=v.x>=.4&&v.x<=1&&v.y>=.75&&v.y<=1&&v.z>=.6&&v.z<=1;
 var t=E<=.65*E0?'Superas la meta de −35 %. ':E<=.7*E0?'Alcanzas la meta de −30 %. ':'Aún no llegas a la meta de −30 % ('+(.7*E0).toFixed(1)+' t). ';
 t+=inF?'Escenario dentro de la región factible.':'Escenario fuera de la región factible del estudio.';
 $('msg').textContent=t;$('msg').className='msg'+(E>.7*E0||!inF?' warn':'');
 var g=H.grad(C,v.x,v.y,m),mg=Math.hypot(g[0],g[1],g[2]);
 $('grad').innerHTML=g.map(function(a,i){return'<tr><td>'+nm[i]+'</td><td>'+a.toFixed(1)+'</td><td>'+(-a/mg).toFixed(2)+'</td></tr>'}).join('');
 var b=g.indexOf(Math.max.apply(null,g));
 $('dd').innerHTML='Acción individual que más reduce: <b>'+nm[b].toLowerCase()+'</b> (−'+g[b].toFixed(1)+' por unidad). Máximo descenso: <b>−'+mg.toFixed(1)+'</b> tCO₂e/año por unidad.';
 smog=Math.max(0,Math.min(.5,(E/E0-.65)*.8));
 drawMap(v,g);if(still)frame(0);
}
/* ---------- escena animada ---------- */
function spawnAll(v,boost){
 var p=H.parts(C,v.x,v.y,v.z,S.m),k=boost;
 if(Math.random()<.9*p[0]/C.Ee*k*.5)spawn(758+Math.random()*8,150,.15+Math.random()*.2,-.7-Math.random()*.4,BLUE,7,150);
 if(Math.random()<.35*v.z*k)spawn(815+Math.random()*60,GY-30-45*v.z,(Math.random()-.5)*.3,-.5-Math.random()*.3,GREEN,5,110);
 veh.forEach(function(a){
  var t=T[a.t];if(a.i>=t.n*v.y)return;
  var sh=Math.min(1,t.n*v.y-a.i);
  if(Math.random()<.16*t.w*sh*k*(a.t===0?C.Et/56.1*1.2:1))spawn(a.x-4,GY+26,-.5-Math.random()*.4,-.5-Math.random()*.3,GREY,4,70);
 });
}
function frame(dt){
 tt+=dt;var v=rd(),sp=still?0:1;
 var boost=run?2.2:1;
 if(run){run.day+=200/(9*60);if(run.day>=200){run.day=200;$('yr').textContent='Año completo: '+E.toFixed(1)+' t emitidas. Con las condiciones actuales habrías emitido '+E0.toFixed(1)+' t ('+(E0-E>=0?'−':'+')+Math.abs(E0-E).toFixed(1)+' t).';run=null;$('run').disabled=false}else{$('yr').textContent='Día '+Math.floor(run.day)+' de 200 · '+(E*run.day/200).toFixed(1)+' t acumuladas'}}
 if(sp)spawnAll(v,boost);
 // cielo
 var g=ctx.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#6ec1ec');g.addColorStop(1,'#e8f7fd');ctx.fillStyle=g;ctx.fillRect(0,0,W,HT);
 ctx.fillStyle='#ffd25a';ctx.beginPath();ctx.arc(110,70,34,0,7);ctx.fill();
 // colinas
 ctx.fillStyle='#a9d6b0';ctx.beginPath();ctx.moveTo(0,GY);ctx.quadraticCurveTo(200,250,420,GY);ctx.quadraticCurveTo(620,280,W,GY);ctx.fill();
 // suelo y calle
 ctx.fillStyle='#8bb98f';ctx.fillRect(0,GY-8,W,14);ctx.fillStyle='#2f4b4f';ctx.fillRect(0,GY+6,W,64);
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.setLineDash([24,20]);ctx.lineDashOffset=-tt*sp*1.5;ctx.beginPath();ctx.moveTo(0,GY+40);ctx.lineTo(W,GY+40);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#1d3438';ctx.fillRect(0,GY+70,W,HT-GY-70);
 // escuela
 var sx=230,sw=280,sy=GY-8-120;
 ctx.fillStyle='#f2c28b';ctx.fillRect(sx,sy,sw,120);ctx.fillStyle='#c4452d';ctx.beginPath();ctx.moveTo(sx-16,sy+2);ctx.lineTo(sx+sw/2,sy-62);ctx.lineTo(sx+sw+16,sy+2);ctx.fill();
 var lit=Math.min(1,.35+v.x*.65);
 [18,66,190,238].forEach(function(o){ctx.fillStyle='rgba(255,246,170,'+(.5+lit*.5)+')';ctx.fillRect(sx+o,sy+30,36,30)});
 ctx.fillStyle='#0d2b2f';ctx.fillRect(sx+sw/2-18,sy+60,36,60);
 // paneles solares: más cuando baja x
 var np=Math.max(0,Math.min(9,Math.round((1-v.x)/.6*9)));
 for(var i=0;i<np;i++){var px=sx+8+i*30,py=sy-46+Math.abs(i-4.5)*0;ctx.save();ctx.translate(px+14,sy-18-Math.min(i,8-i)*7);ctx.fillStyle='#1c5fa0';ctx.fillRect(-14,-8,28,14);ctx.strokeStyle='#9bd0ff';ctx.lineWidth=1;ctx.strokeRect(-14,-8,28,14);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(0,6);ctx.stroke();ctx.restore()}
 // planta eléctrica + línea
 ctx.strokeStyle='#33474a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(520,sy+20);ctx.quadraticCurveTo(620,sy+60,712,GY-80);ctx.stroke();
 ctx.fillStyle='#6d7c80';ctx.fillRect(700,GY-90,90,82);ctx.fillStyle='#4f5c60';ctx.fillRect(752,150,24,GY-158);ctx.fillRect(748,146,32,8);
 // basura / relleno
 var mh=14+52*Math.min(v.z,1.5);ctx.fillStyle='#6b5a43';ctx.beginPath();ctx.moveTo(800,GY-6);ctx.quadraticCurveTo(850,GY-6-mh*1.6,W-4,GY-6);ctx.fill();
 ctx.fillStyle='#98a39a';for(var i=0;i<Math.round(v.z*6);i++)ctx.fillRect(822+i*9,GY-12-mh*.45-(i%3)*5,6,5);
 // peatones
 var nw=Math.round(3+Math.max(0,1-v.y)*40);
 walk.forEach(function(w){if(w.i>=nw)return;w.x+=.55*sp;if(w.x>W+10)w.x=-10;var b=Math.sin(tt*.2+w.ph)*2;ctx.fillStyle='#1f9d6a';ctx.fillRect(w.x,GY-30+b,6,14);ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(w.x+3,GY-34+b,4,0,7);ctx.fill()});
 // vehículos
 veh.forEach(function(a){var t=T[a.t];if(a.i>=t.n*v.y)return;a.x+=a.sp*sp*(run?2:1);if(a.x>W+90)a.x=-90;
  var y0=GY+(a.t===2?-4:a.t===1?12:20),h=a.t===2?30:a.t===1?24:18;
  ctx.fillStyle=t.c;ctx.fillRect(a.x,y0+6,t.len,h);ctx.fillStyle='#bfe9ff';ctx.fillRect(a.x+t.len-14,y0+10,10,8);
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(a.x+9,y0+h+7,5,0,7);ctx.arc(a.x+t.len-9,y0+h+7,5,0,7);ctx.fill()});
 // partículas
 for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx*sp;p.y+=p.vy*sp;p.r+=.05*sp;p.l-=sp;if(p.l<=0){parts.splice(i,1);continue}
  ctx.globalAlpha=Math.max(0,p.l/p.L)*.6;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
 ctx.globalAlpha=1;
 // smog
 ctx.fillStyle='rgba(176,138,60,'+smog+')';ctx.fillRect(0,0,W,HT);
 // etiquetas
 ctx.font='700 13px sans-serif';ctx.fillStyle='#0d2b2f';ctx.fillText('Escuela',sx+sw/2-22,sy-72);ctx.fillText('Red eléctrica',700,GY-98);ctx.fillText('Relleno',826,GY-mh*1.1-24);
 ctx.fillStyle='#e8f4f1';ctx.font='700 12px sans-serif';ctx.fillText('Calle: transporte motorizado y peatones',12,HT-14);
 // nube de CO2 (crece con la emisión)
 var frac=run?run.day/200:1;cloudT=5.2*Math.sqrt(Math.max(.01,E*frac));cloudR+=(cloudT-cloudR)*.08;
 var cx=450,cy=96,r0=5.2*Math.sqrt(E0*frac);
 ctx.setLineDash([6,5]);ctx.strokeStyle='#0d2b2f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r0,0,7);ctx.stroke();ctx.setLineDash([]);
 var cg=ctx.createRadialGradient(cx,cy,2,cx,cy,cloudR);cg.addColorStop(0,'rgba(90,100,105,.95)');cg.addColorStop(1,'rgba(90,100,105,.55)');ctx.fillStyle=cg;
 var wob=sp?Math.sin(tt*.05)*2:0;ctx.beginPath();ctx.arc(cx,cy,cloudR+wob,0,7);ctx.arc(cx-cloudR*.7,cy+cloudR*.2,cloudR*.6,0,7);ctx.arc(cx+cloudR*.7,cy+cloudR*.2,cloudR*.6,0,7);ctx.fill();
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='800 22px sans-serif';ctx.fillText((E*frac).toFixed(1)+' t',cx,cy+6);ctx.font='600 11px sans-serif';ctx.fillText('CO₂e',cx,cy+22);
 ctx.fillStyle='#0d2b2f';ctx.fillText('línea punteada: situación actual',cx,cy+r0+18);ctx.textAlign='left';
}
function loop(){frame(1);requestAnimationFrame(loop)}
/* ---------- mapa de curvas de nivel ---------- */
var mv=$('cv'),mx=mv.getContext('2d'),MW=mv.width,MH=mv.height,X0=.2,X1=2.8,Y0=.5,Y1=2;
var PX=function(x){return(x-X0)/(X1-X0)*MW},PY=function(y){return MH-(y-Y0)/(Y1-Y0)*MH};
function hsl(h,s,l){var a=s*Math.min(l,1-l),f=function(n){var k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]}
function drawMap(v,g){
 var img=mx.createImageData(MW,MH),a=new Float32Array(MW*MH),lo=1e9,hi=-1e9,m=S.m;
 for(var j=0;j<MH;j++)for(var i=0;i<MW;i++){var e=H.val(C,X0+i/MW*(X1-X0),Y1-j/MH*(Y1-Y0),v.z,m);a[j*MW+i]=e;if(e<lo)lo=e;if(e>hi)hi=e}
 for(var j=0;j<MH;j++)for(var i=0;i<MW;i++){var k=j*MW+i,e=a[k],b=Math.floor(e/10),ed=(i<MW-1&&Math.floor(a[k+1]/10)!==b)||(j<MH-1&&Math.floor(a[k+MW]/10)!==b);
  var c=hsl(140-(e-lo)/(hi-lo||1)*135,.55,ed?.25:.78);img.data.set([c[0],c[1],c[2],255],k*4)}
 mx.putImageData(img,0,0);
 mx.strokeStyle='#e8a900';mx.lineWidth=3;mx.strokeRect(PX(.4),PY(1),PX(1)-PX(.4),PY(.75)-PY(1));
 if(m==='c'){var sx=PX(C.Et/(C.Ee*C.k)),sy=PY(1+1/C.k);mx.strokeStyle='#0d2b2f';mx.lineWidth=2;mx.setLineDash([6,4]);mx.beginPath();mx.moveTo(sx,0);mx.lineTo(sx,MH);mx.moveTo(0,sy);mx.lineTo(MW,sy);mx.stroke();mx.setLineDash([]);mx.beginPath();mx.moveTo(sx-9,sy-9);mx.lineTo(sx+9,sy+9);mx.moveTo(sx+9,sy-9);mx.lineTo(sx-9,sy+9);mx.lineWidth=3;mx.stroke()}
 var cx=PX(v.x),cy=PY(v.y),n=Math.hypot(g[0],g[1])||1,ax=cx-g[0]/n*60,ay=cy+g[1]/n*60,an=Math.atan2(ay-cy,ax-cx);
 mx.strokeStyle='#fff';mx.fillStyle='#fff';mx.lineWidth=3;mx.beginPath();mx.moveTo(cx,cy);mx.lineTo(ax,ay);mx.stroke();
 mx.beginPath();mx.moveTo(ax,ay);mx.lineTo(ax-12*Math.cos(an-.4),ay-12*Math.sin(an-.4));mx.lineTo(ax-12*Math.cos(an+.4),ay-12*Math.sin(an+.4));mx.fill();
 mx.beginPath();mx.arc(cx,cy,7,0,7);mx.fill();mx.strokeStyle='#0d2b2f';mx.lineWidth=2;mx.stroke();
 mx.font='600 15px sans-serif';mx.fillStyle='#0d2b2f';mx.fillRect(6,MH-24,150,20);mx.fillRect(6,6,110,20);mx.fillStyle='#fff';mx.fillText('x → electricidad',10,MH-9);mx.fillText('y ↑ flota',10,21);
}
function pick(e){var r=mv.getBoundingClientRect();$('x').value=Math.min(2.8,Math.max(.2,X0+(e.clientX-r.left)/r.width*(X1-X0))).toFixed(2);$('y').value=Math.min(2,Math.max(.5,Y1-(e.clientY-r.top)/r.height*(Y1-Y0))).toFixed(2);update()}
var dn=false;mv.addEventListener('pointerdown',function(e){dn=true;mv.setPointerCapture(e.pointerId);pick(e)});mv.addEventListener('pointermove',function(e){if(dn)pick(e)});mv.addEventListener('pointerup',function(){dn=false});
/* ---------- controles ---------- */
['x','y','z','kwh','d','auto','rs','fer'].forEach(function(i){$(i).addEventListener('input',update)});
document.querySelectorAll('input[name=m]').forEach(function(r){r.addEventListener('change',function(){S.m=r.value;update()})});
var set=function(o){for(var k in o)$(k).value=o[k];update()};
var P=[['Situación actual',{x:1,y:1,z:1}],['Menos flota',{x:1,y:.75,z:1}],['Paneles y LED',{x:.4,y:1,z:1}],['Menos basura',{x:1,y:1,z:.6}],['Meta −30 %',{x:.4,y:.82,z:.6}],['Todo al límite',{x:.4,y:.75,z:.6}],['Punto silla',{x:2.45,y:1.78,z:1}]];
$('presets').innerHTML=P.map(function(p,i){return'<button type="button" data-i="'+i+'">'+p[0]+'</button>'}).join('');
$('presets').addEventListener('click',function(e){var i=e.target.dataset.i;if(i!==undefined)set(P[i][1])});
$('s1').onclick=function(){set({auto:15})};$('s2').onclick=function(){set({kwh:80000})};$('s3').onclick=function(){set({d:2})};$('s0').onclick=function(){set({kwh:40000,d:4,auto:30,rs:.25,fer:.915})};
$('run').onclick=function(){run={day:0};this.disabled=true;if(still){run=null;this.disabled=false;$('yr').textContent='Año completo: '+E.toFixed(1)+' t emitidas.'}};
update();loop();
})();
