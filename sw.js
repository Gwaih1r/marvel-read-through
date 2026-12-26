// Bump VERSION whenever the app changes so installed copies pick up the update.
const VERSION = 'mrt-v4.8.0';
const SHELL = ['./', 'index.html', 'app.js', 'app.css', 'art.js', 'config.js', 'manifest.json', 'data/chapters.json', 'data/meta.json', 'data/recaps.json', 'data/twins.json', 'data/core.json', 'data/rated.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'fonts/geist-variable.woff2'];
// Chapter files come from the chapter list itself, so a newly added chapter is cached without touching this file.

// An update takes over only once it has every chapter: the new copy, or the last saved one if that download fails.
// The old cache is deleted when the update takes over, so anything not carried across here would be gone offline.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    // cache: 'reload' skips the browser's HTTP cache, so a new version never installs an old file.
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    const old = []; for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('mrt-')) old.push(await caches.open(k));
    const saved = async u => { for (const o of old) { const r = await o.match(u); if (r) return r; } };
    const list = await (await c.match('data/chapters.json')).json();
    await Promise.all(list.map(async x => {
      const u = 'data/c' + x.id + '.json';
      let r = await fetch(u, { cache: 'reload' }).catch(() => null);
      if (!r || !r.ok) r = await saved(u);
      if (r) await c.put(u, r); // a chapter with no copy anywhere is saved the first time it loads
    }));
    // The Firebase SDK comes from Google's servers and its address names its version, so the saved files are still right.
    for (const o of old) for (const q of await o.keys()) if (new URL(q.url).origin !== self.location.origin && !await c.match(q)) await c.put(q, await o.match(q));
  }));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Stale-while-revalidate for the app, its data, fonts and the Firebase SDK.
// Firestore and Auth traffic (googleapis.com) is left alone; Firestore keeps its own offline cache.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const ok = u.origin === self.location.origin || /(^|\.)gstatic\.com$/.test(u.hostname) || u.hostname === 'fonts.googleapis.com';
  if (!ok) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: u.origin === self.location.origin });
    const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit || Response.error());
    if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
    return net;
  }));
});
