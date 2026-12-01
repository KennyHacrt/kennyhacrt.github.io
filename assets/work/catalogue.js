const theme = document.querySelector('.theme');
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
}
try { applyTheme(localStorage.getItem('app-catalogue-theme') === 'light'); } catch {}
theme.hidden = false;
theme.addEventListener('click', () => {
  const light = !document.documentElement.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('app-catalogue-theme', light ? 'light' : 'dark'); } catch {}
});

const controls = document.querySelector('.filters');
if (controls) {
  controls.hidden = false;
  const rows = [...document.querySelectorAll('.app-row')];
  controls.addEventListener('click', event => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    const filter = selected.dataset.filter;
    for (const row of rows) {
      row.hidden = filter !== 'all' && !row.dataset.platform.split(' ').includes(filter);
    }
    const visible = rows.filter(row => !row.hidden).length;
    document.querySelector('#count').textContent = visible;
    document.querySelector('#result-count').textContent = visible + (visible === 1 ? ' app shown' : ' apps shown');
  });
}
