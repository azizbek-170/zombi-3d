"""ZOMBI — 3D zombi otishma o'yinini ishga tushiruvchi fayl.

PyCharm'da shu faylni oching va yashil ▶ (Run) tugmasini bosing.
O'yin brauzerda o'zi ochiladi. To'xtatish: qizil ■ tugma.
"""
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WEB_PAPKA = Path(__file__).resolve().parent / "web"
PORTLAR = range(8300, 8320)          # birinchi bo'sh port tanlanadi


class Fayllar(SimpleHTTPRequestHandler):
    # Windows ba'zan .js faylni noto'g'ri turda beradi, shuning uchun o'zimiz aytamiz
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")   # kodni o'zgartirsangiz, darrov ko'rinadi
        super().end_headers()

    def log_message(self, *args):
        pass                                             # konsolni to'ldirmasin


class Server(ThreadingHTTPServer):
    allow_reuse_address = False      # band portga ikkinchi marta ulanmasin
    daemon_threads = True


def server_yarat():
    for port in PORTLAR:
        try:
            return Server(("127.0.0.1", port), partial(Fayllar, directory=str(WEB_PAPKA)))
        except OSError:
            continue
    raise SystemExit("Bo'sh port topilmadi. Boshqa dasturlarni yopib, qayta urinib ko'ring.")


def main():
    server = server_yarat()
    manzil = f"http://localhost:{server.server_port}"
    print(f"O'yin ochildi: {manzil}")
    print("To'xtatish uchun: PyCharm'da qizil Stop tugmasi yoki Ctrl+C", flush=True)
    threading.Timer(0.5, webbrowser.open, [manzil]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("O'yin to'xtatildi.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
