// ───────────── KO'RINISH: mantiq.js dagi holatni 3D da chizadi ─────────────
import * as THREE from 'three';
import { SOZLAMA, XARITA } from './sozlama.js';
import * as M from './modellar.js';

const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a);
export const render = new THREE.WebGLRenderer({ canvas: $('sahna') });
export const sahna = new THREE.Scene();
export const kamera = new THREE.PerspectiveCamera(42, 1, .5, 120);
sahna.background = new THREE.Color('#141a2e');
sahna.fog = new THREE.Fog('#141a2e', 24, 60);
sahna.add(new THREE.HemisphereLight('#9fb4ff', '#4a4460', 1.9));
const oy = new THREE.DirectionalLight('#b8c8ff', 1.1); oy.position.set(-8, 14, 6); sahna.add(oy);

// ── Shaharcha (bir marta yasaladi) ──
{
  const k = 8, c = document.createElement('canvas'), W = XARITA.eni, H = XARITA.boyi;
  c.width = W * k; c.height = H * k;
  const g = c.getContext('2d');
  for (let x = 0; x < W; x++) for (let z = 0; z < H; z++) { g.fillStyle = (x + z) % 2 ? '#454b5e' : '#484f63'; g.fillRect(x * k, z * k, k, k); }
  for (const [x, z, w, h] of XARITA.uylar) { g.fillStyle = '#6a6f80'; g.fillRect((x - 1) * k, (z - 1) * k, (w + 2) * k, (h + 2) * k); g.fillStyle = '#7b8092'; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if ((i + j) % 2) g.fillRect((x + i) * k, (z + j) * k, k, k); }
  g.fillStyle = '#c9c49a'; for (let x = 1; x < W; x += 2) g.fillRect(x * k, 10.4 * k, k, 2); for (let z = 1; z < H; z += 2) g.fillRect(24.4 * k, z * k, 2, k);
  for (const [x, z] of XARITA.qabrlar) { g.fillStyle = '#3f5a3c'; g.fillRect((x - 1.5) * k, (z - 1.5) * k, 3 * k, 3 * k); }
  for (let i = 0; i < 500; i++) { g.fillStyle = Math.random() < .5 ? '#3a4052' : '#565d72'; g.fillRect(rnd(0, W * k), rnd(0, H * k), rnd(1, 4), rnd(1, 3)); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const yer = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t }));
  yer.position.set(W / 2, 0, H / 2); sahna.add(yer);
  const atrof = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#26352c' }));
  atrof.position.set(W / 2, -.05, H / 2); sahna.add(atrof);
  const qoy = (o, x, z) => { o.position.set(x, 0, z); sahna.add(o); };
  XARITA.uylar.forEach(([x, z, w, h], i) => qoy(M.uy(w, h, i), x + w / 2, z + h / 2));
  XARITA.mashinalar.forEach(([x, z, w, h], i) => qoy(M.mashina(w, h, i), x + w / 2, z + h / 2));
  XARITA.qabrlar.forEach(([x, z]) => qoy(M.qabr(), x, z));
  for (const [x, z] of XARITA.chiroqlar) { qoy(M.chiroq(), x, z); const n = new THREE.PointLight('#ffd690', 16, 9, 1.6); n.position.set(x + .4, 2.4, z); sahna.add(n); }
  const devor = new THREE.Group();                   // atrofdagi panjara
  for (let x = 0; x <= W; x += 2) for (const z of [-.2, H + .2]) M.quti(devor, '#4a3a30', .16, 1, .16, x, .5, z);
  for (let z = 0; z <= H; z += 2) for (const x of [-.2, W + .2]) M.quti(devor, '#4a3a30', .16, 1, .16, x, .5, z);
  for (const y of [.4, .8]) { for (const z of [-.2, H + .2]) M.quti(devor, '#5f4a3c', W, .1, .08, W / 2, y, z); for (const x of [-.2, W + .2]) M.quti(devor, '#5f4a3c', .08, .1, H, x, y, H / 2); }
  sahna.add(devor);
}
const chaqnash = new THREE.PointLight('#ffb050', 0, 12, 1.5); sahna.add(chaqnash);               // otish va portlash nuri

// ── Kamera ──
const kor = { x: XARITA.eni / 2, z: XARITA.boyi / 2, uzoq: 17, silkin: 0 };
export function olcham() {
  render.setSize(Math.ceil(innerWidth / SOZLAMA.piksel), Math.ceil(innerHeight / SOZLAMA.piksel), false);
  $('hud').width = innerWidth; $('hud').height = innerHeight;
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
}
addEventListener('resize', olcham); olcham();
function kameraYur(G, dt, darrov) {
  let t = G.oyinchilar.filter(p => p.tirik); if (!t.length) t = G.oyinchilar;
  const xs = t.map(p => p.x), zs = t.map(p => p.z), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
  const dx = Math.max(...xs) - Math.min(...xs), dz = Math.max(...zs) - Math.min(...zs), tik = kamera.aspect < 1 ? 1.25 : 1;
  const uzoq = Math.max(16.5 * tik, (dx + 7) / kamera.aspect * 1.45, (dz + 7) * 1.5), f = darrov ? 1 : Math.min(1, dt * 6);          // ikkalasi ham ekranda tursin
  kor.x += (x - kor.x) * f; kor.z += (z - kor.z) * f; kor.uzoq += (uzoq - kor.uzoq) * f;
  kor.silkin = Math.max(0, kor.silkin - dt * 1.5);
  const s = kor.silkin * .5, a = 1.08;
  kamera.position.set(kor.x + rnd(-s, s), Math.sin(a) * kor.uzoq, kor.z + Math.cos(a) * kor.uzoq + rnd(-s, s));
  kamera.lookAt(kor.x, 0, kor.z); kamera.updateMatrixWorld();
  sahna.fog.near = kor.uzoq + 6; sahna.fog.far = kor.uzoq + 34;
}
const v = new THREE.Vector3(), nur = new THREE.Raycaster(), p2 = new THREE.Vector2(), tekis = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.8);
export function ekranda(x, y, z) { v.set(x, y, z).project(kamera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
export function yerda(px, py) { p2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); nur.setFromCamera(p2, kamera); return nur.ray.intersectPlane(tekis, v) ? { x: v.x, z: v.z } : null; }

// ── Effektlar ──
const kub = new THREE.BoxGeometry(1, 1, 1), matlar = {}, mat = r => matlar[r] ??= new THREE.MeshBasicMaterial({ color: r });
let uchqunlar = [], izlar = [], toliqin = [], doglar = [], qoldiq = [];
function uchqun(x, y, z, rang, soni, tez = 3, olcham = .14) {
  for (let i = 0; i < soni && uchqunlar.length < 350; i++) {
    const o = new THREE.Mesh(kub, mat(rang)), umr = rnd(.25, .6);
    o.position.set(x, y, z); sahna.add(o);
    uchqunlar.push({ o, v: new THREE.Vector3(rnd(-1, 1), rnd(.2, 1.3), rnd(-1, 1)).multiplyScalar(tez), umr, bosh: umr, olcham });
  }
}
const dogGeo = new THREE.CircleGeometry(.5, 7).rotateX(-Math.PI / 2), dogMat = ['#3f6a2e', '#22242c'].map(color => new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2 }));
function dog(x, z, r, i) { const o = new THREE.Mesh(dogGeo, dogMat[i]); o.position.set(x, .015 + doglar.length % 20 * .0006, z); o.rotation.y = rnd(0, 6); o.scale.setScalar(r); sahna.add(o); doglar.push(o); if (doglar.length > 60) sahna.remove(doglar.shift()); }
const halqaGeo = new THREE.RingGeometry(.8, 1, 28).rotateX(-Math.PI / 2);
function otishBoshi(p) { return [p.x + p.nx * .95 - p.nz * .07, p.z + p.nz * .95 + p.nx * .07]; }

export function hodisaKorsat(h) {
  if (h.tur === 'otdi') { const o = objlar.oyinchilar.get(h.p.id); if (o) o.userData.olovKut = .05; const [x, z] = otishBoshi(h.p); chaqnash.position.set(x, 1.2, z); chaqnash.intensity = 14; if (h.qurol === 'miltiq') kor.silkin = Math.max(kor.silkin, .18); }
  else if (h.tur === 'iz') {
    const [x, z] = otishBoshi(h.p), a = new THREE.Vector3(x, .92, z), b = new THREE.Vector3(h.x, .85, h.z);
    if (a.distanceTo(b) > .3 && Math.hypot(h.x - h.p.x, h.z - h.p.z) > 1.1) { const o = new THREE.Mesh(kub, mat('#fff0a8')); o.position.copy(a).add(b).multiplyScalar(.5); o.lookAt(b); o.scale.set(.05, .05, a.distanceTo(b)); sahna.add(o); izlar.push({ o, umr: .06 }); }
    uchqun(h.x, .85, h.z, h.tegdi ? '#8ad04a' : '#d8d0b8', h.tegdi ? 3 : 2, 2.2, .1);
  } else if (h.tur === 'oldi') {
    const b = h.z.tur === 'bosh'; uchqun(h.z.x, .8, h.z.z, '#8ad04a', b ? 60 : 9, b ? 7 : 3.4, b ? .35 : .17); dog(h.z.x, h.z.z, h.z.r * rnd(1.6, 2.6), 0);
    const o = objlar.zombilar.get(h.z.id); if (o) { objlar.zombilar.delete(h.z.id); qoldiq.push({ o, t: 0 }); }                                     // yiqilib, yerga singadi
    if (b) kor.silkin = 1;
  } else if (h.tur === 'portladi') {
    uchqun(h.x, .5, h.z, '#ff9a2e', 22, 6.5, .32); uchqun(h.x, .5, h.z, '#ffe27a', 10, 4, .24); uchqun(h.x, .5, h.z, '#4a4a55', 10, 4, .34); dog(h.x, h.z, 2.6, 1);
    const o = new THREE.Mesh(halqaGeo, new THREE.MeshBasicMaterial({ color: '#ffd257', transparent: true })); o.position.set(h.x, .1, h.z); sahna.add(o); toliqin.push({ o, t: 0, r: h.radius });
    chaqnash.position.set(h.x, 1.5, h.z); chaqnash.intensity = 60; kor.silkin = Math.max(kor.silkin, .6);
  } else if (h.tur === 'urildi') { uchqun(h.p.x, 1, h.p.z, '#ff5a45', 7, 2.6, .12); kor.silkin = Math.max(kor.silkin, .3); }
  else if (h.tur === 'yigdi') uchqun(h.x, .5, h.z, h.nima === 'tanga' ? '#ffd257' : '#7fff8a', 4, 2, .1);
  else if (h.tur === 'devorga') { uchqun(h.z.x + h.z.nx, 1.2, h.z.z + h.z.nz, '#b8b0a0', 20, 5, .25); kor.silkin = .7; }
}

// ── Holatni 3D ga ko'chirish ──
const objlar = { oyinchilar: new Map(), zombilar: new Map(), buyumlar: new Map(), granatalar: new Map(), bochkalar: new Map() };
export function tozala() {
  for (const r of Object.values(objlar)) { for (const o of r.values()) sahna.remove(o); r.clear(); }
  for (const u of [...uchqunlar, ...izlar, ...toliqin, ...qoldiq]) sahna.remove(u.o);
  for (const o of doglar) sahna.remove(o);
  uchqunlar = []; izlar = []; toliqin = []; doglar = []; qoldiq = []; chaqnash.intensity = 0; ogoh.visible = false; darrov = true;
}
let darrov = true, vaqt = 0;
function moslash(nom, royxat, yasa, joyla) {
  const m = objlar[nom], bor = new Set();
  for (const n of royxat) { bor.add(n.id); let o = m.get(n.id); if (!o) { m.set(n.id, o = yasa(n)); sahna.add(o); } o.position.x = n.x; o.position.z = n.z; joyla(o, n); }
  for (const [id, o] of m) if (!bor.has(id)) { sahna.remove(o); m.delete(id); }
}
const qara = (o, n, f) => { const b = Math.atan2(-n.nx, -n.nz) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(b), Math.cos(b)) * f; };
const ogoh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9).rotateX(-Math.PI / 2).translate(0, 0, -4.5), new THREE.MeshBasicMaterial({ color: '#ff3a2e', transparent: true, opacity: .35, depthWrite: false }));
ogoh.visible = false; sahna.add(ogoh);

export function chiz(G, dt) {
  vaqt += dt;
  moslash('oyinchilar', G.oyinchilar, p => M.oyinchiModeli(p.id), (o, p) => {
    const u = o.userData;
    qara(o, p, Math.min(1, dt * 25));
    const yurdi = p.yurdi - (u.oldin ?? p.yurdi) > .001; if (dt > 0) u.oldin = p.yurdi;
    u.oyoq.forEach((q, i) => { q.rotation.x = p.tirik && yurdi ? Math.sin(p.yurdi * 3.2) * .8 * (i ? 1 : -1) : 0; });
    for (const [n, q] of Object.entries(u.qurollar)) { q.visible = n === p.qurol; q.rotation.x = p.qaytaKut > 0 ? -.35 : 0; }
    u.olovKut = (u.olovKut ?? 0) - dt; u.olov.visible = u.olovKut > 0; u.olov.rotation.z = rnd(0, 3);
    o.rotation.x = p.tirik ? 0 : -Math.PI / 2; o.position.y = p.tirik ? 0 : .25; o.rotation.order = 'YXZ';
  });
  moslash('zombilar', G.zombilar, z => { const o = M.zombiModeli(z.tur); o.rotation.y = Math.atan2(-z.nx, -z.nz); o.rotation.order = 'YXZ'; return o; }, (o, z) => {
    const u = o.userData, q = Math.sin(z.yurdi * 3.4 / u.k + z.id), s = z.zarba > 0 ? 1.12 : 1;
    qara(o, z, Math.min(1, dt * 10));
    o.position.y = z.chiqish > 0 ? -1.6 * u.k * z.chiqish : 0;
    o.scale.set(u.k * s, u.k * (2 - s), u.k * s);
    u.oyoq.forEach((y, i) => { y.rotation.x = q * .7 * (i ? 1 : -1); });
    const kotar = z.urish > 0 || z.rejim === 'shayla' ? 1.1 : 0;
    u.qol.forEach((y, i) => { y.rotation.x = kotar + Math.sin(vaqt * 3 + z.id + i * 2) * .15; });
    o.rotation.x = z.rejim === 'otil' ? -.3 : 0; o.rotation.z = z.rejim === 'karaxt' ? Math.sin(vaqt * 9) * .15 : q * .06;
  });
  const b = G.zombilar.find(z => z.rejim === 'shayla');
  ogoh.visible = !!b; if (b) { ogoh.position.set(b.x, .06, b.z); ogoh.rotation.y = Math.atan2(-b.nx, -b.nz); ogoh.material.opacity = .25 + Math.abs(Math.sin(vaqt * 14)) * .3; }
  moslash('buyumlar', G.buyumlar, q => M.buyum(q.tur), (o, q) => { o.rotation.y = vaqt * 3 + q.id; o.position.y = Math.sin(vaqt * 4 + q.id) * .08; });
  moslash('granatalar', G.granatalar, M.granata, (o, q) => { o.position.y = .8 * (1 - q.t) + Math.sin(Math.min(1, q.t) * Math.PI) * 1.8 + .15; o.rotation.x = vaqt * 12; });
  moslash('bochkalar', G.bochkalar, M.bochka, () => {});

  uchqunlar = uchqunlar.filter(u => {
    u.v.y -= 11 * dt; u.o.position.addScaledVector(u.v, dt); if (u.o.position.y < .05) { u.o.position.y = .05; u.v.set(0, 0, 0); }
    u.o.scale.setScalar(Math.max(.01, u.umr / u.bosh * u.olcham));
    if ((u.umr -= dt) > 0) return true; sahna.remove(u.o); return false;
  });
  izlar = izlar.filter(i => { if ((i.umr -= dt) > 0) return true; sahna.remove(i.o); return false; });
  toliqin = toliqin.filter(h => { h.t += dt * 3; h.o.scale.setScalar(Math.max(.01, h.r * Math.min(1, h.t))); h.o.material.opacity = Math.max(0, 1 - h.t); if (h.t < 1) return true; sahna.remove(h.o); h.o.material.dispose(); return false; });
  qoldiq = qoldiq.filter(q => { q.t += dt; q.o.rotation.x = Math.min(1, q.t * 5) * Math.PI / 2; q.o.position.y = .2 - Math.max(0, q.t - .5); if (q.t < 1.1) return true; sahna.remove(q.o); return false; });
  chaqnash.intensity *= Math.exp(-dt * 16);
  kameraYur(G, dt, darrov); darrov = false;
}
