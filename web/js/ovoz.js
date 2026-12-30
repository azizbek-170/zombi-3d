// ───────────── OVOZLAR ─────────────
// Tovush fayllari yo'q: hammasini brauzerning o'zi yaratadi.
let ctx = null, umumiy, shovqin, yoqilgan = true;
const oxirgi = {};

export function ovozniYoq() {
  if (ctx) { ctx.resume(); return; }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  umumiy = ctx.createGain(); umumiy.gain.value = yoqilgan ? .4 : 0; umumiy.connect(ctx.destination);
  shovqin = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = shovqin.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function ovozAlmashtir() { yoqilgan = !yoqilgan; if (ctx) umumiy.gain.value = yoqilgan ? .4 : 0; return yoqilgan; }
function pasay(kuch, davom, kech = 0) {
  const g = ctx.createGain(), t = ctx.currentTime + kech;
  g.gain.setValueAtTime(kuch, t); g.gain.exponentialRampToValueAtTime(.001, t + davom); g.connect(umumiy);
  return g;
}
function ton(dan, ga, davom, kuch, tur = 'square', kech = 0) {
  const o = ctx.createOscillator(), t = ctx.currentTime + kech;
  o.type = tur; o.frequency.setValueAtTime(dan, t); o.frequency.exponentialRampToValueAtTime(ga, t + davom);
  o.connect(pasay(kuch, davom, kech)); o.start(t); o.stop(t + davom);
}
function shuv(chastota, davom, kuch) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = shovqin; f.frequency.value = chastota;
  s.connect(f).connect(pasay(kuch, davom)); s.start(0, Math.random() * .4); s.stop(ctx.currentTime + davom);
}
const OVOZ = {
  toponcha: () => shuv(2600, .13, .4), avtomat: () => shuv(3200, .08, .3), miltiq: () => { shuv(1300, .3, .7); ton(120, 50, .15, .3); },
  portladi: () => { shuv(420, .7, .9); ton(90, 30, .5, .5, 'sine'); }, oldi: () => ton(190, 60, .18, .16, 'sawtooth'), urildi: () => ton(150, 70, .18, .4, 'sawtooth'),
  yiqildi: () => ton(300, 50, .7, .4, 'sawtooth'), qayta: () => { ton(500, 400, .05, .15); ton(700, 600, .05, .15, 'square', .18); }, almashdi: () => ton(600, 800, .05, .12),
  uloqtirdi: () => ton(400, 700, .12, .12, 'sine'), yigdi: () => ton(900, 1500, .08, .12, 'sine'), oldiBuyum: () => { ton(600, 600, .08, .2); ton(900, 900, .14, .2, 'square', .08); }, xato: () => ton(160, 130, .12, .25),
  ingra: () => ton(110, 70, .7, .13, 'sawtooth'), shaylandi: () => ton(80, 200, .7, .45, 'sawtooth'), chaqirdi: () => ton(200, 90, .8, .35, 'sawtooth'), devorga: () => shuv(300, .5, .9),
  boshlandi: () => { ton(220, 220, .2, .25, 'sawtooth'); ton(165, 165, .45, .3, 'sawtooth', .2); }, tugadi: () => { ton(520, 520, .12, .2); ton(780, 780, .25, .2, 'square', .13); },
  galaba: () => [523, 659, 784, 1046].forEach((f, i) => ton(f, f, .2, .25, 'square', i * .16)), maglub: () => [300, 220, 150].forEach((f, i) => ton(f, f * .85, .35, .3, 'sawtooth', i * .28)),
};
export function chal(nom) {
  if (!ctx || !OVOZ[nom] || ctx.currentTime - (oxirgi[nom] ?? -1) < .04) return;
  oxirgi[nom] = ctx.currentTime;
  OVOZ[nom]();
}
