// Kokoro Chicken: заставка, пошаговые экраны, сцены готовки, корзина и оформление заказа.
(()=>{
'use strict';
/* Настройки: номер WhatsApp для заказов (только цифры, например 996555123456) и ID Google Analytics (G-XXXX). */
const CFG={wa:'996559290011',ga:'',pay:{name:'Алмазбек Т',tel:'+996 559 290 011',qr:'img/qr-mbank.png'}};

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S='img/s/';
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mobile=()=>innerWidth<=820||innerWidth/innerHeight<.75;

/* ---------- аналитика (включается, когда задан CFG.ga) ---------- */
if(CFG.ga){const s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+CFG.ga;document.head.append(s);
 window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CFG.ga)}
const track=(e,p)=>{try{window.gtag&&gtag('event',e,p||{})}catch(_){}};

/* ---------- мини-движок анимаций ---------- */
let bag=null; // куда складываются анимации текущей сцены
function A(el,kf,o){const a=el.animate(kf,Object.assign({fill:'both',easing:'linear'},o));bag&&bag.push(a);return a}
function tween(dur,delay,fn,ease){ // для атрибутов SVG
 const e=ease||(t=>1-Math.pow(1-t,3));let raf,start=null,done=false;
 const o={finish(){if(done)return;done=true;cancelAnimationFrame(raf);fn(1)},cancel(){done=true;cancelAnimationFrame(raf)}};
 const step=ts=>{if(done)return;if(start===null)start=ts+delay;const t=Math.min(1,Math.max(0,(ts-start)/dur));if(ts>=start)fn(e(t));if(t<1)raf=requestAnimationFrame(step);else done=true};
 raf=requestAnimationFrame(step);bag&&bag.push(o);return o}
function el(tag,cls,parent,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;parent&&parent.append(e);return e}
function at(parent,x,y,cls){const p=el('div','p'+(cls?' '+cls:''),parent);p.style.left=x+'px';p.style.top=y+'px';return p}
function img(parent,name,w,rot,extra){const i=el('img',extra||'',parent);i.src=S+name+'.webp';i.alt='';i.style.width=w+'px';i.decoding='async';
 i.style.transform=`translate(-50%,-50%) rotate(${rot||0}deg)`;i.style.position='absolute';i.style.left='0';i.style.top='0';return i}
function abs(parent,name,x,y,w){const i=el('img','',parent);i.src=S+name+'.webp';i.alt='';i.decoding='async';Object.assign(i.style,{position:'absolute',left:x+'px',top:y+'px',width:w+'px'});return i}
function svg(parent,vb,inner,cls){const d=el('div','st'+(cls?' '+cls:''),parent);d.innerHTML=`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;return d}
const GRAV='cubic-bezier(.55,0,1,.6)';
function fall(p,{h=520,dx=0,r0=0,r1=0,delay=0,dur=620,squash=true}){
 const k=[{transform:`translate(${dx}px,${-h}px) rotate(${r0}deg)`,opacity:0,easing:GRAV},{offset:.08,opacity:1,transform:`translate(${dx*.92}px,${-h*.92}px) rotate(${r0}deg)`,easing:GRAV},{offset:.8,transform:`translate(0,0) rotate(${r1}deg) scale(1.04,.94)`,opacity:1,easing:'ease-out'}];
 if(squash)k.push({offset:.9,transform:`translate(0,-12px) rotate(${r1}deg) scale(.98,1.03)`,opacity:1,easing:'ease-in'});
 k.push({transform:`translate(0,0) rotate(${r1}deg)`,opacity:1});
 return A(p,k,{delay,duration:dur})}
function splash(parent,x,y,delay,color,n=8,spread=90){
 for(let i=0;i<n;i++){const d=el('div','drop',parent);d.style.left=x+'px';d.style.top=y+'px';if(color)d.style.background=color;const s=rnd(.5,1.2);d.style.width=d.style.height=(10*s)+'px';
  const dx=rnd(-spread,spread),hh=rnd(40,110);
  A(d,[{transform:'translate(-50%,-50%) scale(0)',opacity:0},{offset:.05,opacity:1,transform:'translate(-50%,-50%) scale(1)'},{offset:.45,transform:`translate(calc(-50% + ${dx*.55}px),calc(-50% - ${hh}px)) scale(1)`,easing:GRAV},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + 20px)) scale(.4)`,opacity:0}],{delay,duration:rnd(520,700),easing:'ease-out'})}}
function ring(parent,x,y,delay,w=70){const r=el('div','ring',parent);Object.assign(r.style,{left:x-w/2+'px',top:y-w*.15+'px',width:w+'px',height:w*.3+'px'});
 A(r,[{transform:'scale(.3)',opacity:0},{offset:.1,opacity:.9},{transform:'scale(3)',opacity:0}],{delay,duration:800,easing:'ease-out'})}
function steam(parent,xs,y,on){const s=el('div','steam',parent);xs.forEach((x,i)=>{const p=el('span','',s);p.style.left=(x-60)+'px';p.style.top=(y-80)+'px';p.style.setProperty('--d',rnd(3,4.2)+'s');p.style.setProperty('--dl',(i*.55)+'s');p.style.setProperty('--x',rnd(-40,40)+'px')});
 A(s,[{opacity:0},{opacity:1}],{delay:on,duration:900});return s}
function counter(node,from,to,delay,dur,fmt){node.textContent=fmt(from);return tween(dur,delay,t=>node.textContent=fmt(from+(to-from)*t),t=>t)}

/* ---------- сцены ---------- */
const OIL='<defs><radialGradient id="oilG" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffc35a"/><stop offset=".45" stop-color="#f09422"/><stop offset=".85" stop-color="#a24c08"/><stop offset="1" stop-color="#5e2604"/></radialGradient>'+
 '<linearGradient id="steelG" x1="0" x2="1"><stop offset="0" stop-color="#1d1916"/><stop offset=".18" stop-color="#4c443e"/><stop offset=".4" stop-color="#8a8077"/><stop offset=".55" stop-color="#5a524b"/><stop offset=".85" stop-color="#2d2723"/><stop offset="1" stop-color="#171310"/></linearGradient>'+
 '<linearGradient id="rimG" x1="0" x2="1"><stop offset="0" stop-color="#5b534c"/><stop offset=".4" stop-color="#d9d0c6"/><stop offset=".7" stop-color="#8f857b"/><stop offset="1" stop-color="#4a433d"/></linearGradient></defs>';

const SCENES={
fry(sc){
 // горелка
 const burner=el('div','st',sc);for(let i=0;i<9;i++){const f=el('div','flame',burner);f.style.left=(330+i*42)+'px';f.style.top='640px';f.style.animationDelay=(i*.05)+'s'}
 A(burner,[{opacity:0},{opacity:1}],{duration:500});
 el('div','shadow',sc).style.cssText='left:190px;top:640px;width:620px;height:110px';
 svg(sc,'0 0 1000 800',OIL+'<ellipse cx="500" cy="400" rx="330" ry="92" fill="#120d0a"/><ellipse cx="500" cy="414" rx="306" ry="78" fill="url(#oilG)"/><ellipse cx="430" cy="392" rx="150" ry="24" fill="#fff3c4" opacity=".18"/>');
 const W=el('div','st',sc);
 svg(sc,'0 0 1000 800','<ellipse cx="500" cy="420" rx="306" ry="72" fill="#c96d12" opacity=".2"/>');
 const B=el('div','bubs',sc);
 for(let i=0;i<54;i++){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random());const s=el('span','',B);const z=rnd(8,24);
  Object.assign(s.style,{left:500+Math.cos(a)*r*275-z/2+'px',top:414+Math.sin(a)*r*62-z/2+'px',width:z+'px',height:z+'px'});s.style.setProperty('--d',rnd(.7,1.4)+'s');s.style.setProperty('--dl',rnd(0,1.4)+'s')}
 for(let i=0;i<8;i++){const s=el('div','spark',B);s.style.left=rnd(280,720)+'px';s.style.top=rnd(370,460)+'px';s.animate([{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'translateY(-40px) scale(0)',opacity:0}],{duration:900,delay:rnd(0,1800),iterations:Infinity})}
 svg(sc,'0 0 1000 800',OIL+'<path d="M170 400 A330 92 0 0 0 830 400 L795 650 Q500 720 205 650 Z" fill="url(#steelG)"/><path d="M172 400 A328 92 0 0 0 828 400" fill="none" stroke="url(#rimG)" stroke-width="16" stroke-linecap="round"/><path d="M170 400 A330 92 0 0 1 830 400" fill="none" stroke="#6b625a" stroke-width="12" opacity=".8"/><rect x="88" y="404" width="96" height="26" rx="13" fill="#2b2420"/><rect x="816" y="404" width="96" height="26" rx="13" fill="#2b2420"/><path d="M360 470 L340 650" stroke="#fff" stroke-width="36" opacity=".05"/>');
 const pos=[[370,392],[470,366],[575,372],[660,404],[420,446],[530,438],[630,452]];
 pos.forEach(([x,y],i)=>{const p=at(W,x,y);const b=el('div','',p);b.style.position='absolute';const t=(i%3)+1,r=rnd(-30,30);
  img(b,'wing'+t+'r',170,r);const f=img(b,'wing'+t+'f',170,r);const d=150+i*140;
  fall(p,{h:560,dx:rnd(-60,60),r0:r-50,r1:0,delay:d});
  splash(sc,x,y+10,d+480,null,9);ring(sc,x,y+14,d+480,110);
  A(f,[{opacity:0},{opacity:1}],{delay:1300+i*90,duration:1900,easing:'ease-in-out'});
  b.animate([{transform:'translateY(0) rotate(0)'},{transform:`translateY(5px) rotate(${rnd(-3,3)}deg)`},{transform:'translateY(0) rotate(0)'}],{duration:rnd(1600,2400),delay:d+700,iterations:Infinity,easing:'ease-in-out'})});
 A(B,[{opacity:0},{opacity:.6,offset:.15},{opacity:1,offset:.45},{opacity:.55}],{delay:500,duration:4200});
 steam(sc,[400,480,560,640],330,2600);
 const c=el('div','chip',sc,'<i></i><span>20°C</span>');c.style.left='700px';c.style.top='210px';A(c,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{delay:300,duration:400});
 counter($('span',c),20,170,300,1700,v=>'Фритюр '+Math.round(v)+'°C');
 const t=el('div','chip',sc,'<i></i><span>0:00</span>');t.style.left='190px';t.style.top='230px';A(t,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{delay:1200,duration:400});
 counter($('span',t),0,8,1200,2200,v=>'Жарим '+Math.round(v)+' мин');
},
potato(sc){
 const g=el('div','',sc);g.style.cssText='position:absolute;left:150px;top:250px;width:700px;height:450px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,20,.75),rgba(255,70,0,0));filter:blur(10px)';
 el('div','shadow',sc).style.cssText='left:150px;top:600px;width:700px;height:90px';
 svg(sc,'0 0 1000 800','<polygon points="230,330 770,330 842,630 158,630" fill="#2a2420" stroke="#4d433c" stroke-width="14" stroke-linejoin="round"/><polygon points="258,348 742,348 808,612 192,612" fill="#efe2c8"/><polygon points="258,348 742,348 808,612 192,612" fill="none" stroke="#d8c6a3" stroke-width="3"/><path d="M300 360 L250 600" stroke="#fff" stroke-width="40" opacity=".12"/>');
 const W=el('div','st',sc),P=el('div','st',sc),SP=el('div','st',sc);
 const rows=[[400,[300,400,500,600,700]],[470,[262,360,458,556,654,748]],[545,[250,355,460,565,670,765]]];
 const wp=[];rows.forEach(([y,xs])=>xs.forEach(x=>wp.push([x,y])));
 const pots=[[330,430],[470,470],[610,420],[690,520]];
 pots.forEach(([x,y],i)=>{const p=at(P,x,y);const pin=el('div','',p);pin.style.position='absolute';img(pin,'potato',130,rnd(-20,20));const d=100+i*150;fall(p,{h:520,r0:rnd(-60,60),delay:d});
  const cut=1000+i*130;
  const k=el('div','',sc);Object.assign(k.style,{position:'absolute',left:x-90+'px',top:y-3+'px',width:'180px',height:'6px',borderRadius:'6px',background:'linear-gradient(90deg,transparent,#fff,transparent)',boxShadow:'0 0 18px #fff',transformOrigin:'0 50%'});
  A(k,[{transform:'rotate(-28deg) scaleX(0)',opacity:1},{transform:'rotate(-28deg) scaleX(1)',opacity:1,offset:.6},{transform:'rotate(-28deg) scaleX(1)',opacity:0}],{delay:cut,duration:300});
  A(pin,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.25)'}],{delay:cut+220,duration:160});
  wp.forEach(([wx,wy],j)=>{if(j%4!==i)return;const q=at(W,wx,wy);const r=rnd(-25,25)+(j%2?180:0);img(q,'wedger',142,r);const b=img(q,'wedgeb',142,r);
   A(q,[{transform:`translate(${x-wx}px,${y-wy}px) scale(.5) rotate(${rnd(-90,90)}deg)`,opacity:0},{opacity:1,offset:.15},{transform:'translate(0,0) scale(1) rotate(0)',opacity:1}],{delay:cut+230+rnd(0,80),duration:520,easing:'cubic-bezier(.2,.9,.3,1.15)'});
   A(b,[{opacity:0},{opacity:1}],{delay:2200+rnd(0,500),duration:1500,easing:'ease-in-out'})})});
 const cols=['#b3260c','#c93a12','#d9541a','#3f7a22','#5a9a2c','#fff6df','#e9c36a'];
 for(let i=0;i<90;i++){const s=el('div','',SP);const z=rnd(4,9);const tx=rnd(240,770),ty=rnd(370,600);
  Object.assign(s.style,{position:'absolute',left:tx+'px',top:ty+'px',width:z+'px',height:z*rnd(.6,1.6)+'px',borderRadius:'40%',background:pick(cols)});
  A(s,[{transform:`translate(${rnd(-80,80)}px,${-ty-rnd(20,120)}px) rotate(0)`,opacity:1,easing:GRAV},{transform:`translate(0,0) rotate(${rnd(-200,200)}deg)`,opacity:1,offset:.75},{transform:`translate(0,0) rotate(${rnd(-200,200)}deg)`,opacity:0}],{delay:1600+rnd(0,700),duration:rnd(800,1100)})}
 A(g,[{opacity:0},{opacity:.6,offset:.3},{opacity:1,offset:.6},{opacity:.65}],{delay:1900,duration:2400});
 for(let i=0;i<10;i++){const s=el('div','spark',sc);s.style.left=rnd(260,740)+'px';s.style.top=rnd(380,590)+'px';A(s,[{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'translateY(-30px) scale(0)',opacity:0}],{delay:2500+rnd(0,1200),duration:700})}
 steam(sc,[360,480,600,700],380,3000);
 const c=el('div','chip',sc,'<i></i><span></span>');c.style.left='690px';c.style.top='220px';A(c,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{delay:1900,duration:400});
 counter($('span',c),20,200,1900,1500,v=>'Духовка '+Math.round(v)+'°C');
 const k=el('div','chip',sc,'<i></i><span>1 кг картошки</span>');k.style.left='200px';k.style.top='240px';A(k,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{delay:400,duration:400});
},
sauce(sc){
 const defs=[{n:'Сырный',c:'#ffc531',h:'#ffe48f',ing:['cheese','cheese','cheese'],sz:[70,64,58]},
  {n:'Барбекю',c:'#7d2410',h:'#c34a26',ing:['tomato','chili','honey'],sz:[80,100,46]},
  {n:'Чесночный',c:'#f6efdf',h:'#ffffff',ing:['garlic','garlic','dill'],sz:[56,50,92],specks:'#4f8f2e'}];
 el('div','shadow',sc).style.cssText='left:110px;top:560px;width:780px;height:90px';
 defs.forEach((d,k)=>{const x=250+k*250,y=470,W=230,sk=W/200;
  const id='cl'+k+Math.random().toString(36).slice(2,6);
  const specks=d.specks?Array.from({length:16},()=>`<circle cx="${rnd(30,170)}" cy="${rnd(50,90)}" r="${rnd(1.4,2.8)}" fill="${d.specks}"/>`).join(''):'';
  const cup=at(sc,x,y);cup.innerHTML=`<svg width="${W}" height="${W}" viewBox="0 0 200 200" style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);overflow:visible"><defs><clipPath id="${id}"><ellipse cx="100" cy="60" rx="82" ry="19"/></clipPath><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#cdbba5"/><stop offset=".2" stop-color="#fff8ee"/><stop offset=".55" stop-color="#ffffff"/><stop offset=".85" stop-color="#eadbc6"/><stop offset="1" stop-color="#bba891"/></linearGradient></defs>
  <ellipse cx="100" cy="60" rx="84" ry="20" fill="#4a3426"/><g clip-path="url(#${id})"><g class="sv" opacity="0"><ellipse class="se" cx="100" cy="86" rx="70" ry="12" fill="${d.c}"/><ellipse class="sh" cx="80" cy="82" rx="30" ry="5" fill="${d.h}" opacity=".7"/><g class="sp">${specks}</g></g></g>
  <path d="M16 60 A84 20 0 0 0 184 60 L163 178 Q100 192 37 178 Z" fill="url(#${id}b)"/><path d="M27 116 Q100 132 173 116 L170 140 Q100 156 30 140Z" fill="#ff5a0a"/><text x="100" y="136" text-anchor="middle" font-family="Unbounded,Arial" font-weight="800" font-size="12" fill="#fff">KOKORO · 100 г</text>
  <ellipse cx="100" cy="60" rx="84" ry="20" fill="none" stroke="#fffaf2" stroke-width="5"/></svg>`;
  A(cup,[{transform:'translateY(60px) scale(.7)',opacity:0},{transform:'none',opacity:1}],{delay:k*120,duration:520,easing:'cubic-bezier(.2,.9,.3,1.2)'});
  const sv=$('.sv',cup),se=$('.se',cup),sh=$('.sh',cup),sp=$('.sp',cup);sp&&sp.setAttribute('opacity','0');
  const rimY=y+(60-100)*sk;const t0=400+k*620;let lvl=0;
  d.ing.forEach((n,j)=>{const p=at(sc,x+rnd(-14,14),rimY);img(p,n,d.sz[j],rnd(-40,40));const dl=t0+j*230;
   A(p,[{transform:`translate(0,-560px) rotate(${rnd(-120,120)}deg)`,opacity:1,easing:GRAV},{transform:'translate(0,0) rotate(0) scale(.95)',opacity:1,offset:.74},{transform:'translate(0,16px) scale(.2)',opacity:0}],{delay:dl,duration:760});
   const land=dl+560;splash(sc,x,rimY,land,d.c,6,60);
   const from=lvl,to=++lvl/3;tween(420,land,t=>{const v=from+(to-from)*t;sv.setAttribute('opacity',v>0?1:0);se.setAttribute('cy',86-24*v);se.setAttribute('rx',68+15*v);se.setAttribute('ry',11+8*v);sh.setAttribute('cy',82-24*v);sp&&sp.setAttribute('opacity',v)})});
  const l=el('div','lbl',sc,`${d.n}<small>100 г</small>`);l.style.left=x+'px';l.style.top='600px';A(l,[{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,transform:'translate(-50%,0)'}],{delay:t0+1150,duration:400})});
 steam(sc,[250,500,750],380,2700);
},
combo(sc){
 el('div','shadow',sc).style.cssText='left:150px;top:640px;width:760px;height:110px';
 const cnt=el('div','chip kc',sc,'<i></i><span>0</span>');cnt.style.left=(mobile()?190:80)+'px';cnt.style.top='240px';
 A(cnt,[{opacity:0},{opacity:1}],{delay:500,duration:300});
 const bk=el('div','',sc);Object.assign(bk.style,{position:'absolute',left:'0',top:'0',width:'1000px',height:'800px'});
 const bx=420-198.5,by=262;abs(bk,'bucketback',bx,by,397);const W=el('div','st',bk);abs(bk,'bucketfront',bx,by+36,397);
 A(bk,[{transform:'translateY(-760px)',easing:GRAV},{transform:'translateY(0) scale(1.03,.96)',offset:.8,easing:'ease-out'},{transform:'none'}],{duration:620});
 const P='img/p/';
 const pimg=(parent,src,w,rot,flip)=>{const i=el('img','',parent);i.src=P+src+'.webp';i.alt='';i.decoding='async';Object.assign(i.style,{position:'absolute',left:'0',top:'0',width:w+'px',transform:`translate(-50%,-50%) rotate(${rot||0}deg)${flip?' scaleX(-1)':''}`,filter:'drop-shadow(0 10px 14px rgba(0,0,0,.45))'});return i};
 [[335,262,290,-14,0],[505,258,290,12,1],[420,222,300,-2,0],[372,205,220,-24,1],[470,200,220,18,0]].forEach(([x,y,w,r,f],i)=>{const p=at(W,x,y);pimg(p,'wings',w,r,f);fall(p,{h:640,dx:rnd(-80,80),r0:rnd(-60,60),delay:640+i*180,dur:600})});
 counter($('span',cnt),0,25,640,180*5+500,v=>Math.round(v)+' крылышек');
 const box=el('div','',sc);Object.assign(box.style,{position:'absolute',left:(mobile()?'565px':'600px'),top:'352px',width:'280px',height:'320px'});
 abs(box,'boxback',28,15,224);const BW=el('div','st',box);abs(box,'boxfront',14,120,253);
 A(box,[{transform:'translateX(520px) rotate(14deg)',opacity:0},{opacity:1,offset:.2},{transform:'translateX(-12px) rotate(-2deg)',offset:.75},{transform:'none',opacity:1}],{delay:1700,duration:700,easing:'cubic-bezier(.2,.8,.3,1)'});
 [[140,92,270,-4,0],[150,66,210,8,1]].forEach(([x,y,w,r,f],i)=>{const p=at(BW,x,y);pimg(p,'wedges',w,r,f);
  A(p,[{transform:'translateY(170px)'},{transform:'translateY(-10px)',offset:.7},{transform:'none'}],{delay:2150+i*120,duration:520,easing:'ease-out'})});
 (mobile()?[['garlic',290,700],['bbq',440,712],['cheese',590,700]]:[['garlic',255,700],['bbq',430,712],['cheese',605,700]]).forEach(([n,x,y],k)=>{const p=at(sc,x,y);pimg(p,n,180,0);
  A(p,[{transform:'scale(0) translateY(40px)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],{delay:2500+k*130,duration:480,easing:'ease-out'})});
 const hl=at(sc,mobile()?268:150,mobile()?560:520);const hi=el('img','halal-st',hl);hi.src='img/halal.webp';hi.alt='Халяль';Object.assign(hi.style,{position:'absolute',left:'0',top:'0',width:(mobile()?130:150)+'px',transform:'translate(-50%,-50%) rotate(-10deg)'});
 A(hl,[{transform:'scale(2.2)',opacity:0},{transform:'scale(.92)',opacity:1,offset:.7},{transform:'none',opacity:1}],{delay:3150,duration:420,easing:'ease-in'});
 const st=at(sc,mobile()?765:820,mobile()?200:220);st.innerHTML='<div class="c" style="width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ff8a2a,#ff5a0a 60%,#d9430b);display:grid;place-items:center;text-align:center;box-shadow:0 14px 40px rgba(255,90,10,.5),inset 0 0 0 5px rgba(255,255,255,.85),inset 0 0 0 9px #ff5a0a,inset 0 0 0 11px rgba(255,255,255,.5);font:400 34px Dela Gothic One,Unbounded,Arial;color:#fff;line-height:1.05">1 300<br><span style="font-size:18px;font-weight:700">сом</span></div>';
 A(st,[{transform:'scale(2.4) rotate(-40deg)',opacity:0},{transform:'scale(.92) rotate(-10deg)',opacity:1,offset:.7},{transform:'scale(1) rotate(-12deg)',opacity:1}],{delay:2850,duration:480,easing:'ease-in'});
 steam(sc,[360,440,520],230,2300);
},
clock(sc){
 const R=230,C=2*Math.PI*R;
 let ticks='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ticks+=`<line x1="${500+Math.sin(a)*(R+34)}" y1="${400-Math.cos(a)*(R+34)}" x2="${500+Math.sin(a)*(R+46)}" y2="${400-Math.cos(a)*(R+46)}" stroke="rgba(255,243,228,.35)" stroke-width="4" stroke-linecap="round"/>`}
 const s=svg(sc,'0 0 1000 800',`<defs><linearGradient id="rg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff5a0a"/></linearGradient><radialGradient id="cg"><stop offset="0" stop-color="#ff5a0a" stop-opacity=".25"/><stop offset="1" stop-color="#ff5a0a" stop-opacity="0"/></radialGradient></defs>
 <circle cx="500" cy="400" r="${R+90}" fill="url(#cg)"/><circle cx="500" cy="400" r="${R}" fill="none" stroke="rgba(255,243,228,.08)" stroke-width="28"/>${ticks}
 <circle class="pr" cx="500" cy="400" r="${R}" fill="none" stroke="url(#rg)" stroke-width="28" stroke-linecap="round" transform="rotate(-90 500 400)" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
 <text class="big" x="500" y="425" text-anchor="middle" font-family="Dela Gothic One,Unbounded,Arial" font-weight="400" font-size="150" fill="#fff3e4">0</text>
 <text x="500" y="490" text-anchor="middle" font-family="Manrope,Arial" font-weight="700" font-size="34" fill="#c4a58c">часа</text>
 <text x="500" y="300" text-anchor="middle" font-family="Manrope,Arial" font-weight="700" font-size="26" letter-spacing="4" fill="#ff7a1f">ОТ</text>`);
 const pr=$('.pr',s),big=$('.big',s);
 tween(1700,200,t=>{pr.setAttribute('stroke-dashoffset',C*(1-t*.75));big.textContent=(1.5*t).toFixed(1).replace('.',',')},t=>1-Math.pow(1-t,3));
 const orb=at(sc,500,400);const arm=el('div','',orb);arm.style.position='absolute';
 const bi=img(arm,'bucketfront',96,0);bi.style.top=-R+'px';bi.style.filter='drop-shadow(0 6px 14px rgba(0,0,0,.5))';
 A(arm,[{transform:'rotate(0deg)'},{transform:'rotate(270deg)'}],{delay:200,duration:1700,easing:'cubic-bezier(.33,1,.68,1)'});
 A(bi,[{transform:'translate(-50%,-50%) rotate(0deg)'},{transform:'translate(-50%,-50%) rotate(-270deg)'}],{delay:200,duration:1700,easing:'cubic-bezier(.33,1,.68,1)'});
 A(orb,[{opacity:0},{opacity:1}],{delay:200,duration:300});
}};

/* ---------- масштаб сцен ---------- */
function fit(){const m=mobile();$$('.stage').forEach(st=>{const sc=st.firstElementChild,sec=st.closest('.sec'),cp=sec&&$('.copy',sec);
 if(m&&cp){const H=innerHeight,top=Math.max(cp.offsetTop+cp.offsetHeight+4,H*.42),bot=Math.max(44,H*.055)+(sec.classList.contains('s4')?0:80);st.style.top=top+'px';st.style.bottom=bot+'px';st.style.height='auto'}
 else{st.style.top=st.style.bottom=st.style.height=''}
 const w=st.clientWidth,h=st.clientHeight;
 const cb=sc.dataset.scene==='combo',k=m?(cb?Math.min(w/700,h/640):Math.min(w/800,h/680)):Math.min(w/1000,h/800)*(cb?1.1:1);sc.style.transform=`translate(-50%,-50%) scale(${k})`+(cb?(m?' translate(-20px,-10px)':' translate(-10px,-45px)'):'')});
 const isc=$('#intro .i-sc');if(isc){const k=Math.min(innerWidth/1000,innerHeight/800)*(mobile()?1.25:1);isc.style.transform=`translate(-50%,-56%) scale(${k})`}}

/* ---------- сборка секции ---------- */
const secs=$$('.sec'),anims=secs.map(()=>[]);
function build(i,force){const s=secs[i];if(!s)return;const v=$('video',s);
 if(v){secs.forEach(x=>{const o=$('video',x);if(o&&o!==v)o.pause()});
  if(RM){s.classList.add('shown','done');return}
  if(force||!s.dataset.built){v.currentTime=0}s.dataset.built=1;const p=v.play();p&&p.catch(()=>{});
  setTimeout(()=>s.classList.add('shown'),+s.dataset.reveal*1000);setTimeout(()=>s.classList.add('done'),4000);return}
 secs.forEach(x=>{const o=$('video',x);o&&o.pause()});
 if(s.dataset.built&&!force)return;s.dataset.built=1;
 anims[i].forEach(a=>a.cancel());const sc=$('.sc',s);sc.innerHTML='';s.classList.remove('shown','done');
 bag=anims[i]=[];SCENES[sc.dataset.scene](sc);bag=null;
 const rev=+s.dataset.reveal*1000;
 if(RM){anims[i].forEach(a=>a.finish());s.classList.add('shown','done');return}
 setTimeout(()=>s.classList.add('shown'),rev);setTimeout(()=>s.classList.add('done'),4200)}

/* ---------- подсветка шагов под видео ---------- */
function tick(){const s=secs[idx],v=s&&$('video',s);
 if(v&&s.dataset.steps){const st=s.dataset.steps.split(',').map(Number);let k=0;st.forEach((t,j)=>{if(v.currentTime>=t-.05)k=j});
  $$('.steps li',s).forEach((li,j)=>li.classList.toggle('on',j===k&&!v.paused))}
 requestAnimationFrame(tick)}

/* ---------- шаги между секциями ---------- */
const track_=$('.track'),tabs=$$('.tab'),line=$('.tabs .line');let idx=0,busy=false,last=0,queued=0,qt;
function moveLine(){const t=tabs[idx],r=t.getBoundingClientRect(),pr=t.parentNode.getBoundingClientRect();line.style.width=r.width+'px';line.style.transform=`translateX(${r.left-pr.left}px)`}
function place(){track_.style.transform=`translateY(${-idx*innerHeight}px)`;secs.forEach((s,i)=>{s.style.top=i*innerHeight+'px';s.style.height=innerHeight+'px'})}
function goTo(i){i=Math.max(0,Math.min(secs.length-1,i));if(i===idx||busy)return;idx=i;last=performance.now();
 tabs.forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-current',k===i?'true':'false')});moveLine();
 secs.forEach((s,k)=>{s.inert=k!==i;s.setAttribute('aria-hidden',k!==i)});
 track_.style.transform=`translateY(${-i*innerHeight}px)`;bar();
 {const nv=$('video',secs[i]);nv&&nv.preload!=='auto'&&(nv.preload='auto')}
 if(RM){build(i);return}busy=true;setTimeout(()=>{busy=false;build(i)},800)}
function step(d){if(cartOpen()||introOn())return;const n=idx+d;if(n<0||n>=secs.length)return;const now=performance.now(),wait=1100-(now-last);
 if(wait>0||busy){queued=d;clearTimeout(qt);qt=setTimeout(()=>{const q=queued;queued=0;q&&step(q)},Math.max(wait,60));return}goTo(n)}
// колесо: импульс или длительная прокрутка, без ожидания тишины
let wl=[],wt=0,armed=true;
addEventListener('wheel',e=>{if(cartOpen()){return}e.preventDefault();if(introOn())return;
 let d=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(e.deltaMode===1)d*=33;else if(e.deltaMode===2)d*=innerHeight;
 const a=Math.abs(d),now=performance.now();if(!a)return;
 if(now-wt>180){wl=[];armed=true}wt=now;
 const prev=wl[wl.length-1];if(prev!=null&&a<prev*.97)armed=true;
 const p4=wl.slice(-4),avg=p4.length?p4.reduce((x,y)=>x+y,0)/p4.length:0;
 const impulse=armed&&(!wl.length||a>1.35*avg+2);
 const sustained=wl.length>=2&&a>=.98*(wl.reduce((x,y)=>x+y,0)/wl.length)&&a>=8&&now-last>1100;
 wl.push(a);if(wl.length>8)wl.shift();
 if(impulse||sustained){armed=false;step(d>0?1:-1)}},{passive:false});
let ty=null,tx=0,fired=false;
addEventListener('touchstart',e=>{if(cartOpen())return;ty=e.touches[0].clientY;tx=e.touches[0].clientX;fired=false},{passive:true});
addEventListener('touchmove',e=>{if(cartOpen()||ty===null)return;const dy=ty-e.touches[0].clientY,dx=tx-e.touches[0].clientX;
 if(e.cancelable)e.preventDefault();if(!fired&&Math.abs(dy)>40&&Math.abs(dy)>Math.abs(dx)){fired=true;step(dy>0?1:-1)}},{passive:false});
addEventListener('touchend',()=>{ty=null},{passive:true});
addEventListener('keydown',e=>{if(cartOpen()){if(e.key==='Escape')closeCart();return}
 if(introOn()){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();endIntro()}return}
 const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||(t.tagName==='BUTTON'&&e.key===' ')))return;
 if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();step(1)}else if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();step(-1)}
 else if(e.key==='Home'){e.preventDefault();goTo(0)}else if(e.key==='End'){e.preventDefault();goTo(secs.length-1)}});
tabs.forEach((t,i)=>t.addEventListener('click',()=>goTo(i)));
secs.forEach((s,i)=>{const c=$('.chev',s);c&&c.addEventListener('click',()=>i<secs.length-1?goTo(i+1):goTo(0));
 const r=$('.replay',s);r&&r.addEventListener('click',()=>build(i,true))});
addEventListener('resize',()=>{track_.style.transition='none';place();fit();moveLine();requestAnimationFrame(()=>track_.style.transition='')});

/* ---------- заставка ---------- */
const intro=$('#intro');let introDone=!intro;
function introOn(){return !introDone}
function endIntro(){if(introDone)return;introDone=true;intro.classList.add('out');bar();setTimeout(()=>{intro.remove()},950);setTimeout(()=>build(0),RM?0:350)}
if(intro){const sc=$('.i-sc',intro);bag=[];
 el('div','shadow',sc).style.cssText='left:270px;top:640px;width:460px;height:90px;opacity:.5';
 const g=el('div','',sc);Object.assign(g.style,{position:'absolute',inset:'0'});const bx=500-180,by=250;
 abs(g,'bucketback',bx,by,360);const W=el('div','st',g);abs(g,'bucketfront',bx,by+33,360);
 A(g,[{transform:'translateY(120px) scale(.4)',opacity:0},{transform:'translateY(-14px) scale(1.04)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.9,.3,1)'});
 [[400,268,270,-12,0],[600,262,270,12,1],[500,228,280,0,0],[455,205,200,-20,1],[550,200,200,16,0]].forEach(([x,y,w,r,f],i)=>{const p=at(W,x,y);const im=el('img','',p);im.src='img/p/wings.webp';im.alt='';Object.assign(im.style,{position:'absolute',left:'0',top:'0',width:w+'px',transform:`translate(-50%,-50%) rotate(${r}deg)${f?' scaleX(-1)':''}`,filter:'drop-shadow(0 10px 14px rgba(120,30,0,.35))'});fall(p,{h:600,dx:rnd(-120,120),r0:rnd(-90,90),delay:650+i*200,dur:600})});
 steam(sc,[430,500,570],220,1700);bag=null;
 $('.i-skip',intro).addEventListener('click',endIntro);intro.addEventListener('click',e=>{if(e.target===intro)endIntro()});
 setTimeout(endIntro,3200)}

/* ---------- корзина и заказ ---------- */
const PROD={id:'combo',name:'Комбо Kokoro',price:1300,max:9,desc:'25 крылышек, 1 кг картошки по-деревенски, 3 соуса по 100 г: сырный, барбекю, чесночный'};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const som=n=>n.toLocaleString('ru-RU').replace(/\s/g,' ')+' сом';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let rcpt=null,rcptURL='',lastShared=false;
let qty=Math.min(PROD.max,Math.max(0,+ls.get('kk_cart',0)||0)),view='cart',lastFocus=null;
const cart=$('.cart'),body=$('.c-body',cart),foot=$('.c-foot',cart),head=$('#c-h');
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
function cartOpen(){return cart.classList.contains('on')}
function save(){ls.set('kk_cart',qty);badge()}
function badge(){bar();$$('.cartbtn .cnt').forEach(c=>{c.hidden=!qty;c.textContent=qty});$('.cartbtn').setAttribute('aria-label',qty?`Корзина, комбо: ${qty}`:'Корзина')}
function openCart(v){tEl&&tEl.classList.remove('on');setTimeout(bar,0);view=v||'cart';if(view==='form'&&!qty)view='cart';render();lastFocus=document.activeElement;cart.inert=false;cart.setAttribute('aria-hidden','false');cart.classList.add('on');setTimeout(()=>{const f=$('input,button.x',cart);f&&f.focus()},60);
 if(view==='form')track('begin_checkout',{value:qty*PROD.price,currency:'KGS'})}
function closeCart(){cart.classList.remove('on');cart.setAttribute('aria-hidden','true');cart.inert=true;if(view==='ok')view='cart';bar();lastFocus&&lastFocus.focus&&lastFocus.focus()}
function fly(from){const cb=$('.cartbtn');if(RM||!from||!from.getBoundingClientRect)return 0;const a=from.getBoundingClientRect(),b=cb.getBoundingClientRect();if(!a.width)return 0;
 const f=el('div','fly',document.body);f.innerHTML=`<img src="${S}bucketfront.webp" alt="">`;
 const x0=a.left+a.width/2-32,y0=a.top+a.height/2-32,x1=b.left+b.width/2-32,y1=b.top+b.height/2-32,mx=(x0+x1)/2,my=Math.min(y0,y1)-120;
 f.animate([{transform:`translate(${x0}px,${y0}px) scale(.6)`,opacity:0},{transform:`translate(${x0}px,${y0}px) scale(1.15)`,opacity:1,offset:.12},{transform:`translate(${mx}px,${my}px) scale(1) rotate(-12deg)`,offset:.55},{transform:`translate(${x1}px,${y1}px) scale(.35) rotate(8deg)`,opacity:.9}],{duration:750,easing:'cubic-bezier(.45,0,.3,1)',fill:'forwards'}).onfinish=()=>f.remove();return 700}
function add(n,open,from){qty=Math.min(PROD.max,qty+n);save();track('add_to_cart',{item_id:'combo',quantity:n});nudge();
 const d=fly(from);setTimeout(()=>{$('.cartbtn').classList.remove('bump');void $('.cartbtn').offsetWidth;$('.cartbtn').classList.add('bump')},d);
 if(open)openCart('cart');else toast('<b>Комбо Kokoro</b> в корзине','Оформить')}
let tEl,tT;function toast(h,act){if(!tEl){tEl=el('div','toast',document.body);tEl.setAttribute('role','status')}
 tEl.innerHTML=`<span>${h}</span>`+(act?`<button type="button">${act}</button>`:'');act&&($('button',tEl).onclick=()=>{tEl.classList.remove('on');openCart('form')});
 tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>tEl.classList.remove('on'),3200)}
function lineItem(){return `<div class="ci"><div class="th"><img src="${S}bucketfront.webp" alt=""></div><div><b>${PROD.name}</b><small>${PROD.desc}</small>
 <div class="q"><div><button type="button" data-cq="-1" aria-label="Меньше">−</button><output aria-live="polite">${qty}</output><button type="button" data-cq="1" aria-label="Больше" ${qty>=PROD.max?'disabled':''}>+</button></div><strong>${som(qty*PROD.price)}</strong></div></div></div>`}
function render(){
 if(view==='cart'){head.textContent='Корзина';
  body.innerHTML=qty?lineItem():`<div class="empty"><img src="${S}bucketfront.webp" alt=""><b>Корзина пока пустая</b><p>Добавьте комбо Kokoro: 25 крылышек, картошка и три соуса.</p>${prev()?`<button class="btn ghost again" type="button" data-again>Повторить прошлый заказ · ${prev()} шт.</button>`:''}</div>`;
  foot.innerHTML=qty?`<div class="sum"><span>Итого</span><b>${som(qty*PROD.price)}</b></div>${hoursNote()}<div class="dl">${CLOCK}<span>Доставка по Бишкеку <b>от 1,5 часа</b>, ежедневно 12:00–00:00. Жарим под ваш заказ.</span></div><button class="btn" type="button" data-go="form">Оформить заказ</button>`
   :`<button class="btn" type="button" data-addc>Добавить комбо · 1 300 сом</button>`}
 else if(view==='form'){head.textContent='Оформление';
  const d=ls.get('kk_info',{});
  body.innerHTML=`${lineItem()}<form class="f" novalidate style="margin-top:18px">
  <label>Имя<input name="name" autocomplete="name" required value="${esc(d.name||'')}"></label>
  <label>Телефон<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+996" required value="${esc(d.tel||'')}"></label>
  <div><span class="flbl">Получение</span><div class="pay how"><label><input type="radio" name="how" value="d" checked>Доставка по Бишкеку</label><label><input type="radio" name="how" value="p">Самовывоз</label></div></div>
  <div class="pick-f" hidden><span class="flbl">Откуда заберёте</span><div class="pay"><label><input type="radio" name="spot" value="Турусбекова, ул. Турусбекова, 100/2" checked>Турусбекова, 100/2</label><label><input type="radio" name="spot" value="Кок-Жар, ул. Кок-Жайык, 120а">Кок-Жайык, 120а</label></div></div>
  <div class="addr-f"><label>Адрес доставки (только Бишкек)<input name="addr" autocomplete="street-address" placeholder="Улица, дом" required value="${esc(d.addr||'')}"></label>
  <div class="two"><label>Квартира, подъезд<input name="flat" value="${esc(d.flat||'')}"></label><label>Этаж<input name="floor" inputmode="numeric" value="${esc(d.floor||'')}"></label></div></div>
  <label>Комментарий<textarea name="note" placeholder="Например: позвонить за 10 минут"></textarea></label>
  <div><span style="display:block;font-size:13px;font-weight:600;color:var(--muted);margin-bottom:6px">Оплата</span><div class="pay"><label><input type="radio" name="pay" value="Наличными" checked>Наличными при получении</label><label><input type="radio" name="pay" value="QR / перевод MBANK">QR или MBANK</label></div></div>
  <div class="qrpay" hidden>${qrBlock()}</div>
  <label class="agree"><input type="checkbox" name="agree" checked><span>Согласен(на) с <a href="privacy.html" target="_blank">политикой конфиденциальности</a></span></label>${hoursNote()}<div class="dl">${CLOCK}<span>Доставим по Бишкеку <b>от 1,5 часа</b> после подтверждения. Мы перезвоним.</span></div></form>`;
  foot.innerHTML=`<div class="sum"><span>К оплате</span><b>${som(qty*PROD.price)}</b></div><div class="err" role="alert"></div><button class="btn" type="button" data-send>Подтвердить заказ</button>`;body.insertAdjacentHTML('afterbegin','<button type="button" data-go="cart" style="color:var(--muted);font-size:14px;margin-bottom:12px">← Назад в корзину</button>')}
 else{head.textContent='Заказ принят';const o=ls.get('kk_last',{});
  body.innerHTML=`<div class="ok"><div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div><h3>Спасибо, ${esc(o.name||'')}!</h3>${(o.pay||'').startsWith('QR')?`${rcpt?`<img class="rc-ok" src="${rcptURL}" alt="Ваш чек">`:''}<p>${navigator.canShare&&rcpt?`Последний шаг: в открывшемся окне выберите <b>WhatsApp</b> и чат <b>Kokoro Chicken (${CFG.pay.tel})</b>. Чек и заказ уйдут вместе. Окно не открылось? Нажмите «Отправить чек и заказ».`:`Последний шаг: в WhatsApp отправьте заказ и <b>прикрепите этот чек</b> (скрепка, затем фото).`} Как только увидим оплату, начнём жарить. Доставим <b>от 1,5 часа</b>.</p>`:`<p>Мы позвоним на ${esc(o.tel||'')}, чтобы подтвердить заказ. Доставим <b>от 1,5 часа</b>.</p>`}<span class="num">Заказ № ${esc(o.num||'')}</span></div>`;
  const qrOk=(o.pay||'').startsWith('QR')&&rcpt&&navigator.canShare;
  foot.innerHTML=`${qrOk?`<button class="btn" type="button" data-share>Отправить чек и заказ</button>`:''}${CFG.wa?`<a class="btn${qrOk?' ghost':''}" href="${waLink(o)}" target="_blank" rel="noopener">${qrOk?'Открыть чат в WhatsApp':'Отправить заказ в WhatsApp'}</a>`:''}<button class="btn ghost" type="button" data-close>Готово</button>`}
 badge()}
function prev(){const o=ls.get('kk_last',null);return o&&o.qty?Math.min(PROD.max,+o.qty||0):0}
function openNow(){try{const h=+new Intl.DateTimeFormat('en-GB',{hour:'numeric',hourCycle:'h23',timeZone:'Asia/Bishkek'}).format(new Date());return h>=12}catch(_){return true}}
function hoursNote(){return openNow()?'':`<div class="dl closed">${CLOCK}<span>Сейчас мы закрыты. Работаем <b>с 12:00 до 00:00</b>: заказ примем к открытию.</span></div>`}
function qrBlock(){return `<img src="${CFG.pay.qr}" alt="QR-код для оплаты через MBANK или ELQR" width="280"><p>1. Отсканируйте QR в любом банковском приложении Кыргызстана и переведите <b>${som(qty*PROD.price)}</b>.<br>Получатель: <b>${CFG.pay.name}</b>, MBANK <b style="white-space:nowrap">${CFG.pay.tel}</b>.<br>2. Сделайте скриншот чека в MBANK и прикрепите его ниже.<br>3. Нажмите «Я оплатил»: заказ и чек уйдут нам в WhatsApp.</p>
 <label class="rcpt${rcpt?' has':''}"><input type="file" name="rcpt" accept="image/*"><span class="rc-b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5 12.6 20a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg><span>${rcpt?'Чек прикреплён · заменить':'Прикрепить чек из MBANK'}</span></span><img class="rc-p" alt="Чек об оплате" ${rcpt?`src="${rcptURL}"`:'hidden'}></label>`}
function warn(h,t){let w=$('.warn',cart);if(!w){w=el('div','warn',$('.cart-panel',cart));w.setAttribute('role','alertdialog');w.setAttribute('aria-modal','true')}
 w.innerHTML=`<div class="w-box"><div class="w-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4.5M12 17.5v.01"/></svg></div><h4>${h}</h4><p>${t}</p><button class="btn" type="button" data-pick>Прикрепить чек</button><button class="btn ghost" type="button" data-wclose>Понятно</button></div>`;
 w.classList.add('on');setTimeout(()=>{const b=$('[data-pick]',w);b&&b.focus()},50)}
function shareRcpt(o){if(!rcpt||!navigator.canShare)return false;const f=new File([rcpt],`chek-${o.num}.${(rcpt.type.split('/')[1]||'jpg').replace('jpeg','jpg')}`,{type:rcpt.type||'image/jpeg'});
 if(!navigator.canShare({files:[f]}))return false;navigator.share({files:[f],text:o.text}).catch(()=>{});return true}
function waLink(o){return 'https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(o.text||'')}
function send(){const f=$('.f',body),err=$('.err',foot);let bad=null;
 $$('input[required]',f).filter(i=>!i.closest('[hidden]')).forEach(i=>{const v=i.value.trim(),ok=i.name==='tel'?v.replace(/\D/g,'').length>=9:v.length>=2;i.classList.toggle('bad',!ok);if(!ok&&!bad)bad=i});
 if(bad){err.textContent=bad.name==='tel'?'Укажите номер телефона полностью':bad.name==='addr'?'Укажите адрес в Бишкеке':'Укажите имя';bad.focus();return}
 if(!f.agree.checked){err.textContent='Нужно согласие с политикой конфиденциальности';return}
 if(f.pay.value.startsWith('QR')&&!rcpt){err.textContent='Прикрепите чек об оплате';const r=$('.rcpt',f);r&&(r.classList.add('bad'),r.scrollIntoView({block:'center',behavior:'smooth'}));warn('Без чека заказ не отправить','Прикрепите чек об оплате: <b>скриншот из MBANK</b> или <b>фото настоящего чека</b>. Без чека мы не сможем проверить оплату.');return}
 const v=Object.fromEntries(new FormData(f));ls.set('kk_info',{name:v.name,tel:v.tel,addr:v.addr,flat:v.flat,floor:v.floor});
 const num='K-'+String(Date.now()).slice(-5);const qrPay=(v.pay||'').startsWith('QR');
 const text=`Заказ ${num} с сайта Kokoro Chicken\n${PROD.name} × ${qty} = ${som(qty*PROD.price)}\n(${PROD.desc})\n\nИмя: ${v.name}\nТелефон: ${v.tel}\n${v.how==='p'?`Самовывоз: ${v.spot}`:`Доставка по Бишкеку: ${v.addr}${v.flat?', кв./подъезд '+v.flat:''}${v.floor?', этаж '+v.floor:''}`}\nОплата: ${qrPay?`QR MBANK. Оплатил(а) ${som(qty*PROD.price)}, чек из MBANK прикладываю`:'наличными при получении'}${v.note?'\nКомментарий: '+v.note:''}`;
 const o={num,qty,name:v.name,tel:v.tel,text,total:qty*PROD.price,pay:v.pay,at:new Date().toISOString()};
 ls.set('kk_last',Object.assign({},o,{shared:undefined}));const all=ls.get('kk_orders',[]);all.push(o);ls.set('kk_orders',all.slice(-20));
 track('purchase',{transaction_id:num,value:o.total,currency:'KGS'});
 lastShared=qrPay&&shareRcpt(o);
 if(!lastShared&&CFG.wa){try{window.open(waLink(o),'_blank')}catch(_){}}
 qty=0;save();view='ok';render();burst()}
cart.addEventListener('click',e=>{const t=e.target.closest('button,[data-close]');if(!t)return;
 if(t.matches('[data-close]')){closeCart();return}
 if(t.dataset.cq){qty=Math.max(0,Math.min(PROD.max,qty+ +t.dataset.cq));save();render();return}
 if(t.dataset.go){view=t.dataset.go;render();return}
 if(t.matches('[data-addc]')){add(1,false,t);render();return}
 if(t.matches('[data-again]')){qty=prev();save();view='form';render();return}
 if(t.matches('[data-send]'))send();
 if(t.matches('[data-pick],[data-wclose]')){const w=$('.warn',cart);w&&w.classList.remove('on');if(t.matches('[data-pick]')){const i=$('input[name=rcpt]',cart);i&&i.click()}return}
 if(t.matches('[data-share]'))shareRcpt(ls.get('kk_last',{}))});
cart.addEventListener('change',e=>{if(e.target.name==='rcpt'){const fl=e.target.files&&e.target.files[0],l=e.target.closest('.rcpt'),err=$('.err',foot);
  if(!fl)return;if(!/^image\//.test(fl.type)||fl.size>15e6){e.target.value='';warn(fl.size>15e6?'Файл слишком большой':'Это не фото чека',fl.size>15e6?'Выберите картинку до 15 МБ: скриншот из MBANK или фото чека.':'Можно прикрепить только картинку: <b>скриншот из MBANK</b> или <b>фото настоящего чека</b>.');return}
  rcptURL&&URL.revokeObjectURL(rcptURL);rcpt=fl;rcptURL=URL.createObjectURL(fl);const im=$('.rc-p',l);im.src=rcptURL;im.hidden=false;
  l.classList.add('has');l.classList.remove('bad');$('.rc-b span',l).textContent='Чек прикреплён · заменить';err&&(err.textContent='');return}
 if(e.target.name==='how'){const p=e.target.value==='p';$('.pick-f',cart).hidden=!p;$('.addr-f',cart).hidden=p;return}
 if(e.target.name==='pay'){const qr=e.target.value.startsWith('QR'),q=$('.qrpay',cart),b=$('[data-send]',cart);if(q)q.hidden=!qr;if(b)b.textContent=qr?'Я оплатил, отправить заказ':'Подтвердить заказ'}});
$$('[data-cart]').forEach(b=>b.addEventListener('click',()=>openCart('cart')));
$$('[data-checkout],[data-mbar]').forEach(b=>b.addEventListener('click',()=>{if(!qty)add(1,false);openCart(b.matches('[data-mbar]')&&qty>1?'cart':'form')}));
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>{if(!qty)add(1,false);openCart('cart')}));
const out=$('.s4 .step output');let sq=1;
$$('.s4 .step button').forEach(b=>b.addEventListener('click',()=>{sq=Math.max(1,Math.min(9,sq+ +b.dataset.q));out.textContent=sq}));
$('[data-add-step]').addEventListener('click',e=>{add(sq,false,e.currentTarget)});

/* ---------- салют после заказа ---------- */
function burst(){if(RM)return;const b=$('.ok .tick',cart),r=b?b.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
 const cx=r.left+r.width/2,cy=r.top+r.height/2,C=['#ff5a0a','#ffb020','#fff3e4','#ff8a3d','#ffd166'];
 for(let i=0;i<46;i++){const p=el('div','burst',document.body),a=Math.random()*Math.PI*2,v=rnd(110,320),dx=Math.cos(a)*v,dy=Math.sin(a)*v-120;
  p.style.background=C[i%C.length];if(i%3===0)p.style.borderRadius='50%';
  p.animate([{transform:`translate(${cx}px,${cy}px) rotate(0) scale(1)`,opacity:1},{transform:`translate(${cx+dx}px,${cy+dy+260}px) rotate(${rnd(-540,540)}deg) scale(.6)`,opacity:0}],{duration:rnd(1100,1700),easing:'cubic-bezier(.15,.7,.4,1)',delay:rnd(0,120),fill:'forwards'}).onfinish=()=>p.remove()}}

/* ---------- нижняя панель на телефоне ---------- */
function bar(){const mb=$('.mbar'),mbb=$('[data-mbar]');if(!mb)return;let off;try{off=!introDone||cartOpen()||idx===3}catch(_){return}
 mb.classList.toggle('off',off);document.body.classList.toggle('bar',!off);mbb.textContent=qty?`Оформить · ${qty}`:'Заказать'}

/* ---------- мягкое напоминание о корзине ---------- */
let idleT,nudged=false;
function nudge(){clearTimeout(idleT);if(nudged||!qty)return;idleT=setTimeout(()=>{if(qty&&!cartOpen()&&!document.hidden){nudged=true;toast(`Комбо ждёт в корзине: <b>${som(qty*PROD.price)}</b>`,'Оформить')}},40000)}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,nudge,{passive:true}));

/* ---------- старт ---------- */
place();fit();badge();secs.forEach((s,k)=>{s.inert=k!==0;s.setAttribute('aria-hidden',k!==0)});
moveLine();document.fonts&&document.fonts.ready.then(()=>{moveLine();fit()});
if(!intro)build(0);
tick();bar();nudge();
window.__menu={goTo,step,build,get idx(){return idx},endIntro};
})();
