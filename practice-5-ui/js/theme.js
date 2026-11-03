const root = document.documentElement;
const themeSelect = document.querySelector('#theme-select');
const densitySelect = document.querySelector('#density-select');
function readSetting(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function saveSetting(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function applyTheme(choice) {
  const theme = ['auto', 'light', 'dark'].includes(choice) ? choice : 'auto';
  if (theme === 'auto') root.removeAttribute('data-theme');
  else root.dataset.theme = theme;
  themeSelect.value = theme;
  return theme;
}
function applyDensity(choice) {
  const density = ['ordinary', 'compact'].includes(choice) ? choice : 'ordinary';
  root.dataset.density = density;
  densitySelect.value = density;
  return density;
}
applyTheme(readSetting('atlas-theme'));
applyDensity(readSetting('atlas-density'));
themeSelect.addEventListener('change', () => {
  saveSetting('atlas-theme', applyTheme(themeSelect.value));
});
densitySelect.addEventListener('change', () => {
  saveSetting('atlas-density', applyDensity(densitySelect.value));
});
document.querySelector('#demo-action').addEventListener('click', () => {
  document.querySelector('#demo-feedback').textContent =
    'Демонстрация: действие выполнено, новая заявка создана.';
});
