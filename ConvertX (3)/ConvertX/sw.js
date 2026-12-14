/* ConvertX service worker
 * - Pages, CSS, JS and icons: network first, so edits show up at once, with the
 *   saved copy as a fallback when the server or internet is unavailable.
 * - Database endpoints (get_/save_/delete_/clear_*.php) and other websites
 *   (exchange-rate services) are never touched: they always use the network.
 * Bump VERSION whenever you want every device to refresh its saved copy. */
var VERSION = "convertx-v2";

var CORE = [
  "./", "index.php", "converter.php", "calculators.php", "history.php", "favorites.php", "about.php",
  "css/style.css",
  "js/theme.js", "js/i18n.js", "js/motion.js", "js/pwa.js", "js/converter.js", "js/voice.js",
  "js/favorites.js", "js/history.js", "js/home.js", "js/calculators.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // add one by one so a single missing file cannot block installation
      return Promise.all(CORE.map(function (url) { return cache.add(url).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

var API = /^(get|save|delete|clear)_.*\.php$|^test_favorite\.php$|^config\.php$/;

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // exchange-rate APIs etc.
  if (API.test(url.pathname.split("/").pop())) return;       // database endpoints

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("index.php");
        return Response.error();
      });
    })
  );
});
