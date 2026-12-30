// ───────────── MODELLAR (oddiy qutilardan). Hammasi −Z tomonga qaraydi ─────────────
import * as THREE from 'three';

const kub = new THREE.BoxGeometry(1, 1, 1), silindr = new THREE.CylinderGeometry(.5, .5, 1, 8), materiallar = {};
const mat = (rang, nur = false) => materiallar[rang + nur] ??= nur ? new THREE.MeshBasicMaterial({ color: rang }) : new THREE.MeshLambertMaterial({ color: rang });
export function quti(g, rang, w, h, d, x, y, z, { nur = false, geo = kub } = {}) {
  const m = new THREE.Mesh(geo, mat(rang, nur));
  m.scale.set(w, h, d); m.position.set(x, y, z);
  g.add(m);
  return m;
}
function bogin(g, x, y, yasa) { const b = new THREE.Group(); b.position.set(x, y, 0); yasa(b); g.add(b); return b; }        // aylanadigan oyoq/qo'l

export const RANG = ['#4aa3ff', '#ffb03a'];
export function oyinchiModeli(i) {
  const g = new THREE.Group(), u = g.userData, r = RANG[i];
  u.oyoq = [-1, 1].map(s => bogin(g, s * .14, .5, b => { quti(b, '#2c3350', .2, .5, .22, 0, -.25, 0); quti(b, '#15182a', .22, .12, .3, 0, -.46, -.04); }));
  quti(g, r, .56, .56, .34, 0, .78, 0); quti(g, '#39415e', .4, .42, .16, 0, .8, .24);
  quti(g, '#f0c49a', .34, .32, .32, 0, 1.24, 0); quti(g, r, .38, .13, .38, 0, 1.42, 0); quti(g, r, .3, .05, .2, 0, 1.38, -.26);
  quti(g, r, .15, .15, .5, .24, .88, -.3); quti(g, r, .15, .15, .5, -.18, .88, -.3);
  u.qurollar = {
    toponcha: new THREE.Group(), avtomat: new THREE.Group(), miltiq: new THREE.Group(),
  };
  quti(u.qurollar.toponcha, '#20232e', .1, .13, .34, .08, .92, -.68);
  quti(u.qurollar.avtomat, '#20232e', .13, .16, .75, .06, .92, -.7); quti(u.qurollar.avtomat, '#4a4f5e', .09, .28, .12, .06, .76, -.62);
  quti(u.qurollar.miltiq, '#6b4020', .14, .15, .4, .06, .9, -.5); quti(u.qurollar.miltiq, '#2b2f3c', .16, .11, .75, .06, .94, -.95);
  g.add(...Object.values(u.qurollar));
  u.olov = quti(g, '#ffe27a', .3, .3, .36, .07, .92, -1.2, { nur: true }); u.olov.visible = false;
  return g;
}

export function zombiModeli(tur) {
  const g = new THREE.Group(), u = g.userData;
  const [teri, kiyim, shim] = { oddiy: ['#7fae5c', '#7a4f3a', '#3a4258'], tez: ['#b7c46a', '#a83a3a', '#2f2f3a'], semiz: ['#5f9a6e', '#5a4a7a', '#33304a'], bosh: ['#8ac04a', '#4a1f2b', '#2a1a22'] }[tur];
  u.oyoq = [-1, 1].map(s => bogin(g, s * .15, .5, b => quti(b, shim, .2, .5, .22, 0, -.25, 0)));
  const s = tur === 'semiz' ? 1.35 : 1;
  quti(g, kiyim, .54 * s, .56, .32 * s * s, 0, .78, 0); quti(g, teri, .2, .18, .02, .1, .7, -.17 * s * s);
  quti(g, teri, .36, .34, .34, 0, 1.25, -.03); quti(g, '#2a3320', .37, .08, .35, 0, 1.44, -.01);
  const koz = tur === 'bosh' ? '#ff3a2e' : tur === 'tez' ? '#ffb02e' : '#f7ffb0';
  quti(g, koz, .08, .08, .03, -.09, 1.28, -.21, { nur: true }); quti(g, koz, .08, .08, .03, .09, 1.28, -.21, { nur: true }); quti(g, '#3a1a1a', .16, .07, .03, 0, 1.14, -.21);
  u.qol = [-1, 1].map(q => bogin(g, q * .33 * s, .98, b => { quti(b, kiyim, .15, .15, .25, 0, 0, -.12); quti(b, teri, .13, .13, .36, 0, 0, -.4); }));
  if (tur === 'bosh') {
    for (const [x, h] of [[-.14, .2], [0, .32], [.14, .2]]) quti(g, '#d8d0b8', .08, h, .08, x, 1.46 + h / 2, 0);
    quti(g, '#6b6f80', .3, .16, .44, -.34, 1.1, 0); quti(g, '#6b6f80', .3, .16, .44, .34, 1.1, 0);
  }
  g.scale.setScalar(u.k = { oddiy: 1, tez: .92, semiz: 1.35, bosh: 2.3 }[tur]);
  return g;
}

const UY = ['#6d5a78', '#5a6a86', '#7d5f55', '#58766f', '#7a6f55'];
export function uy(w, d, i) {
  const g = new THREE.Group(), h = 1.9 + i % 3 * .35, r = UY[i % UY.length];
  quti(g, r, w, h, d, 0, h / 2, 0); quti(g, '#2b2f45', w + .2, .2, d + .2, 0, h + .05, 0); quti(g, '#3c4260', w - .5, .12, d - .5, 0, h + .16, 0);
  if (w > 2) {
    quti(g, '#8a8f9e', .7, .4, .6, w * .22, h + .4, -d * .15); quti(g, '#4a3a35', .4, .7, .4, -w * .3, h + .5, d * .1);
    quti(g, '#2a1d18', .75, 1.25, .06, 0, .62, d / 2 + .02);
    for (let x = -w / 2 + .8, n = 0; x < w / 2 - .4; x += 1.2, n++) if (Math.abs(x) > .7) { const yoniq = (n + i) % 2 === 0; quti(g, yoniq ? '#ffd97a' : '#1c2136', .6, .6, .06, x, 1.15, d / 2 + .02, { nur: yoniq }); }
  } else quti(g, '#8a8f9e', 1, .5, 1, 0, h + .4, 0);
  return g;
}
export function mashina(w, d, i) {
  const g = new THREE.Group(), r = ['#a8413a', '#3a6a9a', '#b08a3a', '#5a7a4a'][i % 4], u = new THREE.Group();
  quti(u, r, 1.9, .45, .92, 0, .45, 0); quti(u, r, 1, .38, .84, -.1, .84, 0); quti(u, '#1c2438', 1.02, .24, .86, -.1, .86, 0);
  for (const [x, z] of [[-.6, -.42], [.6, -.42], [-.6, .42], [.6, .42]]) quti(u, '#14161f', .36, .36, .16, x, .2, z);
  if (i % 2) quti(u, '#fff2b0', .05, .14, .7, .96, .5, 0, { nur: true });
  if (d > w) u.rotation.y = Math.PI / 2;
  g.add(u);
  return g;
}
export function bochka() { const g = new THREE.Group(); quti(g, '#d8432e', .7, .9, .7, 0, .45, 0, { geo: silindr }); quti(g, '#ffd257', .73, .16, .73, 0, .5, 0, { geo: silindr }); return g; }
export function chiroq() { const g = new THREE.Group(); quti(g, '#3a4058', .12, 2.6, .12, 0, 1.3, 0); quti(g, '#3a4058', .6, .1, .12, .24, 2.6, 0); quti(g, '#fff0b8', .34, .12, .26, .42, 2.52, 0, { nur: true }); return g; }
export function qabr() { const g = new THREE.Group(); quti(g, '#3b2f2a', 1, .08, 1.3, 0, .04, .2); quti(g, '#7d8394', .7, .8, .16, 0, .4, -.5); quti(g, '#565c6e', .36, .08, .03, 0, .55, -.41); quti(g, '#565c6e', .08, .3, .03, 0, .5, -.41); return g; }
export function buyum(tur) { const g = new THREE.Group(); if (tur === 'tanga') quti(g, '#ffd257', .26, .26, .08, 0, .35, 0, { nur: true }); else { quti(g, '#f4f4f4', .46, .34, .3, 0, .35, 0); quti(g, '#ff3a4a', .26, .08, .32, 0, .35, 0, { nur: true }); quti(g, '#ff3a4a', .08, .24, .32, 0, .35, 0, { nur: true }); } return g; }
export function granata() { const g = new THREE.Group(); quti(g, '#4a7a3a', .24, .28, .24, 0, 0, 0); quti(g, '#ffd257', .1, .1, .1, 0, .18, 0, { nur: true }); return g; }
