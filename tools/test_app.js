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
async function serve() { // `version` stands in for sw.js's VERSION, and paths matching `down` fail
  const site = { version: '', down: null };
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, b) => {
    if (site.down && site.down.test(u)) { r.writeHead(503); return r.end(); }
    if (!e && u === '/sw.js' && site.version) b = String(b).replace(/VERSION = '[^']*'/, `VERSION = '${site.version}'`);
    r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); site.url = `http://127.0.0.1:${srv.address().port}/`; site.close = () => { srv.close(); srv.closeAllConnections(); }; return site;
}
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

const active = (p, k) => p.evaluate(x => document.activeElement.dataset[x] || '', k), inSheet = p => p.evaluate(() => !!document.activeElement.closest('[role=dialog]'));
const A = nums(101), PRE = nums(201), almost = { c101: { reads: Object.fromEntries(A.slice(0, -1).map(n => [n, '2026-12-01'])) } };
const [TS, TN, OS, ON] = (() => { const t = read('twins.json'); for (const s in t) if (![212, 213, 214].includes(+s)) for (const n in t[s]) return [s, n, ...t[s][n]]; })();

const TESTS = {
  'every screen draws without errors': async () => {
    const p = await open('home', { c101: { reads: { [A[0]]: today } } });
    for (const h of ['chapters', 'ch-101', 'search', 'settings', 'stats']) await go(p, h);
    for (const t of ['wrapped', 'history', 'people', 'universe', 'milestones', 'overview']) { await click(p, `[data-t=${t}]`); await p.waitForTimeout(100); }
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
    await click(p, '[data-act=prehide]'); await p.waitForTimeout(200);
    eq(await p.evaluate(() => WRITES.map(w => [w.v, w.merge])), [[{ hidePre: false }, true]], 'writes'); return p;
  },
  'no goals, pace or finish dates anywhere, even with old goals saved': async () => {
    const p = await open('home', { c101: { reads: { [A[0]]: today } }, settings: { goal: 1, goals: { marvel: 1 } } }), seen = [];
    const look = async n => { const x = await text(p, '#app'); if (/\bgoals?\b|\bpace\b|a day\b(?! of| on| is)|wraps up|done around|vs\. last/i.test(x)) seen.push(n + ': ' + x.match(/.{0,40}(\bgoals?\b|\bpace\b|a day\b(?! of| on| is)|wraps up|done around|vs\. last).{0,20}/i)[0]); };
    await look('home'); for (const h of ['chapters', 'ch-101', 'settings', 'stats']) { await go(p, h); await look(h); }
    for (const t of ['wrapped', 'history', 'milestones', 'overview']) { await click(p, `[data-t=${t}]`); await p.waitForTimeout(100); await look(t); }
    eq(seen, [], 'leftovers'); return p;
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
  },
  'keys: Escape closes a sheet and focus goes back': async () => {
    const p = await open('stats', { c101: { reads: { [A[0]]: today } } }); await p.focus('.heat .td'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    eq(await inSheet(p), true, 'focus moves into the sheet');
    for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); eq(await p.evaluate(() => !document.activeElement.closest('#app, #nav')), true, 'Tab stays off the page behind'); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    eq([await has(p, '.sheet'), await active(p, 'act'), await p.evaluate(() => location.hash)], [false, 'day', '#stats'], 'after Escape'); return p;
  },
  'keys: Enter opens the timeline': async () => {
    const p = await open('home'); await p.focus('.tl'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); eq(await p.evaluate(() => location.hash), '#stats', 'screen'); return p;
  },
  'keys: check off an issue and set its date': async () => {
    const p = await open('ch-101'); await p.focus('.is .tt'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    eq(await p.evaluate(n => [document.activeElement.id === 't' + n, document.activeElement.getAttribute('aria-pressed')], A[0]), [true, 'true'], 'read, focus kept');
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); eq(await has(p, '#rdate'), true, 'date sheet');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); eq(await active(p, 'act'), 'isheet', 'focus back on the date button'); return p;
  },
  'keys: focus survives a redraw': async () => {
    const p = await open('home'); await p.focus('.hpanel [data-act=read]'); const n = await active(p, 'n'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    eq([await active(p, 'act'), await active(p, 'n') !== n], ['read', true], 'on the next issue'); return p;
  },
  'keys: the backup file picker can be reached': async () => {
    const p = await open('settings'); await p.focus('[data-act=export]'); await p.keyboard.press('Tab'); eq(await p.evaluate(() => document.activeElement.id), 'imp', 'focus'); return p;
  },
  'recaps come in two parts, and no card carries a Core or Highly rated label': async () => {
    const N = nums(104), p = await open('ch-104', { c104: { reads: Object.fromEntries(N.map(n => [n, today])) } });
    await p.evaluate(() => [...document.querySelectorAll('.arc')].find(x => x.querySelector('.evbar')).querySelector('.fold').click()); await p.waitForTimeout(300);
    eq(await p.evaluate(() => { const ev = [...document.querySelectorAll('.arc')].find(x => x.querySelector('.evbar')); return [ev.querySelectorAll('.recap').length, [...document.querySelectorAll('.tag,.is small')].filter(x => /^(Core|Highly rated)/.test(x.textContent)).length]; }), [2, 0], 'recap parts and labels'); return p;
  },
  'taps on a row and its date still do different things': async () => {
    const p = await open('ch-101'); await p.tap('.is .dt'); await p.waitForTimeout(200); eq([await has(p, '#rdate'), await has(p, '.is.on')], [true, false], 'date tap');
    await p.tap('.sheet [data-act=closesheet]'); await p.waitForTimeout(300); await p.tap('.is .tt'); await p.waitForTimeout(200); eq([await has(p, '.sheet'), await has(p, '.is.on')], [false, true], 'row tap'); return p;
  },
  'offline: an update keeps every saved chapter': async () => {
    const site = await serve(), ctx = await browser.newContext(), p = await ctx.newPage(); site.version = 'mrt-test1';
    const cached = v => p.evaluate(async v => (await caches.has(v)) ? (await (await caches.open(v)).keys()).map(r => new URL(r.url).pathname.split('/').pop()) : [], v);
    const until = async (f, what) => { for (let i = 0; i < 60; i++) { if (await f().catch(() => false)) return; await new Promise(r => setTimeout(r, 200)); } throw new Error('waited too long for ' + what); };
    const total = read('chapters.json').length, chaps = L => L.filter(x => /^c\d+\.json$/.test(x)).length;
    await p.goto(site.url); await until(async () => chaps(await cached('mrt-test1')) === total, 'the first install');
    await p.evaluate(async () => { await navigator.serviceWorker.ready; await (await caches.open('mrt-test1')).put('https://www.gstatic.com/firebasejs/10.12.2/firebase-test.js', new Response('sdk')); });
    site.version = 'mrt-test2'; site.down = /\/data\/c10[1-3]\.json/; // three chapters fail while the update downloads
    await p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
    await until(async () => !(await p.evaluate(() => caches.has('mrt-test1'))), 'the update to take over'); await p.waitForTimeout(500);
    const now = await cached('mrt-test2'); eq([chaps(now), now.includes('firebase-test.js')], [total, true], 'chapters and SDK carried over');
    site.close(); await p.goto(site.url + '#ch-102'); await until(() => has(p, '.chead'), 'the app to open offline');
    eq(await p.evaluate(async () => (await fetch('data/c102.json')).ok), true, 'chapter offline'); await ctx.close(); return p;
  }
};

(async () => {
  base = (await serve()).url;
  browser = await chromium.launch(); let bad = 0; const queue = Object.entries(TESTS);
  await Promise.all([1, 2, 3, 4].map(async () => { // four at a time
    while (queue.length) { const [name, fn] = queue.shift(); try { const p = await within(fn(), 30000, 'timed out'); console.log('ok    ' + name); await p.context().close(); } catch (e) { bad++; console.log('FAIL  ' + name + '\n      ' + e.message.split('\n')[0]); } }
  }));
  console.log(bad ? bad + ' failed' : 'All ' + Object.keys(TESTS).length + ' passed'); process.exit(bad ? 1 : 0);
})();
