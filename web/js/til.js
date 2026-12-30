// ───────────── TIL: o'zbek, rus, ingliz ─────────────
// O'yin matnlari kodda o'zbekcha turadi. Ekranga chiqish paytida shu fayl ularni tarjima.js lug'atidan almashtiradi:
// sahifadagi yozuvlar (DOM) ham, canvas'ga chizilgan yozuvlar ham. Yangi matn qo'shsangiz, lug'atga bitta qator yozasiz.
import LUGAT from './tarjima.js';

const TILLAR = [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']], KALIT = 'oyin-til', kod = t => TILLAR.some(([k]) => k === t) ? t : null;
function tanla() {                                          // havoladagi ?til=en, keyin oldingi tanlov, keyin brauzer tili
  const h = kod(new URLSearchParams(location.search).get('til')); if (h) return h;
  try { const s = kod(localStorage.getItem(KALIT)); if (s) return s; } catch { /* saqlanmagan */ }
  const b = (navigator.language || '').slice(0, 2).toLowerCase(); return b === 'uz' ? 'uz' : ['ru', 'be', 'kk', 'ky', 'tg'].includes(b) ? 'ru' : 'en';
}
export const TIL = tanla();
const N = TIL === 'ru' ? 0 : 1, aniq = new Map(), qolip = [], xotira = new Map();
export const topilmadi = new Set();                         // sinash uchun: tarjimasi yo'q matnlar

const katta = s => s.split(/(\{\d\})/).map(q => /^\{\d\}$/.test(q) ? q : q.toUpperCase()).join('');
if (TIL !== 'uz') {
  const qosh = (k, t) => { if (!k.includes('{')) { if (!aniq.has(k)) aniq.set(k, t); } else qolip.push([new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$', 's'), t, k.replace(/\{\d\}/g, '').length, [...k.matchAll(/\{(\d)\}/g)].map(m => +m[1])]); };
  for (const [k, t] of Object.entries(LUGAT)) qosh(k, t[N]);
  for (const [k, t] of Object.entries(LUGAT)) { if (katta(k) !== k) qosh(katta(k), katta(t[N])); if (!k.includes('{') && k.length < 20) qosh(k.toLowerCase(), t[N].toLowerCase()); }
  qolip.sort((a, b) => b[2] - a[2]);                        // aniqrog'i avval
}
function izla(s) {
  if (aniq.has(s)) return aniq.get(s);
  for (const [r, t, , tartib] of qolip) { const m = r.exec(s); if (m) return t.replace(/\{(\d)\}/g, (_, i) => { const q = m[tartib.indexOf(+i) + 1]; return tarjima(q, true); }); }
  return null;
}
export function tarjima(s, ichki = false) {
  if (TIL === 'uz' || typeof s !== 'string' || !/[A-Za-z]{2}/.test(s)) return s;
  if (xotira.has(s)) return xotira.get(s);
  const [, bosh, ozak, oxir] = /^(\s*)(.*?)(\s*)$/s.exec(s); let n = aniq.get(ozak) ?? null;
  // Avval qatorlarga va keng bo'shliqlarga bo'lamiz, bo'linmaydigan bo'lak esa qolip bilan solishtiriladi
  if (n === null) for (const ajrat of [/(\n+)/, /(\s{2,}| · )/]) { const q = ozak.split(ajrat); if (q.length > 1) { n = q.map((x, i) => i % 2 ? x : tarjima(x)).join(''); break; } }
  n ??= izla(ozak);
  if (n === null) { n = ozak; if (!ichki) topilmadi.add(ozak); }
  if (xotira.size > 3000) xotira.clear();
  n = bosh + n + oxir; xotira.set(s, n); return n;
}

if (TIL !== 'uz') {
  // Canvas yozuvlari
  const P = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const asl = P[f]; P[f] = function (m, ...q) { return asl.call(this, tarjima(String(m)), ...q); }; }
  // Sahifadagi yozuvlar: brauzer ekranga chizishidan oldin almashadi
  const chiqdi = new WeakMap(), yoz = t => { const s = t.data; if (chiqdi.get(t) === s || /^(SCRIPT|STYLE)$/.test(t.parentNode?.nodeName)) return; const n = tarjima(s); chiqdi.set(t, n); if (n !== s) t.data = n; };
  const kor = e => { if (e.nodeType === 3) return yoz(e); if (e.nodeType !== 1 || e.id === 'tillar') return; if (e.title) e.title = tarjima(e.title); const w = document.createTreeWalker(e, 4); while (w.nextNode()) if (!w.currentNode.parentNode.closest?.('#tillar')) yoz(w.currentNode); e.querySelectorAll?.('[title]').forEach(q => { q.title = tarjima(q.title); }); };
  kor(document.body); document.title = tarjima(document.title);
  new MutationObserver(r => { for (const m of r) if (m.type === 'childList') m.addedNodes.forEach(kor); else if (m.type === 'characterData') yoz(m.target); else { const t = m.target, n = tarjima(t.title); if (n !== t.title) t.title = n; } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title'] });
}
document.documentElement.lang = TIL;

// Menyudagi til tugmalari. Til almashsa, sahifa qayta ochiladi.
const joy = document.getElementById('tanlovlar') ?? document.getElementById('tanlov');
if (joy) {
  const d = document.createElement('div'), st = document.createElement('style'); d.id = 'tillar'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Til / Язык / Language');
  st.textContent = '#oyna #tillar{display:flex;gap:6px;margin:0 0 10px;flex-basis:100%}#oyna #tillar button{all:unset;box-sizing:border-box;cursor:pointer;font:600 13px/1 system-ui,"Segoe UI",sans-serif;letter-spacing:0;text-transform:none;text-shadow:none;padding:8px 12px;min-height:32px;border-radius:4px;background:#0007;color:#fff}#oyna #tillar button:hover{background:#000b}#oyna #tillar button:focus-visible{outline:2px solid #fff;outline-offset:2px}#oyna #tillar button[aria-pressed=true]{background:#ffd23e;color:#14181f}'; document.head.append(st);
  for (const [k, n] of TILLAR) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.lang = k; b.setAttribute('aria-pressed', k === TIL); b.onclick = () => { if (k === TIL) return; try { localStorage.setItem(KALIT, k); } catch { /* saqlanmasa, havola orqali */ } const u = new URL(location.href); u.searchParams.set('til', k); location.replace(u); }; d.append(b); }
  if (getComputedStyle(joy.parentNode).textAlign === 'center') d.style.justifyContent = 'center';
  joy.prepend(d);
}
