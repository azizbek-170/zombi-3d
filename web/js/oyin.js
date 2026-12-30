// ───────────── ASOSIY FAYL: menyu, do'kon, boshqaruv, sikl ─────────────
import { DARAJALAR, SOZLAMA } from './sozlama.js';
import * as Q from './mantiq.js';
import * as K from './korinish.js';
import * as H from './hud.js';
import { chal, ovozniYoq, ovozAlmashtir } from './ovoz.js';

const $ = id => document.getElementById(id), TELEFON = matchMedia('(pointer: coarse)').matches;
const S = { kishi: 1, daraja: 0, holat: 'menyu', bosilgan: new Set(), sichqon: null, otyapti: false, joy: { x: 0, z: 0 }, telOt: false };          // holat: menyu | oyin | pauza | dokon | tamom
let G = Q.oyinYasa(0, 1);

// ── Rekord brauzerda saqlanadi ──
const KALIT = 'zombi-rekord';
let rekord = {};
try { rekord = JSON.parse(localStorage.getItem(KALIT)) ?? {}; } catch { /* xotirasiz ham o'ynasa bo'ladi */ }
const rekordKaliti = () => `${S.kishi}-${S.daraja}`;

// ── Oynalar ──
function oynaOch(sarlavha, matn, tugma, fn, ikkinchi = null, { menyu = false, dokon = false } = {}) {
  $('sarlavha').textContent = sarlavha; $('matn').textContent = matn; $('boshla').textContent = tugma;
  $('boshla').onclick = () => { ovozniYoq(); fn(); };
  $('ikkinchi').hidden = !ikkinchi; $('ikkinchi').onclick = ikkinchi;
  $('tanlov').hidden = !menyu; $('dokon').hidden = !dokon;
  $('boshla').hidden = $('oyna').hidden = false; $('tugmalar').hidden = $('telefon').hidden = true;
  $('sahna').classList.remove('nishon');
}
function oynaYop() {
  S.holat = 'oyin'; S.bosilgan.clear(); S.otyapti = S.telOt = false; S.joy = { x: 0, z: 0 };
  $('oyna').hidden = true; $('tugmalar').hidden = false; $('telefon').hidden = !TELEFON;
  $('sahna').classList.toggle('nishon', sichqonli()); document.activeElement?.blur();
}
const sichqonli = () => S.kishi === 1 && !TELEFON;   // bir kishilikda sichqoncha bilan nishonga olinadi
const YORDAM = () => TELEFON ? "Chapdagi doira: yurish. OT tugmasini bosib turing, nishonni o'yinning o'zi oladi."
  : S.kishi === 1 ? 'WASD: yurish   Sichqoncha: nishon va otish\nG yoki o\'ng tugma: granata   R: o\'qlash   Q: qurol almashtirish'
  : "1-o'yinchi: WASD yurish, Bo'shliq otish, F granata, Q qurol, R o'qlash\n2-o'yinchi: strelkalar, K otish, L granata, J qurol, I o'qlash\nNishonni o'yinning o'zi oladi.";
function menyu() {
  S.holat = 'menyu'; yangiOyin();
  oynaOch('ZOMBI', '', 'BOSHLASH', boshla, null, { menyu: true });
  tanlovChiz();
}
function tanlovChiz() {
  $('matn').textContent = `10 ta to'lqindan omon qoling. Oxirida ulkan bosh zombi keladi.\n\n${YORDAM()}\n\nRekord: ${rekord[rekordKaliti()] ?? 0}`;
  const chizma = (id, royxat, kalit, qiymat) => $(id).replaceChildren(...royxat.map((nom, i) => {
    const b = document.createElement('button');
    b.textContent = nom; b.classList.toggle('tanlangan', S[kalit] === qiymat(i));
    b.onclick = () => { S[kalit] = qiymat(i); yangiOyin(); tanlovChiz(); };
    return b;
  }));
  $('kishilar').hidden = TELEFON;
  chizma('kishilar', ['BIR KISHI', 'IKKI KISHI'], 'kishi', i => i + 1);
  chizma('darajalar', DARAJALAR.map(d => d.nom), 'daraja', i => i);
}
function yangiOyin() { G = Q.oyinYasa(S.daraja, S.kishi); K.tozala(); }
function boshla() { yangiOyin(); oynaYop(); H.xabarBer("Qizil bochkani otsangiz, portlaydi. Zombilarni yoniga jalb qiling!", 7); }
function pauza() {
  if (S.holat === 'pauza') return oynaYop();
  if (S.holat !== 'oyin') return;
  S.holat = 'pauza'; oynaOch('PAUZA', YORDAM(), 'DAVOM ETISH', oynaYop, menyu);
}
function dokon() {
  S.holat = 'dokon';
  oynaOch(`${G.tolqin}-TO'LQIN QAYTARILDI`, '', `${G.tolqin + 1}-TO'LQIN`, () => { Q.dokondanChiq(G); oynaYop(); }, null, { dokon: true });
  dokonChiz();
}
function dokonChiz() {
  $('matn').textContent = `Tanga: ${G.tanga}   (mukofot +${G.mukofot})\n${G.oyinchilar.map((p, i) => `${G.kishi === 2 ? `${i + 1}-o'yinchi jon` : 'Jon'}: ${Math.ceil(p.jon)}/${p.toliqJon}`).join('   ')}`;
  $('dokon').replaceChildren(...Q.dokon(G).map((d, i) => {
    const b = document.createElement('button'), toliq = d.bor;
    b.innerHTML = `${i + 1}. ${d.nom}<br><b>${toliq ? 'BOR' : d.narx}</b><br><small>${d.izoh}</small>`;
    if (toliq && (d.id === 'davo' || d.id === 'granata')) b.querySelector('b').textContent = 'TO\'LA';
    b.disabled = toliq || G.tanga < d.narx; b.onclick = () => sotibOl(d.id);
    return b;
  }));
}
function sotibOl(id) { if (!Q.ol(G, id)) chal('xato'); hodisalar(); dokonChiz(); }
function tugadi(yutdi) {
  S.holat = 'tamom';
  const k = rekordKaliti(), yangi = G.ochko > (rekord[k] ?? 0);
  if (yangi) { rekord[k] = G.ochko; try { localStorage.setItem(KALIT, JSON.stringify(rekord)); } catch { /* saqlanmasa ham davom etamiz */ } }
  const shu = G;
  setTimeout(() => {
    if (G !== shu || S.holat !== 'tamom') return;
    oynaOch(yutdi ? 'OMON QOLDINGIZ!' : 'ZOMBILAR YUTDI', `${yutdi ? "Bosh zombi yo'q qilindi, shaharcha qutuldi." : `${G.tolqin}-to'lqingacha yetdingiz.`}\nOchko: ${G.ochko}${yangi ? '   YANGI REKORD!' : `   Rekord: ${rekord[k]}`}`, 'QAYTADAN', boshla, menyu);
  }, 1300);
}

// ── Klaviatura ──
const BIR = { yuq: ['KeyW'], past: ['KeyS'], chap: ['KeyA'], ong: ['KeyD'], ot: ['Space'], granata: ['KeyF'], qurol: ['KeyQ'], qayta: ['KeyR'] };
const IKKI = { yuq: ['ArrowUp'], past: ['ArrowDown'], chap: ['ArrowLeft'], ong: ['ArrowRight'], ot: ['KeyK'], granata: ['KeyL'], qurol: ['KeyJ'], qayta: ['KeyI'] };
const YAKKA = { ...BIR, yuq: ['KeyW', 'ArrowUp'], past: ['KeyS', 'ArrowDown'], chap: ['KeyA', 'ArrowLeft'], ong: ['KeyD', 'ArrowRight'], granata: ['KeyF', 'KeyG'] };
const sxema = i => S.kishi === 1 ? YAKKA : i ? IKKI : BIR, bosiq = k => k.some(q => S.bosilgan.has(q));
function granata(p) {
  const m = sichqonli() && S.sichqon ? K.yerda(S.sichqon.x, S.sichqon.y) : null;
  if (!m && !sichqonli()) Q.avtoNishon(G, p);
  if (!Q.granataOt(G, p, m ? Math.hypot(m.x - p.x, m.z - p.z) : 5) && p.tirik && p.granata <= 0) { chal('xato'); H.xabarBer("Granata tugadi. Do'kondan oling.", 1.5); }
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (S.holat === 'dokon' && !e.repeat) { if (e.code === 'Enter') { e.preventDefault(); $('boshla').click(); } const d = Q.dokon(G)[Number(e.code.replace(/Digit|Numpad/, '')) - 1]; if (d) sotibOl(d.id); return; }
  if (e.code === 'KeyM' && !e.repeat) return ovoz();
  if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return pauza();
  if (S.holat !== 'oyin') return;
  if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
  if (e.repeat) return;
  S.bosilgan.add(e.code);
  for (const p of G.oyinchilar) {
    const s = sxema(p.id);
    if (s.granata.includes(e.code)) granata(p); if (s.qurol.includes(e.code)) Q.keyingiQurol(G, p); if (s.qayta.includes(e.code)) Q.qaytaOqla(G, p);
    if (S.kishi === 1) { const t = ['toponcha', 'avtomat', 'miltiq'][Number(e.code.replace('Digit', '')) - 1]; if (t) Q.qurolAl(G, p, t); }
  }
});
addEventListener('keyup', e => S.bosilgan.delete(e.code));
addEventListener('blur', () => { S.bosilgan.clear(); S.otyapti = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.holat === 'oyin') pauza(); });

// ── Sichqoncha ──
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') S.sichqon = { x: e.clientX, y: e.clientY }; });
$('sahna').addEventListener('pointerdown', e => { if (S.holat !== 'oyin' || !sichqonli()) return; S.sichqon = { x: e.clientX, y: e.clientY }; if (e.button === 0) S.otyapti = true; });
addEventListener('mousedown', e => { if (e.button === 2 && S.holat === 'oyin' && sichqonli()) granata(G.oyinchilar[0]); });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0) S.otyapti = false; });
addEventListener('mouseup', e => { if (e.button === 0) S.otyapti = false; });
addEventListener('wheel', e => { if (S.holat === 'oyin' && S.kishi === 1) Q.keyingiQurol(G, G.oyinchilar[0], e.deltaY > 0 ? 1 : -1); });
addEventListener('contextmenu', e => e.preventDefault());

// ── Telefon ──
const joy = $('joystik');
function joyYur(e) { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 45, z = (e.clientY - r.top - r.height / 2) / 45; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } S.joy = { x, z }; joy.firstElementChild.style.transform = `translate(${x * 45}px,${z * 45}px)`; }
const joyQoy = () => { S.joy = { x: 0, z: 0 }; joy.firstElementChild.style.transform = ''; };
joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); joyYur(e); });
joy.addEventListener('pointermove', e => { if (joy.hasPointerCapture(e.pointerId)) joyYur(e); });
for (const n of ['pointerup', 'pointercancel']) joy.addEventListener(n, joyQoy);
document.querySelectorAll('#amal button').forEach(b => {
  b.addEventListener('pointerdown', () => { if (S.holat !== 'oyin') return; const p = G.oyinchilar[0]; if (b.dataset.a === 'ot') S.telOt = true; else if (b.dataset.a === 'granata') granata(p); else Q.keyingiQurol(G, p); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { if (b.dataset.a === 'ot') S.telOt = false; });
});
const ovoz = () => { $('ovoz').textContent = ovozAlmashtir() ? '🔊' : '🔇'; };
$('pauza').onclick = pauza; $('ovoz').onclick = () => { ovoz(); $('ovoz').blur(); };

// ── Asosiy sikl ──
function kirish(p) {
  const s = sxema(p.id), mx = bosiq(s.ong) - bosiq(s.chap) + (p.id ? 0 : S.joy.x), mz = bosiq(s.past) - bosiq(s.yuq) + (p.id ? 0 : S.joy.z);
  if (!p.tirik) return {};
  if (sichqonli()) { const m = S.sichqon && K.yerda(S.sichqon.x, S.sichqon.y); if (m) { const d = Math.hypot(m.x - p.x, m.z - p.z); if (d > .3) { p.nx = (m.x - p.x) / d; p.nz = (m.z - p.z) / d; } } }
  else Q.avtoNishon(G, p, mx, mz);
  return { mx, mz, ot: bosiq(s.ot) || (!p.id && (S.otyapti || S.telOt)) };
}
function hodisalar() {
  for (const h of G.hodisalar.splice(0)) {
    K.hodisaKorsat(h); chal(h.tur === 'otdi' ? h.qurol : h.tur);
    if (h.tur === 'yiqildi' && G.kishi === 2) H.xabarBer(`${h.p.id + 1}-o'yinchi yiqildi. To'lqinni tugatsangiz, qaytadi!`, 4);
    if (h.tur === 'boshlandi' && G.tolqin === SOZLAMA.tolqinlar) H.xabarBer("Bosh zombi devorga urilsa, karaxt bo'ladi. O'shanda oting!", 6);
    if (h.tur === 'tugadi') dokon();
    if (h.tur === 'galaba' || h.tur === 'maglub') tugadi(h.tur === 'galaba');
  }
}
function kadr(dt) {
  const yur = S.holat === 'oyin';
  if (yur) { const k = G.oyinchilar.map(kirish), n = dt > .02 ? 2 : 1; for (let i = 0; i < n; i++) Q.qadam(G, dt / n, k); if (G.zombilar.length && Math.random() < dt * .5) chal('ingra'); }
  hodisalar();
  K.chiz(G, S.holat === 'pauza' ? 0 : dt);
  K.render.render(K.sahna, K.kamera);
  if (S.holat === 'menyu') H.tozala(); else H.chiz(G, dt, S.holat === 'oyin' && sichqonli() ? S.sichqon : null, TELEFON);
}
let oldingi = performance.now();
K.render.setAnimationLoop(hozir => { const dt = Math.min(.05, Math.max(0, (hozir - oldingi) / 1000)); oldingi = hozir; kadr(dt); });
menyu();

// Brauzer konsolida (F12) tajriba qilish uchun: zombi.G.tanga = 9999
window.zombi = { get G() { return G; }, S, Q, kadr };
