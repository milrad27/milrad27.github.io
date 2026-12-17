// Okutmaları ortak veritabanına gönderir ve başkalarının okutmalarını çeker.
// Supabase (PostgREST) ile yerel_sunucu.py aynı adresleri konuşur: yalnız url değişir.
// İnternet yoksa kayıtlar bu cihazda kuyrukta bekler, bağlantı gelince gönderilir.
const Senkron = (() => {
  const KUYRUK = "kongre-kuyruk:" + location.pathname;
  let ayar = null;
  let dinleyici = () => {};
  const durum = { bagli: null, bekleyen: 0, hata: "", sonId: 0, sonTemas: null };

  const oku = () => { try { return JSON.parse(localStorage.getItem(KUYRUK) || "[]"); } catch { return []; } };
  const yaz = (l) => { localStorage.setItem(KUYRUK, JSON.stringify(l)); durum.bekleyen = l.length; };
  durum.bekleyen = oku().length;
  const basliklar = () => ({ apikey: ayar.anahtar, Authorization: "Bearer " + ayar.anahtar, "Content-Type": "application/json" });
  // crypto.randomUUID güvenli olmayan adreste yok: zaman ve rastgele sayıdan kimlik.
  const uid = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);

  function kur(a) {
    ayar = a && a.url ? { url: String(a.url).trim().replace(/\/+$/, ""), anahtar: String(a.anahtar || "").trim() } : null;
    durum.bagli = null; durum.hata = ""; durum.sonId = 0;
  }
  function ekle(kayit) {
    const l = oku(); l.push(kayit); yaz(l);
    dinleyici(); gonder();
  }
  let gonderiyor = false;
  async function gonder() {
    if (!ayar || gonderiyor) return;
    const l = oku();
    if (!l.length) return;
    gonderiyor = true;
    try {
      const r = await fetch(`${ayar.url}/rest/v1/okutmalar?on_conflict=uid`, {
        method: "POST",
        headers: { ...basliklar(), Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify(l.map(({ uid, kod, zaman, oturum, masa }) => ({ uid, kod, zaman, oturum, masa }))),
      });
      if (!r.ok) throw new Error(`Sunucu cevabı ${r.status}`);
      const giden = new Set(l.map((k) => k.uid));
      yaz(oku().filter((k) => !giden.has(k.uid)));
      tamam();
    } catch (e) { hata(e); }
    finally { gonderiyor = false; dinleyici(); }
  }
  async function cek() {
    if (!ayar) return [];
    try {
      const r = await fetch(`${ayar.url}/rest/v1/okutmalar?select=*&id=gt.${durum.sonId}&order=id.asc&limit=1000`, { headers: basliklar() });
      if (!r.ok) throw new Error(`Sunucu cevabı ${r.status}`);
      const l = await r.json();
      if (l.length) durum.sonId = l[l.length - 1].id;
      tamam();
      return l;
    } catch (e) { hata(e); return []; }
    finally { dinleyici(); }
  }
  function tamam() { durum.bagli = true; durum.hata = ""; durum.sonTemas = new Date(); }
  function hata(e) { durum.bagli = false; durum.hata = e.message === "Failed to fetch" ? "Sunucuya ulaşılamıyor" : e.message; }

  // Sürekli döngü: önce bekleyenleri gönder, sonra yenileri çek.
  let zamanlayici = null;
  function baslat(yeniler, ms = 2500) {
    durdur();
    const tur = async () => {
      await gonder();
      const l = await cek();
      if (l.length) yeniler(l);
      zamanlayici = setTimeout(tur, ms);
    };
    tur();
  }
  function durdur() { clearTimeout(zamanlayici); zamanlayici = null; }
  addEventListener("online", () => gonder());

  return { kur, ekle, gonder, cek, baslat, durdur, uid, durum, dinle: (f) => (dinleyici = f), ayarli: () => !!ayar, bekleyenler: oku };
})();
