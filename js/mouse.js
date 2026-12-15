// Сборка мышки по прокрутке: реальные кадры сборки, в конце корпус меняется на нашу ATK VXE R1.
(()=>{
const sec=document.getElementById('hero');if(!sec)return;
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t);
const N=120,FW=460,FH=703,END=.88,X0=9;
// прокрутка → время видео: медленно в начале, сама сборка растянута на середину
const map=p=>{p=cl(p/END);const k=[[0,0],[.5,.42],[.85,.7],[1,1]];for(let j=1;j<k.length;j++)if(p<=k[j][0]){const a=k[j-1],b=k[j];return a[1]+(p-a[0])/(b[0]-a[0])*(b[1]-a[1])}return 1};
const cv=document.createElement('canvas'),ctx=cv.getContext('2d');stage.appendChild(cv);
const fr=new Array(N);let r1=null;
const small=innerWidth<700||(navigator.deviceMemory||8)<4;
// кадры держим уже раскодированными (ImageBitmap), чтобы телефон не распаковывал их во время прокрутки
const load=(src,cb,rw)=>{
 if(window.createImageBitmap&&window.fetch){fetch(src).then(r=>r.blob()).then(b=>createImageBitmap(b,rw?{resizeWidth:rw,resizeQuality:'high'}:undefined).catch(()=>createImageBitmap(b))).then(bm=>{cb(bm);dirty=true}).catch(()=>fallback(src,cb))}
 else fallback(src,cb)};
const fallback=(src,cb)=>{const im=new Image();im.decoding='async';im.src=src;(im.decode?im.decode():new Promise(r=>im.onload=r)).then(()=>{cb(im);dirty=true}).catch(()=>{})};
load('img/mouse/r1.webp',im=>r1=im);
const order=[];for(let s=16;s>=1;s=s>>1)for(let i=0;i<N;i+=s)if(!order.includes(i))order.push(i);
order.filter(i=>!small||i%2===0||i===N-1).forEach(i=>load(`img/mouse2/f${String(i).padStart(3,'0')}.webp`,im=>fr[i]=im,small?300:0));
const near=i=>{for(let d=0;d<N;d++){if(fr[i-d])return fr[i-d];if(fr[i+d])return fr[i+d]}return null};
let W=0,H=0,dpr=1,dirty=true;cv.style.width='100%';cv.style.height='100%';
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(w===W&&Math.abs(h-H)<H*.15)return; // панель браузера на телефоне не пересоздаёт холст
 dpr=Math.min(devicePixelRatio||1,small?1.25:1.5);W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;dirty=true}
new ResizeObserver(size).observe(stage);size();
let sw=0,s0=0; // 0 = кадры сборки, 1 = корпус R1; меняется по времени, а не по прокрутке
function draw(p){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const s=Math.min(H/FH*.9,W/FW*1.15),fw=FW*s,fh=FH*s,fx=(W-fw)/2,fy=(H-fh)/2-H*.02;
 const x=Math.max(sm(sw),sm(s0)),f=near(Math.round(map(p)*(N-1)));
 if(f&&x<1){const z=1+x*.06;ctx.globalAlpha=1-x;ctx.drawImage(f,fx-fw*(z-1)/2,fy-fh*(z-1)/2,fw*z,fh*z);
  ctx.globalAlpha=1}
 if(r1&&x>0){const zz=(.94+.06*x)*(1+.25*sm(cl((p-X0)/(1-X0)))),rw=Math.min(W*.95,fw*1.3*zz),rh=rw*r1.height/r1.width;
  ctx.globalAlpha=x;ctx.drawImage(r1,(W-rw)/2,fy+fh*.48-rh*.5,rw,rh);ctx.globalAlpha=1}
}
const steps=[
 [0,.1,'Соберём мышку у вас на глазах','Это наша ATK VXE R1, разобранная до деталей. Листайте вниз, и она соберётся.'],
 [.1,.3,'Основа и аккумулятор','Нижний корпус с тефлоновыми ножками и батарея для работы без провода.'],
 [.3,.45,'Плата и сенсор','Игровой оптический сенсор ловит каждое движение руки.'],
 [.45,.58,'Кнопки','Переключатели под левую и правую кнопку: чёткий щелчок на каждый клик.'],
 [.58,.78,'Колесо и корпус','Белое колесо встаёт на место, сверху ложится матовый корпус с боковыми кнопками.'],
 [.78,1.5,'ATK VXE R1','Беспроводная игровая мышь. Чёрная, в наличии 1 штука.']
];
const txt=sec.querySelector('.txt'),h=sec.querySelector('[data-h]'),c=sec.querySelector('.copy'),n=sec.querySelector('.num'),bar=sec.querySelector('.bar i'),hint=sec.querySelector('.scroll-hint');
let cur=0,drawn=-1,li=-1,step=-2,last=performance.now();
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 const r=sec.getBoundingClientRect(),tgt=cl(-r.top/(r.height-innerHeight));
 cur=reduce?tgt:cur+(tgt-cur)*(1-Math.exp(-7*dt));
 const t0=0;if(s0!==t0){s0=t0>s0?Math.min(1,s0+dt/.6):Math.max(0,s0-dt/.6);if(reduce)s0=t0;dirty=true}
 const tg=cur>=X0?1:0;if(sw!==tg){sw=tg>sw?Math.min(1,sw+dt/.75):Math.max(0,sw-dt/.75);if(reduce)sw=tg;dirty=true}
 const idx=Math.round(map(cur)*(N-1));
 if(r.bottom>0&&r.top<innerHeight&&(dirty||idx!==li||(cur>X0&&Math.abs(cur-drawn)>.0015))){draw(cur);drawn=cur;li=idx;dirty=false}
 const k=steps.findIndex(s=>cur>=s[0]&&cur<s[1]);
 if(k!==step){const first=step===-2;step=k;const s=steps[Math.max(0,k)];txt.classList.add('swap');setTimeout(()=>{h.textContent=s[2];c.textContent=s[3];n.textContent=k>0?`Шаг ${k} из 5`:'Сборка мышки';txt.classList.remove('swap')},first?0:180)}
 bar.style.width=(cur*100).toFixed(1)+'%';if(hint)hint.style.opacity=cur>.02?0:1;
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
