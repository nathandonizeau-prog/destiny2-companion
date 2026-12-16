// Service worker de Build_strat : rend le site installable et lisible hors ligne.
// Pages : réseau d'abord (toujours la dernière version), copie en cache si pas de réseau.
// Fichiers du site (scripts, données) : réseau d'abord aussi, sinon une page récente tournait avec un ancien script (onglet Armes vide le 2026-12-09).
// GitHub Pages met les fichiers 10 min en cache HTTP : on revalide (no-cache) pour toujours avoir la dernière version.
// Les appels à bungie.net et aux autres sites ne passent pas par ici.
const CACHE = "buildstrat-v8";
const CORE = ["./", "semaine.html", "strategies.html", "collections.html", "collections.js", "armes.html", "armes.js", "godrolls.js", "data/godrolls.json", "coffre.js", "optim.js", "d2data.js", "sugg.js", "manifest.webmanifest", "pwa.js",
  "poe2/", "poe2/poe2.css", "poe2/pob.html", "poe2/pob.js", "poe2/builds.js", "poe2/icons.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Clé de cache sans paramètres (?code=… du retour Bungie, ?fa=…), « index.html » rangé sous « ./ ».
function key(req) { const u = new URL(req.url); u.search = ""; u.hash = ""; if (u.pathname.endsWith("/index.html")) u.pathname = u.pathname.slice(0, -10); return u.href; }
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  const k = key(req);
  if (req.mode === "navigate" || req.destination === "document") {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(k, c)); } return r; })
      .catch(() => caches.match(k).then(r => r || caches.match(new URL("semaine.html", location.href).href))));
    return;
  }
  e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(k, c)); } return r; })
    .catch(() => caches.match(k)));
});
