// Okutmaları ortak veritabanına gönderir ve başkalarının okutmalarını çeker.
// Supabase (PostgREST) ile yerel_sunucu.py aynı adresleri konuşur: yalnız url değişir.
// İnternet yoksa kayıtlar bu cihazda kuyrukta bekler, bağlantı gelince gönderilir.
const Senkron = (() => {
  const KUYRUK = "kongre-kuyruk:" + location.pathname;
  const SURE = 8000;      // cevap vermeyen ağda bir istek en çok bu kadar bekler (ms)
  const PAKET = 100;      // bir istekte gönderilen en çok kayıt
  const GERI = 30;        // her çekişte son bu kadar kayıt yeniden istenir
  const SIFIR = "SIFIRLA"; // sayımı sıfırlayan işaret kaydının kodu
  let ayar = null;
  let dinleyici = () => {};
  let gorulenler = new Set();
  const durum = { bagli: null, bekleyen: 0, hata: "", sonId: 0, sonTemas: null };

  const oku = () => { try { return JSON.parse(localStorage.getItem(KUYRUK) || "[]"); } catch { return []; } };
  const yaz = (l) => { localStorage.setItem(KUYRUK, JSON.stringify(l)); durum.bekleyen = l.length; };
  durum.bekleyen = oku().length;
  const basliklar = () => ({ apikey: ayar.anahtar, Authorization: "Bearer " + ayar.anahtar, "Content-Type": "application/json" });
  // crypto.randomUUID güvenli olmayan adreste yok: zaman ve rastgele sayıdan kimlik.
  const uid = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);

  // Wi-Fi bağlı görünüp cevap vermezse istek kesilir, kayıt kuyrukta kalır ve yeniden denenir.
  // Gövde de süre içinde okunur: başlık gelip gövde takılırsa döngü durmasın.
  async function iste(yol, secenek, govdeOku) {
    const k = new AbortController(), z = setTimeout(() => k.abort(), SURE);
    try {
      const r = await fetch(ayar.url + yol, { ...secenek, headers: { ...basliklar(), ...secenek?.headers }, signal: k.signal, cache: "no-store" });
      if (!r.ok) throw new Error(`Sunucu cevabı ${r.status}`);
      return govdeOku ? await r.json() : null;
    } finally { clearTimeout(z); }
  }

  function kur(a) {
    ayar = a && a.url ? { url: String(a.url).trim().replace(/\/+$/, ""), anahtar: String(a.anahtar || "").trim() } : null;
    durum.bagli = null; durum.hata = ""; durum.sonId = 0; gorulenler = new Set();
  }
  function ekle(kayit) {
    const l = oku(); l.push(kayit); yaz(l);
    dinleyici(); gonder();
  }
  let gonderiyor = false;
  async function gonder() {
    if (!ayar || gonderiyor || !oku().length) return;
    gonderiyor = true;
    try {
      // Aynı kayıt iki kez giderse sunucu uid'den tanır ve yok sayar, yeniden denemek güvenlidir.
      for (let l = oku().slice(0, PAKET); l.length; l = oku().slice(0, PAKET)) {
        await iste("/rest/v1/okutmalar?on_conflict=uid", {
          method: "POST",
          headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
          body: JSON.stringify(l.map(({ uid, kod, zaman, oturum, masa }) => ({ uid, kod, zaman, oturum, masa }))),
        });
        const giden = new Set(l.map((k) => k.uid));
        yaz(oku().filter((k) => !giden.has(k.uid)));
        tamam();
      }
    } catch (e) { hata(e); }
    finally { gonderiyor = false; dinleyici(); }
  }
  // Aynı anda yazan telefonlarda küçük numaralı kayıt büyükten sonra görünür olabilir.
  // Bu yüzden son kayıtlar her seferinde yeniden istenir, bilinenler ayıklanır.
  async function cek() {
    if (!ayar) return [];
    const yeni = [], g = gorulenler;
    try {
      for (;;) {
        const l = await iste(`/rest/v1/okutmalar?select=id,uid,kod,zaman,oturum,masa&id=gt.${Math.max(0, durum.sonId - GERI)}&order=id.asc&limit=1000`, {}, true);
        if (g !== gorulenler) return []; // bu arada bağlantı ayarı değişti
        for (const r of l) {
          if (!g.has(r.uid)) { g.add(r.uid); yeni.push(r); }
          if (r.id > durum.sonId) durum.sonId = r.id;
        }
        if (l.length < 1000) break;
      }
      tamam();
      return yeni;
    } catch (e) { hata(e); return g === gorulenler ? yeni : []; }
    finally { dinleyici(); }
  }
  function tamam() { durum.bagli = true; durum.hata = ""; durum.sonTemas = new Date(); }
  function hata(e) { durum.bagli = false; durum.hata = e.name === "AbortError" ? "Ağ cevap vermiyor" : e.message === "Failed to fetch" ? "Sunucuya ulaşılamıyor" : e.message; }

  // Sıfırlamadan önceki kayıt mı? Sunucu sırası esas alınır. Telefon saati biraz geriyse
  // yeni kayıt kaybolmasın diye saate göre eleme yalnız 15 dakikadan eski kayıtta yapılır.
  function eski(sifir, r) {
    if (!sifir) return false;
    const fark = Date.parse(sifir.zaman) - Date.parse(r.zaman);
    if (sifir.id && r.id) return r.id <= sifir.id || fark > 15 * 60000;
    return fark > 0;
  }

  // Sürekli döngü: önce bekleyenleri gönder, sonra yenileri çek.
  let zamanlayici = null, tur = 0;
  function baslat(yeniler, ms = 2500) {
    durdur();
    const bu = tur;
    const don = async () => {
      try {
        await gonder();
        const l = await cek();
        if (bu !== tur) return;
        if (l.length) yeniler(l);
      } catch (e) { console.error(e); }
      if (bu === tur) zamanlayici = setTimeout(don, ms);
    };
    don();
  }
  function durdur() { tur++; clearTimeout(zamanlayici); zamanlayici = null; }
  addEventListener("online", () => gonder());

  return { kur, ekle, gonder, cek, baslat, durdur, uid, eski, SIFIR, durum, dinle: (f) => (dinleyici = f), ayarli: () => !!ayar, bekleyenler: oku };
})();
