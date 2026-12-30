// ───────────── O'YIN QOIDALARI (rasmsiz, faqat hisob-kitob) ─────────────
import { SOZLAMA, QUROLLAR, GRANATA, BOCHKA, ZOMBILAR, DARAJALAR, XARITA, tolqinTarkibi } from './sozlama.js';

const { eni: ENI, boyi: BOYI } = XARITA;
const devor = new Uint8Array(ENI * BOYI);
for (const [x, z, w, h] of [...XARITA.uylar, ...XARITA.mashinalar]) for (let i = x; i < x + w; i++) for (let j = z; j < z + h; j++) devor[j * ENI + i] = 1;
export const toliq = (x, z) => x < 0 || z < 0 || x >= ENI || z >= BOYI || devor[Math.floor(z) * ENI + Math.floor(x)] === 1;
const rnd = (a, b) => a + Math.random() * (b - a);
const uzoq = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function oyinYasa(daraja = 1, kishi = 1) {
  const G = {
    daraja, kishi, holat: 'tayyor', kut: 3, tolqin: 1, tanga: SOZLAMA.tanga, ochko: 0, vaqt: 0, id: 1,
    zararDaraja: 0, jonDaraja: 0, qurollar: ['toponcha'],
    oyinchilar: [], zombilar: [], navbat: [], chiqKut: 0, buyumlar: [], granatalar: [], bochkalar: [], hodisalar: [],
    yol: new Int16Array(ENI * BOYI), yolKut: 0,
  };
  for (let i = 0; i < kishi; i++) G.oyinchilar.push({
    id: i, x: XARITA.boshi[0] + (kishi === 2 ? i * 2 - 1 : 0), z: XARITA.boshi[1], nx: 0, nz: -1, jon: SOZLAMA.jon, toliqJon: SOZLAMA.jon,
    qurol: 'toponcha', oq: { toponcha: QUROLLAR.toponcha.oqdon }, otKut: 0, qaytaKut: 0, granata: SOZLAMA.granata, zarba: 0, yurdi: 0, tirik: true,
  });
  bochkalarQoy(G);
  return G;
}
const bochkalarQoy = G => { G.bochkalar = XARITA.bochkalar.map(([x, z]) => ({ id: G.id++, x, z, r: .4, jon: BOCHKA.jon })); };
export const zararKoeff = G => 1 + G.zararDaraja * .25;

// ── To'siqlar ──
function itar(o, r) {                                // doirani devordan chiqaradi
  o.x = Math.max(r, Math.min(ENI - r, o.x)); o.z = Math.max(r, Math.min(BOYI - r, o.z));
  let tegdi = false;
  for (let i = Math.floor(o.x - r); i <= Math.floor(o.x + r); i++) for (let j = Math.floor(o.z - r); j <= Math.floor(o.z + r); j++) {
    if (i < 0 || j < 0 || i >= ENI || j >= BOYI || !devor[j * ENI + i]) continue;
    const qx = Math.max(i, Math.min(i + 1, o.x)), qz = Math.max(j, Math.min(j + 1, o.z)), dx = o.x - qx, dz = o.z - qz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    tegdi = true;
    if (d > 1e-6) { o.x = qx + dx / d * r; o.z = qz + dz / d * r; }
    else {                                           // markazi devor ichida: eng yaqin tomonga
      const t = [[o.x - i, -1, 0], [i + 1 - o.x, 1, 0], [o.z - j, 0, -1], [j + 1 - o.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      o.x += t[1] * (t[0] + r); o.z += t[2] * (t[0] + r);
    }
  }
  return tegdi;
}
function doiradan(o, r, b) { const d = uzoq(o, b), m = r + b.r; if (d < m && d > 1e-6) { o.x = b.x + (o.x - b.x) / d * m; o.z = b.z + (o.z - b.z) / d * m; } }
export function korinadi(a, b) {                     // ikki nuqta orasida devor yo'qmi
  const d = uzoq(a, b), n = Math.ceil(d / .3);
  for (let i = 1; i < n; i++) if (toliq(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
  return true;
}

// ── Zombilar yo'l topishi: o'yinchidan boshlab har katakkacha masofa ──
const navb = new Int32Array(ENI * BOYI);
function yolHisobla(G) {
  G.yol.fill(-1);
  let bosh = 0, oxir = 0;
  for (const p of G.oyinchilar) if (p.tirik) { const k = Math.floor(p.z) * ENI + Math.floor(p.x); if (G.yol[k] < 0) { G.yol[k] = 0; navb[oxir++] = k; } }
  while (bosh < oxir) {
    const k = navb[bosh++], x = k % ENI, d = G.yol[k] + 1;
    for (const [n, bor] of [[k - 1, x > 0], [k + 1, x < ENI - 1], [k - ENI, k >= ENI], [k + ENI, k < ENI * (BOYI - 1)]]) if (bor && !devor[n] && G.yol[n] < 0) { G.yol[n] = d; navb[oxir++] = n; }
  }
}
function yolYonalishi(G, z) {
  const x = Math.floor(z.x), y = Math.floor(z.z);
  let eng = G.yol[y * ENI + x], b = null;
  if (eng < 0) eng = 9999;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if ((!i && !j) || x + i < 0 || y + j < 0 || x + i >= ENI || y + j >= BOYI) continue;
    if (i && j && (devor[y * ENI + x + i] || devor[(y + j) * ENI + x])) continue;                 // burchakni kesib o'tmaydi
    const d = G.yol[(y + j) * ENI + x + i];
    if (d >= 0 && d < eng) { eng = d; b = [x + i + .5 - z.x, y + j + .5 - z.z]; }
  }
  return b ?? [0, 0];
}

// ── Zarar ──
export function zombigaZarar(G, z, zarar, dx = 0, dz = 0) {
  if (z.jon <= 0) return;
  z.jon -= zarar; z.zarba = .1;
  if (z.tur !== 'bosh') { const k = z.tur === 'semiz' ? .05 : .16; z.x += dx * k; z.z += dz * k; }
  if (z.jon > 0) return;
  const t = ZOMBILAR[z.tur];
  G.ochko += Math.round(t.ochko * (1 + G.daraja * .5));
  G.hodisalar.push({ tur: 'oldi', z });
  if (t.tanga) G.buyumlar.push({ id: G.id++, tur: 'tanga', x: z.x, z: z.z, soni: t.tanga });
  if (Math.random() < (z.tur === 'semiz' ? .3 : .045)) G.buyumlar.push({ id: G.id++, tur: 'jon', x: z.x + .4, z: z.z, soni: 25 });
}
function oyinchigaZarar(G, p, zarar) {
  if (!p.tirik) return;
  p.jon -= zarar * DARAJALAR[G.daraja].zarar; p.zarba = .25;
  G.hodisalar.push({ tur: 'urildi', p });
  if (p.jon <= 0) { p.jon = 0; p.tirik = false; G.hodisalar.push({ tur: 'yiqildi', p }); }
}
function portla(G, x, z, radius, zarar) {
  G.hodisalar.push({ tur: 'portladi', x, z, radius });
  for (const q of G.zombilar) { const d = Math.hypot(q.x - x, q.z - z); if (d < radius + q.r) zombigaZarar(G, q, zarar * (1 - .5 * d / (radius + q.r)), (q.x - x) * 2, (q.z - z) * 2); }
  for (const p of G.oyinchilar) if (Math.hypot(p.x - x, p.z - z) < radius * .6) oyinchigaZarar(G, p, 15);
  for (const b of G.bochkalar) if (b.jon > 0 && Math.hypot(b.x - x, b.z - z) < radius) bochkagaZarar(G, b, zarar);
}
function bochkagaZarar(G, b, zarar) {
  if (b.jon <= 0) return;
  b.jon -= zarar;
  if (b.jon <= 0) portla(G, b.x, b.z, BOCHKA.radius, BOCHKA.zarar);
}

// ── Otish ──
function ot(G, p) {
  const q = QUROLLAR[p.qurol], asos = Math.atan2(p.nz, p.nx);
  p.otKut = q.oraliq; p.oq[p.qurol]--;
  G.hodisalar.push({ tur: 'otdi', p, qurol: p.qurol });
  for (let i = 0; i < q.dona; i++) {
    const b = asos + (q.dona > 1 ? (i / (q.dona - 1) - .5) * 2 * q.yoyilish + rnd(-.03, .03) : rnd(-q.yoyilish, q.yoyilish)), dx = Math.cos(b), dz = Math.sin(b);
    let masofa = q.masofa;
    for (let t = .2; t < masofa; t += .15) if (toliq(p.x + dx * t, p.z + dz * t)) { masofa = t; break; }
    let nishon = null, bochka = false;
    const tek = (o, bch) => {
      const rx = o.x - p.x, rz = o.z - p.z, t = rx * dx + rz * dz;
      if (t > -.2 && t - o.r < masofa && Math.abs(rx * dz - rz * dx) < o.r + .08) { masofa = Math.max(.1, t - o.r); nishon = o; bochka = bch; }
    };
    for (const z of G.zombilar) if (z.jon > 0 && z.chiqish < .5) tek(z, false);
    for (const o of G.bochkalar) if (o.jon > 0) tek(o, true);
    const x = p.x + dx * masofa, z = p.z + dz * masofa;
    G.hodisalar.push({ tur: 'iz', p, x, z, tegdi: !!nishon && !bochka });
    if (nishon) bochka ? bochkagaZarar(G, nishon, q.zarar * zararKoeff(G)) : zombigaZarar(G, nishon, q.zarar * zararKoeff(G), dx, dz);
  }
  if (p.oq[p.qurol] <= 0) qaytaOqla(G, p);
}
export function qaytaOqla(G, p) {
  const q = QUROLLAR[p.qurol];
  if (!p.tirik || p.qaytaKut > 0 || p.oq[p.qurol] >= q.oqdon) return;
  p.qaytaKut = q.qayta; G.hodisalar.push({ tur: 'qayta', p });
}
export function qurolAl(G, p, tur) { if (p.tirik && G.qurollar.includes(tur) && p.qurol !== tur) { p.qurol = tur; p.qaytaKut = 0; p.otKut = .15; if (p.oq[tur] <= 0) qaytaOqla(G, p); G.hodisalar.push({ tur: 'almashdi', p }); } }
export const keyingiQurol = (G, p, y = 1) => qurolAl(G, p, G.qurollar[(G.qurollar.indexOf(p.qurol) + y + G.qurollar.length) % G.qurollar.length]);
export function granataOt(G, p, masofa = 6) {
  if (!p.tirik || p.granata <= 0 || G.holat !== 'jang') return false;
  p.granata--;
  const d = Math.max(1.5, Math.min(8, masofa));
  G.granatalar.push({ id: G.id++, x0: p.x, z0: p.z, x: p.x, z: p.z, x1: Math.max(.5, Math.min(ENI - .5, p.x + p.nx * d)), z1: Math.max(.5, Math.min(BOYI - .5, p.z + p.nz * d)), t: 0 });
  G.hodisalar.push({ tur: 'uloqtirdi', p });
  return true;
}
export function avtoNishon(G, p, mx = 0, mz = 0) {    // ko'rinib turgan eng yaqin zombiga qaratadi
  let eng = 15, n = null;
  for (const z of G.zombilar) { const d = uzoq(p, z) - z.r; if (d < eng && z.chiqish < .5 && korinadi(p, z)) { eng = d; n = z; } }
  if (n) { const d = uzoq(p, n) || 1; p.nx = (n.x - p.x) / d; p.nz = (n.z - p.z) / d; } else if (mx || mz) { const d = Math.hypot(mx, mz); p.nx = mx / d; p.nz = mz / d; }
  return n;
}

// ── To'lqin va do'kon ──
function tolqinBoshla(G) {
  G.holat = 'jang'; G.navbat = []; G.chiqKut = 0;
  for (const [tur, n] of Object.entries(tolqinTarkibi(G.tolqin))) for (let i = 0; i < Math.round(n * (G.kishi === 2 && tur !== 'bosh' ? 1.5 : 1)); i++) G.navbat.push(tur);
  G.navbat.sort((a, b) => (b === 'bosh') - (a === 'bosh') || Math.random() - .5);
  G.hodisalar.push({ tur: 'boshlandi' });
}
function yonidagiJoy(o) {                             // uy ichiga tushib qolmaydigan joy
  for (let i = 0; i < 20; i++) { const n = { x: o.x + rnd(-2.5, 2.5), z: o.z + rnd(-2.5, 2.5) }; if (!toliq(n.x, n.z) && korinadi(o, n)) return [n.x, n.z]; }
  return [o.x, o.z];
}
function zombiChiqar(G, tur, yaqin = null) {
  const tirik = G.oyinchilar.filter(p => p.tirik), joy = yaqin ? yonidagiJoy(yaqin)
    : (l => l[Math.floor(Math.random() * l.length)])(XARITA.qabrlar.filter(([x, z]) => tirik.every(p => Math.hypot(p.x - x, p.z - z) > 9)));
  const t = ZOMBILAR[tur], jon = t.jon * DARAJALAR[G.daraja].jon * (tur === 'bosh' ? (G.kishi === 2 ? 1.6 : 1) : 1 + (G.tolqin - 1) * .07);
  const z = { id: G.id++, tur, x: joy[0] + rnd(-.3, .3), z: joy[1] + rnd(-.3, .3), r: t.r, jon, toliq: jon, tezlik: t.tezlik * rnd(.88, 1.12), nx: 0, nz: 1, kut: 0, urish: 0, zarba: 0, chiqish: 1, yurdi: 0, korKut: 0, koradi: false, rejim: 'yur', rejimKut: 5 };
  itar(z, .42);
  G.zombilar.push(z);
}
export function dokon(G) {
  const b = [];
  for (const id of ['avtomat', 'miltiq']) b.push({ id, nom: QUROLLAR[id].nom, narx: QUROLLAR[id].narx, bor: G.qurollar.includes(id), izoh: id === 'avtomat' ? 'juda tez otadi' : 'yaqindan juda kuchli' });
  b.push({ id: 'zarar', nom: `KUCHLI O'Q ${G.zararDaraja}/4`, narx: 120 + G.zararDaraja * 80, bor: G.zararDaraja >= 4, izoh: "o'q zarari +25%" });
  b.push({ id: 'jonOshir', nom: `ZIRH ${G.jonDaraja}/3`, narx: 100 + G.jonDaraja * 60, bor: G.jonDaraja >= 3, izoh: 'eng ko\'p jon +25' });
  b.push({ id: 'davo', nom: 'DORI', narx: 40, bor: G.oyinchilar.every(p => p.jon >= p.toliqJon), izoh: 'jonni to\'ldiradi' });
  b.push({ id: 'granata', nom: 'GRANATA', narx: 35, bor: G.oyinchilar.every(p => p.granata >= 6), izoh: `+1 dona (sizda ${G.oyinchilar.map(p => p.granata).join(' va ')})` });
  return b;
}
export function ol(G, id) {
  const b = dokon(G).find(q => q.id === id);
  if (G.holat !== 'dokon' || !b || b.bor || G.tanga < b.narx) return false;
  G.tanga -= b.narx;
  if (QUROLLAR[id]) { G.qurollar.push(id); for (const p of G.oyinchilar) { p.oq[id] = QUROLLAR[id].oqdon; p.qurol = id; } }
  else if (id === 'zarar') G.zararDaraja++;
  else if (id === 'jonOshir') { G.jonDaraja++; for (const p of G.oyinchilar) { p.toliqJon += 25; p.jon += 25; } }
  else if (id === 'davo') for (const p of G.oyinchilar) p.jon = p.toliqJon;
  else for (const p of G.oyinchilar) p.granata = Math.min(6, p.granata + 1);
  G.hodisalar.push({ tur: 'oldiBuyum' });
  return true;
}
export function dokondanChiq(G) { if (G.holat === 'dokon') { G.tolqin++; G.holat = 'tayyor'; G.kut = 3; } }

function tolqinTugadi(G) {
  G.mukofot = 30 + G.tolqin * 10;
  G.tanga += G.mukofot;
  for (const b of G.buyumlar) if (b.tur === 'tanga') G.tanga += b.soni;                          // yerda qolgan tanga ham sizniki
  G.buyumlar = []; G.granatalar = [];
  bochkalarQoy(G);
  for (const p of G.oyinchilar) {
    if (!p.tirik) { p.tirik = true; p.jon = p.toliqJon / 2; [p.x, p.z] = XARITA.boshi; }          // yiqilgan sherik qaytadi
    p.qaytaKut = 0; for (const q of G.qurollar) p.oq[q] = QUROLLAR[q].oqdon;
  }
  G.holat = G.tolqin >= SOZLAMA.tolqinlar ? 'galaba' : 'dokon';
  G.hodisalar.push({ tur: G.holat === 'galaba' ? 'galaba' : 'tugadi' });
}

// ── Bitta qadam. kir[i] = { mx, mz — yurish, ot — otyaptimi } ──
export function qadam(G, dt, kir) {
  if (G.holat !== 'jang' && G.holat !== 'tayyor') return;
  G.vaqt += dt;
  for (const p of G.oyinchilar) {
    p.zarba = Math.max(0, p.zarba - dt);
    if (!p.tirik) continue;
    const k = kir[p.id] ?? {}, l = Math.hypot(k.mx || 0, k.mz || 0);
    if (l > .1) {
      const t = SOZLAMA.tezlik * dt / Math.max(1, l);
      p.x += k.mx * t; p.z += k.mz * t; p.yurdi += SOZLAMA.tezlik * dt;
    }
    for (const b of G.bochkalar) if (b.jon > 0) doiradan(p, .4, b);
    itar(p, .4);
    p.otKut = Math.max(0, p.otKut - dt);
    if (p.qaytaKut > 0 && (p.qaytaKut -= dt) <= 0) { p.qaytaKut = 0; p.oq[p.qurol] = QUROLLAR[p.qurol].oqdon; }
    if (k.ot && p.otKut <= 0 && p.qaytaKut <= 0) { if (p.oq[p.qurol] > 0) ot(G, p); else qaytaOqla(G, p); }
  }
  if (G.holat === 'tayyor') { if ((G.kut -= dt) <= 0) tolqinBoshla(G); return; }

  if (G.navbat.length && G.zombilar.length < SOZLAMA.engKop && (G.chiqKut -= dt) <= 0) { zombiChiqar(G, G.navbat.shift()); G.chiqKut = Math.max(.25, 1.1 - G.tolqin * .08) / G.kishi; }
  if ((G.yolKut -= dt) <= 0) { G.yolKut = .2; yolHisobla(G); }
  for (const z of G.zombilar) zombiQadam(G, z, dt);
  for (let i = 0; i < G.zombilar.length; i++) for (let j = i + 1; j < G.zombilar.length; j++) {   // bir-birining ichiga kirmasin
    const a = G.zombilar[i], b = G.zombilar[j], dx = b.x - a.x, dz = b.z - a.z, m = (a.r + b.r) * .9;
    if (Math.abs(dx) > m || Math.abs(dz) > m) continue;
    const d = Math.hypot(dx, dz) || .01;
    if (d < m) { const s = (m - d) / 2 / d; if (a.tur !== 'bosh') { a.x -= dx * s; a.z -= dz * s; } if (b.tur !== 'bosh') { b.x += dx * s; b.z += dz * s; } }
  }
  for (const z of G.zombilar) if (z.jon > 0) itar(z, .42);

  for (const g of G.granatalar) { g.t += dt / GRANATA.uchish; const t = Math.min(1, g.t); g.x = g.x0 + (g.x1 - g.x0) * t; g.z = g.z0 + (g.z1 - g.z0) * t; if (g.t >= 1) portla(G, g.x1, g.z1, GRANATA.radius, GRANATA.zarar); }
  G.granatalar = G.granatalar.filter(g => g.t < 1);
  G.bochkalar = G.bochkalar.filter(b => b.jon > 0);
  G.zombilar = G.zombilar.filter(z => z.jon > 0);
  G.buyumlar = G.buyumlar.filter(b => {
    for (const p of G.oyinchilar) {
      if (!p.tirik || (b.tur === 'jon' && p.jon >= p.toliqJon)) continue;
      const d = uzoq(p, b);
      if (d < .7) { if (b.tur === 'tanga') G.tanga += b.soni; else p.jon = Math.min(p.toliqJon, p.jon + b.soni); G.hodisalar.push({ tur: 'yigdi', nima: b.tur, x: b.x, z: b.z }); return false; }
      if (d < 3) { b.x += (p.x - b.x) / d * 9 * dt; b.z += (p.z - b.z) / d * 9 * dt; }
    }
    return true;
  });
  if (G.oyinchilar.every(p => !p.tirik)) { G.holat = 'maglub'; G.hodisalar.push({ tur: 'maglub' }); } else if (!G.navbat.length && !G.zombilar.length) tolqinTugadi(G);
}

function zombiQadam(G, z, dt) {
  if (z.jon <= 0) return;
  z.zarba = Math.max(0, z.zarba - dt); z.kut -= dt;
  if (z.chiqish > 0) { z.chiqish -= dt / .8; return; }                                            // yerdan chiqyapti
  let p = null, d = 1e9;
  for (const o of G.oyinchilar) if (o.tirik) { const u = uzoq(o, z); if (u < d) { d = u; p = o; } }
  if (!p) return;
  const t = ZOMBILAR[z.tur], yetish = z.r + .4 + .2;
  if (z.tur === 'bosh' && boshQadam(G, z, p, d, dt)) return;
  if (z.urish > 0) { if ((z.urish -= dt) <= 0 && d < yetish + .35) oyinchigaZarar(G, p, t.zarar); return; }
  if (d < yetish && z.kut <= 0) { z.urish = .28; z.kut = 1; z.nx = (p.x - z.x) / d; z.nz = (p.z - z.z) / d; return; }      // qo'l ko'tardi: qochib ulguring!
  if ((z.korKut -= dt) <= 0) { z.korKut = .25; z.koradi = d < 12 && korinadi(z, p); }
  let [dx, dz] = z.koradi ? [p.x - z.x, p.z - z.z] : yolYonalishi(G, z);
  const l = Math.hypot(dx, dz);
  if (l < .01 || d < yetish * .85) return;
  z.nx += (dx / l - z.nx) * Math.min(1, dt * 10); z.nz += (dz / l - z.nz) * Math.min(1, dt * 10);
  z.x += dx / l * z.tezlik * dt; z.z += dz / l * z.tezlik * dt; z.yurdi += z.tezlik * dt;
}
// Bosh zombi: to'xtaydi (ogohlantirish) → otiladi → devorga urilsa, karaxt bo'ladi
function boshQadam(G, z, p, d, dt) {
  z.rejimKut -= dt;
  if (z.rejim === 'yur') {
    if (z.rejimKut > 0) return false;
    if (z.jon < z.toliq * .75 && G.zombilar.length < 14) { for (let i = 0; i < 3 * G.kishi; i++) zombiChiqar(G, 'oddiy', z); G.hodisalar.push({ tur: 'chaqirdi', z }); }
    z.rejim = 'shayla'; z.rejimKut = .85; z.urish = 0; G.hodisalar.push({ tur: 'shaylandi', z });
  } else if (z.rejim === 'shayla') {
    z.nx = (p.x - z.x) / d; z.nz = (p.z - z.z) / d;
    if (z.rejimKut <= 0) { z.rejim = 'otil'; z.rejimKut = .9; z.urdi = false; }
  } else if (z.rejim === 'otil') {
    z.x += z.nx * 11 * dt; z.z += z.nz * 11 * dt; z.yurdi += 11 * dt;
    for (const o of G.oyinchilar) if (!z.urdi && o.tirik && uzoq(o, z) < z.r + .5) { z.urdi = true; oyinchigaZarar(G, o, ZOMBILAR.bosh.zarar); }
    const devorga = itar(z, .6);
    if (devorga) G.hodisalar.push({ tur: 'devorga', z });
    if (devorga || z.rejimKut <= 0) { z.rejim = 'karaxt'; z.rejimKut = devorga ? 1.8 : .6; }
  } else if (z.rejimKut <= 0) { z.rejim = 'yur'; z.rejimKut = rnd(3.5, 5.5); }
  return true;
}
