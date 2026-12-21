'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const checkout = $('#checkout');
const tiers = {once: [0,350,400,450,550,850,1050,1250,1400,1600],sub: {4:1400,10:3500,15:5250,22:7700,30:10500}};
const rub = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0₽';
const bagName = n => n+' '+(n===1?'мешок':n<=4?'мешка':'мешков');
let bags=1, mode='once', count=4;
try {
  const saved=JSON.parse(sessionStorage.getItem('zaberu-selection'));
  if(saved){
    if(['once','sub','big'].includes(saved.mode)) mode=saved.mode;
    if(Number.isInteger(saved.bags) && saved.bags>=1 && saved.bags<=9) bags=saved.bags;
    if([4,10,15,22,30].includes(saved.count)) count=saved.count;
  }
} catch {}
function render(){
  const single=mode==='once', recurring=mode==='sub';
  const cost=single?rub(tiers.once[bags]):recurring?'от '+rub(tiers.sub[count]):'от '+rub(1000);
  $$('.modes button').forEach(btn=>{
    const active=btn.dataset.mode===mode;
    btn.setAttribute('aria-pressed',String(active));
    $('#'+btn.dataset.mode).hidden=!active;
  });
  $('#bags').textContent=bagName(bags);
  $('#weight').textContent='До '+(bags*5)+' кг';
  $('#minusOne').setAttribute('aria-disabled',String(bags===1));
  $('#plusOne').setAttribute('aria-disabled',String(bags===9));
  $('input[name="count"][value="'+count+'"]').checked=true;
  $('#unit').textContent=single?'За вынос':recurring?'За подписку':'По договорённости';
  $('#amount').textContent=cost;
  $('#order span').textContent=mode==='big'?'Уточнить цену':'Оформить заказ';
  const note=$('#note');
  note.hidden=mode==='big';
  if(recurring || (single && bags===9)){
    const phone=document.createElement('a');
    phone.href='tel:+79773005397';
    phone.textContent='+7 977 300-53-97';
    const message=recurring
      ? 'В форме заказа указано от 1 до 3 мешков за вынос. Если мешков больше, позвоните оператору '
      : 'Больше девяти мешков? Уточните стоимость у оператора по номеру ';
    note.replaceChildren(message,phone,'.');
  }else{
    note.textContent=single?'Один мешок — до 5 кг. Если он тяжелее, разделите содержимое на несколько пакетов.':'';
  }
  const title=single?'Разовый вынос':recurring?'Подписка':'Крупный мусор';
  const desc=single?bagName(bags)+', до '+bags*5+' кг':recurring?count+(count===4||count===22?' выноса':' выносов'):'Индивидуальный расчёт';
  $('#selected').textContent=title+' — '+cost+'\n'+desc;
  $('#checkoutTitle').textContent=mode==='big'?'Уточнить цену':'Ваш вынос';
  $('#handoff').textContent=mode==='big'?'Напишите оператору в WhatsApp, что нужно вынести. Приложите фото, чтобы уточнить цену и время.':'Продолжите на сайте ЗаБеру или в боте. Выберите этот тариф ещё раз, укажите адрес и время. До подтверждения заказа проверьте итоговую сумму.';
  $('#official').href=mode==='big'?'https://api.whatsapp.com/send?phone=79773005397&text='+encodeURIComponent('Здравствуйте! Хочу уточнить стоимость выноса крупного мусора.'):'https://zaberu77.ru/oformit-zakaz/';
  $('#official span').textContent=mode==='big'?'Написать в WhatsApp':'Перейти к оформлению';
  $('#bot-links').hidden=mode==='big';
  try {sessionStorage.setItem('zaberu-selection',JSON.stringify({bags,mode,count}));} catch {}
}
$$('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{mode=btn.dataset.mode;render()}));
$$('input[name="count"]').forEach(r=>r.addEventListener('change',()=>{count=Number(r.value);render()}));
$('#minusOne').addEventListener('click',()=>{if(bags>1){bags--;render()}});
$('#plusOne').addEventListener('click',()=>{if(bags<9){bags++;render()}});
render();
$('.price-link').addEventListener('click',()=>{bags=1;mode='once';render()});
$('#order').addEventListener('click',()=>{$('#copied').textContent='';checkout.showModal()});
checkout.addEventListener('click',ev=>{
  if(ev.target!==checkout)return;
  const r=checkout.getBoundingClientRect();
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)checkout.close();
});
checkout.addEventListener('close',()=>$('#order').focus({preventScroll:true}));
$('#copy').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText($('#selected').textContent);
    $('#copied').textContent='Расчёт скопирован';
  }catch{
    const range=document.createRange();range.selectNodeContents($('#selected'));
    window.getSelection().removeAllRanges();window.getSelection().addRange(range);
    $('#copied').textContent='Скопируйте выделенный текст вручную';
  }
});
const menu=$('.menu'),nav=$('#nav');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>{
  const opening=!nav.classList.contains('open');
  setMenu(opening);
  if(opening)nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)});
matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));

const video=$('#tiger'), motion=$('#motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let enabled=!reduced.matches&&!navigator.connection?.saveData, visible=true;
function indicator(on){
  motion.classList.toggle('playing',on);
  motion.setAttribute('aria-label',on?'Приостановить анимацию':'Включить анимацию');
  $('.stage').classList.toggle('still',!on);
}
function syncMotion(){
  if(!enabled||document.hidden||!visible){video.pause();indicator(false);return}
  if(!video.hasAttribute('src'))video.src='./tiger.mp4';
  video.muted=true;
  video.play().catch(err=>{if(err.name!=='AbortError'){enabled=false;indicator(false)}});
}
video.addEventListener('playing',()=>indicator(true));
video.addEventListener('pause',()=>indicator(false));
video.addEventListener('error',()=>{indicator(false);motion.hidden=true;video.removeAttribute('src');video.load()});
motion.addEventListener('click',()=>{enabled=video.paused;syncMotion()});
reduced.addEventListener('change',e=>{enabled=!e.matches;syncMotion()});
document.addEventListener('visibilitychange',syncMotion);
indicator(false);
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncMotion()},{threshold:0}).observe(video);
}else syncMotion();

