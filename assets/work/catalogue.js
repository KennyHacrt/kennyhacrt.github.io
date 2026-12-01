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

const dock = document.querySelector('.social-dock');
const grip = dock.querySelector('.dock-grip');
grip.hidden = false;
const positionKey = 'contact-dock-position';
let position;
let drag;
let suppressClick = false;
function limits() {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  return {x: Math.max(0, width-dock.offsetWidth-16), y: Math.max(0,height-dock.offsetHeight-16)};
}
function place(x, y) {
  const max = limits();
  const left = Math.min(max.x, Math.max(0, x-8));
  const top = Math.min(max.y, Math.max(0, y-8));
  dock.style.right = 'auto';
  dock.style.left = (left+8)+'px';
  dock.style.top = (top+8)+'px';
  position = {x:left/(max.x||1), y:top/(max.y||1)};
}
function savePosition() {
  try { localStorage.setItem(positionKey, JSON.stringify(position)); } catch {}
}
function restore() {
  if (!position) return;
  const max = limits();
  place(8+position.x*max.x,8+position.y*max.y);
}
try {
  const stored = JSON.parse(localStorage.getItem(positionKey));
  if (stored && Number.isFinite(stored.x) && Number.isFinite(stored.y)) position=stored;
} catch {}
restore();
window.addEventListener('resize', restore);
grip.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  const box = dock.getBoundingClientRect();
  suppressClick = false;
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY, left:box.left, top:box.top};
  grip.setPointerCapture(event.pointerId);
});
grip.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
  if (!suppressClick && Math.hypot(dx,dy) < 4) return;
  suppressClick = true;
  place(drag.left+dx,drag.top+dy);
});
grip.addEventListener('lostpointercapture', () => {
  if (drag && suppressClick) savePosition();
  drag = null;
});
grip.addEventListener('click', event => {
  if (suppressClick && event.detail) { suppressClick=false; return; }
  const box=dock.getBoundingClientRect();
  place(box.left > limits().x/2 ? 8 : limits().x+8,box.top);
  savePosition();
});
grip.addEventListener('keydown', event => {
  const moves = {ArrowLeft:[-16,0], ArrowRight:[16,0], ArrowUp:[0,-16], ArrowDown:[0,16]};
  if (event.key === 'Home') {
    event.preventDefault();
    dock.style.removeProperty('left'); dock.style.removeProperty('right'); dock.style.removeProperty('top');
    position=null; savePosition(); return;
  }
  const delta = moves[event.key];
  if (!delta) return;
  event.preventDefault();
  const box=dock.getBoundingClientRect();
  place(box.left+delta[0],box.top+delta[1]); savePosition();
});
