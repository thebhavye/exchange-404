// Offline support: network-first (so live 404 status is untouched); if the network is gone, serve cached pages,
// and for any unknown page show the cached switchboard.
const CACHE = "ex404-v3";
const FILES = ["./", "404.html", "style.css", "switch.js", "extras.js", "quests.js", "about/", "directory/", "operators-log/"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).catch(async () => {
      const hit = await caches.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      if (e.request.mode === "navigate") return caches.match("404.html");
      return Response.error();
    })
  );
});
