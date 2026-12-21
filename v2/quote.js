(() => {
  'use strict';
  const cost = document.querySelector('#cost');
  const dialog = document.querySelector('#checkout');
  const field = selector => cost.querySelector(selector);
  const inside = selector => dialog.querySelector(selector);
  const choices = [...cost.querySelectorAll('input[name="quote-mode"]')];
  const visits = [...cost.querySelectorAll('input[name="count"]')];
  const once = [350, 400, 450, 550, 850, 1050, 1250, 1400, 1600];
  const sub = {4:1400, 10:3500, 15:5250, 22:7700, 30:10500};
  const storageKey = 'zaberu-v2-selection';
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const pictogram = field('.quote-pictogram');
  const bagIcon = pictogram.firstElementChild;
  const order = field('#order');
  const selected = inside('#selected');
  const copied = inside('#copied');
  const official = inside('#official');
  const rub = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽';
  const isMode = value => choices.some(input => input.value === value);
  let mode = 'once', bags = 1, count = 4;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved) {
      if (isMode(saved.mode)) mode = saved.mode;
      if (Number.isInteger(saved.bags) && saved.bags >= 1 && saved.bags <= once.length) bags = saved.bags;
      if (Number.isInteger(saved.count) && Object.hasOwn(sub, saved.count)) count = saved.count;
    }
  } catch { /* The calculator is usable even if session storage is disabled. */ }

  function showBags(animate) {
    while (pictogram.childElementCount < bags) {
      const icon = bagIcon.cloneNode(true);
      pictogram.append(icon);
      if (animate && !preference.matches && icon.animate) {
        icon.animate([{opacity:0,transform:'translateY(-7px) scale(.8)'}, {opacity:1}], {
          duration:210, easing:'cubic-bezier(.2,.72,.24,1)'
        });
      }
    }
    while (pictogram.childElementCount > bags) pictogram.lastElementChild.remove();
  }

  function render(animate = false) {
    const single = mode === 'once', recurring = mode === 'sub', large = mode === 'big';
    const price = single ? rub(once[bags-1]) : 'от ' + rub(recurring ? sub[count] : 1000);
    const label = bags + (bags === 1 ? ' мешок' : bags <= 4 ? ' мешка' : ' мешков');
    const unit = recurring ? 'За подписку' : 'За вынос';
    const amount = field('#amount');
    for (const radio of choices) {
      radio.checked = radio.value === mode;
      field('#'+radio.value).hidden = !radio.checked;
    }
    for (const radio of visits) radio.checked = Number(radio.value) === count;
    field('#bags').textContent = label;
    field('#weight').textContent = 'До ' + bags * 5 + ' кг';
    field('#minusOne').setAttribute('aria-disabled', String(bags === 1));
    field('#plusOne').setAttribute('aria-disabled', String(bags === once.length));
    field('#quote-max').hidden = bags < once.length;
    field('#quote-limit').hidden = bags === once.length;
    showBags(animate);
    field('#unit').textContent = unit;
    amount.textContent = price;
    if (animate && !preference.matches && amount.animate) {
      amount.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{
        duration:170, easing:'cubic-bezier(.2,.72,.24,1)'
      });
    }
    order.querySelector('span').textContent = large ? 'Уточнить цену' : 'Оформить заказ';
    const service = single ? 'Разовый вынос' : recurring ? 'Подписка' : 'Крупный мусор';
    const volume = single ? label + ', до ' + bags * 5 + ' кг'
      : recurring ? count + (count === 4 || count === 22 ? ' выноса' : ' выносов')
      : 'Индивидуальный расчёт';
    selected.textContent = service + ', ' + price.replace('от ', 'от\u00a0') + '\n' + volume;
    inside('#checkoutTitle').textContent = large ? 'Уточнить цену' : 'Ваш вынос';
    inside('#handoff').textContent = large
      ? 'Отправьте оператору фото в WhatsApp. Он уточнит стоимость и согласует время выноса.'
      : 'На сайте ЗаБеру или в боте выберите этот тариф ещё раз. Укажите адрес и время, затем проверьте сумму перед подтверждением.';
    official.href = large
      ? 'https://api.whatsapp.com/send?phone=79773005397&text=' + encodeURIComponent('Здравствуйте! Хочу уточнить стоимость выноса крупного мусора.')
      : 'https://zaberu77.ru/oformit-zakaz/';
    official.querySelector('span').textContent = large ? 'Написать в WhatsApp' : 'Перейти к оформлению';
    inside('#bot-links').hidden = large;
    try {sessionStorage.setItem(storageKey, JSON.stringify({mode,bags,count}));} catch {}
  }

  choices.forEach(input => input.addEventListener('change', () => {mode = input.value;render(true)}));
  visits.forEach(input => input.addEventListener('change', () => {count = Number(input.value);render(true)}));
  field('#minusOne').addEventListener('click', () => {if (bags > 1) {bags--;render(true)}});
  field('#plusOne').addEventListener('click', () => {if (bags < once.length) {bags++;render(true)}});
  document.querySelectorAll('a[href="#cost"][data-quote]').forEach(link => {
    link.addEventListener('click', () => {
      if (isMode(link.dataset.quote)) {
        mode = link.dataset.quote;
        render();
      }
    });
  });
  render();
  window.addEventListener('pageshow', event => {if (event.persisted) render()});

  order.addEventListener('click', () => {
    copied.textContent = '';
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('close', () => order.focus({preventScroll:true}));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  inside('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(selected.textContent);
      copied.dataset.result = 'copied';
      copied.textContent = 'Расчёт скопирован';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(selected);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copied.dataset.result = 'manual';
      copied.textContent = 'Скопируйте выделенный текст вручную';
    }
  });
})();
