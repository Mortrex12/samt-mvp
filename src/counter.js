// عدّاد حقيقي مشترك بين كل المستخدمين عبر Firestore (REST، بلا SDK).
// مستند واحد: stats/global = { tried, pledged } — يُزاد بـ increment ذرّي على الخادم.
// قواعد الحماية في firestore.rules تسمح فقط بزيادة حقل واحد بمقدار 1 في كل طلب.

const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY;
const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID;
export const counterEnabled = !!(API_KEY && PROJECT);

const DOC = `projects/${PROJECT}/databases/(default)/documents/stats/global`;
const BASE = 'https://firestore.googleapis.com/v1/';
const FIELDS = ['tried', 'pledged'];
const CACHE_KEY = 'samt.counts.cache';  // آخر رقم من الخادم (للعرض الفوري وبدون إنترنت)
const QUEUE_KEY = 'samt.counts.queue';  // زيادات لم تصل الخادم بعد (تُعاد عند عودة الاتصال)
const POLL_MS = 30000;

function readJson(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } }
function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }

let server = readJson(CACHE_KEY, null);          // { tried, pledged } أو null قبل أول تحميل
let queue = readJson(QUEUE_KEY, []);             // ['tried', 'pledged', ...]
if (!Array.isArray(queue)) queue = [];

const intOf = (f) => parseInt(f?.integerValue ?? '0', 10) || 0;

function setServer(next) {
  server = { ...(server || { tried: 0, pledged: 0 }), ...next };
  writeJson(CACHE_KEY, server);
  paintCounts();
}

/** الرقم المعروض = آخر رقم من الخادم + زيادات هذا الجهاز التي في الطريق. */
export function getCount(field) {
  if (!counterEnabled || !server) return null;
  return server[field] + queue.filter((q) => q === field).length;
}

export function fmtCount(field) {
  const n = getCount(field);
  return n === null ? '—' : n.toLocaleString('en-US');
}

/** يحدّث كل عنصر [data-count="tried|pledged"] في الصفحة. */
export function paintCounts() {
  document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = fmtCount(el.dataset.count); });
}

export async function fetchCounts() {
  if (!counterEnabled) return;
  try {
    const res = await fetch(`${BASE}${DOC}?key=${API_KEY}`);
    if (res.status === 404) { setServer({ tried: 0, pledged: 0 }); return; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { fields = {} } = await res.json();
    setServer({ tried: intOf(fields.tried), pledged: intOf(fields.pledged) });
  } catch (e) {
    console.warn('[samt] تعذّر جلب العداد:', e.message);
  }
}

let flushing = false;
async function flush() {
  if (!counterEnabled || flushing || !queue.length) return;
  flushing = true;
  try {
    while (queue.length) {
      const field = queue[0];
      const res = await fetch(`${BASE}projects/${PROJECT}/databases/(default)/documents:commit?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          writes: [{ transform: { document: DOC, fieldTransforms: [{ fieldPath: field, increment: { integerValue: '1' } }] } }],
        }),
      });
      if (!res.ok) {
        // 4xx = رفض دائم (قواعد/إعداد) فلا نعيد المحاولة للأبد؛ غير ذلك نتركها في الطابور
        if (res.status >= 400 && res.status < 500) { queue.shift(); writeJson(QUEUE_KEY, queue); }
        throw new Error(`HTTP ${res.status}`);
      }
      const body = await res.json();
      queue.shift();
      writeJson(QUEUE_KEY, queue);
      const v = body.writeResults?.[0]?.transformResults?.[0];
      if (v) setServer({ [field]: intOf(v) }); else paintCounts();
    }
  } catch (e) {
    console.warn('[samt] تعذّر إرسال الزيادة (ستُعاد لاحقاً):', e.message);
  } finally {
    flushing = false;
  }
}

/** يزيد العداد بمقدار 1 (يظهر فوراً، ويُرسل للخادم، ويُعاد إرساله إن انقطع الاتصال). */
export function increment(field) {
  if (!FIELDS.includes(field)) return;
  queue.push(field);
  writeJson(QUEUE_KEY, queue);
  paintCounts();
  flush();
}

/** يبدأ التحميل والتحديث الدوري (كل 30 ثانية والصفحة ظاهرة). */
export function startCounter() {
  if (!counterEnabled) {
    console.warn('[samt] العداد غير مفعّل: أضف VITE_FIREBASE_API_KEY و VITE_FIREBASE_PROJECT_ID في .env.local');
    return;
  }
  const tick = () => { flush().then(fetchCounts); };
  tick();
  setInterval(() => { if (document.visibilityState === 'visible') tick(); }, POLL_MS);
  window.addEventListener('online', tick);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
}
