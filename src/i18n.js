// الترجمة: العربية هي الافتراضية، والإنجليزية خيار من الترويسة.
const LKEY = 'samt.lang';

let lang = 'ar';
try { lang = localStorage.getItem(LKEY) === 'en' ? 'en' : 'ar'; } catch { /* ignore */ }

export const getLang = () => lang;
export const isAr = () => lang === 'ar';

export function applyDocLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export function setLang(l) {
  lang = l === 'en' ? 'en' : 'ar';
  try { localStorage.setItem(LKEY, lang); } catch { /* ignore */ }
  applyDocLang();
}

// حروف الخيارات: أ/ب/ج بالعربية
const LETTERS = { ar: { A: 'أ', B: 'ب', C: 'ج' }, en: { A: 'A', B: 'B', C: 'C' } };
export const letter = (k) => LETTERS[lang][k] || k;

const dict = {
  ar: {
    appName: 'سَمْت',
    appTagline: 'محاكي القرارات النبوية',
    langSwitch: 'English',
    langSwitchLabel: 'Switch to English',
    skip: 'تخطَّ إلى المحتوى',
    homeAria: 'سَمْت — الرئيسية',
    navMain: 'التنقل الرئيسي',
    navStations: 'المحطات',
    restart: 'ابدأ من جديد',
    restartTitle: 'مسح الرحلة والبدء من جديد',
    confirmReset: 'سيتم مسح رحلتك الحالية والبدء من جديد. هل أنت متأكد؟',
    resetDone: 'تمت إعادة التجربة',
    footer: 'محاكاة فكرية لا تجسّد النبي ﷺ ولا الصحابة رضي الله عنهم بأي صورة، ومحتواها مستند إلى كتب السيرة المعتمدة.',

    stagesAria: 'مراحل الرحلة',
    stage1: 'الموقف', stage2: 'القرار', stage3: 'الحل النبوي', stage4: 'الأثر',
    crumbsAria: 'مسار الصفحة',

    // الرئيسية
    heroKicker: 'من السيرة النبوية إلى واقعنا اليوم',
    heroText: 'عِش لحظة القرار في قلب السيرة، وقارن اختيارك بالحل النبوي، ثم خذ معك قيمة تطبّقها اليوم.',
    start: 'ابدأ الرحلة',
    resume: 'تابع رحلتك',
    metaTime: 'من 3 إلى 5 دقائق',
    metaSources: 'مستند إلى كتب السيرة',
    howTitle: 'كيف تعمل التجربة؟',
    how1T: 'تعرّف على الموقف', how1: 'خريطة المحطة وتحدياتها ومؤشراتها قبل أي قرار.',
    how2T: 'اتخذ قرارك', how2: 'جرّب حلولاً بشرية مألوفة وشاهد أثرها على المؤشرات.',
    how3T: 'اكتشف الحل النبوي', how3: 'قارن نتائجك بالقرار النبوي وافهم سرّ تفوّقه.',
    how4T: 'طبّق الأثر', how4: 'بطاقة فيها تحدٍّ عملي واحد تطبّقه اليوم وتشاركه.',
    triedHome: 'جرّبوا المنصة',
    pledgesHome: 'تعهّدوا بتطبيق قيمة نبوية',
    live: 'مباشر',
    noDepiction: 'لا تجسيد للنبي ﷺ ولا للصحابة إطلاقاً؛ نعتمد على الخرائط والمؤشرات والنصوص التاريخية فقط.',

    // المحطات
    stationsTitle: 'اختر محطتك في السيرة',
    stationsText: 'في كل محطة أزمة حقيقية بانتظار قرارك.',
    available: 'متاحة الآن',
    soon: 'قريباً',
    duration: 'المدة',
    minutes: '{n} دقائق',
    complexity: 'التعقيد',
    tool: 'الأداة',
    enterStation: 'ادخل المحطة',
    unlocksAfter: 'تُفتح بعد: {r}',
    year1: '1 هـ', year9: '9 هـ',
    st2Title: 'الهجرة النبوية: كسر الحصار',
    st2Text: 'التخطيط للخروج، وخطة التمويه، واختيار المسار البديل نحو يثرب.',
    st2Req: 'محطة بناء المجتمع',
    st3Title: 'عام الوفود: إدارة التحالفات',
    st3Text: 'استقبال وفود القبائل، وصياغة العهود، وتثبيت أركان الدولة.',
    st3Req: 'المحطتين السابقتين',
    mapNote: 'خريطة توضيحية لمسار الهجرة (غير مقيسة)',
    mapAria: 'خريطة مبسّطة لمسار الهجرة بين مكة المكرمة والمدينة المنورة (غير مقيسة)',
    mapSea: 'البحر الأحمر', mapThawr: 'غار ثور', mapMakkah: 'مكة المكرمة', mapMadinah: 'المدينة المنورة',

    // الإحاطة
    stationN: 'المحطة {n}: {title}',
    terrainAria: 'مشهد تخطيطي لواحة يثرب والحرتين وجبل أحد',
    tUhud: 'جبل أُحد', tWest: 'الحرة الغربية', tEast: 'الحرة الشرقية', tOasis: 'واحة المزارع',
    terrainTitle: 'عوامل طبيعية مؤثرة',
    baselineTitle: 'المؤشرات قبل القرار',
    sources: 'المصادر:',
    enterRoom: 'ادخل غرفة القرار',

    // غرفة القرار
    crumbRoom: 'غرفة القرار',
    chooseTitle: 'اختر قرارك واختبر أثره',
    chooseText: 'كل خيار يمثّل حلاً بشرياً مألوفاً. جرّب واحداً أو أكثر.',
    optionN: 'الخيار {k}',
    tried: 'جُرِّب',
    simulate: 'جرّب هذا القرار',
    triedResult: '{tag} — التماسك {d}',
    revealTitle: 'اكشف الحل النبوي',
    revealReady: 'جرّبت قراراً واحداً على الأقل، والحل النبوي متاح الآن.',
    revealLocked: 'يُتاح بعد تجربة قرار واحد على الأقل.',
    revealBtn: 'اكشف الحل',
    nowIndicators: 'المؤشرات الآن',
    tryFirst: 'جرّب قراراً واحداً على الأقل أولاً',

    // التقرير
    crumbReport: 'نتيجة القرار',
    yourChoice: 'قرارك: الخيار {k}',
    gainsTitle: 'ماذا حقّق هذا القرار؟',
    reasonsTitle: 'لماذا لا يكفي؟',
    impactTitle: 'أثر القرار على المؤشرات',
    tryAnother: 'جرّب قراراً آخر',

    // الحل النبوي
    crumbWisdom: 'الحل النبوي',
    jump: '{n} مقارنة بقرارك',
    worstLabel: 'أضعف قرار جرّبته',
    propheticLabel: 'الحل النبوي',
    gap: 'الفرق: {n}',
    gapAria: 'مقارنة بين قرارك والحل النبوي',
    pillarsTitle: 'لماذا نجح الحل النبوي؟',
    impactLbl: 'الأثر:',
    refs: 'المراجع:',
    toCard: 'استلم بطاقة أثرك',

    // البطاقة
    crumbCard: 'بطاقة الأثر',
    journeyTime: 'مدة الرحلة',
    triedCount: 'القرارات المجرَّبة',
    finalCohesion: 'التماسك النهائي',
    cardTitle: 'بطاقة الأثر اليومي',
    valueToday: 'قيمة اليوم',
    challengeToday: 'تحدّي اليوم',
    inspiredBy: 'مستوحى من:',
    scanToTry: 'امسح الرمز لتجرّب سَمْت',
    pledgedStatus: 'تم التعهد ✓',
    awaiting: 'بانتظار تعهّدك',
    pledgeBtn: 'أتعهّد بالتطبيق اليوم',
    pledgedMsg: 'تم تسجيل تعهّدك — بارك الله فيك',
    triedCard: 'جرّبوا المنصة',
    pledgesCard: 'تعهّدوا بالتطبيق',
    share: 'شارك',
    download: 'حمّل صورة',
    allStations: 'المحطات',
    shareText: 'تعهّدت اليوم بقيمة «{v}» عبر سَمْت — محاكي القرارات النبوية.',
    preparing: 'جارٍ تجهيز الصورة…',
    imgFailed: 'تعذّر إنشاء الصورة — جرّب لقطة شاشة',
    copied: 'تم نسخ نص المشاركة والرابط',

    tHome: 'سَمْت — محاكي القرارات النبوية',
    tStations: 'اختيار المحطة — سَمْت',
    tBriefing: 'الموقف — سَمْت',
    tRoom: 'غرفة القرار — سَمْت',
    tReport: 'نتيجة القرار — سَمْت',
    tWisdom: 'الحل النبوي — سَمْت',
    tCard: 'بطاقة الأثر — سَمْت',
  },

  en: {
    appName: 'Samt',
    appTagline: 'Prophetic Decisions Simulator',
    langSwitch: 'العربية',
    langSwitchLabel: 'التبديل إلى العربية',
    skip: 'Skip to content',
    homeAria: 'Samt — Home',
    navMain: 'Main navigation',
    navStations: 'Stations',
    restart: 'Restart',
    restartTitle: 'Clear the journey and start over',
    confirmReset: 'Your current journey will be cleared. Are you sure?',
    resetDone: 'Journey restarted',
    footer: 'An intellectual simulation with no depiction of the Prophet ﷺ or his Companions in any form, based on authentic Seerah sources.',

    stagesAria: 'Journey stages',
    stage1: 'Situation', stage2: 'Decision', stage3: 'Prophetic solution', stage4: 'Impact',
    crumbsAria: 'Breadcrumb',

    heroKicker: 'From the Prophetic biography to our life today',
    heroText: 'Live the moment of decision at the heart of the Seerah, compare your choice with the Prophetic solution, and take away one value to apply today.',
    start: 'Start the journey',
    resume: 'Continue your journey',
    metaTime: '3–5 minutes',
    metaSources: 'Based on Seerah sources',
    howTitle: 'How it works',
    how1T: 'Understand the situation', how1: 'The station’s map, challenges and indicators before any decision.',
    how2T: 'Make your decision', how2: 'Try familiar human solutions and watch their effect on the indicators.',
    how3T: 'Discover the Prophetic solution', how3: 'Compare your results with the Prophetic decision and see why it excelled.',
    how4T: 'Apply the impact', how4: 'A card with one practical challenge to apply today and share.',
    triedHome: 'tried the platform',
    pledgesHome: 'pledged to apply a Prophetic value',
    live: 'Live',
    noDepiction: 'No depiction of the Prophet ﷺ or the Companions in any form; we rely only on maps, indicators and historical texts.',

    stationsTitle: 'Choose your Seerah station',
    stationsText: 'Each station holds a real crisis awaiting your decision.',
    available: 'Available now',
    soon: 'Coming soon',
    duration: 'Duration',
    minutes: '{n} min',
    complexity: 'Complexity',
    tool: 'Key tool',
    enterStation: 'Enter the station',
    unlocksAfter: 'Unlocks after: {r}',
    year1: '1 AH', year9: '9 AH',
    st2Title: 'The Hijrah: Breaking the Siege',
    st2Text: 'Planning the departure, the decoy plan, and choosing the alternative route to Yathrib.',
    st2Req: 'the Building Society station',
    st3Title: 'Year of Delegations: Managing Alliances',
    st3Text: 'Receiving tribal delegations, drafting covenants, and establishing the state.',
    st3Req: 'the two previous stations',
    mapNote: 'Illustrative map of the Hijrah route (not to scale)',
    mapAria: 'Simplified map of the Hijrah route between Makkah and Madinah (not to scale)',
    mapSea: 'Red Sea', mapThawr: 'Cave of Thawr', mapMakkah: 'Makkah', mapMadinah: 'Madinah',

    stationN: 'Station {n}: {title}',
    terrainAria: 'Schematic view of the Yathrib oasis, the two lava fields and Mount Uhud',
    tUhud: 'Mount Uhud', tWest: 'Western lava field', tEast: 'Eastern lava field', tOasis: 'Farm oasis',
    terrainTitle: 'Natural factors',
    baselineTitle: 'Indicators before the decision',
    sources: 'Sources:',
    enterRoom: 'Enter the decision room',

    crumbRoom: 'Decision room',
    chooseTitle: 'Choose a decision and test its impact',
    chooseText: 'Each option is a familiar human solution. Try one or more.',
    optionN: 'Option {k}',
    tried: 'Tried',
    simulate: 'Test this decision',
    triedResult: '{tag} — cohesion {d}',
    revealTitle: 'Reveal the Prophetic solution',
    revealReady: 'You have tried at least one decision; the Prophetic solution is now available.',
    revealLocked: 'Available after trying at least one decision.',
    revealBtn: 'Reveal',
    nowIndicators: 'Current indicators',
    tryFirst: 'Try at least one decision first',

    crumbReport: 'Decision result',
    yourChoice: 'Your decision: Option {k}',
    gainsTitle: 'What did this decision achieve?',
    reasonsTitle: 'Why is it not enough?',
    impactTitle: 'Impact on the indicators',
    tryAnother: 'Try another decision',

    crumbWisdom: 'Prophetic solution',
    jump: '{n} compared to your decision',
    worstLabel: 'Your weakest tested decision',
    propheticLabel: 'The Prophetic solution',
    gap: 'Difference: {n}',
    gapAria: 'Your decision compared with the Prophetic solution',
    pillarsTitle: 'Why did the Prophetic solution work?',
    impactLbl: 'Impact:',
    refs: 'References:',
    toCard: 'Get your impact card',

    crumbCard: 'Impact card',
    journeyTime: 'Journey time',
    triedCount: 'Decisions tested',
    finalCohesion: 'Final cohesion',
    cardTitle: 'Daily Impact Card',
    valueToday: 'Today’s value',
    challengeToday: 'Today’s challenge',
    inspiredBy: 'Inspired by:',
    scanToTry: 'Scan to try Samt',
    pledgedStatus: 'Pledged ✓',
    awaiting: 'Awaiting your pledge',
    pledgeBtn: 'I pledge to apply it today',
    pledgedMsg: 'Your pledge is recorded — may God bless your effort',
    triedCard: 'tried the platform',
    pledgesCard: 'pledged to apply it',
    share: 'Share',
    download: 'Download image',
    allStations: 'Stations',
    shareText: 'Today I pledged to practice “{v}” with Samt — the Prophetic Decisions Simulator.',
    preparing: 'Preparing the image…',
    imgFailed: 'Could not create the image — try a screenshot',
    copied: 'Share text and link copied',

    tHome: 'Samt — Prophetic Decisions Simulator',
    tStations: 'Choose a station — Samt',
    tBriefing: 'Situation — Samt',
    tRoom: 'Decision room — Samt',
    tReport: 'Decision result — Samt',
    tWisdom: 'Prophetic solution — Samt',
    tCard: 'Impact card — Samt',
  },
};

export function t(key, vars) {
  let s = dict[lang][key] ?? dict.ar[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}
