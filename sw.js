// Service worker: the app itself works offline. Everything is served from one
// cache per version; a new version is downloaded whole and then takes over.
const VERSION = "4.1.0";
const CACHE = "ankivan-shell-gh-" + VERSION;
const SHELL = [
  "./",
  "icon-180.png",
  "icon-512.png",
  "index.html",
  "js/audio.js",
  "js/backup.js",
  "js/cards.js",
  "js/db.js",
  "js/fsrs.js",
  "js/grammar/a1.js",
  "js/grammar/a2.js",
  "js/grammar/b1.js",
  "js/grammar/b2.js",
  "js/grammar/core.js",
  "js/grammar/data.js",
  "js/grammar/gen.js",
  "js/icons.js",
  "js/main.js",
  "js/media.js",
  "js/model.js",
  "js/nav.js",
  "js/net.js",
  "js/quiz.js",
  "js/render.js",
  "js/session.js",
  "js/store.js",
  "js/util.js",
  "js/version.js",
  "js/views/blaster.js",
  "js/views/blitz.js",
  "js/views/deck-edit.js",
  "js/views/deck.js",
  "js/views/edit.js",
  "js/views/flash.js",
  "js/views/grammar-practice.js",
  "js/views/grammar-topic.js",
  "js/views/grammar.js",
  "js/views/home.js",
  "js/views/learn.js",
  "js/views/list.js",
  "js/views/match.js",
  "js/views/review.js",
  "js/views/settings.js",
  "js/views/test.js",
  "js/widget-code.js",
  "js/widget-data.js",
  "manifest.webmanifest",
  "style.css",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // other pages share this address: only touch our own old versions
    for (const k of await caches.keys()) if (k.startsWith("ankivan-shell-gh-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
