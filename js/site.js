// Общие настройки сайта. Меняйте номер и ID аналитики здесь.
{
const CFG={
 phone:'+996 559 290 011',        // номер для показа
 wa:'996559290011',               // номер для WhatsApp, только цифры
 ga:'',                           // ID Google Analytics, например G-ABC123XYZ. Пусто = аналитика выключена
 // Промокоды: 'КОД':'что даёт'. Регистр не важен. Ссылка вида сайт/?promo=КОД сама вставит код в заявку.
 promos:{
  'MUSLIM':'скидка 10%'
 }
};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$$('[data-tel]').forEach(a=>{a.href='tel:'+CFG.phone.replace(/\s/g,'');if(!a.dataset.keep)a.textContent=CFG.phone});
$$('[data-wa]').forEach(a=>{a.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(a.dataset.wa||'Здравствуйте! Хочу заказать в TechShop.');a.target='_blank';a.rel='noopener'});
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
if(CFG.ga){const s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+CFG.ga;document.head.append(s);
 window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CFG.ga)}
const track=(n,p)=>{try{window.gtag&&gtag('event',n,p)}catch(e){}};
$$('[data-tel]').forEach(a=>a.addEventListener('click',()=>track('click_call')));
$$('[data-wa]').forEach(a=>a.addEventListener('click',()=>track('click_whatsapp')));

// плавная прокрутка
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis=null;
if(window.Lenis&&!reduce){
 lenis=new Lenis({duration:1.3,wheelMultiplier:.9,smoothWheel:true,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});window.__lenis=lenis;
 const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
 $$('a[href^="#"],a[href^="index.html#"]').forEach(a=>a.addEventListener('click',e=>{
  const id=a.getAttribute('href').split('#')[1];const t=id&&document.getElementById(id);
  if(t&&(a.getAttribute('href').startsWith('#')||/index\.html$|\/$/.test(location.pathname)||location.pathname.endsWith('/'))){e.preventDefault();lenis.scrollTo(t,{offset:-120,duration:1.6})}}));
}
// появление блоков
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.reveal').forEach(el=>io.observe(el));

// каталог: фильтр и поиск
const cards=$$('.grid[data-catalog] .card'),chips=$$('.chips button'),empty=$('.empty');
let cat='all',qs='';
const apply=()=>{let n=0;cards.forEach(c=>{const ok=(cat==='all'||c.dataset.cat===cat)&&(!qs||c.dataset.q.includes(qs));c.hidden=!ok;n+=ok});if(empty)empty.hidden=n>0};
chips.forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.f;chips.forEach(x=>x.setAttribute('aria-pressed',x===b));apply()}));
const sf=$('.search');
if(sf)sf.addEventListener('submit',e=>{
 const v=sf.q.value.trim().toLowerCase();
 if(!cards.length)return; // на других страницах форма уходит на главную
 e.preventDefault();qs=v;apply();const t=$('#catalog');lenis?lenis.scrollTo(t,{offset:-120}):t.scrollIntoView();track('search',{search_term:v})});
const params=new URLSearchParams(location.search);
if(params.get('q')&&cards.length){qs=params.get('q').toLowerCase();if(sf)sf.q.value=params.get('q');apply()}
if(params.get('c')&&cards.length){const b=chips.find(x=>x.dataset.f===params.get('c'));b&&b.click()}

// заявка: форма на странице и быстрый заказ в окне
const dlg=$('#quick');
$$('[data-order]').forEach(b=>b.addEventListener('click',e=>{
 if(!dlg)return;e.preventDefault();const f=$('form',dlg);f.product.value=b.dataset.order||f.product.options[0].value;
 dlg.showModal();setTimeout(()=>f.name.focus(),50)}));
if(dlg){$('.x',dlg).addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})}
$$('form.order').forEach(f=>{
 const p=params.get('p');if(p&&f.product)f.product.value=p;
 f.addEventListener('submit',e=>{
  e.preventDefault();
  const err=$('.err',f),name=f.name.value.trim(),tel=f.tel.value;
  if(name.length<2){err.textContent='Напишите, как к вам обращаться';f.name.focus();return}
  if(tel.replace(/\D/g,'').length<9){err.textContent='Проверьте номер телефона';f.tel.focus();return}
  if(!f.agree.checked){err.textContent='Нужно согласие на обработку данных';return}
  err.textContent='';
  const cm=f.comment?f.comment.value.trim():'';
  const pc=f.promo?f.promo.value.trim().toUpperCase():'',pv=pc&&CFG.promos[pc];
  const pr=withPromo(f);
  const msg=`Заявка с сайта TechShop\nИмя: ${name}\nТелефон: ${tel.trim()}\nТовар: ${f.product.value}${pr?'\nЦена: '+pr.txt:''}${pc?'\nПромокод: '+pc+(pv?' ('+pv+')':''):''}${cm?'\nКомментарий: '+cm:''}`;
  try{sessionStorage.setItem('ts_order',msg)}catch(_){}
  track('generate_lead',{item:f.product.value});
  try{window.open('https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg),'_blank')}catch(_){}
  location.href='thanks.html';
 });
});
// цена выбранного товара с учётом промокода
const som=n=>n.toLocaleString('ru-RU').replace(/\s/g,'\u00a0')+'\u00a0сом';
function withPromo(f){const o=f.product&&f.product.selectedOptions[0],base=o&&+o.dataset.price;if(!base)return null;
 const v=f.promo?f.promo.value.trim().toUpperCase():'',d=v&&CFG.promos[v],m=d&&String(d).match(/(\d+)\s*%/),pct=m?+m[1]:0;
 const fin=Math.round(base*(100-pct)/100);return {base,fin,pct,txt:pct?som(base)+' → '+som(fin)+' с промокодом':som(base)}}
function showSum(f){let el=f.querySelector('.sum');if(!el){el=document.createElement('p');el.className='sum';el.setAttribute('aria-live','polite');f.querySelector('.err').before(el)}
 const r=withPromo(f);el.hidden=!r;if(r)el.innerHTML=r.pct?`Итого: <s>${som(r.base)}</s> <b>${som(r.fin)}</b> <span>−${r.pct}%</span>`:`Итого: <b>${som(r.base)}</b>`}
$$('form.order').forEach(f=>{if(!f.product)return;['change','input'].forEach(ev=>f.addEventListener(ev,()=>showSum(f)));showSum(f)});
if(dlg)$$('[data-order]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>showSum($('form',dlg)),0)));
// промокод: проверка на лету и подстановка из ссылки ?promo=КОД
{const P={};for(const k in CFG.promos)P[k.toUpperCase()]=CFG.promos[k];CFG.promos=P;
 let saved='';try{saved=(params.get('promo')||sessionStorage.getItem('ts_promo')||'').toUpperCase()}catch(_){}
 $$('input[name=promo]').forEach(i=>{const st=i.parentNode.querySelector('.promo-st');
  const chk=()=>{if(i.value!==i.value.toUpperCase())i.value=i.value.toUpperCase();const v=i.value.trim();
   try{sessionStorage.setItem('ts_promo',v)}catch(_){}
   const ok=v&&P[v],known=Object.keys(P).length>0;
   i.parentNode.classList.toggle('ok',!!ok);i.parentNode.classList.toggle('bad',!!(v&&!ok&&known&&v.length>=3));
   st.textContent=ok?'✓ '+P[v]:(v&&known&&v.length>=3?'Такого кода нет':'')};
  if(saved&&!i.value)i.value=saved;i.addEventListener('input',chk);chk()})}
const again=$('#again');
if(again){let m='';try{m=sessionStorage.getItem('ts_order')||''}catch(_){}
 again.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(m||'Здравствуйте! Оставил(а) заявку на сайте TechShop.')}

window.TS={CFG,track,lenis,som};
// подсветка за курсором и лёгкий 3D-наклон карточек (только мышь)
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.querySelectorAll('.card,.case,.ctile').forEach(el=>{
  const tilt=el.classList.contains('card');if(tilt)el.classList.add('tilt');
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   el.style.setProperty('--mx',(x*100).toFixed(1)+'%');el.style.setProperty('--my',(y*100).toFixed(1)+'%');
   if(tilt)el.style.transform=`perspective(900px) rotateX(${((.5-y)*6).toFixed(2)}deg) rotateY(${((x-.5)*7).toFixed(2)}deg) translateY(-4px)`});
  el.addEventListener('pointerleave',()=>{if(tilt)el.style.transform=''});
 });
}
}
// Ночной режим: кнопка в шапке, выбор запоминается
(()=>{const h=document.documentElement,b=document.querySelectorAll('[data-theme-toggle]');
const set=(t,save)=>{h.dataset.theme=t;b.forEach(x=>{x.setAttribute('aria-pressed',t==='dark');x.setAttribute('aria-label',t==='dark'?'Включить дневной режим':'Включить ночной режим');x.title=t==='dark'?'Дневной режим':'Ночной режим'});
 if(save)try{localStorage.setItem('ts_theme',t)}catch(e){}};
set(h.dataset.theme==='dark'?'dark':'light');
b.forEach(x=>x.addEventListener('click',()=>{h.classList.add('theme-anim');set(h.dataset.theme==='dark'?'light':'dark',true);setTimeout(()=>h.classList.remove('theme-anim'),500)}));
})();
