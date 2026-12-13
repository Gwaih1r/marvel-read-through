import { firebaseConfig } from './config.js';
import { ART } from './art.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const APP_VERSION = '4.2.0';

/* ================= helpers ================= */
const $ = id => document.getElementById(id);
const app = $('app'), toastHost = $('toastHost'), sheetHost = $('sheetHost'), navHost = $('nav'), stickyHost = $('stickyHost');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/* AP style month abbreviations for dates */
const APM = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const short = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return APM[+m - 1] + ' ' + (+d) + (+y !== new Date().getFullYear() ? ', ' + y : ''); };
const longDate = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return APM[+m - 1] + ' ' + (+d) + ', ' + y; };
const fmt = n => Math.round(n).toLocaleString('en-US');
const plural = (n, w, p) => fmt(n) + ' ' + (n === 1 ? w : (p || w + 's'));
const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const starTxt = v => '★'.repeat(Math.floor(v)) + (v % 1 ? '½' : '');
const FULLMON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* "1 Nov 1998 - 1 Jun 1999" -> "November 1998 to June 1999"; same year -> "March to August 2003" */
function pubRange(s) {
  if (!s) return '';
  const p = String(s).split(/\s+-\s+/).map(x => { const m = /(\d{1,2})?\s*([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(x); return m ? { mo: MON.indexOf(m[2].slice(0, 1).toUpperCase() + m[2].slice(1, 3).toLowerCase()), y: m[3] } : null; });
  if (!p[0] || p[0].mo < 0) return s;
  const a = p[0], b = p[1];
  if (!b || b.mo < 0 || (a.mo === b.mo && a.y === b.y)) return FULLMON[a.mo] + ' ' + a.y;
  return a.y === b.y ? FULLMON[a.mo] + ' to ' + FULLMON[b.mo] + ' ' + b.y : FULLMON[a.mo] + ' ' + a.y + ' to ' + FULLMON[b.mo] + ' ' + b.y;
}
const isPre = c => c && c.era === 'pre';
const isSW = c => c && (c.era === 'sw' || c.era === 'swl');
const isLeg = c => c && c.era === 'swl';
const isUlt = c => c && c.era === 'ult';
const isDC = c => c && (c.era === 'n52' || c.era === 'reb' || c.era === 'abs');
/* DC chapter names: the New 52 and Rebirth guides each number their own chapters, and the Rebirth guide opens with a Prologue. */
const DCW = { n52: 'New 52', reb: 'Rebirth', abs: 'Absolute' };
const dcLabel = c => !c.num ? 'DC Prologue' : c.name === DCW[c.era] ? c.name : DCW[c.era] + ' ' + c.num + ': ' + c.name;
const chLabel = c => isDC(c) ? dcLabel(c) : isUlt(c) ? 'Ultimate ' + c.num + ': ' + c.name : isLeg(c) ? 'Legends ' + c.num + ': ' + c.name : isSW(c) ? 'Star Wars ' + c.num + ': ' + c.name : isPre(c) ? 'Pre-Modern ' + c.num + ': ' + c.name : c.num ? 'Chapter ' + c.num + ': ' + c.name : c.name;
const chNo = c => isDC(c) ? (c.num ? DCW[c.era] + ' Chapter ' + c.num : 'DC Prologue') : isUlt(c) ? 'Ultimate Chapter ' + c.num : isLeg(c) ? 'Legends Chapter ' + c.num : isSW(c) ? 'Star Wars Chapter ' + c.num : isPre(c) ? 'Pre-Modern Chapter ' + c.num : c.num ? 'Chapter ' + c.num : 'Prologue';
const chAbbr = c => isDC(c) ? (c.num ? DCW[c.era] + ' ' + c.num : 'DC Prologue') : isUlt(c) ? 'Ultimate ' + c.num : isLeg(c) ? 'Legends ' + c.num : isSW(c) ? 'Star Wars ' + c.num : isPre(c) ? 'Pre-Modern ' + c.num : c.num ? 'Ch. ' + c.num : 'Prologue';
const chList = c => (isDC(c) ? (c.num ? ({ n52: 'N', reb: 'R', abs: 'A' })[c.era] + c.num + '. ' : '') : isUlt(c) ? 'U' + c.num + '. ' : isLeg(c) ? 'L' + c.num + '. ' : isSW(c) ? 'SW' + c.num + '. ' : isPre(c) ? 'PM' + c.num + '. ' : c.num ? c.num + '. ' : '') + c.name;
/* Two universes. Marvel has two eras (Pre-Modern and Modern) that share one reading plan and Marvel time.
   Star Wars (added Nov. 29, 2026) is its own universe: its own chapters, galactic timeline and stats,
   in Comic Book Reading Orders order. The daily goal, streak and calendar count both.
   Star Wars has two eras of its own: Canon (Marvel, 2015 on) and Legends (Dark Horse, 1991-2014, added Nov. 29, 2026).
   Marvel's Ultimate tab (Nov. 29, 2026) was retired Dec. 7, 2026: the guide's Chapter 28, New Ultimate, now carries that run.
   Its code paths stay so the tab could come back, but no chapter has era 'ult'.
   DC (added Dec. 6, 2026) is a third universe from the Continuity Guide's DC pages, with two eras: New 52 and Rebirth
   (the Rebirth guide's Prologue sits at the front of Rebirth). The Absolute Universe, DC's third era, follows the r/AbsoluteUniverse
   reading guide instead (Kyle's pick, Dec. 6, 2026), since the Continuity Guide's Absolute page isn't finished.
   Stats are kept apart for each universe (Kyle's call, Dec. 6, 2026): progress, pace, forecasts, the calendar, milestones
   and Wrapped all count one universe at a time. Only the reading streak counts every universe; since Dec. 7, 2026 each universe has its own daily goal. */
const ERAS = [['pre', 'Pre-Modern'], ['modern', 'Modern'], ['ult', 'Ultimate'], ['n52', 'New 52'], ['reb', 'Rebirth'], ['abs', 'Absolute'], ['sw', 'Canon'], ['swl', 'Legends']];
const UNIS = [['marvel', 'Marvel'], ['dc', 'DC'], ['sw', 'Star Wars']];
let era = (() => { try { const v = localStorage.getItem('rt-era'); return ['pre', 'n52', 'reb', 'abs', 'sw', 'swl'].includes(v) ? v : 'modern'; } catch (e) { return 'modern'; } })();
const eraOf = c => isDC(c) ? c.era : isUlt(c) ? 'ult' : isLeg(c) ? 'swl' : isSW(c) ? 'sw' : isPre(c) ? 'pre' : 'modern';
const eraCh = (e = era) => chapters.filter(c => eraOf(c) === e);
const uniOfEra = e => e === 'sw' || e === 'swl' ? 'sw' : e === 'n52' || e === 'reb' || e === 'abs' ? 'dc' : 'marvel';
const uni = () => uniOfEra(era);
const uniOf = c => uniOfEra(eraOf(c));
const uniEras = (u = uni()) => ERAS.filter(([k]) => uniOfEra(k) === u);
const uniCh = (u = uni()) => chapters.filter(c => uniOf(c) === u);
const hasSW = () => chapters.some(isSW);
const hasDC = () => chapters.some(isDC);
const uniList = () => UNIS.filter(([u]) => chapters.some(c => uniOf(c) === u));
const multiUni = () => uniList().length > 1;
const uniName = (u = uni()) => u === 'sw' ? 'Star Wars' : u === 'dc' ? 'DC' : 'Marvel';
/* Daily goals, one per universe (Kyle's call, Dec. 7, 2026): settings.goals maps a universe key to issues a day, 0 or missing is off.
   Any universe added to UNIS later gets its own goal with no other changes. Marvel falls back to the old single goal. */
const goalFor = (u = uni()) => { const g = appSettings.goals || {}; return u in g ? Math.max(0, +g[u] || 0) : u === 'marvel' ? (+appSettings.goal || 0) : 0; };
const ERA_TITLE = { pre: 'Pre-Modern era', modern: 'Modern era', ult: 'Ultimate Universe', n52: 'New 52 era', reb: 'Rebirth era', abs: 'Absolute Universe', sw: 'Star Wars canon', swl: 'Star Wars Legends' };
const guideName = (u = uni()) => u === 'sw' ? 'Star Wars' : u === 'dc' ? 'the DC guide' : 'the whole guide';
// Reading plan for each universe. Marvel: Pre-Modern first, then Modern, then Ultimate; with Pre-Modern hidden (Kyle's call, Nov. 29, 2026) it's Modern, then Ultimate.
const isSkipped = c => !!c && (appSettings.skipped || []).includes(c.id); // chapters set aside: no fake reads, just out of the plan
const planOrder = (u = uni()) => uniEras(u).flatMap(([k]) => eraCh(k)).filter(c => !isSkipped(c));
const skippedOpen = (u = uni()) => uniCh(u).filter(c => isSkipped(c)); // for stats: totals leave these out
let eraTouched = false, followedServer = false, wantContinue = false;
function lastReadIn(u) { let bd = ''; for (const c of uniCh(u)) for (const [n, d] of Object.entries(P(c.id).reads)) if (d && d > bd && !hid(c.id, n)) bd = d; return bd; }
function followReading() { // open on the universe and era you last read in
  if (!chapters.some(c => readCount(c.id))) return;
  let u = uni(), bd = ''; for (const [k] of uniList()) { const d = lastReadIn(k); if (d > bd) { bd = d; u = k; } }
  era = eraOf(planCur(u));
}
function planCur(u = uni()) { // the unfinished chapter you read from most recently, else the first unfinished one in plan order
  let best = null, bd = '';
  for (const c of planOrder(u)) { if (readCount(c.id) >= c.total) continue; for (const [n, d] of Object.entries(P(c.id).reads)) if (d && d > bd && !hid(c.id, n)) { bd = d; best = c; } }
  const L = planOrder(u); return best || L.find(c => readCount(c.id) < c.total) || L[L.length - 1] || uniCh(u)[0];
}
const segSwitch = (L, cur, act, label, cls) => `<div class="seg erasw${cls ? ' ' + cls : ''}" role="radiogroup" aria-label="${label}">${L.map(([k, l]) => `<button role="radio" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}">${l}</button>`).join('')}</div>`;
const uniSwitch = () => multiUni() ? segSwitch(uniList(), uni(), 'uni', 'Universe', 'unisw') : '';
const ERA_SHOWN = ['pre', 'modern', 'ult', 'n52', 'reb', 'abs', 'swl', 'sw']; // switch order: Ultimate sits right of Modern and Legends left of Canon (Kyle's calls, Nov. 29, 2026); the reading plan still goes Canon first
const eraSwitch = () => { const E = uniEras().filter(([k]) => eraCh(k).length).sort((a, b) => ERA_SHOWN.indexOf(a[0]) - ERA_SHOWN.indexOf(b[0])); return E.length > 1 ? segSwitch(E, era, 'era', 'Era', multiUni() ? 'erasub' : '') : ''; };
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;

const I = {
  skipi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5l8 7-8 7z"/><path d="M13 5l6 7-6 7"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="18" rx="1.5"/><path d="M6.5 7v3M17.5 7v3"/></svg>',
  stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
  checkDark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  kebab: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  fold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>',
  mark: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" fill="#fff"/><rect x="18" y="5" width="9" height="9" rx="1.5" fill="#fff"/><rect x="5" y="18" width="9" height="9" rx="1.5" fill="#fff"/><path d="M18.5 22.5l3 3 5.5-6.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* The Longbox mark: a white longbox with issues standing in it and the next one pulled up. n = 6 for the full icon. */
function logo(k, n = 3) {
  const cols = n === 6 ? ['#B36BFF', '#FF8A3D', '#3DDC84', '#FF3B4E', '#FFC83D', '#4F8BFF'] : ['#B36BFF', '#FF3B4E', '#4F8BFF'], st = 30 / (cols.length - 1);
  return `<svg class="lg" width="${k}" height="${k}" viewBox="0 0 100 100" aria-hidden="true">${cols.map((c, j) => { const i = cols.length - 1 - j, up = c === '#FF3B4E' ? 14 : 0; return `<rect class="lg-i" x="${14 + st * i}" y="${37 - st * 2 / 3 * i - up}" width="42" height="${18 + up}" rx="1.5" fill="${c}"/>`; }).join('')}<path class="lg-s" d="M56 48 90 25.3V67.3L56 90Z"/><rect class="lg-b" x="12" y="48" width="46" height="42" rx="3"/><rect class="lg-h" x="25" y="62" width="20" height="8" rx="4"/></svg>`;
}
/* "Amazing Spider-Man (1999) #52" -> series, volume year and issue number, so the number can be set big on its own. */
function splitIssue(t) { const m = /^(.*?)(?:\s*\((\d{4})\))?\s+#(.+)$/.exec(t || ''); return m ? { series: m[1], year: m[2] || '', num: '#' + m[3] } : { series: t || '', year: '', num: '' }; }
/* Issue title with the volume year and number kept together, so a wrapped line never strands a lone number. */
function titleHtml(t) { const si = splitIssue(t); return si.num ? `${esc(si.series)} <span class="nb">${si.year ? '(' + si.year + ') ' : ''}${esc(si.num)}</span>` : esc(t); }
const numCls = n => n.length > 5 ? ' xlong' : n.length > 3 ? ' long' : '';
const STAR = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z';
const starSvg = fill => `<svg viewBox="0 0 24 24"><defs><clipPath id="h"><rect width="12" height="24"/></clipPath></defs><path class="bg" d="${STAR}"/>${fill === 1 ? `<path class="fg" d="${STAR}"/>` : fill === .5 ? `<path class="fg" d="${STAR}" clip-path="url(#h)"/>` : ''}</svg>`;

/* ================= state ================= */
let core = {}, recaps = {}, allCh = [], chapters = [], meta = null, cat = {}, prog = {}, loaded = false, synced = false, note = '';
let user = null, canWrite = false, fb = null, lastServer = null;
const dirty = {}, timers = {}, open = {};
let sf = { w: '', c: '', e: '', r: '', s: '' };
let lastUndo = null, popKey = '', filter = 'all', statTab = 'overview', q = '', authErr = '', importPending = null, swWaiting = null;
const chById = {}, evIdx = {};
/* Hiding an era (Settings > Eras). `allCh` is every chapter the app knows; `chapters` is what the screens show.
   A hidden era's check marks, dates, ratings, notes, covers and skips stay loaded and synced in Firestore,
   untouched, so turning it back on brings everything back as it was. Backups always cover every chapter. */
const preHidden = () => !!appSettings.hidePre;
function applyEraVis() {
  const h = preHidden(); if (applyEraVis.h === h && chapters.length) return; applyEraVis.h = h;
  chapters = h ? allCh.filter(c => !isPre(c)) : allCh.slice();
  if (h && era === 'pre') era = 'modern';
  searchIdx = null; allLoaded = chapters.every(c => cat[c.id]);
  if (!allLoaded && (view === 'stats' || view === 'search' || view === 'home')) loadAll().then(() => render());
}
const visTwins = () => preHidden() ? 0 : twinPairs; // twin pairs are only counted twice when both eras show
const visEvents = u => meta.events.filter(e => Object.keys(e.issues).some(sid => chapters.some(c => c.id === +sid && (!u || uniOf(c) === u))));

const P = sid => { const p = prog[sid] || (prog[sid] = { reads: {}, ratings: {} }); if (!p.notes) p.notes = {}; return p; };
const readCount = sid => { const k = Object.keys(P(sid).reads); return HIDE_TWINS.has(+sid) ? k.filter(n => !TWP.has(sid + ':' + n)).length : k.length; };
/* twins: the same issue listed in both eras (data/twins.json, Pre-Modern side -> Modern side).
   A twin pair shares one check mark, and stats count it once (on the Modern side). */
const TWS = {}, TWP = new Set(); let twinPairs = 0;
/* Pre-Modern chapters that leave out the issues they share with a Modern chapter. Kyle's call (Nov. 28, 2026):
   he had already read them in the Prologue and Planet X, so Heroes Reborn, Maximum Security and Kang Dynasty skip them.
   Age of Apocalypse keeps its two shared issues: their Modern chapter is still ahead of him.
   Check marks still mirror between the two listings, so taking a chapter off this list brings its issues back as they were. */
const HIDE_TWINS = new Set([212, 213, 214]);
const hid = (sid, n) => HIDE_TWINS.has(+sid) && TWP.has(sid + ':' + n);
function setTwins(j) {
  for (const s in j) for (const n in j[s]) { const [os, on] = j[s][n], a = +s, b = +n;
    (TWS[a] = TWS[a] || []).push([b, os, on]); (TWS[os] = TWS[os] || []).push([on, a, b]); TWP.add(a + ':' + b); twinPairs++; }
}
const isDup = (sid, n) => TWP.has(sid + ':' + n);
const twinOf = (sid, n) => { const t = (TWS[sid] || []).find(x => x[0] === n); return t ? chById[t[1]] : null; };
function syncTwins(sid, raw) { // copy sid's state onto its twins; raw: don't requeue
  for (const [n, os, on] of TWS[sid] || []) { const v = P(sid).reads[n], w = P(os).reads[on]; if (v === w) continue;
    if (v === undefined) delete P(os).reads[on]; else P(os).reads[on] = v; if (!raw) queueRaw(os); }
}
function reconcileTwins() { // after a sync: an issue checked on either side counts as checked on both
  let ch = false;
  for (const s in TWS) { const sid = +s; if (dirty[sid]) continue;
    for (const [n, os, on] of TWS[sid]) { const v = P(sid).reads[n], w = P(os).reads[on];
      if (v === undefined && w !== undefined && !dirty[os]) { P(sid).reads[n] = w; ch = true; if (fb && canWrite) queueRaw(sid); } } }
  return ch;
}
const guideTotal = () => eraCh().filter(c => !isSkipped(c)).reduce((a, c) => a + c.total, 0);
const eraRead = () => eraCh().filter(c => !isSkipped(c)).reduce((a, c) => a + readCount(c.id), 0);
const totalRead = (L = chapters) => { const ids = new Set(L.map(c => c.id)); return L.reduce((a, c) => a + readCount(c.id), 0) - (preHidden() ? 0 : [...TWP].filter(k => { const [a, b] = k.split(':'); return ids.has(+a) && !HIDE_TWINS.has(+a) && P(+a).reads[b] !== undefined; }).length); };
const isRead = (sid, n) => P(sid).reads[n] !== undefined;
// Issues read per day. With a universe, only that universe's chapters; without one, everything (the streak and daily goal).
function allDays(u) { const m = {}, vis = new Set((u ? uniCh(u) : chapters).map(c => String(c.id))); for (const sid in prog) { if (!vis.has(sid)) continue; for (const k in prog[sid].reads) { if (TWP.has(sid + ':' + k)) continue; const d = prog[sid].reads[k]; if (d) m[d] = (m[d] || 0) + 1; } } return m; }
function curChapter(e = era) { const L = eraCh(e).filter(c => !isSkipped(c)); if (!L.length) return eraCh(e)[0]; return L.find(c => readCount(c.id) > 0 && readCount(c.id) < c.total) || L.find(c => readCount(c.id) < c.total) || L[L.length - 1]; }
const issues = sid => (cat[sid] || []).filter(r => r[0] === 'i' && !hid(sid, r[1]));
const charName = id => (meta && id !== '' && id != null) ? meta.characters[id] || '' : '';
const writerNames = ids => (meta && ids) ? ids.map(i => meta.writers[i]).filter(Boolean) : [];
function nextUp(sid) {
  const list = issues(sid); if (!list.length) return null; const rd = P(sid).reads;
  let last = -1; list.forEach((r, i) => { if (rd[r[1]] !== undefined) last = i; });
  for (let i = last + 1; i < list.length; i++) if (rd[list[i][1]] === undefined) return list[i];
  return list.find(r => rd[r[1]] === undefined) || null;
}
function streakFrom(m) { const d = new Date(); if (!m[iso(d)]) d.setDate(d.getDate() - 1); let s = 0; while (m[iso(d)]) { s++; d.setDate(d.getDate() - 1); } return s; }

/* Arc groups: consecutive headers with the same arc name merge into one card;
   every header with the same name in a chapter shares one rating key (the first index),
   except names listed in the chapter's "split", where each separate run keeps its own key. */
const groupMemo = {};
function groups(sid) {
  if (groupMemo[sid]) return groupMemo[sid];
  const rows = cat[sid]; if (!rows) return [];
  const out = [], first = {}, split = new Set((chById[sid] && chById[sid].split) || []); let g = null, ai = -1;
  for (const row of rows) {
    if (row[0] === 'a') {
      ai++; const nm = row[2]; if (nm && first[nm] === undefined) first[nm] = ai;
      if (g && g.a && nm && g.a[2] === nm && !(split.has(nm) && row[3])) { g.items.push(['s', row]); g.hi.push(ai); continue; } // a dated header is a new guide entry
      if (g && g.a && !nm && !row[3]) { g.items.push(['s', row]); g.hi.push(ai); continue; }
      g = { a: row, ai: nm && !split.has(nm) ? first[nm] : ai, hi: [ai], items: [], gi: out.length }; out.push(g);
    } else {
      if (row[0] === 'i' && hid(sid, row[1])) { if (g) g.hid = true; continue; } // left out of this chapter; the arc number above still counts, so ratings and recaps keep their places
      if (!g) { g = { a: null, ai: -1, items: [], gi: out.length }; out.push(g); } g.items.push(row); }
  }
  for (const x of out) if (x.hid) { // drop a series line (and its notes) once every issue under it has been left out
    const keep = []; let seg = [], sub = false;
    const close = () => { if (!sub || seg.some(r => r[0] === 'i')) keep.push(...seg); seg = []; };
    for (const r of x.items) { if (r[0] === 's') { close(); sub = true; } seg.push(r); }
    close(); x.items = keep;
  }
  for (const x of out) x.iss = x.items.filter(r => r[0] === 'i');
  return groupMemo[sid] = out.filter(x => !(x.hid && !x.iss.length));
}
/* All arcs of a chapter keyed by rating key, with every issue that shares the key. */
const arcMemo = {};
function arcs(sid) {
  if (arcMemo[sid]) return arcMemo[sid];
  const m = new Map();
  for (const g of groups(sid)) {
    if (g.ai < 0) continue;
    if (!m.has(g.ai)) m.set(g.ai, { sid, ai: g.ai, name: g.a[2] || g.a[1], series: g.a[1], dates: g.a[3], iss: [], gi: g.gi });
    m.get(g.ai).iss.push(...g.iss);
  }
  for (const a of m.values()) {
    const cc = {}; a.iss.forEach(r => { if (r[5] !== '' && r[5] != null) cc[r[5]] = (cc[r[5]] || 0) + 1; });
    const top = Object.entries(cc).sort((x, y) => y[1] - x[1])[0]; a.char = top ? +top[0] : null;
    const ws = new Set(); a.iss.forEach(r => (r[6] || []).forEach(w => ws.add(w))); a.writers = [...ws];
    a.event = a.iss.map(r => evIdx[sid + ':' + r[1]]).find(Boolean) || '';
  }
  return arcMemo[sid] = m;
}
/* Core list (data/core.json): arcs that carry the main story or rank among the era's best. A label only; nothing is hidden. */
const isCore = (sid, g) => { const c = core[sid]; return !!(c && g && g.hi && g.hi.some(i => c.includes(i))); };
function arcOfIssue(sid, n) { for (const g of groups(sid)) if (g.iss.some(r => r[1] === n)) return g; return null; }

async function loadCat(sid) {
  if (cat[sid] !== undefined) return cat[sid];
  if (loadCat.p[sid]) return loadCat.p[sid];
  return loadCat.p[sid] = (async () => {
    try { const r = await fetch('data/c' + sid + '.json'); if (!r.ok) throw 0; cat[sid] = await r.json(); } catch (e) { cat[sid] = null; }
    delete loadCat.p[sid]; return cat[sid];
  })();
}
loadCat.p = {};
let allLoaded = false;
async function loadAll() { if (allLoaded) return; await Promise.all(chapters.map(c => loadCat(c.id))); allLoaded = chapters.every(c => cat[c.id]); }

/* ================= saving =================
   A save sends only the fields that changed and merges them into the chapter's document, so two devices
   (or one that was offline) can't erase each other's check marks. Writes go to Firestore right away;
   its offline queue keeps them, in order, until the server has them.
   Check marks and ratings live in the public `progress` collection. Notes and cover photos live in
   `private`, which only the signed-in owner can read. Until the database rules allow `private`,
   notes and covers stay where they used to be, in `progress`. */
const FIELDS = ['reads', 'ratings', 'notes'];
const base = {}, held = {}, legacyNotes = {}, legacyCovers = {}, privNotes = {}, privCoverIds = new Set();
let inflight = 0, privOK = false, privLive = false, privUnsub = null, migrating = false;
const baseOf = sid => base[sid] || (base[sid] = { reads: {}, ratings: {}, notes: {} });
const sameMap = (a = {}, b = {}) => { const ka = Object.keys(a); if (ka.length !== Object.keys(b).length) return false; for (const k of ka) if (a[k] !== b[k]) return false; return true; };
function diffMap(from = {}, to = {}) { // what changed between the last synced copy and now; null if nothing did
  const d = {}; let n = 0;
  for (const k in to) if (from[k] !== to[k]) { d[k] = to[k]; n++; }
  for (const k in from) if (!(k in to)) { d[k] = fb.deleteField(); n++; }
  return n ? d : null;
}
function queueRaw(sid) { dirty[sid] = true; clearTimeout(timers[sid]); timers[sid] = setTimeout(() => flush(sid), 500); }
function queue(sid) { queueRaw(sid); syncTwins(sid); }
function flush(sid) {
  if (!dirty[sid]) return;
  dirty[sid] = false; clearTimeout(timers[sid]);
  let pub = null, prv = null;
  if (fb && canWrite) {
    const cur = P(sid), b = baseOf(sid);
    for (const f of FIELDS) {
      const d = diffMap(b[f], cur[f]); if (!d) continue;
      if (f === 'notes' && privOK) (prv = prv || {})[f] = d; else (pub = pub || {})[f] = d;
      b[f] = { ...cur[f] };
    }
    if (pub) send('progress', 'c' + sid, pub);
    if (prv) send('private', 'c' + sid, prv);
  }
  // A server update that came in during the half second this chapter had unsaved taps. If something was
  // just sent, Firestore answers with a fresh copy on its own; if not, apply the one that was set aside.
  const h = held[sid]; delete held[sid];
  if (h) { let ch = false; if (h.pub && !pub) ch = adoptPub(sid, h.pub) || ch; if (h.prv && !prv) ch = adoptPrv(sid, h.prv) || ch; if (ch && !sheetOpen) render(); }
}
function send(col, id, patch, tries = 0) {
  inflight++;
  fb.setDoc(fb.doc(fb.db, col, id), patch, { merge: true }).then(() => { inflight--; if (view === 'settings' && !sheetOpen) render(); }, e => {
    inflight--;
    if (e && e.code === 'permission-denied') {
      if (col === 'progress') { canWrite = false; toast('This account can’t save changes. Check the Firestore rules.'); }
      else toast('That didn’t save. Try again in a moment.');
    } else if (tries < 5) setTimeout(() => send(col, id, patch, tries + 1), 3000);
    else toast('Some changes didn’t save. Check your connection.');
  });
}
/* Take the server's copy of a chapter. Both return true when it changed what's on screen. */
function adoptPub(sid, v) {
  const p = P(sid), b = baseOf(sid), reads = { ...(v.reads || {}) }, ratings = { ...(v.ratings || {}) };
  let ch = !sameMap(p.reads, reads) || !sameMap(p.ratings, ratings);
  p.reads = reads; p.ratings = ratings; b.reads = { ...reads }; b.ratings = { ...ratings };
  const ln = v.notes && Object.keys(v.notes).length ? v.notes : null; // notes still in the old, public spot
  if (ln) legacyNotes[sid] = ln; else delete legacyNotes[sid];
  if (!privOK) { const notes = { ...(ln || {}) }; if (!sameMap(p.notes, notes)) ch = true; p.notes = notes; b.notes = { ...notes }; }
  else if (ln) for (const k in ln) if (!(k in p.notes)) { p.notes[k] = ln[k]; ch = true; }
  return ch;
}
function adoptPrv(sid, v) { const p = P(sid), notes = { ...(v.notes || {}) }, ch = !sameMap(p.notes, notes); p.notes = notes; baseOf(sid).notes = { ...notes }; return ch; }
function applyCover(k, v) {
  if (v.img) { if (!covers[k] || covers[k].img !== v.img || covers[k].pos !== (v.pos || 'center')) { covers[k] = { img: v.img, pos: v.pos || 'center' }; return true; } }
  else if (covers[k]) { delete covers[k]; return true; }
  return false;
}
function startPrivate() {
  if (privUnsub || !fb || !user) return;
  privUnsub = fb.onSnapshot(fb.collection(fb.db, 'private'), { includeMetadataChanges: true }, snap => {
    let ch = !privOK, covCh = false; privOK = true; if (!snap.metadata.fromCache) privLive = true;
    for (const c of snap.docChanges()) {
      const id = c.doc.id, gone = c.type === 'removed', v = gone ? {} : c.doc.data() || {};
      if (id.startsWith('cover-')) { const k = +id.slice(6); if (gone) privCoverIds.delete(k); else privCoverIds.add(k); if (applyCover(k, v)) covCh = true; continue; }
      const sid = +id.slice(1); if (!chById[sid]) continue;
      privNotes[sid] = v.notes || {};
      if (dirty[sid]) { (held[sid] = held[sid] || {}).prv = v; continue; }
      if (adoptPrv(sid, v)) ch = true;
    }
    if (covCh) { saveCoverCache(); ch = true; }
    migratePrivate();
    if (ch && !sheetOpen && document.activeElement?.id !== 'q') render();
  }, () => stopPrivate()); // refused: the database rules don't allow `private` yet, so the old spot stays in use
}
function stopPrivate() {
  if (privUnsub) { try { privUnsub(); } catch (e) { } privUnsub = null; }
  if (!privOK) return;
  privOK = privLive = false; privCoverIds.clear();
  for (const c of allCh) { const n = { ...(legacyNotes[c.id] || {}) }; P(c.id).notes = n; baseOf(c.id).notes = { ...n }; delete privNotes[c.id]; }
  render();
}
/* One-time move of notes and cover photos out of the public collection. Each one is copied first and
   removed from the public spot only after the server confirms the private copy. */
async function migratePrivate() {
  if (migrating || !privLive || !canWrite || !fb) return;
  if (!Object.keys(legacyNotes).length && !Object.keys(legacyCovers).length) return;
  migrating = true;
  try {
    for (const s of Object.keys(legacyNotes)) {
      const old = legacyNotes[s], have = privNotes[s] || {}, add = {}; if (!old) continue;
      for (const k in old) if (!(k in have)) add[k] = old[k];
      if (Object.keys(add).length) await fb.setDoc(fb.doc(fb.db, 'private', 'c' + s), { notes: add }, { merge: true });
      await fb.setDoc(fb.doc(fb.db, 'progress', 'c' + s), { notes: fb.deleteField() }, { merge: true });
    }
    for (const k of Object.keys(legacyCovers)) {
      const v = legacyCovers[k]; if (!v) continue;
      if (v.img && !privCoverIds.has(+k)) await fb.setDoc(fb.doc(fb.db, 'private', 'cover-' + k), v);
      await fb.deleteDoc(fb.doc(fb.db, 'progress', 'cover-' + k));
    }
  } catch (e) { } // refused or interrupted: the old copies stay put and this runs again next time
  migrating = false;
}
const pending = () => Object.keys(dirty).filter(k => dirty[k]).length + inflight;
function guard() {
  if (canWrite) return true;
  toast('Sign in from Settings to check off issues.');
  return false;
}

/* ================= actions ================= */
function snapshot(sid, label) { lastUndo = { sid, reads: { ...P(sid).reads }, ratings: { ...P(sid).ratings }, notes: { ...P(sid).notes } }; }
function toggle(sid, n) {
  if (!guard()) return;
  const b = beforeState(sid);
  const rd = P(sid).reads, was = rd[n], prev = cat[sid] ? nextUp(sid) : null; snapshot(sid);
  if (was !== undefined) delete rd[n]; else { rd[n] = today(); popKey = sid + ':' + n; buzz(10); }
  queue(sid);
  if (!patchChapter(sid, (g, nx) => g.iss.some(x => x[1] === n || (prev && x[1] === prev[1]) || (nx && x[1] === nx[1])))) render();
  const r = issues(sid).find(x => x[1] === n);
  toast((was === undefined ? 'Read ' : 'Unmarked ') + (r ? r[2] : '#' + n), true);
  if (was === undefined) afterChange(sid, b);
}
function setDate(sid, n, d) { if (!guard()) return; const b = beforeState(sid); const was = P(sid).reads[n]; snapshot(sid); P(sid).reads[n] = d; queue(sid); render(); toast('Read date set to ' + longDate(d), true); if (was === undefined) afterChange(sid, b); }
function unmark(sid, n) { if (!guard()) return; snapshot(sid); delete P(sid).reads[n]; queue(sid); render(); toast('Marked unread', true); }
function arcAll(sid, ai, read) {
  if (!guard()) return; const a = arcs(sid).get(ai); if (!a) return; const bs = beforeState(sid); snapshot(sid);
  const rd = P(sid).reads, t = today(); let c = 0;
  for (const r of a.iss) { if (read && rd[r[1]] === undefined) { rd[r[1]] = t; c++; } if (!read && rd[r[1]] !== undefined) { delete rd[r[1]]; c++; } }
  queue(sid); render(); toast((read ? 'Marked ' : 'Unmarked ') + plural(c, 'issue') + ' in ' + a.name, true);
  if (read) afterChange(sid, bs);
}
function undo() { if (!lastUndo) return; const { sid, reads, ratings, notes } = lastUndo; prog[sid] = { reads, ratings, notes }; lastUndo = null; queue(sid); render(); toastHost.innerHTML = ''; }
function rate(sid, ai, k) {
  if (!guard()) return;
  const rt = P(sid).ratings, cur = rt[ai];
  buzz(6);
  if (cur === k) rt[ai] = k - .5; else if (cur === k - .5) delete rt[ai]; else rt[ai] = k;
  queue(sid); if (!patchChapter(sid, g => g.ai === ai)) render();
}
function clearRating(sid, ai) { if (!guard()) return; snapshot(sid); delete P(sid).ratings[ai]; queue(sid); render(); toast('Rating cleared', true); }
let tt;
function toast(msg, canUndo) {
  clearTimeout(tt);
  toastHost.innerHTML = '<div class="toast" role="status"><span>' + esc(msg) + '</span>' + (canUndo ? '<button data-act="undo">Undo</button>' : '') + '</div>';
  tt = setTimeout(() => { toastHost.innerHTML = ''; }, 4500);
}

/* ================= bottom sheet (closes with Android back) ================= */
let sheetOpen = false, ignorePop = false;
function openSheet(html, kind) {
  sheetHost.innerHTML = kind === 'full' ? `<div class="scrim full" data-act="scrim"><div class="celebw" role="dialog" aria-modal="true">${html}</div></div>` : `<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  if (!sheetOpen) { sheetOpen = true; history.pushState({ sheet: 1 }, ''); }
}
function closeSheet() { if (!sheetOpen) return; sheetOpen = false; sheetHost.innerHTML = ''; ignorePop = true; history.back(); }
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; return; }
  if (sheetOpen) { sheetOpen = false; sheetHost.innerHTML = ''; }
});

function issueSheet(sid, n) {
  const r = issues(sid).find(x => x[1] === n); if (!r) return;
  const g = arcOfIssue(sid, n), d = P(sid).reads[n];
  const who = [charName(r[5]), writerNames(r[6]).join(' and ')].filter(Boolean).join(', ');
  openSheet(`<h3>${esc(r[2])}</h3><p>${g && g.a ? esc(g.a[2] || g.a[1]) + '. ' : ''}${who ? esc(who) + '. ' : ''}${d ? 'Read ' + esc(longDate(d)) + '.' : 'Not read yet.'}${noApp(r) ? ' The reading order has no Marvel Comics app link for this one.' : ''}</p>
    <div class="field"><label for="rdate">Date read</label><input id="rdate" type="date" value="${esc(d || today())}" max="${today()}"></div>
    <button class="btn red" style="width:100%;margin-bottom:8px" data-act="savedate" data-s="${sid}" data-n="${n}">${d ? 'Save date' : 'Mark read on this date'}</button>
    ${(() => { let k = 0; const rd = P(sid).reads; for (const x of issues(sid)) { if (rd[x[1]] === undefined) k++; if (x[1] === n) break; } return k > 1 ? `<button class="opt" data-act="markupto" data-s="${sid}" data-n="${n}">${I.checkDark}Mark all ${k} unread issues up to here read</button>` : ''; })()}
    ${d ? `<button class="opt dan" data-act="unmark" data-s="${sid}" data-n="${n}">${I.undo}Mark unread</button>` : ''}
    <button class="opt" data-act="closesheet">Cancel</button>`);
}
function noteSheet(sid, ai) {
  const a = arcs(sid).get(ai); if (!a) return; const cur = P(sid).notes[ai] || '';
  openSheet(`<h3>${esc(a.name)}</h3><p>A line or two to jog your memory later. It syncs with your other devices.</p>
    <div class="field"><label for="notetext">Your note</label><textarea id="notetext" rows="4" maxlength="500">${esc(cur)}</textarea></div>
    <button class="btn red" style="width:100%;margin-bottom:8px" data-act="savenote" data-s="${sid}" data-a="${ai}">Save note</button>
    ${cur ? `<button class="opt dan" data-act="delnote" data-s="${sid}" data-a="${ai}">${I.undo}Delete note</button>` : ''}
    <button class="opt" data-act="closesheet">Cancel</button>`);
  setTimeout(() => $('notetext')?.focus(), 250);
}
function saveNote(sid, ai, text) {
  if (!guard()) return; snapshot(sid); const t = (text || '').trim().slice(0, 500);
  if (t) P(sid).notes[ai] = t; else delete P(sid).notes[ai];
  queue(sid); render(); toast(t ? 'Note saved' : 'Note deleted', true);
}
function arcSheet(sid, ai) {
  const a = arcs(sid).get(ai); if (!a) return;
  const rd = P(sid).reads, left = a.iss.filter(r => rd[r[1]] === undefined).length, v = P(sid).ratings[ai];
  openSheet(`<h3>${esc(a.name)}</h3><p>${plural(a.iss.length, 'issue')}${left ? ', ' + fmt(left) + ' unread' : ', all read'}${v ? '. Rated ' + starTxt(v) : ''}.</p>
    ${left ? `<button class="opt" data-act="arcread" data-s="${sid}" data-a="${ai}">${I.checkDark}Mark ${left === a.iss.length ? 'all' : 'remaining ' + fmt(left)} read today</button>` : ''}
    ${left < a.iss.length ? `<button class="opt dan" data-act="arcunread" data-s="${sid}" data-a="${ai}">${I.undo}Mark whole arc unread</button>` : ''}
    ${v ? `<button class="opt" data-act="clearrate" data-s="${sid}" data-a="${ai}">${I.star}Clear rating</button>` : ''}
    <button class="opt" data-act="note" data-s="${sid}" data-a="${ai}">${I.pen}${P(sid).notes[ai] ? 'Edit your note' : 'Add a note to remember it by'}</button>
    ${(() => { const sr = seriesRows(sid, ai).filter(r => r[4]); return sr.length ? `<div class="rlist"><span>Read in ${appName(sid)}</span>${sr.map(r => `<a class="opt" href="${esc(viewUrl(r))}" target="_blank" rel="noopener">${I.book}${esc(r[1])}</a>`).join('')}</div>` : ''; })()}
    <button class="opt" data-act="closesheet">Cancel</button>`);
}



/* ================= haptics ================= */
function hapticsOn() { try { return localStorage.getItem('haptics') !== 'off'; } catch (e) { return true; } }
function buzz(p) { if (hapticsOn() && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }

/* ================= character colors ================= */
// Plain hues keyed to the lead character or team. Colors only, nothing borrowed from a logo.
const CHAR_HUE = { 310: '#f2b51d', 246: '#e8333a', 23: '#3f7be0', 307: '#f0c419', 133: '#3fae4f', 101: '#2f8ce8', 68: '#c2182b', 40: '#2d6fd6', 146: '#d9452b', 80: '#c8202f', 275: '#5aa2e8', 198: '#9aa0aa', 294: '#8c8cff', 43: '#e0416b', 34: '#8a63d2', 309: '#2aa7a0', 119: '#e07a2b', 180: '#c9ccd6', 276: '#4d8f6b', 116: '#ef6c1f', 290: '#5b7fd1', 87: '#7b4fd4', 98: '#d2a03a', 181: '#3c8fe0', 207: '#d8589a', 186: '#d93a3a', 45: '#d6262e', 235: '#36b06a', 141: '#4bb3c9', 35: '#bf2f3d', 41: '#f2b51d' };
// Star Wars leads, keyed by name so the ids added after Marvel's don't matter.
const NAME_HUE = { 'Darth Vader': '#e53935', 'Star Wars': '#f2c94c', 'Doctor Aphra': '#c06bff', 'Bounty Hunters': '#d8a33a', 'Boba Fett': '#5fa36a', 'Han Solo': '#4f8bff',
  'Leia Organa': '#ff8fb1', 'Luke Skywalker': '#7cc4ff', 'Lando Calrissian': '#3ddcc0', 'Chewbacca': '#b07a4a', 'Obi-Wan Kenobi': '#5aa9ff', 'Darth Maul': '#ff3b30',
  'The High Republic': '#f2c94c', 'Kylo Ren': '#ff2d2d', 'Poe Dameron': '#ff7a2b', "Qi'ra": '#ff3d6e', 'Yoda': '#8bd450', 'Mace Windu': '#a970ff', 'Thrawn': '#4f6bff',
  'The Mandalorian': '#9fb4c7', 'Ahsoka Tano': '#ff9f43', 'Kanan Jarrus': '#3ddc84', 'Rey': '#e0b26b', 'Dark Droids': '#3ddc84', 'Jabba the Hutt': '#b5a642' };
const charHue = id => CHAR_HUE[id] || NAME_HUE[charName(id)] || '';

/* ================= crossover paths ================= */
const PATH_HUES = ['#ec1d24', '#3f7be0', '#f2b51d', '#36b06a', '#a86ee8', '#ef6c1f'];
const seriesName = t => (t || '').split('#')[0].trim();
function pathInfo(g) { // a reading path when an arc hops between two or more series
  if (!g.a || g.iss.length < 3) return null;
  const rows = [g.a, ...g.items.filter(x => x[0] === 's').map(x => x[1])];
  const names = [...new Set(rows.map(r => seriesName(r[1])))];
  if (names.length < 2) return null;
  const color = {}; names.forEach((n, i) => color[n] = PATH_HUES[i % PATH_HUES.length]);
  return { names, color };
}


/* ================= custom chapter covers ================= */
function coverSheet(sid) {
  const c = chById[sid], cv = covers[sid], has = cv && cv.img;
  openSheet(`<h3>${esc(c.name)} cover</h3><p>${has ? 'Your photo is the cover for this chapter everywhere in the app.' : 'Pick a photo from your phone. It gets resized and synced, so it shows on every device.'}</p>
    <label class="opt">${I.photo}${has ? 'Choose a different photo' : 'Choose a photo'}<input type="file" accept="image/*" data-cover="${sid}" hidden></label>
    ${has ? `<div class="seg" role="radiogroup" aria-label="Focus" style="margin:6px 0 8px;grid-template-columns:repeat(3,minmax(0,1fr))">${[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']].map(([k, l]) => `<button role="radio" aria-checked="${(cv.pos || 'center') === k}" class="${(cv.pos || 'center') === k ? 'on' : ''}" data-act="coverpos" data-s="${sid}" data-p="${k}">${l}</button>`).join('')}</div><p class="phint" style="margin-top:0">Which part of the photo to keep when it gets cropped.</p>
    <button class="opt dan" data-act="coverdel" data-s="${sid}">${I.undo}Go back to the original cover</button>` : ''}
    <button class="opt" data-act="closesheet">Done</button>`);
}
async function shrinkImage(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  const img = bmp || await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const w0 = img.width, h0 = img.height;
  for (const [max, q] of [[1000, .82], [900, .72], [760, .64], [620, .58]]) {
    const k = Math.min(1, max / Math.max(w0, h0)), w = Math.round(w0 * k), h = Math.round(h0 * k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
    const url = cv.toDataURL('image/jpeg', q);
    if (url.length < 650000) return url; // stays well under Firestore's 1 MB document limit
  }
  throw new Error('too big');
}
async function saveCover(sid, data) {
  if (data) covers[sid] = { ...(covers[sid] || {}), ...data }; else delete covers[sid];
  saveCoverCache(); render();
  if (!fb || !canWrite) return;
  try { await fb.setDoc(fb.doc(fb.db, privOK ? 'private' : 'progress', 'cover-' + sid), data ? { ...covers[sid], updated: Date.now() } : { img: '', updated: Date.now() }); }
  catch (e) { toast('The cover saved on this phone but didn’t sync. Try again when you’re online.'); }
}
async function pickCover(sid, file) {
  if (!file || !/^image\//.test(file.type)) { toast('That file isn’t an image.'); return; }
  toast('Resizing your photo…');
  let url; try { url = await shrinkImage(file); } catch (e) { toast('Couldn’t read that photo. Try a different one.'); return; }
  await saveCover(sid, { img: url, pos: (covers[sid] && covers[sid].pos) || 'center' });
  if (sheetOpen) coverSheet(sid);
  toast('Cover updated');
}

/* ================= Marvel Comics app links ================= */
const VIEWER = 'https://www.marvelcomicsapp.com/viewer/';
const seriesMemo = {};
function seriesOf(sid) { // issue number -> the guide's series line it sits under
  if (seriesMemo[sid]) return seriesMemo[sid];
  const m = {}; let cur = null;
  for (const r of cat[sid] || []) { if (r[0] === 'a') cur = r; else if (r[0] === 'i') m[r[1]] = cur; }
  return seriesMemo[sid] = m;
}
// DC arc rows carry a DC Universe Infinite book id (a string) where Marvel rows carry a viewer number.
const DCUI = 'https://www.dcuniverseinfinite.com/comics/book/--/';
const viewUrl = row => row && row[4] ? (typeof row[4] === 'string' ? DCUI + row[4] : VIEWER + row[4]) : '';
const appName = sid => isDC(chById[sid]) ? 'DC Universe Infinite' : 'the Marvel Comics app';
/* Star Wars issue rows carry their own app link as an eighth field; 0 means the reading order has none.
   Ultimate rows carry null there: the ids just aren't filled in yet, so no Read button and no "no link" tag. */
const hasOwnLink = r => !!r && r.length > 7;
const noApp = r => hasOwnLink(r) && r[7] === 0;
const issueUrl = (sid, r) => !r ? '' : hasOwnLink(r) ? (r[7] ? VIEWER + r[7] : '') : viewUrl(seriesOf(sid)[r[1]]);
function readLink(sid, iss, fallback) { // series with the first unread issue, else the arc's first series
  const rd = P(sid).reads, sm = seriesOf(sid);
  const nx = iss.find(x => rd[x[1]] === undefined);
  if (hasOwnLink(nx)) return issueUrl(sid, nx);
  return viewUrl(nx && sm[nx[1]]) || viewUrl(fallback) || viewUrl(iss.length && sm[iss[0][1]]);
}
function seriesRows(sid, ai) { // every series line in an arc, in order
  const out = [];
  for (const g of groups(sid)) if (g.ai === ai && g.a) { out.push(g.a); for (const x of g.items) if (x[0] === 's') out.push(x[1]); }
  return out;
}
const readBtn = (url, label = 'Read') => url ? `<a class="readbtn" href="${esc(url)}" target="_blank" rel="noopener">${I.book}${label}</a>` : '';

/* ================= shared pieces ================= */
function banner() {
  let h = '';
  if (swWaiting) h += '<div class="banner"><span>A new version of the app is ready.</span><button class="btn red" data-act="update">Update</button></div>';
  if (!user) h += '<div class="banner"><span>Sign in to check off issues and rate arcs.</span><button class="btn red" data-act="nav" data-h="settings">Sign in</button></div>';
  if (note) h += `<div class="banner"><span>${esc(note)}</span></div>`;
  return h;
}
const coverStyle = c => `--c1:${c.colors[0]};--c2:${c.colors[1]}`;
const artMemo = {};
let covers = (() => { try { return JSON.parse(localStorage.getItem('rt-covers') || '{}'); } catch (e) { return {}; } })();
const POS = { top: '50% 15%', center: '50% 50%', bottom: '50% 85%' };
function saveCoverCache() { try { localStorage.setItem('rt-covers', JSON.stringify(covers)); } catch (e) { } }
const coverArt = (c, cls = '') => covers[c.id] && covers[c.id].img ? `<img class="art photo ${cls}" src="${covers[c.id].img}" alt="" style="object-position:${POS[covers[c.id].pos] || POS.center}">` : ART[c.id] ? `<svg class="art ${cls}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${artMemo[c.id] || (artMemo[c.id] = ART[c.id]())}</svg>` : '';
function coverTile(c, cur) {
  const r = readCount(c.id), p = Math.min(100, r / c.total * 100), done = r >= c.total;
  return `<button class="cv cover${c === cur ? ' cur' : ''}${isSkipped(c) ? ' skip' : ''}" style="${coverStyle(c)}" data-act="nav" data-h="ch-${c.id}" aria-label="${esc(chLabel(c))}, ${fmt(r)} of ${fmt(c.total)} read">${coverArt(c)}
    ${isSkipped(c) ? '<span class="badge">Skipped</span>' : done ? '<span class="badge">Done</span>' : c === cur ? '<span class="badge">Reading</span>' : ''}
    <span class="num">${c.num || 'P'}</span>
    <span class="cvb"><span class="lab">${esc(c.years)}</span><span class="nm">${esc(c.name)}</span>
    <span class="meter" style="display:block"><i style="width:${p}%"></i></span><span class="pc"><span>${done ? 'Complete' : r ? fmt(r) + ' of ' + fmt(c.total) : fmt(c.total) + ' issues'}</span><span>${p >= 99.95 || p === 0 ? Math.round(p) : p.toFixed(1)}%</span></span></span></button>`;
}
/* Placeholder shapes shown while something loads. */
const sk = (h, r = 26, w = '100%') => `<div class="sk" style="height:${h}px;border-radius:${r}px;width:${w}"></div>`;
const skHome = () => `<div class="skw" role="status" aria-label="Opening your longbox">${sk(34, 12, '150px')}${sk(480, 34)}<div class="skg">${sk(124)}${sk(124)}</div>${sk(56, 18)}</div>`;
const skList = (label) => `<div class="skw" role="status" aria-label="${label}">${sk(190)}${sk(320)}${sk(190)}</div>`;
function appbar(title, sub, isHome) {
  return `<header class="appbar${isHome ? ' home' : ''}">${isHome ? `<div class="brand">${logo(34)}<b>Longbox</b></div>${multiUni() ? uniSwitch() : eraSwitch()}` : `<div class="ptitle"><h1>${esc(title)}</h1>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`}
  <button class="ibtn ${isHome ? 'glass' : 'plain'}" data-act="nav" data-h="settings" aria-label="Settings">${I.gear}</button></header>`;
}

/* ================= HOME ================= */
function home() {
  const m = allDays(), mu = allDays(uni()), guide = guideTotal(), etot = eraRead();
  const cur = curChapter(), ready = !!cat[cur.id], nx = ready ? nextUp(cur.id) : null;
  const cpct = Math.round(readCount(cur.id) / cur.total * 100);
  let hero;
  if (!ready || !nx) hero = `<section class="hero cover" style="${coverStyle(cur)}">${coverArt(cur)}<div class="htop"><span class="pill glass">${esc(chLabel(cur))}</span></div>
    <div class="hpanel glass plain"><h1>${!ready ? (cat[cur.id] === null ? 'Couldn’t load this chapter' : 'Loading…') : 'All caught up'}</h1>${ready ? '<p>Every issue in the guide is checked off.</p>' : ''}</div></section>`;
  else {
    const g = arcOfIssue(cur.id, nx[1]), list = g ? g.iss : [nx], pos = list.findIndex(r => r[1] === nx[1]);
    const rdc = list.filter(r => isRead(cur.id, r[1])).length, si = splitIssue(nx[2]);
    const arcN = g && g.a && g.a[2] ? g.a[2] : '', by = writerNames(nx[6])[0] || '';
    const u = issueUrl(cur.id, nx);
    hero = `<section class="hero cover" style="${coverStyle(cur)}">${coverArt(cur)}
      <div class="htop"><span class="pill solid"><i></i>Up next</span><button class="pill glass" data-act="nav" data-h="ch-${cur.id}/${nx[1]}">${esc(cur.name)}, ${cpct}%</button></div>
      <div class="hpanel glass">
        <div class="hrow"><div class="htitle">${arcN || by ? `<p>${esc([arcN, by].filter(Boolean).join(' · '))}</p>` : ''}<h1>${esc(si.series)}${si.year ? ` <span class="hy">${esc(si.year)}</span>` : ''}</h1></div>${si.num ? `<div class="hnum${numCls(si.num)}">${esc(si.num)}</div>` : ''}</div>
        ${list.length > 1 ? `<div class="hprog">${list.length <= 24 ? `<div class="arcbar">${list.map(r => `<i class="${isRead(cur.id, r[1]) ? 'on' : r[1] === nx[1] ? 'nx' : ''}"></i>`).join('')}</div>` : `<div class="meter"><i style="width:${rdc / list.length * 100}%"></i></div>`}<span>${pos + 1} of ${list.length}</span></div>` : ''}
        <div class="acts"><button class="btn prim" data-act="read" data-s="${cur.id}" data-n="${nx[1]}">${I.checkDark}Mark as read</button>${u ? `<a class="btn sq" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Read in ${appName(cur.id)}">${I.book}</a>` : ''}</div>
      </div></section>`;
  }
  // next in the pile: the next eight unread after the hero issue, in guide order, as covers
  let qh = '';
  if (nx) {
    const list = issues(cur.id), i0 = list.findIndex(r => r[1] === nx[1]), rd = P(cur.id).reads, nxt = [];
    for (let i = i0 + 1; i < list.length && nxt.length < 8; i++) if (rd[list[i][1]] === undefined) nxt.push(list[i]);
    if (nxt.length) qh = `<div class="sec"><h2>Next in the pile</h2><button data-act="nav" data-h="ch-${cur.id}/${nx[1]}">Chapter</button></div><div class="rail pile">${nxt.map((r, k) => {
      const g = arcOfIssue(cur.id, r[1]), si = splitIssue(r[2]), h = charHue(r[5]) || cur.colors[1];
      return `<div class="pc2"><button class="pcv cover" style="${coverStyle(cur)};--h:${h};--px:${(k * 37) % 100}%" data-act="nav" data-h="ch-${cur.id}/${r[1]}" aria-label="${esc(r[2])}">${coverArt(cur)}<i class="tint"></i><b class="pser">${esc(si.series)}</b><b class="pnum${numCls(si.num)}">${esc(si.num.replace('#', ''))}</b><i class="gl"></i></button>
        <span class="pilet"><span>${esc(si.series)} ${esc(si.num)}</span><small>${esc(g && g.a && g.a[2] ? g.a[2] : si.year ? si.year + ' series' : '')}</small></span><button class="tap" data-act="read" data-s="${cur.id}" data-n="${r[1]}" aria-label="Mark ${esc(r[2])} read"><span class="chk">${I.check}</span></button></div>`;
    }).join('')}</div>`;
  }
  // this week, Monday to Sunday, in this universe
  const mon = monday(new Date()), wk = [];
  for (let i = 0; i < 7; i++) { const k = iso(addDays(mon, i)); wk.push([k, mu[k] || 0]); }
  // The goal ring, the week, the era's pace and the forecast count this universe against its own goal; only the streak counts every universe.
  const wsum = wk.reduce((a, x) => a + x[1], 0), goal = goalFor(), s = streakFrom(m), t = mu[today()] || 0;
  let last7 = 0, hit = 0; for (let i = 0; i < 7; i++) { const k = iso(addDays(new Date(), -i)); last7 += mu[k] || 0; if (goal && (mu[k] || 0) >= goal) hit++; }
  const ep = etot / guide * 100, u = allLoaded ? unratedArcs().length : 0, f = chapterForecast(mu)[0];
  const R = 54, C = 2 * Math.PI * R, pct = goal ? Math.min(1, t / goal) : 0, un = multiUni() ? uniName() + ' ' : '';
  const ring = `<button class="tile gring${goal && t >= goal ? ' met' : ''}" data-act="goalset" data-u="${uni()}" aria-label="Today ${t} of ${goal || 'no'} ${esc(un)}goal. Change goal">
    <span class="rw"><svg viewBox="0 0 130 130" aria-hidden="true"><defs><linearGradient id="rgd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--amber)"/><stop offset="1" stop-color="var(--red)"/></linearGradient></defs><circle cx="65" cy="65" r="${R}" class="rb"/><circle cx="65" cy="65" r="${R}" class="rf" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
    <span class="rn"><b>${fmt(t)}</b><small>${goal ? 'of ' + fmt(goal) : 'today'}</small></span></span>
    <span class="gl1">${goal && t >= goal ? 'Goal hit' : esc(un) + 'goal'}</span><small>${goal ? t >= goal ? fmt(t - goal) + ' past it today' : fmt(goal - t) + ' to go today' : 'Tap to set one'}</small></button>`;
  const streakT = `<button class="tile stk" data-act="nav" data-h="stats"><span class="th"><span>Streak</span><span class="flame">${I.flame}</span></span><span class="big"><b>${fmt(s)}</b> ${s === 1 ? 'day' : 'days'}</span>${goal ? `<small>Goal met ${hit} of the last 7</small>` : ''}</button>`;
  const weekT = `<button class="tile wkt" data-act="nav" data-h="stats"><span class="th"><span>This week</span><b>${fmt(wsum)}</b></span>${spines(wk.map(x => x[0]))}</button>`;
  const lb = longbox(cur);
  return `${appbar('', '', true)}${multiUni() ? eraSwitch() : ''}
  ${banner()}${hero}
  <div class="bento">${ring}<div class="bcol">${streakT}${weekT}</div>
    ${u ? `<button class="nudge" data-act="unratednav">${I.star}<span>${plural(u, 'finished arc')} to rate</span>${I.chev}</button>` : ''}
  </div>
  ${f ? `<p class="fc">At ${(last7 / 7).toFixed(1)} a day, ${esc(chLabel(f.c))} wraps up around ${esc(shortDate(f.date))}.</p>` : ''}
  ${qh}
  ${lb}
  ${diary()}
  ${ratingSpread()}
  ${timeline(false)}`;
}
/* This week's reads as a shelf of spines, one per issue, colored by its character. Heights vary like real comics. */
function spines(days) {
  const set = new Set(days), out = [], ids = new Set(uniCh().map(c => c.id));
  for (const sid in prog) { if (!ids.has(+sid)) continue; const rd = prog[sid].reads, c = chById[sid];
    for (const n in rd) { if (!set.has(rd[n]) || TWP.has(sid + ':' + n)) continue; const r = cat[sid] && issues(+sid).find(x => x[1] === +n);
      out.push([rd[n], (r && charHue(r[5])) || (c && c.colors[1]) || '#888', (+n * 7919 + +sid) % 37]); } }
  if (!out.length) return '<span class="spn empty">Nothing yet this week</span>';
  out.sort((a, b) => a[0] < b[0] ? -1 : 1);
  const show = out.slice(-48);
  return `<span class="spn" role="img" aria-label="${plural(out.length, 'issue')} read this week">${show.map(x => `<i style="background:${x[1]};height:${58 + x[2]}%"></i>`).join('')}</span>`;
}
/* The chapters fanned out like a longbox: a strip you swipe through, the card in the middle pulled up and flat,
   the rest tilted away like covers you're flipping past. lbFan() sets the tilt from each card's distance to the center. */
function longbox(cur) {
  const L = eraCh(), guide = guideTotal(), et = eraRead();
  return `<div class="sec"><h2>Your longbox</h2><button data-act="nav" data-h="chapters">All ${L.length}</button></div>
  <div class="lbox"><i class="lglow" style="--c:${cur.colors[1]}"></i><div class="lbs" id="lbs">${L.map(c => { const r = readCount(c.id), p = r / c.total * 100;
    return `<button class="lbc cover${c === cur ? ' cur' : ''}" style="${coverStyle(c)}" data-act="nav" data-h="ch-${c.id}" aria-label="${esc(chLabel(c))}, ${fmt(r)} of ${fmt(c.total)} read">${coverArt(c)}<i class="gl"></i><span class="glass lbt"><span>${esc(chAbbr(c))}</span><span>${p >= 99.95 ? 'Done' : p === 0 ? '0%' : p.toFixed(0) + '%'}</span></span></button>`; }).join('')}</div>
    <button class="glass lbf" data-act="nav" data-h="stats"><span>${esc(era === 'sw' && !eraCh('swl').length ? 'Star Wars' : era === 'reb' && !eraCh('n52').length ? 'DC Rebirth' : ERA_TITLE[era])}</span><small>${fmt(et)} of ${fmt(guide)} · ${(et / guide * 100).toFixed(1)}%</small></button></div>`;
}
let lbRaf = 0;
function lbFan() {
  lbRaf = 0; const s = $('lbs'); if (!s) return;
  const mid = s.getBoundingClientRect().left + s.clientWidth / 2;
  for (const el of s.children) {
    const b = el.getBoundingClientRect(), d = Math.max(-3, Math.min(3, (b.left + b.width / 2 - mid) / (b.width * .62))), a = Math.abs(d);
    el.style.transform = `translateY(${-Math.max(0, 1 - a) * 18}px) rotateY(${Math.max(-48, Math.min(48, -d * 40))}deg) scale(${1 - Math.min(a, 2.5) * .07})`;
    el.style.zIndex = String(100 - Math.round(a * 10)); el.style.opacity = String(Math.max(.45, 1 - a * .17));
    el.classList.toggle('mid', a < .5);
    if (a < .5) { const g = s.parentNode.querySelector('.lglow'); if (g) g.style.setProperty('--c', el.style.getPropertyValue('--c2')); }
  }
}
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'lbs' && !lbRaf) lbRaf = requestAnimationFrame(lbFan); }, { capture: true, passive: true });
function lbCenter(smooth) { const s = $('lbs'), c = s && s.querySelector('.cur'); if (!c) return; s.scrollTo({ left: c.offsetLeft - (s.clientWidth - c.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' }); lbFan(); }
/* Letterboxd-style diary: the arcs you finished most recently, newest first, with your rating. */
function diary() {
  const out = [];
  for (const c of uniCh()) { if (!cat[c.id]) continue; const rd = P(c.id).reads, rt = P(c.id).ratings;
    for (const a of arcs(c.id).values()) if (a.iss.length && a.iss.every(r => rd[r[1]] !== undefined)) out.push({ a, c, v: rt[a.ai], fin: a.iss.map(r => rd[r[1]]).sort().pop() || '' }); }
  if (!out.length) return '';
  out.sort((x, y) => x.fin < y.fin ? 1 : x.fin > y.fin ? -1 : 0);
  const rows = out.slice(0, 5).map(({ a, c, v, fin }) => { const [, mm, dd] = fin.split('-'), w = writerNames(a.writers)[0];
    return `<button class="dr" data-act="nav" data-h="ch-${c.id}/${a.iss[0][1]}"><span class="dd"><small>${fin ? APM[+mm - 1].replace('.', '') : ''}</small><b>${fin ? +dd : ''}</b></span><span class="dcv cover" style="${coverStyle(c)};--h:${charHue(a.char) || c.colors[1]}">${coverArt(c)}<i class="tint"></i></span><span class="dt2"><b>${esc(a.name)}</b><small>${esc(a.series)}${w ? ' · ' + esc(w.split(' ').pop()) : ''}</small></span><span class="ds">${v ? starTxt(v) : '<em>Rate</em>'}</span></button>`; }).join('');
  return `<div class="sec"><h2>Diary</h2><button data-act="nav" data-h="stats">Stats</button></div><div class="panel diary">${rows}</div>`;
}
/* Your ratings in this universe, half a star to five, with the most common one lit. */
function ratingSpread() {
  const b = Array(10).fill(0); let n = 0, sum = 0;
  for (const c of uniCh()) for (const k in P(c.id).ratings) { const v = +P(c.id).ratings[k]; if (!(v > 0)) continue; b[Math.min(9, Math.round(v * 2) - 1)]++; n++; sum += v; }
  if (n < 3) return '';
  const mx = Math.max(...b), top = b.indexOf(mx);
  return `<button class="panel rspread" data-act="nav" data-h="stats"><span class="th"><span>Ratings</span><small>${plural(n, 'arc')} · avg ${(sum / n).toFixed(1)}</small></span>
    <span class="rbars"><span class="st">★</span><span class="rb2" role="img" aria-label="Rating spread">${b.map((v, i) => `<i class="${i === top ? 'top' : ''}" style="height:${Math.max(4, v / mx * 100)}%"></i>`).join('')}</span><span class="st">★★★★★</span></span></button>`;
}

/* ================= CHAPTERS ================= */
function chaptersView() {
  const cur = curChapter(), L = eraCh(), done = L.filter(c => readCount(c.id) >= c.total).length;
  return `${appbar('Chapters', `${done} of ${L.length} finished`)}${banner()}${uniSwitch()}${eraSwitch()}${era === 'pre' ? '<p class="hint" style="text-align:left;margin:0 0 12px">Chapters show up here as the Continuity Guide finishes re-coding them.</p>' : era === 'sw' ? '<p class="hint" style="text-align:left;margin:0 0 12px">Every Marvel-era Star Wars comic in Comic Book Reading Orders order. The chapter breaks are Longbox’s own.</p>' : era === 'swl' ? '<p class="hint" style="text-align:left;margin:0 0 12px">The Dark Horse Star Wars comics from 1991 to 2014 in Comic Book Reading Orders order, with Marvel’s original 1977 series placed by Wookieepedia’s Legends timeline. Each chapter is one of the site’s eras.</p>' : era === 'ult' ? '<p class="hint" style="text-align:left;margin:0 0 12px">The 2023 Ultimate Universe in Comic Book Herald’s issue-by-issue order, from Ultimate Invasion to Ultimate Impact: Reborn. The chapter breaks are Longbox’s own.</p>' : era === 'n52' ? '<p class="hint" style="text-align:left;margin:0 0 12px">The Continuity Guide’s New 52 order, which starts at Flashpoint’s relaunch. Chapters show up here as the guide adds them.</p>' : era === 'reb' ? '<p class="hint" style="text-align:left;margin:0 0 12px">The Continuity Guide’s Rebirth order, with its Prologue of origin stories up front. Chapters show up here as the guide adds them.</p>' : era === 'abs' ? '<p class="hint" style="text-align:left;margin:0 0 12px">The Absolute Universe in the r/AbsoluteUniverse reading guide’s order, with issues that came out after it slotted in. The chapter breaks are Longbox’s own.</p>' : ''}<div class="grid">${L.map(c => coverTile(c, cur)).join('')}</div>`;
}

/* ================= CHAPTER DETAIL ================= */
/* One arc card. The chapter page is these in a row, and a tap redraws only the cards it touched. */
function arcHtml(sid, g, nx) {
  const rd = P(sid).reads, rt = P(sid).ratings;
    const iss = g.iss, done = iss.length > 0 && iss.every(x => rd[x[1]] !== undefined);
    if (filter === 'unread' && done) return '';
    if (filter === 'unrated' && (!done || !g.a || rt[g.ai])) return '';
    const key = sid + '-' + g.gi, hasFocus = flashN && iss.some(x => x[1] === flashN);
    if (hasFocus) open[key] = true;
    const isOpen = hasFocus || (open[key] ?? (!done || iss.some(x => nx && x[1] === nx[1])));
    let hd = '';
    if (g.a) {
      const A = arcs(sid).get(g.ai), v = rt[g.ai], rdn = iss.filter(x => rd[x[1]] !== undefined).length;
      const tags = [isCore(sid, g) ? '<span class="tag core">Core</span>' : '', ...writerNames(A.writers).slice(0, 2).map(w => `<span class="tag">${esc(w)}</span>`), A.char != null && charName(A.char) ? `<span class="tag ch">${esc(charName(A.char))}</span>` : ''].join('');
      hd = `${A.event ? `<div class="evbar"><span>Event</span>${esc(A.event)}</div>` : ''}<div class="ah"><div class="t${done ? ' done-t' : ''}">${esc(g.a[2] || g.a[1])}</div>
        <div class="hbtns">${readBtn(readLink(sid, iss, g.a))}<button class="more" data-act="arcsheet" data-s="${sid}" data-a="${g.ai}" aria-label="Arc options">${I.dots}</button></div>
        <span class="s">${esc(g.a[2] ? g.a[1] : '')}${g.a[2] && g.a[3] ? ', ' : ''}${esc(pubRange(g.a[3]))}</span>
        ${tags ? `<div class="tags">${tags}</div>` : ''}
        ${(() => { const rc = recaps[sid] && recaps[sid][g.ai], nt = P(sid).notes[g.ai]; if (!done && !nt) return ''; return (done ? (rc ? `<p class="recap"><span>Recap</span>${esc(rc)}</p>` : `<p class="recap pending"><span>Recap</span>Still being researched. It will show up here once it's verified.</p>`) : '') + (nt ? `<button class="mynote" data-act="note" data-s="${sid}" data-a="${g.ai}"><span>Your note</span>${esc(nt)}</button>` : ''); })()}
        <div class="arow"><div class="stars" role="group" aria-label="Rate this arc">${[1, 2, 3, 4, 5].map(k => `<button aria-label="${k} star${k > 1 ? 's' : ''}" data-act="rate" data-s="${sid}" data-a="${g.ai}" data-k="${k}">${starSvg(v >= k ? 1 : v === k - .5 ? .5 : 0)}</button>`).join('')}</div>
        <button class="fold" data-act="fold" data-k="${key}" aria-expanded="${isOpen}">${isOpen ? 'Hide issues' : `${fmt(rdn)} of ${fmt(iss.length)} read`}</button></div></div>`;
    }
    const pth = pathInfo(g); let curS = g.a ? seriesName(g.a[1]) : '';
    const items = isOpen ? (pth ? `<div class="pkey">${pth.names.map(n => `<span style="--sc:${pth.color[n]}">${esc(n)}</span>`).join('')}</div>` : '') + g.items.map(x => {
      if (x[0] === 's') { curS = seriesName(x[1][1]); if (pth) return ''; return `<p class="sub">${esc(x[1][1])}${x[1][3] ? ', ' + esc(pubRange(x[1][3])) : ''}</p>`; }
      if (x[0] === 'n') return `<p class="note">${esc(x[1])}</p>`;
      const on = rd[x[1]] !== undefined, isNx = nx && x[1] === nx[1];
      if (filter === 'unread' && on) return '';
      const who = isNx ? 'Up next' : [charName(x[5]), writerNames(x[6])[0]].filter(Boolean).join(', ');
      const k = sid + ':' + x[1];
      return `<button ${pth ? `style="--sc:${pth.color[curS] || PATH_HUES[0]}" ` : ''}class="is${pth ? ' pt' : ''}${on ? ' on' : ''}${isNx ? ' nx' : ''}${popKey === k ? ' pop' : ''}${flashN === x[1] ? ' flash' : ''}" id="i${x[1]}" data-act="read" data-s="${sid}" data-n="${x[1]}" aria-pressed="${on}">
        ${pth ? '<span class="pdot"></span>' : ''}<span class="chk">${I.check}</span><span class="tt"><b>${titleHtml(x[2])}</b>${who ? `<small>${esc(who)}</small>` : ''}${noApp(x) ? '<small class="noapp">No Marvel app link</small>' : ''}${(() => { const tw = twinOf(sid, x[1]); return tw && !HIDE_TWINS.has(tw.id) && chapters.includes(tw) ? `<small class="twin">Also in ${esc(chLabel(tw))}</small>` : ''; })()}</span>
        <span class="dt" data-act="isheet" data-s="${sid}" data-n="${x[1]}" title="Set the read date and more">${on ? esc(short(rd[x[1]])) : '#' + x[1]}${I.kebab}</span></button>`;
    }).join('') : '';
    const acc = g.a ? charHue(arcs(sid).get(g.ai)?.char) : '';
    return `<section id="g${g.gi}" class="arc${justDone === key ? ' justdone' : ''}${pth ? ' path' : ''}${acc ? ' acc' : ''}"${acc ? ` style="--acc:${acc}"` : ''}>${hd}${items}</section>`;
}
/* Redraw just the arc cards that `test` picks. Returns false when the whole page needs drawing instead. */
function patchChapter(sid, test) {
  if (view !== sid || filter !== 'all' || !cat[sid] || !synced) return false;
  const c = chById[sid], r = readCount(sid), nx = nextUp(sid);
  if (r >= c.total) return false;
  const hit = groups(sid).filter(g => test(g, nx));
  if (hit.some(g => !$('g' + g.gi))) return false;
  const foc = document.activeElement && document.activeElement.id;
  for (const g of hit) $('g' + g.gi).outerHTML = arcHtml(sid, g, nx);
  const pr = app.querySelector('.cstat .prog'), mt = app.querySelector('.cstat .meter i'), p = r / c.total * 100;
  if (pr) pr.innerHTML = `${fmt(r)}<span> / ${fmt(c.total)}</span>`;
  if (mt) mt.style.width = p + '%';
  if (foc && $(foc)) $(foc).focus({ preventScroll: true });
  popKey = ''; sticky(); nextBar(); return true;
}
/* The bar floating above the nav on a chapter page: what's next, and a button to check it off from anywhere. */
function nextBar() {
  const host = $('nextHost'); if (!host) return;
  const nx = typeof view === 'number' && synced && cat[view] ? nextUp(view) : null;
  host.innerHTML = nx ? `<div class="nextbar glass"><button class="nbt" data-act="jump" aria-label="Jump to ${esc(nx[2])}"><small>Next up</small><b>${titleHtml(nx[2])}</b></button><button class="btn" data-act="read" data-s="${view}" data-n="${nx[1]}">${I.checkDark}Read</button></div>` : '';
  document.body.classList.toggle('hasnext', !!nx);
}
function chStats(c) {
  const r = readCount(c.id), p = r / c.total * 100, rated = Object.keys(P(c.id).ratings).length, done = r >= c.total;
  const f = done ? null : chapterForecast(allDays(uniOf(c)), eraCh(eraOf(c)).filter(x => !isSkipped(x))).find(x => x.c === c);
  return `<p class="csum">${esc(c.summary)}</p><div class="panel cstat"><div class="cs3"><div><small>Read</small><b class="prog">${fmt(r)}<span> / ${fmt(c.total)}</span></b></div><div><small>Arcs rated</small><b>${fmt(rated)}</b></div><div><small>${done ? 'Finished' : 'Done around'}</small><b>${done ? 'Yes' : f ? esc(shortDate(f.date)) : '—'}</b></div></div><div class="meter"><i style="width:${p}%"></i></div></div>`;
}
function chapterView(sid, focus) {
  const c = chById[sid]; if (!c) return home();
  const rows = cat[sid], r = readCount(sid), p = r / c.total * 100;
  const head = `<header class="chead cover" style="${coverStyle(c)}">${coverArt(c)}
    <div class="ctop"><button class="ibtn glass" data-act="nav" data-h="chapters" aria-label="Back to chapters">${I.back}</button><span>${canWrite ? `<button class="ibtn glass" data-act="skipsheet" data-s="${sid}" aria-label="${isSkipped(c) ? 'Stop skipping this chapter' : 'Skip this chapter'}">${I.skipi}</button><button class="ibtn glass" data-act="coversheet" data-s="${sid}" aria-label="Change the cover">${I.photo}</button>` : ''}<a class="ibtn glass" href="${c.url.startsWith('https://') ? esc(c.url) : '#'}" target="_blank" rel="noopener" aria-label="Open the guide page">${I.ext}</a></span></div>
    <div class="cbody"><div class="k">${c.num || isPre(c) || isSW(c) || isDC(c) ? chNo(c) + ' · ' : ''}${esc(c.years)}</div><h1>${esc(c.name)}</h1></div>
  </header>${chStats(c)}`;
  const chips = `<div class="chips"><button class="chip${filter === 'all' ? ' on' : ''}" data-act="filter" data-f="all" aria-pressed="${filter === 'all'}">All arcs</button><button class="chip${filter === 'unread' ? ' on' : ''}" data-act="filter" data-f="unread" aria-pressed="${filter === 'unread'}">Unread</button><button class="chip${filter === 'unrated' ? ' on' : ''}" data-act="filter" data-f="unrated" aria-pressed="${filter === 'unrated'}">To rate</button><span class="sp"></span><button class="ibtn plain" data-act="foldall" data-s="${sid}" aria-label="Collapse finished arcs">${I.fold}</button></div>`;
  if (rows === undefined) return head + banner() + skList('Loading issues');
  if (rows === null) return head + banner() + '<div class="empty">This chapter couldn’t load. Check your connection and try again.</div>';
  const nx = nextUp(sid);
  const body = groups(sid).map(g => arcHtml(sid, g, nx)).join('');
  let tip = ''; try { if (canWrite && !localStorage.getItem('rt-tip-rows')) tip = `<div class="banner tip"><span>Tap a row to check it off, or swipe it right. Tap the dots on its right edge to set a read date or mark everything up to that issue.</span><button class="btn line" data-act="tipok">Got it</button></div>`; } catch (e) { }
  const skb = isSkipped(c) ? `<div class="banner"><span>You skipped this chapter. It stays out of Up next, pace and progress until you bring it back.</span><button class="btn line" data-act="skiptoggle" data-s="${sid}">Bring it back</button></div>` : '';
  return head + banner() + skb + chips + tip + (body || `<div class="empty">${filter === 'unrated' ? 'Every finished arc in this chapter has a rating.' : 'Nothing unread here. This chapter is finished.'}</div>`);
}

/* ================= SEARCH ================= */
let searchIdx = null;
function buildSearch() {
  searchIdx = [];
  for (const c of chapters) {
    if (!cat[c.id]) continue;
    for (const g of groups(c.id)) for (const r of g.iss) {
      const arc = g.a ? (g.a[2] || '') : '';
      searchIdx.push({ sid: c.id, r, arc, ai: g.ai, ev: evIdx[c.id + ':' + r[1]] || '', hay: (r[2] + ' ' + arc + ' ' + charName(r[5]) + ' ' + writerNames(r[6]).join(' ')).toLowerCase() });
    }
  }
}
const RLBL = { 5: '5 stars', 4: '4 stars and up', 3: '3 stars and up', low: '2.5 stars or less', none: 'Not rated' };
function filterVal(k) { const v = sf[k]; return !v ? '' : k === 'w' ? meta.writers[+v] || '' : k === 'c' ? charName(+v) : k === 'e' ? v : k === 'r' ? RLBL[v] || '' : v === 'read' ? 'Read' : 'Unread'; }
function filterBar() { // one Filters button, plus a chip for each filter that's on
  if (!allLoaded) return '';
  const on = Object.keys(sf).filter(k => sf[k]);
  return `<div class="fline"><button class="chip" data-act="fopen">${I.filter}Filters${on.length ? ' (' + on.length + ')' : ''}</button>${on.map(k => `<button class="chip on" data-act="fdrop" data-k="${k}" aria-label="Remove filter: ${esc(filterVal(k))}"><span>${esc(filterVal(k))}</span>${I.x}</button>`).join('')}</div>`;
}
function filterSheet() {
  if (!allLoaded) return; if (!searchIdx) buildSearch();
  const cw = {}, cc = {}; for (const x of searchIdx) { (x.r[6] || []).forEach(w => cw[w] = (cw[w] || 0) + 1); if (x.r[5] !== '' && x.r[5] != null) cc[x.r[5]] = (cc[x.r[5]] || 0) + 1; }
  const opts = (o, nm) => Object.keys(o).map(k => [k, nm(+k)]).filter(x => x[1]).sort((a, b) => a[1].localeCompare(b[1]));
  const sel = (key, label, list) => `<label class="fsel${sf[key] ? ' on' : ''}"><span>${label}</span><select data-filt="${key}"><option value="">Any</option>${list.map(([v, l]) => `<option value="${esc(v)}"${sf[key] === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  openSheet(`<h3>Filters</h3><p>Narrow the search by who wrote it, who it stars, the event it belongs to or how you rated it.</p>
    <div class="filters">${sel('w', 'Writer', opts(cw, k => meta.writers[k]))}${sel('c', 'Character', opts(cc, k => charName(k)))}${sel('e', 'Event', visEvents().map(e => [e.name, e.name]))}
    ${sel('r', 'Your rating', Object.entries(RLBL).sort((a, b) => (isNaN(a[0]) ? 1 : 0) - (isNaN(b[0]) ? 1 : 0) || b[0] - a[0]))}${sel('s', 'Status', [['read', 'Read'], ['unread', 'Unread']])}</div>
    <button class="btn red" data-act="closesheet">Show results</button>
    ${Object.values(sf).some(Boolean) ? `<button class="opt dan" data-act="fclear">${I.undo}Clear all filters</button>` : ''}`);
}
const refreshSearch = () => { const f = $('fbar'), r = $('results'); if (f) f.innerHTML = filterBar(); if (r) r.innerHTML = results(); };
function searchView() {
  return `<div class="search"><label>${I.search}<input id="q" type="search" placeholder="Series, arc, character or writer" value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search every issue"></label></div><div id="fbar">${filterBar()}</div><div id="results">${results()}</div>`;
}
function passFilters(x) {
  if (sf.w && !(x.r[6] || []).map(String).includes(sf.w)) return false;
  if (sf.c && String(x.r[5]) !== sf.c) return false;
  if (sf.e && x.ev !== sf.e) return false;
  if (sf.s) { const on = isRead(x.sid, x.r[1]); if ((sf.s === 'read') !== on) return false; }
  if (sf.r) { const v = x.ai >= 0 ? P(x.sid).ratings[x.ai] : 0;
    if (sf.r === 'none' ? v : sf.r === 'low' ? !(v && v <= 2.5) : !(v >= +sf.r)) return false; }
  return true;
}
function results() {
  if (!allLoaded) return skList('Loading every chapter so you can search the whole guide');
  if (!searchIdx) buildSearch();
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean), anyF = Object.values(sf).some(Boolean);
  if (!terms.length && !anyF) return `<p class="hint">Search all ${fmt(searchIdx.length)} issues, or use the filters. Try “Schism,” “Ultimates” or “Bendis.”</p>`;
  const hits = searchIdx.filter(x => terms.every(t => x.hay.includes(t)) && passFilters(x));
  if (!hits.length) return '<p class="hint">No issues match that search.</p>';
  return `<p class="hint" style="margin:4px 0 10px;text-align:left">${plural(hits.length, 'match', 'matches')}${hits.length > 100 ? '. Showing the first 100' : ''}</p><div class="res">${hits.slice(0, 100).map(x => {
    const c = chById[x.sid], on = isRead(x.sid, x.r[1]);
    return `<button class="ri${on ? ' on' : ''}" data-act="nav" data-h="ch-${x.sid}/${x.r[1]}"><span class="chk${on ? ' on' : ''}">${I.check}</span><span><b>${esc(x.r[2])}</b><small>${chAbbr(c)}${x.arc ? ' · ' + esc(x.arc) : ''}${on ? ' · Read ' + esc(short(P(x.sid).reads[x.r[1]])) : ''}</small></span></button>`;
  }).join('')}</div>`;
}


/* ================= forecast ================= */
// Recent pace: issues per day over the last 30 days, counted from your first reading day if that's sooner.
function recentPace(m) {
  const days = Object.keys(m).sort(); if (!days.length) return { pace: 0, span: 0 };
  const span = Math.min(30, Math.round((parse(today()) - parse(days[0])) / 864e5) + 1);
  let n = 0; for (let i = 0; i < span; i++) n += m[iso(addDays(new Date(), -i))] || 0;
  return { pace: span ? n / span : 0, span };
}
function chapterForecast(m, list = eraCh().filter(c => !isSkipped(c))) { // projected finish date for every unfinished chapter, in order
  const { pace } = recentPace(m); if (!(pace > 0)) return [];
  let left = 0; const out = [], seen = new Set(list.map(c => c.id));
  for (const c of list) { let l = c.total - readCount(c.id); if (!isPre(c)) l -= (TWS[c.id] || []).filter(([n, os]) => seen.has(os) && !HIDE_TWINS.has(os) && P(c.id).reads[n] === undefined).length; if (l <= 0) continue; left += l; out.push({ c, left: l, date: iso(addDays(new Date(), Math.ceil(left / pace))) }); }
  return out;
}
const shortDate = d => { const x = parse(d); return APM[x.getMonth()] + ' ' + x.getDate() + (x.getFullYear() !== new Date().getFullYear() ? ', ' + x.getFullYear() : ''); };


/* ================= people: writers and characters ================= */
let peopleSort = 'read';
function peopleStats() {
  const W = {}, C = {};
  const bump = (o, k, f) => { const x = o[k] || (o[k] = { k, read: 0, total: 0, rates: [], best: null }); f(x); };
  for (const c of uniCh()) {
    const rd = P(c.id).reads, rt = P(c.id).ratings;
    for (const a of arcs(c.id).values()) {
      const v = rt[a.ai], wsA = new Set(), csA = new Set();
      for (const r of a.iss) {
        if (isDup(c.id, r[1])) continue;
        const on = rd[r[1]] !== undefined;
        (r[6] || []).forEach(w => { wsA.add(w); bump(W, w, x => { x.total++; if (on) x.read++; }); });
        if (r[5] !== '' && r[5] != null) { csA.add(r[5]); bump(C, r[5], x => { x.total++; if (on) x.read++; }); }
      }
      if (v) { const arc = { ...a, v, ch: c };
        wsA.forEach(w => bump(W, w, x => { x.rates.push(v); if (!x.best || v > x.best.v) x.best = arc; }));
        csA.forEach(k => bump(C, k, x => { x.rates.push(v); if (!x.best || v > x.best.v) x.best = arc; })); }
    }
  }
  const fin = (o, nm) => Object.values(o).map(x => ({ ...x, name: nm(+x.k), avg: avg(x.rates) })).filter(x => x.name);
  return { W: fin(W, k => meta.writers[k]), C: fin(C, k => charName(k)) };
}
function peopleList(list, kind) {
  const srt = peopleSort === 'rating' ? [...list].filter(x => x.rates.length >= 2).sort((a, b) => b.avg - a.avg || b.rates.length - a.rates.length)
    : [...list].filter(x => x.read).sort((a, b) => b.read - a.read || b.total - a.total);
  if (!srt.length) return `<p class="k">${peopleSort === 'rating' ? 'Rate at least two arcs with someone to see them here.' : 'Nothing read yet.'}</p>`;
  return srt.slice(0, 15).map((x, i) => `<button class="pp" data-act="pfilter" data-kind="${kind}" data-k="${x.k}">
    <span class="rk">${i + 1}</span><span class="av" style="--a:${(kind === 'c' && charHue(+x.k)) || hueOf(x.name)}">${esc(initials(x.name))}</span><span class="pn"><b>${esc(x.name)}</b><small>${fmt(x.read)} of ${fmt(x.total)} read${x.best ? ' · Best: ' + esc(x.best.name) : ''}</small></span>
    <span class="pr">${x.rates.length ? `<b>${x.avg.toFixed(2)}</b><small>${plural(x.rates.length, 'arc')}</small>` : '<small>No ratings</small>'}</span></button>`).join('');
}
function peopleView() {
  const { W, C } = peopleStats();
  return `<div class="seg" role="radiogroup" aria-label="Sort" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px">${[['read', 'Most read'], ['rating', 'Highest rated']].map(([k, l]) => `<button role="radio" aria-checked="${peopleSort === k}" class="${peopleSort === k ? 'on' : ''}" data-act="psort" data-v="${k}">${l}</button>`).join('')}</div>
    <section class="panel"><h3>Writers</h3><p class="k">${uni() !== 'marvel' ? uniName() + ' writer credits aren’t in yet.' : 'Writer credits cover the chapters checked so far. Tap anyone to see their issues.'}</p>${peopleList(W, 'w')}</section>
    <section class="panel"><h3>Characters</h3><p class="k">Each issue counts once, for its lead character.</p>${peopleList(C, 'c')}</section>`;
}

/* ================= STATS ================= */
function computeStats() {
  // Everything here covers the universe on screen. The streaks are the exception: they count reading in every universe.
  const U = uniCh(), us = new Set(U.map(c => String(c.id))), m = allDays(uni()), ma = allDays(), days = Object.keys(m).sort(), t = today(), tot = totalRead(U), sk = skippedOpen(), guide = U.reduce((a, c) => a + (isSkipped(c) ? 0 : c.total), 0);
  const S = { m, days, tot, all: tot, guide: guide - (uni() === 'marvel' ? visTwins() : 0), etot: tot - sk.reduce((a, c) => a + readCount(c.id), 0), today: m[t] || 0, skipped: sk };
  S.eras = uniEras().map(([k, l]) => { const L = eraCh(k).filter(c => !isSkipped(c)); return [l, L.reduce((a, c) => a + readCount(c.id), 0), L.reduce((a, c) => a + c.total, 0), L.filter(c => readCount(c.id) >= c.total).length, L.length, eraCh(k).length - L.length]; }).filter(x => x[4]);
  S.streak = streakFrom(ma);
  let best = 0, run = 0, prev = null;
  for (const d of Object.keys(ma).sort()) { run = prev && iso(addDays(parse(prev), 1)) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  S.longest = best;
  S.readingDays = days.length;
  S.perDay = days.length ? S.all / days.length : 0;
  let l7 = 0, l30 = 0; for (let i = 0; i < 30; i++) { const v = m[iso(addDays(new Date(), -i))] || 0; l30 += v; if (i < 7) l7 += v; }
  S.avg7 = l7 / 7; S.avg30 = l30 / 30;
  const bd = Object.entries(m).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))[0]; S.bestDay = bd;
  const wk = {}, mo = {};
  for (const [d, v] of Object.entries(m)) { const w = iso(monday(parse(d))); wk[w] = (wk[w] || 0) + v; const k = d.slice(0, 7); mo[k] = (mo[k] || 0) + v; }
  S.bestWeek = Object.entries(wk).sort((a, b) => b[1] - a[1])[0];
  S.bestMonth = Object.entries(mo).sort((a, b) => b[1] - a[1])[0];
  const tw = iso(monday(new Date())), lw = iso(addDays(monday(new Date()), -7));
  S.thisWeek = wk[tw] || 0; S.lastWeek = wk[lw] || 0;
  const dIdx = (new Date().getDay() + 6) % 7; S.lastWeekSoFar = 0; for (let i = 0; i <= dIdx; i++) S.lastWeekSoFar += m[iso(addDays(parse(lw), i))] || 0;
  S.thisMonth = mo[t.slice(0, 7)] || 0;
  const span = days.length ? Math.min(30, Math.round((parse(t) - parse(days[0])) / 864e5) + 1) : 0;
  let lspan = 0; for (let i = 0; i < span; i++) lspan += m[iso(addDays(new Date(), -i))] || 0;
  S.spanDays = span; const pace = span ? lspan / span : 0;
  const cur = planCur(), left = cur.total - readCount(cur.id);
  S.cur = cur;
  { const fc = chapterForecast(m, planOrder()); S.eraFinish = S.eras.length < 2 ? [] : uniEras().filter(([k]) => eraCh(k).some(c => !isSkipped(c) && readCount(c.id) < c.total)).map(([k, l]) => [l, (fc.filter(x => eraOf(x.c) === k).pop() || {}).date || null]); } S.pace = pace;
  S.chFinish = pace > 0 && left > 0 ? iso(addDays(new Date(), Math.ceil(left / pace))) : null;
  S.guideFinish = pace > 0 && guide > S.etot ? iso(addDays(new Date(), Math.ceil((guide - S.etot) / pace))) : null;
  S.dow = [0, 0, 0, 0, 0, 0, 0]; for (const [d, v] of Object.entries(m)) S.dow[(parse(d).getDay() + 6) % 7] += v;
  // weekday averages: total on that weekday over how many of that weekday have passed since the first reading day
  S.dowAvg = S.dow.map((v, i) => { if (!days.length) return 0; let n = 0; for (let d = parse(days[0]); iso(d) <= t; d = addDays(d, 1)) if ((d.getDay() + 6) % 7 === i) n++; return n ? v / n : 0; });
  S.weeks = []; for (let i = 15; i >= 0; i--) { const k = iso(addDays(monday(new Date()), -7 * i)); S.weeks.push([k, wk[k] || 0]); }
  S.days30 = []; for (let i = 29; i >= 0; i--) { const k = iso(addDays(new Date(), -i)); S.days30.push([k, m[k] || 0]); }
  S.goal = goalFor(); S.goalHit30 = S.goal ? S.days30.filter(x => x[1] >= S.goal).length : 0;
  // every streak (all universes), longest first
  { const runs = []; let st = null, pv = null, n = 0;
    for (const d of Object.keys(ma).sort()) { if (pv && iso(addDays(parse(pv), 1)) === d) n++; else { if (st) runs.push({ start: st, end: pv, len: n }); st = d; n = 1; } pv = d; }
    if (st) runs.push({ start: st, end: pv, len: n });
    const live = S.streak ? runs[runs.length - 1] : null; if (live) live.live = true;
    S.runs = runs; }
  S.ma = ma;
  // milestones
  const all = []; for (const sid in prog) if (us.has(sid)) for (const k in prog[sid].reads) if (prog[sid].reads[k] && !TWP.has(sid + ':' + k)) all.push(prog[sid].reads[k]); all.sort();
  const marks = [1, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 750, 800, 900, 1000]; for (let x = 1250; x <= 12000; x += 250) marks.push(x);
  S.ms = marks.filter(x => x <= all.length).map(x => ({ label: 'Issue ' + fmt(x), date: all[x - 1], seq: x }));
  S.nextMs = marks.find(x => x > all.length);
  for (const c of U) if (readCount(c.id) >= c.total) { const ds = Object.values(P(c.id).reads).filter(Boolean).sort(); const fd = ds[ds.length - 1]; S.ms.push({ label: 'Finished ' + chLabel(c), date: fd, ch: 1, seq: all.filter(x => x <= fd).length + .5 }); }
  S.ms.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.seq - a.seq));
  if (!allLoaded) return S;
  // characters, writers, events
  const ch = {}, wr = {};
  for (const c of U) { const rd = P(c.id).reads; for (const r of issues(c.id)) if (rd[r[1]] !== undefined && !isDup(c.id, r[1])) { if (r[5] !== '' && r[5] != null) ch[r[5]] = (ch[r[5]] || 0) + 1; (r[6] || []).forEach(w => wr[w] = (wr[w] || 0) + 1); } }
  S.chars = Object.entries(ch).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [charName(+k), v, charHue(+k), +k]);
  S.writers = Object.entries(wr).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [meta.writers[+k], v, '', +k]);
  const cn = cat[cur.id] && nextUp(cur.id); S.curWriter = cn ? writerNames(cn[6]).join(' and ') : '';
  S.curChar = cn ? charName(cn[5]) : '';
  S.events = uni() === 'sw' ? [] : visEvents(uni()).map(e => { let r = 0; for (const sid in e.issues) for (const n of e.issues[sid]) if (isRead(+sid, n)) r++; return { name: e.name, total: e.total, read: r }; });
  // ratings
  const rated = [], unrated = [];
  for (const c of U) {
    const rt = P(c.id).ratings, rd = P(c.id).reads;
    for (const a of arcs(c.id).values()) {
      const v = rt[a.ai];
      if (v) rated.push({ ...a, v, ch: c });
      else if (a.iss.length && a.iss.every(r => rd[r[1]] !== undefined)) unrated.push({ ...a, ch: c });
    }
  }
  S.rated = rated; S.unrated = unrated; S.avgRating = avg(rated.map(a => a.v));
  S.spread = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, .5].map(s => [s, rated.filter(a => a.v === s).length]);
  const by = (keyf) => { const o = {}; for (const a of rated) for (const k of keyf(a)) (o[k] = o[k] || []).push(a.v); return Object.entries(o).filter(x => x[1].length >= 2).map(([k, v]) => [k, avg(v), v.length]).sort((a, b) => b[1] - a[1] || b[2] - a[2]); };
  S.byChar = by(a => a.char != null && charName(a.char) ? [charName(a.char)] : []).slice(0, 8);
  S.byWriter = by(a => writerNames(a.writers)).slice(0, 8);
  S.byChapter = U.map(c => { const v = rated.filter(a => a.sid === c.id).map(a => a.v); return [c, avg(v), v.length]; }).filter(x => x[2]);
  S.top = [...rated].sort((a, b) => b.v - a.v || b.iss.length - a.iss.length).slice(0, 5);
  S.low = [...rated].sort((a, b) => a.v - b.v || b.iss.length - a.iss.length).slice(0, 5);
  const lg = rated.filter(a => a.iss.length >= 6).map(a => a.v), sh = rated.filter(a => a.iss.length < 6).map(a => a.v);
  S.longShort = [[avg(lg), lg.length], [avg(sh), sh.length]];
  // Marvel time: the publication dates of the arc you're in
  if (cn) { const g = arcOfIssue(cur.id, cn[1]); S.marvelTime = g && g.a ? pubRange(g.a[3]) : ''; S.marvelArc = g && g.a ? (g.a[2] || g.a[1]) : ''; }
  if (isSW(cur)) S.galTime = cur.years;
  if (isUlt(cur) && !S.marvelTime) S.marvelTime = cur.years.replace('-', ' to ');
  return S;
}
const kv = (k, v) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`;
const hbar = (label, v, max, right) => `<div class="hb"><span>${label}</span><span>${right ?? fmt(v)}</span><div class="meter"><i style="width:${max ? Math.max(2, v / max * 100) : 0}%"></i></div></div>`;
function weekLabel(k) { const d = parse(k), e = addDays(d, 6); return APM[d.getMonth()] + ' ' + d.getDate() + '–' + (e.getMonth() !== d.getMonth() ? APM[e.getMonth()] + ' ' : '') + e.getDate(); }
function monthLabel(k) { const [y, mm] = k.split('-'); return FULLMON[+mm - 1] + ' ' + y; }
function heatmap(m, u = '') {
  const ds = Object.keys(m).sort(), first = ds.length ? monday(parse(ds[0])) : monday(new Date());
  const since = Math.round((monday(new Date()) - first) / 6048e5) + 1;
  const weeks = Math.max(12, Math.min(26, since + 1)), start = addDays(monday(new Date()), -7 * (weeks - 1)), t = today();
  const set = goalFor(), goal = set || 30; // shades follow this universe's daily goal: a full-strength square means you hit it
  const lvl = v => !v ? '' : v < goal * .25 ? 'l1' : v < goal * .6 ? 'l2' : v < goal ? 'l3' : 'l4';
  let cells = '', months = '', lastMo = -1;
  for (let w = 0; w < weeks; w++) {
    const wd = addDays(start, w * 7), mo = wd.getMonth();
    months += `<span>${mo !== lastMo && (w > 0 || wd.getDate() <= 7) ? APM[mo].replace('.', '') : ''}</span>`; lastMo = mo;
  }
  for (let i = 0; i < weeks * 7; i++) {
    const d = iso(addDays(start, i)), v = m[d] || 0;
    cells += d > t ? '<i class="f"></i>' : `<button class="${lvl(v)}${d === t ? ' td' : ''}" data-act="day" data-d="${d}" data-u="${u}" aria-label="${esc(longDate(d))}: ${plural(v, 'issue')}"></button>`;
  }
  const bd = Object.entries(m).sort((a, b) => b[1] - a[1])[0];
  return `<div class="hmw"><div class="hmm" style="grid-template-columns:repeat(${weeks},minmax(0,1fr))">${months}</div>
    <div class="hmb"><div class="hmd"><span>M</span><span></span><span>W</span><span></span><span>F</span><span></span><span></span></div>
    <div class="heat" role="group" aria-label="Issues read per day over the last ${weeks} weeks">${cells}</div></div>
    <div class="heatk"><span>Less</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>${set ? 'Goal hit' : fmt(goal) + '+'}</span></div>
    ${bd ? `<p class="hmn">Busiest day: <b>${esc(longDate(bd[0]))}</b>, ${plural(bd[1], 'issue')}. Tap any square to see what you read.</p>` : ''}</div>`;
}
function daySheet(d, u = '') {
  const list = [];
  for (const sid in prog) for (const n in prog[sid].reads) if (prog[sid].reads[n] === d && !TWP.has(sid + ':' + n) && (!u || (chById[sid] && uniOf(chById[sid]) === u))) {
    const r = cat[sid] && issues(sid).find(x => x[1] === +n), c = chById[sid];
    list.push({ sid: +sid, n: +n, t: r ? r[2] : 'Issue #' + n, c: c ? chAbbr(c) : '' });
  }
  list.sort((a, b) => a.sid - b.sid || a.n - b.n);
  openSheet(`<h3>${esc(longDate(d))}</h3><p>${list.length ? plural(list.length, 'issue') + ' read.' : 'Nothing logged this day.'}</p>
    ${list.length ? `<div class="dlist">${list.map(x => `<button class="opt" data-act="daynav" data-h="ch-${x.sid}/${x.n}"><span><b>${esc(x.t)}</b><small>${esc(x.c)}</small></span></button>`).join('')}</div>` : ''}
    <button class="opt" data-act="closesheet">Close</button>`);
  if (list.some(x => !cat[x.sid])) loadAll().then(() => { if (sheetOpen) daySheet(d, u); });
}
function arcLine(a) { return `<button class="kv" style="width:100%;text-align:left" data-act="nav" data-h="ch-${a.sid}/${a.iss[0] ? a.iss[0][1] : ''}"><span>${esc(a.name)}<br><small style="color:var(--dim)">${chAbbr(a.ch)} · ${plural(a.iss.length, 'issue')}</small></span><span style="color:var(--gold);white-space:nowrap;flex:none">${a.v ? starTxt(a.v) : 'Rate'}</span></button>`; }

/* ================= stats pieces (4.1) ================= */
/* Column chart: one bar per value, a dashed goal line, the last bar lit. Labels under the first, middle and last bars. */
function colChart(vals, { goal = 0, labels = [], lit = 'last', h = 120, unit = 'issues', fmtV = fmt } = {}) {
  const mx = Math.max(1, goal * 1.08, ...vals.map(v => v[1])), n = vals.length;
  const gl = goal ? `<i class="cgl" style="bottom:${goal / mx * 100}%"><span>Goal ${fmtV(goal)}</span></i>` : '';
  return `<div class="cch" style="--h:${h}px"><div class="cbars" role="img" aria-label="${esc(vals.map(v => v[2] || v[0]).slice(-3).join(', '))}">${gl}${vals.map((v, i) => `<i class="${(lit === 'last' && i === n - 1) || (lit === 'max' && v[1] === mx) ? 'lit' : goal && v[1] >= goal ? 'hit' : ''}" style="height:${v[1] ? Math.max(3, v[1] / mx * 100) : 0}%" title="${esc((v[2] || v[0]) + ': ' + fmtV(v[1]) + ' ' + unit)}"></i>`).join('')}</div>
    <div class="clab" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${vals.map((v, i) => `<span>${labels[i] || ''}</span>`).join('')}</div></div>`;
}
/* Area chart of weekly totals, with the goal's weekly equivalent as a dashed line. */
function areaChart(vals, goal) {
  const W = 320, H = 120, mx = Math.max(1, goal * 1.1, ...vals.map(v => v[1])), n = vals.length;
  const pt = (v, i) => [(i / (n - 1)) * W, H - 6 - (v / mx) * (H - 16)];
  const ps = vals.map((v, i) => pt(v[1], i)), line = ps.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = ps[n - 1], gy = H - 6 - (goal / mx) * (H - 16);
  return `<svg class="area" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Issues read per week, last ${n} weeks"><defs><linearGradient id="arf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--red)" stop-opacity=".42"/><stop offset="1" stop-color="var(--red)" stop-opacity="0"/></linearGradient><linearGradient id="arl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--amber)"/><stop offset="1" stop-color="var(--red)"/></linearGradient></defs>
    ${goal ? `<line x1="0" x2="${W}" y1="${gy}" y2="${gy}" class="agl"/>` : ''}<path d="${line} L${W} ${H} L0 ${H}Z" fill="url(#arf)"/><path d="${line}" fill="none" stroke="url(#arl)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="4" class="adot"/></svg>
    <div class="alab"><span>${esc(shortDate(vals[0][0]))}</span>${goal ? `<span class="ag">Goal ${fmt(goal)} a week</span>` : ''}<span>This week</span></div>`;
}
/* A small round avatar: initials on a color (the character's color, or one picked from the name). */
const AV = ['#ff4d5a', '#ffb347', '#6fa8ff', '#5ee0a0', '#e0458a', '#b36bff', '#ff8a3d', '#4fc3d9'];
const hueOf = n => AV[[...String(n)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV.length];
const initials = n => String(n).replace(/\(.*?\)/g, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function board(list, max, kind) { // ranked leaderboard rows
  return `<div class="board">${list.map(([name, v, hue, k], i) => `<button class="brow${i < 3 ? ' top' : ''}"${k != null ? ` data-act="pfilter" data-kind="${kind}" data-k="${k}"` : ''}><span class="rk">${i + 1}</span><span class="av" style="--a:${hue || hueOf(name)}">${esc(initials(name))}</span><span class="bn"><b>${esc(name)}</b><span class="meter"><i style="width:${Math.max(3, v / max * 100)}%"></i></span></span><span class="bv">${fmt(v)}</span></button>`).join('')}</div>`;
}
/* Ratings by person, as dots on a half-star-to-five track with your overall average marked. */
function tasteRows(list, overall) {
  const x = v => ((v - .5) / 4.5 * 100).toFixed(1);
  return `<div class="taste">${list.map(p => `<div class="trow2"><span class="tn"><b>${esc(p.name)}</b><small>${plural(p.rates.length, 'arc')} rated · ${fmt(p.read)} read</small></span><span class="tt2"><i class="tavg" style="left:${x(overall)}%"></i><i class="tdot${p.avg >= overall ? ' up' : ''}" style="left:${x(p.avg)}%"></i></span><span class="tv">${p.avg.toFixed(1)}</span></div>`).join('')}</div>`;
}
/* Badges: issues read, streaks, ratings, chapters, events and writers you've read all of. */
function badgeGrid(S, ppl) {
  const B = [], all = [];
  for (const sid in prog) if (chById[sid] && uniOf(chById[sid]) === uni()) for (const k in prog[sid].reads) if (prog[sid].reads[k] && !TWP.has(sid + ':' + k)) all.push(prog[sid].reads[k]);
  all.sort();
  const tier = (list, have, kind, label, icon, dateOf) => { let shownLocked = 0; for (const x of list) { const on = have >= x; if (!on && shownLocked++) break; B.push({ kind, on, big: fmt(x), label: label(x), icon, date: on ? dateOf(x) : '', prog: on ? 1 : have / x }); } };
  tier([1, 100, 250, 500, 1000, 2500, 5000, 10000], all.length, 'iss', x => x === 1 ? 'First issue' : fmt(x) + ' issues', '', x => all[x - 1]);
  const runDate = x => { const r = S.runs.find(r => r.len >= x); return r ? iso(addDays(parse(r.start), x - 1)) : ''; };
  tier([3, 7, 14, 30, 60, 100, 365], S.longest, 'stk', x => x + '-day streak', '', runDate);
  if (S.rated) tier([10, 50, 100, 250, 500, 1000], S.rated.length, 'rate', x => fmt(x) + ' arcs rated', '', () => '');
  for (const c of uniCh()) { const r = readCount(c.id), done = r >= c.total; if (!done && c !== S.cur) continue;
    B.push({ kind: 'ch', on: done, c, label: done ? 'Finished ' + chAbbr(c) : chAbbr(c), date: done ? Object.values(P(c.id).reads).filter(Boolean).sort().pop() : '', prog: r / c.total }); }
  for (const e of (S.events || [])) if (e.read >= e.total) B.push({ kind: 'ev', on: true, big: '', label: e.name, icon: 'bolt', date: '', prog: 1 });
  if (ppl) { const done = ppl.W.filter(w => w.total >= 12 && w.read >= w.total).sort((a, b) => b.total - a.total).slice(0, 8);
    const near = ppl.W.filter(w => w.total >= 12 && w.read < w.total && w.read > 0).sort((a, b) => b.read / b.total - a.read / a.total).slice(0, 2);
    const sur = n => n.split(' ').pop(); done.forEach(w => B.push({ kind: 'wr', on: true, big: initials(w.name), label: 'Caught up on ' + sur(w.name), sub: fmt(w.total) + ' credited issues', date: '', prog: 1, hue: hueOf(w.name) }));
    near.forEach(w => B.push({ kind: 'wr', on: false, big: initials(w.name), label: 'Caught up on ' + sur(w.name), sub: fmt(w.read) + ' of ' + fmt(w.total), date: '', prog: w.read / w.total, hue: hueOf(w.name) })); }
  const ic = { book: I.books, flame: I.flame, star: I.star, bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>' };
  const cell = b => `<div class="badge2${b.on ? ' on' : ''} k-${b.kind}"${b.hue ? ` style="--a:${b.hue}"` : ''}>
    <span class="bm${b.kind === 'ch' ? ' cover' : ''}"${b.kind === 'ch' ? ` style="${coverStyle(b.c)}"` : ''}>${b.kind === 'ch' ? coverArt(b.c) : b.icon ? `<span class="bi">${ic[b.icon]}</span>` : ''}${b.big && b.kind !== 'ch' ? `<b>${esc(b.big)}</b>` : ''}${b.on ? '' : `<svg class="bring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="18" class="bp" style="stroke-dasharray:113.1;stroke-dashoffset:${113.1 * (1 - b.prog)}"/></svg>`}</span>
    <span class="bl">${esc(b.label)}</span><small>${b.on ? (b.date ? esc(short(b.date)) : b.sub ? esc(b.sub) : 'Unlocked') : b.sub ? esc(b.sub) : Math.floor(b.prog * 100) + '%'}</small></div>`;
  const on = B.filter(b => b.on).length;
  return { html: `<div class="badges">${B.sort((a, b) => (b.on - a.on)).map(cell).join('')}</div>`, on, total: B.length };
}
/* Streak history: your longest runs as bars, and the last 12 weeks as a strip of days. */
function streakPanel(S) {
  const top = [...S.runs].sort((a, b) => b.len - a.len || (a.end < b.end ? 1 : -1)).slice(0, 6), mx = Math.max(1, ...top.map(r => r.len));
  let strip = ''; const st = addDays(monday(new Date()), -77), t = today();
  for (let i = 0; i < 84; i++) { const d = iso(addDays(st, i)); strip += `<i class="${d > t ? 'f' : S.ma[d] ? 'on' : ''}${d === t ? ' td' : ''}"></i>`; }
  return `<section class="panel"><h3>Streaks</h3><p class="k">Every universe counts. Your longest runs, and the last 12 weeks day by day.</p>
    <div class="srows">${top.map(r => `<div class="srow${r.live ? ' live' : ''}"><span class="sl"><b>${plural(r.len, 'day')}</b><small>${esc(short(r.start))}${r.len > 1 ? ' to ' + (r.live ? 'now' : esc(short(r.end))) : ''}</small></span><span class="sb"><i style="width:${Math.max(4, r.len / mx * 100)}%"></i></span></div>`).join('') || '<p class="k">Read two days in a row to start one.</p>'}</div>
    <div class="sstrip" role="img" aria-label="Reading days over the last 12 weeks">${strip}</div></section>`;
}
/* Wrapped as story cards you swipe through. */
function storyCards(W) {
  const c = W.mainCh, diff = W.tot - W.prev, card = (cls, inner, cc = c, hue = '') => `<section class="story cover ${cls}" style="${coverStyle(cc)}${hue ? ';--sh:' + hue : ''}">${coverArt(cc)}<div class="sin">${inner}</div></section>`;
  const k = `<span class="sk2">Longbox Wrapped${multiUni() ? ' · ' + esc(uniName()) : ''} · ${esc(monthName(W.mk))}</span>`;
  const cards = [card('s1', `${k}<span class="slab">You read</span><b class="sbig">${fmt(W.tot)}</b><span class="slab">issues${W.prev ? ` · ${diff >= 0 ? '+' : ''}${fmt(diff)} vs. last month` : ''}</span>`),
    card('s2', `${k}<span class="slab">Your rhythm</span><div class="sgrid"><div><b>${W.readingDays}</b><span>reading days</span></div><div><b>${W.longest}</b><span>longest streak</span></div><div><b>${W.best ? W.best[1] : 0}</b><span>best day${W.best ? ', ' + esc(short(W.best[0])) : ''}</span></div><div><b>${W.arcsFin}</b><span>arcs finished</span></div></div>`)];
  if (W.topChar) cards.push(card('s3', `${k}<span class="slab">Most-read character</span><b class="sname">${esc(W.topChar[0])}</b><span class="slab">${plural(W.topChar[1], 'issue')}</span>`, c, W.topCharHue));
  if (W.topWriter) cards.push(card('s4', `${k}<span class="slab">Most-read writer</span><b class="sname">${esc(W.topWriter[0])}</b><span class="slab">${plural(W.topWriter[1], 'issue')}</span>`, c, hueOf(W.topWriter[0])));
  if (W.topArc) cards.push(card('s5', `${k}<span class="slab">Top arc</span><b class="sname">${esc(W.topArc.name)}</b><span class="sstar">${starTxt(W.topArc.v)}</span>`, chById[W.topArc.sid] || c));
  cards.push(card('s6', `${k}${W.chFin.length ? `<span class="slab">Chapters finished</span><b class="sname">${W.chFin.map(x => esc(x.name)).join(', ')}</b>` : `<span class="slab">That's the month</span><b class="sname">${fmt(W.tot)} issues</b>`}<button class="btn prim" data-act="wrapsave">${I.share || ''}Share</button>`));
  return `<div class="stories" id="stories">${cards.join('')}</div><div class="sdots" id="sdots">${cards.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`;
}
document.addEventListener('scroll', e => { const s = e.target; if (!s || s.id !== 'stories') return; const i = Math.round(s.scrollLeft / Math.max(1, s.firstChild.offsetWidth + 12)); const d = $('sdots'); if (d) [...d.children].forEach((x, j) => x.classList.toggle('on', j === i)); }, { capture: true, passive: true });

function statsView() {
  const S = computeStats();
  const tabs = [['overview', 'Overview'], ['wrapped', 'Wrapped'], ['pace', 'Pace'], ['ratings', 'Ratings'], ['people', 'People'], ['universe', 'Universe'], ['milestones', 'Milestones']];
  let body = '';
  const needAll = ['ratings', 'people', 'universe', 'wrapped', 'milestones'].includes(statTab) && !allLoaded;
  if (needAll) body = skList('Adding up every chapter');
  else if (statTab === 'wrapped') body = wrappedView();
  else if (statTab === 'overview') {
    const diff = S.thisWeek - S.lastWeekSoFar, pct = S.etot / S.guide * 100, gname = uni() === 'sw' ? 'Star Wars order' : uni() === 'dc' ? 'DC guide' : preHidden() ? (eraCh('ult').length ? 'Modern and Ultimate' : 'Modern era') : 'Whole guide';
    body = `<section class="panel ohero"><span class="ok">${multiUni() ? esc(uniName()) + ' · ' : ''}${esc(gname)}</span>
      <div class="obig"><b>${pct < 10 ? pct.toFixed(1) : pct.toFixed(0)}<small>%</small></b><span>${fmt(S.etot)} of ${fmt(S.guide)} issues${S.skipped.length ? `<br>${plural(S.skipped.length, 'chapter')} skipped` : ''}</span></div>
      <div class="meter big"><i style="width:${Math.min(100, pct)}%"></i></div>
      <p class="ofc">${S.guideFinish ? `At ${S.pace.toFixed(1)} a day you finish around <b>${esc(longDate(S.guideFinish))}</b>.` : 'Read a few days to see when you finish.'}${S.chFinish ? ` ${esc(chLabel(S.cur))} wraps up ${esc(shortDate(S.chFinish))}.` : ''}</p></section>
    <section class="panel ostrip"><div><small>Today</small><b>${fmt(S.today)}</b><span>${S.goal ? 'of ' + fmt(S.goal) : 'issues'}</span></div><div><small>This week</small><b>${fmt(S.thisWeek)}</b><span class="${diff >= 0 ? 'up' : 'dn'}">${diff >= 0 ? '+' : ''}${fmt(diff)} vs. last</span></div><div><small>Streak</small><b>${fmt(S.streak)}</b><span>best ${fmt(S.longest)}</span></div><div><small>Per day</small><b>${S.avg7.toFixed(0)}</b><span>last 7</span></div></section>
    <section class="panel"><div class="ph"><h3>Last 30 days</h3><span>${S.goal ? `Goal hit ${S.goalHit30} of 30` : fmt(S.days30.reduce((a, x) => a + x[1], 0)) + ' issues'}</span></div>${colChart(S.days30.map(([d, v]) => [d, v, longDate(d)]), { goal: S.goal, labels: S.days30.map(([d], i) => i === 29 ? 'Today' : i % 7 === 1 ? APM[parse(d).getMonth()].replace('.', '') + ' ' + parse(d).getDate() : '') })}</section>
    <section class="panel"><h3>Reading calendar</h3><p class="k">Each square is one day${multiUni() ? ` of ${uniName()} reading` : ''}. Columns run Monday to Sunday.</p>${heatmap(S.m, multiUni() ? uni() : '')}</section>
    ${S.eras.length > 1 ? `<section class="panel"><h3>By era</h3><div class="rows">${S.eras.map(([l, r, t, d, n]) => hbar(esc(l) + ` <small style="color:var(--dim)">· ${d} of ${n} chapters done</small>`, r, t, fmt(r) + ' / ' + fmt(t))).join('')}</div></section>` : ''}
    <section class="panel"><h3>Chapters</h3><div class="chrows">${planOrder().filter(c => readCount(c.id) > 0 || c === S.cur).map(c => { const r = readCount(c.id), p = r / c.total * 100; return `<button class="chr" data-act="nav" data-h="ch-${c.id}"><span class="cth cover" style="${coverStyle(c)}">${coverArt(c)}</span><span class="cn"><b>${esc(chList(c))}</b><span class="meter"><i style="width:${p}%"></i></span></span><span class="cp">${p >= 99.95 ? 'Done' : fmt(r) + '<small> / ' + fmt(c.total) + '</small>'}</span></button>`; }).join('')}</div></section>`;
  } else if (statTab === 'pace') {
    const dmax = Math.max(1, ...S.dowAvg), topD = S.dowAvg.indexOf(dmax), R = 34, C = 2 * Math.PI * R;
    body = `<section class="panel"><div class="ph"><h3>Weekly pace</h3><span>${fmt(S.thisWeek)} this week</span></div>${areaChart(S.weeks, S.goal * 7)}</section>
    <div class="figs pb">${[[S.bestDay, 'Best day', x => esc(longDate(x[0]))], [S.bestWeek, 'Best week', x => esc(weekLabel(x[0]))], [S.bestMonth, 'Best month', x => esc(monthLabel(x[0]))]].map(([x, l, f]) => `<div class="fig"><span class="fl">${l}</span><b>${x ? fmt(x[1]) : '—'}</b><span>${x ? f(x) : 'None yet'}</span></div>`).join('')}
      ${S.goal ? `<div class="fig gfig"><span class="fl">Goal, last 30 days</span><span class="mring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" class="rb"/><circle cx="40" cy="40" r="${R}" class="rf" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - S.goalHit30 / 30)}"/></svg><b>${S.goalHit30}</b></span><span>days hit</span></div>` : `<div class="fig"><span class="fl">Reading days</span><b>${fmt(S.readingDays)}</b><span>all time</span></div>`}</div>
    <section class="panel"><div class="ph"><h3>By weekday</h3><span>${esc(['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'][topD])} are biggest</span></div>${colChart(S.dowAvg.map((v, i) => [DOW[i], v, DOW[i] + ' average']), { labels: DOW.map(d => d.slice(0, 1)), lit: 'max', h: 100, unit: 'a day on average', fmtV: v => v.toFixed(1) })}</section>
    ${streakPanel(S)}
    <section class="panel"><h3>Pace</h3>
      ${kv('This week', `${S.thisWeek} <small>(last week ${S.lastWeek})</small>`)}
      ${kv('This month', fmt(S.thisMonth))}
      ${kv('Daily average, last 7 days', S.avg7.toFixed(1))}
      ${kv('Daily average, last 30 days', S.avg30.toFixed(1))}
      ${kv('Average per reading day', S.perDay.toFixed(1))}</section>
    <section class="panel"><h3>At this pace</h3><p class="k">Based on your average of ${S.pace.toFixed(1)}${multiUni() ? ' ' + uniName() + ' issues' : ''} a day over the last ${plural(S.spanDays, 'day')}.</p>
      ${kv(`Finish ${esc(chLabel(S.cur))}`, S.chFinish ? esc(longDate(S.chFinish)) : '—')}
      ${S.eraFinish.filter(([l]) => l !== chLabel(S.cur)).map(([l, d]) => kv(`Finish ${l}`, d ? esc(longDate(d)) : '—')).join('')}
      ${kv('Finish ' + guideName(), S.guideFinish ? esc(longDate(S.guideFinish)) : '—')}
      ${kv('Issues left in ' + (uni() === 'marvel' ? 'the guide' : guideName()), fmt(S.guide - S.etot))}</section>
    ${(() => { const f = chapterForecast(S.m, planOrder()); if (!f.length) return ''; const left = S.guide - S.etot;
      const need = d => Math.ceil(left / Math.max(1, Math.round((parse(d) - parse(today())) / 864e5)));
      const y = new Date().getFullYear(), tg = [[`${y + 1}-06-30`, 'By June 30, ' + (y + 1)], [`${y + 1}-12-31`, 'By the end of ' + (y + 1)], [`${y + 2}-12-31`, 'By the end of ' + (y + 2)]].filter(([d]) => d > today());
      return `<section class="panel"><h3>Chapter by chapter</h3><p class="k">When you'd finish each chapter at ${S.pace.toFixed(1)} a day${uni() === 'sw' ? (eraCh('swl').length ? ', reading Canon first and then Legends' : ', in order') : (() => { const k = uniEras(uni()).filter(([e]) => eraCh(e).length).map(([, l]) => l); return k.length > 1 ? ', reading ' + k.slice(0, -1).join(', ') + (k.length > 2 ? ' and then ' : ' first and then ') + k[k.length - 1] : ''; })()}.</p>${f.map(x => kv(esc(chList(x.c)), `${esc(shortDate(x.date))} <small>· ${fmt(x.left)} left</small>`)).join('')}</section>
      <section class="panel"><h3>To finish ${guideName()}</h3><p class="k">Issues a day you'd need from today.</p>${tg.map(([d, l]) => kv(l, `${fmt(need(d))} a day`)).join('')}</section>`; })()}
`;
  } else if (statTab === 'ratings') {
    const smax = Math.max(1, ...S.spread.map(x => x[1]));
    body = `<div class="figs three" style="margin-bottom:10px">
      <div class="fig"><b>${S.rated.length}</b><span>arcs rated</span></div>
      <div class="fig"><b>${S.avgRating ? S.avgRating.toFixed(2) : '—'}</b><span>average stars</span></div>
      <div class="fig"><b>${S.unrated.length}</b><span>finished, not rated</span></div></div>
    <section class="panel"><div class="ph"><h3>Star spread</h3><span>${S.avgRating ? S.avgRating.toFixed(2) + ' average' : ''}</span></div>${colChart([...S.spread].reverse().map(([st, n]) => [starTxt(st) || '½', n, starTxt(st) || 'Half a star']), { labels: [...S.spread].reverse().map(([st]) => st % 1 ? '' : st + '★'), lit: 'max', h: 110, unit: 'arcs' })}</section>
    ${(() => { const ppl = peopleStats(), pick = L => L.filter(x => x.rates.length >= 2).sort((a, b) => b.read - a.read).slice(0, 8), wr = pick(ppl.W), cr = pick(ppl.C);
      if (!wr.length && !cr.length) return '';
      const best = L => [...L].sort((a, b) => b.avg - a.avg)[0];
      return `<section class="panel"><h3>Your taste</h3><p class="k">The people you read most, by your average rating. The line marks your overall ${S.avgRating.toFixed(2)}, so a gold dot means you rate them above your average.</p>
        ${wr.length ? `<div class="tcall"><div><small>Writer you read most</small><b>${esc(wr[0].name)}</b><span>${wr[0].avg.toFixed(2)} average</span></div><div><small>Writer you rate highest</small><b>${esc(best(wr).name)}</b><span>${best(wr).avg.toFixed(2)} average</span></div></div><h4 class="th4">Writers</h4>${tasteRows(wr, S.avgRating)}` : ''}
        ${cr.length ? `<h4 class="th4">Characters</h4>${tasteRows(cr, S.avgRating)}` : ''}</section>`; })()}
    ${S.unrated.length ? `<section class="panel" id="unrated"><h3>Finished, waiting on a rating</h3><p class="k">Most recently finished first. Tap one to jump to it.</p>${unratedArcs().map(arcLine).join('')}</section>` : ''}
    ${S.top.length ? `<section class="panel"><h3>Highest rated</h3>${S.top.map(arcLine).join('')}</section>` : ''}
    ${S.low.length > 2 ? `<section class="panel"><h3>Lowest rated</h3>${S.low.map(arcLine).join('')}</section>` : ''}
    ${S.byChapter.length ? `<section class="panel"><h3>By chapter</h3>${S.byChapter.map(([c, a, n]) => kv(esc(chList(c)), `<span style="color:var(--gold)">${a.toFixed(2)}</span> · ${plural(n, 'arc')}`)).join('')}</section>` : ''}
    ${S.byChar.length ? `<section class="panel"><h3>By character</h3><p class="k">Characters with at least two rated arcs.</p>${S.byChar.map(([k, a, n]) => kv(esc(k), `<span style="color:var(--gold)">${a.toFixed(2)}</span> · ${n}`)).join('')}</section>` : ''}
    ${S.byWriter.length ? `<section class="panel"><h3>By writer</h3>${S.byWriter.map(([k, a, n]) => kv(esc(k), `<span style="color:var(--gold)">${a.toFixed(2)}</span> · ${n}`)).join('')}</section>` : ''}
    <section class="panel"><h3>Long arcs vs. short arcs</h3>${kv('Six issues or more', S.longShort[0][1] ? `${S.longShort[0][0].toFixed(2)} · ${plural(S.longShort[0][1], 'arc')}` : '—')}${kv('Five issues or fewer', S.longShort[1][1] ? `${S.longShort[1][0].toFixed(2)} · ${plural(S.longShort[1][1], 'arc')}` : '—')}</section>`;
  } else if (statTab === 'people') {
    body = peopleView();
  } else if (statTab === 'universe') {
    const cmax = S.chars[0] ? S.chars[0][1] : 1, wmax = S.writers[0] ? S.writers[0][1] : 1;
    const evs = S.events.filter(e => e.read > 0).sort((a, b) => b.read / b.total - a.read / a.total), evDone = S.events.filter(e => e.read >= e.total).length;
    body = `${timeline(true, uni() === 'sw' || era === 'ult' || era === 'abs' ? era : eraOf(S.cur) === 'ult' ? 'modern' : eraOf(S.cur) === 'abs' ? 'reb' : eraOf(S.cur))}<section class="panel"><h3>Right now</h3>${kv('Now reading', esc(S.marvelArc || '—'))}${S.galTime ? kv('Galactic time', esc(S.galTime)) : ''}${kv('Originally published', esc(S.marvelTime || '—'))}${kv('Current lead', esc(S.curChar || '—'))}${kv('Current writer', esc(S.curWriter || 'Not credited yet'))}</section>
    <section class="panel"><h3>Most-read characters</h3>${S.chars.length ? board(S.chars, cmax, 'c') : '<p class="k">Nothing yet.</p>'}</section>
    <section class="panel"><h3>Most-read writers</h3><p class="k">${uni() !== 'marvel' ? uniName() + ' writer credits aren’t in yet.' : 'Writer credits cover part of the guide so far.'}</p>${S.writers.length ? board(S.writers, wmax, 'w') : '<p class="k">Nothing yet.</p>'}</section>
    ${!S.events.length ? '' : `<section class="panel"><h3>Events</h3><p class="k">${evDone} of ${S.events.length} finished.</p>${evs.map(e => `<div class="ev${e.read >= e.total ? ' done' : ''}"><b style="font-weight:500">${esc(e.name)}</b><span>${e.read} / ${e.total}</span><div class="meter"><i style="width:${e.read / e.total * 100}%"></i></div></div>`).join('')}
      ${S.events.filter(e => !e.read).length ? `<p class="k" style="margin:12px 0 0">Still ahead: ${esc(S.events.filter(e => !e.read).map(e => e.name).join(', '))}.</p>` : ''}</section>`}`;
  } else {
    const all = S.all;
    body = `${S.nextMs ? `<section class="panel"><h3>Next milestone</h3>${kv('Issue ' + fmt(S.nextMs), plural(S.nextMs - all, 'issue') + ' to go')}${S.pace > 0 ? kv('Expected', esc(longDate(iso(addDays(new Date(), Math.ceil((S.nextMs - all) / S.pace)))))) : ''}<div class="meter" style="margin-top:10px"><i style="width:${all / S.nextMs * 100}%"></i></div></section>` : ''}
    ${(() => { const bg = badgeGrid(S, allLoaded ? peopleStats() : null); return `<section class="panel"><div class="ph"><h3>Badges</h3><span>${bg.on} of ${bg.total} unlocked</span></div>${bg.html}</section>`; })()}
    <section class="panel"><h3>Milestone log</h3>${S.ms.map(x => `<div class="ml"><span class="dot${x.ch ? ' c' : ''}"></span><span>${esc(x.label)}</span><span>${esc(short(x.date))}</span></div>`).join('') || '<p class="k">Your first issue unlocks the first milestone.</p>'}</section>`;
  }
  return `${appbar('Stats', `${multiUni() ? uniName() + ': ' : ''}${fmt(S.all)} issues · ${S.readingDays} reading days`)}${banner()}${uniSwitch()}${eraSwitch()}
  <div class="tabs2" role="tablist">${tabs.map(([k, l]) => `<button class="chip${statTab === k ? ' on' : ''}" data-act="stattab" data-t="${k}" role="tab" aria-selected="${statTab === k}">${l}</button>`).join('')}</div>${body}`;
}

/* ================= SETTINGS ================= */
function settingsView() {
  const th = localStorage.getItem('theme') || 'system';
  const acct = user
      ? `${kv('Signed in as', esc(user.email))}${kv('Can save changes', canWrite ? 'Yes' : 'No')}<div class="row" style="margin-top:12px"><button class="btn line" data-act="signout">Sign out</button></div>`
      : `<p class="k" style="margin:0 0 12px">Use the same email and password on every device so they stay in sync. The first time, tap Create account.</p>
        <form id="auth"><div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="username" inputmode="email" required></div>
        <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" minlength="6" required></div>
        <p class="err" role="alert">${esc(authErr)}</p>
        <div class="row"><button class="btn red" type="submit">Sign in</button><button class="btn line" type="button" data-act="signup">Create account</button></div></form>`;
  const sync = !navigator.onLine ? 'Offline, changes save when you reconnect' : pending() ? plural(pending(), 'change') + ' saving' : lastServer ? 'Up to date' : 'Connecting';
  return `<header class="appbar"><button class="ibtn plain" data-act="back" aria-label="Back">${I.back}</button><div class="ptitle"><h1>Settings</h1></div></header>
  ${banner()}
  <section class="panel"><h3>Account</h3>${acct}</section>
  <section class="panel"><h3>${multiUni() ? 'Daily goals' : 'Daily goal'}</h3>${multiUni() ? '<p class="k" style="margin:0 0 12px">Each universe has its own goal. The streak still counts any reading.</p>' : ''}${(multiUni() ? uniList() : [[uni(), 'Issues per day']]).map(([k, l]) => `<button class="row tog" data-act="goalset" data-u="${k}"><span><b>${esc(multiUni() ? l : 'Issues per day')}</b><small>${goalFor(k) ? fmt(goalFor(k)) + ' issues a day' : 'No goal set'}</small></span>${I.chev}</button>`).join('')}</section>
  <section class="panel"><h3>Appearance</h3><div class="seg" role="radiogroup" aria-label="Theme">${[['system', 'System'], ['dark', 'Dark'], ['black', 'Black'], ['light', 'Light']].map(([k, l]) => `<button role="radio" aria-checked="${th === k}" class="${th === k ? 'on' : ''}" data-act="theme" data-t="${k}">${l}</button>`).join('')}</div><p class="phint">Black turns the background fully off on your phone's AMOLED screen.</p>
    <button class="row tog" data-act="haptics" role="switch" aria-checked="${hapticsOn()}"><span><b>Haptics</b><small>A short buzz when you check off an issue, rate an arc or finish one</small></span><i class="sw${hapticsOn() ? ' on' : ''}"></i></button>
    <button class="row tog" data-act="ambtog" role="switch" aria-checked="${ambOn()}"><span><b>Chapter color</b><small>Tint every screen with the art of the chapter you're reading</small></span><i class="sw${ambOn() ? ' on' : ''}"></i></button></section>
  ${allCh.some(isPre) ? `<section class="panel"><h3>Eras</h3><button class="row tog" data-act="prehide" role="switch" aria-checked="${!preHidden()}"><span><b>Pre-Modern era</b><small>${preHidden() ? 'Hidden. Your check marks, ratings and notes are saved and come back when you turn it on.' : 'Hiding it keeps every check mark, rating and note, so you can bring it back anytime.'}</small></span><i class="sw${preHidden() ? '' : ' on'}"></i></button></section>` : ''}
  <section class="panel"><h3>Sync</h3>${kv('Status', esc(sync))}${user ? kv('Notes and cover photos', privOK ? 'Private to your account' : 'Not private yet') : ''}${lastServer ? kv('Last synced', esc(lastServer.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))) : ''}</section>
  <section class="panel"><h3>Backup</h3><p class="k" style="margin:0 0 12px">Save every check mark, date and rating to a file, or restore from one.</p>
    <div class="row"><button class="btn line" data-act="export">Download backup</button><label class="btn line" style="cursor:pointer">Restore backup<input id="imp" type="file" accept="application/json,.json" hidden></label></div></section>
  <section class="panel"><h3>About</h3>${kv('App version', APP_VERSION)}${kv(multiUni() ? 'Marvel order' : 'Reading order', '<a href="https://www.continuityguide.net/" target="_blank" rel="noopener">Continuity Guide</a>')}${hasDC() ? kv('DC order', '<a href="https://www.continuityguide.net/dccomics" target="_blank" rel="noopener">Continuity Guide</a>') : ''}${eraCh('abs').length ? kv('Absolute order', '<a href="https://www.reddit.com/r/AbsoluteUniverse/comments/1wr3maj/absolute_universe_reading_guide/" target="_blank" rel="noopener">r/AbsoluteUniverse</a>') : ''}${hasSW() ? kv('Star Wars order', '<a href="https://comicbookreadingorders.com/other/star-wars-marvel-reading-order/" target="_blank" rel="noopener">Comic Book Reading Orders</a>') : ''}${eraCh('swl').length ? kv('Legends order', '<a href="https://comicbookreadingorders.com/other/star-wars-dark-horse-reading-order/" target="_blank" rel="noopener">Comic Book Reading Orders</a>') : ''}${eraCh('ult').length ? kv('Ultimate order', '<a href="https://www.comicbookherald.com/the-complete-marvel-reading-order-guide/ultimate-marvel-universe-reading-order/new-marvel-ultimate-universe-2/" target="_blank" rel="noopener">Comic Book Herald</a>') : ''}${ERAS.map(([k, l]) => eraCh(k).length ? kv((uniOfEra(k) === 'dc' ? 'DC ' : '') + ERA_TITLE[k], `${plural(eraCh(k).length, 'chapter')} · ${fmt(eraCh(k).reduce((a, c) => a + c.total, 0))} issues`) : '').join('')}${kv(multiUni() ? 'Everything shown' : preHidden() ? 'Showing' : 'Whole guide', fmt(chapters.reduce((a, c) => a + c.total, 0) - visTwins()) + ' issues')}${visTwins() ? kv('In both eras', fmt(twinPairs) + ' issues, counted once') : ''}
    <div class="row" style="margin-top:12px"><button class="btn line" data-act="checkupdate">Check for updates</button></div>
    <p class="k" style="margin:12px 0 0">Fan-made reading tracker. Not affiliated with Marvel${hasDC() ? ', DC' : ''}${hasSW() ? ', Lucasfilm, Dark Horse, the Continuity Guide, Comic Book Reading Orders or Comic Book Herald' : ' or the Continuity Guide'}.</p></section>`;
}


/* ================= settings (synced) ================= */
// hidePre starts on (Kyle hid Pre-Modern on Nov. 29, 2026); the Settings switch saves his choice for every device.
let appSettings = (() => { try { return { goal: 40, hidePre: true, ...JSON.parse(localStorage.getItem('rt-settings') || '{}') }; } catch (e) { return { goal: 40, hidePre: true }; } })();
let settingsDirty = false;
function saveSettings() {
  try { localStorage.setItem('rt-settings', JSON.stringify(appSettings)); } catch (e) { }
  if (fb && canWrite) { settingsDirty = true; fb.setDoc(fb.doc(fb.db, 'progress', 'settings'), appSettings).catch(() => { }).finally(() => { settingsDirty = false; }); }
}

/* ================= celebrations ================= */
function confetti(n = 70) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const host = document.createElement('div'); host.className = 'confetti'; host.setAttribute('aria-hidden', 'true');
  const cols = ['#ec1d24', '#f5b51b', '#ffffff', '#34c27a', '#4fc3f7'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * .35}s;animation-duration:${1.6 + Math.random() * 1.2}s;--dx:${(Math.random() - .5) * 160}px;--r:${Math.random() * 720 - 360}deg;width:${5 + Math.random() * 6}px;height:${8 + Math.random() * 8}px`;
    host.appendChild(p);
  }
  document.body.appendChild(host); setTimeout(() => host.remove(), 3400);
}
let justDone = '';
function beforeState(sid, ns) {
  const m = allDays(uniOf(chById[sid])), rd = P(sid).reads;
  const arcsDone = new Set(); for (const g of groups(sid)) if (g.iss.length && g.iss.every(x => rd[x[1]] !== undefined)) arcsDone.add(g.gi);
  return { today: m[today()] || 0, arcsDone, chDone: readCount(sid) >= chById[sid].total };
}
function afterChange(sid, b) {
  const gu = uniOf(chById[sid]), t = (allDays(gu)[today()] || 0), goal = goalFor(gu);
  const rd = P(sid).reads; let finished = null;
  for (const g of groups(sid)) if (g.a && !b.arcsDone.has(g.gi) && g.iss.length && g.iss.every(x => rd[x[1]] !== undefined)) { finished = g; break; }
  const chNow = readCount(sid) >= chById[sid].total;
  if (chNow && !b.chDone) { buzz([20, 60, 20, 60, 40]); chapterCelebration(sid); confetti(120); return; }
  if (finished) { justDone = sid + '-' + finished.gi; setTimeout(() => { justDone = ''; }, 1800); if (!patchChapter(sid, g => g === finished)) render(); confetti(40); buzz([14, 50, 14]); setTimeout(() => toast('Arc finished: ' + (finished.a[2] || finished.a[1])), 50); }
  if (goal && b.today < goal && t >= goal) { confetti(90); setTimeout(() => toast((multiUni() ? uniName(gu) + ' goal hit: ' : 'Daily goal hit: ') + t + ' issues today.'), finished ? 2200 : 50); }
}
function chapterCelebration(sid) {
  const c = chById[sid], rd = P(sid).reads, ds = Object.values(rd).filter(Boolean).sort();
  const days = ds.length ? Math.round((parse(ds[ds.length - 1]) - parse(ds[0])) / 864e5) + 1 : 0;
  const rated = [...arcs(sid).values()].map(a => [a, P(sid).ratings[a.ai]]).filter(x => x[1]);
  const top = rated.sort((x, y) => y[1] - x[1])[0], av = avg(rated.map(x => x[1]));
  const L = planOrder(uniOf(c)), next = L.slice(L.indexOf(c) + 1).find(x => readCount(x.id) < x.total) || L.find(x => x !== c && readCount(x.id) < x.total);
  openSheet(`<div class="celeb cover" style="${coverStyle(c)}">${coverArt(c)}
    <div class="ct"><span class="k">${chNo(c)} complete</span><h2>${esc(c.name)}</h2>
    <div class="cs"><div><b>${fmt(c.total)}</b><span>issues</span></div><div><b>${days}</b><span>${days === 1 ? 'day' : 'days'}</span></div><div><b>${av ? av.toFixed(1) : '—'}</b><span>avg stars</span></div></div>
    ${top ? `<p>Your top arc: <b>${esc(top[0].name)}</b> ${starTxt(top[1])}</p>` : ''}
    <div class="acts">${next ? `<button class="btn prim" data-act="celebgo" data-h="ch-${next.id}">Start ${esc(chLabel(next))}</button>` : ''}<button class="btn ghost" data-act="closesheet">Close</button></div></div></div>`, 'full');
}

/* ================= timeline ================= */
/* Publishing time. Marvel runs 1961 to 2025 with a lane for each era; DC (New 52 and Rebirth) runs 2011 to 2021. */
const TLS = {
  marvel: { t0: 1961, t1: 2027, title: 'Marvel time', lanes: [['pre', 'Pre-Modern'], ['modern', 'Modern']], ticks: [1960, 1970, 1980, 1990, 2000, 2010, 2020] },
  dc: { t0: 2011, t1: 2021, title: 'DC time', lanes: [['n52', 'New 52'], ['reb', 'Rebirth']], ticks: [2011, 2013, 2015, 2017, 2019] }
};
let TL0 = 1961, TL1 = 2027;
const tlx = y => Math.max(0, Math.min(100, (y - TL0) / (TL1 - TL0) * 100));
function chYears(c) { const m = String(c.years).match(/(\d{4})s?\D+(\d{4})s?/); if (!m) { const y = /\d{4}/.exec(String(c.years)); return y ? [+y[0], +y[0] + 1] : [TL0, TL0 + 1]; } let a = +m[1], b = +m[2]; if (c.num === 0 && !isPre(c)) { a = 1961; b = 2001; } return [a, b + 1]; }
function dateYear(s) { const m = /(\d{1,2})?\s*([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(s || ''); if (!m) return null; const mo = MON.indexOf(m[2].slice(0, 1).toUpperCase() + m[2].slice(1, 3).toLowerCase()); return +m[3] + (mo < 0 ? 0 : mo / 12); }
function marvelNow(e = era) {
  const cur = curChapter(e); if (!cur || !cat[cur.id]) return null; if (!eraCh(e).some(c => readCount(c.id) > 0) && e !== era) return null; const nx = nextUp(cur.id); let y = null;
  for (const g of groups(cur.id)) { if (g.a && g.a[3]) { const v = dateYear(g.a[3]); if (v) y = v; } if (nx && g.iss.some(r => r[1] === nx[1])) break; }
  return y;
}
const evYearMemo = {};
function eventYears(u) {
  if (!allLoaded || !meta) return [];
  return visEvents(u).map(e => {
    if (evYearMemo[e.name] === undefined) {
      let y = null;
      for (const sid of Object.keys(e.issues).map(Number).sort()) { const first = e.issues[sid][0]; let last = null; for (const g of groups(sid)) { if (g.a && g.a[3]) last = dateYear(g.a[3]) || last; if (g.iss.some(r => r[1] === first)) { y = last; break; } } if (y) break; }
      evYearMemo[e.name] = y;
    }
    let r = 0; for (const sid in e.issues) for (const n of e.issues[sid]) if (isRead(+sid, n)) r++;
    return { name: e.name, y: evYearMemo[e.name], read: r, total: e.total };
  }).filter(e => e.y).sort((a, b) => a.y - b.y);
}
/* Galactic time for Star Wars: in-universe years, BBY as negative numbers. The scale is squeezed at the
   far end so the High Republic's centuries don't push the movie eras into a corner. */
function galYears(c) { // "382-232 BBY", "0-3 ABY", "19 BBY-4 ABY" or "25,793 BBY" -> [from, to], BBY negative
  const s = String(c.years || '').replace(/,/g, ''), t = [...s.matchAll(/(\d+)(?:-(\d+))?\s*(BBY|ABY)/g)]; if (!t.length) return [0, 0];
  const ys = t.flatMap(m => { const k = m[3] === 'BBY' ? -1 : 1; return m[2] ? [+m[1] * k, +m[2] * k] : [+m[1] * k]; }); return [Math.min(...ys), Math.max(...ys)]; }
// Squeezed scales: canon from the High Republic on, Legends from Dawn of the Jedi to Legacy.
const GALS = { sw: [[-400, 0], [-50, 15], [0, 55], [5, 80], [36, 100]], swl: [[-26000, 0], [-5000, 12], [-1000, 28], [-60, 36], [0, 56], [5, 68], [30, 82], [140, 100]] };
let GAL = GALS.sw;
function galx(y) { for (let i = 1; i < GAL.length; i++) { const [y0, x0] = GAL[i - 1], [y1, x1] = GAL[i]; if (y <= y1) return Math.max(0, x0 + (Math.max(y, y0) - y0) / (y1 - y0) * (x1 - x0)); } return 100; }
const galLabel = y => y < 0 ? fmt(-y) + ' BBY' : y > 0 ? fmt(y) + ' ABY' : 'Yavin';
function galTimeline(full, e = 'sw') {
  GAL = GALS[e] || GALS.sw;
  const L = eraCh(e), cur = curChapter(e), started = L.some(c => readCount(c.id) > 0);
  let now = null;
  if (cur && started) { const [a, b] = galYears(cur); now = a + (b - a) * Math.min(1, readCount(cur.id) / cur.total); } // how far into the chapter's span you are
  const rows = []; // chapters that overlap in time stack on rows of their own
  const bands = L.map(c => { const [a, b] = galYears(c), x = galx(a), w = Math.max(1.6, galx(b) - x); let r = rows.findIndex(e => x >= e + .6); if (r < 0) r = rows.length; rows[r] = x + w;
    return `<i class="${c === cur ? 'cur' : readCount(c.id) >= c.total ? 'done' : ''}" style="left:${x}%;width:${w}%;top:${r * 7}px;background:${c.colors[1]}" title="${esc(chLabel(c))}"></i>`; }).join('');
  const ticks = (e === 'swl' ? [[-25793, '25,793 BBY'], [0, 'Yavin'], [138, '138 ABY']] : [[-382, '382 BBY'], [-19, '19 BBY'], [0, 'Yavin'], [4, '4 ABY'], [35, '35 ABY']]).map(([y, l], i, A) => `<span style="left:${galx(y)}%${i === A.length - 1 ? ';transform:translateX(-100%)' : ''}">${l}</span>`).join('');
  return `<section class="tl${full ? ' full' : ''}" ${full ? '' : 'data-act="tlopen" role="button" tabindex="0"'}>
    <div class="tlh"><h3>Galactic time${e === 'swl' ? ': Legends' : ''}</h3><span>${now !== null ? 'You’re in <b>' + esc(cur.years) + '</b>' : ''}</span></div>
    <div class="tltrack"><div class="tlfill" style="width:${now !== null ? galx(now) : 0}%"></div>${now !== null ? `<div class="tlnow" style="left:${galx(now)}%"></div>` : ''}</div>
    <div class="tlbands" style="height:${Math.max(1, rows.length) * 7 + 8}px">${bands}</div>
    <div class="tlticks">${ticks}</div>
    ${full ? `<p class="k" style="margin:10px 0 0">BBY and ABY count years before and after the Battle of Yavin in A New Hope.</p><div class="tlev gal">${L.map(c => { const r = readCount(c.id); return `<div class="${r >= c.total ? 'done' : ''}"><span>${esc(c.years)}</span><b>${esc(c.name)}</b><em>${r >= c.total ? 'Done' : r ? fmt(r) + ' / ' + fmt(c.total) : 'Ahead'}</em></div>`; }).join('')}</div>` : ''}
  </section>`;
}
/* Ultimate time: publishing years of the 2023 Ultimate Universe. The Ultimate chapters carry years, not dates,
   so the marker moves through each chapter's span as its issues get checked off. */
// The Absolute Universe gets the same kind of timeline, over its own years.
const YTL = { ult: { t0: 2023, t1: 2027, title: 'Ultimate time', ticks: [2023, 2024, 2025, 2026] }, abs: { t0: 2024, t1: 2027.5, title: 'Absolute time', ticks: [2024, 2025, 2026, 2027] } };
let UT0 = 2023, UT1 = 2027; const utx = y => Math.max(0, Math.min(100, (y - UT0) / (UT1 - UT0) * 100));
function ultTimeline(full, e = 'ult') {
  const Y = YTL[e] || YTL.ult; UT0 = Y.t0; UT1 = Y.t1;
  const L = eraCh(e), cur = curChapter(e), started = L.some(c => readCount(c.id) > 0);
  let now = null;
  if (cur && started) { const [a, b] = chYears(cur); now = a + (b - a) * Math.min(1, readCount(cur.id) / cur.total); }
  const rows = []; // chapters that share a year stack on rows of their own
  const bands = L.map(c => { const [a, b] = chYears(c), x = utx(a), w = Math.max(1.6, utx(b) - x); let r = rows.findIndex(e => x >= e + .6); if (r < 0) r = rows.length; rows[r] = x + w;
    return `<i class="${c === cur ? 'cur' : readCount(c.id) >= c.total ? 'done' : ''}" style="left:${x}%;width:${w}%;top:${r * 7}px;background:${c.colors[1]}" title="${esc(chLabel(c))}"></i>`; }).join('');
  const ticks = Y.ticks.map(y => `<span style="left:${utx(y)}%">${y}</span>`).join('');
  return `<section class="tl${full ? ' full' : ''}" ${full ? '' : 'data-act="tlopen" role="button" tabindex="0"'}>
    <div class="tlh"><h3>${Y.title}</h3><span>${now !== null ? 'You’re in <b>' + esc(cur.years.replace('-', ' to ')) + '</b>' : ''}</span></div>
    <div class="tltrack"><div class="tlfill" style="width:${now !== null ? utx(now) : 0}%"></div>${now !== null ? `<div class="tlnow" style="left:${utx(now)}%"></div>` : ''}</div>
    <div class="tlbands" style="height:${Math.max(1, rows.length) * 7 + 8}px">${bands}</div>
    <div class="tlticks">${ticks}</div>
    ${full ? `<div class="tlev gal">${L.map(c => { const r = readCount(c.id); return `<div class="${r >= c.total ? 'done' : ''}"><span>${esc(c.years)}</span><b>${esc(c.name)}</b><em>${r >= c.total ? 'Done' : r ? fmt(r) + ' / ' + fmt(c.total) : 'Ahead'}</em></div>`; }).join('')}</div>` : ''}
  </section>`;
}
function timeline(full, e = era) {
  if (e === 'sw' || e === 'swl') return galTimeline(full, e);
  if (e === 'ult' || e === 'abs') return ultTimeline(full, e);
  const u = uniOfEra(e), T = TLS[u] || TLS.marvel; TL0 = T.t0; TL1 = T.t1;
  const now = marvelNow(e), cur = curChapter(e), other = T.lanes.map(x => x[0]).find(k => k !== e), hasPre = eraCh(other).length > 0 && eraCh(e).length > 0;
  const onow = hasPre ? marvelNow(other) : null, olab = (T.lanes.find(x => x[0] === other) || [])[1];
  const mLab = v => FULLMON[Math.floor((v % 1) * 12 + .001)] + ' ' + Math.floor(v);
  const nowLabel = now ? mLab(now) : '';
  const lane = e => eraCh(e).filter(c => isPre(c) || c.num !== 0).map((c, i) => { // a Prologue is a history lesson, not a stretch of publishing
    const [a, b] = chYears(c); return `<i class="${c === cur ? 'cur' : readCount(c.id) >= c.total ? 'done' : ''}" style="left:${tlx(a)}%;width:${Math.max(1.2, tlx(b) - tlx(a))}%;top:${(i % 3) * 7}px;background:${c.colors[1]}" title="${esc(chLabel(c))}"></i>`; }).join('');
  const [[ea, la], [eb, lb]] = T.lanes;
  const bands = hasPre ? `<span class="tllab">${la}</span><div class="tllane">${lane(ea)}</div><span class="tllab">${lb}</span><div class="tllane m">${lane(eb)}</div>` : lane(e);
  const evs = full ? eventYears(u) : [];
  const drows = []; // events drop to a lower row when they would sit on top of a neighbour
  const dots = evs.map(e => { const x = tlx(e.y); let r = drows.findIndex(l => x - l >= 3.4); if (r < 0) r = drows.length; drows[r] = x; return `<i class="${e.read >= e.total ? 'done' : e.read ? 'part' : ''}" style="left:${x}%;top:${r * 12}px" title="${esc(e.name)}"></i>`; }).join('');
  const ticks = T.ticks.map(y => `<span style="left:${tlx(y)}%">${y}</span>`).join('');
  return `<section class="tl${full ? ' full' : ''}" ${full ? '' : 'data-act="tlopen" role="button" tabindex="0"'}>
    <div class="tlh"><h3>${T.title}</h3><span>${now ? 'You’re in <b>' + esc(nowLabel) + '</b>' : ''}${onow ? `<small class="tlo">${olab}: ${esc(mLab(onow))}</small>` : ''}</span></div>
    <div class="tltrack"><div class="tlfill" style="width:${now ? tlx(now) : 0}%"></div>${onow ? `<div class="tlnow alt" style="left:${tlx(onow)}%"></div>` : ''}${now ? `<div class="tlnow" style="left:${tlx(now)}%"></div>` : ''}</div>
    <div class="tlbands${hasPre ? ' two' : ''}">${bands}</div>
    ${full ? `<div class="tldots" style="height:${Math.max(1, drows.length) * 12 + 2}px">${dots}</div>` : ''}
    <div class="tlticks">${ticks}</div>
    ${full ? `<div class="tlev">${evs.map(e => `<div class="${e.read >= e.total ? 'done' : ''}"><span>${Math.floor(e.y)}</span><b>${esc(e.name)}</b><em>${e.read >= e.total ? 'Done' : e.read ? fmt(e.read) + ' / ' + fmt(e.total) : 'Ahead'}</em></div>`).join('')}</div>` : ''}
  </section>`;
}

/* ================= unrated finished arcs ================= */
function unratedArcs(L = uniCh()) {
  const out = [];
  for (const c of L) { if (!cat[c.id]) continue; const rd = P(c.id).reads, rt = P(c.id).ratings;
    for (const a of arcs(c.id).values()) if (a.iss.length && !rt[a.ai] && a.iss.every(r => rd[r[1]] !== undefined)) out.push({ ...a, ch: c, fin: a.iss.map(r => rd[r[1]]).sort().pop() || '' }); }
  return out.sort((x, y) => (x.fin < y.fin ? 1 : x.fin > y.fin ? -1 : 0));
}
/* ================= goal sheet ================= */
function goalSheet(u = uni()) {
  const cur = goalFor(u), nm = multiUni() ? uniName(u) + ' daily goal' : 'Daily goal';
  openSheet(`<h3>${esc(nm)}</h3><p>How many ${multiUni() ? esc(uniName(u)) + ' ' : ''}issues do you want to read each day? It syncs to your other devices.</p>
    <div class="field"><label for="goalin">Issues per day</label><input id="goalin" type="number" inputmode="numeric" min="1" max="300" value="${cur || (u === 'marvel' ? 40 : 10)}" data-u="${u}"></div>
    <div class="row" style="margin-bottom:10px">${[10, 20, 30, 40, 50, 60].map(v => `<button class="chip" data-act="goalpick" data-v="${v}">${v}</button>`).join('')}</div>
    <button class="btn red" style="width:100%;margin-bottom:8px" data-act="goalsave">Save goal</button>${cur ? '<button class="opt" data-act="goaloff">Turn this goal off</button>' : ''}<button class="opt" data-act="closesheet">Cancel</button>`);
}

/* ================= mark up to here ================= */
function markUpTo(sid, n, d) {
  if (!guard()) return; const b = beforeState(sid); snapshot(sid);
  const rd = P(sid).reads; let c = 0;
  for (const r of issues(sid)) { if (rd[r[1]] === undefined) { rd[r[1]] = d; c++; } if (r[1] === n) break; }
  queue(sid); render(); toast('Marked ' + plural(c, 'issue') + ' read', true); afterChange(sid, b);
}

/* ================= wrapped ================= */
let wrapMonth = '';
function monthStats(mk) { // one universe's month; the longest streak counts every universe, like the streak everywhere else
  const m = allDays(uni()), ma = allDays(), days = Object.entries(m).filter(([d]) => d.startsWith(mk));
  const tot = days.reduce((a, x) => a + x[1], 0), best = days.sort((a, b) => b[1] - a[1])[0];
  let longest = 0, run = 0; const [y, mo] = mk.split('-').map(Number); const dim = new Date(y, mo, 0).getDate();
  for (let d = 1; d <= dim; d++) { if (ma[mk + '-' + pad(d)]) { run++; longest = Math.max(longest, run); } else run = 0; }
  const prevK = iso(new Date(y, mo - 2, 1)).slice(0, 7); const prev = Object.entries(m).filter(([d]) => d.startsWith(prevK)).reduce((a, x) => a + x[1], 0);
  const ch = {}, wr = {}, chap = {}; let arcsFin = [], chFin = [];
  for (const c of uniCh()) {
    const rd = P(c.id).reads; if (!cat[c.id]) continue;
    for (const r of issues(c.id)) { const d = rd[r[1]]; if (d && d.startsWith(mk) && !isDup(c.id, r[1])) { chap[c.id] = (chap[c.id] || 0) + 1; if (r[5] !== '' && r[5] != null) ch[r[5]] = (ch[r[5]] || 0) + 1; (r[6] || []).forEach(w => wr[w] = (wr[w] || 0) + 1); } }
    for (const a of arcs(c.id).values()) { if (!a.iss.length || !a.iss.every(r => rd[r[1]])) continue; const last = a.iss.map(r => rd[r[1]]).sort().pop(); if (last.startsWith(mk)) arcsFin.push({ ...a, v: P(c.id).ratings[a.ai] || 0 }); }
    if (readCount(c.id) >= c.total) { const last = Object.values(rd).sort().pop(); if (last && last.startsWith(mk)) chFin.push(c); }
  }
  const top = o => { const e = Object.entries(o).sort((a, b) => b[1] - a[1])[0]; return e; };
  const tc = top(ch), tw = top(wr), mainCh = top(chap);
  const topArc = arcsFin.filter(a => a.v).sort((a, b) => b.v - a.v || b.iss.length - a.iss.length)[0];
  return { mk, tot, readingDays: days.length, best, longest, prev, arcsFin: arcsFin.length, chFin, topArc, topCharHue: tc ? charHue(+tc[0]) : '', topChar: tc ? [charName(+tc[0]), tc[1]] : null, topWriter: tw ? [meta.writers[+tw[0]], tw[1]] : null, mainCh: mainCh ? chById[+mainCh[0]] : curChapter() };
}
const monthName = mk => { const [y, m] = mk.split('-'); return FULLMON[+m - 1] + ' ' + y; };
function wrappedView() {
  if (!allLoaded) return skList('Gathering the month');
  const months = [...new Set(Object.keys(allDays(uni())).map(d => d.slice(0, 7)))].sort().reverse();
  if (!months.length) return `<div class="empty">Your first ${multiUni() ? uniName() + ' ' : ''}Wrapped card appears after you read something${multiUni() ? ' there' : ''}.</div>`;
  if (!months.includes(wrapMonth)) wrapMonth = months[0];
  const W = monthStats(wrapMonth);
  return `<div class="tabs2">${months.map(k => `<button class="chip${k === wrapMonth ? ' on' : ''}" data-act="wrapm" data-m="${k}">${monthName(k)}</button>`).join('')}</div>
  ${storyCards(W)}
  <button class="btn red" style="width:100%;margin-top:12px" data-act="wrapsave">Save as image</button>`;
}
async function saveWrapped() {
  const W = monthStats(wrapMonth), c = W.mainCh, w = 1080, h = 1350, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) { }
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c.colors[0]); g.addColorStop(1, c.colors[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  try {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="${w}" height="${w * 4 / 3}" preserveAspectRatio="xMidYMid slice">${ART[c.id] ? ART[c.id]() : ''}</svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    x.globalAlpha = .55; x.drawImage(img, 0, -40, w, w * 4 / 3); x.globalAlpha = 1;
  } catch (e) { }
  const sh = x.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(0,0,0,.15)'); sh.addColorStop(.45, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,.88)'); x.fillStyle = sh; x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  x.font = '600 34px "Geist", sans-serif'; x.globalAlpha = .85; x.fillText('LONGBOX WRAPPED' + (multiUni() ? ' · ' + uniName().toUpperCase() : ''), 80, 120); x.globalAlpha = 1;
  x.font = '700 104px "Geist", sans-serif'; x.fillText(monthName(wrapMonth), 80, 230);
  x.font = '700 300px "Geist", sans-serif'; x.fillText(fmt(W.tot), 72, 540);
  x.font = '500 40px "Geist", sans-serif'; x.globalAlpha = .9; x.fillText('issues read', 84, 600); x.globalAlpha = 1;
  const cells = [[W.readingDays, 'reading days'], [W.longest, 'longest streak'], [W.best ? W.best[1] : 0, 'best day'], [W.arcsFin, 'arcs finished']];
  cells.forEach(([v, l], i) => { const cx = 80 + (i % 2) * 470, cy = 720 + Math.floor(i / 2) * 150; x.font = '700 96px "Geist", sans-serif'; x.fillText(String(v), cx, cy); x.font = '500 32px "Geist", sans-serif'; x.globalAlpha = .85; x.fillText(l, cx, cy + 44); x.globalAlpha = 1; });
  let y = 1060; const line = (k, v) => { if (!v) return; x.font = '700 26px "Geist", sans-serif'; x.fillStyle = '#f5b51b'; x.fillText(k.toUpperCase(), 80, y); x.fillStyle = '#fff'; x.font = '600 40px "Geist", sans-serif'; x.fillText(v.length > 44 ? v.slice(0, 43) + '…' : v, 80, y + 48); y += 110; };
  line('Top arc', W.topArc ? W.topArc.name + '  ' + starTxt(W.topArc.v) : '');
  line('Most-read writer', W.topWriter ? W.topWriter[0] : '');
  if (y < 1250) line('Most-read character', W.topChar ? W.topChar[0] : '');
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) { toast('Couldn’t make the image.'); return; }
  const file = new File([blob], 'longbox-' + (multiUni() ? uni() + '-' : '') + wrapMonth + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Longbox Wrapped: ' + monthName(wrapMonth) }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Image saved');
}

/* ================= swipe on issue rows ================= */
let sw = null, swFired = false;
document.addEventListener('pointerdown', e => { const r = e.target.closest('.is'); if (!r || e.target.closest('.dt')) return; sw = { r, x: e.clientX, y: e.clientY, on: false, dx: 0 }; }, { passive: true });
document.addEventListener('pointermove', e => {
  if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) { sw.on = true; clearTimeout(lp); lp = null; sw.r.classList.add('swiping'); } else return; }
  sw.dx = Math.max(-140, Math.min(140, dx)); sw.r.style.transform = `translateX(${sw.dx}px)`;
  sw.r.dataset.swipe = sw.dx > 0 ? (sw.r.classList.contains('on') ? 'Unmark' : 'Read') : 'Set date';
  sw.r.classList.toggle('sw-r', sw.dx > 0); sw.r.classList.toggle('sw-l', sw.dx < 0); sw.r.classList.toggle('arm', Math.abs(sw.dx) > 90);
}, { passive: true });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => {
  if (!sw) return; const s = sw; sw = null; if (!s.on) return;
  swFired = true; setTimeout(() => { swFired = false; }, 350);
  s.r.classList.remove('swiping', 'arm'); s.r.style.transform = '';
  const sid = +s.r.dataset.s, n = +s.r.dataset.n;
  if (e.type === 'pointerup' && s.dx > 90) { if (navigator.vibrate) navigator.vibrate(10); toggle(sid, n); }
  else if (e.type === 'pointerup' && s.dx < -90) issueSheet(sid, n);
  setTimeout(() => s.r.classList.remove('sw-r', 'sw-l'), 220);
}));

/* ================= router ================= */
let view = 'home', focus = null, flashN = null;
const scrollMem = {};
function navTo(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
function route() {
  scrollMem[view + (focus ? '/' + focus : '')] = window.scrollY;
  let h = location.hash.slice(1) || 'home';
  if (h === 'continue' && !synced) { wantContinue = true; h = 'home'; }
  if (h === 'continue') { const c = planCur(); era = eraOf(c); loadCat(c.id).then(() => { const n = nextUp(c.id); history.replaceState(null, '', '#ch-' + c.id + (n ? '/' + n[1] : '')); route(); }); return; }
  focus = null; flashN = null;
  const mm = /^ch-(\d{3})(?:\/(\d+))?$/.exec(h);
  if (mm && !chapters.some(c => c.id === +mm[1])) { history.replaceState(null, '', '#home'); view = 'home'; }
  else if (mm) { view = +mm[1]; focus = flashN = mm[2] ? +mm[2] : null; }
  else if (!mm) view = ['home', 'chapters', 'stats', 'search', 'settings'].includes(h) ? h : 'home';
  if (typeof view === 'number') { if (!cat[view]) loadCat(view).then(() => render(true)); }
  if (view === 'stats' || view === 'search') loadAll().then(() => { if (view === 'stats' || view === 'search') { if (view === 'search') { const f = $('fbar'), r = $('results'); if (f) f.innerHTML = filterBar(); if (r) r.innerHTML = results(); } else render(); } });
  if (sheetOpen) { sheetOpen = false; sheetHost.innerHTML = ''; }
  // Moving between screens cross-fades where the browser supports it.
  if (document.startViewTransition && synced && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { document.startViewTransition(() => render(true)); return; } catch (e) { } }
  render(true);
}
/* The current chapter's art, blurred, behind every screen: the page takes on the chapter's color.
   Drawn only when the chapter changes, so check-offs never repaint it. Off in Settings, Chapter color. */
let ambKey = '';
const ambOn = () => { try { return localStorage.getItem('rt-amb') !== 'off'; } catch (e) { return true; } };
function ambient() {
  const host = $('ambHost'); if (!host) return;
  const c = !synced || !ambOn() ? null : typeof view === 'number' ? chById[view] : curChapter();
  const k = c ? c.id + (covers[c.id] && covers[c.id].img ? 'p' : '') : '';
  if (k === ambKey) return; ambKey = k;
  host.innerHTML = c ? `<div class="ambart cover" style="${coverStyle(c)}">${coverArt(c)}</div>` : '';
}
function render(fresh) {
  if (!loaded) return;
  applyEraVis();
  navHost.innerHTML = navBar();
  if (!synced) { app.innerHTML = skHome(); return; }
  const y = window.scrollY, foc = document.activeElement && document.activeElement.id;
  const em = $('em')?.value, pw = $('pw')?.value, rx = $('rail')?.scrollLeft, lx = $('lbs')?.scrollLeft;
  app.innerHTML = view === 'home' ? home() : view === 'chapters' ? chaptersView() : view === 'stats' ? statsView() : view === 'search' ? searchView() : view === 'settings' ? settingsView() : chapterView(view, focus);
  if (em !== undefined && $('em')) { $('em').value = em; $('pw').value = pw || ''; }
  if (rx !== undefined && $('rail')) $('rail').scrollLeft = rx;
  if ($('lbs')) { if (lx !== undefined && !fresh) { $('lbs').scrollLeft = lx; lbFan(); } else lbCenter(); }
  if (foc && $(foc) && foc !== 'q') $(foc).focus();
  ambient(); popKey = ''; const hadFlash = flashN;
  if (typeof view === 'number' && cat[view]) flashN = null;
  if (fresh) {
    if (typeof view === 'number' && hadFlash && cat[view]) { const el = $('i' + hadFlash); if (el) { el.scrollIntoView({ block: 'center' }); } else window.scrollTo(0, 0); }
    else window.scrollTo(0, scrollMem[view] || 0);
    if (view === 'home' && $('rail')) { const rl = $('rail'), c = rl.querySelector('.cur'); if (c) rl.scrollLeft += c.getBoundingClientRect().left - rl.getBoundingClientRect().left - 16; }
    if (view === 'search' && $('q') && !q) $('q').focus();
  } else window.scrollTo(0, y);
  sticky(); nextBar();
}
function navBar() {
  const on = k => (view === k || (k === 'chapters' && typeof view === 'number')) ? ' on' : '';
  const b = (k, l, ic) => `<button class="${on(k).trim()}" data-act="nav" data-h="${k}" aria-label="${l}"${on(k) ? ' aria-current="page"' : ''}>${ic}<span>${l}</span></button>`;
  return `<div class="glass">${b('home', 'Home', I.home)}${b('chapters', 'Chapters', I.books)}${b('stats', 'Stats', I.stats)}${b('search', 'Search', I.search)}</div>`;
}
function sticky() {
  if (typeof view !== 'number') { stickyHost.innerHTML = ''; return; }
  const c = chById[view], hd = app.querySelector('.chead'); if (!c || !hd) return;
  const show = window.scrollY > hd.offsetHeight - 20;
  if (!stickyHost.firstChild) stickyHost.innerHTML = `<div class="sticky glass"><button class="ibtn" data-act="nav" data-h="chapters" aria-label="Back to chapters">${I.back}</button><b></b><span></span></div>`;
  const s = stickyHost.firstChild; s.classList.toggle('show', show);
  s.querySelector('b').textContent = chList(c);
  s.querySelector('span').textContent = fmt(readCount(view)) + ' of ' + fmt(c.total);
}
window.addEventListener('scroll', () => { if (typeof view === 'number') sticky(); }, { passive: true });

/* ================= events ================= */
let lp = null, lpFired = false, lpX = 0, lpY = 0;
document.addEventListener('pointerdown', e => {
  const r = e.target.closest('.is'); if (!r) return;
  lpFired = false; lpX = e.clientX; lpY = e.clientY;
  lp = setTimeout(() => { lpFired = true; if (navigator.vibrate) navigator.vibrate(15); issueSheet(+r.dataset.s, +r.dataset.n); }, 480);
});
document.addEventListener('pointermove', e => { if (lp && (Math.abs(e.clientX - lpX) > 8 || Math.abs(e.clientY - lpY) > 8)) { clearTimeout(lp); lp = null; } }, { passive: true });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { clearTimeout(lp); lp = null; }));
document.addEventListener('contextmenu', e => { if (e.target.closest('.is')) e.preventDefault(); });

document.addEventListener('click', e => {
  if (lpFired || swFired) { lpFired = false; e.preventDefault(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, s = +b.dataset.s, n = +b.dataset.n;
  if (a === 'scrim') { if (e.target === b) closeSheet(); return; }
  switch (a) {
    case 'read': toggle(s, n); break;
    case 'isheet': e.stopPropagation(); issueSheet(s, n); break;
    case 'nav': navTo(b.dataset.h); break;
    case 'back': history.length > 1 ? history.back() : navTo('home'); break;
    case 'undo': undo(); break;
    case 'rate': rate(s, +b.dataset.a, +b.dataset.k); break;
    case 'fold': { open[b.dataset.k] = b.getAttribute('aria-expanded') !== 'true'; const [fs, fg] = b.dataset.k.split('-').map(Number); if (!patchChapter(fs, g => g.gi === fg)) render(); break; }
    case 'foldall': { const rd = P(s).reads; for (const g of groups(s)) if (g.iss.length && g.iss.every(x => rd[x[1]] !== undefined)) open[s + '-' + g.gi] = false; render(); toast('Finished arcs collapsed'); break; }
    case 'filter': filter = b.dataset.f; render(); break;
    case 'jump': { let el = app.querySelector('.is.nx');
      if (!el && typeof view === 'number' && cat[view]) { const nx = nextUp(view), g = nx && arcOfIssue(view, nx[1]); if (g) { if (filter !== 'all') filter = 'all'; open[view + '-' + g.gi] = true; render(); el = app.querySelector('.is.nx'); } }
      if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); break; }
    case 'stattab': statTab = b.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'psort': peopleSort = b.dataset.v; render(); break;
    case 'era': eraTouched = true; era = ERAS.some(([k]) => k === b.dataset.v) ? b.dataset.v : 'modern'; try { localStorage.setItem('rt-era', era); } catch (e) { } buzz(8); render(); break;
    case 'uni': { const u = UNIS.some(([k]) => k === b.dataset.v) ? b.dataset.v : 'marvel'; if (u === uni()) break; eraTouched = true; era = eraOf(planCur(u)); try { localStorage.setItem('rt-era', era); } catch (e) { } buzz(8); const c = curChapter(); if (cat[c.id] === undefined) loadCat(c.id).then(() => render()); render(); window.scrollTo(0, 0); break; }
    case 'pfilter': sf = { w: '', c: '', e: '', r: '', s: '' }; sf[b.dataset.kind] = b.dataset.k; q = ''; navTo('search'); break;
    case 'fclear': sf = { w: '', c: '', e: '', r: '', s: '' }; refreshSearch(); if (sheetOpen) filterSheet(); break;
    case 'fopen': filterSheet(); break;
    case 'fdrop': sf[b.dataset.k] = ''; refreshSearch(); break;
    case 'tipok': try { localStorage.setItem('rt-tip-rows', '1'); } catch (e) { } render(); break;
    case 'arcsheet': arcSheet(s, +b.dataset.a); break;
    case 'day': daySheet(b.dataset.d, b.dataset.u || ''); break;
    case 'coversheet': coverSheet(s); break;
    case 'skipsheet': { const c = chById[s], on = isSkipped(c); openSheet(`<h3>${on ? 'Bring back' : 'Skip'} ${esc(c.name)}?</h3><p>${on ? 'It goes back into Up next, your pace forecast and progress totals.' : 'Skipping sets the chapter aside without checking anything off. It drops out of Up next, your pace forecast and progress totals. Issues you already read here stay in your history, and your ratings stay put. You can bring it back anytime.'}</p>
      <button class="opt" data-act="skiptoggle" data-s="${s}">${I.skipi}${on ? 'Bring it back' : 'Skip this chapter'}</button><button class="opt" data-act="closesheet">Cancel</button>`); break; }
    case 'skiptoggle': { const L = new Set(appSettings.skipped || []); L.has(s) ? L.delete(s) : L.add(s); appSettings.skipped = [...L].sort(); saveSettings(); if (sheetOpen) closeSheet(); render(); toast(L.has(s) ? 'Chapter skipped' : 'Chapter is back'); break; }
    case 'coverpos': saveCover(s, { pos: b.dataset.p }).then(() => coverSheet(s)); break;
    case 'coverdel': saveCover(s, null).then(() => { closeSheet(); toast('Back to the original cover'); }); break;
    case 'daynav': { const h = b.dataset.h; closeSheet(); setTimeout(() => navTo(h), 80); break; }
    case 'arcread': closeSheet(); arcAll(s, +b.dataset.a, true); break;
    case 'arcunread': closeSheet(); arcAll(s, +b.dataset.a, false); break;
    case 'clearrate': closeSheet(); clearRating(s, +b.dataset.a); break;
    case 'savedate': { const v = $('rdate')?.value; if (!v || v > today()) { toast('Pick a date up to today.'); break; } closeSheet(); setDate(s, n, v); break; }
    case 'unmark': closeSheet(); unmark(s, n); break;
    case 'closesheet': closeSheet(); break;
    case 'goalset': { const gu = b.dataset.u || uni(); if (sheetOpen) { closeSheet(); setTimeout(() => goalSheet(gu), 60); } else goalSheet(gu); break; }
    case 'goalpick': { const i = $('goalin'); if (i) i.value = b.dataset.v; break; }
    case 'goalsave': case 'goaloff': { const i = $('goalin'), gu = (i && i.dataset.u) || uni(), v = b.dataset.act === 'goaloff' ? 0 : Math.round(+(i?.value || 0)); if (v && !(v >= 1 && v <= 300)) { toast('Pick a number from 1 to 300.'); break; }
      const g = { ...(appSettings.goals || {}) }; if (!('marvel' in g)) g.marvel = +appSettings.goal || 0; g[gu] = v; appSettings.goals = g; if (gu === 'marvel' && v) appSettings.goal = v; // the old single goal stays in step with Marvel for older installs
      saveSettings(); closeSheet(); render(); toast((multiUni() ? uniName(gu) + ' goal ' : 'Daily goal ') + (v ? 'set to ' + v : 'turned off')); break; }
    case 'markupto': { const v = today(); closeSheet(); markUpTo(s, n, v); break; }
    case 'unratednav': statTab = 'ratings'; navTo('stats'); setTimeout(() => $('unrated')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 400); break;
    case 'tlopen': statTab = 'universe'; navTo('stats'); break;
    case 'wrapm': wrapMonth = b.dataset.m; render(); break;
    case 'wrapsave': saveWrapped(); break;
    case 'celebgo': { const h = b.dataset.h; closeSheet(); setTimeout(() => navTo(h), 80); break; }
    case 'note': if (!guard()) break; if (sheetOpen) { sheetOpen = false; sheetHost.innerHTML = ''; history.back(); setTimeout(() => noteSheet(s, +b.dataset.a), 60); } else noteSheet(s, +b.dataset.a); break;
    case 'savenote': { const v = $('notetext')?.value; closeSheet(); saveNote(s, +b.dataset.a, v); break; }
    case 'delnote': closeSheet(); saveNote(s, +b.dataset.a, ''); break;
    case 'theme': localStorage.setItem('theme', b.dataset.t); applyTheme(); render(); break;
    case 'prehide': if (!guard()) break; appSettings.hidePre = !preHidden(); saveSettings(); applyEraVis(); buzz(8); render(); toast(preHidden() ? 'Pre-Modern hidden. Everything in it is saved.' : 'Pre-Modern is back'); break;
    case 'haptics': try { localStorage.setItem('haptics', hapticsOn() ? 'off' : 'on'); } catch (e) {} if (hapticsOn()) buzz(12); render(); break;
    case 'export': exportBackup(); break;
    case 'doimport': closeSheet(); doImport(); break;
    case 'signout': if (fb) fb.signOut(fb.auth); break;
    case 'signup': authSubmit(true); break;
    case 'update': if (swWaiting) swWaiting.postMessage('skipWaiting'); break;
    case 'checkupdate': checkUpdate(); break;
    case 'ambtog': try { localStorage.setItem('rt-amb', ambOn() ? 'off' : 'on'); } catch (e) { } ambKey = '-'; render(); break;
  }
});
document.addEventListener('submit', e => { if (e.target.id === 'auth') { e.preventDefault(); authSubmit(false); } });
let qt;
document.addEventListener('input', e => {
  if (e.target.id === 'q') { q = e.target.value; clearTimeout(qt); qt = setTimeout(() => { const r = $('results'); if (r) r.innerHTML = results(); }, 120); }
});
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.filt !== undefined) { sf[e.target.dataset.filt] = e.target.value; refreshSearch(); if (sheetOpen) filterSheet(); return; } if (e.target.id === 'imp' && e.target.files[0]) readImport(e.target.files[0]); if (e.target.dataset && e.target.dataset.cover && e.target.files[0]) pickCover(+e.target.dataset.cover, e.target.files[0]); });
window.addEventListener('hashchange', route);
window.addEventListener('online', () => render());
window.addEventListener('offline', () => render());

/* ================= theme ================= */
const mq = matchMedia('(prefers-color-scheme: light)');
function applyTheme() {
  const t = localStorage.getItem('theme') || 'system', light = t === 'light' || (t === 'system' && mq.matches), black = t === 'black';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  if (black) document.documentElement.dataset.black = '1'; else delete document.documentElement.dataset.black;
  document.querySelector('meta[name=theme-color]').setAttribute('content', light ? '#f3f3f6' : black ? '#000000' : '#07070a');
}
mq.addEventListener?.('change', applyTheme);
applyTheme();

/* ================= backup ================= */
function exportBackup() {
  const blob = new Blob([JSON.stringify({ app: 'marvel-read-through', version: APP_VERSION, exported: new Date().toISOString(), progress: prog }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'longbox-backup-' + today() + '.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Backup downloaded');
}
async function readImport(file) {
  try {
    const j = JSON.parse(await file.text()), p = j.progress; if (!p || typeof p !== 'object') throw 0;
    const clean = {}; let n = 0;
    for (const k in p) { const sid = +k; if (!chById[sid]) continue; const reads = {}, ratings = {}, notes = {};
      for (const [i, d] of Object.entries(p[k].reads || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) { reads[i] = d; n++; }
      for (const [i, v] of Object.entries(p[k].ratings || {})) if (typeof v === 'number' && v > 0 && v <= 5) ratings[i] = v;
      for (const [i, v] of Object.entries(p[k].notes || {})) if (typeof v === 'string' && v.trim()) notes[i] = v.slice(0, 500);
      clean[sid] = { reads, ratings, notes }; }
    importPending = clean;
    openSheet(`<h3>Restore this backup?</h3><p>It has ${plural(n, 'read issue')}${j.exported ? ' and was saved ' + esc(longDate(j.exported.slice(0, 10))) : ''}. It replaces what’s in the app now, on every device.</p>
      <button class="btn red" style="width:100%;margin-bottom:8px" data-act="doimport">Replace my progress</button><button class="opt" data-act="closesheet">Cancel</button>`);
  } catch (e) { toast('That file isn’t a Longbox backup.'); }
  const f = $('imp'); if (f) f.value = '';
}
function doImport() {
  if (!importPending || !guard()) return;
  for (const c of allCh) { prog[c.id] = importPending[c.id] || { reads: {}, ratings: {}, notes: {} }; queue(c.id); }
  importPending = null; render(); toast('Backup restored');
}

/* ================= auth ================= */
async function authSubmit(create) {
  if (!fb) return;
  const em = $('em')?.value.trim(), pw = $('pw')?.value;
  if (!em || !pw) { authErr = 'Enter an email and password.'; render(); return; }
  authErr = '';
  try { await (create ? fb.createUserWithEmailAndPassword : fb.signInWithEmailAndPassword)(fb.auth, em, pw); navTo('home'); }
  catch (e) {
    const c = e && e.code || '';
    authErr = c.includes('email-already-in-use') ? 'That email already has an account. Tap Sign in instead.'
      : c.includes('weak-password') ? 'Use at least 6 characters.'
      : c.includes('invalid') || c.includes('wrong-password') || c.includes('user-not-found') ? 'That email and password don’t match.'
      : c.includes('network') ? 'No connection. Try again when you’re online.' : 'Sign-in failed (' + c + ').';
    render();
  }
}

/* ================= data sources ================= */
async function startFirebase() {
  const [A, Au, F] = await Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')]);
  const fbApp = A.initializeApp(firebaseConfig);
  let db;
  try { db = F.initializeFirestore(fbApp, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch (e) { db = F.getFirestore(fbApp); }
  const auth = Au.getAuth(fbApp);
  try { await Au.setPersistence(auth, Au.indexedDBLocalPersistence); } catch (e) { }
  fb = { db, auth, doc: F.doc, setDoc: F.setDoc, deleteDoc: F.deleteDoc, deleteField: F.deleteField, collection: F.collection, onSnapshot: F.onSnapshot, signOut: Au.signOut, signInWithEmailAndPassword: Au.signInWithEmailAndPassword, createUserWithEmailAndPassword: Au.createUserWithEmailAndPassword };
  const timer = setTimeout(() => { if (!synced) { synced = true; note = 'Still waiting on your saved progress. What you see may be out of date.'; render(); } }, 10000);
  F.onSnapshot(F.collection(db, 'progress'), { includeMetadataChanges: true }, async snap => {
    const first = !synced; let ch = first, covCh = false; synced = true;
    if (!snap.metadata.fromCache) { clearTimeout(timer); if (note || !lastServer) ch = true; note = ''; lastServer = new Date(); }
    // Only the documents that really changed. Echoes of this device's own saves change nothing and don't redraw the screen.
    for (const c of snap.docChanges()) {
      const id = c.doc.id, gone = c.type === 'removed', v = gone ? {} : c.doc.data() || {};
      if (id.startsWith('cover-')) { // covers still in the old, public spot
        const k = +id.slice(6); if (gone) { delete legacyCovers[k]; continue; } legacyCovers[k] = v;
        if (!privOK ? applyCover(k, v) : (v.img && !covers[k] && !privCoverIds.has(k) && applyCover(k, v))) covCh = true; continue;
      }
      if (id === 'settings') { if (!gone && !settingsDirty) { const nv = { ...appSettings, ...v }; if (JSON.stringify(nv) !== JSON.stringify(appSettings)) { appSettings = nv; ch = true; applyEraVis(); try { localStorage.setItem('rt-settings', JSON.stringify(appSettings)); } catch (e) { } } } continue; }
      const sid = +id.slice(1); if (gone || !chById[sid]) continue;
      if (dirty[sid]) { (held[sid] = held[sid] || {}).pub = v; continue; }
      if (adoptPub(sid, v)) ch = true;
    }
    if (covCh) { saveCoverCache(); ch = true; }
    if (reconcileTwins()) ch = true;
    if ((first || (!snap.metadata.fromCache && !followedServer)) && !eraTouched) { const e0 = era; followReading(); if (era !== e0) ch = true; }
    if (!snap.metadata.fromCache) followedServer = true;
    if (first && wantContinue) { wantContinue = false; route(); return; }
    migratePrivate();
    const cur = curChapter(); if (cat[cur.id] === undefined) loadCat(cur.id).then(() => render());
    if ((ch || view === 'settings') && !sheetOpen && document.activeElement?.id !== 'q') render();
  }, () => { synced = true; clearTimeout(timer); note = 'Your progress stopped syncing. Close and reopen the app to reconnect.'; render(); });
  Au.onAuthStateChanged(fb.auth, u => { user = u; canWrite = !!u; if (u) startPrivate(); else stopPrivate(); render(); });
}
/* ================= service worker updates ================= */
let reg = null;
const bootAt = Date.now();
// Apply an update on its own when it's safe: right as the app opens, or when you come back to it with nothing open.
function autoApply() { if (swWaiting && !sheetOpen && (Date.now() - bootAt < 8000 || document.visibilityState === 'visible')) swWaiting.postMessage('skipWaiting'); }
function watchSW(r) {
  reg = r;
  if (r.waiting && navigator.serviceWorker.controller) { swWaiting = r.waiting; render(); autoApply(); }
  r.addEventListener('updatefound', () => {
    const w = r.installing; if (!w) return;
    w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { swWaiting = w; render(); if (Date.now() - bootAt < 8000) autoApply(); } });
  });
}
async function checkUpdate() {
  if (!reg) { toast('Updates aren’t available in this browser.'); return; }
  toast('Checking…'); try { await reg.update(); } catch (e) { }
  setTimeout(() => { if (!swWaiting) toast('You’re on the latest version.'); }, 2500);
}
if ('serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(watchSW).catch(() => { }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (swWaiting) autoApply(); else if (reg) reg.update().catch(() => { }); } });
}

/* ================= boot ================= */
(async () => {
  try {
    const [c, m] = await Promise.all([fetch('data/chapters.json').then(r => r.json()), fetch('data/meta.json').then(r => r.json()).catch(() => null)]);
    allCh = c; meta = m || { characters: [], writers: [], events: [] };
    try { const tj = await fetch('data/twins.json'); if (tj.ok) setTwins(await tj.json()); } catch (e) { }
    fetch('data/core.json').then(r => r.ok ? r.json() : {}).then(j => { core = j || {}; render(); }).catch(() => { });
    fetch('data/recaps.json').then(r => r.ok ? r.json() : {}).then(j => { recaps = j || {}; render(); }).catch(() => { });
  } catch (e) { app.innerHTML = '<p class="status">Couldn’t load the chapter list. Check your connection.</p>'; return; }
  allCh.forEach(c => chById[c.id] = c); applyEraVis();
  for (const sid of HIDE_TWINS) if (chById[sid]) { const k = (TWS[sid] || []).length; chById[sid].total -= k; twinPairs -= k; } // those issues now live in one chapter only
  for (const e of meta.events) for (const sid in e.issues) for (const n of e.issues[sid]) { const k = sid + ':' + n; if (!evIdx[k]) evIdx[k] = e.name; }
  loaded = true;
  route();
  const cur = curChapter(); loadCat(cur.id).then(() => render());
  { try { await startFirebase(); } catch (e) { synced = true; note = 'Couldn’t reach the sync service. Showing what’s saved on this device.'; render(); } }
  setTimeout(() => loadAll().then(() => { if (view === 'home' && !sheetOpen) render(); }), 1500);
})();
