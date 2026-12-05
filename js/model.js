/* Modelo E(x,y,z) del estudio. Uso: Huella.coef(params) */
window.Huella=(function(){
var N=640,ALU=600,DAYS=200,FEE=0.444;
function coef(p){
 p=Object.assign({kwh:40000,d:4,auto:30,rs:0.25,fer:0.915},p||{});
 var modes=[[p.auto/100,1.5,12,2.269,0.17],[0.35,12,5,2.684,0.5],[0.05,30,3.5,2.684,1]],Et=0,extra=0;
 modes.forEach(function(m){var vkm=N*m[0]*2*p.d*DAYS/m[1];Et+=vkm/m[2]*m[3]/1000;extra+=vkm*m[4]/1000});
 var Ee=p.kwh/1000*FEE;
 return{Ee:Ee,Et:Et,Er:N*p.rs*DAYS/1000*p.fer,k:extra/(p.kwh/1000)};
}
function parts(C,x,y,z,m){return[m==='c'?C.Ee*x*(1+C.k*(1-y)):C.Ee*x,C.Et*y,C.Er*z]}
function val(C,x,y,z,m){var p=parts(C,x,y,z,m);return p[0]+p[1]+p[2]}
function grad(C,x,y,m){return m==='c'?[C.Ee*(1+C.k*(1-y)),C.Et-C.Ee*C.k*x,C.Er]:[C.Ee,C.Et,C.Er]}
return{coef:coef,parts:parts,val:val,grad:grad,ALU:ALU};
})();
