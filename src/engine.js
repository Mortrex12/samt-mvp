import data from './data/station-01.json';
import enText from './data/station-01.en.json';
import { getLang } from './i18n.js';

// النصوص الإنجليزية تُدمج فوق العربية؛ الأرقام تبقى من ملف واحد فقط
function merge(a, b) {
  if (b === undefined) return a;
  if (Array.isArray(a)) return a.map((x, i) => merge(x, b[i]));
  if (a && typeof a === 'object') {
    const o = { ...a };
    Object.keys(b).forEach((k) => { o[k] = merge(a[k], b[k]); });
    return o;
  }
  return b;
}
const dataEn = merge(data, enText);
export const localStation = () => (getLang() === 'en' ? dataEn : data);

const KEY = 'samt.mvp.v1';
const PLEDGE_KEY = 'samt.mvp.pledges';
const BASE_PLEDGES = 12480; // رقم ابتدائي + زيادة محلية على هذا الجهاز

export const station = data;
export const OPTION_KEYS = Object.keys(data.options);
export const IND = data.indicators.map((i) => i.key);

const fresh = () => ({ startedAt: null, finishedAt: null, triedOptions: [], currentOption: null, revealed: false, pledged: false });

function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }

let state = fresh();
try { state = { ...fresh(), ...JSON.parse(safeGet(KEY) || '{}') }; } catch { state = fresh(); }
if (!Array.isArray(state.triedOptions)) state.triedOptions = [];

const save = () => safeSet(KEY, JSON.stringify(state));

export const getState = () => state;
export const hasStarted = () => !!state.startedAt;
export const hasTried = () => state.triedOptions.length > 0;

export function startJourney() {
  if (!state.startedAt) { state.startedAt = Date.now(); save(); }
}
export function simulate(key) {
  if (!data.options[key]) return;
  startJourney();
  state.currentOption = key;
  if (!state.triedOptions.includes(key)) state.triedOptions.push(key);
  save();
}
export function reveal() { state.revealed = true; save(); }
export function finish() { if (!state.finishedAt) { state.finishedAt = Date.now(); save(); } }
export function pledge() {
  if (state.pledged) return;
  state.pledged = true;
  safeSet(PLEDGE_KEY, String(getLocalPledges() + 1));
  save();
}
export function getLocalPledges() { return parseInt(safeGet(PLEDGE_KEY) || '0', 10) || 0; }
export const pledgeTotal = () => BASE_PLEDGES + getLocalPledges();

// إعادة التجربة (وضع الكشك): تمسح الرحلة وتُبقي عداد التعهدات المحلي
export function resetJourney() { state = fresh(); save(); }

// ===== حسابات مشتقة (لا أرقام مكتوبة يدوياً) =====
export const baselineOf = (k) => data.baseline.values[k];
export const afterOf = (opt, k) => data.options[opt].after[k];
export const deltaOf = (opt, k) => afterOf(opt, k) - baselineOf(k);

export function worstOption() {
  const tried = state.triedOptions;
  if (!tried.length) return null;
  return tried.reduce((w, k) => (afterOf(k, 'cohesion') < afterOf(w, 'cohesion') ? k : w));
}
export function worstValues() {
  const tried = state.triedOptions;
  const out = {};
  IND.forEach((k) => { out[k] = tried.length ? Math.min(...tried.map((o) => afterOf(o, k))) : baselineOf(k); });
  return out;
}
export const leadershipGap = () => {
  const w = worstOption();
  return w ? data.prophetic.after.cohesion - afterOf(w, 'cohesion') : 0;
};

export function elapsedMs(until) {
  if (!state.startedAt) return 0;
  return Math.max(0, (until || Date.now()) - state.startedAt);
}
export function fmtClock(ms) {
  const s = Math.floor(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
