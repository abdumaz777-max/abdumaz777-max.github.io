// После сборки мышку можно крутить: 96 кадров видео вращения нашей ATK VXE R1.
(()=>{
const sec=document.getElementById('hero');if(!sec)return;
const stage=sec.querySelector('.stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=innerWidth<700||(navigator.deviceMemory||8)<4;
const N=96,FW=680,FH=437,ON=.86;
// кадры 55–71 у нейросети вышли с ошибкой, поэтому крутим по чистой дуге 72→95→0→54 туда и обратно
const IDX=[];for(let i=72;i<96;i++)IDX.push(i);for(let i=0;i<=54;i++)IDX.push(i);const L=IDX.length;
const box=document.createElement('div');box.className='spin3d mspin';
box.innerHTML='<canvas></canvas><span class="spin-hint">⟲ Покрутите мышку</span>';stage.appendChild(box);
const cv=box.querySelector('canvas'),ctx=cv.getContext('2d');cv.style.touchAction='pan-y';
const fr=new Array(N);let got=0,started=false,dirty=true;
const load=(src,cb)=>{
 if(window.createImageBitmap&&window.fetch)fetch(src).then(r=>r.blob()).then(b=>createImageBitmap(b,small?{resizeWidth:440,resizeQuality:'high'}:undefined).catch(()=>createImageBitmap(b))).then(bm=>{cb(bm);got++;dirty=true}).catch(()=>{});
 else{const im=new Image();im.src=src;im.onload=()=>{cb(im);got++;dirty=true}}};
function start(){if(started)return;started=true;
 const order=[];for(let s=8;s>=1;s=s>>1)for(let i=0;i<L;i+=s)if(!order.includes(i))order.push(i);
 order.forEach(j=>load(`img/mspin/s${String(IDX[j]).padStart(3,'0')}.webp`,im=>fr[j]=im))}
addEventListener('load',()=>setTimeout(start,2500));
const near=i=>{for(let d=0;d<L;d++){if(fr[i-d])return fr[i-d];if(fr[i+d])return fr[i+d]}return null};
let W=0,H=0,dpr=1;
function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h||(w===W&&Math.abs(h-H)<H*.15))return;dpr=Math.min(devicePixelRatio||1,small?1.25:1.5);W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;dirty=true}
let pos=24,vel=0,dir=1,drag=null,idle=0,on=false,li=-1;
cv.addEventListener('pointerdown',e=>{start();drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,moved:false};vel=0;box.classList.add('grab')});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.abs(dx)<4&&Math.abs(dy)<4)return;
 if(!drag.moved){drag.moved=true;if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)){drag=null;box.classList.remove('grab');return}cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)}
 const now=performance.now(),dt=Math.max(1,now-drag.t),k=L/Math.max(300,W*1.1);pos=Math.min(L-1,Math.max(0,pos-dx*k));vel=-dx*k/dt*16;dir=vel>0?1:-1;drag.x=e.clientX;drag.t=now;idle=0;dirty=true;box.classList.add('used')});
const up=()=>{if(drag){drag=null;box.classList.remove('grab')}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;requestAnimationFrame(frame);
 const rc=sec.getBoundingClientRect(),p=cl(-rc.top/(rc.height-innerHeight));
 if(p>.6)start();
 const want=p>=ON&&got>L*.5;if(want!==on){on=want;stage.classList.toggle('spin-on',on);dirty=true}
 if(!on||rc.bottom<0||rc.top>innerHeight)return;size();
 if(!drag){if(Math.abs(vel)>.01){pos=Math.min(L-1,Math.max(0,pos+vel));vel*=Math.pow(.04,dt);dirty=true}else{idle+=dt;if(idle>2.5&&!reduce){pos+=dir*dt*7;if(pos>=L-1){pos=L-1;dir=-1}if(pos<=0){pos=0;dir=1}dirty=true}}}
 const i=Math.round(pos);if(i===li&&!dirty)return;li=i;dirty=false;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const f=near(i);if(!f)return;
 const s=Math.min(W/FW*.8,H/FH*.75),w=FW*s,h=FH*s;ctx.drawImage(f,(W-w)/2,(H-h)/2,w,h)}
new ResizeObserver(size).observe(box);size();requestAnimationFrame(frame);
})();
