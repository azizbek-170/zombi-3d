// ───────────── SOZLAMALAR: o'yinni shu yerdan o'zgartiring ─────────────
export const SOZLAMA = {
  piksel: 2,            // katta son = yirikroq piksel, tezroq ishlaydi
  tolqinlar: 10,
  jon: 100,
  tezlik: 5,            // qahramon tezligi
  tanga: 0,             // boshlang'ich tanga
  granata: 2,
  engKop: 40,           // bir vaqtda maydondagi zombilar soni
};

export const QUROLLAR = {
  toponcha: { nom: "TO'PPONCHA", zarar: 20, oraliq: .26, oqdon: 12, qayta: .9, dona: 1, yoyilish: .03, masofa: 16, narx: 0 },
  avtomat: { nom: 'AVTOMAT', zarar: 15, oraliq: .09, oqdon: 30, qayta: 1.4, dona: 1, yoyilish: .09, masofa: 16, narx: 150 },
  miltiq: { nom: 'MILTIQ', zarar: 19, oraliq: .65, oqdon: 6, qayta: 1.5, dona: 7, yoyilish: .2, masofa: 9, narx: 220 },
};
export const GRANATA = { zarar: 130, radius: 3, uchish: .6 };
export const BOCHKA = { jon: 30, zarar: 150, radius: 3.2 };

export const ZOMBILAR = {
  oddiy: { nom: 'oddiy', jon: 40, tezlik: 2.3, zarar: 10, r: .42, tanga: 5, ochko: 10 },
  tez: { nom: 'tez', jon: 26, tezlik: 4.1, zarar: 8, r: .38, tanga: 6, ochko: 15 },
  semiz: { nom: 'semiz', jon: 210, tezlik: 1.6, zarar: 25, r: .7, tanga: 18, ochko: 50 },
  bosh: { nom: 'BOSH ZOMBI', jon: 3200, tezlik: 2, zarar: 32, r: 1.1, tanga: 0, ochko: 1000 },
};
export const DARAJALAR = [
  { nom: 'OSON', jon: .8, zarar: .6 },
  { nom: "O'RTA", jon: 1, zarar: 1 },
  { nom: 'QIYIN', jon: 1.3, zarar: 1.4 },
];

// w-to'lqinda qaysi zombidan nechta keladi
export function tolqinTarkibi(w) {
  const t = { oddiy: 6 + 2 * w, tez: Math.max(0, (w - 1) * 2), semiz: Math.max(0, w - 3) };
  return w === SOZLAMA.tolqinlar ? { bosh: 1, oddiy: 14, tez: 10, semiz: 3 } : t;
}

// Shaharcha: [x, z, eni, bo'yi]. 1 birlik = 1 qadam
export const XARITA = {
  eni: 40, boyi: 30, boshi: [20, 15],
  uylar: [[4, 4, 6, 4], [15, 3, 5, 4], [26, 4, 7, 4], [4, 13, 4, 5], [32, 12, 4, 6], [5, 22, 7, 4], [17, 23, 6, 4], [28, 22, 6, 4], [13, 12, 2, 2], [26, 16, 2, 2]],
  mashinalar: [[11, 9, 2, 1], [23, 10, 1, 2], [10, 19, 1, 2], [24, 20, 2, 1], [18, 19, 2, 1], [35, 9, 2, 1]],
  bochkalar: [[15.5, 9.5], [30.5, 10.5], [11.5, 16.5], [30.5, 19.8], [20.5, 21.5], [2.5, 20.5], [37.5, 4.5]],
  chiroqlar: [[12.5, 10.5], [24.5, 8.5], [9.5, 20.5], [29.5, 14.5], [25.5, 22.5]],
  qabrlar: [[2, 2], [1.5, 10.5], [1.5, 20], [1.5, 28], [12.5, 1.5], [23, 1.5], [37, 1.8], [38.5, 10.5], [38.5, 20], [38.3, 28], [14.5, 28.5], [25.5, 28.5]],
};
