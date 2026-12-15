// Сборка клавиатуры AULA Hero 68 HE по прокрутке: кадры из видео нашей клавиатуры.
(()=>{
const sec=document.getElementById('keyboards');if(!sec)return;
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const N=120,FW=760,FH=458,END=.86;
const map=p=>cl(p/END);
const cv=document.createElement('canvas'),ctx=cv.getContext('2d');stage.appendChild(cv);
const fr=new Array(N);
const small=innerWidth<700||(navigator.deviceMemory||8)<4;
let dirty=true;
// кадры держим раскодированными (ImageBitmap), чтобы телефон не распаковывал их во время прокрутки
const load=(src,cb,rw)=>{
 if(window.createImageBitmap&&window.fetch){fetch(src).then(r=>r.blob()).then(b=>createImageBitmap(b,rw?{resizeWidth:rw,resizeQuality:'high'}:undefined).catch(()=>createImageBitmap(b))).then(bm=>{cb(bm);dirty=true}).catch(()=>fallback(src,cb))}
 else fallback(src,cb)};
const fallback=(src,cb)=>{const im=new Image();im.decoding='async';im.src=src;(im.decode?im.decode():new Promise(r=>im.onload=r)).then(()=>{cb(im);dirty=true}).catch(()=>{})};
let started=false;
function start(){if(started)return;started=true;
 const order=[];for(let s=16;s>=1;s=s>>1)for(let i=0;i<N;i+=s)if(!order.includes(i))order.push(i);
 if(!order.includes(N-1))order.splice(1,0,N-1);
 order.filter(i=>!small||i%2===0||i===N-1).forEach(i=>load(`img/kb/k${String(i).padStart(3,'0')}.webp`,im=>fr[i]=im,small?480:0))}
// грузим кадры, только когда до блока остаётся пара экранов: первая сборка мышки не тормозит
if('IntersectionObserver'in window){const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){start();io.disconnect()}},{rootMargin:'200% 0px'});io.observe(sec)}else start();
addEventListener('load',()=>setTimeout(start,1500));
const near=i=>{for(let d=0;d<N;d++){if(fr[i-d])return fr[i-d];if(fr[i+d])return fr[i+d]}return null};
let W=0,H=0,dpr=1;cv.style.width='100%';cv.style.height='100%';
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(w===W&&Math.abs(h-H)<H*.15)return;
 dpr=Math.min(devicePixelRatio||1,small?1.25:1.5);W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;dirty=true}
new ResizeObserver(size).observe(stage);size();
function draw(p){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const s=Math.min(W/FW*1.02,H/FH*.95),fw=FW*s,fh=FH*s,f=near(Math.round(map(p)*(N-1)));
 if(f)ctx.drawImage(f,(W-fw)/2,(H-fh)/2,fw,fh);
}
const steps=[
 [0,.08,'Клавиатура на магнитных свитчах','Наша AULA Hero 68 HE разобрана по слоям. Листайте вниз, и она соберётся.'],
 [.08,.2,'Корпус','Белый корпус с фиолетовой акриловой полосой. Внутри шумоподавляющий слой.'],
 [.2,.36,'Плата','Электроника, которая опрашивает каждую клавишу.'],
 [.36,.5,'Пластина','Металлическая пластина держит свитчи ровно.'],
 [.5,.62,'Магнитные свитчи','Датчик Холла вместо контакта: точка срабатывания настраивается.'],
 [.62,.8,'Кейкапы','Белые клавиши садятся ряд за рядом.'],
 [.8,1.5,'AULA Hero 68 HE','Белая магнитная клавиатура на 68 клавиш, с подсветкой. В наличии.']
];
const txt=sec.querySelector('.txt'),h=sec.querySelector('[data-h]'),c=sec.querySelector('.copy'),n=sec.querySelector('.num'),bar=sec.querySelector('.bar i');
let cur=0,li=-1,step=-2,last=performance.now();
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 const r=sec.getBoundingClientRect(),tgt=cl(-r.top/(r.height-innerHeight));
 cur=reduce?tgt:cur+(tgt-cur)*(1-Math.exp(-7*dt));
 const idx=Math.round(map(cur)*(N-1));
 if(r.bottom>0&&r.top<innerHeight&&(dirty||idx!==li)){draw(cur);li=idx;dirty=false}
 const k=steps.findIndex(s=>cur>=s[0]&&cur<s[1]);
 if(k!==step){const first=step===-2;step=k;const s=steps[Math.max(0,k)];txt.classList.add('swap');setTimeout(()=>{h.textContent=s[2];c.textContent=s[3];n.textContent=k>0?`Шаг ${k} из 6`:'Сборка клавиатуры';txt.classList.remove('swap')},first?0:180)}
 bar.style.width=(cur*100).toFixed(1)+'%';
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
