// Q400 STATION — offline service worker.
// Bump VERSION whenever any app file changes so installed copies update.
const VERSION = "q400-v1";
const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./data/ch01.js",
  "./data/ch02.js",
  "./data/ch03.js",
  "./data/ch04.js",
  "./data/ch05.js",
  "./data/ch06.js",
  "./data/ch07.js",
  "./data/ch08.js",
  "./data/ch09.js",
  "./data/ch10.js",
  "./data/ch11.js",
  "./data/ch12.js",
  "./data/ch13.js",
  "./data/ch14.js",
  "./data/ch15.js",
  "./data/ch16.js",
  "./data/ch17.js",
  "./data/ch18.js",
  "./data/ch19.js",
  "./data/ch20.js",
  "./data/ch21.js",
  "./data/ch22.js",
  "./data/ch23.js",
  "./data/ch24.js"
];

async function precache() {
  const cache = await caches.open(VERSION);
  await Promise.all(FILES.map(async f => {
    const res = await fetch(new Request(f, { cache: "reload" }));
    if (!res.ok) throw new Error(f + " " + res.status);
    await cache.put(f, res);
  }));
}
self.addEventListener("install", e => { e.waitUntil(precache()); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("message", e => { if (e.data && e.data.type === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(caches.match("./index.html").then(hit => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
