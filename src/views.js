import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import { icon } from './icons.js';
import { mapSvg, terrainSvg } from './art.js';
import { stageBar, crumbs, gauge, indBar, animateMeters, toast, esc, COORDS } from './components.js';
import * as E from './engine.js';

const S = E.station;
const IND = S.indicators;
const wrap = (inner, extra = '') => `<main id="main" class="view max-w-6xl mx-auto px-4 md:px-8 pt-6 pb-16 ${extra}">${inner}</main>`;
const go = (hash) => { location.hash = hash; };

export function resumeRoute() {
  const st = E.getState();
  if (st.revealed) return '#/card';
  if (E.hasTried()) return '#/room';
  if (E.hasStarted()) return '#/briefing';
  return '#/stations';
}

/* ====================== 1. الرئيسية ====================== */
function home() {
  const st = E.getState();
  const started = E.hasStarted();
  const pillars = [
    ['01', 'CORE // 01', 'DAILY PRAXIS', 'خرائط وتضاريس تكتيكية', 'معاينة جغرافية للمحطة: التضاريس والحرّات والمسارات، لتفهم لماذا كانت القرارات على ذلك النحو.', 'layers'],
    ['02', 'CORE // 02', 'TELEMETRY', 'رصد لحظي للتماسك', 'قِس أثر قرارك على التماسك المجتمعي والاستقرار الاقتصادي والأمان عبر مؤشرات حيّة تتغير أمامك.', 'pulse'],
    ['03', 'CORE // 03', 'SUNNAH BENCHMARK', 'كشف الحل النبوي', 'قارن مساراتك البشرية بالمنهج النبوي الحكيم، واكتشف كيف جمع الحل بين الرحمة والحزم وبُعد النظر.', 'book'],
    ['04', 'CORE // 04', 'DAILY IMPACT', 'بطاقة الأثر اليومي', 'تحويل العبرة القيادية إلى تحدٍّ سلوكي واحد تطبّقه اليوم، مع بطاقة تحملها وتشاركها.', 'shield'],
  ];
  return {
    html: wrap(`
    <section class="text-center pt-6 md:pt-12 pb-10">
      <div class="inline-flex flex-wrap items-center justify-center gap-2 mb-5">
        <span class="chip chip-gold">OP-SYS // 01</span>
        <span class="text-sm text-slate2">من غرفة العمليات النبوية إلى واقعنا المعاصر</span>
      </div>
      <p class="mono text-[11px] text-slate2 mb-3">DATUM // ${COORDS}</p>
      <h1 class="font-cairo font-extrabold text-7xl md:text-9xl text-gold-dark leading-[1.15]">سَمْت</h1>
      <div class="h-1 w-40 mx-auto my-3 rounded-full bg-gradient-to-l from-transparent via-gold to-transparent"></div>
      <h2 class="font-cairo text-2xl md:text-3xl font-semibold mt-4">محاكي القرارات النبوية وإدارة الأزمات الكبرى</h2>
      <p class="max-w-2xl mx-auto mt-4 text-lg text-slate2">عِش لحظة القرار الاستراتيجي في قلب السيرة، واكتشف هندسة الحكمة القيادية، وطبّق أثرها في صلب واقعك المعاصر.</p>
      <div class="flex flex-col sm:flex-row gap-3 justify-center mt-8">
        <a href="${started ? resumeRoute() : '#/stations'}" class="btn-gold text-lg">${icon('arrowLeft', 'w-5 h-5')}${started ? 'تابع رحلتك' : 'ابدأ الرحلة الاستراتيجية'}</a>
        <a href="#pillars" data-scroll="pillars" class="btn-ghost text-lg">كيف تعمل التجربة؟ ${icon('info', 'w-5 h-5')}</a>
      </div>
      <div class="flex flex-wrap gap-2 justify-center mt-8">
        <span class="chip chip-mute">تجربة من 3 إلى 5 دقائق</span>
        <span class="chip chip-ok">${icon('check', 'w-3 h-3', 3)} توثيق مستند من أمهات كتب السيرة</span>
        <span class="chip chip-info">يعمل بدون إنترنت</span>
      </div>
    </section>

    <section id="pillars" class="scroll-mt-24 py-8">
      <div class="mb-6"><span class="tag">PILLARS // 04 OPERATIONAL CORES</span><h2 class="text-3xl md:text-4xl mt-1">منظومة التحليل والقياس الاستراتيجي</h2></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${pillars.map(([, core, en, title, text, ic]) => `
          <article class="card brackets p-5 flex flex-col">
            <div class="flex justify-between items-center mb-4"><span class="chip chip-mute">${en}</span><span class="tag text-gold-dark">${core}</span></div>
            <span class="w-12 h-12 grid place-items-center rounded-lg bg-slate-100 text-gold-dark mb-4">${icon(ic, 'w-6 h-6')}</span>
            <h3 class="text-xl mb-2">${title}</h3><p class="text-sm text-slate2 flex-1">${text}</p>
          </article>`).join('')}
      </div>
    </section>

    <section class="py-8">
      <div class="card p-5 md:p-8 grid lg:grid-cols-2 gap-8 items-center">
        <div class="card-navy brackets p-6 text-center">
          <div class="flex justify-between mono text-[10px] text-gold mb-2"><span>SECTOR // MADINAH NORTH</span><span>RADAR // BASELINE</span></div>
          ${gauge({ value: S.baseline.values.cohesion, label: 'SOCIAL COHESION', sub: 'نقطة البداية قبل أي قرار', id: 'hg' })}
          <div class="grid grid-cols-2 gap-3 mt-3 text-sm">
            ${['economy', 'security'].map((k) => `<div class="bg-white/5 rounded-lg p-3"><div class="text-slate-300">${IND.find((i) => i.key === k).short}</div><div class="font-mono text-2xl font-bold text-gold">${S.baseline.values[k]}%</div></div>`).join('')}
          </div>
        </div>
        <div>
          <span class="tag text-gold-dark">LIVE CASE STUDY // STATION ${S.number}</span>
          <h2 class="text-3xl md:text-4xl my-3">${S.title}: كيف تجمع قلوباً متفرقة؟</h2>
          <p class="text-slate2 text-lg">${S.summary}</p>
          <ul class="mt-5 space-y-2">
            ${Object.entries(S.options).map(([k, o]) => `<li class="flex items-center gap-3 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3"><span class="w-7 h-7 rounded-full bg-gold/15 text-gold-dark grid place-items-center font-mono text-xs font-bold">${k}</span><span class="text-sm">${o.title}</span></li>`).join('')}
          </ul>
          <p class="text-sm text-slate2 mt-4">ثلاثة قرارات بشرية مألوفة… فأيّها يصمد أمام الحل النبوي؟</p>
          <a href="#/stations" class="btn-gold mt-5">جرّب القرار بنفسك</a>
        </div>
      </div>
    </section>

    <section class="py-6">
      <div class="card p-5 flex flex-col md:flex-row gap-5 md:items-center md:justify-between bg-sand">
        <div class="flex items-center gap-4">
          <span class="w-14 h-14 rounded-xl bg-gold/20 text-gold-dark grid place-items-center">${icon('shield', 'w-7 h-7')}</span>
          <div><div class="font-mono text-3xl font-bold text-navy" data-pledge-total dir="ltr">${E.pledgeTotal().toLocaleString('en-US')}</div>
          <p class="text-sm text-slate2">تعهّدوا بتطبيق قيمة نبوية عبر المنصة <span class="text-mute">(عداد تجريبي: رقم ابتدائي + تعهّدات هذا الجهاز)</span></p></div>
        </div>
        <p class="text-sm md:max-w-sm"><b>التزام شرعي قطعي:</b> لا تجسيد للنبي ﷺ ولا للصحابة إطلاقاً. نعتمد حصراً على الخرائط والقرارات والمؤشرات والوثائق التاريخية.</p>
      </div>
    </section>`),
    mount(root) {
      animateMeters(root);
      root.querySelector('[data-scroll]')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('pillars').scrollIntoView({ behavior: 'smooth' }); });
    },
    title: 'سَمْت — محاكي القرارات النبوية',
  };
}

/* ====================== 2. اختيار المحطة ====================== */
function stations() {
  const locked = (n, year, title, text, req) => `
    <article class="card p-5 opacity-80 border-dashed bg-slate-50/70" aria-disabled="true">
      <div class="flex items-center justify-between mb-3"><span class="chip chip-mute">${icon('lock', 'w-3 h-3')} قريباً · LOCKED</span><span class="tag">${year} · STAGE // ${n}</span></div>
      <h3 class="text-xl text-slate2 mb-2">${title}</h3><p class="text-sm text-mute">${text}</p>
      <p class="text-xs text-mute mt-3">متطلب الفتح: ${req}</p>
    </article>`;
  return {
    html: wrap(`
    ${stageBar(1)}
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-5 mono text-[11px] text-emerald"><span>SIMULATION READY</span><span class="text-slate2">DATUM // ${COORDS}</span><span class="text-slate2">SECTOR // AL-HIJAZ THEATER</span></div>
    <div class="mt-3 mb-6"><span class="tag text-gold-dark">HISTORICAL DILEMMA THEATER</span>
      <h1 class="text-4xl md:text-5xl">اختر محطتك في السيرة</h1>
      <p class="text-lg text-slate2 mt-2 max-w-2xl">ثلاث محطات فاصلة صاغت هندسة المجتمعات؛ وفي كل محطة أزمة حقيقية معقدة بانتظار قرارك القيادي، وتفكيك معطياتها.</p></div>

    <div class="grid lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-7 card overflow-hidden brackets">
        <div class="flex items-center justify-between p-3 border-b border-gold/20 mono text-[11px]"><span>RADAR // HIJAZ THEATER</span><span class="text-slate2">${E.station.sectorAltitude} · TOPOGRAPHIC ZONE</span></div>
        <div class="aspect-[4/3.4] bg-sand">${mapSvg()}</div>
        <div class="flex flex-wrap justify-between gap-2 p-3 text-xs text-slate2 border-t border-gold/20"><span>مسار الهجرة النبوية: المسار الساحلي المعاكس (توضيحي)</span><span class="mono text-[10px]">PROJECTION: SCHEMATIC</span></div>
      </section>

      <aside class="lg:col-span-5 space-y-4">
        <div class="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3"><h2 class="text-xl">المحطات القيادية الاستراتيجية</h2><span class="chip chip-gold">03 STATIONS</span></div>
        <article class="card brackets p-5 !border-2 !border-gold">
          <div class="flex items-center justify-between mb-3"><span class="chip chip-ok"><i class="w-1.5 h-1.5 rounded-full bg-emerald"></i> متاحة الآن</span><span class="tag">1 AH · 622 CE · STAGE // ${S.number}</span></div>
          <h3 class="text-2xl mb-2">${S.title}</h3><p class="text-slate2 text-sm">${S.summary}</p>
          <div class="grid grid-cols-3 gap-2 my-4 text-center">
            <div class="rounded-lg bg-slate-50 p-2"><div class="text-[11px] text-slate2">زمن المحاكاة</div><b class="font-cairo">${S.durationMin} دقائق</b></div>
            <div class="rounded-lg bg-slate-50 p-2"><div class="text-[11px] text-slate2">التعقيد</div><b class="font-cairo">${S.complexity}</b></div>
            <div class="rounded-lg bg-slate-50 p-2"><div class="text-[11px] text-slate2">الأداة القيادية</div><b class="font-cairo text-xs">${S.tool}</b></div>
          </div>
          <button data-action="enter-station" class="btn-gold w-full text-lg">${icon('arrowLeft', 'w-5 h-5')} ادخل المحطة</button>
        </article>
        ${locked('02', '1 AH · 622 CE', 'الهجرة النبوية: كسر الحصار التكتيكي', 'الخروج المعجز، وهندسة خطة التمويه المعاكس، وتأمين شبكة الإمداد السري واختيار المسار البديل نحو يثرب.', 'إنجاز محطة بناء المجتمع')}
        ${locked('03', '9 AH · 630 CE', 'عام الوفود: إدارة التحالفات الكبرى', 'إدارة حراك دبلوماسي ضخم في تاريخ الجزيرة، وصياغة عهود الطاعة والتآخي مع وفود القبائل، وتثبيت السيادة الحضارية للمنظومة.', 'إنجاز المحطتين السابقتين')}
        <p class="text-xs text-slate2 flex items-start gap-2 bg-slate-50 rounded-lg p-3">${icon('shield', 'w-4 h-4 shrink-0 text-gold-dark')}كافة المعضلات مستندة حصراً إلى نصوص السيرة النبوية المحققة، والخريطة تخطيطية للتوضيح.</p>
      </aside>
    </div>`),
    mount(root) { root.querySelector('[data-map-pin]')?.addEventListener('click', () => root.querySelector('[data-action="enter-station"]').click()); },
    title: 'اختيار المحطة — سَمْت',
  };
}

/* ====================== 3. الإحاطة ====================== */
function briefing() {
  const b = S.briefing;
  const tone = { crimson: 'text-crimson', gold: 'text-gold-dark', cerulean: 'text-cerulean' };
  return {
    html: wrap(`
    ${crumbs([{ label: 'المحطات الاستراتيجية', href: '#/stations' }, { label: `المحطة ${S.number}: ${S.title}` }])}
    <div class="flex flex-wrap gap-2 mb-5"><span class="chip chip-gold">STG.${S.number}-M1</span><span class="chip chip-info">SITREP BROADCAST // LIVE</span><span class="chip chip-gold">STAGE ${S.number} // YEAR 1 AH (622 CE)</span></div>
    ${stageBar(1)}
    <div class="grid lg:grid-cols-12 gap-6 mt-6 items-start">
      <section class="lg:col-span-5 card overflow-hidden">
        <div class="p-3 flex justify-between mono text-[10px] text-slate2 border-b border-gold/20"><span class="text-gold-dark">TOPOGRAPHIC RECON // YATHRIB OASIS</span><span>SCHEMATIC</span></div>
        <div class="aspect-[32/15] relative">${terrainSvg({ uhud: 'جبل أُحد', west: 'حرة الوبرة (الغربية)', east: 'حرة واقم (الشرقية)', oasis: 'بساتين وواحة المزارع' })}</div>
        <div class="bg-navy text-white p-4 text-sm"><div class="flex justify-between mono text-[10px] text-gold mb-1"><span>GEO-DATUM // REGIONAL ELEVATION</span><span>ALT: ${S.sectorAltitude}</span></div>${b.scanNote}</div>
        <div class="p-4"><h3 class="text-lg mb-3">العوامل الطبيعية الحاكمة للقرار</h3>
          <div class="grid grid-cols-2 gap-3">${b.terrain.map((t) => `<div class="rounded-lg bg-slate-50 border border-slate-200 p-3"><span class="tag">${t.tag}</span><p class="text-sm mt-1 font-semibold">${t.text}</p></div>`).join('')}</div>
          <p class="text-[11px] text-mute mt-3">المشهد رسم تخطيطي توضيحي وليس تصويراً فوتوغرافياً.</p></div>
      </section>

      <section class="lg:col-span-7 card brackets p-5 md:p-8">
        <div class="flex justify-between flex-wrap gap-2 mb-3"><span class="chip chip-mute">SEC-LEVEL: PROPHETIC PRUDENCE</span><span class="tag text-gold-dark">STRATEGIC SITREP // REF: MDN-01-A-622</span></div>
        <h1 class="text-3xl md:text-4xl border-r-4 border-gold pr-3">${b.headline}</h1>
        <p class="text-lg text-slate2 mt-3">${b.text}</p>
        <div class="grid sm:grid-cols-3 gap-3 my-6">
          ${b.crises.map((c) => `<div class="rounded-lg bg-slate-50 p-4"><div class="flex justify-between items-start mb-2"><span class="tag ${tone[c.tone]}">${c.tag}</span><span class="${tone[c.tone]}">${icon(c.icon, 'w-5 h-5')}</span></div><h3 class="text-lg mb-1">${c.title}</h3><p class="text-xs text-slate2">${c.text}</p></div>`).join('')}
        </div>
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <div class="flex items-center justify-between mb-3"><h3 class="text-lg">مؤشرات نقطة البداية قبل التدخل النبوي</h3><span class="tag hidden sm:inline">BASELINE TELEMETRY // PRE-ACTION</span></div>
          <div class="space-y-3">${IND.map((i) => indBar({ label: i.label, value: S.baseline.values[i.key], from: 0, note: S.baseline.notes[i.key] })).join('')}</div>
        </div>
        <div class="rounded-xl bg-sand border border-gold/30 p-5 mt-6">
          <span class="tag text-gold-dark">LEADERSHIP CONUNDRUM // 01</span>
          <h2 class="text-2xl md:text-3xl my-2">${b.conundrum}</h2><p class="text-sm text-slate2">${b.conundrumNote}</p>
          <p class="text-xs text-slate2 mt-3 flex items-center gap-2 border-t border-gold/20 pt-3">${icon('book', 'w-4 h-4 text-gold-dark')}المصادر الموثّقة المعتمدة: ${b.sources}</p>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 mt-6">
          <a href="#/room" class="btn-gold text-lg flex-1">${icon('arrowLeft', 'w-5 h-5')} ادخل غرفة القرار</a>
          <a href="#/stations" class="btn-ghost">خريطة المحطات</a>
        </div>
      </section>
    </div>`),
    mount(root) {
      E.startJourney();
      animateMeters(root, 1100);
    },
    title: `الإحاطة — ${S.title}`,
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
    const d = E.deltaOf(k, 'cohesion');
    return `
    <article class="card p-5 ${was ? 'bg-slate-50' : ''}">
      <div class="flex items-start gap-3">
        <span class="w-12 h-12 shrink-0 rounded-lg bg-gold/15 text-gold-dark grid place-items-center">${icon(o.icon, 'w-6 h-6')}</span>
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1"><span class="tag text-gold-dark">OPTION // ${k}</span>${was ? '<span class="chip chip-mute">جُرِّب</span>' : '<span class="chip chip-gold">READY TO TEST</span>'}</div>
          <h3 class="text-lg md:text-xl">${o.title}</h3>
          <p class="text-sm text-slate2 mt-1">${o.text}</p>
        </div>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 mt-4">
        <button class="btn-navy sm:w-auto" data-action="simulate" data-opt="${k}"><span class="mono text-[11px] text-gold">SIMULATE SCENARIO</span> ${icon('arrowLeft', 'w-4 h-4')}</button>
        <p class="text-xs flex-1 rounded-lg px-3 py-2 ${was ? 'bg-crimson/10 text-crimson font-semibold' : 'bg-slate-100 text-slate2'}">${was ? `جرّبه سابقاً: ${o.report.tag} — التماسك <span dir="ltr">${d > 0 ? '+' : ''}${d}%</span>` : o.preview}</p>
      </div>
    </article>`;
  };
  return {
    html: wrap(`
    ${crumbs([{ label: 'المحطات الاستراتيجية', href: '#/stations' }, { label: `المحطة ${S.number}: ${S.title}`, href: '#/briefing' }, { label: 'غرفة القرار التكتيكي' }])}
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <span class="chip chip-mute">ROOM // STAGE 02 // TACTICAL SIMULATION</span>
      <span class="chip chip-bad"><i class="w-1.5 h-1.5 rounded-full bg-crimson animate-pulse"></i><span data-timer dir="ltr">${E.fmtClock(E.elapsedMs())}</span> REC</span>
    </div>
    ${stageBar(2)}
    <div class="grid lg:grid-cols-12 gap-6 mt-6 items-start">
      <div class="lg:col-span-7 space-y-6">
        <section class="card p-5 md:p-6 border-t-4 !border-t-crimson">
          <div class="flex justify-between flex-wrap gap-2 mb-2"><span class="tag">DOSSIER // YTH-HIST-01</span><span class="chip chip-bad">أزمة نشطة · ACTIVE CRISIS // CRITICAL</span></div>
          <h1 class="text-2xl md:text-3xl">${r.dossier}</h1><p class="text-slate2 mt-2">${r.text}</p>
          <div class="grid sm:grid-cols-3 gap-2 mt-4 rounded-lg bg-slate-50 p-3">${r.facts.map((f) => `<div><span class="tag block">${f.tag}</span><b class="font-cairo ${f.tone === 'crimson' ? 'text-crimson' : f.tone === 'gold' ? 'text-gold-dark' : ''}">${f.text}</b></div>`).join('')}</div>
        </section>
        <section>
          <span class="tag text-gold-dark">EXECUTIVE ACTION DELIBERATION</span>
          <h2 class="text-2xl md:text-3xl my-1">اختر قرارك القيادي لاختبار أثره الميداني:</h2>
          <p class="text-sm text-slate2 mb-4">كل قرار تجريبي يعكس منطق التفكير البشري التقليدي في إدارة الأزمات. سيقيس الرادار نتائجه الفورية وتداعياته على المدينة.</p>
          <div class="space-y-4">${Object.entries(S.options).map(optCard).join('')}</div>
        </section>
        <section class="card p-5 ${canReveal ? 'bg-sand border-gold' : 'bg-slate-50'}" id="reveal-box">
          <span class="tag text-gold-dark">STRATEGIC RESOLUTION // THE PROPHETIC PIVOT</span>
          <div class="flex flex-col sm:flex-row sm:items-center gap-4 mt-2">
            <span class="w-14 h-14 rounded-xl grid place-items-center ${canReveal ? 'bg-gold text-white glow' : 'bg-slate-200 text-mute'}">${icon(canReveal ? 'unlock' : 'lock', 'w-7 h-7')}</span>
            <div class="flex-1"><h2 class="text-xl md:text-2xl">اكشف الحل النبوي العظيم</h2>
            <p class="text-xs text-slate2">${canReveal ? 'تمّت تجربة قرار واحد على الأقل — الحل النبوي متاح الآن.' : 'يُتاح بعد تجربة قرار بشري واحد على الأقل لقياس الفجوة الاستراتيجية.'}</p></div>
            <button class="btn-gold" data-action="reveal" ${canReveal ? '' : 'disabled aria-disabled="true"'}>${icon('spark', 'w-5 h-5')} استعراض الحكمة النبوية</button>
          </div>
        </section>
      </div>

      <aside class="lg:col-span-5 lg:sticky lg:top-20">
        <div class="card-navy brackets p-5">
          <div class="flex justify-between mono text-[10px] text-gold"><span>TELEMETRY COCKPIT // LIVE</span><span>${COORDS}</span></div>
          <h2 class="text-xl my-2">مصفوفة القياس اللحظي للرادار</h2>
          ${gauge({ value: S.baseline.values.cohesion, label: 'CURRENT READOUT', sub: 'توجّس وانكشاف', id: 'rg' })}
          <p class="text-center text-crimson text-sm mt-1">${S.baseline.notes.cohesion}</p>
          <div class="space-y-3 mt-4">
            ${['economy', 'security'].map((k) => indBar({ label: IND.find((i) => i.key === k).label, value: S.baseline.values[k], dark: true, note: S.baseline.notes[k] })).join('')}
          </div>
          <div class="mt-4 rounded-lg bg-white/5 p-3 text-xs text-slate-300"><span class="mono text-gold text-[10px] block mb-1">PREDICTIVE IMPACT LOG</span>${tried.length ? `سُجّلت ${tried.length} محاكاة. اختر قراراً آخر أو اكشف الحل النبوي لتقارن النتائج.` : 'توقّع أثر القرار: لم يُسجّل قرار بعد — اختر أحد الخيارات لتشاهد الأثر على اللوحة.'}</div>
        </div>
      </aside>
    </div>`),
    mount(root) { animateMeters(root, 900); },
    title: 'غرفة القرار — سَمْت',
  };
}

/* ====================== 5. تقرير الأثر ====================== */
function report() {
  const st = E.getState();
  const k = st.currentOption;
  const o = S.options[k];
  const rp = o.report;
  const base = S.baseline.values, aft = o.after;
  const logRow = (key) => {
    const o2 = S.options[key];
    const s = key === k ? 'cur' : st.triedOptions.includes(key) ? 'tested' : 'skip';
    const lbl = { cur: ['CURRENT', 'chip-bad', 'border-t-2 !border-t-crimson bg-crimson/5'], tested: ['TESTED', 'chip-mute', ''], skip: ['SKIPPED', 'chip-mute', 'opacity-70'] }[s];
    const res = s === 'skip' ? 'UNTESTED' : `${o2.report.tag.length ? 'RESULT // ' + o2.after.cohesion + '%' : ''}`;
    return `<div class="card p-3 ${lbl[2]}"><div class="flex justify-between mb-1"><span class="chip ${lbl[1]}">${lbl[0]}</span><span class="tag">خيار ${key}</span></div><p class="text-sm font-semibold line-clamp-2">${o2.title}</p><p class="mono text-[10px] mt-1 ${s === 'skip' ? 'text-mute' : 'text-crimson'}">STATUS // ${res}</p></div>`;
  };
  const dCoh = aft.cohesion - base.cohesion;
  return {
    html: wrap(`
    ${crumbs([{ label: 'المحطات الاستراتيجية', href: '#/stations' }, { label: `المحطة ${S.number}: ${S.title}`, href: '#/briefing' }, { label: 'غرفة القرار التكتيكي', href: '#/room' }, { label: 'تقرير الأثر الميداني' }])}
    <div class="flex flex-wrap gap-2 mb-4"><span class="chip chip-bad">مكسب جزئي وثمن خفي · TRADE-OFF DETECTED</span><span class="chip chip-mute">STAGE 02 // SIMULATION IMPACT REPORT</span></div>
    ${stageBar(2)}
    <div class="grid lg:grid-cols-12 gap-6 mt-6 items-start">
      <div class="lg:col-span-7 space-y-5">
        <div class="card p-4 flex items-center justify-between gap-3"><div><span class="tag">SIMULATED SCENARIO [OPTION ${k}]</span><p class="font-cairo font-bold">الخيار المُجرَّب: ${o.title}</p></div><span class="chip chip-mute">EVALUATED</span></div>
        <section class="card p-5 md:p-7 border-r-4 !border-r-crimson">
          <div class="flex justify-between flex-wrap gap-2"><span class="tag text-crimson">TACTICAL OUTCOME // SYSTEM FEEDBACK</span><span class="tag">REF: SIM-REC-${String(st.triedOptions.length).padStart(3, '0')}</span></div>
          <h1 class="text-3xl md:text-4xl my-3">${rp.title}</h1><p class="text-lg text-slate2">${rp.text}</p>
          ${rp.gains ? `<div class="rounded-xl bg-emerald/5 border border-emerald/20 p-4 md:p-5 mt-5">
            <h2 class="text-xl mb-3 flex items-center gap-2"><span class="text-emerald">${icon('check', 'w-5 h-5', 2.5)}</span>ما الذي حقّقه هذا القرار؟</h2>
            <ul class="space-y-3">${rp.gains.map((g) => `<li><b class="font-cairo">${g.head}</b> <span class="text-slate2 text-sm">${g.text}</span></li>`).join('')}</ul>
          </div>` : ''}
          <div class="rounded-xl bg-slate-50 p-4 md:p-5 mt-5">
            <h2 class="text-xl mb-3 flex items-center gap-2"><span class="text-crimson">${icon('warn', 'w-5 h-5')}</span>لماذا لا يكفي هذا القرار؟ الثمن الخفي</h2>
            <ol class="space-y-4">${rp.reasons.map((r, i) => `<li class="flex gap-3"><span class="chip chip-bad h-fit mt-1">0${i + 1}</span><div><b class="font-cairo">${r.head}</b><p class="text-slate2 text-sm">${r.text}</p></div></li>`).join('')}</ol>
          </div>
        </section>
        <section><span class="tag">SIMULATION LOG MATRIX</span><div class="grid sm:grid-cols-3 gap-3 mt-2">${Object.keys(S.options).map(logRow).join('')}</div></section>
        <div class="flex flex-col sm:flex-row gap-3">
          <button class="btn-gold flex-1 text-lg" data-action="reveal">${icon('spark', 'w-5 h-5')} اكشف الحل النبوي العظيم</button>
          <a href="#/room" class="btn-ghost">${icon('refresh', 'w-5 h-5')} جرّب قراراً آخر</a>
        </div>
      </div>

      <aside class="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
        <div class="card-navy brackets p-5">
          <div class="flex justify-between mono text-[10px] text-gold mb-1"><span>TELEMETRY // MADINAH DATUM</span><span class="text-slate-300">T+02 SEC</span></div>
          <h2 class="text-xl mb-2">رادار الانعكاس التكتيكي</h2>
          ${gauge({ value: aft.cohesion, from: base.cohesion, label: 'SOCIAL COHESION', sub: `<span dir="ltr" class="font-mono ${dCoh < 0 ? 'text-crimson' : 'text-emerald'}">${dCoh < 0 ? '▼' : '▲'} ${dCoh > 0 ? '+' : ''}${dCoh}%</span>`, id: 'rp' })}
          <p class="text-center text-sm text-crimson bg-crimson/10 rounded-lg py-2 mt-2">${rp.notes.cohesion}</p>
          <div class="space-y-3 mt-4">
            ${['economy', 'security'].map((key) => indBar({ label: IND.find((i) => i.key === key).label, value: aft[key], from: base[key], dark: true, note: rp.notes[key], delta: aft[key] - base[key] })).join('')}
          </div>
          <div class="mt-4"><span class="mono text-[10px] text-gold">TELEMETRY DELTA LOG</span>
            <ul class="mt-2 space-y-1.5">${rp.log.map((l) => `<li class="flex justify-between gap-2 rounded bg-white/5 px-3 py-2 mono text-[10px]"><span class="text-slate-300">▸ ${l.k}</span><span class="${l.tone === 'gold' ? 'text-gold' : l.tone === 'ok' ? 'text-emerald' : 'text-crimson'}">${l.v}</span></li>`).join('')}</ul></div>
        </div>
        <div class="card p-4 flex items-center justify-between"><div><b class="font-cairo">إحداثيات مسرح القرار</b><p class="mono text-[11px] text-slate2">AZIMUTH // ${COORDS}</p></div><span class="chip chip-gold">SECTOR A-1</span></div>
      </aside>
    </div>`),
    mount(root) { animateMeters(root, 1200); },
    title: 'تقرير الأثر — سَمْت',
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
    ${crumbs([{ label: 'المحطات الاستراتيجية', href: '#/stations' }, { label: `المحطة ${S.number}: ${S.title}`, href: '#/briefing' }, { label: 'المرحلة 03: الحل النبوي العظيم' }])}
    <div class="flex flex-wrap gap-2 mb-4"><span class="chip chip-ok">الحل النبوي المعجز — وثيقة الإخاء</span><span class="chip chip-gold">PROPHETIC SOLUTION UNLOCKED ${icon('spark', 'w-3 h-3')}</span><span class="chip chip-mute">STAGE // 03: APEX REVELATION</span></div>
    ${stageBar(3)}
    <div class="grid lg:grid-cols-12 gap-6 mt-6 items-stretch">
      <section class="lg:col-span-5 card p-6 text-center bg-gradient-to-b from-white to-emerald/5">
        <div class="mono text-[10px] text-slate2 mb-2 flex justify-between"><span>RADAR COHESION INDEX</span><span class="chip chip-ok">أعلى أثر</span></div>
        <div class="glow rounded-full w-fit mx-auto">${gauge({ value: p.after.cohesion, from: worst.cohesion, label: 'التماسك والتضامن المدني', sub: '', dark: false, size: 'w-64 h-64', sweep: false, id: 'wg' })}</div>
        <p class="chip chip-ok mt-3 mx-auto w-fit">▲ +${p.after.cohesion - worst.cohesion}% قفزة استراتيجية نوعية</p>
        <p class="mono text-[10px] text-emerald mt-4">INTEGRATION STATUS // STRONG CONVERGENCE · ON TRACK</p>
        <p class="text-sm text-slate2 mt-1">${p.outcome}</p>
      </section>

      <section class="lg:col-span-7 card brackets p-6 md:p-8">
        <div class="flex justify-between flex-wrap gap-2 mb-2"><span class="chip chip-mute">DATUM 01 AH // 622 CE</span><span class="tag text-gold-dark">TACTICAL BREAKTHROUGH // PROTOCOL: AL-MU'AKHAH</span></div>
        <h1 class="text-3xl md:text-5xl text-gold-dark">${p.title}</h1>
        <p class="text-lg font-semibold mt-2">${p.subtitle}</p>
        <p class="text-slate2 mt-4">${highlight}</p>
        <div class="space-y-3 mt-5">
          ${IND.filter((i) => i.key !== 'cohesion').map((i) => indBar({ label: i.label, value: p.after[i.key], from: worst[i.key], note: p.notes[i.key] })).join('')}
        </div>
      </section>
    </div>

    <section class="card mt-6 p-4 md:p-5 grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center" aria-label="مقارنة الفجوة القيادية">
      <div class="flex items-center gap-3 rounded-lg bg-crimson/5 border border-crimson/20 p-4"><span class="text-crimson">${icon('warn', 'w-7 h-7')}</span>
        <div class="flex-1"><b class="font-cairo">قرارك البشري المجرَّب (أسوأ نتيجة)</b><p class="text-xs text-slate2">${S.options[worstOpt].title}</p></div><span class="font-mono text-2xl font-bold text-crimson" dir="ltr">${worst.cohesion}.0%</span></div>
      <div class="text-center"><span class="chip chip-gold !text-sm">الفجوة القيادية ▲ +${gap}%</span></div>
      <div class="flex items-center gap-3 rounded-lg bg-emerald/5 border border-emerald/20 p-4"><span class="text-emerald">${icon('check', 'w-7 h-7', 2.5)}</span>
        <div class="flex-1"><b class="font-cairo">الحل النبوي المعجز (المؤاخاة)</b><p class="text-xs text-slate2">تآخي عضوي وتكافل سكني ومعيشي متوازن</p></div><span class="font-mono text-2xl font-bold text-emerald" dir="ltr">${p.after.cohesion}%</span></div>
    </section>

    <section class="card brackets mt-6 p-5 md:p-8">
      <span class="tag text-gold-dark">EXECUTIVE WISDOM BRIEFING // CORE PILLARS</span>
      <h2 class="text-2xl md:text-4xl mt-1 mb-6">ركائز العبقرية النبوية في ميثاق المؤاخاة</h2>
      <div class="grid md:grid-cols-3 gap-4">
        ${p.pillars.map((x, i) => `<article class="rounded-xl bg-sand/70 border border-gold/20 p-5 flex flex-col"><div class="flex justify-between mb-3"><span class="w-10 h-10 rounded-lg bg-gold/20 text-gold-dark grid place-items-center">${icon(x.icon, 'w-5 h-5')}</span><span class="font-mono text-2xl font-bold text-gold">0${i + 1}</span></div>
          <h3 class="text-lg mb-2">${x.title}</h3><p class="text-sm text-slate2 flex-1">${x.text}</p><p class="lozenge text-sm font-bold text-gold-dark mt-3">الأثر: ${x.impact}</p></article>`).join('')}
      </div>
    </section>

    ${p.remaining ? `<section class="card mt-6 p-5 md:p-8 border-r-4 !border-r-gold">
      <span class="tag text-gold-dark">REALISM CHECK // REMAINING CHALLENGES</span>
      <h2 class="text-2xl md:text-3xl mt-1 mb-2">${p.remaining.title}</h2>
      <p class="text-slate2 mb-5">${p.remaining.intro}</p>
      <ol class="grid md:grid-cols-3 gap-4">${p.remaining.items.map((x, i) => `<li class="rounded-xl bg-slate-50 border border-slate-200 p-4"><span class="chip chip-gold mb-2">0${i + 1}</span><h3 class="text-lg mb-1">${x.head}</h3><p class="text-sm text-slate2">${x.text}</p></li>`).join('')}</ol>
    </section>` : ''}

    <section class="card mt-6 p-4 text-sm space-y-2">
      <p class="flex items-start gap-2">${icon('book', 'w-4 h-4 mt-1 text-gold-dark shrink-0')}<span><b>المراجع المعتمدة للتحليل:</b> ${p.references}</span></p>
      <p class="flex items-start gap-2 text-slate2">${icon('shield', 'w-4 h-4 mt-1 text-gold-dark shrink-0')}<span><b class="text-navy">التزام منهجي قطعي:</b> هذه الشاشة تمثل محاكاة فكرية وتحليلية استراتيجية معاصرة تهدف إلى إبراز عبقرية القرار النبوي دون أدنى تجسيد أو تمثيل بصري لذات النبي ﷺ أو صحابته.</span></p>
    </section>

    <div class="flex flex-col sm:flex-row gap-3 mt-6">
      <button class="btn-gold flex-1 text-xl py-4" data-action="to-card">${icon('arrowLeft', 'w-6 h-6')} استلم بطاقة أثرك القيادي اليومي</button>
      <a href="#/room" class="btn-ghost">${icon('refresh', 'w-5 h-5')} جرّب قراراً آخر</a>
    </div>`),
    mount(root) { animateMeters(root, 2200); },
    title: 'الحل النبوي — سَمْت',
  };
}

/* ====================== 7. بطاقة الأثر ====================== */
function card() {
  const st = E.getState();
  const c = S.impactCard;
  E.finish();
  const dur = E.fmtClock(E.elapsedMs(st.finishedAt));
  const pledged = st.pledged;
  return {
    html: wrap(`
    <div class="max-w-2xl mx-auto">
      <h1 class="sr-only">بطاقة الأثر اليومي والتعهد</h1>
      ${crumbs([{ label: 'المحطات الاستراتيجية', href: '#/stations' }, { label: `المحطة ${S.number}: ${S.title}` }, { label: 'بطاقة الأثر والتعهد' }])}
      <div class="flex flex-wrap gap-2 mb-4"><span class="chip chip-gold">STAGE 04 // DAILY IMPACT &amp; CIVIC PLEDGE</span><span class="chip chip-ok">MISSION ACCOMPLISHED</span></div>
      ${stageBar(4)}
      <div class="card mt-5 p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-50 text-sm">
        <span class="chip chip-mute">ARCHIVE 01-A</span>
        <span class="flex items-center gap-1.5">${icon('timer', 'w-4 h-4 text-gold-dark')}مدة الرحلة: <b class="font-mono" dir="ltr">${dur} MIN</b></span>
        <span class="flex items-center gap-1.5">${icon('sliders', 'w-4 h-4 text-gold-dark')}القرارات المجرَّبة: <b>${st.triedOptions.length}</b></span>
        <span class="flex items-center gap-1.5">${icon('check', 'w-4 h-4 text-emerald', 2.5)}التماسك النهائي: <b class="font-mono text-emerald" dir="ltr">${S.prophetic.after.cohesion}%</b></span>
      </div>

      <article id="impact-card" class="relative mt-6 rounded-2xl overflow-hidden border border-gold/50 shadow-xl pop">
        <div class="bg-navy text-white p-5 relative" style="background:linear-gradient(135deg,#0F172A,#1E293B)">
          <div class="flex justify-between items-start">
            <div class="mono text-[10px] text-slate-300 leading-5"><div>REF: SMT-ETH-01-M4</div><div>ISSUE: 1448 AH // VERIFIED</div></div>
            <div class="text-left"><div class="font-cairo font-extrabold text-5xl text-gold leading-none">سَمْت</div><div class="mono text-[9px] text-slate-300 mt-1">THE PROPHETIC IMPACT RADAR</div></div>
          </div>
          <div class="flex items-center justify-between mt-5"><span class="mono text-[10px] text-gold">CIVIC PLEDGE CERTIFICATE</span><b class="font-cairo text-lg flex items-center gap-2">بطاقة الأثر اليومي والتعهد القيادي <span class="text-gold">${icon('shield', 'w-5 h-5')}</span></b></div>
        </div>
        <div class="p-5 md:p-6 space-y-4" style="background:#FFFDF9">
          <div class="flex items-center gap-3 rounded-lg bg-sand border border-gold/20 p-3"><span class="w-11 h-11 rounded-lg bg-gold text-white grid place-items-center">${icon('link', 'w-6 h-6')}</span>
            <div class="flex-1"><span class="tag text-gold-dark block">LEADERSHIP VALUE FOCUS</span><b class="font-cairo text-lg">قيمة اليوم: ${c.value}</b></div><span class="chip chip-gold">${c.valueEn}</span></div>
          <div><span class="tag text-gold-dark">● CIVIC ACTION // تحدي اليوم الميداني</span>
            <p class="font-cairo font-bold text-xl md:text-2xl leading-relaxed bg-slate-100/80 rounded-lg p-4 mt-2">«${c.challenge}»</p></div>
          <div class="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm"><b class="text-gold-dark font-cairo flex items-center gap-2">${icon('book', 'w-4 h-4')}الأصل والسابقة التاريخية:</b><p class="text-slate2 mt-1">مستوحى من: <b class="text-navy">${c.origin.split('.')[0]}.</b> ${c.origin.split('.').slice(1).join('.').trim()}</p></div>
          <div class="flex items-center justify-between gap-4 border-t border-gold/20 pt-4">
            <div class="flex items-center gap-3"><div id="qr" class="w-16 h-16 bg-white rounded p-1 border border-slate-200"></div><span class="mono text-[9px] text-slate2 leading-4">SCAN TO<br>TRY SAMT</span></div>
            <div class="text-left"><b class="font-cairo text-sm">بطاقة تعهّد رقمية — سَمْت</b><p class="mono text-[9px] text-slate2" dir="ltr">MADINAH DATUM: 24.5247° N<br><span data-pledge-status>${pledged ? 'PLEDGED ✓' : 'AWAITING PLEDGE'}</span></p></div>
          </div>
        </div>
      </article>

      <div class="mt-5 flex flex-col sm:flex-row gap-3 items-stretch" id="pledge-row">
        ${pledgeRow(pledged)}
      </div>

      <div class="card mt-4 p-4 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3"><span class="w-12 h-12 rounded-lg bg-gold/15 text-gold-dark grid place-items-center">${icon('shield', 'w-6 h-6')}</span>
          <div><div class="font-mono text-3xl font-bold" data-pledge-total dir="ltr">${E.pledgeTotal().toLocaleString('en-US')}</div><p class="text-sm text-slate2">تعهّدوا بهذه القيمة القيادية <span class="text-mute text-xs">(عداد تجريبي في هذه النسخة)</span></p></div></div>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 mt-4">
        <button class="btn-ghost" data-action="share">${icon('share', 'w-5 h-5')} شارك البطاقة</button>
        <button class="btn-ghost" data-action="download">${icon('download', 'w-5 h-5')} حمّل كصورة (PNG)</button>
        <a href="#/stations" class="btn-ghost bg-slate-100">${icon('compass', 'w-5 h-5')} محطة جديدة في السيرة</a>
      </div>
      <p class="text-xs text-slate2 text-center mt-8 pt-4 border-t border-slate-200"><b class="text-navy">التزام شرعي ومنهجي صارم:</b> محاكاة تاريخية وفكرية تهدف إلى إبراز عبقرية القرار النبوي ومقاصد الشريعة في بناء المجتمعات، مع الالتزام التام بعدم تجسيد الشخوص النبوية الشريفة أو الصحابة رضوان الله عليهم بأي صورة أو تمثيل بصري.</p>
    </div>`),
    mount(root) {
      const url = location.origin + location.pathname;
      QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#0F172A', light: '#0000' } })
        .then((svg) => { const q = root.querySelector('#qr'); if (q) { q.innerHTML = svg; q.querySelector('svg')?.setAttribute('class', 'w-full h-full'); } })
        .catch(() => {});
    },
    title: 'بطاقة الأثر — سَمْت',
  };
}

function pledgeRow(pledged) {
  return pledged
    ? `<div class="flex-1 rounded-lg bg-emerald/10 border border-emerald/30 text-emerald font-cairo font-bold text-lg min-h-[56px] flex items-center justify-center gap-2 pop">${icon('check', 'w-6 h-6', 2.5)} تم تسجيل تعهّدك — بارك الله في عملك</div>`
    : `<div class="rounded-lg bg-slate-100 text-slate2 px-4 flex items-center gap-2 text-sm min-h-[56px]">${icon('timer', 'w-4 h-4')} في انتظار التعهد…</div>
       <button class="btn-gold flex-1 text-xl min-h-[56px]" data-action="pledge">${icon('shield', 'w-6 h-6')} أتعهّد بالتطبيق اليوم</button>`;
}

/* ====================== الإجراءات (event delegation) ====================== */
export function onAction(action, el) {
  switch (action) {
    case 'enter-station': E.startJourney(); go('#/briefing'); break;
    case 'simulate': E.simulate(el.dataset.opt); go('#/report'); break;
    case 'reveal':
      if (!E.hasTried()) { toast('جرّب قراراً واحداً على الأقل أولاً'); return; }
      E.reveal(); go('#/wisdom'); break;
    case 'to-card': E.reveal(); go('#/card'); break;
    case 'pledge': {
      E.pledge();
      document.querySelector('#pledge-row').innerHTML = pledgeRow(true);
      document.querySelectorAll('[data-pledge-total]').forEach((n) => { n.textContent = E.pledgeTotal().toLocaleString('en-US'); });
      const s = document.querySelector('[data-pledge-status]'); if (s) s.textContent = 'PLEDGED ✓';
      break;
    }
    case 'download': downloadCard(); break;
    case 'share': shareCard(); break;
    case 'reset':
      if (E.hasStarted() && !confirm('سيتم مسح رحلتك الحالية والبدء من جديد. هل أنت متأكد؟')) return;
      E.resetJourney(); toast('تمت إعادة التجربة'); go('#/'); if (location.hash === '' || location.hash === '#/') window.dispatchEvent(new HashChangeEvent('hashchange'));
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
    toast('جارٍ تجهيز الصورة…');
    const data = await cardPng();
    const a = document.createElement('a');
    a.href = data; a.download = 'samt-impact-card.png';
    document.body.appendChild(a); a.click(); a.remove();
  } catch { toast('تعذّر إنشاء الصورة — جرّب لقطة شاشة'); }
}
async function shareCard() {
  const text = `تعهّدت اليوم بقيمة «${S.impactCard.value}» عبر منصة سَمْت — محاكي القرارات النبوية.`;
  const url = location.origin + location.pathname;
  try {
    const data = await cardPng();
    const blob = await (await fetch(data)).blob();
    const file = new File([blob], 'samt-impact-card.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text, url }); return; }
  } catch { /* نكمل بالمشاركة النصية */ }
  try {
    if (navigator.share) { await navigator.share({ title: 'سَمْت', text, url }); return; }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('تم نسخ نص المشاركة والرابط');
  } catch { /* أُلغيت المشاركة */ }
}

export const routes = {
  '': { fn: home, step: 0 },
  stations: { fn: stations },
  briefing: { fn: briefing },
  room: { fn: room, guard: () => true },
  report: { fn: report, guard: () => (E.getState().currentOption ? true : '#/room') },
  wisdom: { fn: wisdom, guard: () => (E.hasTried() ? true : '#/room') },
  card: { fn: card, guard: () => (E.getState().revealed && E.hasTried() ? true : E.hasTried() ? '#/wisdom' : '#/room') },
};
