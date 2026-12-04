import { icon } from './icons.js';
import { t, isAr } from './i18n.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// سهم «إلى الأمام» حسب اتجاه اللغة
export const fwd = (cls = 'w-5 h-5') => icon(isAr() ? 'arrowLeft' : 'arrowRight', cls);

export const toneColor = (v) => (v < 40 ? '#E11D48' : v < 70 ? '#C59A3F' : '#059669');
const CIRC = 2 * Math.PI * 80;

/* ---------- الترويسة والتذييل ---------- */
export function header(route) {
  return `
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-5xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
      <a href="#/" class="flex items-center gap-2 min-h-[44px]" aria-label="${t('homeAria')}">
        <span class="font-cairo font-extrabold text-2xl text-gold-dark leading-none">${t('appName')}</span>
        <span class="hidden sm:inline text-sm text-slate2">${t('appTagline')}</span>
      </a>
      <nav class="flex items-center gap-1" aria-label="${t('navMain')}">
        <a href="#/stations" class="px-3 py-2 rounded-lg font-cairo font-semibold text-sm min-h-[44px] inline-flex items-center ${route === 'stations' ? 'text-gold-dark bg-sand' : 'text-slate2 hover:text-navy'}">${t('navStations')}</a>
        <button data-action="reset" class="px-3 py-2 rounded-lg font-cairo font-semibold text-sm text-slate2 hover:text-crimson min-h-[44px] inline-flex items-center gap-1.5" title="${t('restartTitle')}">
          ${icon('refresh', 'w-4 h-4')}<span class="hidden sm:inline">${t('restart')}</span>
        </button>
        <button data-action="lang" class="ms-1 px-3 py-1.5 rounded-lg border border-slate-300 font-semibold text-sm text-navy hover:bg-slate-100 min-h-[40px]" aria-label="${t('langSwitchLabel')}" lang="${isAr() ? 'en' : 'ar'}">${t('langSwitch')}</button>
      </nav>
    </div>
  </header>`;
}

export function footer() {
  return `
  <footer class="border-t border-slate-200 mt-10">
    <p class="max-w-5xl mx-auto px-4 md:px-6 py-5 text-sm text-slate2 flex items-start gap-2">
      <span class="text-gold-dark mt-0.5 shrink-0">${icon('shield', 'w-4 h-4')}</span>${t('footer')}
    </p>
  </footer>`;
}

/* ---------- شريط المراحل: الموقف ← القرار ← الحل النبوي ← الأثر ---------- */
export function stageBar(current) {
  const steps = [t('stage1'), t('stage2'), t('stage3'), t('stage4')];
  const items = steps.map((label, i) => {
    const idx = i + 1;
    const state = idx < current ? 'done' : idx === current ? 'active' : 'todo';
    const dot =
      state === 'done'
        ? `<span class="w-7 h-7 rounded-full bg-emerald/10 text-emerald grid place-items-center">${icon('check', 'w-4 h-4', 2.5)}</span>`
        : `<span class="w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${state === 'active' ? 'bg-gold text-white' : 'bg-slate-100 text-mute'}">${idx}</span>`;
    const cls = state === 'active' ? 'text-navy font-bold' : state === 'done' ? 'text-slate2' : 'text-mute';
    return `<li class="flex items-center gap-2 ${i ? 'flex-1' : ''}" ${state === 'active' ? 'aria-current="step"' : ''}>
      ${i ? `<span class="flex-1 h-px ${idx <= current ? 'bg-gold' : 'bg-slate-200'}"></span>` : ''}
      ${dot}<span class="font-cairo text-sm ${cls} ${state === 'active' ? '' : 'hidden sm:inline'}">${label}</span>
    </li>`;
  });
  return `<ol class="flex items-center gap-2 py-2" aria-label="${t('stagesAria')}">${items.join('')}</ol>`;
}

export function crumbs(parts) {
  return `<nav class="flex flex-wrap items-center gap-1.5 text-sm text-slate2 mb-2" aria-label="${t('crumbsAria')}">${parts
    .map((p, i) => `${i ? '<span class="text-mute">/</span>' : ''}${p.href ? `<a class="hover:text-gold-dark" href="${p.href}">${p.label}</a>` : `<span class="text-navy font-semibold">${p.label}</span>`}`)
    .join('')}</nav>`;
}

/* ---------- مؤشر دائري ---------- */
export function gauge({ value, from = value, label, sub = '', size = 'w-52 h-52', id = '' }) {
  const col = toneColor(from);
  const off = CIRC * (1 - from / 100);
  return `
  <div class="relative ${size} mx-auto" data-gauge data-from="${from}" data-to="${value}" ${id ? `id="${id}"` : ''} role="img" aria-label="${esc(label)} ${value}%">
    <svg viewBox="0 0 200 200" class="w-full h-full">
      <circle cx="100" cy="100" r="80" fill="none" stroke="#E2E8F0" stroke-width="12"/>
      <circle data-arc cx="100" cy="100" r="80" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${CIRC}" stroke-dashoffset="${off}" transform="rotate(-90 100 100)"/>
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
      <span class="font-cairo text-sm text-slate2">${label}</span>
      <span data-num class="font-bold text-5xl leading-tight" dir="ltr" style="color:${col}">${from}%</span>
      <span data-sub class="font-cairo text-xs text-slate2 leading-snug">${sub}</span>
    </div>
  </div>`;
}

/* ---------- شريط مؤشر ---------- */
export function indBar({ label, value, from = value, note = '', delta = null }) {
  const col = toneColor(from);
  const d = delta === null ? '' : `<span data-delta class="text-xs font-bold ${delta < 0 ? 'text-crimson' : 'text-emerald'}" dir="ltr">${delta < 0 ? '▼' : '▲'} ${delta > 0 ? '+' : ''}${delta}%</span>`;
  return `
  <div data-bar data-from="${from}" data-to="${value}">
    <div class="flex items-center justify-between gap-2 mb-1.5">
      <b class="font-cairo text-sm text-navy">${label}</b>
      <span class="flex items-center gap-2">${d}<span data-bnum class="font-bold text-lg" dir="ltr" style="color:${col}">${from}%</span></span>
    </div>
    <div class="bar"><i data-fill style="width:${from}%;background:${col}"></i></div>
    ${note ? `<p class="text-xs mt-1.5 text-slate2">${note}</p>` : ''}
  </div>`;
}

/* ---------- تحريك الأرقام والمؤشرات ---------- */
const ease = (x) => 1 - Math.pow(1 - x, 3);

export function animateMeters(root, ms = 1400) {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('[data-gauge]').forEach((g) => {
    const from = +g.dataset.from, to = +g.dataset.to;
    const arc = g.querySelector('[data-arc]'), num = g.querySelector('[data-num]');
    const paint = (v) => {
      const c = toneColor(v);
      arc.setAttribute('stroke-dashoffset', CIRC * (1 - v / 100));
      arc.setAttribute('stroke', c);
      num.style.color = c;
      num.textContent = Math.round(v) + '%';
    };
    if (reduce || from === to) return paint(to);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      paint(from + (to - from) * ease(p));
      if (p < 1 && g.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  root.querySelectorAll('[data-bar]').forEach((b) => {
    const from = +b.dataset.from, to = +b.dataset.to;
    const fill = b.querySelector('[data-fill]'), num = b.querySelector('[data-bnum]');
    const paint = (v) => {
      const c = toneColor(v);
      num.textContent = Math.round(v) + '%'; num.style.color = c;
    };
    if (reduce || from === to) { fill.style.width = to + '%'; fill.style.background = toneColor(to); return paint(to); }
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = to + '%'; fill.style.background = toneColor(to); }));
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      paint(from + (to - from) * ease(p));
      if (p < 1 && b.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- إشعار قصير ---------- */
export function toast(msg) {
  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-navy text-white font-cairo text-sm px-5 py-3 rounded-lg shadow-xl pop';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
