/* Kongre yaka kartı: katılımcı listesi, QR'lı A6 yaka kartı, girişte okutma.
   Masaüstü program düzeni: araç çubuğu, süzgeç listesi, liste, denetçi, durum çubuğu.
   Bütün veri bu bilgisayarın tarayıcısında durur (localStorage), dışarı hiçbir şey gitmez. */
"use strict";

// ── simgeler: 20 birimlik kutu, tek çizgi kalınlığı ────────
const SIM = {
  kisi: '<circle cx="7.5" cy="6.5" r="3"/><path d="M2 17c0-3.2 2.5-5.5 5.5-5.5S13 13.8 13 17"/><path d="M13 3.6a3 3 0 0 1 0 5.8M15 11.8c1.9.7 3 2.6 3 5.2"/>',
  kart: '<path d="M8 1.5v3M12 1.5v3"/><rect x="4" y="4.5" width="12" height="14" rx="2"/><path d="M8 8h4"/><rect x="7.5" y="11" width="5" height="4.5" rx=".8"/>',
  tara: '<path d="M2.5 6.5v-3a1 1 0 0 1 1-1h3M13.5 2.5h3a1 1 0 0 1 1 1v3M17.5 13.5v3a1 1 0 0 1-1 1h-3M6.5 17.5h-3a1 1 0 0 1-1-1v-3"/><path d="M2.5 10h15"/>',
  arti: '<path d="M10 4v12M4 10h12"/>',
  yukle: '<path d="M10 13V3M6 7l4-4 4 4"/><path d="M3 13v3a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 17 16v-3"/>',
  indir: '<path d="M10 3v10M6 9l4 4 4-4"/><path d="M3 13v3a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 17 16v-3"/>',
  ara: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.5 12.5 17 17"/>',
  yazdir: '<path d="M5.5 7V2.5h9V7"/><rect x="2.5" y="7" width="15" height="7" rx="1.5"/><path d="M5.5 12h9v5.5h-9z"/>',
  kamera: '<path d="M2.5 6.5a1 1 0 0 1 1-1h2.5l1.5-2h5l1.5 2h2.5a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"/><circle cx="10" cy="11" r="3.2"/>',
  bag: '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l3-3a3 3 0 0 0-4.2-4.2l-1 1"/><path d="M11.5 8.5a3 3 0 0 0-4.2 0l-3 3a3 3 0 0 0 4.2 4.2l1-1"/>',
  etiket: '<path d="M2.5 3.5a1 1 0 0 1 1-1h6l8 8-7 7-8-8z"/><circle cx="6.5" cy="6.5" r="1.3"/>',
  onay: '<path d="M4 10.5l4 4 8-9"/>',
  uyari: '<path d="M10 3 2 17h16z"/><path d="M10 8v4.5M10 15v.01"/>',
  carpi: '<path d="M6 6l8 8M14 6l-8 8"/>',
  sil: '<path d="M3.5 5.5h13M8 5.5V3.5h4v2M5 5.5l.8 11a1.5 1.5 0 0 0 1.5 1.5h5.4a1.5 1.5 0 0 0 1.5-1.5l.8-11"/>',
  geri: '<path d="M8 5 3 10l5 5M3 10h11a3 3 0 0 1 0 6h-2"/>',
  resim: '<rect x="2.5" y="3.5" width="15" height="13" rx="1.5"/><circle cx="7" cy="8" r="1.5"/><path d="M17.5 13l-4-4-7 7.5"/>',
  tablo: '<rect x="2.5" y="3" width="15" height="14" rx="1.5"/><path d="M2.5 7.5h15M2.5 12h15M8 7.5V17"/>',
  pano: '<rect x="4" y="3.5" width="12" height="14" rx="1.5"/><path d="M7.5 2.5h5v2.5h-5z"/>',
  saat: '<circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/>',
  sol: '<path d="M12.5 4.5 7 10l5.5 5.5"/>',
  sag: '<path d="M7.5 4.5 13 10l-5.5 5.5"/>',
  yukari: '<path d="M5 12.5 10 7.5l5 5"/>',
  asagi: '<path d="M5 7.5l5 5 5-5"/>',
  yedek: '<path d="M3.5 5.5v9a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7L13 4H5a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M6.5 4v4h6V4M6.5 16v-4.5h7V16"/>',
  ornek: '<path d="M10 2.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.8l5-.7z"/>',
};
const sim = (ad, sinif = "") => `<svg class="sim${sinif ? " " + sinif : ""}" viewBox="0 0 20 20" aria-hidden="true">${SIM[ad]}</svg>`;
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sayi = (n) => n.toLocaleString("tr-TR");
const kucuk = (s) => String(s || "").toLocaleLowerCase("tr-TR");
const karsilastir = new Intl.Collator("tr", { sensitivity: "base", numeric: true }).compare;

// ── veri ───────────────────────────────────────────────
const ANAHTAR = "kongre-yaka-v1";
const RENKLER = ["#1D5FBF", "#B4235A", "#0B7A43", "#A64B07", "#0B7279", "#5B3FA8", "#33413A"];

function ilkDurum() {
  return {
    kongre: { ad: "Adsız kongre", alt: "", logo: "" },
    kategoriler: [
      { id: "katilimci", ad: "Katılımcı", renk: "#1D5FBF" },
      { id: "konusmaci", ad: "Konuşmacı", renk: "#B4235A" },
      { id: "gorevli", ad: "Görevli", renk: "#0B7A43" },
    ],
    kisiler: [],
    sonNo: 0,
    oturumlar: [{ id: "sabah", ad: "Sabah" }, { id: "ogle", ad: "Öğleden sonra" }],
    aktifOturum: "sabah",
    kart: {
      qr: "vcard",
      // Kişinin izin cevabı yoksa karekoda girecek alanlar.
      qrAlanlar: { unvan: true, kurum: true, eposta: true, telefon: false },
      solBaslik: "Kartvizit", programQr: true, programUrl: "", sagBaslik: "Program",
      kurumGoster: true, unvanGoster: true, delik: true,
      kesim: true, duzen: "a6",
    },
    // Ortak veritabanı (Supabase ya da yerel_sunucu.py). Boşsa yalnız bu bilgisayar.
    baglanti: { url: "", anahtar: "" },
    silinen: [],     // geri alınan okutmaların kimlikleri: buluttan tekrar gelse de sayılmaz
    eslesmeyen: [],  // listede olmayan kodlu okutmalar
    // Yerinde kayıtta boş karta yapıştırılan etiket.
    etiket: { gen: 90, yuk: 60, kagit: "etiket", sutun: 2, satir: 4, ust: 15, sol: 10, yer: 1, program: true },
  };
}
let D;
function durumuKur(ham) {
  const d = Object.assign(ilkDurum(), ham || {});
  d.kart = Object.assign(ilkDurum().kart, d.kart);
  d.etiket = Object.assign(ilkDurum().etiket, d.etiket);
  // Eski sürümde girişler yalnız saat dizisiydi: ilk oturuma sayılır.
  d.kisiler.forEach((k) => { k.girisler = (k.girisler || []).map((g) => (typeof g === "string" ? { t: g, o: d.oturumlar[0].id } : g)); });
  return d;
}
try { D = durumuKur(JSON.parse(localStorage.getItem(ANAHTAR) || "null")); }
catch { D = durumuKur(null); }
let sonKayit = null;
function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); sonKayit = new Date(); yerelPlanla(); }
  catch { bildir("Kayıt yapılamadı: tarayıcı belleği doldu. Logoyu küçültün.", true); }
  durumCiz();
}
const kategori = (id) => D.kategoriler.find((k) => k.id === id) || { id: "", ad: "Kategorisiz", renk: "#33413A" };
const yeniKod = () => "YK" + String(++D.sonNo).padStart(4, "0");
const tamAd = (k) => `${k.ad} ${k.soyad}`.trim();
const saat = (iso) => new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const gunSaat = (iso) => new Date(iso).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const oturum = (id) => D.oturumlar.find((o) => o.id === id) || { id, ad: id };
const aktif = () => oturum(D.aktifOturum);
const girisi = (k, o = D.aktifOturum) => k.girisler.find((g) => g.o === o);
const gelenSay = (o = D.aktifOturum) => D.kisiler.filter((k) => girisi(k, o)).length;
const hicGelmeyen = () => D.kisiler.filter((k) => !k.girisler.length).length;
// Kişinin izin cevabı varsa o, yoksa kart ayarındaki varsayılan geçerli.
const paylasir = (k, a) => (k.paylas && typeof k.paylas[a] === "boolean" ? k.paylas[a] : D.kart.qrAlanlar[a]);

// ── QR ─────────────────────────────────────────────────
qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
function qrSvg(metin) {
  const q = qrcode(0, "M");
  q.addData(metin, "Byte");
  q.make();
  const n = q.getModuleCount(), m = 2;
  let yol = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) yol += `M${x + m} ${y + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR kod"><rect width="100%" height="100%" fill="#fff"/><path d="${yol}" fill="#000"/></svg>`;
}
const vEsc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
function qrMetni(k) {
  if (D.kart.qr === "kod") return k.kod;
  const s = ["BEGIN:VCARD", "VERSION:3.0", `N:${vEsc(k.soyad)};${vEsc(k.ad)};;;`, `FN:${vEsc(tamAd(k))}`];
  if (paylasir(k, "kurum") && k.kurum) s.push(`ORG:${vEsc(k.kurum)}`);
  if (paylasir(k, "unvan") && k.unvan) s.push(`TITLE:${vEsc(k.unvan)}`);
  if (paylasir(k, "telefon") && k.telefon) s.push(`TEL;TYPE=CELL:${String(k.telefon).replace(/[^\d+]/g, "")}`);
  if (paylasir(k, "eposta") && k.eposta) s.push(`EMAIL:${k.eposta}`);
  if (D.kongre.ad) s.push(`NOTE:${vEsc(D.kongre.ad)}`);
  s.push(`UID:${k.kod}`, "END:VCARD");
  return s.join("\r\n");
}
// El okuyucusu klavye gibi yazar, Türkçe klavyede noktalama bozulabilir: yalnız harf ve rakama bakılır.
function kodBul(metin) {
  const m = /YK\D?(\d{4,10})(?!\d)/i.exec(metin || "");
  return m ? "YK" + m[1] : null;
}

// ── yaka kartı ─────────────────────────────────────────
function yakaKarti(k, kesim = D.kart.kesim) {
  const kat = kategori(k.kategori), c = D.kart, g = D.kongre;
  return `<div class="yk${kesim ? " tasmali" : ""}" style="--k:${kat.renk}">
    <div class="yk-ic">
      <div class="yk-delik${c.delik ? "" : " yok"}"></div>
      <div class="yk-ust${g.logo ? "" : " ortali"}">
        ${g.logo ? `<img src="${g.logo}" alt="">` : ""}
        <div class="yk-kongre"><b>${h(g.ad)}</b>${g.alt ? `<span>${h(g.alt)}</span>` : ""}</div>
      </div>
      <div class="yk-cizgi"></div>
      <div class="yk-kisi">
        <div class="yk-ad">${h(k.ad)}</div>
        <div class="yk-soyad">${h(String(k.soyad || "").toLocaleUpperCase("tr-TR"))}</div>
        ${c.unvanGoster && k.unvan ? `<div class="yk-unvan">${h(k.unvan)}</div>` : ""}
        ${c.kurumGoster && k.kurum ? `<div class="yk-kurum">${h(k.kurum)}</div>` : ""}
      </div>
      ${qrKutulari(k, c.programQr)}
    </div>
    <div class="yk-alt">${h(kat.ad.toLocaleUpperCase("tr-TR"))}</div>
  </div>`;
}
// Solda kişiye özel karekod, sağda herkese aynı program karekodu.
function qrKutulari(k, program) {
  const c = D.kart;
  return `<div class="qrlar">
    <div class="qrk kisisel"><b>${h(c.solBaslik)}</b>${qrSvg(qrMetni(k))}<span>${h(k.kod)}</span></div>
    ${program ? `<div class="qrk"><b>${h(c.sagBaslik)}</b>${c.programUrl ? qrSvg(c.programUrl) : `<div class="qr-bos">Program linki girilmedi</div>`}<span>Güncel program</span></div>` : ""}
  </div>`;
}
// Yerinde kayıtta boş karta yapıştırılan etiket. Ölçüler mm.
function etiketHtml(k) {
  const e = D.etiket, kat = kategori(k.kategori), c = D.kart;
  const prog = e.program && c.programQr;
  // İsim üstte tek satır, karekodlar altta yan yana. Karekod 14 mm'den küçülmez, telefon okuyamaz.
  const q = Math.max(14, Math.min(30, prog ? (e.gen - 10) / 2 - 5 : e.gen - 20, e.yuk - 32));
  return `<div class="et" style="--k:${kat.renk};--q:${q.toFixed(1)}mm;width:${e.gen}mm;height:${e.yuk}mm">
    <div class="et-kisi">
      <div class="yk-ad">${h(k.ad)} ${h(String(k.soyad || "").toLocaleUpperCase("tr-TR"))}</div>
      <div class="et-alt">${h([c.unvanGoster && k.unvan, c.kurumGoster && k.kurum].filter(Boolean).join(", "))}</div>
    </div>
    ${qrKutulari(k, prog)}
    <div class="et-kat">${h(kat.ad.toLocaleUpperCase("tr-TR"))}</div>
  </div>`;
}
// Uzun adlar genişliğe sığana dek küçülür.
function adlariSigdir(kok) {
  for (const el of $$(".yk-ad, .yk-soyad", kok)) {
    const et = el.closest(".et");
    let pt = et ? Math.min(20, Math.max(12, D.etiket.yuk / 4)) : 26;
    const enAz = et ? 9 : 14;
    el.style.fontSize = pt + "pt";
    const sinir = el.parentElement.clientWidth;
    while (el.scrollWidth > sinir && pt > enAz) { pt -= 1; el.style.fontSize = pt + "pt"; }
  }
}
const ornekKisi = () => ({ kod: "YK0000", ad: "Ayşe", soyad: "Yılmaz", unvan: "Doç. Dr.", kurum: "Örnek Üniversitesi", eposta: "", telefon: "", kategori: D.kategoriler[0]?.id || "", girisler: [] });

// ── genel durum ────────────────────────────────────────
const G = { gorunum: "kisi", kaynak: "tum", ara: "", secili: null, sira: { alan: "ad", yon: 1 }, kartSira: 0, basKat: "", onizleme: "kart" };
const GORUNUMLER = [
  { id: "kisi", ad: "Katılımcılar", simge: "kisi" },
  { id: "kart", ad: "Kartlar", simge: "kart" },
  { id: "giris", ad: "Giriş masası", simge: "tara" },
];
function gorunumAc(id) {
  if (G.gorunum === "giris" && id !== "giris") kameraKapat(true);
  G.gorunum = id;
  ciz();
}
function ciz() {
  $("#kongreAdi").textContent = D.kongre.ad || "Adsız kongre";
  document.title = (D.kongre.ad ? D.kongre.ad + " · " : "") + "Yaka Kartı";
  $("#secici").innerHTML = GORUNUMLER.map((g, i) =>
    `<button type="button" data-gorunum="${g.id}" aria-pressed="${G.gorunum === g.id}" title="${g.ad} (Ctrl+${i + 1})">${sim(g.simge)}<span>${g.ad}</span></button>`).join("");
  ({ kisi: kisiGorunum, kart: kartGorunum, giris: girisGorunum })[G.gorunum]();
  durumCiz();
}
function durumCiz() {
  $("#durumCubugu").innerHTML = `
    <span><b>${sayi(D.kisiler.length)}</b> katılımcı</span>
    ${D.oturumlar.map((o) => `<span>${h(o.ad)} <b>${sayi(gelenSay(o.id))}</b></span>`).join("")}
    <span><b>${sayi(hicGelmeyen())}</b> hiç gelmedi</span>
    ${baglantiDurumu()}
    <span class="sag"><span class="nokta"></span>${sonKayit ? `Kaydedildi ${sonKayit.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "Bu bilgisayarda saklanıyor"}</span>`;
}
function baglantiDurumu() {
  const d = Senkron.durum, b = D.baglanti.url;
  const bul = !b ? "" : d.bagli === false ? `<button type="button" class="durum-tus hata" data-is="baglanti">Bulut bağlantısı yok${d.bekleyen ? `, ${sayi(d.bekleyen)} bekliyor` : ""}</button>`
    : `<button type="button" class="durum-tus" data-is="baglanti">${d.bagli ? "Bulut bağlı" : "Bulut bağlanıyor"}${d.bekleyen ? `, ${sayi(d.bekleyen)} gönderiliyor` : ""}</button>`;
  const yer = !b ? "" : typeof yerelKopya === "undefined" || !yerelKopya.tutamac ? `<button type="button" class="durum-tus dikkat" data-is="baglanti">Yerel kopya kapalı</button>`
    : `<button type="button" class="durum-tus" data-is="baglanti">Yerel kopya ${yerelKopya.hata || "açık"}</button>`;
  const es = D.eslesmeyen.length ? `<span class="hata-yazi">${sayi(D.eslesmeyen.length)} okutma listede yok</span>` : "";
  return bul + yer + es;
}
let bildirimZaman;
function bildir(metin, hata) {
  const b = $("#bildirim");
  b.innerHTML = sim(hata ? "uyari" : "onay") + `<span>${h(metin)}</span>`;
  b.hidden = false;
  clearTimeout(bildirimZaman);
  bildirimZaman = setTimeout(() => (b.hidden = true), 3600);
}

// ── görünüm: katılımcılar ──────────────────────────────
function kaynakListesi() {
  return [
    { id: "tum", ad: "Tüm katılımcılar", simge: "kisi", suz: () => true },
    ...D.oturumlar.map((o) => ({ id: "o:" + o.id, ad: o.ad, baslik: `${o.ad} oturumuna gelenler`, simge: "onay", suz: (k) => !!girisi(k, o.id) })),
    { id: "gelmeyen", ad: "Hiç gelmeyenler", simge: "saat", suz: (k) => !k.girisler.length },
    ...D.kategoriler.map((c) => ({ id: "kat:" + c.id, ad: c.ad, renk: c.renk, suz: (k) => k.kategori === c.id })),
  ];
}
function suzulmus() {
  const kay = kaynakListesi().find((x) => x.id === G.kaynak) || kaynakListesi()[0];
  const q = kucuk(G.ara).trim();
  const { alan, yon } = G.sira;
  const anahtar = alan.startsWith("o:") ? (k) => girisi(k, alan.slice(2))?.t || "￿" : {
    ad: (k) => tamAd(k), kurum: (k) => k.kurum || "￿", kod: (k) => k.kod,
    kategori: (k) => kategori(k.kategori).ad,
  }[alan];
  return D.kisiler
    .filter((k) => kay.suz(k) && (!q || kucuk(`${k.kod} ${k.ad} ${k.soyad} ${k.kurum} ${k.unvan} ${k.eposta}`).includes(q)))
    .sort((a, b) => yon * karsilastir(anahtar(a), anahtar(b)));
}
function kisiGorunum() {
  $("#aracSag").innerHTML = `
    <button class="atus" type="button" data-is="yerinde" title="Yerinde kayıt ve etiket">${sim("etiket")}Yerinde kayıt</button>
    <button class="atus" type="button" id="yeniKisi" title="Yeni katılımcı (Ctrl+N)">${sim("arti")}Yeni</button>
    <button class="atus" type="button" id="aracYazdir" title="Listedekilerin kartlarını yazdır (Ctrl+P)">${sim("yazdir")}Yazdır</button>
    <span class="ayrac"></span>
    <label class="arama">${sim("ara")}<input type="search" id="ara" placeholder="Ara" value="${h(G.ara)}" aria-label="Katılımcı ara"><kbd>Ctrl F</kbd></label>`;
  $("#yeniKisi").onclick = () => kisiPenceresi();
  $("#aracYazdir").onclick = () => yazdir(suzulmus());
  $("#ara").oninput = (e) => { G.ara = e.target.value; listeCiz(); };
  $("#ara").onkeydown = (e) => { if (e.key === "ArrowDown") { e.preventDefault(); secimKaydir(1); $("#liste")?.focus(); } };

  $("#govde").innerHTML = `<div class="bolmeler">
    <aside class="kenar" id="kenar" aria-label="Süzgeçler"></aside>
    <section class="orta">
      <div class="orta-bas"><h2 id="listeBaslik"></h2><p id="listeSayi"></p></div>
      <div class="kaydir" id="liste" tabindex="0" aria-label="Katılımcı listesi"></div>
    </section>
    <aside class="denetci" id="denetci" aria-label="Seçili katılımcı"></aside>
  </div>`;
  kenarCiz(); listeCiz(); denetciCiz();
  $("#liste").onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); secimKaydir(e.key === "ArrowDown" ? 1 : -1); }
    else if (e.key === "Delete" && G.secili) kisiSil(seciliKisi());
    else if (e.key === "Enter" && G.secili) $("#denetci input")?.focus();
  };
}
function kenarCiz() {
  const k = kaynakListesi();
  const satir = (x) => `<button class="kaynak" type="button" data-kaynak="${x.id}" aria-current="${G.kaynak === x.id}">
    ${x.renk ? `<i class="renk" style="--k:${x.renk}"></i>` : sim(x.simge)}<span>${h(x.ad)}</span><em>${sayi(D.kisiler.filter(x.suz).length)}</em></button>`;
  const n = k.length - D.kategoriler.length;
  $("#kenar").innerHTML = satir(k[0]) + `<h3>Girişler</h3>` + k.slice(1, n).map(satir).join("") +
    `<h3>Kategoriler</h3>` + k.slice(n).map(satir).join("");
  $("#kenar").onclick = (e) => {
    const b = e.target.closest("[data-kaynak]"); if (!b) return;
    G.kaynak = b.dataset.kaynak; kenarCiz(); listeCiz();
  };
}
function listeCiz() {
  const kap = $("#liste"); if (!kap) return;
  const kay = kaynakListesi().find((x) => x.id === G.kaynak) || kaynakListesi()[0];
  const liste = suzulmus();
  $("#listeBaslik").textContent = kay.baslik || kay.ad;
  $("#listeSayi").textContent = G.ara ? `${sayi(liste.length)} sonuç` : `${sayi(liste.length)} kişi`;
  if (!D.kisiler.length) {
    kap.innerHTML = `<div class="birak"><div class="birak-ic">
      ${sim("tablo")}
      <h2>Katılımcı listesini buraya bırakın</h2>
      <p>Organizatörün Excel ya da CSV dosyasını bu alana sürükleyin. Sütunlar kendiliğinden eşlenir, aktarmadan önce kontrol edersiniz.</p>
      <div class="tuslar">
        <button class="tus ana" type="button" data-is="ice">${sim("yukle")}Dosya seç</button>
        <button class="tus" type="button" data-is="yapistir">${sim("pano")}Excel'den yapıştır</button>
      </div>
      <button class="tus-yazi" type="button" data-is="ornek">Örnek veriyle dene</button>
    </div></div>`;
    $("#listeSayi").textContent = "";
    return;
  }
  const bas = (alan, ad, sinif = "") => {
    const aktif = G.sira.alan === alan;
    return `<th class="${sinif}"><button type="button" data-sira="${alan}">${ad}${aktif ? sim(G.sira.yon > 0 ? "asagi" : "yukari") : ""}</button></th>`;
  };
  kap.innerHTML = `<table class="tablo" role="grid">
    <colgroup><col style="width:32%"><col><col style="width:140px">${D.oturumlar.map(() => `<col style="width:92px">`).join("")}<col class="gizle-orta" style="width:84px"></colgroup>
    <thead><tr>${bas("ad", "Ad soyad")}${bas("kurum", "Kurum")}${bas("kategori", "Kategori")}${D.oturumlar.map((o) => bas("o:" + o.id, h(o.ad))).join("")}${bas("kod", "Kod", "gizle-orta")}</tr></thead>
    <tbody>${liste.map((k) => {
      const c = kategori(k.kategori);
      return `<tr data-kod="${k.kod}" aria-selected="${k.kod === G.secili}">
        <td>${k.unvan ? `<span class="ikinci">${h(k.unvan)}</span> ` : ""}${h(tamAd(k))}</td>
        <td class="ikinci">${h(k.kurum)}</td>
        <td><span class="kat" style="--k:${c.renk}"><i></i>${h(c.ad)}</span></td>
        ${D.oturumlar.map((o) => { const g = girisi(k, o.id); return `<td>${g ? `<span class="geldi">${sim("onay")}${saat(g.t)}</span>` : ""}</td>`; }).join("")}
        <td class="kod gizle-orta">${k.kod}</td></tr>`;
    }).join("")}</tbody></table>
    ${liste.length ? "" : `<div class="denetci-bos" style="height:auto;padding:48px">Aramaya uyan kişi yok.</div>`}`;
}
function seciliKisi() { return D.kisiler.find((k) => k.kod === G.secili); }
function sec(kod, kaydirarak) {
  G.secili = kod;
  $$("#liste tr[data-kod]").forEach((tr) => tr.setAttribute("aria-selected", tr.dataset.kod === kod));
  if (kaydirarak) $(`#liste tr[data-kod="${kod}"]`)?.scrollIntoView({ block: "nearest" });
  denetciCiz();
}
function secimKaydir(adim) {
  const l = suzulmus(); if (!l.length) return;
  const i = l.findIndex((k) => k.kod === G.secili);
  const yeni = l[Math.max(0, Math.min(l.length - 1, i < 0 ? 0 : i + adim))];
  sec(yeni.kod, true);
}
function denetciCiz() {
  const d = $("#denetci"); if (!d) return;
  const k = seciliKisi();
  if (!k) {
    d.innerHTML = `<div class="denetci-bos"><p>${D.kisiler.length ? "Kartını görmek ve bilgilerini düzenlemek için listeden bir kişi seçin." : "Liste yüklenince seçilen kişinin kartı burada görünür."}</p></div>`;
    return;
  }
  const alan = (ad, etiket, tur = "text") => `<label><span>${etiket}</span><input type="${tur}" data-alan="${ad}" value="${h(k[ad])}" autocomplete="off"></label>`;
  const ak = girisi(k);
  const paylasim = [["unvan", "Unvan"], ["kurum", "Kurum"], ["eposta", "E-posta"], ["telefon", "Telefon"]];
  d.innerHTML = `
    <div class="denetci-sahne" id="denetciKart"></div>
    <div class="denetci-ic">
      <div class="kimlik"><h2>${h(tamAd(k))}</h2><p>${h([k.unvan, k.kurum].filter(Boolean).join(", ")) || "&nbsp;"}</p>
        <div class="rozetler">${D.oturumlar.map((o) => { const g = girisi(k, o.id); return `<div class="rozet${g ? " iyi" : ""}">${g ? `${sim("onay")}${h(o.ad)}, ${saat(g.t)}` : `${h(o.ad)}, gelmedi`}</div>`; }).join("")}</div></div>
      <div class="tus-satir">
        <button class="tus ${ak ? "" : "ana "}dolu" type="button" id="girisIsaretle">${ak ? `${sim("geri")}${h(aktif().ad)} girişini geri al` : `${sim("onay")}${h(aktif().ad)} girişi say`}</button>
        <button class="tus" type="button" id="tekYazdir" title="Kartı yazdır">${sim("yazdir")}Kart</button>
        <button class="tus" type="button" id="tekEtiket" title="Etiket bas">${sim("etiket")}Etiket</button>
      </div>
      <div class="ozellik" id="ozellik">
        ${alan("ad", "Ad")}${alan("soyad", "Soyad")}${alan("unvan", "Unvan")}${alan("kurum", "Kurum")}
        ${alan("eposta", "E-posta", "email")}${alan("telefon", "Telefon", "tel")}
        <label><span>Kategori</span><select data-alan="kategori">${D.kategoriler.map((c) => `<option value="${c.id}"${c.id === k.kategori ? " selected" : ""}>${h(c.ad)}</option>`).join("")}</select></label>
      </div>
      <div class="paylasim" id="paylasim">
        <h3>Kartvizit karekodunda</h3>
        ${D.kart.qr === "kod" ? `<p class="not-yazi">Karekod yalnız kayıt kodunu taşıyor. Kart ayarlarından Kartvizit seçilince bu bilgiler eklenir.</p>` :
          paylasim.map(([a, ad]) => `<div class="satir"><div class="etk"><b>${ad}</b>${k.paylas && typeof k.paylas[a] === "boolean" ? "" : `<small>İzin bilgisi yok, varsayılan</small>`}</div>${anahtar(`data-paylas="${a}" aria-label="${ad} karekoda girsin"`, paylasir(k, a))}</div>`).join("")}
      </div>
      <p class="gecmis">Kayıt kodu <b>${k.kod}</b>${k.girisler.length > D.oturumlar.length ? `. ${sayi(k.girisler.length)} okutma var, fazlası tekrar.` : ""}</p>
      <div><button class="tus tehlike" type="button" id="kisiSil">${sim("sil")}Listeden sil</button></div>
    </div>`;
  kartOnizle($("#denetciKart"), k);
  $("#ozellik").oninput = (e) => {
    const a = e.target.dataset.alan; if (!a) return;
    k[a] = e.target.value;
    kaydet(); kartOnizle($("#denetciKart"), k);
    $(".kimlik h2", d).textContent = tamAd(k);
  };
  $("#ozellik").onchange = () => { listeCiz(); kenarCiz(); };
  $("#girisIsaretle").onclick = () => {
    if (girisi(k)) { k.girisler.filter((g) => g.o === D.aktifOturum).forEach(silindi); k.girisler = k.girisler.filter((g) => g.o !== D.aktifOturum); }
    else girisEkle(k, "Elle");
    kaydet(); listeCiz(); kenarCiz(); denetciCiz();
  };
  $("#paylasim").onchange = (e) => {
    const a = e.target.dataset.paylas; if (!a) return;
    k.paylas = { ...(k.paylas || {}), [a]: e.target.checked };
    kaydet(); denetciCiz();
  };
  $("#tekYazdir").onclick = () => yazdir([k]);
  $("#tekEtiket").onclick = () => etiketBas(k);
  $("#kisiSil").onclick = () => kisiSil(k);
}
function kartOnizle(yer, k) {
  if (!yer) return;
  yer.innerHTML = yakaKarti(k);
  adlariSigdir(yer);
}
function kisiSil(k) {
  if (!k || !confirm(`${tamAd(k)} listeden silinsin mi? Bu geri alınamaz.`)) return;
  const l = suzulmus(), i = l.indexOf(k);
  D.kisiler = D.kisiler.filter((x) => x !== k);
  G.secili = (l[i + 1] || l[i - 1])?.kod || null;
  kaydet(); kenarCiz(); listeCiz(); denetciCiz();
  bildir(`${tamAd(k)} silindi.`);
}
document.addEventListener("click", (e) => {
  const gor = e.target.closest("[data-gorunum]");
  if (gor) { gorunumAc(gor.dataset.gorunum); return; }
  const tr = e.target.closest("#liste tr[data-kod]");
  if (tr) { sec(tr.dataset.kod); return; }
  const s = e.target.closest("[data-sira]");
  if (s) {
    const a = s.dataset.sira;
    G.sira = { alan: a, yon: G.sira.alan === a ? -G.sira.yon : 1 };
    listeCiz(); return;
  }
  const is = e.target.closest("[data-is]");
  if (is) ISLER[is.dataset.is]?.();
});

// ── yeni kişi penceresi ────────────────────────────────
function pencereAc(ic) {
  const p = $("#pencere");
  p.innerHTML = `<div class="pen">${ic}</div>`;
  if (!p.open) p.showModal();
  $$("[data-kapat]", p).forEach((b) => (b.onclick = () => p.close()));
  return p;
}
// yerinde: salonda son anda gelen kişi. Girişi sayılır, etiketi hemen basılır.
function kisiPenceresi(yerinde = false) {
  const paylasimSec = [["eposta", "E-posta"], ["telefon", "Telefon"]];
  const p = pencereAc(`
    <div class="pen-bas"><h2>${yerinde ? "Yerinde kayıt" : "Yeni katılımcı"}</h2><p>${yerinde ? "Kişi eklenir, girişi sayılır ve boş karta yapıştırılacak etiket basılır." : "Kayıt kodu kaydedince verilir."}</p></div>
    <form class="pen-ic" id="kisiForm"><div class="form">
      <label>Ad<input name="ad" required autocomplete="off"></label>
      <label>Soyad<input name="soyad" autocomplete="off"></label>
      <label>Unvan<input name="unvan" placeholder="Prof. Dr."></label>
      <label>Kategori<select name="kategori">${D.kategoriler.map((c) => `<option value="${c.id}">${h(c.ad)}</option>`).join("")}</select></label>
      <label class="genis">Kurum<input name="kurum"></label>
      <label>E-posta<input name="eposta" type="email"></label>
      <label>Telefon<input name="telefon" type="tel"></label>
    </div>
    <div class="secimler">
      <span>Karekodda paylaşılsın:</span>
      ${paylasimSec.map(([a, ad]) => `<label class="secim"><input type="checkbox" name="p_${a}"${D.kart.qrAlanlar[a] ? " checked" : ""}>${ad}</label>`).join("")}
    </div>
    ${yerinde ? `<label class="secim"><input type="checkbox" name="girisSay" checked>${h(aktif().ad)} girişini şimdi say</label>` : ""}
    </form>
    <div class="pen-alt"><button class="tus" type="button" data-kapat>Vazgeç</button>
      ${yerinde ? `<button class="tus" type="submit" form="kisiForm" value="ekle">Yalnız ekle</button><button class="tus ana" type="submit" form="kisiForm" value="bas">${sim("etiket")}Ekle ve etiket bas</button>`
        : `<button class="tus ana" type="submit" form="kisiForm">Ekle</button>`}</div>`);
  $("#kisiForm input").focus();
  $("#kisiForm").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), al = (a) => String(fd.get(a) || "").trim();
    const k = { kod: yeniKod(), ad: al("ad"), soyad: al("soyad"), unvan: al("unvan"), kurum: al("kurum"), eposta: al("eposta"), telefon: al("telefon"), kategori: al("kategori"), girisler: [],
      paylas: Object.fromEntries(paylasimSec.map(([a]) => [a, fd.has("p_" + a)])) };
    if (yerinde) k.yerinde = true;
    D.kisiler.push(k);
    if (yerinde && fd.has("girisSay")) girisEkle(k, "Yerinde kayıt");
    kaydet(); p.close();
    if (G.gorunum === "giris") { sonSonuc = { tur: "iyi", k, yeni: true }; girisGorunum(); }
    else {
      G.gorunum = "kisi"; G.kaynak = "tum"; G.ara = ""; G.secili = k.kod; ciz();
      $(`#liste tr[data-kod="${k.kod}"]`)?.scrollIntoView({ block: "nearest" });
    }
    bildir(`${tamAd(k)} eklendi, kodu ${k.kod}.`);
    if (e.submitter?.value === "bas") etiketBas(k);
  };
}

// ── içe aktarma ────────────────────────────────────────
const ESLE = [
  ["", "Alma"], ["adsoyad", "Ad soyad (tek sütun)"], ["ad", "Ad"], ["soyad", "Soyad"], ["unvan", "Unvan"],
  ["kurum", "Kurum"], ["eposta", "E-posta"], ["telefon", "Telefon"], ["kategori", "Kategori"],
  ["p_unvan", "İzin: unvan paylaşılsın"], ["p_kurum", "İzin: kurum paylaşılsın"],
  ["p_eposta", "İzin: e-posta paylaşılsın"], ["p_telefon", "İzin: telefon paylaşılsın"],
];
// Form cevabı: evet, hayır, x, 1, 0 gibi. Boşsa karar yok sayılır.
function evetHayir(v) {
  const s = kucuk(v).trim();
  if (!s) return undefined;
  if (/^(evet|e|yes|y|x|1|true|var|onay|onaylıyorum|paylaşılsın|✓|✔)/.test(s)) return true;
  if (/^(hayır|hayir|h|no|n|0|false|yok|paylaşılmasın|istemiyorum)/.test(s)) return false;
  return undefined;
}
function basliktanTahmin(b) {
  const s = kucuk(b).replace(/[^a-zçğıöşü ]/g, "").trim();
  if (/(paylaş|izin|izni|onay|görünsün|yer alsın)/.test(s)) {
    if (/(posta|mail)/.test(s)) return "p_eposta";
    if (/(telefon|tel|gsm|cep)/.test(s)) return "p_telefon";
    if (/(kurum|kuruluş)/.test(s)) return "p_kurum";
    if (/(unvan|ünvan)/.test(s)) return "p_unvan";
  }
  if (/^(ad ?soyad|adı ?soyadı|isim ?soyisim|katılımcı|ad soyadı)/.test(s)) return "adsoyad";
  if (/^(soyad|soyadı|soyisim)/.test(s)) return "soyad";
  if (/^(ad|adı|isim|ismi)$/.test(s)) return "ad";
  if (/(unvan|ünvan|görev|title)/.test(s)) return "unvan";
  if (/(kurum|kuruluş|üniversite|firma|şirket|organizasyon|bölüm)/.test(s)) return "kurum";
  if (/(posta|mail)/.test(s)) return "eposta";
  if (/(telefon|tel|gsm|cep)/.test(s)) return "telefon";
  if (/(kategori|tür|tip|katılım|rol)/.test(s)) return "kategori";
  return "";
}
function yapistirPenceresi() {
  pencereAc(`
    <div class="pen-bas"><h2>Excel'den yapıştır</h2><p>Excel'de başlık satırıyla birlikte hücreleri seçip kopyalayın, buraya yapıştırın.</p></div>
    <div class="pen-ic"><textarea class="yapistir" id="yapistirAlan" placeholder="Ad	Soyad	Kurum	E-posta" aria-label="Yapıştırılan tablo"></textarea></div>
    <div class="pen-alt"><button class="tus" type="button" data-kapat>Vazgeç</button><button class="tus ana" type="button" id="yapistirDevam">Devam</button></div>`);
  $("#yapistirAlan").focus();
  $("#yapistirDevam").onclick = () => {
    const satirlar = Tablo.csvOku($("#yapistirAlan").value);
    if (satirlar.length < 2) { bildir("En az bir başlık satırı ve bir kişi gerekli.", true); return; }
    eslemePenceresi(satirlar);
  };
}
async function dosyaAktar(f) {
  if (!f) return;
  try {
    const satirlar = await Tablo.dosyaOku(f);
    if (satirlar.length < 2) throw new Error("Dosyada başlık satırı ve en az bir kişi olmalı.");
    eslemePenceresi(satirlar, f.name);
  } catch (err) { bildir(err.message, true); }
}
$("#dosyaSec").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; dosyaAktar(f); };
function eslemePenceresi(satirlar, dosyaAdi) {
  const [baslik, ...veri] = satirlar;
  const tahmin = baslik.map(basliktanTahmin);
  const p = pencereAc(`
    <div class="pen-bas"><h2>Sütunları eşle</h2><p>${dosyaAdi ? h(dosyaAdi) + " içinde " : ""}${sayi(veri.length)} kişi bulundu. Her sütunun karşılığını kontrol edin.</p></div>
    <div class="pen-ic">
      <table class="esle"><thead><tr><th>Dosyadaki başlık</th><th>İlk satır</th><th style="width:220px">Karşılığı</th></tr></thead><tbody>
      ${baslik.map((b, i) => `<tr><td>${h(b || "Başlıksız")}</td><td class="ornek">${h(veri[0]?.[i] || "")}</td>
        <td><select data-sutun="${i}" aria-label="${h(b)} karşılığı">${ESLE.map(([d, a]) => `<option value="${d}"${d === tahmin[i] ? " selected" : ""}>${a}</option>`).join("")}</select></td></tr>`).join("")}
      </tbody></table>
      ${D.kisiler.length ? `<label class="secim"><input type="checkbox" id="degistir">Mevcut ${sayi(D.kisiler.length)} kişiyi silip yerine bu listeyi koy</label>` : ""}
      <p class="not-yazi">Listede olmayan kategori adları yeni kategori olarak eklenir. Kategori sütunu yoksa herkes ${h(D.kategoriler[0]?.ad || "Katılımcı")} olur. İzin sütunlarında "Evet" ya da "Hayır" beklenir, boş bırakılanlarda kart ayarındaki varsayılan geçerli olur.</p>
    </div>
    <div class="pen-alt"><button class="tus" type="button" data-kapat>Vazgeç</button><button class="tus ana" type="button" id="aktar">${sayi(veri.length)} kişiyi aktar</button></div>`);
  $("#aktar").onclick = () => {
    const es = {};
    $$("[data-sutun]", p).forEach((s) => { if (s.value) es[s.value] = +s.dataset.sutun; });
    if (es.adsoyad === undefined && es.ad === undefined) { bildir("Ad ya da Ad soyad sütununu seçin.", true); return; }
    if ($("#degistir", p)?.checked) { D.kisiler = []; D.sonNo = 0; }
    let eklenen = 0;
    for (const r of veri) {
      const al = (a) => (es[a] !== undefined ? (r[es[a]] || "").trim() : "");
      let ad = al("ad"), soyad = al("soyad");
      if (es.adsoyad !== undefined) {
        const parca = al("adsoyad").split(/\s+/).filter(Boolean);
        soyad = soyad || (parca.length > 1 ? parca.pop() : "");
        ad = ad || parca.join(" ");
      }
      if (!ad && !soyad) continue;
      let katId = D.kategoriler[0]?.id || "";
      const katAd = al("kategori");
      if (katAd) {
        let c = D.kategoriler.find((x) => kucuk(x.ad) === kucuk(katAd));
        if (!c) {
          c = { id: "k" + Date.now().toString(36) + D.kategoriler.length, ad: katAd, renk: RENKLER[D.kategoriler.length % RENKLER.length] };
          D.kategoriler.push(c);
        }
        katId = c.id;
      }
      const paylas = {};
      for (const a of ["unvan", "kurum", "eposta", "telefon"]) {
        const v = evetHayir(al("p_" + a));
        if (v !== undefined) paylas[a] = v;
      }
      D.kisiler.push({ kod: yeniKod(), ad, soyad, unvan: al("unvan"), kurum: al("kurum"), eposta: al("eposta"), telefon: al("telefon"), kategori: katId, girisler: [], paylas });
      eklenen++;
    }
    kaydet(); p.close();
    G.gorunum = "kisi"; G.kaynak = "tum"; ciz();
    bildir(`${sayi(eklenen)} kişi aktarıldı.`);
  };
}
// Pencereye dosya sürüklenince bırakma alanı belirir.
let surukSay = 0;
addEventListener("dragenter", (e) => { if (e.dataTransfer?.types.includes("Files")) { surukSay++; document.body.classList.add("surukleniyor"); } });
addEventListener("dragleave", () => { if (--surukSay <= 0) { surukSay = 0; document.body.classList.remove("surukleniyor"); } });
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", (e) => {
  e.preventDefault(); surukSay = 0; document.body.classList.remove("surukleniyor");
  const f = e.dataTransfer.files[0];
  if (!f) return;
  if (/\.json$/i.test(f.name)) yedekYukle(f); else dosyaAktar(f);
});

function ornekVeri() {
  const adlar = [["Ayşe", "Yılmaz", "Prof. Dr."], ["Mehmet", "Kaya", "Doç. Dr."], ["Zeynep", "Demir", "Dr. Öğr. Üyesi"], ["Ali", "Şahin", "Arş. Gör."], ["Elif", "Çelik", "Uzman"], ["Mustafa", "Öztürk", "Prof. Dr."], ["Fatma", "Arslan", "Doç. Dr."], ["Hasan", "Doğan", "Mühendis"], ["Selin", "Koç", "Yüksek Lisans Öğrencisi"], ["Burak", "Aydın", "Dr."], ["Gülşen Nur", "Karaağaçlıoğlu", "Prof. Dr."], ["Emre", "Yıldız", "Arş. Gör."]];
  const kurumlar = ["Ankara Üniversitesi Ziraat Fakültesi", "Hacettepe Üniversitesi", "Orta Doğu Teknik Üniversitesi", "Ege Üniversitesi", "Örnek Teknoloji A.Ş."];
  const kat = ["konusmaci", "katilimci", "katilimci", "katilimci", "gorevli"];
  const ascii = (s) => kucuk(s).replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u").replace(/\s/g, "");
  adlar.forEach(([ad, soyad, unvan], i) => D.kisiler.push({
    kod: yeniKod(), ad, soyad, unvan, kurum: kurumlar[i % 5], eposta: `${ascii(ad)}.${ascii(soyad)}@ornek.edu.tr`,
    telefon: `0555 000 ${String(10 + i).padStart(2, "0")} ${String(20 + i)}`, kategori: D.kategoriler.some((c) => c.id === kat[i % 5]) ? kat[i % 5] : D.kategoriler[0].id, girisler: [],
    // Örnek izin cevapları: kimi telefonunu paylaşır, kimi hiçbir iletişim bilgisini paylaşmaz.
    paylas: i % 4 === 0 ? { eposta: true, telefon: true } : i % 4 === 3 ? { eposta: false, telefon: false } : { eposta: true, telefon: false },
  }));
  if (!D.kart.programUrl) D.kart.programUrl = "https://ornek-kongre.github.io/program/";
  if (D.kongre.ad === "Adsız kongre") D.kongre = { ...D.kongre, ad: "Ulusal Örnek Kongresi", alt: "12-14 Mart 2027, Ankara" };
  kaydet(); G.gorunum = "kisi"; G.kaynak = "tum"; ciz();
  bildir("12 örnek kişi eklendi. Dosya menüsünden silebilirsiniz.");
}

// ── görünüm: kartlar ───────────────────────────────────
const anahtar = (veri, acik, kapali) => `<label class="anahtar"><input type="checkbox" ${veri}${acik ? " checked" : ""}${kapali ? " disabled" : ""}><i></i></label>`;
function basilacak() { return D.kisiler.filter((k) => !G.basKat || k.kategori === G.basKat); }
function kartGorunum() {
  const c = D.kart, g = D.kongre;
  const liste = basilacak();
  $("#aracSag").innerHTML = `<button class="tus ana" type="button" id="aracYazdir" title="Yazdır (Ctrl+P)"${liste.length ? "" : " disabled"}>${sim("yazdir")}${sayi(liste.length)} kartı yazdır</button>`;
  $("#aracYazdir").onclick = () => yazdir(basilacak());
  const zayif = D.kategoriler.filter((k) => kontrast(k.renk) < 4.5).map((k) => k.ad);
  $("#govde").innerHTML = `<div class="kart-bolme">
    <div class="ayarlar" id="ayarlar">
      <section class="grup"><h3>Kongre</h3><div class="grup-ic">
        <label class="satir dikey"><span>Kongre adı</span><input type="text" data-kongre="ad" value="${h(g.ad)}"></label>
        <label class="satir dikey"><span>Alt satır</span><input type="text" data-kongre="alt" value="${h(g.alt)}" placeholder="Tarih ve yer"></label>
        <div class="satir"><div class="logo-kutu">${g.logo ? `<img src="${g.logo}" alt="Logo">` : "Logo yok"}</div>
          <div class="etk"><b>Logo</b><small>PNG ya da SVG, saydam zeminli</small></div>
          ${g.logo ? `<button class="tus" type="button" data-is="logoSil" title="Logoyu kaldır" aria-label="Logoyu kaldır">${sim("sil")}</button>` : ""}
          <button class="tus" type="button" data-is="logo">${g.logo ? "Değiştir" : "Seç"}</button></div>
      </div></section>
      <section class="grup"><h3>Kategoriler ve bant rengi</h3><div class="grup-ic">
        ${D.kategoriler.map((k, i) => `<div class="satir">
          <input type="color" class="renk-sec" data-renk="${i}" value="${k.renk}" aria-label="${h(k.ad)} rengi">
          <input type="text" class="kat-ad" data-katad="${i}" value="${h(k.ad)}" aria-label="Kategori adı">
          <span class="not-yazi" style="min-width:28px;text-align:right">${sayi(D.kisiler.filter((x) => x.kategori === k.id).length)}</span>
          <button class="tus" type="button" data-katsil="${i}" aria-label="${h(k.ad)} kategorisini sil" title="Sil"${D.kategoriler.length < 2 ? " disabled" : ""}>${sim("sil")}</button></div>`).join("")}
        ${zayif.length ? `<div class="uyari-yazi">${sim("uyari")}<span>${h(zayif.join(", "))} rengi çok açık, bant üstündeki beyaz yazı okunmaz.</span></div>` : ""}
        <div class="satir"><button class="tus-yazi" type="button" data-is="katEkle" style="padding:0">Kategori ekle</button></div>
      </div></section>
      <section class="grup"><h3>Kişiye özel karekod</h3><div class="grup-ic">
        <label class="satir dikey"><span>Başlık</span><input type="text" data-kartyazi="solBaslik" value="${h(c.solBaslik)}" placeholder="Kartvizit"></label>
        <div class="satir"><div class="etk"><b>İçerik</b><small>${c.qr === "vcard" ? "Okutan kişinin rehberine eklenir, girişte de okutulur" : "Yalnız girişte okutmak için"}</small></div>
          <div class="bolmeli" role="group" aria-label="QR içeriği"><button type="button" data-qr="vcard" aria-pressed="${c.qr === "vcard"}">Kartvizit</button><button type="button" data-qr="kod" aria-pressed="${c.qr === "kod"}">Yalnız kod</button></div></div>
        ${c.qr === "vcard" ? `<div class="satir ara-baslik"><small>Varsayılan. İzin cevabı gelmeyen kişiler için geçerli, kişi kendi izin cevabıyla bunu değiştirir.</small></div>` +
          [["unvan", "Unvan", ""], ["kurum", "Kurum", ""], ["eposta", "E-posta", ""], ["telefon", "Telefon", ""]].map(([a, ad, not]) =>
          `<div class="satir"><div class="etk"><b>${ad}</b>${not ? `<small>${not}</small>` : ""}</div>${anahtar(`data-qralan="${a}" aria-label="${ad} QR'a girsin"`, c.qrAlanlar[a])}</div>`).join("") : ""}
      </div></section>
      <section class="grup"><h3>Program karekodu</h3><div class="grup-ic">
        <div class="satir"><div class="etk"><b>Kartta göster</b><small>Herkeste aynıdır, program sayfasını açar</small></div>${anahtar('data-kart="programQr" aria-label="Program karekodu kartta görünsün"', c.programQr)}</div>
        ${c.programQr ? `<label class="satir dikey"><span>Başlık</span><input type="text" data-kartyazi="sagBaslik" value="${h(c.sagBaslik)}" placeholder="Program"></label>
        <label class="satir dikey"><span>Program sayfasının linki</span><input type="url" data-kartyazi="programUrl" value="${h(c.programUrl)}" placeholder="https://"></label>
        ${c.programUrl ? "" : `<div class="uyari-yazi">${sim("uyari")}<span>Link girilmeden basılan kartta program karekodu boş kalır.</span></div>`}
        <div class="satir ara-baslik"><small>Link kart basıldıktan sonra değişmemeli. Sayfanın içeriği her zaman güncellenebilir.</small></div>` : ""}
      </div></section>
      <section class="grup"><h3>Kartta görünenler</h3><div class="grup-ic">
        <div class="satir"><div class="etk"><b>Unvan</b></div>${anahtar('data-kart="unvanGoster" aria-label="Unvan kartta görünsün"', c.unvanGoster)}</div>
        <div class="satir"><div class="etk"><b>Kurum</b></div>${anahtar('data-kart="kurumGoster" aria-label="Kurum kartta görünsün"', c.kurumGoster)}</div>
        <div class="satir"><div class="etk"><b>Askı deliği işareti</b><small>Matbaanın delik açacağı yer</small></div>${anahtar('data-kart="delik" aria-label="Askı deliği işareti"', c.delik)}</div>
      </div></section>
      <section class="grup"><h3>Baskı</h3><div class="grup-ic">
        <div class="satir"><div class="etk"><b>Sayfa</b><small>${c.duzen === "a6" ? "Her sayfa bir kart" : "Ofis yazıcısında deneme"}</small></div>
          <div class="bolmeli" role="group" aria-label="Sayfa düzeni"><button type="button" data-duzen="a6" aria-pressed="${c.duzen === "a6"}">A6 matbaa</button><button type="button" data-duzen="a4" aria-pressed="${c.duzen === "a4"}">A4'e dört</button></div></div>
        <div class="satir"><div class="etk"><b>3 mm kesim payı</b><small>${c.duzen === "a4" ? "A4 düzeninde kullanılmaz" : `PDF sayfası ${c.kesim ? "111 x 154" : "105 x 148"} mm olur`}</small></div>${anahtar('data-kart="kesim" aria-label="Kesim payı"', c.kesim, c.duzen === "a4")}</div>
      </div></section>
      <section class="grup"><h3>Yerinde baskı etiketi</h3><div class="grup-ic">
        <div class="satir"><div class="etk"><b>Etiket ölçüsü</b><small>Boş karta yapıştırılacak alan, mm</small></div>
          <div class="olcu-gir"><input type="number" min="40" max="150" data-etiket="gen" value="${D.etiket.gen}" aria-label="Etiket genişliği mm"><span>x</span><input type="number" min="30" max="150" data-etiket="yuk" value="${D.etiket.yuk}" aria-label="Etiket yüksekliği mm"></div></div>
        <div class="satir"><div class="etk"><b>Kâğıt</b><small>${D.etiket.kagit === "a4" ? "Sayfadaki sıradaki etikete basar" : "Sayfa etiket boyutundadır"}</small></div>
          <div class="bolmeli" role="group" aria-label="Etiket kâğıdı"><button type="button" data-etkagit="etiket" aria-pressed="${D.etiket.kagit === "etiket"}">Etiket yazıcısı</button><button type="button" data-etkagit="a4" aria-pressed="${D.etiket.kagit === "a4"}">A4 etiket</button></div></div>
        ${D.etiket.kagit === "a4" ? `<div class="satir"><div class="etk"><b>Sayfadaki düzen</b><small>Sütun x satır</small></div>
          <div class="olcu-gir"><input type="number" min="1" max="6" data-etiket="sutun" value="${D.etiket.sutun}" aria-label="Sütun sayısı"><span>x</span><input type="number" min="1" max="12" data-etiket="satir" value="${D.etiket.satir}" aria-label="Satır sayısı"></div></div>
        <div class="satir"><div class="etk"><b>Kenar boşluğu</b><small>Üst ve sol, mm</small></div>
          <div class="olcu-gir"><input type="number" min="0" max="40" step="0.5" data-etiket="ust" value="${D.etiket.ust}" aria-label="Üst boşluk mm"><span>/</span><input type="number" min="0" max="40" step="0.5" data-etiket="sol" value="${D.etiket.sol}" aria-label="Sol boşluk mm"></div></div>
        <div class="satir"><div class="etk"><b>Sıradaki etiket</b><small>Her baskıda bir ilerler</small></div>
          <div class="olcu-gir"><input type="number" min="1" max="${D.etiket.sutun * D.etiket.satir}" data-etiket="yer" value="${D.etiket.yer}" aria-label="Sıradaki etiket"><span>/ ${D.etiket.sutun * D.etiket.satir}</span></div></div>` : ""}
        <div class="satir"><div class="etk"><b>Program karekodu</b><small>Etikette de yer alsın</small></div>${anahtar('data-etiketac="program" aria-label="Etikette program karekodu"', D.etiket.program, !c.programQr)}</div>
      </div></section>
      <p class="not-yazi" style="padding:0 4px">PDF için yazdır penceresinde hedefi "PDF olarak kaydet", kenar boşluğunu "Yok" seçin ve arka plan grafiklerini açın.</p>
    </div>
    <div class="sahne-bolme">
      <div class="sahne" id="sahne"></div>
      <div class="sahne-alt">
        <div class="gez">
          <button class="tus" type="button" data-kartgez="-1" aria-label="Önceki kart">${sim("sol")}</button>
          <b id="kartSira"></b>
          <button class="tus" type="button" data-kartgez="1" aria-label="Sonraki kart">${sim("sag")}</button>
          <span id="kartKisi" style="margin-left:8px"></span>
        </div>
        <div class="sag">
          <div class="bolmeli" role="group" aria-label="Önizleme"><button type="button" data-onizle="kart" aria-pressed="${G.onizleme === "kart"}">Kart</button><button type="button" data-onizle="etiket" aria-pressed="${G.onizleme === "etiket"}">Etiket</button></div>
          <span class="olcu">${G.onizleme === "etiket" ? `${D.etiket.gen} x ${D.etiket.yuk} mm etiket` : c.duzen === "a4" ? "A4, sayfaya dört kart" : c.kesim ? "111 x 154 mm, kesimle 105 x 148" : "105 x 148 mm"}</span>
          <select id="basKat" aria-label="Basılacak kategori"><option value="">Bütün kategoriler</option>${D.kategoriler.map((k) => `<option value="${k.id}"${G.basKat === k.id ? " selected" : ""}>${h(k.ad)}</option>`).join("")}</select>
        </div>
      </div>
    </div>
  </div>`;
  sahneCiz();
  const a = $("#ayarlar");
  a.oninput = (e) => {
    const t = e.target;
    if (t.dataset.kongre) { D.kongre[t.dataset.kongre] = t.value; $("#kongreAdi").textContent = D.kongre.ad; }
    else if (t.dataset.kartyazi) D.kart[t.dataset.kartyazi] = t.value.trim();
    else if (t.dataset.etiket) { const v = parseFloat(t.value); if (!(v >= 0)) return; D.etiket[t.dataset.etiket] = v; }
    else if (t.dataset.katad) D.kategoriler[+t.dataset.katad].ad = t.value;
    else if (t.dataset.renk) D.kategoriler[+t.dataset.renk].renk = t.value;
    else return;
    kaydet(); sahneCiz();
  };
  a.onchange = (e) => {
    const t = e.target;
    if (t.dataset.renk) kartGorunum();
    else if (t.dataset.kartyazi === "programUrl") kartGorunum();
    else if (t.dataset.etiket) { etiketDuzelt(); kaydet(); kartGorunum(); }
    else if (t.dataset.etiketac) { D.etiket[t.dataset.etiketac] = t.checked; kaydet(); sahneCiz(); }
    else if (t.dataset.kart) { D.kart[t.dataset.kart] = t.checked; kaydet(); kartGorunum(); }
    else if (t.dataset.qralan) { D.kart.qrAlanlar[t.dataset.qralan] = t.checked; kaydet(); sahneCiz(); }
  };
  a.onclick = (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.qr) { D.kart.qr = t.dataset.qr; kaydet(); kartGorunum(); }
    else if (t.dataset.etkagit) { D.etiket.kagit = t.dataset.etkagit; G.onizleme = "etiket"; kaydet(); kartGorunum(); }
    else if (t.dataset.duzen) { D.kart.duzen = t.dataset.duzen; kaydet(); kartGorunum(); }
    else if (t.dataset.katsil) {
      const i = +t.dataset.katsil, k = D.kategoriler[i];
      const kullanan = D.kisiler.filter((x) => x.kategori === k.id).length;
      if (kullanan && !confirm(`${kullanan} kişi ${k.ad} kategorisinde. Silinirse ${D.kategoriler[i ? 0 : 1].ad} kategorisine geçerler. Devam edilsin mi?`)) return;
      D.kategoriler.splice(i, 1);
      D.kisiler.forEach((x) => { if (x.kategori === k.id) x.kategori = D.kategoriler[0].id; });
      kaydet(); kartGorunum();
    }
  };
  $(".sahne-alt").onclick = (e) => {
    const o = e.target.closest("[data-onizle]");
    if (o) { G.onizleme = o.dataset.onizle; kartGorunum(); return; }
    const t = e.target.closest("[data-kartgez]"); if (!t) return;
    G.kartSira += +t.dataset.kartgez; sahneCiz();
  };
  $("#basKat").onchange = (e) => { G.basKat = e.target.value; G.kartSira = 0; kartGorunum(); };
}
function sahneCiz() {
  const l = basilacak();
  G.kartSira = l.length ? (G.kartSira + l.length) % l.length : 0;
  const k = l[G.kartSira] || ornekKisi();
  if (G.onizleme === "etiket") { $("#sahne").innerHTML = etiketHtml(k); adlariSigdir($("#sahne")); }
  else kartOnizle($("#sahne"), k);
  $("#kartSira").textContent = l.length ? `${sayi(G.kartSira + 1)} / ${sayi(l.length)}` : "Örnek";
  $("#kartKisi").textContent = l.length ? tamAd(k) : "Liste boş";
  $$("[data-kartgez]").forEach((b) => (b.disabled = l.length < 2));
}
function kontrast(hex) {
  const l = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05);
}
$("#logoSec").onchange = (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    if (f.type === "image/svg+xml") { D.kongre.logo = r.result; kaydet(); kartGorunum(); return; }
    // Bitmap logo, baskıya yetecek en uzun kenar 900 px'e indirilir.
    const img = new Image();
    img.onload = () => {
      const o = Math.min(1, 900 / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * o); cv.height = Math.round(img.height * o);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      D.kongre.logo = cv.toDataURL("image/png");
      kaydet(); kartGorunum();
    };
    img.src = r.result;
  };
  r.readAsDataURL(f);
};

// ── baskı ──────────────────────────────────────────────
function yazdir(kisiler) {
  if (!kisiler.length) { bildir("Basılacak kişi yok.", true); return; }
  const a4 = D.kart.duzen === "a4", kesim = !a4 && D.kart.kesim;
  const b = $("#baski");
  b.className = a4 ? "a4" : "";
  const adim = a4 ? 4 : 1, sayfalar = [];
  for (let i = 0; i < kisiler.length; i += adim) sayfalar.push(`<div class="sayfa">${kisiler.slice(i, i + adim).map((k) => yakaKarti(k, kesim)).join("")}</div>`);
  b.innerHTML = sayfalar.join("");
  let stil = $("#sayfaStili");
  if (!stil) { stil = document.createElement("style"); stil.id = "sayfaStili"; document.head.append(stil); }
  stil.textContent = a4 ? "@page { size: A4 portrait; margin: 0; }" : `@page { size: ${kesim ? "111mm 154mm" : "105mm 148mm"}; margin: 0; }`;
  b.style.cssText = "display:block;position:fixed;left:-10000px;top:0";
  document.fonts.ready.then(() => { adlariSigdir(b); b.style.cssText = ""; window.print(); });
}
function etiketDuzelt() {
  const e = D.etiket;
  e.gen = Math.min(150, Math.max(40, e.gen || 90)); e.yuk = Math.min(150, Math.max(30, e.yuk || 60));
  e.sutun = Math.max(1, Math.round(e.sutun) || 1); e.satir = Math.max(1, Math.round(e.satir) || 1);
  e.yer = Math.min(e.sutun * e.satir, Math.max(1, Math.round(e.yer) || 1));
}
// Tek kişinin etiketini basar. A4 etiket kâğıdında sıradaki boş etikete yerleşir.
function etiketBas(k) {
  etiketDuzelt();
  const e = D.etiket, b = $("#baski"), a4 = e.kagit === "a4";
  let konum = "";
  if (a4) {
    const i = e.yer - 1, s = i % e.sutun, r = Math.floor(i / e.sutun);
    const araX = e.sutun > 1 ? (210 - 2 * e.sol - e.sutun * e.gen) / (e.sutun - 1) : 0;
    const araY = e.satir > 1 ? (297 - 2 * e.ust - e.satir * e.yuk) / (e.satir - 1) : 0;
    konum = `position:absolute;left:${e.sol + s * (e.gen + Math.max(0, araX))}mm;top:${e.ust + r * (e.yuk + Math.max(0, araY))}mm`;
  }
  b.className = "etiket" + (a4 ? " a4" : "");
  b.innerHTML = `<div class="sayfa"${a4 ? ' style="position:relative;width:210mm;height:297mm"' : ""}><div style="${konum}">${etiketHtml(k)}</div></div>`;
  let stil = $("#sayfaStili");
  if (!stil) { stil = document.createElement("style"); stil.id = "sayfaStili"; document.head.append(stil); }
  stil.textContent = a4 ? "@page { size: A4 portrait; margin: 0; }" : `@page { size: ${e.gen}mm ${e.yuk}mm; margin: 0; }`;
  b.style.cssText = "display:block;position:fixed;left:-10000px;top:0";
  document.fonts.ready.then(() => {
    adlariSigdir(b); b.style.cssText = ""; window.print();
    if (a4) { e.yer = (e.yer % (e.sutun * e.satir)) + 1; kaydet(); if (G.gorunum === "kart") kartGorunum(); }
  });
}

// ── görünüm: giriş masası ──────────────────────────────
let sonSonuc = null, kamera = null;
function girisGorunum() {
  $("#aracSag").innerHTML = `
    <button class="atus" type="button" data-is="yerinde" aria-label="Yerinde kayıt">${sim("etiket")}<span>Yerinde kayıt</span></button>
    <button class="atus" type="button" id="kamTus" aria-label="${kamera ? "Kamerayı kapat" : "Kamerayla okut"}">${sim("kamera")}<span>${kamera ? "Kamerayı kapat" : "Kamerayla okut"}</span></button>`;
  $("#kamTus").onclick = () => (kamera ? kameraKapat() : kameraAc());
  const top = D.kisiler.length, gelen = gelenSay();
  const oran = top ? Math.round((gelen / top) * 100) : 0;
  const kayit = D.kisiler.flatMap((k) => k.girisler.map((g) => ({ k, g, tekrar: girisi(k, g.o) !== g }))).sort((a, b) => b.g.t.localeCompare(a.g.t));
  $("#govde").innerHTML = `<div class="giris-bolme">
    <section class="okuma">
      <div class="okuma-bas">
        <div><h2>${h(aktif().ad)} girişi</h2><p>Kartın ${h(D.kart.solBaslik.toLocaleLowerCase("tr-TR"))} karekodunu okutun ya da kodu yazıp Enter'a basın.</p></div>
        <div class="oturum-sec"><div class="bolmeli" role="group" aria-label="Oturum">${D.oturumlar.map((o) => `<button type="button" data-oturum="${o.id}" aria-pressed="${o.id === D.aktifOturum}">${h(o.ad)}</button>`).join("")}</div></div>
      </div>
      <form class="okuyucu" id="okuForm">
        <input id="okuGirdi" autocomplete="off" spellcheck="false" placeholder="YK0001" aria-label="Okutulan kod">
        <button class="tus ana" type="submit">Kaydet</button>
      </form>
      <div class="hazir"><span class="nokta"></span>Okuyucu hazır. El okuyucusu bu kutuya klavye gibi yazar.</div>
      ${kamera ? `<div class="kamera"><video id="kamVideo" playsinline muted></video><div class="cerceve"></div></div>` : ""}
      <div id="sonucAlan">${sonucHtml()}</div>
      <table class="ozet">
        <thead><tr><th>${h(aktif().ad)} oturumu</th><th>Geldi</th><th>Bekleniyor</th><th>Toplam</th><th>Oran</th></tr></thead>
        <tbody>${D.kategoriler.map((c) => {
          const t = D.kisiler.filter((k) => k.kategori === c.id), g = t.filter((k) => girisi(k)).length;
          return `<tr><td><span class="kat" style="--k:${c.renk}"><i></i>${h(c.ad)}</span></td><td>${sayi(g)}</td><td>${sayi(t.length - g)}</td><td>${sayi(t.length)}</td><td>%${t.length ? Math.round((g / t.length) * 100) : 0}</td></tr>`;
        }).join("")}</tbody>
        <tfoot><tr><td>Toplam</td><td>${sayi(gelen)}</td><td>${sayi(top - gelen)}</td><td>${sayi(top)}</td><td>%${oran}</td></tr></tfoot>
      </table>
    </section>
    <aside class="kayit">
      <div class="kayit-bas"><h3>Okutma kaydı</h3>${kayit.length ? `<button class="tus-yazi" type="button" data-is="geriAl">Sonuncuyu geri al</button>` : ""}</div>
      <ul>${kayit.slice(0, 200).map(({ k, g, tekrar }) => `<li><span class="saat">${saat(g.t)}<em>${h(oturum(g.o).ad)}</em></span><span><b>${h(tamAd(k))}</b><small>${tekrar ? "Tekrar okutuldu" : h(g.m && !/^(Bu bilgisayar|Elle)$/.test(g.m) ? `${g.m}, ${k.kurum || kategori(k.kategori).ad}` : k.kurum || kategori(k.kategori).ad)}</small></span><i style="--k:${kategori(k.kategori).renk}" title="${h(kategori(k.kategori).ad)}"></i></li>`).join("") || `<li class="bos">Henüz okutma yok.</li>`}</ul>
    </aside>
  </div>`;
  $(".oturum-sec").onclick = (e) => {
    const b = e.target.closest("[data-oturum]"); if (!b || b.dataset.oturum === D.aktifOturum) return;
    D.aktifOturum = b.dataset.oturum; sonSonuc = null; kaydet(); girisGorunum();
    bildir(`${aktif().ad} oturumuna geçildi. Girişler bu oturuma sayılır.`);
  };
  $("#sonucAlan").onclick = (e) => { if (e.target.closest("[data-yerinde]")) kisiPenceresi(true); };
  const girdi = $("#okuGirdi");
  girdi.focus();
  $("#okuForm").onsubmit = (e) => { e.preventDefault(); okut(girdi.value); };
  if (kamera) { $("#kamVideo").srcObject = kamera.akis; $("#kamVideo").play(); }
}
function sonucHtml() {
  if (!sonSonuc) return `<div class="sonuc"><p class="ust-yazi">${sim("tara")}Okutma bekleniyor</p><div class="sonuc-ic"><h3>&nbsp;</h3><p>Okutulan kartın sahibi burada görünür.</p></div></div>`;
  const { tur, k, metin, once, yeni } = sonSonuc;
  if (tur === "hata") return `<div class="sonuc hata"><p class="ust-yazi">${sim("carpi")}Kayıt bulunamadı</p><div class="sonuc-ic"><h3>${h(metin)}</h3><p>Bu kod listede yok. Kişi listede değilse yerinde kayıt yapın.</p>
    <button class="tus" type="button" data-yerinde>${sim("etiket")}Yerinde kayıt</button></div></div>`;
  if (tur === "program") return `<div class="sonuc dikkat"><p class="ust-yazi">${sim("uyari")}Program karekodu okutuldu</p><div class="sonuc-ic"><h3>${h(D.kart.solBaslik)} karekodunu okutun</h3><p>Girişi kartın ${D.kart.programQr ? "solundaki" : "üstündeki"}, kayıt kodu yazan karekod kaydeder.</p></div></div>`;
  const kat = kategori(k.kategori);
  return `<div class="sonuc ${tur}"><p class="ust-yazi">${sim(tur === "iyi" ? "onay" : "uyari")}${tur === "iyi" ? (yeni ? "Yerinde kayıt yapıldı" : `${h(aktif().ad)} girişi kaydedildi`) : `${h(aktif().ad)} oturumuna daha önce girdi, ${saat(once)}`}</p><div class="sonuc-ic">
    <h3>${h(tamAd(k))}</h3><p>${h([k.unvan, k.kurum].filter(Boolean).join(", "))}${k.unvan || k.kurum ? ". " : ""}${h(kat.ad)}</p></div></div>`;
}
function okut(metin, masa = "Bu bilgisayar") {
  metin = (metin || "").trim();
  if (!metin) return;
  const kod = kodBul(metin);
  const k = kod && D.kisiler.find((x) => x.kod === kod);
  if (!kod && (/^https?:\/\//i.test(metin) || (D.kart.programUrl && metin === D.kart.programUrl))) { sonSonuc = { tur: "program" }; ses(false); }
  else if (!k) { sonSonuc = { tur: "hata", metin: kod || metin.slice(0, 40) }; ses(false); }
  else {
    const once = girisi(k)?.t;
    girisEkle(k, masa);
    kaydet();
    sonSonuc = once ? { tur: "dikkat", k, once } : { tur: "iyi", k };
    ses(!once);
  }
  if (G.gorunum === "giris") girisGorunum();
}
let sesBag;
function ses(iyi) {
  try {
    sesBag = sesBag || new AudioContext();
    const o = sesBag.createOscillator(), g = sesBag.createGain();
    o.frequency.value = iyi ? 880 : 300; g.gain.value = 0.08;
    o.connect(g).connect(sesBag.destination);
    o.start(); o.stop(sesBag.currentTime + (iyi ? 0.12 : 0.35));
  } catch { /* ses yoksa sessiz geç */ }
}
async function kameraAc() {
  try {
    const akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
    kamera = { akis, son: "", sonZaman: 0, cv: document.createElement("canvas") };
    girisGorunum();
    document.querySelector(".okuma .kamera")?.scrollIntoView({ block: "start", behavior: "smooth" });
    kameraDongu();
  } catch { bildir("Kamera açılamadı. Tarayıcının kamera iznini kontrol edin.", true); }
}
function kameraKapat(sessiz) {
  if (!kamera) return;
  kamera.akis.getTracks().forEach((t) => t.stop());
  kamera = null;
  if (!sessiz && G.gorunum === "giris") girisGorunum();
}
function kameraDongu() {
  if (!kamera) return;
  const v = $("#kamVideo");
  if (v && v.readyState >= 2) {
    const cv = kamera.cv, o = Math.min(1, 640 / v.videoWidth);
    cv.width = v.videoWidth * o; cv.height = v.videoHeight * o;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(v, 0, 0, cv.width, cv.height);
    const s = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: "dontInvert" });
    const simdi = Date.now();
    // Aynı kart çerçevede dururken tekrar sayılmasın: 4 saniye bekle.
    if (s && s.data && (s.data !== kamera.son || simdi - kamera.sonZaman > 4000)) {
      kamera.son = s.data; kamera.sonZaman = simdi;
      okut(s.data);
    }
  }
  setTimeout(() => requestAnimationFrame(kameraDongu), 150);
}

// ── ortak veritabanı ve masalar ────────────────────────
// Her giriş bir kimlik (uid) taşır: telefondan, buluttan ya da bu bilgisayardan gelse de bir kez sayılır.
function girisEkle(k, masa) {
  const g = { t: new Date().toISOString(), o: D.aktifOturum, m: masa, uid: Senkron.uid() };
  k.girisler.push(g);
  if (Senkron.ayarli()) Senkron.ekle({ uid: g.uid, kod: k.kod, zaman: g.t, oturum: g.o, masa: masa === "Bu bilgisayar" ? "Panel" : masa });
  return g;
}
function silindi(g) { if (g?.uid && !D.silinen.includes(g.uid)) D.silinen.push(g.uid); }
function birlestir(l) {
  // Henüz girişi olmayan yeni panel buluttaki son sıfırlamaya uyar, eski prova kayıtlarını saymaz.
  if (!D.sifir && !D.kisiler.some((k) => k.girisler.length)) {
    const son = l.filter((r) => r.kod === Senkron.SIFIR).pop();
    if (son) { D.sifir = { uid: son.uid, zaman: son.zaman, id: son.id }; kaydet(); }
  }
  // Panelin kendi sıfırlama işareti buluttan dönünce sıra numarası öğrenilir.
  const isaret = D.sifir && l.find((r) => r.uid === D.sifir.uid);
  if (isaret && D.sifir.id !== isaret.id) { D.sifir.id = isaret.id; kaydet(); }
  l = l.filter((r) => r.kod !== Senkron.SIFIR && !Senkron.eski(D.sifir, r));
  const bilinen = new Set(D.silinen);
  for (const k of D.kisiler) for (const g of k.girisler) if (g.uid) bilinen.add(g.uid);
  const kodla = new Map(D.kisiler.map((k) => [k.kod, k]));
  let yeni = 0;
  const ekle = (r) => {
    const k = kodla.get(r.kod);
    if (!k) return false;
    k.girisler.push({ t: new Date(r.zaman).toISOString(), o: r.oturum, m: r.masa || "Masa", uid: r.uid });
    yeni++; return true;
  };
  // Önce eşleşmeyenler: o kişi sonradan eklenmiş olabilir.
  D.eslesmeyen = D.eslesmeyen.filter((r) => !ekle(r));
  for (const r of l) {
    if (bilinen.has(r.uid)) continue;
    bilinen.add(r.uid);
    if (!ekle(r)) D.eslesmeyen.push({ uid: r.uid, kod: r.kod, zaman: r.zaman, oturum: r.oturum, masa: r.masa });
  }
  if (!yeni) return durumCiz();
  kaydet();
  if (G.gorunum === "giris") {
    // Görevli o sırada kod yazıyorsa yazdığı kaybolmasın.
    const g = $("#okuGirdi"), deger = g?.value || "", odak = document.activeElement === g;
    girisGorunum();
    const y = $("#okuGirdi"); if (y) { y.value = deger; if (!odak) y.blur(); }
  } else if (G.gorunum === "kisi") { listeCiz(); kenarCiz(); denetciCiz(); }
}
function baglantiBaslat() {
  Senkron.kur(D.baglanti.url ? D.baglanti : null);
  if (D.baglanti.url) Senkron.baslat(birlestir, 2500); else Senkron.durdur();
  durumCiz();
}
Senkron.dinle(() => durumCiz());
const masaAdresi = () => location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "") + "masa.html";
function masaLinki(ad) {
  const p = new URLSearchParams({ u: D.baglanti.url, a: D.baglanti.anahtar, m: ad, k: D.kongre.ad, s: D.kart.solBaslik, o: D.oturumlar.map((o) => `${o.id}:${o.ad}`).join(";") });
  return masaAdresi() + "#" + p;
}
function baglantiPenceresi() {
  const b = D.baglanti, d = Senkron.durum;
  const guvensiz = location.protocol !== "https:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const masalar = D.masalar || ["Masa 1", "Masa 2", "Masa 3", "Masa 4"];
  const p = pencereAc(`
    <div class="pen-bas"><h2>Bağlantı ve masalar</h2><p>Telefonlar okuttukları girişleri bu veritabanına yazar, panel her birkaç saniyede bir çeker.</p></div>
    <div class="pen-ic">
      <form class="form" id="bagForm">
        <label class="genis">Veritabanı adresi<input name="url" type="url" value="${h(b.url)}" placeholder="https://xxxx.supabase.co" autocomplete="off"></label>
        <label class="genis">Anahtar (anon)<input name="anahtar" value="${h(b.anahtar)}" autocomplete="off" spellcheck="false"></label>
      </form>
      <p class="bag-durum ${d.bagli ? "iyi" : d.bagli === false ? "hata" : ""}">${!b.url ? "Bağlantı yok. Girişler yalnız bu bilgisayarda tutuluyor." : d.bagli ? `Bağlı. ${d.bekleyen ? `${d.bekleyen} kayıt gönderiliyor.` : "Bekleyen kayıt yok."}` : d.bagli === false ? `Bağlanamadı: ${h(d.hata)}` : "Bağlanıyor"}</p>
      ${b.url ? `<h3 class="pen-ara">Masa karekodları</h3>
      <p class="not-yazi">Görevli telefonun kamerasıyla okutur, giriş sayfası o masa için ayarlı açılır. Karekod veritabanı anahtarını taşır, yalnız görevlilere gösterin.</p>
      ${guvensiz ? `<div class="uyari-yazi">${sim("uyari")}<span>Panel şu an güvenli olmayan bir adresten açık. Telefon kamerası yalnız https adreste çalışır, paneli GitHub adresinden açın.</span></div>` : ""}
      <div class="masa-qr" style="--sutun:${masalar.length === 4 ? 2 : 3}">${masalar.map((m, i) => `<div><div class="qr-kutu">${qrSvg(masaLinki(m))}</div><input value="${h(m)}" data-masaad="${i}" aria-label="Masa adı"><button class="tus-yazi" type="button" data-kopyala="${i}">Linki kopyala</button></div>`).join("")}</div>
      <div><button class="tus" type="button" id="masaEkle">Masa ekle</button></div>` : ""}
      <h3 class="pen-ara">Yerel kopya</h3>
      <p class="not-yazi">${yerelKopya.tutamac ? `Her değişiklik <b>${h(yerelKopya.tutamac.name)}</b> dosyasına da yazılıyor${yerelKopya.son ? `, son yazma ${yerelKopya.son.toLocaleTimeString("tr-TR")}` : ""}.` : "Bulutun yanında bu bilgisayarın diskinde de bir kopya tutmak için dosya seçin. Sayfa yenilenince yeniden seçilmesi gerekir."}</p>
      <div><button class="tus" type="button" id="yerelSec">${sim("yedek")}${yerelKopya.tutamac ? "Başka dosya seç" : "Kopya dosyası seç"}</button></div>
    </div>
    <div class="pen-alt">${b.url ? `<button class="tus tehlike" type="button" id="bagKes">Bağlantıyı kes</button><span style="flex:1"></span>` : ""}<button class="tus" type="button" data-kapat>Kapat</button><button class="tus ana" type="submit" form="bagForm">${b.url ? "Kaydet" : "Bağlan"}</button></div>`);
  $("#bagForm").onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    D.baglanti = { url: f.url.trim(), anahtar: f.anahtar.trim() };
    kaydet(); baglantiBaslat();
    setTimeout(baglantiPenceresi, 900);
  };
  $("#bagKes")?.addEventListener("click", () => {
    if (!confirm("Bağlantı kesilsin mi? Telefonların gönderdiği yeni girişler bu panele gelmez.")) return;
    D.baglanti = { url: "", anahtar: "" }; kaydet(); baglantiBaslat(); baglantiPenceresi();
  });
  $("#masaEkle")?.addEventListener("click", () => { D.masalar = [...masalar, `Masa ${masalar.length + 1}`]; kaydet(); baglantiPenceresi(); });
  $("#yerelSec").onclick = async () => { await yerelKopyaSec(); baglantiPenceresi(); };
  p.querySelector(".masa-qr")?.addEventListener("change", (e) => {
    const i = e.target.dataset.masaad; if (i === undefined) return;
    D.masalar = masalar.map((m, j) => (j === +i ? e.target.value.trim() || m : m)); kaydet(); baglantiPenceresi();
  });
  p.querySelector(".masa-qr")?.addEventListener("click", async (e) => {
    const i = e.target.dataset.kopyala; if (i === undefined) return;
    try { await navigator.clipboard.writeText(masaLinki(masalar[+i])); bildir(`${masalar[+i]} linki kopyalandı.`); }
    catch { bildir("Kopyalanamadı.", true); }
  });
}

// Diskte kopya: tarayıcı seçilen dosyaya her değişiklikten sonra yazar (Edge ve Chrome).
const yerelKopya = { tutamac: null, son: null, zaman: null, hata: "" };
async function yerelKopyaSec() {
  if (!window.showSaveFilePicker) { bildir("Bu tarayıcı dosyaya yazamıyor. Edge ya da Chrome kullanın, ya da Dosya menüsünden yedek alın.", true); return; }
  try {
    yerelKopya.tutamac = await showSaveFilePicker({ suggestedName: `kongre-kayit-${bugun()}.json`, types: [{ description: "Kongre kaydı", accept: { "application/json": [".json"] } }] });
    await yerelYaz();
  } catch (e) { if (e.name !== "AbortError") bildir("Dosya seçilemedi.", true); }
}
async function yerelYaz() {
  if (!yerelKopya.tutamac) return;
  try {
    const w = await yerelKopya.tutamac.createWritable();
    await w.write(JSON.stringify(D, null, 1)); await w.close();
    yerelKopya.son = new Date(); yerelKopya.hata = "";
  } catch { yerelKopya.hata = "yazılamadı"; }
  durumCiz();
}
function yerelPlanla() { clearTimeout(yerelKopya.zaman); yerelKopya.zaman = setTimeout(yerelYaz, 1500); }

// ── dosya işleri ───────────────────────────────────────
const bugun = () => new Date().toISOString().slice(0, 10);
const csvYap = (satirlar) => "﻿" + satirlar.map((r) => r.map((x) => { x = String(x ?? ""); return /[";\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; }).join(";")).join("\r\n");
function indir(ad, icerik, tur = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([icerik], { type: tur }));
  a.download = ad; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function yedekYukle(f) {
  try {
    const y = JSON.parse(await f.text());
    if (!Array.isArray(y.kisiler) || !Array.isArray(y.kategoriler)) throw 0;
    if (!confirm(`Yedekte ${y.kisiler.length} kişi var. Buradaki veri bununla değişsin mi?`)) return;
    D = durumuKur(y);
    G.secili = null; kaydet(); ciz(); baglantiBaslat(); bildir("Yedek yüklendi.");
  } catch { bildir("Bu dosya geçerli bir yedek değil.", true); }
}
$("#yedekSec").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) yedekYukle(f); };

const ISLER = {
  ice: () => $("#dosyaSec").click(),
  yapistir: yapistirPenceresi,
  yeni: () => kisiPenceresi(),
  yerinde: () => kisiPenceresi(true),
  baglanti: () => baglantiPenceresi(),
  ornek: ornekVeri,
  logo: () => $("#logoSec").click(),
  logoSil: () => { D.kongre.logo = ""; kaydet(); kartGorunum(); },
  katEkle: () => { D.kategoriler.push({ id: "k" + Date.now().toString(36), ad: "Yeni kategori", renk: RENKLER[D.kategoriler.length % RENKLER.length] }); kaydet(); kartGorunum(); },
  geriAl: () => {
    let son = null;
    for (const k of D.kisiler) for (const g of k.girisler) if (!son || g.t > son.g.t) son = { k, g };
    if (!son) return;
    son.k.girisler.splice(son.k.girisler.indexOf(son.g), 1);
    silindi(son.g);
    sonSonuc = null; kaydet(); girisGorunum(); bildir(`${tamAd(son.k)} için son okutma silindi.`);
  },
  yedekAl: () => indir(`kongre-yedek-${bugun()}.json`, JSON.stringify(D, null, 1), "application/json"),
  yedekYukle: () => $("#yedekSec").click(),
  listeVer: () => indir(`katilimcilar-${bugun()}.csv`, csvYap([["Kod", "Ad", "Soyad", "Unvan", "Kurum", "E-posta", "Telefon", "Kategori", ...D.oturumlar.map((o) => o.ad + " girişi"), "Yerinde kayıt"],
    ...D.kisiler.map((k) => [k.kod, k.ad, k.soyad, k.unvan, k.kurum, k.eposta, k.telefon, kategori(k.kategori).ad, ...D.oturumlar.map((o) => (girisi(k, o.id) ? saat(girisi(k, o.id).t) : "")), k.yerinde ? "Evet" : ""])])),
  girisVer: () => indir(`girisler-${bugun()}.csv`, csvYap([["Zaman", "Oturum", "Kod", "Ad soyad", "Kurum", "Kategori", "Okutan", "Tekrar"],
    ...D.kisiler.flatMap((k) => k.girisler.map((g) => [g.t, oturum(g.o).ad, k.kod, tamAd(k), k.kurum, kategori(k.kategori).ad, g.m || "", girisi(k, g.o) !== g ? "Evet" : ""]))
      .sort((a, b) => a[0].localeCompare(b[0])).map((r) => [gunSaat(r[0]), ...r.slice(1)])])),
  girisSil: () => {
    const bagli = Senkron.ayarli(), say = D.kisiler.reduce((n, k) => n + k.girisler.length, 0);
    if (!confirm(`${sayi(say)} giriş kaydı silinsin ve sayım sıfırdan başlasın mı? Katılımcı listesi kalır.${bagli ? " Bütün görevli telefonları da sıfırlanır." : ""} Önce yedek dosyası indirilir.`)) return;
    ISLER.yedekAl();
    D.kisiler.forEach((k) => { k.girisler.forEach(silindi); k.girisler = []; });
    D.eslesmeyen = []; sonSonuc = null;
    D.sifir = { uid: Senkron.uid(), zaman: new Date().toISOString() };
    kaydet();
    // Telefonlar bu işareti buluttan alınca kendi sayımlarını sıfırlar.
    if (bagli) Senkron.ekle({ uid: D.sifir.uid, kod: Senkron.SIFIR, zaman: D.sifir.zaman, oturum: D.oturumlar[0].id, masa: "Panel" });
    ciz(); bildir(bagli ? "Sayım sıfırlandı, telefonlar da sıfırlanıyor." : "Sayım sıfırlandı.");
  },
  hepsiSil: () => {
    if (!confirm(`${D.kisiler.length} katılımcı, kategoriler, logo ve giriş kayıtları silinsin mi? Bu geri alınamaz.`)) return;
    D = ilkDurum(); sonSonuc = null; G.secili = null; kaydet(); ciz(); baglantiBaslat(); bildir("Bütün veri silindi.");
  },
};

// ── Dosya menüsü ───────────────────────────────────────
const MENU = [
  ["ice", "yukle", "Liste içe al", "Ctrl+O"], ["yapistir", "pano", "Excel'den yapıştır"], ["yeni", "arti", "Yeni katılımcı", "Ctrl+N"],
  "-", ["baglanti", "bag", "Bağlantı ve masalar"], ["yedekAl", "yedek", "Yedek al"], ["yedekYukle", "geri", "Yedekten yükle"],
  "-", ["listeVer", "tablo", "Katılımcı listesini dışa ver"], ["girisVer", "saat", "Giriş kayıtlarını dışa ver"],
  "-", ["ornek", "ornek", "Örnek veri ekle"], ["girisSil", "geri", "Sayımı sıfırla (provadan sonra)", "", true], ["hepsiSil", "sil", "Her şeyi sil", "", true],
];
function menuAc() {
  const m = $("#menu"), t = $("#dosyaTus");
  m.innerHTML = MENU.map((x) => x === "-" ? "<hr>" :
    `<button type="button" role="menuitem" data-menu="${x[0]}"${x[4] ? ' class="tehlike"' : ""}>${sim(x[1])}<span>${x[2]}</span><span class="kisa">${x[3] || ""}</span></button>`).join("");
  const r = t.getBoundingClientRect();
  m.style.left = r.left + "px"; m.style.top = r.bottom + 4 + "px";
  m.hidden = false; t.setAttribute("aria-expanded", "true");
  m.querySelector("button").focus();
}
function menuKapat() { $("#menu").hidden = true; $("#dosyaTus").setAttribute("aria-expanded", "false"); }
$("#dosyaTus").onclick = (e) => { e.stopPropagation(); $("#menu").hidden ? menuAc() : menuKapat(); };
$("#menu").onclick = (e) => { const b = e.target.closest("[data-menu]"); if (!b) return; menuKapat(); ISLER[b.dataset.menu](); };
$("#menu").onkeydown = (e) => {
  const d = $$("#menu button"), i = d.indexOf(document.activeElement);
  if (e.key === "ArrowDown") { e.preventDefault(); d[(i + 1) % d.length].focus(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); d[(i - 1 + d.length) % d.length].focus(); }
};
document.addEventListener("mousedown", (e) => { if (!$("#menu").hidden && !e.target.closest("#menu, #dosyaTus")) menuKapat(); });

// ── kısayollar ─────────────────────────────────────────
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#menu").hidden) { menuKapat(); $("#dosyaTus").focus(); return; }
  if (!(e.ctrlKey || e.metaKey) || $("#pencere").open) return;
  const t = e.key.toLowerCase();
  if (["1", "2", "3"].includes(t)) { e.preventDefault(); gorunumAc(GORUNUMLER[+t - 1].id); }
  else if (t === "f" && G.gorunum === "kisi") { e.preventDefault(); $("#ara").focus(); $("#ara").select(); }
  else if (t === "n") { e.preventDefault(); kisiPenceresi(); }
  else if (t === "o") { e.preventDefault(); $("#dosyaSec").click(); }
  else if (t === "p") { e.preventDefault(); yazdir(G.gorunum === "kart" ? basilacak() : suzulmus()); }
});

ciz();
if (D.baglanti.url) baglantiBaslat();
// Sayfa bir kez açıldıktan sonra internetsiz de açılır.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
