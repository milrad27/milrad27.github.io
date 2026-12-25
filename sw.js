// Sayfaları internetsiz de açar. Önce ağa sorulur, 4 saniyede cevap gelmezse saklanan kopya verilir.
// Veritabanı istekleri buradan geçmez.
const DEPO = "kongre-sayfa-1";
const DOSYALAR = ["./", "index.html", "stil.css", "uygulama.js", "tablo.js", "senkron.js", "masa.html", "masa.css", "masa.js",
  "lib/jsQR.js", "lib/qrcode.js", "yazi/Roboto-latin.woff2", "yazi/Roboto-latin-ext.woff2", "program/", "program/program.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(DEPO).then((d) => d.addAll(DOSYALAR.map((x) => new Request(x, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((x) => x.startsWith("kongre-sayfa-") && x !== DEPO).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/rest/")) return;
  e.respondWith((async () => {
    const depo = await caches.open(DEPO);
    const ag = fetch(e.request).then((r) => { if (r.ok) depo.put(u.origin + u.pathname, r.clone()); return r; });
    ag.catch(() => {});
    const sakli = await depo.match(u.origin + u.pathname);
    if (!sakli) return ag;
    try { return await Promise.race([ag, new Promise((_, red) => setTimeout(red, 4000))]); }
    catch { return sakli; }
  })());
});
