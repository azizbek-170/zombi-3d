// ───────────── EKRANDAGI YOZUVLAR ─────────────
import { SOZLAMA, QUROLLAR } from './sozlama.js';
import { ekranda } from './korinish.js';
import { RANG } from './modellar.js';

const el = document.getElementById('hud'), c = el.getContext('2d');
const TIP = '#e9f0dc', FON = '#10131fd0';
function yoz(m, x, y, o = 16, rang = TIP, joy = 'left') { c.font = `bold ${o}px "Courier New", monospace`; c.textAlign = joy; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#10131f'; c.lineJoin = 'round'; c.strokeText(m, x, y); c.fillStyle = rang; c.fillText(m, x, y); }
function chiziq(x, y, w, h, f, rang) { c.fillStyle = FON; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = rang; c.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); }

let xabar = '', xabarVaqt = 0;
export function xabarBer(m, s = 2.5) { xabar = m; xabarVaqt = s; }
export function tozala() { c.clearRect(0, 0, el.width, el.height); }
export function chiz(G, dt, sichqon, telefon) {
  tozala();
  const W = el.width, H = el.height, kichik = W < 700, o = kichik ? 13 : 18, pastdan = telefon ? 44 : 14;
  const qoldi = G.zombilar.length + G.navbat.length;
  yoz(`TO'LQIN ${G.tolqin}/${SOZLAMA.tolqinlar}`, 12, 22, o); if (G.holat === 'jang') yoz(`ZOMBI ${qoldi}`, 12, 22 + o * 1.4, o, '#a6e05a');
  if (kichik) { yoz(`TANGA ${G.tanga}`, 12, 22 + o * 2.8, o, '#ffd257'); yoz(`OCHKO ${G.ochko}`, 12, 22 + o * 4.2, o); }
  else { yoz(`TANGA ${G.tanga}`, W / 2 - 14, 22, o, '#ffd257', 'right'); yoz(`OCHKO ${G.ochko}`, W / 2 + 14, 22, o); }

  G.oyinchilar.forEach((p, i) => {
    const w = kichik ? 130 : 200, x = i ? W - w - 14 : 14, y = H - pastdan - 16, q = QUROLLAR[p.qurol];
    chiziq(x, y, w, 14, p.jon / p.toliqJon, p.jon / p.toliqJon > .35 ? '#7fd85a' : '#ff5a45'); yoz(p.tirik ? `${Math.ceil(p.jon)}` : 'YIQILDI', x + w / 2, y + 8, 13, TIP, 'center');
    if (!telefon) { yoz(`${q.nom} ${p.qaytaKut > 0 ? '...' : p.oq[p.qurol]}/${q.oqdon}`, x, y - 16, o - 2); yoz(`GRANATA ${p.granata}`, x, y - 16 - o * 1.2, o - 2, '#ffb03a'); }
    else yoz(`${q.nom} ${p.qaytaKut > 0 ? '...' : p.oq[p.qurol]}/${q.oqdon} GRANATA ${p.granata}`, x + w + 10, y + 8, 12);
    if (G.kishi === 2 && !telefon) yoz(`${i + 1}-O'YINCHI`, x, y - 16 - o * 2.4, o - 2, RANG[i]);
    if (!p.tirik) return;
    const e = ekranda(p.x, 1.9, p.z);
    if (G.kishi === 2) yoz(`${i + 1}`, e.x, e.y - 8, 15, RANG[i], 'center');
    if (p.qaytaKut > 0) chiziq(e.x - 20, e.y + 4, 40, 4, 1 - p.qaytaKut / q.qayta, '#ffd257');
  });
  for (const z of G.zombilar) {
    if (z.tur === 'semiz' && z.jon < z.toliq && z.chiqish <= 0) { const e = ekranda(z.x, 2.2, z.z); chiziq(e.x - 18, e.y, 36, 4, z.jon / z.toliq, '#a6e05a'); }
    if (z.tur === 'bosh') { const w = Math.min(460, W * .6), y = kichik ? 110 : 52; chiziq(W / 2 - w / 2, y, w, 14, z.jon / z.toliq, '#e8344a'); yoz(z.rejim === 'karaxt' ? 'BOSH ZOMBI KARAXT. OTING!' : z.rejim === 'shayla' ? 'CHETGA QOCHING!' : 'BOSH ZOMBI', W / 2, y + 28, o - 2, z.rejim === 'karaxt' ? '#ffd257' : TIP, 'center'); }
    if (qoldi <= 6 || z.tur === 'bosh') {                                       // ekrandan tashqaridagi oxirgi zombilar yo'nalishi
      const e = ekranda(z.x, .8, z.z); if (e.x > 0 && e.x < W && e.y > 0 && e.y < H) continue;
      const a = Math.atan2(e.y - H / 2, e.x - W / 2), k = Math.min((W / 2 - 40) / Math.abs(Math.cos(a) || .001), (H / 2 - 90) / Math.abs(Math.sin(a) || .001));
      c.save(); c.translate(W / 2 + Math.cos(a) * k, H / 2 + Math.sin(a) * k); c.rotate(a); c.fillStyle = '#ff5a45'; c.strokeStyle = '#10131f'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, 0); c.lineTo(-9, -11); c.lineTo(-9, 11); c.closePath(); c.stroke(); c.fill(); c.restore();
    }
  }
  if (G.holat === 'tayyor') { yoz(G.tolqin === SOZLAMA.tolqinlar ? "OXIRGI TO'LQIN: BOSH ZOMBI" : `${G.tolqin}-TO'LQIN`, W / 2, H * .24, kichik ? 21 : 38, '#a6e05a', 'center'); yoz(`${Math.ceil(G.kut)}`, W / 2, H * .24 + 44, 32, TIP, 'center'); }
  if ((xabarVaqt -= dt) > 0) yoz(xabar, W / 2, H * .7, kichik ? 13 : 19, '#ffd257', 'center');
  const z = Math.max(...G.oyinchilar.map(p => p.zarba)), kam = G.oyinchilar.some(p => p.tirik && p.jon < p.toliqJon * .3);
  if (z > 0 || kam) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .65); g.addColorStop(0, '#ff202000'); g.addColorStop(1, `rgba(255,32,32,${z > 0 ? .5 : .2})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (sichqon) { c.strokeStyle = '#10131f'; for (const [rang, w] of [['#10131f', 6], ['#ffffff', 2]]) { c.strokeStyle = rang; c.lineWidth = w; c.beginPath(); c.arc(sichqon.x, sichqon.y, 10, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(sichqon.x + a * 6, sichqon.y + b * 6); c.lineTo(sichqon.x + a * 16, sichqon.y + b * 16); } c.stroke(); } }
}
