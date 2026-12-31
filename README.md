# Zombi — 3D zombi otishma

### ▶ [Brauzerda oʻynash](https://zombi-3d.pages.dev/)

[![Zombi oʻyinidan kadr](rasm.jpg)](https://zombi-3d.pages.dev/)

**Zaxira havola:** https://azizbek-170.github.io/zombi-3d/

**Tillar / Languages / Языки:** O'zbekcha, English, Русский. Til menyudagi tugmalar bilan tanlanadi, matnlar `web/js/tarjima.js` da.

**Ishga tushirish:** PyCharm'da `main.py` ni oching va ▶ Run bosing. O'yin brauzerda ochiladi.
Hech narsa o'rnatish shart emas, internet ham kerak emas.

**PyCharm'siz:** Python 3 o'rnatilgan bo'lsa, shu papkada `python main.py` deb yozing.

**Maqsad:** 10 ta to'lqindan omon qolish. Oxirgi to'lqinda bosh zombi keladi. Har to'lqindan keyin do'kon ochiladi.

| | Bir kishi | 1-o'yinchi | 2-o'yinchi |
|---|---|---|---|
| Yurish | WASD yoki strelkalar | WASD | strelkalar |
| Nishon | sichqoncha | o'zi oladi | o'zi oladi |
| Otish | chap tugma yoki Bo'shliq | Bo'shliq | K |
| Granata | G yoki o'ng tugma | F | L |
| Qurol almashtirish | Q, 1-3, g'ildirak | Q | J |
| O'qlash | R | R | I |

P — pauza, M — ovoz. Do'konda 1–6 — sotib olish, Enter — keyingi to'lqin.

## Fayllar (`web/js`)

| Fayl | Ichida nima bor |
|---|---|
| `sozlama.js` | qurollar, zombilar, to'lqinlar, shaharcha — **o'zgartirishni shu yerdan boshlang** |
| `mantiq.js` | o'yin qoidalari (rasmsiz, faqat hisob-kitob) |
| `modellar.js` | qahramon, zombi va uylar ko'rinishi |
| `korinish.js` | hammasini 3D da chizadi, kamera, portlashlar |
| `hud.js` | ekrandagi yozuvlar |
| `ovoz.js` | ovozlar |
| `oyin.js` | menyu, do'kon, boshqaruv, asosiy sikl |

3D kutubxona: [Three.js](https://threejs.org) (MIT litsenziyasi), `web/kutubxona` ichida.
