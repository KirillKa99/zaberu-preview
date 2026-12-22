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
if('ResizeObserver' in window){
 const zoomObserver=new ResizeObserver(fit);
 zoomObserver.observe(document.querySelector('.cap .tg'));
 zoomObserver.observe(document.body);
}
fit();
function accountLinks(){
 let loggedIn=false;
 try{loggedIn=sessionStorage.getItem('zaberu-demo')==='1'}catch{}
 for (const a of document.querySelectorAll('[data-account]')) a.href=loggedIn?'./lk.html':'./avtorizacziya.html';
}
window.addEventListener('pageshow',accountLinks);
accountLinks();
for(const link of document.querySelectorAll('[data-plan]')) link.addEventListener('click',()=>{
 try{
  const choice=JSON.parse(sessionStorage.getItem('zaberu-v3'))||{};
  sessionStorage.setItem('zaberu-v3',JSON.stringify({mode:'plan',count:choice.count||1,n:choice.n||'4'}));
 }catch{}
});
if($('.calc')){
 const modes=[...document.querySelectorAll('input[name=mode]')], visits=[...document.querySelectorAll('input[name=visits]')];
 const rows=[...document.querySelectorAll('#rates tbody tr')], more=$('#more'),less=$('#less');
 const button=$('.checkout'), standardTip=$('#tip').textContent;
 let count=1;
 const selected=arr=>arr.find(f=>f.checked).value;
 const save=()=>{try{sessionStorage.setItem('zaberu-v3',JSON.stringify({count,mode:selected(modes),n:selected(visits)}))}catch{}};
 function restore(){try{
  const old=JSON.parse(sessionStorage.getItem('zaberu-v3'));
  if(old){
   if(Number.isInteger(old.count)&&old.count>0&&old.count<=rows.length)count=old.count;
   for(const f of modes)if(f.value===old.mode)f.checked=true;
   for(const f of visits)if(f.value===old.n)f.checked=true;
  }
 }catch{}}
 restore();
 function calculate(){
  const mode=selected(modes);
  modes.forEach(f=>$('#'+f.value).hidden=f.value!==mode);
  const isBig=mode==='big',isPlan=mode==='plan';
  let info,price;
  if(isPlan){
   const n=selected(visits), cells=$('#schedules tr[data-visits="'+n+'"]').cells;
   $('#frequency').textContent=cells[1].textContent;
   $('#days').textContent=n==='4'?'День выноса можно изменить':'От 1 до 3 мешков за визит';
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
  button.setAttribute('href',isBig?$('#faq a[href*="whatsapp"]').href:'./oformit-zakaz.html');
  button.querySelector('span').textContent=isBig?'Написать в WhatsApp':'Оформить заказ';
  $('#tip').textContent=isBig?'Ответим с 9:00 до 21:00 по Москве.':standardTip;
  $('#live').textContent=info+'. '+price+'.';
  save();
 }
 for(const f of modes.concat(visits))f.addEventListener('change',calculate);
 less.addEventListener('click',()=>{if(count>1)count--;calculate();if(less.disabled)more.focus({preventScroll:true})});
 more.addEventListener('click',()=>{if(count<rows.length)count++;calculate();if(more.disabled)less.focus({preventScroll:true})});
 calculate(); document.documentElement.classList.add("quote-ready"); window.addEventListener('pageshow',()=>{restore();calculate()});
}
if ($('button.tiger')) {
 const btn=$('button.tiger');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const saveData=navigator.connection?.saveData===true;
 const loop=new Image();
 loop.className='loop';
 loop.alt='';
 loop.fetchPriority='low';
 loop.decoding='async';
 loop.draggable=false;
 loop.hidden=true;
 btn.append(loop);
 btn.hidden=false;
 let wants=!reduced.matches&&!saveData, loaded=false, failed=false;
 function syncMotion(){
  if (failed) return;
  const text=wants?'Остановить анимацию':'Включить анимацию';
  btn.setAttribute('aria-label',text+' тигрёнка');
  $('.motion-hint').textContent=text;
  const run=wants;
  if (run && !loop.hasAttribute('src')) loop.src=matchMedia('(min-width: 711px)').matches?'./tiger-hd.webp':'./tiger-loop.webp';
  loop.hidden=!(run && loaded);
  btn.querySelector('.still').hidden=!loop.hidden;
 }
 loop.onload=()=>{loaded=true;syncMotion()};
 loop.onerror=()=>{
  failed=true;
  loop.remove();
  btn.querySelector('.still').hidden=false;
  btn.disabled=true;
  btn.setAttribute('aria-label','Тигрёнок ЗаБеру');
  $('.motion-hint').textContent='';
 };
 btn.addEventListener('click',()=>{wants=!wants;syncMotion()});
 reduced.addEventListener('change',()=>{wants=!reduced.matches&&!saveData;syncMotion()});
 syncMotion();
}
