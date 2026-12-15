// Заставка: тёмный экран с вопросом → мышка собирается → сайт «включается».
(()=>{
const el=document.getElementById('intro');if(!el)return;
const html=document.documentElement,cv=el.querySelector('.i-cv'),ctx=cv.getContext('2d');
const lenis=()=>window.__lenis;
const lock=()=>{lenis()&&lenis().stop()};const unlock=()=>{lenis()&&lenis().start()};
setTimeout(lock,0);

// кадры сборки (каждый 3-й) и фото R1, грузим заранее, пока человек выбирает
const N=120,step=3,ids=[];for(let i=0;i<N;i+=step)ids.push(i);if(ids[ids.length-1]!==N-1)ids.push(N-1);
const fr=ids.map(i=>{const im=new Image();im.src=`img/mouse2/f${String(i).padStart(3,'0')}.webp`;im.decode&&im.decode().catch(()=>{});return im});
const r1=new Image();r1.src='img/mouse/r1.webp';
let W=0,H=0,dpr=1;const lite=matchMedia('(max-width:700px),(pointer:coarse)').matches;
function size(){dpr=Math.min(devicePixelRatio||1,lite?1.25:1.5);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr}
size();addEventListener('resize',size);
const sm=t=>t*t*(3-2*t),cl=v=>Math.min(1,Math.max(0,v));
function draw(k,x){ // k: 0..1 сборка, x: 0..1 переход к R1
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 if(lite){const g=ctx.createRadialGradient(W/2,H*.52,0,W/2,H*.52,Math.min(W,H)*.45);g.addColorStop(0,'rgba(19,163,148,.45)');g.addColorStop(1,'rgba(19,163,148,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 const fh=Math.min(H*.78,W*1.35),fw=fh*460/703,fx=(W-fw)/2,fy=(H-fh)/2;
 const f=fr[Math.round(k*(fr.length-1))];
 if(f&&f.complete&&x<1){ctx.globalAlpha=1-x;ctx.drawImage(f,fx,fy,fw,fh)}
 if(r1.complete&&x>0){const rw=Math.min(W*.86,fw*1.35),rh=rw*r1.height/r1.width,z=.95+.05*x;ctx.globalAlpha=x;ctx.drawImage(r1,(W-rw*z)/2,fy+fh*.48-rh*z/2,rw*z,rh*z)}
 ctx.globalAlpha=1;
}
function done(go){
 try{sessionStorage.setItem('ts_intro','1')}catch(e){}
 html.classList.remove('intro-on');html.classList.add('intro-reveal');unlock();
 setTimeout(()=>{el.remove();html.classList.remove('intro-reveal')},1300);
 const to=id=>{const t=document.getElementById(id);if(!t)return;lenis()?lenis().scrollTo(t,{offset:id==='keyboards'?0:-110,duration:1.8}):t.scrollIntoView({behavior:'smooth'})};
 if(go==='kb')setTimeout(()=>to('keyboards'),700);
 if(go==='pad'){const b=document.querySelector('[data-f="pad"]');b&&b.click();setTimeout(()=>to('catalog'),700)}
 if(go==='mouse'){const b=document.querySelector('[data-f="mouse"]');b&&b.click()}
}
el.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(!b||el.dataset.run)return;el.dataset.run=1;
 const go=b.dataset.go;
 if(go==='skip'){el.classList.add('out');done(go);return}
 el.classList.add('run');
 const T1=2300,T2=700,T3=650;let t0=null;
 const tick=now=>{if(t0===null)t0=now;const t=now-t0;
  const k=sm(cl(t/T1)),x=sm(cl((t-T1)/T2));draw(k,x);
  if(t>T1+T2*.6&&!el.classList.contains('light'))el.classList.add('light');
  if(t<T1+T2+T3)requestAnimationFrame(tick);else{el.classList.add('out');done(go)}};
 setTimeout(()=>requestAnimationFrame(tick),350);
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('intro')&&!el.dataset.run){el.dataset.run=1;el.classList.add('out');done('skip')}});
})();
