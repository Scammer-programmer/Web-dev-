const root = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const dialog = document.querySelector('#settings-dialog');

function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
  themeToggle.textContent = next === 'dark' ? '☀️ Светлая тема' : '🌙 Сменить тему';
}
themeToggle.addEventListener('click', toggleTheme);

// Модальное окно и возврат фокуса
let opener = null;
for (const trigger of document.querySelectorAll('#open-dialog, [data-open-dialog]')) {
  trigger.addEventListener('click', () => { opener = trigger; dialog.showModal(); });
}
dialog.addEventListener('close', () => opener?.focus());

// Ошибка только после blur или submit
const form = document.querySelector('#demo-form');
function validate(input) {
  const invalid = !input.checkValidity();
  const hint = document.getElementById(input.getAttribute('aria-describedby'));
  hint.dataset.text ??= hint.textContent;
  input.setAttribute('aria-invalid', String(invalid));
  hint.textContent = invalid ? input.dataset.error : hint.dataset.text;
  return invalid;
}
for (const input of form.querySelectorAll('input[required]')) {
  input.addEventListener('blur', () => validate(input));
  input.addEventListener('input', () => {
    if (input.hasAttribute('aria-invalid')) validate(input);
  });
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  let hasErrors = false;
  for (const input of form.querySelectorAll('input[required]')) {
    if (validate(input) && !hasErrors) { hasErrors = true; input.focus(); }
  }
  document.querySelector('#form-feedback').textContent = hasErrors ? 'Исправьте поля формы.' : 'Данные прошли проверку.';
});

const alerts = document.querySelector('.alerts-stack');
const initialAlerts = alerts.innerHTML;
alerts.addEventListener('click', (event) => {
  const dismiss = event.target.closest('.ui-alert__dismiss');
  if (dismiss) dismiss.closest('.ui-alert')?.remove();
});
document.querySelector('#restore-alerts').addEventListener('click', () => { alerts.innerHTML = initialAlerts; });
for (const input of document.querySelectorAll('.ui-switch input')) {
  input.addEventListener('change', () => {
    document.querySelector('#switch-feedback').textContent = `${input.closest('.ui-switch').querySelector('strong').textContent}: ${input.checked ? 'включено' : 'выключено'}`;
  });
}
