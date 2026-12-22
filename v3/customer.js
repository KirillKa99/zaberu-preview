(() => {
  'use strict';
  const client = document.querySelector('.client');
  const rates = JSON.parse(client.dataset.rates);
  const get = key => {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
  };
  const payment = 'zaberu-payment', last = 'zaberu-last-demo';
  function render(key) {
    const choice = get(key);
    if (!choice) return false;
    const n = Number(choice.n);
    const count = choice.count;
    const plan = choice.mode === 'plan';
    if (plan ? !rates.plan[n] : choice.mode !== 'once' || !Number.isInteger(count) || !rates.once[count - 1]) return false;
    const visits = [4,22].includes(n) ? 'выноса' : 'выносов';
    const bags = count === 1 ? 'мешок' : count < 5 ? 'мешка' : 'мешков';
    const price = plan ? rates.plan[n][1] : rates.once[count - 1];
    $('[data-label]').textContent = plan ? n+' '+visits+', '+rates.plan[n][0].toLowerCase() : 'Разовый вынос, '+count+' '+bags;
    $('[data-total]').textContent = (plan ? 'от ' : '') + price.toLocaleString('ru-RU',{useGrouping:'always'})+' ₽';
    return true;
  }
  if ($('#pay-choice')) {
    function load() {
      const valid = render(payment);
      $('#missing-order').hidden = valid;
      $('#pay-choice').hidden = !valid;
      $('#pay-preview').hidden = false;
      $('#pay-preview').setAttribute('aria-expanded','false');
      $('#pay-result').hidden = true;
    }
    load();
    window.addEventListener('pageshow',load);
    $('#pay-preview').onclick = event => {
      event.currentTarget.hidden = true;
      event.currentTarget.setAttribute('aria-expanded','true');
      $('#pay-result').hidden = false;
      $('#pay-result h2').focus();
    };
    $('#accepted').onclick = () => {
      try {
        sessionStorage.setItem(last,sessionStorage.getItem(payment));
        sessionStorage.removeItem(payment);
      } catch {}
    };
    $('#abort').onclick = () => { try { sessionStorage.removeItem(payment); } catch {} };
  }
  if ($('.cabinet')) {
    try { sessionStorage.setItem('zaberu-demo','1'); } catch {}
    $('.exit').onclick = () => {
      try { for (const key of [last, payment, 'zaberu-demo']) sessionStorage.removeItem(key); } catch {}
    };
  }
  if ($('#history')) {
    function showOrders() { $('#saved-visit').hidden = !render(last); }
    showOrders();
    window.addEventListener('pageshow', showOrders);
    $('#repeat-pickup').onclick = () => {
      try { sessionStorage.setItem('zaberu-v3', JSON.stringify({mode:'once',count:2,n:'4'})); } catch {}
    };
    $('#sample-switch').onclick = event => {
      const hide = !$('#history').hidden;
      $('#history').hidden = hide;
      $('#empty-list').hidden = !hide || !$('#saved-visit').hidden;
      event.currentTarget.setAttribute('aria-pressed', String(hide));
      event.currentTarget.textContent = hide ? 'Показать пример заказа' : 'Скрыть пример заказа';
    };
  }
  const form = $('.profile-editor');
  if (form) {
    form.hidden = false;
    const inputs = [...form.querySelectorAll('input')];
    const submit = form.querySelector('[type=submit]');
    const undo = form.querySelector('[type=reset]');
    const status = $('#profile-status');
    function editing(enabled) {
      undo.hidden = !enabled;
      submit.textContent = enabled ? 'Сохранить в демо' : 'Изменить данные';
      for (const field of inputs) { field.readOnly = !enabled; field.setCustomValidity(''); }
      (enabled ? inputs[0] : submit).focus();
    }
    for (const field of inputs) field.oninput = () => field.setCustomValidity('');
    form.onreset = () => { editing(false); status.textContent = 'Изменения отменены.'; };
    form.onsubmit = event => {
      event.preventDefault();
      status.textContent = '';
      if (undo.hidden) return editing(true);
      const {fullname,phone} = form.elements;
      if (!fullname.value.trim()) fullname.setCustomValidity('Укажите имя.');
      if (!/^[78]\d{10}$/.test(phone.value.replace(/[\s()+-]/g,''))) phone.setCustomValidity('Проверьте номер телефона.');
      if (!form.reportValidity()) return;
      for (const field of inputs) field.defaultValue = field.value.trim();
      editing(false);
      status.textContent = 'Изменения показаны только на этой странице.';
    };
  }
})();
