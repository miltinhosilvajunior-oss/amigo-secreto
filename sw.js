/* Amigo Secreto da Virada · service worker · versão 2.2 */
const CACHE = "amigo-secreto-v3";
const BASE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
const SDK = "https://www.gstatic.com/firebasejs/";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  /* biblioteca do Firebase: guarda no aparelho para o app abrir mesmo sem internet */
  if (req.url.startsWith(SDK)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {}); return res; })));
    return;
  }
  if (new URL(req.url).origin !== self.location.origin) return;
  /* arquivos do app: busca a versão nova primeiro; sem internet, usa a guardada */
  e.respondWith(fetch(req).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {}); return r; }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
});
