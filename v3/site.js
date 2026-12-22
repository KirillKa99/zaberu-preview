'use strict';
const $=q=>document.querySelector(q);
const menu=$('#navigation'), toggle=$('.toggle');
function showMenu(open) {
 menu.hidden=!open;
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
}
toggle.addEventListener('click',()=>showMenu(menu.hidden));
document.addEventListener('click',event=>{if(!toggle.contains(event.target))showMenu(false)});
document.addEventListener('focusin',event=>{if(!toggle.contains(event.target)&&!menu.contains(event.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){showMenu(false);toggle.focus()}});
window.addEventListener('pageshow',()=>showMenu(false));
document.documentElement.classList.add('nav-ready');
function anchorDetails(){
 const id=location.hash.slice(1);
 if((id==='rates'||id==='schedules')&&document.getElementById(id))document.getElementById(id).open=true;
}
window.addEventListener('hashchange',anchorDetails);
anchorDetails();
const cap=document.querySelector('.cap');
function fit(){
 const big=parseFloat(getComputedStyle(document.querySelector('.cap .tg')).fontSize)>21||parseFloat(getComputedStyle(document.body).fontSize)>23;
 document.documentElement.classList.toggle('magnify',big);
}
if('ResizeObserver' in window)new ResizeObserver(fit).observe(document.querySelector('.cap .tg'));
fit();
if($('.calc')){
 const modes=[...document.querySelectorAll('input[name=mode]')], visits=[...document.querySelectorAll('input[name=visits]')];
 const rows=[...document.querySelectorAll('#rates tbody tr')], more=$('#more'),less=$('#less');
 const button=$('.checkout'), form=button.href, standardTip=$('#tip').textContent;
 let count=1;
 const selected=arr=>arr.find(f=>f.checked).value;
 const save=()=>{try{sessionStorage.setItem('zaberu-v3',JSON.stringify({count,mode:selected(modes),n:selected(visits)}))}catch{}};
 try{
  const old=JSON.parse(sessionStorage.getItem('zaberu-v3'));
  if(old){
   if(Number.isInteger(old.count)&&old.count>0&&old.count<=rows.length)count=old.count;
   for(const f of modes)if(f.value===old.mode)f.checked=true;
   for(const f of visits)if(f.value===old.n)f.checked=true;
  }
 }catch{}
 function calculate(){
  const mode=selected(modes);
  modes.forEach(f=>$('#'+f.value).hidden=f.value!==mode);
  const isBig=mode==='big',isPlan=mode==='plan';
  let info,price;
  if(isPlan){
   const n=selected(visits), cells=$('#schedules tr[data-visits="'+n+'"]').cells;
   $('#frequency').textContent=cells[1].textContent;
   $('#days').textContent=n==='4'?'День недели выбираете вы':'От 1 до 3 мешков за визит';
   info=cells[0].textContent+', '+cells[1].textContent+'. '+$('#days').textContent;
   price=cells[2].textContent;
  } else if(isBig) {
   info='Крупный мусор, по согласованию';price='от 1 000 ₽';
  } else {
   const cells=rows[count-1].cells;
   less.disabled=count===1;more.disabled=count===rows.length;
   $('#count').textContent=cells[0].textContent;
   $('#weight').textContent=cells[1].textContent;
   const bag=$('.bags img');
   while(bag.parentElement.childElementCount<count)bag.parentElement.append(bag.cloneNode());
   while(bag.parentElement.childElementCount>count)bag.parentElement.lastElementChild.remove();
   $('.bags').style.setProperty('--count',count);
   $('#limit').textContent=more.disabled?'Больше девяти мешков? Позвоните нам.':'До 5 кг и 100 л в каждом мешке';
   info=cells[0].textContent+', '+cells[1].textContent;price=cells[2].textContent;
  }
  $('#per').textContent=isPlan?'За подписку':'За вынос';
  $('#amount').textContent=price;
  button.href=isBig?$('#faq a[href*="whatsapp"]').href:form;
  button.querySelector('span').textContent=isBig?'Написать в WhatsApp':'Оформить заказ';
  $('#tip').textContent=isBig?'Ответим с 9:00 до 21:00 по Москве.':standardTip;
  $('#live').textContent=info+'. '+price+'.';
  save();
 }
 for(const f of modes.concat(visits))f.addEventListener('change',calculate);
 less.addEventListener('click',()=>{if(count>1)count--;calculate();if(less.disabled)more.focus({preventScroll:true})});
 more.addEventListener('click',()=>{if(count<rows.length)count++;calculate();if(more.disabled)less.focus({preventScroll:true})});
 calculate(); document.documentElement.classList.add("quote-ready"); window.addEventListener('pageshow',calculate);
}
if($('.tiger')){
 const btn=$('.tiger'),movie=btn.querySelector('video'),still=btn.querySelector('img'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 
 let wants=!reduced.matches,visible=true,ready=false,useMovie=!!movie.canPlayType('video/webm; codecs="vp9"'),animated;
 btn.hidden=false;
 function label(){
  const s=wants?'Остановить анимацию':'Включить анимацию';
  btn.setAttribute('aria-label',s+' тигрёнка');$('.motion-hint').textContent=s;
 }
 function fallback(){
  if(!useMovie)return;
  useMovie=false;movie.pause();btn.classList.remove('moving');
  movie.removeAttribute('src');movie.load();sync();
 }
 function sync(){
  label();
  if(!wants||!visible||document.hidden){
   if(useMovie)movie.pause();
   else if(animated)animated.hidden=true;
   if(reduced.matches&&!wants)btn.classList.remove('moving');
   return;
  }
  if(!useMovie){
   if(!animated){
    animated=new Image();
    animated.className='loop';
    animated.alt='';
    animated.onload=()=>btn.classList.add('can-fallback');
    animated.onerror=()=>{animated.remove();animated=null;btn.disabled=true;btn.setAttribute('aria-label','Тигрёнок ЗаБеру');btn.classList.remove('can-fallback')};
    btn.append( animated );animated.src='./tiger-loop.webp';
   }
   animated.hidden=false;return;
  }
  if(!movie.getAttribute('src')){movie.muted=true;movie.src='./tiger.webm'}
  movie.play().catch(e=>{if(e.name!=='AbortError'&&useMovie)fallback()});
 }
 movie.addEventListener('error',fallback);
 function onFrame(){
  if(!useMovie)return;
  if(!ready){
   try{
    const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    c.drawImage(movie,0,0,1,1,0,0,1,1);
    if(c.getImageData(0,0,1,1).data[3]>15){fallback();return}
    ready=true;
   }catch{fallback();return}
  }
  if(wants)btn.classList.add('moving');
 }
 movie.addEventListener('playing',()=>{
  if(ready||!movie.requestVideoFrameCallback)onFrame();
  else movie.requestVideoFrameCallback(onFrame);
 });
 btn.addEventListener('click',()=>{wants=!wants;sync()});
 reduced.addEventListener('change',()=>{wants=!reduced.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[0].isIntersecting;sync()}).observe(btn);
 sync();
}