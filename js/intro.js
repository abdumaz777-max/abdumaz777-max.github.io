// Заставка: тёмный экран с вопросом. После выбора экран уезжает вверх «шторками», и открывается сайт.
(()=>{
const el=document.getElementById('intro');if(!el)return;
const html=document.documentElement;
const lenis=()=>window.__lenis;
const lock=()=>{lenis()&&lenis().stop()};const unlock=()=>{lenis()&&lenis().start()};
setTimeout(lock,0);
function done(go){
 try{sessionStorage.setItem('ts_intro','1')}catch(e){}
 html.classList.remove('intro-on');html.classList.add('intro-reveal');unlock();
 setTimeout(()=>{el.remove();html.classList.remove('intro-reveal')},1700);
 const to=id=>{const t=document.getElementById(id);if(!t)return;lenis()?lenis().scrollTo(t,{offset:id==='keyboards'?0:-110,duration:1.6}):t.scrollIntoView({behavior:'smooth'})};
 if(go==='kb')setTimeout(()=>to('keyboards'),900);
 if(go==='pad'){const b=document.querySelector('[data-f="pad"]');b&&b.click();setTimeout(()=>to('catalog'),900)}
 if(go==='mouse'){const b=document.querySelector('[data-f="mouse"]');b&&b.click()}
}
el.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(!b||el.dataset.run)return;el.dataset.run=1;
 const go=b.dataset.go;
 if(go==='skip'){el.classList.add('out');done(go);return}
 b.classList.add('picked');el.classList.add('run');
 setTimeout(()=>{el.classList.add('wipe');done(go)},420);
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('intro')&&!el.dataset.run){el.dataset.run=1;el.classList.add('out');done('skip')}});
})();
