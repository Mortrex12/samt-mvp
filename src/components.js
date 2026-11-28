import { icon } from './icons.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const COORDS = '24.5247° N, 39.5692° E';

export const toneColor = (v) => (v < 40 ? '#E11D48' : v < 70 ? '#C59A3F' : '#059669');
const CIRC = 2 * Math.PI * 80;

/* ---------- الترويسة والتذييل ---------- */
export function header(route) {
  const link = (href, label, key) =>
    `<a href="${href}" class="px-3 py-2 rounded-lg font-cairo font-semibold text-sm md:text-base min-h-[44px] inline-flex items-center ${route === key ? 'text-gold-dark bg-sand' : 'text-slate2 hover:text-navy'}">${label}</a>`;
  return `
  <header class="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gold/25">
    <div class="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
      <a href="#/" class="flex items-center gap-3 min-h-[44px]" aria-label="سَمْت — الرئيسية">
        <span class="font-cairo font-extrabold text-3xl text-gold-dark leading-none">سَمْت</span>
        <span class="tag hidden sm:inline-block max-w-[150px] leading-tight text-gold-dark">SAMT // THE PROPHETIC IMPACT RADAR</span>
      </a>
      <nav class="flex items-center gap-1" aria-label="التنقل الرئيسي">
        ${link('#/stations', 'المحطات', 'stations')}
        <span class="hidden md:inline-flex mono text-[11px] text-slate2 bg-slate-100 rounded-lg px-3 py-2">${COORDS}</span>
        <button data-action="reset" class="px-3 py-2 rounded-lg font-cairo font-semibold text-sm text-slate2 hover:text-crimson min-h-[44px] inline-flex items-center gap-1.5" title="مسح الرحلة والبدء من جديد">
          ${icon('refresh', 'w-4 h-4')}<span class="hidden sm:inline">إعادة التجربة</span>
        </button>
        <span class="hidden sm:inline-flex chip chip-ok"><i class="w-1.5 h-1.5 rounded-full bg-emerald"></i>SYSTEM READY</span>
      </nav>
    </div>
  </header>`;
}

export function footer() {
  return `
  <footer class="border-t border-gold/25 bg-white/80 mt-10">
    <div class="max-w-6xl mx-auto px-4 md:px-8 py-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-sm text-slate2">
      <div class="flex items-start gap-2">
        <span class="text-gold-dark mt-0.5">${icon('shield', 'w-4 h-4')}</span>
        <p><b class="text-navy">التزام شرعي ومنهجي:</b> محاكاة فكرية وتحليلية تهدف إلى إبراز عبقرية القرار النبوي، مع الالتزام التام بعدم تجسيد الشخوص النبوية الشريفة أو الصحابة رضوان الله عليهم بأي صورة أو تمثيل بصري. المحتوى مستند إلى كتب السيرة المعتمدة.</p>
      </div>
      <div class="mono text-[10px] text-mute whitespace-nowrap">STATUS // OPERATIONAL · MVP v1.0 · MADINAH DATUM</div>
    </div>
  </footer>`;
}

/* ---------- شريط المراحل الموحّد: 01 الاستكشاف ← 02 القرار ← 03 الحكمة ← 04 الأثر ---------- */
export function stageBar(current) {
  const steps = [['01', 'الاستكشاف'], ['02', 'القرار'], ['03', 'الحكمة'], ['04', 'الأثر']];
  const items = steps.map(([n, label], i) => {
    const idx = i + 1;
    const state = idx < current ? 'done' : idx === current ? 'active' : 'todo';
    const dot =
      state === 'done'
        ? `<span class="w-8 h-8 rounded-full bg-emerald/10 text-emerald grid place-items-center">${icon('check', 'w-4 h-4', 2.5)}</span>`
        : state === 'active'
        ? `<span class="w-8 h-8 rounded-full bg-gold text-white grid place-items-center font-mono text-xs font-bold glow">${n}</span>`
        : `<span class="w-8 h-8 rounded-full bg-slate-100 text-mute grid place-items-center font-mono text-xs font-bold">${n}</span>`;
    const cls = state === 'active' ? 'text-navy font-bold' : state === 'done' ? 'text-slate2' : 'text-mute';
    return `<li class="flex items-center gap-2 ${i ? 'flex-1' : ''}" ${state === 'active' ? 'aria-current="step"' : ''}>
      ${i ? `<span class="flex-1 h-px ${idx <= current ? 'bg-gold' : 'bg-slate-200'}"></span>` : ''}
      ${dot}<span class="font-cairo text-sm ${cls} ${state === 'active' ? '' : 'hidden sm:inline'}">${label}</span>
    </li>`;
  });
  return `<ol class="card flex items-center gap-2 px-4 py-3" aria-label="مراحل الرحلة">${items.join('')}</ol>`;
}

export function crumbs(parts) {
  return `<nav class="flex flex-wrap items-center gap-1.5 text-sm text-slate2 mb-3" aria-label="مسار الصفحة">${parts
    .map((p, i) => `${i ? '<span class="text-mute">/</span>' : ''}${p.href ? `<a class="hover:text-gold-dark" href="${p.href}">${p.label}</a>` : `<span class="text-navy font-semibold">${p.label}</span>`}`)
    .join('')}</nav>`;
}

/* ---------- مؤشر الرادار الدائري ---------- */
export function gauge({ value, from = value, label, sub = '', dark = true, size = 'w-60 h-60', sweep = true, id = '' }) {
  const col = toneColor(from);
  const off = CIRC * (1 - from / 100);
  return `
  <div class="relative ${size} mx-auto" data-gauge data-from="${from}" data-to="${value}" ${id ? `id="${id}"` : ''} role="img" aria-label="${esc(label)} ${value}%">
    <svg viewBox="0 0 200 200" class="w-full h-full">
      <circle cx="100" cy="100" r="92" fill="none" stroke="${dark ? 'rgba(197,154,63,.25)' : 'rgba(197,154,63,.3)'}" stroke-width=".8" stroke-dasharray="2 5"/>
      <circle cx="100" cy="100" r="80" fill="none" stroke="${dark ? 'rgba(255,255,255,.08)' : '#E2E8F0'}" stroke-width="12"/>
      <circle data-arc cx="100" cy="100" r="80" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${CIRC}" stroke-dashoffset="${off}" transform="rotate(-90 100 100)"/>
      ${[0, 90, 180, 270].map((a) => `<line x1="100" y1="4" x2="100" y2="12" stroke="#C59A3F" stroke-width="1.5" transform="rotate(${a} 100 100)"/>`).join('')}
      ${sweep ? `<g class="sweep" opacity=".5"><path d="M100 100 L100 30 A70 70 0 0 1 150 50 Z" fill="url(#sw${id || 'x'})"/></g>
      <defs><linearGradient id="sw${id || 'x'}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C59A3F" stop-opacity="0"/><stop offset="1" stop-color="#C59A3F" stop-opacity=".35"/></linearGradient></defs>` : ''}
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
      <span class="mono text-[10px] ${dark ? 'text-mute' : 'text-slate2'}">${label}</span>
      <span data-num class="font-mono font-bold text-5xl leading-tight" style="color:${col}">${from}%</span>
      <span data-sub class="font-cairo text-xs ${dark ? 'text-slate-300' : 'text-slate2'} leading-snug">${sub}</span>
    </div>
  </div>`;
}

/* ---------- شريط مؤشر ---------- */
export function indBar({ label, value, from = value, note = '', dark = false, delta = null }) {
  const col = toneColor(from);
  const d = delta === null ? '' : `<span data-delta class="font-mono text-xs ${delta < 0 ? 'text-crimson' : 'text-emerald'}" dir="ltr">${delta < 0 ? '▼' : '▲'} ${delta > 0 ? '+' : ''}${delta}%</span>`;
  return `
  <div data-bar data-from="${from}" data-to="${value}" class="${dark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} border rounded-lg p-3">
    <div class="flex items-center justify-between gap-2 mb-2">
      <b class="font-cairo text-sm ${dark ? 'text-white' : 'text-navy'}">${label}</b>
      <span class="flex items-center gap-2"><span data-bnum class="font-mono font-bold text-lg" style="color:${col}">${from}%</span>${d}</span>
    </div>
    <div class="bar ${dark ? '!bg-white/10' : ''}"><i data-fill style="width:${from}%;background:${col}"></i></div>
    ${note ? `<p class="text-xs mt-2 ${dark ? 'text-slate-300' : 'text-slate2'}">${note}</p>` : ''}
  </div>`;
}

/* ---------- تحريك الأرقام والمؤشرات ---------- */
const ease = (t) => 1 - Math.pow(1 - t, 3);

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
  const t = document.createElement('div');
  t.setAttribute('role', 'status');
  t.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-navy text-white font-cairo text-sm px-5 py-3 rounded-lg shadow-xl pop border border-gold/50';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
