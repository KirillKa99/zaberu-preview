(() => {
  const fields = document.querySelector('#partner-fields');
  const preview = document.querySelector('#partner-preview');
  if (!fields || !preview) return;

  const required = [...fields.querySelectorAll('[required]')];
  function validate(field) {
    const value = field.value.trim();
    let error = '';
    if (field.name === 'phone' && !/^(?:\+7|7|8)\d{10}$/.test(value.replace(/[\s()-]/g, ''))) {
      error = 'Введите номер с +7 или 8 и ещё 10 цифр.';
    } else if (field.name === 'text' && !value) {
      error = 'Опишите предложение в нескольких словах.';
    } else if (field.name === 'policity' && !field.checked) {
      error = 'Отметьте согласие, чтобы проверить заявку.';
    }
    fields.querySelector('[data-error="' + field.name + '"]').textContent = error;
    field.setAttribute('aria-invalid', String(Boolean(error)));
    return !error;
  }
  for (const field of required) {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
    });
  }
  function check() {
    const invalid = required.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    for (const value of preview.querySelectorAll('[data-value]')) {
      value.textContent = fields.elements.namedItem(value.dataset.value).value.trim() || 'Не указано';
    }
    fields.hidden = true;
    preview.hidden = false;
    document.querySelector('#partner-result').focus();
  }
  fields.querySelector('#partner-check').addEventListener('click', check);
  fields.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.target.matches('input[type=text],input[type=tel]')) {
      event.preventDefault();
      check();
    }
  });
  preview.querySelector('#partner-edit').addEventListener('click', () => {
    preview.hidden = true;
    fields.hidden = false;
    fields.querySelector('#partner-phone').focus();
  });
  fields.disabled = false;
})();
