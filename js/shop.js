// Магазин: корзина, подсказки поиска, недавно смотрели, увеличение фото, «поделиться», кнопка наверх.
(()=>{
const T=window.TS||{},CFG=T.CFG||{promos:{},wa:''},P=window.TSP||[],BY={};P.forEach(p=>BY[p.s]=p);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const som=n=>n.toLocaleString('ru-RU').replace(/\s/g,' ')+' сом';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const track=T.track||(()=>{});
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';

/* ---------- уведомление ---------- */
let toastEl,toastT;
function toast(html,act){if(!toastEl){toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.append(toastEl)}
 toastEl.innerHTML=html+(act?`<button type="button">${act}</button>`:'');if(act)toastEl.querySelector('button').onclick=()=>{hideToast();openCart()};
 toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(hideToast,3200)}
function hideToast(){toastEl&&toastEl.classList.remove('on')}

/* ---------- корзина ---------- */
let cart=ls.get('ts_cart',{});for(const k in cart)if(!BY[k]||!(cart[k]>0))delete cart[k];
const save=()=>{ls.set('ts_cart',cart);render()};
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
function add(slug,silent){const p=BY[slug];if(!p)return false;const n=cart[slug]||0;
 if(n>=p.m){if(!silent)toast(`<b>${esc(p.n)}</b> уже в корзине. В наличии ${p.m} шт.`,'Корзина');return false}
 cart[slug]=n+1;save();track('add_to_cart',{item_id:slug});
 if(!silent)toast(`<img src="img/${p.i}" alt=""><span><b>${esc(p.n)}</b>добавлено в корзину</span>`,'Оформить');
 bump();return true}
function bump(){$$('.cartbtn').forEach(b=>{b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')})}

const drawer=document.createElement('aside');drawer.className='cart';drawer.setAttribute('aria-label','Корзина');drawer.setAttribute('aria-hidden','true');drawer.inert=true;
drawer.innerHTML=`<div class="cart-bg" data-close></div><div class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-h">
<div class="cart-top"><h3 id="cart-h">Корзина <span class="cart-n"></span></h3><button class="x" type="button" data-close aria-label="Закрыть корзину">×</button></div>
<div class="cart-body" data-lenis-prevent><div class="cart-list"></div>
<div class="cart-empty"><div class="ce-ico">${BAG}</div><b>Корзина пока пустая</b><p>Добавьте клавиатуру, мышку или коврик, а заказ оформим одной заявкой в WhatsApp.</p><a class="btn" href="index.html#catalog" data-close>В каталог</a></div>
<form class="cart-form" novalidate><label>Имя<input name="name" autocomplete="name" required></label><label>Телефон<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+996" required></label>
<label>Промокод<span class="promo"><input name="promo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Если есть"><b class="promo-st" aria-live="polite"></b></span></label>
<label class="check"><input type="checkbox" name="agree" checked> <span>Согласен(на) с <a href="privacy.html">политикой конфиденциальности</a></span></label></form></div>
<div class="cart-foot"><div class="cart-sum"></div><div class="err" role="alert"></div><button class="btn cart-go" type="button">Оформить заказ в WhatsApp</button><p class="small">Подтвердим наличие и ответим за 2 часа. Оплата и доставка по договорённости.</p></div></div>`;
document.body.append(drawer);
const list=$('.cart-list',drawer),form=$('.cart-form',drawer),pin=form.promo,pst=$('.promo-st',drawer);
const promos={};for(const k in CFG.promos)promos[k.toUpperCase()]=CFG.promos[k];
try{pin.value=(sessionStorage.getItem('ts_promo')||'').toUpperCase()}catch(e){}
const pct=()=>{const d=promos[pin.value.trim().toUpperCase()],m=d&&String(d).match(/(\d+)\s*%/);return m?+m[1]:0};
function totals(){let sum=0,old=0;for(const k in cart){const p=BY[k];sum+=p.p*cart[k];old+=(p.o||p.p)*cart[k]}const d=pct(),fin=Math.round(sum*(100-d)/100);return{sum,old,d,fin}}
function render(){
 const n=count();$$('.cartbtn .cnt').forEach(c=>{c.hidden=!n;c.textContent=n});
 $$('.cartbtn').forEach(b=>b.setAttribute('aria-label',n?`Открыть корзину, товаров: ${n}`:'Открыть корзину'));
 $$('[data-add]').forEach(b=>{const s=b.dataset.add,inC=cart[s]>0;b.classList.toggle('in',inC);const sp=b.querySelector('span');if(sp)sp.textContent=inC?'В корзине':'В корзину';else b.textContent=inC?'В корзине':'В корзину'});
 $('.cart-n',drawer).textContent=n?`· ${n}`:'';drawer.classList.toggle('empty',!n);
 list.innerHTML=Object.keys(cart).map(k=>{const p=BY[k],q=cart[k];return `<div class="ci" data-s="${k}"><a href="${k}.html"><img src="img/${p.i}" alt=""></a><div class="ci-m"><a href="${k}.html"><b>${esc(p.n)}</b></a><span>${som(p.p)}${p.o?` <s>${som(p.o)}</s>`:''}</span>
 <div class="qty"><button type="button" data-q="-1" aria-label="Меньше">−</button><output aria-live="polite">${q}</output><button type="button" data-q="1" aria-label="Больше" ${q>=p.m?'disabled':''}>+</button>${p.m<9?`<small>в наличии ${p.m} шт.</small>`:''}</div></div>
 <div class="ci-r"><b>${som(p.p*q)}</b><button type="button" class="rm" data-rm aria-label="Удалить ${esc(p.n)}">Удалить</button></div></div>`}).join('');
 const t=totals();
 $('.cart-sum',drawer).innerHTML=n?`${t.old>t.sum?`<div><span>Без скидки</span><s>${som(t.old)}</s></div>`:''}${t.d?`<div><span>Промокод −${t.d}%</span><b class="g">−${som(t.sum-t.fin)}</b></div>`:''}<div class="tot"><span>Итого</span><b>${som(t.fin)}</b></div>`:'';
}
list.addEventListener('click',e=>{const ci=e.target.closest('.ci');if(!ci)return;const s=ci.dataset.s,q=e.target.closest('[data-q]');
 if(q){const v=(cart[s]||0)+(+q.dataset.q);if(v<=0)delete cart[s];else if(v<=BY[s].m)cart[s]=v;save()}
 if(e.target.closest('[data-rm]')){ci.classList.add('out');setTimeout(()=>{delete cart[s];save()},220)}});
pin.addEventListener('input',()=>{if(pin.value!==pin.value.toUpperCase())pin.value=pin.value.toUpperCase();const v=pin.value.trim(),ok=v&&promos[v];
 try{sessionStorage.setItem('ts_promo',v)}catch(e){}
 pin.parentNode.classList.toggle('ok',!!ok);pin.parentNode.classList.toggle('bad',!!(v&&!ok&&v.length>=3));pst.textContent=ok?'✓ '+promos[v]:(v.length>=3?'Такого кода нет':'');render()});
let lastFocus=null;
function openCart(){lastFocus=document.activeElement;drawer.inert=false;drawer.setAttribute('aria-hidden','false');drawer.classList.add('open');document.documentElement.classList.add('cart-lock');T.lenis&&T.lenis.stop();
 pin.dispatchEvent(new Event('input'));setTimeout(()=>$('.x',drawer).focus(),60);track('view_cart')}
function closeCart(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');drawer.inert=true;document.documentElement.classList.remove('cart-lock');T.lenis&&T.lenis.start();lastFocus&&lastFocus.focus&&lastFocus.focus()}
drawer.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeCart()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('open'))closeCart()});
$$('[data-cart-open]').forEach(b=>b.addEventListener('click',openCart));
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){e.preventDefault();e.stopPropagation();if(cart[a.dataset.add]>0&&a.classList.contains('in'))openCart();else add(a.dataset.add);return}
 const set=e.target.closest('[data-add-set]');if(set){e.preventDefault();let k=0;set.dataset.addSet.split(',').forEach(s=>{if(!(cart[s]>0)&&add(s,1))k++});
  toast(k?`<span><b>Сетап в корзине</b>добавлено товаров: ${k}</span>`:'<span><b>Этот сетап уже в корзине</b></span>','Оформить');bump()}
},true);
$('.cart-go',drawer).addEventListener('click',()=>{
 const err=$('.err',drawer),name=form.name.value.trim(),tel=form.tel.value;
 if(name.length<2){err.textContent='Напишите, как к вам обращаться';form.name.focus();return}
 if(tel.replace(/\D/g,'').length<9){err.textContent='Проверьте номер телефона';form.tel.focus();return}
 if(!form.agree.checked){err.textContent='Нужно согласие на обработку данных';return}
 err.textContent='';const t=totals(),pc=pin.value.trim().toUpperCase();
 const lines=Object.keys(cart).map((k,i)=>`${i+1}. ${BY[k].n} × ${cart[k]} = ${som(BY[k].p*cart[k])}`).join('\n');
 const msg=`Заказ с сайта TechShop\nИмя: ${name}\nТелефон: ${tel.trim()}\n\n${lines}\n\nСумма: ${som(t.sum)}${t.d?`\nПромокод: ${pc} (−${t.d}%)\nИтого: ${som(t.fin)}`:''}`;
 try{sessionStorage.setItem('ts_order',msg)}catch(e){}
 track('begin_checkout',{value:t.fin,currency:'KGS'});
 try{window.open('https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg),'_blank')}catch(e){}
 cart={};ls.set('ts_cart',cart);location.href='thanks.html'});
render();

/* ---------- подсказки в поиске ---------- */
$$('form.search').forEach(f=>{const inp=f.q,box=$('.sugg',f);if(!inp||!box)return;let idx=-1;
 const show=()=>{const v=inp.value.trim().toLowerCase();if(!v){box.hidden=true;return}
  const words=v.split(/\s+/),r=P.filter(p=>words.every(w=>p.q.includes(w)||p.n.toLowerCase().includes(w)));idx=-1;
  box.innerHTML=r.length?r.map(p=>`<a role="option" href="${p.s}.html"><img src="img/${p.i}" alt=""><span><b>${esc(p.n)}</b><small>${esc(p.c)}</small></span><em>${som(p.p)}</em></a>`).join('')
   :`<p>Ничего не нашли. <a href="https://wa.me/${CFG.wa}?text=${encodeURIComponent('Здравствуйте! Ищу: '+inp.value.trim())}" target="_blank" rel="noopener">Спросить в WhatsApp</a></p>`;box.hidden=false;box.style.top=innerWidth<=700?(f.getBoundingClientRect().bottom+8)+'px':''};
 inp.addEventListener('input',show);inp.addEventListener('focus',show);
 inp.addEventListener('keydown',e=>{const o=$$('a[role=option]',box);if(!o.length||box.hidden)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();idx=(idx+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;o.forEach((x,i)=>x.classList.toggle('on',i===idx))}
  else if(e.key==='Enter'&&idx>=0){e.preventDefault();location.href=o[idx].href}else if(e.key==='Escape')box.hidden=true});
 document.addEventListener('click',e=>{if(!f.contains(e.target))box.hidden=true});
});

/* ---------- недавно смотрели ---------- */
const main=$('main[data-slug]'),cur=main&&main.dataset.slug;
let rec=ls.get('ts_recent',[]).filter(s=>BY[s]);
if(cur){rec=[cur,...rec.filter(s=>s!==cur)].slice(0,6);ls.set('ts_recent',rec)}
$$('[data-recent]').forEach(sec=>{const items=rec.filter(s=>s!==cur);if(!items.length)return;
 $('.rlist',sec).innerHTML=items.map(s=>{const p=BY[s];return `<a class="rc" href="${s}.html"><img src="img/${p.i}" alt="" loading="lazy"><span><b>${esc(p.n)}</b><em>${som(p.p)}${p.o?` <s>${som(p.o)}</s>`:''}</em></span></a>`}).join('');sec.hidden=false});

/* ---------- фото на весь экран ---------- */
const gal=$$('.gal img');
if(gal.length){const lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Фото товара');lb.hidden=true;
 lb.innerHTML=`<button class="x" type="button" aria-label="Закрыть">×</button>${gal.length>1?'<button class="nav pv" type="button" aria-label="Предыдущее фото">‹</button><button class="nav nx" type="button" aria-label="Следующее фото">›</button>':''}<figure><img alt=""><figcaption></figcaption></figure><div class="dots">${gal.length>1?gal.map(()=>'<i></i>').join(''):''}</div>`;
 document.body.append(lb);let k=0,x0=null;const im=$('figure img',lb),cap=$('figcaption',lb);
 const go=i=>{k=(i+gal.length)%gal.length;im.src=gal[k].src;im.alt=gal[k].alt;cap.textContent=gal[k].alt;$$('.dots i',lb).forEach((d,j)=>d.classList.toggle('on',j===k))};
 const close=()=>{lb.classList.remove('on');setTimeout(()=>lb.hidden=true,250);document.documentElement.classList.remove('cart-lock');T.lenis&&T.lenis.start()};
 gal.forEach((g,i)=>{g.tabIndex=0;g.setAttribute('role','button');g.setAttribute('aria-label','Открыть фото: '+g.alt);
  const o=()=>{go(i);lb.hidden=false;requestAnimationFrame(()=>lb.classList.add('on'));document.documentElement.classList.add('cart-lock');T.lenis&&T.lenis.stop();$('.x',lb).focus()};
  g.addEventListener('click',o);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o()}})});
 lb.addEventListener('click',e=>{if(e.target.closest('.pv'))go(k-1);else if(e.target.closest('.nx'))go(k+1);else if(e.target.closest('.x')||e.target===lb||e.target.tagName==='FIGURE')close()});
 document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(k-1);if(e.key==='ArrowRight')go(k+1)});
 lb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
 lb.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(k+(dx<0?1:-1));x0=null});
}

/* ---------- поделиться ---------- */
$$('[data-share]').forEach(b=>b.addEventListener('click',async()=>{const d={title:document.title,url:location.href.split('#')[0]};
 try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(d.url);toast('<span><b>Ссылка скопирована</b>отправьте её другу</span>')}catch(e){prompt('Скопируйте ссылку',d.url)}}));

/* ---------- наверх ---------- */
const up=document.createElement('button');up.className='totop';up.type='button';up.setAttribute('aria-label','Наверх');up.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
document.body.append(up);
const onS=()=>up.classList.toggle('on',scrollY>innerHeight*1.5);addEventListener('scroll',onS,{passive:true});onS();
up.addEventListener('click',()=>T.lenis?T.lenis.scrollTo(0,{duration:1.4}):scrollTo({top:0,behavior:'smooth'}));
})();
