"use strict";
// Görevli telefonunda giriş sayfası. Kartın kişiye özel karekodunu kamerayla okur,
// girişi ortak veritabanına gönderir. Ayarlar panelin verdiği masa karekodundan gelir.

const $ = (s, k = document) => k.querySelector(s);
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const saat = (iso) => new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const SIM = {
  onay: '<path d="M4 10.5l4 4 8-9"/>',
  uyari: '<path d="M10 3 2 17h16z"/><path d="M10 8v4.5M10 15v.01"/>',
  carpi: '<path d="M6 6l8 8M14 6l-8 8"/>',
  tara: '<path d="M2.5 6.5v-3a1 1 0 0 1 1-1h3M13.5 2.5h3a1 1 0 0 1 1 1v3M17.5 13.5v3a1 1 0 0 1-1 1h-3M6.5 17.5h-3a1 1 0 0 1-1-1v-3M5 10h10"/>',
  kamera: '<path d="M2.5 6.5a1 1 0 0 1 1-1h2.5l1.5-2h5l1.5 2h2.5a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"/><circle cx="10" cy="10.5" r="3"/>',
};
const sim = (ad) => `<svg viewBox="0 0 20 20" aria-hidden="true">${SIM[ad]}</svg>`;

// ── ayar ───────────────────────────────────────────────
const AYAR = "kongre-masa-ayar";
const VERI = "kongre-masa-veri";
function hashAyar() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.get("u")) return null;
  return {
    url: p.get("u"), anahtar: p.get("a") || "", masa: p.get("m") || "Masa",
    kongre: p.get("k") || "", sol: p.get("s") || "Kartvizit",
    oturumlar: (p.get("o") || "sabah:Sabah;ogle:Öğleden sonra").split(";").map((x) => { const [id, ad] = x.split(":"); return { id, ad: ad || id }; }),
  };
}
let A = hashAyar();
if (A) {
  localStorage.setItem(AYAR, JSON.stringify(A));
  // Anahtar adres çubuğunda ve geçmişte kalmasın.
  history.replaceState(null, "", location.pathname);
} else {
  try { A = JSON.parse(localStorage.getItem(AYAR) || "null"); } catch { A = null; }
}
let M;
try { M = JSON.parse(localStorage.getItem(VERI) || "null"); } catch { M = null; }
M = Object.assign({ oturum: A?.oturumlar?.[0]?.id || "sabah", benim: [], kisiler: {}, sifir: null }, M || {});
// görülen: "kod|oturum" -> ilk giriş saati. Bütün masaların okutmalarından dolar.
const gorulen = new Map();
const bulut = new Map(); // uid -> buluttan gelen kayıt
const masaSay = () => M.benim.filter((x) => x.oturum === M.oturum).length;
const kaydet = () => localStorage.setItem(VERI, JSON.stringify({ ...M, benim: M.benim.slice(-400) }));

// ── karekod çözme ──────────────────────────────────────
function kodBul(metin) {
  const m = /YK\D?(\d{4,10})(?!\d)/i.exec(metin || "");
  return m ? "YK" + m[1] : null;
}
function vcardOku(metin) {
  if (!/BEGIN:VCARD/i.test(metin)) return null;
  const satir = metin.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const al = (ad) => {
    const s = satir.find((x) => x.toUpperCase().startsWith(ad + ":") || x.toUpperCase().startsWith(ad + ";"));
    return s ? s.slice(s.indexOf(":") + 1).replace(/\\n/g, " ").replace(/\\([,;\\])/g, "$1").trim() : "";
  };
  return { ad: al("FN"), kurum: al("ORG").replace(/;+$/, ""), unvan: al("TITLE") };
}

// ── ekran ──────────────────────────────────────────────
let sonSonuc = null, kamera = null;
function bildir(metin) {
  const b = $("#bildirim");
  b.textContent = metin; b.hidden = false;
  clearTimeout(bildir.z); bildir.z = setTimeout(() => (b.hidden = true), 3200);
}
function bagCiz() {
  const d = Senkron.durum, b = $("#bag");
  if (!A) { b.className = "bag"; b.innerHTML = "<i></i>Ayar yok"; return; }
  if (d.bagli === false) { b.className = "bag dikkat"; b.innerHTML = `<i></i>${d.bekleyen ? `Çevrimdışı, ${d.bekleyen} bekliyor` : "Çevrimdışı"}`; }
  else if (d.bekleyen) { b.className = "bag dikkat"; b.innerHTML = `<i></i>${d.bekleyen} gönderiliyor`; }
  else if (d.bagli) { b.className = "bag iyi"; b.innerHTML = "<i></i>Bağlı"; }
  else { b.className = "bag"; b.innerHTML = "<i></i>Bağlanıyor"; }
}
function oturumAd(id) { return A?.oturumlar.find((o) => o.id === id)?.ad || id; }
function sonucHtml() {
  if (!sonSonuc) return `<div class="sonuc"><span class="lamba">${sim("tara")}</span><div><p class="ust-yazi">Okutma bekleniyor</p><h2>Kartı okutun</h2><p>Kartın ${h(A.sol.toLocaleLowerCase("tr-TR"))} karekodunu çerçeveye getirin.</p></div></div>`;
  const s = sonSonuc;
  if (s.tur === "program") return `<div class="sonuc dikkat"><span class="lamba">${sim("uyari")}</span><div><p class="ust-yazi">Program karekodu okutuldu</p><h2>${h(A.sol)} karekodunu okutun</h2><p>Giriş, kayıt kodu yazan karekodla kaydedilir.</p></div></div>`;
  if (s.tur === "hata") return `<div class="sonuc hata"><span class="lamba">${sim("carpi")}</span><div><p class="ust-yazi">Tanınmadı</p><h2>Bu karekod yaka kartına ait değil</h2><p>Kişiyi kayıt masasına yönlendirin.</p></div></div>`;
  const alt = [s.unvan, s.kurum].filter(Boolean).join(", ");
  return `<div class="sonuc ${s.tur}"><span class="lamba">${sim(s.tur === "iyi" ? "onay" : "uyari")}</span><div>
    <p class="ust-yazi">${s.tur === "iyi" ? `${h(oturumAd(M.oturum))} girişi kaydedildi` : `Bu oturuma daha önce girdi, ${saat(s.once)}`}</p>
    <h2>${h(s.ad || s.kod)}</h2><p>${h(alt || s.kod)}</p></div></div>`;
}
function ciz() {
  $("#kongre").textContent = A?.kongre || "Kongre girişi";
  $("#masaAd").textContent = A?.masa || "Giriş masası";
  bagCiz();
  if (!A) return kurulumCiz();
  $("#govde").innerHTML = `
    <div class="oturum" role="group" aria-label="Oturum">${A.oturumlar.map((o) => `<button type="button" data-oturum="${h(o.id)}" aria-pressed="${o.id === M.oturum}">${h(o.ad)}</button>`).join("")}</div>
    <div class="kamera" id="kameraAlan">${kamera
      ? `<video id="video" playsinline muted></video><div class="cerceve"></div><button class="kapat" type="button" id="kamKapat">Kapat</button>`
      : `<div class="kapali"><button class="tus ana" type="button" id="kamAc">${sim("kamera")}Kamerayı aç</button><span>Kart çerçeveye girince kendiliğinden okunur.</span></div>`}</div>
    <div id="sonuc">${sonucHtml()}</div>
    <div class="sayilar" id="sayilar"></div>
    <form class="elle" id="elle"><input id="elleKod" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Kod: YK0001" aria-label="Kayıt kodu"><button class="tus" type="submit">Kaydet</button></form>
    <h3>Bu masadaki son girişler</h3>
    <ul class="son" id="son"></ul>
    <p class="alt-not">${h(A.masa)} · <button type="button" id="ayarSil">Masa ayarını sıfırla</button></p>`;
  if (kamera) { const v = $("#video"); v.srcObject = kamera.akis; v.play().catch(() => {}); }
  bilgiCiz();
}
// Kamerayı yeniden çizmeden sayıları, sonucu ve listeyi tazeler.
function bilgiCiz() {
  bagCiz();
  if (!A || !$("#son")) return;
  const toplam = [...gorulen.keys()].filter((k) => k.endsWith("|" + M.oturum)).length;
  const bekleyen = new Set(Senkron.bekleyenler().map((x) => x.uid));
  const benim = M.benim.filter((x) => x.oturum === M.oturum).slice(-8).reverse();
  $("#sonuc").innerHTML = sonucHtml();
  $("#sayilar").innerHTML = `<div><b>${toplam}</b><span>${h(oturumAd(M.oturum))}, bütün masalar</span></div><div><b>${masaSay()}</b><span>Bu masada</span></div>`;
  $("#son").innerHTML = benim.map((x) => `<li><span class="saat">${saat(x.zaman)}</span><span><b>${h(M.kisiler[x.kod]?.ad || x.kod)}</b><small>${h(M.kisiler[x.kod]?.kurum || x.kod)}</small></span>${bekleyen.has(x.uid) ? `<span class="bekl">Bekliyor</span>` : ""}</li>`).join("") || `<li class="bos">Henüz okutma yok.</li>`;
}
function kurulumCiz() {
  $("#govde").innerHTML = `<form class="kurulum" id="kurulum">
    <h2>Masa ayarı</h2>
    <p>Panel ekranındaki masa karekodunu telefonun kamerasıyla okutun, sayfa kendiliğinden ayarlanır. Karekod yoksa bilgileri elle girin.</p>
    <label>Veritabanı adresi<input name="url" type="url" required placeholder="https://"></label>
    <label>Anahtar<input name="anahtar" autocomplete="off"></label>
    <label>Masa adı<input name="masa" value="Masa 1" required></label>
    <button class="tus ana" type="submit">Kaydet</button></form>`;
  $("#kurulum").onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    A = { url: f.url, anahtar: f.anahtar, masa: f.masa, kongre: "", sol: "Kartvizit", oturumlar: [{ id: "sabah", ad: "Sabah" }, { id: "ogle", ad: "Öğleden sonra" }] };
    localStorage.setItem(AYAR, JSON.stringify(A));
    basla();
  };
}

// ── okutma ─────────────────────────────────────────────
function okut(metin) {
  metin = String(metin || "").trim();
  if (!metin) return;
  const kod = kodBul(metin);
  if (!kod) {
    sonSonuc = { tur: /^https?:\/\//i.test(metin) ? "program" : "hata" };
    titret(false); return bilgiCiz();
  }
  const vk = vcardOku(metin);
  if (vk && vk.ad) M.kisiler[kod] = vk;
  const kisi = M.kisiler[kod] || {};
  const anahtar = kod + "|" + M.oturum;
  if (gorulen.has(anahtar)) {
    sonSonuc = { tur: "dikkat", kod, ...kisi, once: gorulen.get(anahtar) };
    titret(false); kaydet(); return bilgiCiz();
  }
  const kayit = { uid: Senkron.uid(), kod, zaman: new Date().toISOString(), oturum: M.oturum, masa: A.masa };
  gorulen.set(anahtar, kayit.zaman);
  M.benim.push(kayit);
  kaydet();
  Senkron.ekle(kayit);
  sonSonuc = { tur: "iyi", kod, ...kisi };
  titret(true);
  bilgiCiz();
}
let sesBag;
function titret(iyi) {
  try { navigator.vibrate?.(iyi ? 80 : [60, 80, 60]); } catch { /* yok */ }
  try {
    sesBag = sesBag || new AudioContext();
    const o = sesBag.createOscillator(), g = sesBag.createGain();
    o.frequency.value = iyi ? 880 : 300; g.gain.value = 0.08;
    o.connect(g).connect(sesBag.destination);
    o.start(); o.stop(sesBag.currentTime + (iyi ? 0.12 : 0.35));
  } catch { /* ses yoksa sessiz */ }
}

// ── kamera ─────────────────────────────────────────────
async function kameraAc() {
  if (!navigator.mediaDevices?.getUserMedia) {
    bildir(isSecureContext ? "Bu tarayıcı kamerayı desteklemiyor." : "Kamera yalnız https adresinde açılır. Kodu elle yazabilirsiniz.");
    return;
  }
  try {
    const akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
    kamera = { akis, son: "", sonZaman: 0, cv: document.createElement("canvas") };
    try { kamera.kilit = await navigator.wakeLock?.request("screen"); } catch { /* ekran açık kalmayabilir */ }
    ciz(); dongu();
  } catch { bildir("Kamera açılamadı. Tarayıcının kamera iznini kontrol edin."); }
}
function kameraKapat() {
  if (!kamera) return;
  kamera.akis.getTracks().forEach((t) => t.stop());
  kamera.kilit?.release?.();
  kamera = null; ciz();
}
function dongu() {
  if (!kamera) return;
  const v = $("#video");
  if (v && v.readyState >= 2) {
    const cv = kamera.cv, o = Math.min(1, 720 / v.videoWidth);
    cv.width = v.videoWidth * o; cv.height = v.videoHeight * o;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(v, 0, 0, cv.width, cv.height);
    const s = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: "dontInvert" });
    const simdi = Date.now();
    // Kart çerçevede dururken tekrar sayılmasın.
    if (s?.data && (s.data !== kamera.son || simdi - kamera.sonZaman > 4000)) {
      kamera.son = s.data; kamera.sonZaman = simdi;
      okut(s.data);
    }
  }
  setTimeout(() => requestAnimationFrame(dongu), 120);
}
// Telefon kilitlenince kamera bırakılır, sayfaya dönünce kendiliğinden açılır.
let kameraDonsun = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { kameraDonsun = !!kamera; kameraKapat(); }
  else if (kameraDonsun && A && !kamera) { kameraDonsun = false; kameraAc(); }
});

// ── olaylar ────────────────────────────────────────────
document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-oturum]");
  if (o && o.dataset.oturum !== M.oturum) {
    if (!confirm(`${oturumAd(o.dataset.oturum)} oturumuna geçilsin mi? Bundan sonraki girişler bu oturuma sayılır.`)) return;
    M.oturum = o.dataset.oturum; sonSonuc = null; kaydet(); ciz(); return;
  }
  if (e.target.closest("#kamAc")) kameraAc();
  else if (e.target.closest("#kamKapat")) kameraKapat();
  else if (e.target.closest("#ayarSil")) {
    if (Senkron.durum.bekleyen && !confirm(`${Senkron.durum.bekleyen} kayıt henüz gönderilmedi. Yine de sıfırlansın mı? Bekleyenler kaybolmaz, ayar yeniden yapılınca gönderilir.`)) return;
    if (!Senkron.durum.bekleyen && !confirm("Masa ayarı silinsin mi?")) return;
    localStorage.removeItem(AYAR); A = null; Senkron.durdur(); kameraKapat(); ciz();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "elle") return;
  e.preventDefault();
  const g = $("#elleKod"), v = g.value.trim().toUpperCase();
  okut(/^\d+$/.test(v) ? "YK" + v.padStart(4, "0") : v);
  g.value = "";
});

// ── başlangıç ──────────────────────────────────────────
let ilkCekis = true;
function yeniler(l) {
  for (const r of l) {
    if (r.kod !== Senkron.SIFIR) { bulut.set(r.uid, r); continue; }
    if (M.sifir && r.id <= M.sifir.id) continue;
    // Panel sayımı sıfırladı: önceki okutmalar artık sayılmaz.
    M.sifir = { id: r.id, uid: r.uid, zaman: r.zaman };
    M.benim = M.benim.filter((x) => !Senkron.eski(M.sifir, bulut.get(x.uid) || x));
    sonSonuc = null; kaydet();
    if (!ilkCekis) bildir("Sayım panelden sıfırlandı.");
  }
  ilkCekis = false;
  gorulenKur();
  bilgiCiz();
}
function gorulenKur() {
  gorulen.clear();
  const ekle = (r) => {
    if (Senkron.eski(M.sifir, r)) return;
    const a = r.kod + "|" + r.oturum;
    if (!gorulen.has(a) || Date.parse(r.zaman) < Date.parse(gorulen.get(a))) gorulen.set(a, r.zaman);
  };
  bulut.forEach(ekle);
  M.benim.forEach((x) => { if (!bulut.has(x.uid)) ekle(x); });
}
function basla() {
  gorulenKur();
  if (A) { Senkron.kur(A); Senkron.dinle(bilgiCiz); Senkron.baslat(yeniler, 3000); }
  ciz();
}
basla();
// Sayfa bir kez açıldıktan sonra internetsiz de açılır.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
