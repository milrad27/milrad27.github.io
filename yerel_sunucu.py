"""Kongre yaka kartı için yerel sunucu.

İki işi var:
1. Uygulama dosyalarını sunar (panel, görevli sayfası, program sayfası).
2. Supabase'in okutmalar tablosunun konuştuğu adresleri taklit eder:
   GET  /rest/v1/okutmalar?id=gt.N&order=id.asc&limit=M
   POST /rest/v1/okutmalar   (aynı uid ikinci kez gelirse yok sayılır)
   Böylece bulut hesabı açılmadan uçtan uca deneme yapılır. İnternet tamamen
   giderse aynı sunucu salonda yedek olarak da çalışır.

Yalnız Python standart kitaplığı kullanır.
Çalıştırma:  py yerel_sunucu.py            (yalnız bu bilgisayar, port 8810)
             py yerel_sunucu.py --ag       (aynı ağdaki cihazlar da bağlanır)
Veri:        veri/okutmalar.db  (etkinlikten sonra silinecek dosya)
"""
import argparse
import json
import re
import sqlite3
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

KOK = Path(__file__).resolve().parent
VERI = KOK / "veri"
KILIT = threading.Lock()


def baglan(yol):
    db = sqlite3.connect(yol, check_same_thread=False)
    db.row_factory = sqlite3.Row
    db.execute(
        """create table if not exists okutmalar (
            id integer primary key autoincrement,
            uid text not null unique,
            kod text not null,
            zaman text not null,
            oturum text not null,
            masa text,
            alindi text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )"""
    )
    db.commit()
    return db


class Isleyici(SimpleHTTPRequestHandler):
    db = None

    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(KOK), **k)

    def end_headers(self):
        # Görevli sayfası başka adresten (GitHub) açılırsa da konuşabilsin.
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "apikey, authorization, content-type, prefer")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, bicim, *arg):
        if "/rest/" in self.path and self.command == "POST":
            super().log_message(bicim, *arg)

    def json_yaz(self, kod, veri):
        govde = json.dumps(veri, ensure_ascii=False).encode("utf-8")
        self.send_response(kod)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(govde)))
        self.end_headers()
        self.wfile.write(govde)

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path.rstrip("/") != "/rest/v1/okutmalar":
            return super().do_GET()
        q = parse_qs(u.query)
        son = 0
        m = re.fullmatch(r"gt\.(\d+)", (q.get("id") or [""])[0])
        if m:
            son = int(m.group(1))
        sinir = min(int((q.get("limit") or ["1000"])[0] or 1000), 1000)
        with KILIT:
            satirlar = self.db.execute(
                "select id, uid, kod, zaman, oturum, masa, alindi from okutmalar where id > ? order by id limit ?",
                (son, sinir),
            ).fetchall()
        self.json_yaz(200, [dict(s) for s in satirlar])

    def do_POST(self):
        u = urlparse(self.path)
        if u.path.rstrip("/") != "/rest/v1/okutmalar":
            return self.json_yaz(404, {"message": "Bulunamadı"})
        try:
            uzunluk = int(self.headers.get("Content-Length") or 0)
            veri = json.loads(self.rfile.read(uzunluk) or b"[]")
            if isinstance(veri, dict):
                veri = [veri]
            satirlar = []
            for k in veri:
                kod, uid = str(k["kod"]), str(k["uid"])
                if not (0 < len(kod) < 20 and 0 < len(uid) < 64):
                    raise ValueError("kod ya da uid geçersiz")
                satirlar.append((uid, kod, str(k["zaman"]), str(k["oturum"]), str(k.get("masa") or "")))
        except (ValueError, KeyError, TypeError) as e:
            return self.json_yaz(400, {"message": f"Geçersiz kayıt: {e}"})
        with KILIT:
            self.db.executemany(
                "insert or ignore into okutmalar (uid, kod, zaman, oturum, masa) values (?, ?, ?, ?, ?)", satirlar
            )
            self.db.commit()
        self.send_response(201)
        self.end_headers()


def main():
    p = argparse.ArgumentParser(description="Kongre yaka kartı yerel sunucusu")
    p.add_argument("--port", type=int, default=8810)
    p.add_argument("--ag", action="store_true", help="aynı ağdaki cihazlar da bağlansın")
    p.add_argument("--veri", default=str(VERI / "okutmalar.db"), help="SQLite dosyası")
    a = p.parse_args()
    Path(a.veri).parent.mkdir(parents=True, exist_ok=True)
    Isleyici.db = baglan(a.veri)
    adres = "0.0.0.0" if a.ag else "127.0.0.1"
    sunucu = ThreadingHTTPServer((adres, a.port), Isleyici)
    print(f"Sunucu açık: http://localhost:{a.port}/  veri: {a.veri}", flush=True)
    try:
        sunucu.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
