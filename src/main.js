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
import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { header, footer } from './components.js';
import { routes, onAction, syncLang } from './views.js';
import { applyDocLang, t } from './i18n.js';
import { startCounter } from './counter.js';

registerSW({ immediate: true });

const app = document.getElementById('app');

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
  applyDocLang();
  syncLang();
  const view = def.fn();
  app.innerHTML = header(k) + view.html + footer();
  document.title = view.title || t('appName');
  const skip = document.querySelector('a[href="#main"]');
  if (skip) skip.textContent = t('skip');
  window.scrollTo(0, 0);
  view.mount?.(app);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  e.preventDefault();
  onAction(el.dataset.action, el);
});
window.addEventListener('hashchange', render);
render();
startCounter();
