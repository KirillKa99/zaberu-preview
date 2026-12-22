(() => {
  const form = document.querySelector('.auth-form');
  if (!form) return; // Static previews contain no credential fields.

  const fields = form.querySelector('fieldset');
  const inputs = [...fields.querySelectorAll('input[required]')];
  const submit = form.querySelector('[type=submit]');
  const alert = fields.querySelector('[role=alert]');
  const messages = {
    fullname: 'Укажите имя.',
    email: 'Укажите электронную почту.',
    username: 'Укажите электронную почту.',
    password: 'Введите пароль.'
  };
  const destinations = {
    login: './lk.html',
    register: './podtverzhdenie-registraczii.html',
    recover: '#auth-mail'
  };

  const reveal = fields.querySelector('.auth-reveal');
  if (reveal) {
    const password = form.elements.password;
    reveal.hidden = false;
    reveal.addEventListener('click', () => {
      const show = password.type === 'password';
      password.type = show ? 'text' : 'password';
      reveal.textContent = show ? 'Скрыть пароль' : 'Показать пароль';
    });
  }

  function mark(input, message) {
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    document.getElementById(input.getAttribute('aria-describedby')).textContent = message || '';
  }

  function validate(input) {
    if (input.name !== 'password') input.value = input.value.trim();
    if (!input.value) return messages[input.name];
    if (input.validity.typeMismatch) return 'Проверьте адрес почты, например name@example.com.';
    return '';
  }

  inputs.forEach(input => input.addEventListener('input', () => {
    mark(input, '');
    alert.textContent = '';
  }));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled) return;
    alert.textContent = '';
    inputs.forEach(input => mark(input, validate(input)));
    const invalid = fields.querySelector('[aria-invalid=true]');
    if (invalid) {
      invalid.focus();
      return;
    }

    // The host application owns transport, credentials, CSRF and the session.
    // The listener must call respondWith synchronously, passing its request promise.
    const data = new FormData(form);
    data.set(submit.name, submit.value);
    let request;
    fields.disabled = true;
    form.setAttribute('aria-busy', 'true');
    const label = submit.firstChild;
    label.textContent = 'Подождите…';
    try {
      form.dispatchEvent(new CustomEvent('auth:submit', {
        detail: { kind: form.dataset.auth, data, respondWith(result) { request = result; } }
      }));
      const response = await request;
      if (!request) {
        alert.textContent = 'Обработка формы ещё не подключена.';
      } else if (response?.ok === true) {
        form.reset();
        window.location.assign(destinations[form.dataset.auth]);
      } else {
        inputs.forEach(input => mark(input, response?.errors?.[input.name]));
        if (!fields.querySelector('[aria-invalid=true]') || response?.message) {
          alert.textContent = response?.message || 'Не удалось продолжить. Повторите попытку.';
        }
      }
    } catch {
      alert.textContent = 'Нет ответа от сервера. Проверьте соединение и попробуйте ещё раз.';
    } finally {
      label.textContent = submit.value;
      fields.disabled = false;
      form.removeAttribute('aria-busy');
      const firstError = fields.querySelector('[aria-invalid=true]');
      if (firstError) firstError.focus();
      else if (alert.textContent) alert.focus();
    }
  });

  form.noValidate = true;
  fields.disabled = false;
})();
