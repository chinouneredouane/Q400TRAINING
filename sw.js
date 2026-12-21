// Q400 STATION — offline service worker.
// Bump VERSION whenever any app file changes so installed copies update.
const VERSION = "q400-v29";
importScripts("files.js");
const FILES = self.Q4FILES;

async function precache() {
  const cache = await caches.open(VERSION);
  // cache: "reload" bypasses the HTTP cache so a fresh copy is stored
  await Promise.all(FILES.map(async f => {
    const res = await fetch(new Request(f, { cache: "reload" }));
    if (!res.ok) throw new Error(f + " " + res.status);
    await cache.put(f, res);
  }));
}
self.addEventListener("install", e => { e.waitUntil(precache().then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("message", e => {
  if (e.data && e.data.type === "skip") self.skipWaiting();
  if (e.data && e.data.type === "precache") {
    precache().then(() => e.ports[0] && e.ports[0].postMessage({ ok: true, version: VERSION }))
              .catch(err => e.ports[0] && e.ports[0].postMessage({ ok: false, error: String(err) }));
  }
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (/premium\.enc$/.test(new URL(req.url).pathname)) return; // 16 MB, kept decrypted in IndexedDB by premium.js
  // Pages: always answer from the saved app (works in airplane mode).
  if (req.mode === "navigate") {
    // Online: fresh page (so updates show at once); offline: saved page.
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); }
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  // Other files: cache first, refresh in the background when online.
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
