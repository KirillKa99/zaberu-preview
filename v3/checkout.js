(() => {
  'use strict';
  const form = document.getElementById('pickup');
  const controls = form.elements;
  const find = id => document.getElementById('co-' + id);
  const submit = form.querySelector('button[type="submit"]');
  const date = controls.extfld_date;
  const time = controls.extfld_time;
  const storageKey = 'zaberu-v3';
  const rubles = new Intl.NumberFormat('ru-RU', {useGrouping: 'always'});
  const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Moscow'});
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Moscow', hour: '2-digit', hourCycle: 'h23'});
  let leaving = false;

  function readChoice() {
    let choice;
    try {
      choice = JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      return;
    }
    if (!choice) return;
    if (['once', 'plan', 'big'].includes(choice.mode)) controls.mode.value = choice.mode;
    if (Number.isInteger(choice.count) && choice.count >= 1 && choice.count <= controls.bags.length) {
      controls.bags.value = choice.count;
    }
    if ([...controls.visits.options].some(option => option.value === String(choice.n))) {
      controls.visits.value = choice.n;
    }
  }

  function saveChoice(forPayment = false) {
    const choice = {mode: controls.mode.value, count: Number(controls.bags.value), n: controls.visits.value};
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(choice));
      if (forPayment) {
        sessionStorage.setItem('zaberu-payment', sessionStorage.getItem(storageKey));
      }
      return true;
    } catch {
      return false;
    }
  }

  function showCost() {
    const mode = controls.mode.value;
    const plan = mode === 'plan';
    const big = mode === 'big';
    for (const name of ['once', 'plan', 'big']) find(name).hidden = name !== mode;
    for (const name of ['address', 'visit', 'contacts', 'next']) find(name).hidden = big;
    find('change-day').hidden = controls.visits.value !== '4';
    const selected = (plan ? controls.visits : controls.bags).selectedOptions[0];
    find('summary').textContent = big ? 'Крупный мусор' : selected.textContent;
    find('amount').textContent = big ? 'от 1 000 ₽' : (plan ? 'от ' : '') + rubles.format(selected.dataset.price) + ' ₽';
    find('mobile-price').textContent = find('amount').textContent;
    const bags = form.querySelector('.co-bag-row');
    bags.replaceChildren();
    bags.hidden = big;
    const count = plan ? 1 : Number(controls.bags.value);
    for (let n = 0; n < count && !big; n++) {
      const img = new Image();
      img.alt = '';
      img.src = './favicon.svg';
      bags.append(img);
    }
    saveChoice();
  }

  function updateTime() {
    const now = new Date();
    const today = calendar.format(now);
    const hour = Number(clock.format(now));
    date.min = today;
    let remaining = 0;
    for (const slot of time.options) {
      if (!slot.value) continue;
      slot.disabled = !date.value || date.value < today || (date.value === today && Number(slot.dataset.start) <= hour);
      if (!slot.disabled) remaining++;
    }
    if (time.selectedOptions[0]?.disabled) time.value = '';
    time.disabled = !remaining;
    find('slots').textContent = date.value === today && !remaining
      ? 'На сегодня интервалы закончились. Выберите другую дату.'
      : !date.value ? 'Сначала выберите дату. Время московское.'
      : 'Время московское. Доступность адреса и интервала требует подтверждения.';
  }

  function errorFor(input) {
    const value = input.value.trim();
    if (input === controls.consent) return input.checked ? '' : 'Подтвердите согласие, чтобы продолжить.';
    if (!value) return input.required ? 'Заполните поле.' : '';
    if (input === date) {
      if (value < date.min) return 'Выберите сегодняшнюю или будущую дату.';
      if (time.disabled) return 'Выберите дату с доступными интервалами.';
      if (controls.mode.value === 'plan' && controls.visits.value === '22' &&
          [0, 6].includes(input.valueAsDate.getUTCDay())) return 'Для этого графика выберите будний день.';
    }
    if (input === controls.email && (input.validity.typeMismatch || !/@[^@]+\.[^@.]+$/.test(value))) {
      return 'Укажите почту в формате name@example.com.';
    }
    if (input === controls.phone && (!/^\+?[\d()\s-]+$/.test(value) || !/^[78]\d{10}$/.test(value.replace(/\D/g, '')))) {
      return 'Укажите 11 цифр, начиная с +7 или 8.';
    }
    return input.validity.valid ? '' : 'Проверьте значение.';
  }

  function validate(input) {
    const message = errorFor(input);
    const error = document.getElementById('error-' + input.name);
    error.hidden = !message;
    error.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    return !message;
  }

  function edit() {
    find('edit').hidden = false;
    find('review').hidden = true;
    controls.consent.checked = false;
    controls.consent.removeAttribute('aria-invalid');
    controls.consent.removeAttribute('aria-describedby');
    document.getElementById('error-consent').hidden = true;
    find('status').textContent = '';
    submit.textContent = 'Проверить заказ';
  }

  function review() {
    const summary = {
      address: [controls.city.value, controls.street.value.trim(), 'д. ' + controls.building.value.trim(),
                controls.room.value.trim() && 'кв. / офис ' + controls.room.value.trim()].filter(Boolean).join(', '),
      visit: date.valueAsDate.toLocaleDateString('ru-RU', {dateStyle:'long', timeZone:'UTC'}) + ', ' + time.selectedOptions[0].textContent,
      phone: controls.phone.value.trim(),
      email: controls.email.value.trim(),
      comment: controls.comment.value.trim() || 'Без комментария'
    };
    for (const [name, value] of Object.entries(summary)) {
      document.getElementById('review-' + name).textContent = value;
    }
    find('edit').hidden = true;
    find('review').hidden = false;
    submit.textContent = 'Перейти к оплате';
    find('review').querySelector('h2').focus();
  }

  const required = [...find('edit').querySelectorAll('[required]')];
  for (const field of [...required, controls.consent]) {
    field.addEventListener('blur', () => {
      if (field.value && field !== controls.consent) validate(field);
    });
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
  }
  form.addEventListener('change', event => {
    const name = event.target.name;
    if (['mode', 'bags', 'visits'].includes(name)) showCost();
    if (['mode', 'extfld_date', 'visits'].includes(name)) {
      updateTime();
      if (date.value) validate(date);
    }
  });
  find('change').addEventListener('click', () => {
    edit();
    form.querySelector('input[name=mode]:checked').focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (leaving || controls.mode.value === 'big') return;
    updateTime();
    const errors = required.filter(input => !input.disabled && !validate(input));
    if (errors.length) {
      edit();
      errors[0].focus();
      return;
    }
    if (find('review').hidden) {
      review();
      return;
    }
    if (!validate(controls.consent)) {
      controls.consent.focus();
      return;
    }
    if (!saveChoice(true)) {
      find('status').textContent = 'Разрешите хранение данных сайта в браузере и повторите переход.';
      return;
    }
    leaving = true;
    submit.disabled = true;
    window.location.assign('./oplata.html');
  });

  function openForm() {
    leaving = false;
    submit.disabled = false;
    readChoice();
    // Apply the gift link only on entry. Keep the saved schedule and allow a later change of tariff.
    if (location.hash === '#gift') {
      controls.mode.value = 'plan';
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    edit();
    showCost();
    updateTime();
    form.hidden = false;
  }
  openForm();
  window.addEventListener('pageshow', event => {
    if (event.persisted) openForm();
  });
})();
