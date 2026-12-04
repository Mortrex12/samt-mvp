import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import { icon } from './icons.js';
import { mapSvg, terrainSvg } from './art.js';
import { stageBar, crumbs, gauge, indBar, animateMeters, toast, fwd } from './components.js';
import { t, letter, getLang, setLang } from './i18n.js';
import * as E from './engine.js';
import { fmtCount, counterEnabled } from './counter.js';

// المحتوى بحسب اللغة الحالية (يُحدَّث قبل كل عرض)
let S = E.localStation();
let IND = S.indicators;
export function syncLang() { S = E.localStation(); IND = S.indicators; }

const wrap = (inner) => `<main id="main" class="view max-w-5xl mx-auto px-4 md:px-6 pt-6 pb-12">${inner}</main>`;
const go = (hash) => { location.hash = hash; };
const ind = (k) => IND.find((i) => i.key === k);
const signed = (n) => `<span dir="ltr">${n > 0 ? '+' : ''}${n}%</span>`;
const stationCrumb = (href) => ({ label: t('stationN', { n: S.number, title: S.title }), href });

export function resumeRoute() {
  const st = E.getState();
  if (st.revealed) return '#/card';
  if (E.hasTried()) return '#/room';
  if (E.hasStarted()) return '#/briefing';
  return '#/stations';
}

/* ====================== 1. الرئيسية ====================== */
function home() {
  const started = E.hasStarted();
  const steps = [['compass', 'how1T', 'how1'], ['sliders', 'how2T', 'how2'], ['book', 'how3T', 'how3'], ['shield', 'how4T', 'how4']];
  return {
    html: wrap(`
    <section class="text-center pt-8 md:pt-14 pb-10">
      <p class="text-slate2 mb-3">${t('heroKicker')}</p>
      <h1 class="font-cairo font-extrabold text-7xl md:text-8xl text-gold-dark leading-[1.2]">${t('appName')}</h1>
      <h2 class="font-cairo text-2xl md:text-3xl font-semibold mt-2">${t('appTagline')}</h2>
      <p class="max-w-xl mx-auto mt-4 text-lg text-slate2">${t('heroText')}</p>
      <a href="${started ? resumeRoute() : '#/stations'}" class="btn-gold text-lg mt-8">${started ? t('resume') : t('start')} ${fwd()}</a>
      <p class="text-sm text-mute mt-4">${t('metaTime')} · ${t('metaSources')}</p>
    </section>

    <section class="py-6">
      <h2 class="text-2xl md:text-3xl mb-5 text-center">${t('howTitle')}</h2>
      <ol class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${steps.map(([ic, h, p], i) => `
          <li class="card p-5">
            <div class="flex items-center gap-3 mb-3">
              <span class="w-10 h-10 grid place-items-center rounded-lg bg-sand text-gold-dark">${icon(ic, 'w-5 h-5')}</span>
              <span class="text-sm font-bold text-mute">${i + 1}</span>
            </div>
            <h3 class="text-lg mb-1">${t(h)}</h3><p class="text-sm text-slate2">${t(p)}</p>
          </li>`).join('')}
      </ol>
    </section>

    <section class="py-6">
      <div class="card p-5 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          ${liveDot()}
          <div class="flex items-center gap-3">
            <span class="text-3xl font-bold text-navy" data-count="tried" dir="ltr">${fmtCount('tried')}</span>
            <span class="text-sm text-slate2">${t('triedHome')}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-3xl font-bold text-emerald" data-count="pledged" dir="ltr">${fmtCount('pledged')}</span>
            <span class="text-sm text-slate2">${t('pledgesHome')}</span>
          </div>
        </div>
        <p class="text-sm text-slate2 md:max-w-md">${t('noDepiction')}</p>
      </div>
    </section>`),
    title: t('tHome'),
  };
}

/* ====================== 2. اختيار المحطة ====================== */
function stations() {
  const locked = (year, title, text, req) => `
    <article class="card p-5 bg-slate-50 opacity-80" aria-disabled="true">
      <div class="flex items-center justify-between mb-2"><span class="chip chip-mute">${icon('lock', 'w-3 h-3')} ${t('soon')}</span><span class="text-xs text-mute">${year}</span></div>
      <h3 class="text-lg text-slate2 mb-1">${title}</h3><p class="text-sm text-mute">${text}</p>
      <p class="text-xs text-mute mt-2">${t('unlocksAfter', { r: req })}</p>
    </article>`;
  return {
    html: wrap(`
    ${stageBar(1)}
    <div class="mt-4 mb-6">
      <h1 class="text-3xl md:text-4xl">${t('stationsTitle')}</h1>
      <p class="text-lg text-slate2 mt-1">${t('stationsText')}</p>
    </div>

    <div class="grid lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-7 card overflow-hidden">
        <div class="aspect-[4/3.4] bg-sand">${mapSvg()}</div>
        <p class="p-3 text-xs text-slate2 border-t border-slate-200">${t('mapNote')}</p>
      </section>

      <div class="lg:col-span-5 space-y-4">
        <article class="card p-5 !border-2 !border-gold">
          <div class="flex items-center justify-between mb-2"><span class="chip chip-ok">${t('available')}</span><span class="text-xs text-slate2">${t('year1')}</span></div>
          <h3 class="text-2xl mb-1">${S.title}</h3><p class="text-slate2 text-sm">${S.summary}</p>
          <dl class="grid grid-cols-3 gap-2 my-4 text-center">
            <div class="rounded-lg bg-slate-50 p-2"><dt class="text-xs text-slate2">${t('duration')}</dt><dd class="font-cairo font-bold text-sm">${t('minutes', { n: S.durationMin })}</dd></div>
            <div class="rounded-lg bg-slate-50 p-2"><dt class="text-xs text-slate2">${t('complexity')}</dt><dd class="font-cairo font-bold text-sm">${S.complexity}</dd></div>
            <div class="rounded-lg bg-slate-50 p-2"><dt class="text-xs text-slate2">${t('tool')}</dt><dd class="font-cairo font-bold text-xs">${S.tool}</dd></div>
          </dl>
          <button data-action="enter-station" class="btn-gold w-full text-lg">${t('enterStation')} ${fwd()}</button>
        </article>
        ${locked(t('year1'), t('st2Title'), t('st2Text'), t('st2Req'))}
        ${locked(t('year9'), t('st3Title'), t('st3Text'), t('st3Req'))}
      </div>
    </div>`),
    mount(root) { root.querySelector('[data-map-pin]')?.addEventListener('click', () => root.querySelector('[data-action="enter-station"]').click()); },
    title: t('tStations'),
  };
}

/* ====================== 3. الموقف (الإحاطة) ====================== */
function briefing() {
  const b = S.briefing;
  const tone = { crimson: 'text-crimson', gold: 'text-gold-dark', cerulean: 'text-cerulean' };
  return {
    html: wrap(`
    ${crumbs([{ label: t('navStations'), href: '#/stations' }, stationCrumb()])}
    ${stageBar(1)}
    <div class="grid lg:grid-cols-12 gap-6 mt-4 items-start">
      <section class="lg:col-span-7 card p-5 md:p-7">
        <h1 class="text-3xl md:text-4xl">${b.headline}</h1>
        <p class="text-lg text-slate2 mt-2">${b.text}</p>
        <div class="grid sm:grid-cols-3 gap-3 my-6">
          ${b.crises.map((c) => `<div class="rounded-lg bg-slate-50 p-4"><span class="${tone[c.tone]}">${icon(c.icon, 'w-6 h-6')}</span><h3 class="text-base mt-2 mb-1">${c.title}</h3><p class="text-xs text-slate2">${c.text}</p></div>`).join('')}
        </div>
        <div class="rounded-xl bg-sand border border-gold/30 p-5">
          <h2 class="text-xl md:text-2xl mb-1">${b.conundrum}</h2>
          <p class="text-xs text-slate2 mt-3 flex items-center gap-2">${icon('book', 'w-4 h-4 text-gold-dark shrink-0')}${t('sources')} ${b.sources}</p>
        </div>
        <a href="#/room" class="btn-gold text-lg w-full mt-6">${t('enterRoom')} ${fwd()}</a>
      </section>

      <aside class="lg:col-span-5 space-y-4">
        <section class="card overflow-hidden">
          <div class="aspect-[32/15]">${terrainSvg({ uhud: t('tUhud'), west: t('tWest'), east: t('tEast'), oasis: t('tOasis') })}</div>
          <div class="p-4"><h3 class="text-base mb-2">${t('terrainTitle')}</h3>
            <ul class="space-y-2 text-sm">${b.terrain.map((x) => `<li class="lozenge">${x.text}</li>`).join('')}</ul></div>
        </section>
        <section class="card p-5">
          <h3 class="text-lg mb-4">${t('baselineTitle')}</h3>
          <div class="space-y-4">${IND.map((i) => indBar({ label: i.label, value: S.baseline.values[i.key], from: 0, note: S.baseline.notes[i.key] })).join('')}</div>
        </section>
      </aside>
    </div>`),
    mount(root) {
      E.startJourney();
      animateMeters(root, 1100);
    },
    title: t('tBriefing'),
  };
}

/* ====================== 4. غرفة القرار ====================== */
function room() {
  const st = E.getState();
  const tried = st.triedOptions;
  const r = S.room;
  const canReveal = E.hasTried();
  const optCard = ([k, o]) => {
    const was = tried.includes(k);
    return `
    <article class="card p-5">
      <div class="flex items-start gap-3">
        <span class="w-11 h-11 shrink-0 rounded-lg bg-sand text-gold-dark grid place-items-center">${icon(o.icon, 'w-6 h-6')}</span>
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1"><span class="text-sm font-bold text-gold-dark">${t('optionN', { k: letter(k) })}</span>${was ? `<span class="chip chip-mute">${t('tried')}</span>` : ''}</div>
          <h3 class="text-lg">${o.title}</h3>
          <p class="text-sm text-slate2 mt-1">${o.text}</p>
          ${was ? `<p class="text-xs mt-2 text-crimson font-semibold">${t('triedResult', { tag: o.report.tag, d: signed(E.deltaOf(k, 'cohesion')) })}</p>` : ''}
        </div>
      </div>
      <button class="btn-navy w-full sm:w-auto mt-4" data-action="simulate" data-opt="${k}">${t('simulate')} ${fwd('w-4 h-4')}</button>
    </article>`;
  };
  return {
    html: wrap(`
    ${crumbs([{ label: t('navStations'), href: '#/stations' }, stationCrumb('#/briefing'), { label: t('crumbRoom') }])}
    ${stageBar(2)}
    <div class="grid lg:grid-cols-12 gap-6 mt-4 items-start">
      <div class="lg:col-span-8 space-y-5">
        <section class="card p-5 border-s-4 !border-s-crimson">
          <h1 class="text-2xl md:text-3xl">${r.dossier}</h1>
          <p class="text-slate2 mt-2">${r.text}</p>
        </section>
        <section>
          <h2 class="text-2xl">${t('chooseTitle')}</h2>
          <p class="text-sm text-slate2 mb-4">${t('chooseText')}</p>
          <div class="space-y-4">${Object.entries(S.options).map(optCard).join('')}</div>
        </section>
        <section class="card p-5 ${canReveal ? 'bg-sand !border-gold' : 'bg-slate-50'}">
          <div class="flex flex-col sm:flex-row sm:items-center gap-4">
            <span class="w-12 h-12 rounded-xl grid place-items-center ${canReveal ? 'bg-gold text-white' : 'bg-slate-200 text-mute'}">${icon(canReveal ? 'unlock' : 'lock', 'w-6 h-6')}</span>
            <div class="flex-1"><h2 class="text-xl">${t('revealTitle')}</h2>
            <p class="text-sm text-slate2">${canReveal ? t('revealReady') : t('revealLocked')}</p></div>
            <button class="btn-gold" data-action="reveal" ${canReveal ? '' : 'disabled aria-disabled="true"'}>${icon('spark', 'w-5 h-5')} ${t('revealBtn')}</button>
          </div>
        </section>
      </div>

      <aside class="lg:col-span-4 lg:sticky lg:top-20 card p-5">
        <h2 class="text-lg mb-3">${t('nowIndicators')}</h2>
        ${gauge({ value: S.baseline.values.cohesion, label: ind('cohesion').short, sub: S.baseline.notes.cohesion, id: 'rg' })}
        <div class="space-y-4 mt-4">
          ${['economy', 'security'].map((k) => indBar({ label: ind(k).short, value: S.baseline.values[k], note: S.baseline.notes[k] })).join('')}
        </div>
      </aside>
    </div>`),
    mount(root) { animateMeters(root, 900); },
    title: t('tRoom'),
  };
}

/* ====================== 5. نتيجة القرار ====================== */
function report() {
  const st = E.getState();
  const k = st.currentOption;
  const o = S.options[k];
  const rp = o.report;
  const base = S.baseline.values, aft = o.after;
  const dCoh = aft.cohesion - base.cohesion;
  return {
    html: wrap(`
    ${crumbs([{ label: t('navStations'), href: '#/stations' }, stationCrumb('#/briefing'), { label: t('crumbRoom'), href: '#/room' }, { label: t('crumbReport') }])}
    ${stageBar(2)}
    <div class="grid lg:grid-cols-12 gap-6 mt-4 items-start">
      <div class="lg:col-span-8 space-y-5">
        <section class="card p-5 md:p-7">
          <p class="text-sm text-slate2"><b class="text-gold-dark">${t('yourChoice', { k: letter(k) })}</b> — ${o.title}</p>
          <h1 class="text-2xl md:text-3xl my-3">${rp.title}</h1>
          <p class="text-lg text-slate2">${rp.text}</p>
          ${rp.gains ? `<div class="rounded-xl bg-emerald/5 border border-emerald/20 p-4 md:p-5 mt-5">
            <h2 class="text-lg mb-3 flex items-center gap-2"><span class="text-emerald">${icon('check', 'w-5 h-5', 2.5)}</span>${t('gainsTitle')}</h2>
            <ul class="space-y-2">${rp.gains.map((g) => `<li><b class="font-cairo">${g.head}</b> <span class="text-slate2 text-sm">${g.text}</span></li>`).join('')}</ul>
          </div>` : ''}
          <div class="rounded-xl bg-crimson/5 border border-crimson/20 p-4 md:p-5 mt-4">
            <h2 class="text-lg mb-3 flex items-center gap-2"><span class="text-crimson">${icon('warn', 'w-5 h-5')}</span>${t('reasonsTitle')}</h2>
            <ul class="space-y-2">${rp.reasons.map((x) => `<li><b class="font-cairo">${x.head}</b> <span class="text-slate2 text-sm">${x.text}</span></li>`).join('')}</ul>
          </div>
        </section>
        <div class="flex flex-col sm:flex-row gap-3">
          <button class="btn-gold flex-1 text-lg" data-action="reveal">${icon('spark', 'w-5 h-5')} ${t('revealTitle')}</button>
          <a href="#/room" class="btn-ghost">${icon('refresh', 'w-5 h-5')} ${t('tryAnother')}</a>
        </div>
      </div>

      <aside class="lg:col-span-4 lg:sticky lg:top-20 card p-5">
        <h2 class="text-lg mb-3">${t('impactTitle')}</h2>
        ${gauge({ value: aft.cohesion, from: base.cohesion, label: ind('cohesion').short, sub: `<span dir="ltr" class="font-bold ${dCoh < 0 ? 'text-crimson' : 'text-emerald'}">${dCoh < 0 ? '▼' : '▲'} ${dCoh > 0 ? '+' : ''}${dCoh}%</span>`, id: 'rp' })}
        <p class="text-center text-sm text-crimson mt-2">${rp.notes.cohesion}</p>
        <div class="space-y-4 mt-4">
          ${['economy', 'security'].map((key) => indBar({ label: ind(key).short, value: aft[key], from: base[key], note: rp.notes[key], delta: aft[key] - base[key] })).join('')}
        </div>
      </aside>
    </div>`),
    mount(root) { animateMeters(root, 1200); },
    title: t('tReport'),
  };
}

/* ====================== 6. الحل النبوي ====================== */
function wisdom() {
  const p = S.prophetic;
  const worst = E.worstValues();
  const worstOpt = E.worstOption();
  const gap = E.leadershipGap();
  const highlight = p.text.replace(p.highlight, `<b class="text-gold-dark">${p.highlight}</b>`);
  return {
    html: wrap(`
    ${crumbs([{ label: t('navStations'), href: '#/stations' }, stationCrumb('#/briefing'), { label: t('crumbWisdom') }])}
    ${stageBar(3)}
    <div class="grid lg:grid-cols-12 gap-6 mt-4 items-stretch">
      <section class="lg:col-span-5 card p-6 text-center">
        ${gauge({ value: p.after.cohesion, from: worst.cohesion, label: ind('cohesion').short, size: 'w-56 h-56', id: 'wg' })}
        <p class="chip chip-ok mt-3 mx-auto w-fit">▲ ${t('jump', { n: signed(p.after.cohesion - worst.cohesion) })}</p>
        <p class="text-sm text-slate2 mt-4">${p.outcome}</p>
      </section>

      <section class="lg:col-span-7 card p-6 md:p-8">
        <h1 class="text-3xl md:text-4xl text-gold-dark">${p.title}</h1>
        <p class="text-lg font-semibold mt-2">${p.subtitle}</p>
        <p class="text-slate2 mt-4">${highlight}</p>
        <div class="space-y-4 mt-5">
          ${IND.filter((i) => i.key !== 'cohesion').map((i) => indBar({ label: i.short, value: p.after[i.key], from: worst[i.key], note: p.notes[i.key] })).join('')}
        </div>
      </section>
    </div>

    <section class="card mt-6 p-4 md:p-5 grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center" aria-label="${t('gapAria')}">
      <div class="flex items-center gap-3 rounded-lg bg-crimson/5 p-4">
        <div class="flex-1"><b class="font-cairo">${t('worstLabel')}</b><p class="text-xs text-slate2">${S.options[worstOpt].title}</p></div>
        <span class="text-2xl font-bold text-crimson" dir="ltr">${worst.cohesion}%</span></div>
      <div class="text-center"><span class="chip chip-gold !text-sm">${t('gap', { n: signed(gap) })}</span></div>
      <div class="flex items-center gap-3 rounded-lg bg-emerald/5 p-4">
        <div class="flex-1"><b class="font-cairo">${t('propheticLabel')}</b><p class="text-xs text-slate2">${p.title}</p></div>
        <span class="text-2xl font-bold text-emerald" dir="ltr">${p.after.cohesion}%</span></div>
    </section>

    <section class="mt-8">
      <h2 class="text-2xl md:text-3xl mb-4">${t('pillarsTitle')}</h2>
      <div class="grid md:grid-cols-3 gap-4">
        ${p.pillars.map((x) => `<article class="card p-5 flex flex-col">
          <span class="w-10 h-10 rounded-lg bg-sand text-gold-dark grid place-items-center mb-3">${icon(x.icon, 'w-5 h-5')}</span>
          <h3 class="text-lg mb-2">${x.title}</h3><p class="text-sm text-slate2 flex-1">${x.text}</p>
          <p class="text-sm font-bold text-gold-dark mt-3">${t('impactLbl')} ${x.impact}</p></article>`).join('')}
      </div>
    </section>

    ${p.remaining ? `<section class="card mt-6 p-5 md:p-7">
      <h2 class="text-2xl mb-2">${p.remaining.title}</h2>
      <p class="text-slate2 mb-4">${p.remaining.intro}</p>
      <ol class="grid md:grid-cols-3 gap-4">${p.remaining.items.map((x, i) => `<li class="rounded-xl bg-slate-50 p-4"><span class="text-sm font-bold text-gold-dark">${i + 1}</span><h3 class="text-base mb-1">${x.head}</h3><p class="text-sm text-slate2">${x.text}</p></li>`).join('')}</ol>
    </section>` : ''}

    <p class="text-sm text-slate2 mt-6 flex items-start gap-2">${icon('book', 'w-4 h-4 mt-1 text-gold-dark shrink-0')}<span><b class="text-navy">${t('refs')}</b> ${p.references}</span></p>

    <div class="flex flex-col sm:flex-row gap-3 mt-6">
      <button class="btn-gold flex-1 text-lg" data-action="to-card">${t('toCard')} ${fwd()}</button>
      <a href="#/room" class="btn-ghost">${icon('refresh', 'w-5 h-5')} ${t('tryAnother')}</a>
    </div>`),
    mount(root) { animateMeters(root, 2200); },
    title: t('tWisdom'),
  };
}

/* ====================== 7. بطاقة الأثر ====================== */
function card() {
  const st = E.getState();
  const c = S.impactCard;
  E.finish();
  const dur = E.fmtClock(E.elapsedMs(st.finishedAt));
  const pledged = st.pledged;
  const [originHead, ...originRest] = c.origin.split('.');
  return {
    html: wrap(`
    <div class="max-w-2xl mx-auto">
      <h1 class="sr-only">${t('cardTitle')}</h1>
      ${crumbs([{ label: t('navStations'), href: '#/stations' }, stationCrumb(), { label: t('crumbCard') }])}
      ${stageBar(4)}
      <div class="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate2">
        <span>${t('journeyTime')}: <b class="text-navy" dir="ltr">${dur}</b></span>
        <span>${t('triedCount')}: <b class="text-navy">${st.triedOptions.length}</b></span>
        <span>${t('finalCohesion')}: <b class="text-emerald" dir="ltr">${S.prophetic.after.cohesion}%</b></span>
      </div>

      <article id="impact-card" class="relative mt-5 rounded-2xl overflow-hidden border border-gold/50 shadow-lg pop">
        <div class="bg-navy text-white px-5 py-4 flex items-center justify-between">
          <b class="font-cairo text-lg flex items-center gap-2"><span class="text-gold">${icon('shield', 'w-5 h-5')}</span>${t('cardTitle')}</b>
          <span class="font-cairo font-extrabold text-3xl text-gold leading-none">${t('appName')}</span>
        </div>
        <div class="p-5 md:p-6 space-y-4" style="background:#FFFDF9">
          <div>
            <span class="text-sm text-gold-dark font-bold">${t('valueToday')}</span>
            <p class="font-cairo font-bold text-xl">${c.value}</p>
          </div>
          <div>
            <span class="text-sm text-gold-dark font-bold">${t('challengeToday')}</span>
            <p class="font-cairo font-bold text-xl md:text-2xl leading-relaxed bg-slate-100/80 rounded-lg p-4 mt-1">«${c.challenge}»</p>
          </div>
          <p class="text-sm text-slate2">${t('inspiredBy')} <b class="text-navy">${originHead}.</b> ${originRest.join('.').trim()}</p>
          <div class="flex items-center justify-between gap-4 border-t border-gold/20 pt-4">
            <div class="flex items-center gap-3"><div id="qr" class="w-16 h-16 bg-white rounded p-1 border border-slate-200"></div><span class="text-xs text-slate2">${t('scanToTry')}</span></div>
            <span class="text-sm font-bold ${pledged ? 'text-emerald' : 'text-slate2'}" data-pledge-status>${pledged ? t('pledgedStatus') : t('awaiting')}</span>
          </div>
        </div>
      </article>

      <div class="mt-5" id="pledge-row">${pledgeRow(pledged)}</div>

      <div class="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate2">
        ${liveDot()}
        <span><b class="text-navy text-lg" data-count="tried" dir="ltr">${fmtCount('tried')}</b> ${t('triedCard')}</span>
        <span class="text-mute">·</span>
        <span><b class="text-emerald text-lg" data-count="pledged" dir="ltr">${fmtCount('pledged')}</b> ${t('pledgesCard')}</span>
      </div>

      <div class="grid grid-cols-3 gap-3 mt-5">
        <button class="btn-ghost !px-3" data-action="share">${icon('share', 'w-5 h-5')} ${t('share')}</button>
        <button class="btn-ghost !px-3" data-action="download">${icon('download', 'w-5 h-5')} ${t('download')}</button>
        <a href="#/stations" class="btn-ghost !px-3">${icon('compass', 'w-5 h-5')} ${t('allStations')}</a>
      </div>
    </div>`),
    mount(root) {
      const url = location.origin + location.pathname;
      QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#0F172A', light: '#0000' } })
        .then((svg) => { const q = root.querySelector('#qr'); if (q) { q.innerHTML = svg; q.querySelector('svg')?.setAttribute('class', 'w-full h-full'); } })
        .catch(() => {});
    },
    title: t('tCard'),
  };
}

// شارة «مباشر» تظهر فقط عندما يكون العداد المشترك مفعّلاً
function liveDot() {
  if (!counterEnabled) return '';
  return `<span class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald"><span class="relative flex w-2 h-2"><span class="absolute inline-flex w-full h-full rounded-full bg-emerald opacity-60 animate-ping"></span><span class="relative inline-flex w-2 h-2 rounded-full bg-emerald"></span></span>${t('live')}</span>`;
}

function pledgeRow(pledged) {
  return pledged
    ? `<div class="rounded-lg bg-emerald/10 border border-emerald/30 text-emerald font-cairo font-bold text-lg min-h-[56px] flex items-center justify-center gap-2 pop">${icon('check', 'w-6 h-6', 2.5)} ${t('pledgedMsg')}</div>`
    : `<button class="btn-gold w-full text-xl min-h-[56px]" data-action="pledge">${icon('shield', 'w-6 h-6')} ${t('pledgeBtn')}</button>`;
}

/* ====================== الإجراءات (event delegation) ====================== */
export function onAction(action, el) {
  switch (action) {
    case 'enter-station': E.startJourney(); go('#/briefing'); break;
    case 'simulate': E.simulate(el.dataset.opt); go('#/report'); break;
    case 'reveal':
      if (!E.hasTried()) { toast(t('tryFirst')); return; }
      E.reveal(); go('#/wisdom'); break;
    case 'to-card': E.reveal(); go('#/card'); break;
    case 'pledge': {
      E.pledge();
      document.querySelector('#pledge-row').innerHTML = pledgeRow(true);
      const s = document.querySelector('[data-pledge-status]');
      if (s) { s.textContent = t('pledgedStatus'); s.className = 'text-sm font-bold text-emerald'; }
      break;
    }
    case 'download': downloadCard(); break;
    case 'share': shareCard(); break;
    case 'lang':
      setLang(getLang() === 'ar' ? 'en' : 'ar');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      break;
    case 'reset':
      if (E.hasStarted() && !confirm(t('confirmReset'))) return;
      E.resetJourney(); toast(t('resetDone')); go('#/'); if (location.hash === '' || location.hash === '#/') window.dispatchEvent(new HashChangeEvent('hashchange'));
      break;
    default: break;
  }
}

async function cardPng() {
  const node = document.getElementById('impact-card');
  if (!node) return null;
  if (document.fonts?.ready) await document.fonts.ready;
  return toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: '#FFFDF9' });
}
async function downloadCard() {
  try {
    toast(t('preparing'));
    const data = await cardPng();
    const a = document.createElement('a');
    a.href = data; a.download = 'samt-impact-card.png';
    document.body.appendChild(a); a.click(); a.remove();
  } catch { toast(t('imgFailed')); }
}
async function shareCard() {
  const text = t('shareText', { v: S.impactCard.value });
  const url = location.origin + location.pathname;
  try {
    const data = await cardPng();
    const blob = await (await fetch(data)).blob();
    const file = new File([blob], 'samt-impact-card.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text, url }); return; }
  } catch { /* نكمل بالمشاركة النصية */ }
  try {
    if (navigator.share) { await navigator.share({ title: t('appName'), text, url }); return; }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast(t('copied'));
  } catch { /* أُلغيت المشاركة */ }
}

export const routes = {
  '': { fn: home },
  stations: { fn: stations },
  briefing: { fn: briefing },
  room: { fn: room },
  report: { fn: report, guard: () => (E.getState().currentOption ? true : '#/room') },
  wisdom: { fn: wisdom, guard: () => (E.hasTried() ? true : '#/room') },
  card: { fn: card, guard: () => (E.getState().revealed && E.hasTried() ? true : E.hasTried() ? '#/wisdom' : '#/room') },
};
