/* Tablo okuma: Excel (.xlsx), CSV ve panodan yapıştırma.
   Dışarıdan kütüphane yok. xlsx bir zip arşividir: tarayıcının kendi
   DecompressionStream'i ile açılır, ilk sayfa satır satır okunur. */
"use strict";

const Tablo = (() => {
  // ── zip ──────────────────────────────────────────────
  async function zipAc(tampon) {
    const v = new DataView(tampon);
    let son = -1;
    for (let i = tampon.byteLength - 22; i >= Math.max(0, tampon.byteLength - 66000); i--) {
      if (v.getUint32(i, true) === 0x06054b50) { son = i; break; }
    }
    if (son < 0) throw new Error("Dosya bir Excel arşivi gibi görünmüyor.");
    const adet = v.getUint16(son + 10, true);
    let p = v.getUint32(son + 16, true);
    const dosyalar = {};
    const cozucu = new TextDecoder();
    for (let n = 0; n < adet; n++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const yontem = v.getUint16(p + 10, true);
      const sikisik = v.getUint32(p + 20, true);
      const adUz = v.getUint16(p + 28, true);
      const ekUz = v.getUint16(p + 30, true);
      const notUz = v.getUint16(p + 32, true);
      const yerel = v.getUint32(p + 42, true);
      const ad = cozucu.decode(new Uint8Array(tampon, p + 46, adUz));
      dosyalar[ad] = { yontem, sikisik, yerel };
      p += 46 + adUz + ekUz + notUz;
    }
    return async (ad) => {
      const d = dosyalar[ad];
      if (!d) return null;
      const yAd = v.getUint16(d.yerel + 26, true);
      const yEk = v.getUint16(d.yerel + 28, true);
      const bas = d.yerel + 30 + yAd + yEk;
      const ham = new Uint8Array(tampon, bas, d.sikisik);
      if (d.yontem === 0) return cozucu.decode(ham);
      const akis = new Blob([ham]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return await new Response(akis).text();
    };
  }

  function sutunNo(ref) {
    const m = /^([A-Z]+)/.exec(ref);
    let n = 0;
    for (const c of m[1]) n = n * 26 + (c.charCodeAt(0) - 64);
    return n - 1;
  }

  async function xlsxOku(tampon) {
    const oku = await zipAc(tampon);
    const xml = (s) => new DOMParser().parseFromString(s, "application/xml");
    const ortak = [];
    const ss = await oku("xl/sharedStrings.xml");
    if (ss) {
      for (const si of xml(ss).getElementsByTagName("si")) {
        let t = "";
        for (const x of si.getElementsByTagName("t")) t += x.textContent;
        ortak.push(t);
      }
    }
    // ilk sayfanın yolu
    let yol = "xl/worksheets/sheet1.xml";
    const wb = await oku("xl/workbook.xml");
    const rels = await oku("xl/_rels/workbook.xml.rels");
    if (wb && rels) {
      const ilk = xml(wb).getElementsByTagName("sheet")[0];
      const rid = ilk && (ilk.getAttribute("r:id") || ilk.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
      for (const r of xml(rels).getElementsByTagName("Relationship")) {
        if (r.getAttribute("Id") === rid) {
          const h = r.getAttribute("Target").replace(/^\//, "");
          yol = h.startsWith("xl/") ? h : "xl/" + h;
        }
      }
    }
    const sayfa = await oku(yol);
    if (!sayfa) throw new Error("Excel dosyasında sayfa bulunamadı.");
    const satirlar = [];
    for (const row of xml(sayfa).getElementsByTagName("row")) {
      const satir = [];
      for (const c of row.getElementsByTagName("c")) {
        const i = sutunNo(c.getAttribute("r") || "A");
        const t = c.getAttribute("t");
        let deger = "";
        if (t === "s") deger = ortak[+c.getElementsByTagName("v")[0]?.textContent] ?? "";
        else if (t === "inlineStr") { for (const x of c.getElementsByTagName("t")) deger += x.textContent; }
        else deger = c.getElementsByTagName("v")[0]?.textContent ?? "";
        satir[i] = String(deger).trim();
      }
      for (let i = 0; i < satir.length; i++) if (satir[i] === undefined) satir[i] = "";
      if (satir.some((x) => x)) satirlar.push(satir);
    }
    return satirlar;
  }

  // ── CSV ve yapıştırma ────────────────────────────────
  function metinCoz(baytlar) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(baytlar).replace(/^﻿/, ""); }
    catch { return new TextDecoder("windows-1254").decode(baytlar); }  // Türkçe Excel'in CSV'si
  }

  function csvOku(metin) {
    const ilk = metin.split(/\r?\n/, 1)[0];
    const say = (c) => ilk.split(c).length - 1;
    const ayrac = ["\t", ";", ","].sort((a, b) => say(b) - say(a))[0];
    const satirlar = [];
    let satir = [], alan = "", tirnak = false;
    for (let i = 0; i < metin.length; i++) {
      const c = metin[i];
      if (tirnak) {
        if (c === '"') { if (metin[i + 1] === '"') { alan += '"'; i++; } else tirnak = false; }
        else alan += c;
      } else if (c === '"') tirnak = true;
      else if (c === ayrac) { satir.push(alan.trim()); alan = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && metin[i + 1] === "\n") i++;
        satir.push(alan.trim()); alan = "";
        if (satir.some((x) => x)) satirlar.push(satir);
        satir = [];
      } else alan += c;
    }
    satir.push(alan.trim());
    if (satir.some((x) => x)) satirlar.push(satir);
    return satirlar;
  }

  async function dosyaOku(dosya) {
    const tampon = await dosya.arrayBuffer();
    const b = new Uint8Array(tampon, 0, 4);
    if (b[0] === 0x50 && b[1] === 0x4b) return xlsxOku(tampon);
    if (/\.xls$/i.test(dosya.name)) throw new Error("Eski .xls biçimi okunamıyor. Excel'de Farklı Kaydet ile .xlsx yapın.");
    return csvOku(metinCoz(new Uint8Array(tampon)));
  }

  return { dosyaOku, csvOku };
})();
