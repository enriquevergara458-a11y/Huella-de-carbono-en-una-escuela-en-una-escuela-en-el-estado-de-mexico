(function(){
var r=document.documentElement,b=document.getElementById('theme');
try{var s=localStorage.getItem('tema');if(s)r.dataset.theme=s}catch(e){}
if(b)b.addEventListener('click',function(){
 var d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
 r.dataset.theme=d?'light':'dark';try{localStorage.setItem('tema',r.dataset.theme)}catch(e){}
});
var f=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('.nav nav a').forEach(function(a){if(a.getAttribute('href').split('/').pop()===f)a.setAttribute('aria-current','page')});
})();
