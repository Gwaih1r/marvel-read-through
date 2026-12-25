/* Browser tests for app.js. Needs Node and Playwright with Chromium.
   Usage: node tools/test_app.js [folder of the app, default this repo]
   Firebase is replaced by a stand-in, so nothing here touches real progress. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.html': 'text/html' };
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f)));
const nums = sid => read(`c${sid}.json`).filter(r => r[0] === 'i').map(r => r[1]);
const d0 = new Date(), today = [d0.getFullYear(), d0.getMonth() + 1, d0.getDate()].map(x => String(x).padStart(2, '0')).join('-');

const FIRESTORE = `window.WRITES = [];
export const persistentLocalCache = () => ({}), persistentMultipleTabManager = () => ({}), initializeFirestore = () => ({}), getFirestore = () => ({});
export const doc = (d, c, i) => ({ c, i }), collection = (d, c) => ({ c }), deleteField = () => '__DELETE__';
export const setDoc = async (r, v, o) => { WRITES.push({ col: r.c, id: r.i, v: JSON.parse(JSON.stringify(v)), merge: !!(o && o.merge) }); }, deleteDoc = async () => { };
export const onSnapshot = (c, o, f) => {
  const emit = docs => f({ metadata: { fromCache: false }, docChanges: () => Object.entries(docs).map(([id, v]) => ({ type: 'modified', doc: { id, data: () => v } })) });
  if (c.c === 'progress') window.serverSends = emit;
  setTimeout(() => emit(c.c === 'progress' ? window.DOCS : {}), 30); return () => { };
};`;
const AUTH = `export const getAuth = () => ({}), setPersistence = async () => { }, indexedDBLocalPersistence = {}, signOut = async () => { }, signInWithEmailAndPassword = async () => { }, createUserWithEmailAndPassword = async () => { };
export const onAuthStateChanged = (a, f) => setTimeout(() => f({ email: 'reader@example.com' }), 10);`;

let browser, base;
async function open(hash, docs = {}, { ls = {}, fail } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 850 }, serviceWorkers: 'block', hasTouch: true }), p = await ctx.newPage();
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.fail = fail;
  await p.route('**/data/c*.json', r => p.fail && r.request().url().endsWith(p.fail) ? r.fulfill({ status: 503 }) : r.continue());
  await p.route('**/firebasejs/**', r => { const u = r.request().url();
    r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: u.includes('firestore') ? FIRESTORE : u.includes('auth') ? AUTH : 'export const initializeApp = () => ({});' }); });
  await p.addInitScript(([d, l]) => { window.DOCS = d; window.BUZZ = []; Object.defineProperty(navigator, 'vibrate', { value: x => { BUZZ.push(x); return true; } }); for (const k in l) localStorage.setItem(k, l[k]); }, [docs, ls]);
  await p.goto(base + '#' + hash); await p.waitForTimeout(3500); // the app loads every chapter 1.5 seconds in
  return p;
}
const eq = (got, want, what) => { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`); };
const within = (pr, ms, what) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error(what)), ms))]);
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const text = (p, sel) => p.evaluate(s => document.querySelector(s)?.innerText || '', sel);
const has = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const go = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(900); };
const point = (p, sel, steps) => p.evaluate(([s, st]) => { const el = document.querySelector(s); for (const [t, x] of st) el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: 50 })); }, [sel, steps]);

const A = nums(101), PRE = nums(201), almost = { c101: { reads: Object.fromEntries(A.slice(0, -1).map(n => [n, '2026-12-01'])) } };
const [TS, TN, OS, ON] = (() => { const t = read('twins.json'); for (const s in t) if (![212, 213, 214].includes(+s)) for (const n in t[s]) return [s, n, ...t[s][n]]; })();

const TESTS = {
  'every screen draws without errors': async () => {
    const p = await open('home', { c101: { reads: { [A[0]]: today } } });
    for (const h of ['chapters', 'ch-101', 'search', 'settings', 'stats']) await go(p, h);
    for (const t of ['wrapped', 'pace', 'people', 'universe', 'milestones', 'overview']) { await click(p, `[data-t=${t}]`); await p.waitForTimeout(100); }
    eq(p.errors, [], 'page errors'); return p;
  },
  '1 a day with hidden Pre-Modern reads opens': async () => {
    const p = await open('stats', { c101: { reads: { [A[0]]: today } }, c201: { reads: { [PRE[0]]: today } }, settings: { hidePre: true } });
    p.evaluate(() => { setTimeout(() => document.querySelector('.heat .td').click(), 20); }).catch(() => { }); await new Promise(r => setTimeout(r, 600));
    const t = await within(text(p, '.sheet'), 4000, 'the app froze'); eq(/1 issue read/.test(t) && !/Pre-Modern/.test(t), true, 'day sheet leaves the hidden era out'); return p;
  },
  '1 a day in a chapter that will not load opens': async () => {
    const p = await open('stats', { c101: { reads: { [A[0]]: today } } }, { fail: '/data/c101.json' });
    p.evaluate(() => { setTimeout(() => document.querySelector('.heat .td').click(), 20); }).catch(() => { }); await new Promise(r => setTimeout(r, 600));
    eq(/Issue #/.test(await within(text(p, '.sheet'), 4000, 'the app froze')), true, 'day sheet'); return p;
  },
  '2 a failed chapter loads on the next visit': async () => {
    const p = await open('search', {}, { fail: '/data/c102.json' });
    eq(/couldn’t load/.test(await text(p, '#results')), true, 'search says why it is waiting');
    await go(p, 'ch-102'); eq(await has(p, '.is'), false, 'chapter still down'); p.fail = '';
    await go(p, 'home'); await go(p, 'ch-102'); eq(await has(p, '.is'), true, 'chapter back');
    await go(p, 'search'); eq(/Search all/.test(await text(p, '#results')), true, 'search back'); return p;
  },
  '3 leaving right after a tap still saves': async () => {
    const p = await open('ch-101');
    eq(await p.evaluate(() => { document.querySelector('.is').click(); window.dispatchEvent(new Event('pagehide')); return WRITES.filter(w => w.id === 'c101').length; }), 1, 'saves sent'); return p;
  },
  '4 an unmark from another device sticks on both listings': async () => {
    const p = await open('home', { ['c' + TS]: { reads: { [TN]: '2026-12-01' } }, ['c' + OS]: { reads: { [ON]: '2026-12-01' } }, settings: { hidePre: false } });
    for (const s of [TS, OS]) { await p.evaluate(id => serverSends({ [id]: { reads: {} } }), 'c' + s); await p.waitForTimeout(800); }
    eq(await p.evaluate(() => WRITES), [], 'marks written back'); return p;
  },
  '4 a mark made on one listing still reaches the other': async () => {
    const p = await open('home', { settings: { hidePre: false } });
    await p.evaluate(([id, n]) => serverSends({ [id]: { reads: { [n]: '2026-12-01' } } }), ['c' + TS, TN]); await p.waitForTimeout(800);
    eq(await p.evaluate(() => WRITES.map(w => [w.id, w.v])), [['c' + OS, { reads: { [ON]: '2026-12-01' } }]], 'twin write'); return p;
  },
  '5 settings saves merge only what changed': async () => {
    const p = await open('settings', { settings: { goal: 40, hidePre: true, goals: { marvel: 40, dc: 15 } } });
    await click(p, '[data-act=prehide]'); await click(p, '[data-act=goalset][data-u=dc]');
    await p.evaluate(() => { document.querySelector('#goalin').value = 20; document.querySelector('[data-act=goalsave]').click(); }); await p.waitForTimeout(200);
    eq(await p.evaluate(() => WRITES.map(w => [w.v, w.merge])), [[{ hidePre: false }, true], [{ goals: { dc: 20 } }, true]], 'writes');
    const t = await text(p, '#app'); eq(/40 issues a day/.test(t) && /20 issues a day/.test(t), true, 'both goals on screen'); return p;
  },
  '6 closing the chapter card stays on the chapter': async () => {
    const p = await open('home', almost); await go(p, 'ch-101');
    await p.evaluate(() => [...document.querySelectorAll('[data-act=arcsheet]')].pop().click()); await p.waitForTimeout(200);
    await click(p, '[data-act=arcread]'); await p.waitForTimeout(500); eq(await has(p, '.celeb'), true, 'card shown');
    await click(p, '.celeb [data-act=closesheet]'); await p.waitForTimeout(500);
    eq([await has(p, '.celeb'), await p.evaluate(() => location.hash)], [false, '#ch-101'], 'after Close');
    await p.goBack(); await p.waitForTimeout(500); eq(await p.evaluate(() => location.hash), '#home', 'Back goes one screen back'); return p;
  },
  '6 the Back button closes the chapter card': async () => {
    const p = await open('home', almost); await go(p, 'ch-101');
    await p.evaluate(() => [...document.querySelectorAll('[data-act=arcsheet]')].pop().click()); await p.waitForTimeout(200);
    await click(p, '[data-act=arcread]'); await p.waitForTimeout(500); await p.evaluate(() => history.back()); await p.waitForTimeout(500);
    eq([await has(p, '.celeb'), await p.evaluate(() => location.hash)], [false, '#ch-101'], 'after Back'); return p;
  },
  '7 Haptics off means no buzz': async () => {
    const p = await open('ch-101', {}, { ls: { haptics: 'off' } });
    await point(p, '.is', [['pointerdown', 50], ['pointermove', 90], ['pointermove', 170], ['pointerup', 170]]); await p.waitForTimeout(400);
    eq(await p.evaluate(() => document.querySelector('.is').classList.contains('on')), true, 'swipe marks it read');
    await point(p, '.is', [['pointerdown', 50]]); await p.waitForTimeout(600); eq(await has(p, '.sheet'), true, 'long press opens the sheet');
    eq(await p.evaluate(() => BUZZ), [], 'buzzes'); return p;
  },
  '8 the first tap after a long press works': async () => {
    const p = await open('ch-101');
    await point(p, '.is', [['pointerdown', 50]]); await p.waitForTimeout(600); await point(p, '.is', [['pointerup', 50]]);
    await p.tap('.sheet [data-act=closesheet]'); await p.waitForTimeout(300); eq(await has(p, '.sheet'), false, 'sheet still open'); return p;
  }
};

(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${srv.address().port}/`;
  browser = await chromium.launch(); let bad = 0; const queue = Object.entries(TESTS);
  await Promise.all([1, 2, 3].map(async () => { // three at a time
    while (queue.length) { const [name, fn] = queue.shift(); try { const p = await within(fn(), 30000, 'timed out'); console.log('ok    ' + name); await p.context().close(); } catch (e) { bad++; console.log('FAIL  ' + name + '\n      ' + e.message.split('\n')[0]); } }
  }));
  console.log(bad ? bad + ' failed' : 'All ' + Object.keys(TESTS).length + ' passed'); process.exit(bad ? 1 : 0);
})();
