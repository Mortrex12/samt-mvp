import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-600.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-800.css';
import '@fontsource/cairo/latin-400.css';
import '@fontsource/cairo/latin-700.css';
import '@fontsource/tajawal/arabic-400.css';
import '@fontsource/tajawal/arabic-500.css';
import '@fontsource/tajawal/arabic-700.css';
import '@fontsource/tajawal/latin-400.css';
import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { header, footer } from './components.js';
import { routes, onAction } from './views.js';

registerSW({ immediate: true });

const app = document.getElementById('app');
let timer = null;

function currentKey() {
  return (location.hash.replace(/^#\/?/, '').split('?')[0]) || '';
}

function render() {
  const key = currentKey();
  const def = routes[key] || routes[''];
  const k = routes[key] ? key : '';
  if (def.guard) {
    const g = def.guard();
    if (g !== true) { location.replace(g); return; }
  }
  if (timer) { clearInterval(timer); timer = null; }
  const view = def.fn();
  app.innerHTML = header(k) + view.html + footer();
  document.title = view.title || 'سَمْت';
  window.scrollTo(0, 0);
  view.mount?.(app);
  // أي عنصر HUD يحتوي عربية: نلغي تباعد الحروف حتى لا تنفصل الحروف المتصلة
  app.querySelectorAll('.chip,.tag,.mono').forEach((n) => { if (/[؀-ۿ]/.test(n.textContent)) n.classList.add('ar-mixed'); });
  if (app.querySelector('[data-timer]')) {
    import('./engine.js').then(({ elapsedMs, fmtClock }) => {
      timer = setInterval(() => app.querySelectorAll('[data-timer]').forEach((n) => { n.textContent = fmtClock(elapsedMs()); }), 1000);
    });
  }
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  e.preventDefault();
  onAction(el.dataset.action, el);
});
window.addEventListener('hashchange', render);
render();
