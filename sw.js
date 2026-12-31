/* Techno Fact service worker: network first, cached copy only when offline. */
var V = 'tf-v1', CORE = ['./', 'offline.html', 'assets/neo.css', 'assets/neo.js', 'favicon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE).catch(function () {}); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(pdf|zip|pptx|docx|xlsx|wasm|mp4|traineddata\.gz)$/i.test(u.pathname)) return; // big downloads go straight to the network
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok && (r.mode === 'navigate' || /\.(css|js|webp|png|svg|json)$/i.test(u.pathname))) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r).then(function (hit) { return hit || (r.mode === 'navigate' ? caches.match('offline.html') : Response.error()); });
  }));
});
