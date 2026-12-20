// Gallery-guide engine v2 - French Avenue master guide (15 famous, 7 explained, 3 hisse).
// v2: living hook (bottle cascade + idle float, letter-rise headline, highlighter sweep), clock ring behind bottle,
// 3D verdict elements (img/vd) instead of flat cards, smells-like card with the inspired original.
// Hook: bottle fan -> 3-shelf cabinet (DIN / DATE / BOLD); 7 chapter stations; 2 hissa divider cards; final verdict 2x2 + LINK outro.
// seek(t) is pure: every frame is computed from t only.
const W = 1080, H = 1920;
window.MISSING = [];
const stage = document.getElementById('stage');
const mk = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || stage).appendChild(e); return e; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  out3: t => 1 - Math.pow(1 - t, 3), out5: t => 1 - Math.pow(1 - t, 5), in3: t => t * t * t,
  io3: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  io5: t => t < .5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2,
  ss: t => t * t * t * (t * (6 * t - 15) + 10),
  back: t => { const c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
const ICO = {
  spark: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  wave: '<path d="M3 9c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 4.3-2 6.5 0"/><path d="M3 15c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 4.3-2 6.5 0"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.4 3.6-8.8 1.6 1.4 2.4 3 2.6 4.6 1-.8 1.6-2 1.8-3.4 2.4 2 5 4.6 5 7.8 0 3.5-2.7 6-6.5 6z"/>',
  drop: '<path d="M12 3.5c3.2 4 6 7.2 6 10.4A6 6 0 0 1 6 13.9C6 10.7 8.8 7.5 12 3.5z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  chat: '<path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2z"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7s-5-2-6.5-4.5L3 13.5a1.6 1.6 0 0 1 2.6-1.8L8 14"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.3c-.6-.8-1.5-1.3-2.7-1.3-1.6 0-2.7.9-2.7 2s1 1.7 2.8 2 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.2 0-2.2-.5-2.8-1.3M12 6.5v11"/>',
  crown: '<path d="M4 17.5L3 8l5 4 4-7 4 7 5-4-1 9.5z"/><path d="M4.5 20.5h15"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  venus: '<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21M9 18h6"/>'
};
const icoSvg = (k, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${ICO[k].replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;

const P = (t, a, d) => cl((t - a) / d);
const NRM = s => s.toLowerCase().replace(/[^a-z0-9%]/g, '');
function find(ph, after) {
  const q = ph.split(/\s+/).map(NRM).filter(Boolean);
  for (let i = 0; i <= WORDS.length - q.length; i++) {
    if (WORDS[i][0] < after - 0.01) continue;
    let ok = true;
    for (let k = 0; k < q.length; k++) if (NRM(WORDS[i + k][2]) !== q[k]) { ok = false; break; }
    if (ok) return [i, i + q.length - 1];
  }
  MISSING.push(ph + '@' + after); return null;
}
const T = (ph, after = 0) => { const r = find(ph, after); return r ? WORDS[r[0]][0] : 0; };
const TE = (ph, after = 0) => { const r = find(ph, after); return r ? WORDS[r[1]][1] : 0; };
const T_END = WORDS[WORDS.length - 1][1];
let T_PF = T_END;   // follow card: set after OT (under the LINK bar)
let DUR = T_END + 3.2;
const S = (el, o) => { for (const k in o) el.style[k] = o[k]; };
const vis = (el, on) => { el.style.display = on ? '' : 'none'; };
const POS = '#2F7D4F', NEG = '#C8332E';

// ---------------- data ----------------
const IMG = {b1: [462, 866], b2: [428, 1332], b3: [705, 1726], b4: [532, 779], b5: [762, 1134], b6: [393, 882], b7: [512, 1399], i1: [427, 785], i2: [620, 1563], i3: [822, 1613], i4: [550, 880], i6: [456, 562], x1: [909, 2157], x2: [417, 1211], x3: [347, 935], x4: [430, 794], x5: [517, 1314], x6: [411, 939], x7: [675, 2000], x8: [280, 759] };
const CFG = { clockHand: true, numerals: false };   // clock 'kanta' (long hand) + Roman numerals on the dial
const BRAND = 'FRENCH AVENUE';
const HIS = [
  { k: 'FRESH', sub: 'din wale', ic: 'sun', col: '#2E8F7A', tag: 'FRESH WALE' },
  { k: 'MEETHE', sub: 'date wale', ic: 'heart', col: '#B5652A', tag: 'MEETHE WALE' },
  { k: 'BOLD', sub: 'sabse bold', ic: 'flame', col: '#A8392A', tag: 'SABSE BOLD' }];
// bg: light screen colour taken from the bottle (pastel only, never dark)
// vd/mn: [kicker, head, sub, phrase, key]; insp: [img, maker, name, phrase] (null = no smells-like in the VO)
const C = [
  { img: 'b1', h: 0, short: 'AETHER', pre: '', name: '|Aether', st: 'Pehla hai', np: 'Aether', acc: '#2F7F6E', glow: '#D3ECE3', bg: '#E3F3EC', ml: 100, price: 3750, conc: 'Extrait',
    notes: [['green-apple', 'Green apple', 'green apple'], ['bergamot', 'bergamot'], ['musk', 'musk']],
    insp: ['i1', 'Parfums de Marly', 'Greenley', 'Parfums de Marly Greenley'],
    vd: ['KHAASIYAT', 'thanda', 'aur saaf', 'thanda aur', 'cool_clean'],
    best: [['Office · College', 'Office', 'office'], ['Garmi', 'garmi', 'summer_day']] },
  { img: 'b2', h: 0, short: 'VULCAN FEU', pre: '', name: 'Vulcan |Feu', st: 'Dusra hai', np: 'Vulcan Feu', acc: '#1F8FA6', glow: '#CFEEF3', bg: '#E0F3F6', ml: 100, price: 3500, conc: 'EDP',
    notes: [['mango', 'Mango'], ['lemon', 'lemon'], ['ginger', 'ginger'], ['tonka', 'tonka']],
    insp: ['i2', 'Stéphane Humbert Lucas', 'God of Fire', 'God of Fire'],
    vd: ['KHAASIYAT', 'juicy', 'aur fruity', 'juicy aur', 'juicy'],
    best: [['Garmi', 'Garmi aur', 'summer_day'], ['Din', 'din ke', 'casual_outing']] },
  { img: 'b3', h: 1, short: 'LIQUID BRUN', pre: '', name: 'Liquid |Brun', st: 'Teesra hai', np: 'Liquid Brun', acc: '#9A4A2A', glow: '#F1DED2', bg: '#F6E8DF', ml: 100, price: 3399, conc: 'EDP',
    notes: [['cinnamon', 'Cinnamon'], ['cardamom', 'cardamom'], ['vanilla', 'bourbon vanilla', 'bourbon vanilla'], ['praline', 'praline']],
    insp: ['i3', 'Parfums de Marly', 'Althair', 'Parfums de Marly Althair'],
    vd: ['SABSE FAMOUS', 'brand ka', 'sabse famous', 'brand ka sabse', 'famous'],
    best: [['Date', 'Date aur', 'date'], ['Winter shaam', 'winter evening', 'winter_evening']] },
  { img: 'b4', h: 1, short: 'SPECTRE GHOST', pre: '', name: 'Spectre |Ghost', st: 'Chautha hai', np: 'Spectre Ghost', acc: '#6E625A', glow: '#E7E1DC', bg: '#EFEBE7', ml: 80, price: 3250, conc: 'EDP',
    notes: [['ginger', 'Ginger'], ['vanilla', 'vanilla'], ['amber', 'amber']],
    insp: ['i4', 'Nishane', 'Ani', 'Nishane Ani'],
    vd: ['KHAASIYAT', 'garam', 'aur meetha', 'garam aur', 'warm_sweet'],
    best: [['Winter', 'Winter aur', 'winter_night'], ['Shaam', 'shaam', 'evening']] },
  { img: 'b5', h: 1, short: 'NAUGHTY DATES', pre: 'Aromatix', name: 'Naughty |Dates', st: 'Panchwa hai', np: 'Aromatix Naughty Dates', acc: '#8A5426', glow: '#F0E1CF', bg: '#F5EADB', ml: 100, price: 4450, conc: 'Extrait',
    notes: [['dates', 'Khajoor', 'khajoor']],
    insp: null,
    vd: ['KHAASIYAT', 'meethi', 'garam smell', 'meethi garam', 'sweet_warm'],
    best: [['Winter night', 'winter night', 'winter_night'], ['Party', 'party', 'party']] },
  { img: 'b6', h: 2, short: 'ROYAL BLEND', pre: '', name: 'Royal |Blend', st: 'Chhatha hai', np: 'Royal Blend', acc: '#B57A12', glow: '#F7E8C6', bg: '#FBF1DA', ml: 100, price: 3299, conc: '',
    notes: [['cognac', 'Cognac'], ['cinnamon', 'cinnamon'], ['vanilla', 'vanilla']],
    insp: ['i6', 'Kilian', "Angels' Share", 'Kilian Angels Share'],
    vd: ['KHAASIYAT', 'shahi', 'aur garam', 'shahi aur', 'royal'],
    best: [['Khaas shaam', 'Khaas shaam', 'dinner'], ['Shaadi', 'shaadi', 'shaadi']] },
  { img: 'b7', h: 2, short: 'AMBER EMPIRE', pre: '', name: 'Amber |Empire', st: 'Saatwa hai', np: 'Amber Empire', acc: '#B0302A', glow: '#F4DCD8', bg: '#F8E6E3', ml: 100, price: 3750, conc: '',
    notes: [['vanilla', 'Vanilla'], ['cedar', 'cashmere wood', 'cashmere wood']],
    insp: null,
    vd: ['KHAASIYAT', 'woody', 'garam smell', 'wali garam', 'amber_warm'],
    best: [['Winter night', 'winter night', 'winter_night']],
    mn: ['DHYAN DE', 'garmi me', 'bhaari lagega', 'garmi me bhaari', 'strong_open'] },
];
const NCH = C.length;
const VIC = { cool_clean: 'snow', juicy: 'drop', famous: 'star', warm_sweet: 'flame', sweet_warm: 'heart', royal: 'crown', amber_warm: 'flame', strong_open: 'flame' };
// colour follows the meaning of the label: [medallion from, medallion to, kicker/bold word]
const VCOL = { cool_clean: ['#5FA8D3', '#2E6F9E', '#2E6F9E'], juicy: ['#F5A04A', '#D9711B', '#C9651A'], famous: ['#F0C24B', '#B8862A', '#A2741C'],
  warm_sweet: ['#E8A14F', '#A0611F', '#8E5418'], sweet_warm: ['#E7A86A', '#A8652A', '#94561F'], royal: ['#9B5BC4', '#5E2D86', '#6B3592'],
  amber_warm: ['#F0A848', '#B8641C', '#A5561A'], strong_open: ['#F08A3C', '#C8332E', '#C0392B'] };
const WALL = [['b3', '', 'Liquid Brun'], ['b2', '', 'Vulcan Feu'], ['b4', '', 'Spectre Ghost'], ['b1', '', 'Aether'], ['b6', '', 'Royal Blend'],
  ['b7', '', 'Amber Empire'], ['x1', '', 'Azzure Aoud'], ['x2', 'Zenith', 'Deep'], ['x3', 'Zenith', 'Santal'], ['x4', '', 'Safari Breeze'],
  ['x5', 'Liquid Brun', 'Limited Edition'], ['x6', 'Royal Blend', 'Nero'], ['x7', 'Vulcan', 'Baie'], ['b5', 'Aromatix', 'Naughty Dates'], ['x8', '', 'Cocoa Morado']];
const BG0 = '#F4F1EB';

// ---------------- times ----------------
const T_LENE = T('lene ka'), T_RUK = T('ruk jao'), T_FAM7 = T('Is brand'), T_SAAT = T('pandrah famous'), T_SABKI = T('sabki smell');
const T_GALAT = T('Galat wala'), T_PAISA = T('paisa barbad'), T_AAJ = T('Aaj sabse'), T_TEEN = T('teen hisso');
const T_HW = [T_TEEN + .25, T_TEEN + .55, T_TEEN + .85];
const T_H1 = T('Pehla hissa');
C.forEach(c => { c.t0 = T(c.st, 12); });
const T_OUT = T('Final verdict');
C.forEach((c, i) => { c.t1 = i < NCH - 1 ? C[i + 1].t0 : T_OUT; });
const SEC = [{ t: T('Dusra hissa'), n: 2, h: 1, ch: [2, 3, 4], kp: 'meethe aur date', k1: 'DUSRA HISSA', k2: 'MEETHE <span class="ser" style="color:#B5652A">+</span> DATE' },
  { t: T('Teesra hissa'), n: 3, h: 2, ch: [5, 6], kp: 'sabse bold', k1: 'TEESRA HISSA', k2: 'SABSE <span class="ser" style="color:#A8392A">bold</span>' }];
SEC.forEach(s => { s.end = C[s.ch[0]].t0; s.kt = T(s.kp, s.t); });

// ---------------- static layers ----------------
const wall = mk('div', 'wall');
const paper = mk('canvas', 'paper'); paper.width = 540; paper.height = 960; S(paper, { width: '1080px', height: '1920px', opacity: .2 });
{ const g = paper.getContext('2d'); const id = g.createImageData(540, 960); let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < id.data.length; i += 4) { const v = 200 + rnd() * 55; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); }
const tint = mk('div', 'tint');

// ---------- hook text ----------
const hk = {};
hk.g = mk('div', 'abs'); S(hk.g, { width: '1080px', height: '1920px' });
// A: AZZARO THE MOST WANTED ... ruk jao
hk.a1 = mk('div', 'hw', hk.g); S(hk.a1, { top: '300px', fontFamily: 'var(--fL)', fontSize: '40px', letterSpacing: '14px', color: '#6A6157' });
hk.a1w = mk('span', '', hk.a1); hk.a1l = [...'MASTER GUIDE'].map(ch => mk('span', 'hl', hk.a1w, ch === ' ' ? '&nbsp;' : ch));
const BW = BRAND.split(' '), BL = BW.pop(), BTWO = BW.length > 0, BFS = BTWO ? Math.min(230, Math.round(250 * 5.6 / Math.max(BL.length, BW.join(' ').length))) : (BRAND.length > 5 ? Math.round(250 * 5.6 / BRAND.length) : 250);
hk.a2p = mk('div', 'hw', hk.g); S(hk.a2p, { top: '350px', fontFamily: 'var(--fN)', fontSize: BFS + 'px', lineHeight: '1', color: '#1B1D22', display: BTWO ? '' : 'none' });
hk.a2pw = mk('span', 'hmk', hk.a2p); const a2pl = [...BW.join(' ')].map(ch => { const m = mk('span', 'hmask', hk.a2pw); return mk('span', 'hl', m, ch === ' ' ? '&nbsp;' : ch); });
hk.a2 = mk('div', 'hw', hk.g); S(hk.a2, { top: BTWO ? (350 + BFS * 1.02) + 'px' : '360px', fontFamily: 'var(--fN)', fontSize: BFS + 'px', lineHeight: '1', color: '#1B1D22' });
hk.a3w = mk('span', 'hmk', hk.a2); hk.hbar = mk('i', 'hbar', hk.a3w); hk.a2l = [...a2pl, ...[...BL].map(ch => { const m = mk('span', 'hmask', hk.a3w); return mk('span', 'hl', m, ch); })];
hk.a2w = []; hk.a3 = mk('div', 'hw', hk.g);
hk.sheen = mk('div', 'hsheen', hk.a3w);
hk.a4 = mk('div', 'hw', hk.g); S(hk.a4, { top: (BTWO ? 350 + BFS * 2.04 + 40 : 650) + 'px', fontFamily: 'var(--fA)', fontSize: '76px', color: '#8A6A35' });
hk.a4w = ['lene', 'ka', 'soch', 'rahe', 'ho?'].map(w => mk('span', '', hk.a4, w));
hk.stop = mk('div', 'stop', hk.g, `${icoSvg('hand', 'sti')}<span>RUK JAO</span>`); S(hk.stop, { top: ((BTWO ? 350 + BFS * 2.04 + 40 : 650) + 170) + 'px' });
// A2: 7 men version, sabki smell alag
hk.b1 = mk('div', 'hw', hk.g); S(hk.b1, { top: '300px', fontFamily: 'var(--fL)', fontSize: '36px', letterSpacing: '12px', color: '#6A6157' });
hk.b1w = ['IS', 'BRAND', 'KE'].map(w => mk('span', '', hk.b1, w));
hk.b2 = mk('div', 'hw', hk.g); S(hk.b2, { top: '360px', fontFamily: 'var(--fN)', fontSize: '300px', lineHeight: '1', color: '#1B1D22' });
hk.b2w = mk('span', 'mark', hk.b2, '0');
hk.b3 = mk('div', 'hw', hk.g); S(hk.b3, { top: '670px', fontFamily: 'var(--fN)', fontSize: '96px', lineHeight: '1', color: '#1B1D22' });
hk.b3w = ['FAMOUS', 'PERFUME'].map(w => mk('span', '', hk.b3, w));
hk.b4 = mk('div', 'hw', hk.g); S(hk.b4, { top: '790px', fontFamily: 'var(--fA)', fontSize: '68px', color: '#8A6A35' });
hk.b4w = ['sabki', 'smell', 'alag'].map(w => mk('span', '', hk.b4, w));
// B: GALAT WALA?
hk.l4 = mk('div', 'hw', hk.g); S(hk.l4, { top: '380px', fontFamily: 'var(--fN)', fontSize: '190px', lineHeight: '1', color: '#1B1D22' });
hk.w4 = [mk('span', '', hk.l4, 'GALAT'), mk('span', '', hk.l4, 'WALA?')];
hk.l4b = mk('div', 'hw', hk.g); S(hk.l4b, { top: '590px', fontFamily: 'var(--fA)', fontSize: '76px', color: '#C8332E' });
hk.w4b = ['liya', 'to...'].map(w => mk('span', '', hk.l4b, w));
// C: PAISA BARBAD
hk.l5 = mk('div', 'hw', hk.g); S(hk.l5, { top: '330px', fontFamily: 'var(--fN)', fontSize: '210px', lineHeight: '1', color: '#1B1D22' });
hk.w5 = [mk('div', '', hk.l5, 'PAISA'), mk('div', 'mark red', hk.l5, 'BARBAD')]; S(hk.w5[1], { display: 'inline-block', marginTop: '6px' });
hk.coins = []; { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14; i++) { const e = mk('div', 'coin', hk.g, '₹'); hk.coins.push({ e, x: 80 + r() * 920, d: r() * .9, v: 900 + r() * 500, rot: (r() - .5) * 720, s: .7 + r() * .6 }); } }

// ---------- 14-name wall (intro: 'is brand ke 14 famous perfume') ----------
const w14 = mk('div', 'abs'); S(w14, { width: '1080px', height: '1920px' });
const W14 = WALL.map(([im, pre, nm], k) => {
  const r = Math.floor(k / 5), x = 160 + (k % 5) * 190, base = [1085, 1375, 1665][r];
  const [w0, h0] = IMG[im]; const sc = Math.min(185 / h0, 132 / w0); const w = w0 * sc, h = h0 * sc;
  const sh = mk('div', 'bshadow', w14); S(sh, { width: w * 1.1 + 'px', height: '18px', left: (x - w * .55) + 'px', top: (base - 9) + 'px' });
  const e = mk('div', 'slot', w14, `<img src="img/${im}.png">`); S(e, { width: w + 'px', height: h + 'px', left: (x - w / 2) + 'px', top: (base - h) + 'px' });
  const tg = mk('div', 'wname', w14, (pre ? `<small>${pre}</small>` : '') + nm); S(tg, { left: (x - 90) + 'px', top: (base + 12) + 'px' });
  return { e, sh, tg };
});

// ---------- cabinet (fan in hook -> 3 shelves) ----------
const cab = mk('div', '', stage); cab.id = 'cab';
const cabTitle = [mk('div', 'htitle k1', cab), mk('div', 'htitle k2', cab)];
const SHELF_Y = [820, 1130, 1440];
const shelves = SHELF_Y.map(y => { const s = mk('div', 'shelf', cab); S(s, { top: y + 'px', left: '330px', width: '700px' }); return s; });
const shLab = HIS.map((h, k) => {
  const e = mk('div', 'hlab', cab, `<div class="hn">${k + 1}</div><div class="hm" style="background:${h.col}">${icoSvg(h.ic, 'hi')}</div><b>${h.k}</b><span>${h.sub}</span>`);
  S(e, { top: (SHELF_Y[k] - 200) + 'px' }); return { e, ic: e.querySelector('svg') }; });
const SLOT_XY = [[585, 0], [775, 0], [490, 1], [680, 1], [870, 1], [585, 2], [775, 2]];
const FAN_X = [150, 280, 410, 540, 670, 800, 930];
const slots = C.map((c, i) => {
  const [w0, h0] = IMG[c.img]; const sc = Math.min(215 / h0, 160 / w0);
  const w = w0 * sc, h = h0 * sc, x = SLOT_XY[i][0], y = SHELF_Y[SLOT_XY[i][1]];
  const fs = Math.min(330 / h0, 190 / w0) * (1 - Math.abs(i - 3) * .05);
  const el = mk('div', 'slot', cab); el.innerHTML = `<img src="img/${c.img}.png">`;
  S(el, { width: w + 'px', height: h + 'px', left: (x - w / 2) + 'px', top: (y - h + 4) + 'px' });
  const tag = mk('div', 'ntag', cab, c.short); S(tag, { left: x + 'px', top: (y + 36) + 'px' });
  const fx = FAN_X[i], fb = 1430 + Math.pow(i - 3, 2) * 10, fsc = fs / sc;
  return { el, tag, x, y, w, h, fx, fb, fsc, frot: (i - 3) * 4.6, sh: SLOT_XY[i][1] };
});

// ---------- track with stations ----------
const track = mk('div', '', stage); track.id = 'track';
const BOT_BASE = 1190;
const ST = C.map((c, i) => {
  const st = mk('div', 'st', track); S(st, { left: (i * W) + 'px' });
  const o = { st, c };
  o.glow = mk('div', 'glow', st); S(o.glow, { background: `radial-gradient(closest-side,${c.glow},rgba(255,255,255,0))` });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'numeral'); svg.setAttribute('viewBox', '0 0 1080 1200'); st.appendChild(svg);
  const tx = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  tx.setAttribute('cx', '540'); tx.setAttribute('cy', '890'); tx.setAttribute('r', '300');
  tx.setAttribute('fill', 'none'); tx.setAttribute('stroke', c.acc); tx.setAttribute('stroke-width', '2.5'); tx.setAttribute('transform', 'rotate(-90 540 890)'); svg.appendChild(tx);
  o.num = tx; o.numsvg = svg;
  // clock dial: 60 ticks + running hand with a fading trail (quiet, no highlight)
  const NS = 'http://www.w3.org/2000/svg', ce = (n, at, par) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  o.dial = ce('g', {}); o.ticks = [];
  for (let k = 0; k < 60; k++) { const big = k % 5 === 0, a = k * 6 * Math.PI / 180, r0 = big ? 311 : 318, r1 = 329;
    o.ticks.push(ce('line', { x1: 540 + Math.sin(a) * r0, y1: 890 - Math.cos(a) * r0, x2: 540 + Math.sin(a) * r1, y2: 890 - Math.cos(a) * r1, stroke: c.acc, 'stroke-width': big ? 3 : 1.6, 'stroke-linecap': 'round' }, o.dial)); }
  o.trail = ce('circle', { cx: 540, cy: 890, r: 300, fill: 'none', stroke: c.acc, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '0 1885' });
  o.hand = ce('circle', { cx: 540, cy: 590, r: 7, fill: c.acc });
  if (CFG.numerals) { o.nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((n, k) => { const a = k * 30 * Math.PI / 180;
    const e = ce('text', { x: 540 + Math.sin(a) * 282, y: 890 - Math.cos(a) * 282 + 9, 'text-anchor': 'middle', fill: c.acc, 'font-size': 26, 'font-family': 'Baskerville, Georgia, serif', 'letter-spacing': 1 }, o.dial); e.textContent = n; e.style.fontSize = '26px'; e.style.letterSpacing = '1px'; e.style.fontFamily = 'Baskerville, Georgia, serif'; return e; }); }
  if (CFG.clockHand) { o.kanta = ce('g', {});
    // thin needle: square tail, tapered sharp tip (no round caps)
    ce('path', { d: 'M538.6 940 L541.4 940 L541.2 650 L540 606 L538.8 650 Z', fill: c.acc, stroke: 'none', style: 'fill:' + c.acc }, o.kanta);
    ce('circle', { cx: 540, cy: 890, r: 8, fill: c.acc }, o.kanta); ce('circle', { cx: 540, cy: 890, r: 2.5, fill: '#FFFFFF' }, o.kanta); }
  o.plinth = mk('div', 'plinth', st); mk('div', 'pface', o.plinth); mk('div', 'ptop', o.plinth);
  // right column: BEST FOR props, then minus card
  o.best = c.best.map(([lab, ph, key], k) => {
    const it = mk('div', 'prop r', st); it.innerHTML = `<div class="pim"><img src="img/occ/p-${key}.png"></div><div class="pk">BEST FOR</div><div class="pl">${lab}</div>`;
    S(it, { top: (610 + k * 320) + 'px' });
    return { el: it, med: it.querySelector('img'), ph };
  });
  // 3D verdict element (generated still-life, like the occasion props) instead of a flat colour card
  const v3 = ([k, h, s, , key], col, left, top) => {
    const e = mk('div', 'v3d', st, `<div class="vg" style="background:radial-gradient(closest-side,${col}2E,${col}00)"></div><div class="vim"><img src="img/vd/${key}.png"></div><div class="vk" style="background:${col}">${k}</div><div class="vh">${h}</div><div class="vs">${s}</div>`);
    S(e, { left: left + 'px', top: top + 'px' });
    return { e, im: e.querySelector('img'), g: e.querySelector('.vg'), tx: [...e.querySelectorAll('.vk,.vh,.vs')] };
  };
  // verdict label printed on the podium face: line-icon medallion + kicker + bold/serif line (no per-reel image cost)
  const pod = ([k, h, s, , key], col, col2) => {
    const [c1, c2, c3] = VCOL[key] || [col, col2, col];
    const e = mk('div', 'pod', o.plinth, `<div class="pm" style="background:linear-gradient(160deg,${c1},${c2})">${icoSvg(VIC[key] || 'spark', 'pmi2')}</div><div class="pt"><div class="pk2" style="color:${c3}">${k}</div><div class="pl2"><b style="color:${c3}">${h}</b> <em>${s}</em></div></div>`);
    return { e, ic: e.querySelector('svg'), pm: e.querySelector('.pm'), tx: [...e.querySelectorAll('.pk2,.pl2')] };
  };
  o.vd = pod(c.vd, POS, '#1F5B39');
  if (c.mn) o.mn = pod(c.mn, NEG, '#8E2420');
  // smells-like card (inspired original photo, shown when its name is spoken)
  if (c.her) { const [, mk_, nm] = c.insp;
    o.insp = mk('div', 'sob ins2 her', st, `<div class="vim"><div class="ib hm2" style="width:150px;height:150px;background:linear-gradient(160deg,#F29BBC,${c.acc})">${icoSvg('venus', 'hvi')}</div></div><div class="mp"><i class="msh"></i><b></b><u></u></div><div class="vk"><span>${mk_}</span></div><div class="in"><small>${BRAND.charAt(0) + BRAND.slice(1).toLowerCase()}</small>${nm}</div>`);
    S(o.insp, { top: '700px', left: '22px' }); o.ib = o.insp.querySelector('.ib'); o.inm = o.insp.querySelector('.in'); o.hvi = o.insp.querySelector('svg'); }
  else if (c.insp) { const [im, mk_, nm] = c.insp, [w0, h0] = IMG[im], sc = Math.min(210 / h0, 150 / w0);
    o.insp = mk('div', 'sob ins2', st, `<div class="vim"><div class="ib" style="width:${w0 * sc}px;height:${h0 * sc}px"><img src="img/${im}.png"></div></div><div class="mp"><i class="msh"></i><b></b><u></u></div><div class="vk"><span>${c.ilab || '≈ SMELLS LIKE'}</span></div><div class="in"><small>${mk_}</small>${nm}</div>`);
    S(o.insp, { top: '700px', left: '22px' }); o.ib = o.insp.querySelector('.ib'); o.inm = o.insp.querySelector('.in'); }
  const [w0, h0] = IMG[c.img]; const sc = Math.min(560 / h0, 420 / w0); o.bw = w0 * sc; o.bh = h0 * sc;
  o.shadow = mk('div', 'bshadow', st);
  o.bot = mk('div', 'bot', st); o.bot.innerHTML = `<img src="img/${c.img}.png">`;
  S(o.bot, { width: o.bw + 'px', height: o.bh + 'px', left: (540 - o.bw / 2) + 'px', top: (BOT_BASE - o.bh) + 'px' });
  S(o.shadow, { width: (o.bw * 1.05) + 'px', height: '46px', left: (540 - o.bw * .525) + 'px', top: (BOT_BASE - 22) + 'px' });
  const hs = HIS[c.h];
  o.brand = mk('div', 'brand', st, `${String(i + 1).padStart(2, '0')} / 07 &nbsp;—&nbsp; ${BRAND} &nbsp;·&nbsp; <b style="color:${hs.col}">${hs.tag}</b>`);
  o.name = mk('div', 'name', st);
  o.letters = [];
  if (c.pre) { const ln = mk('span', 'ln pre', o.name); S(ln, { color: c.acc }); [...c.pre].forEach(ch => o.letters.push(mk('span', 'ch', ln, ch === ' ' ? '&nbsp;' : ch))); }
  c.name.split(' ').forEach((wd, wi) => {
    const ser = wd.includes('|'); const parts = wd.split('|');
    parts.forEach((pt, pi) => { if (!pt) return; const isS = ser && pi === parts.length - 1;
      const ln = mk('span', 'ln' + (isS ? ' ser' : ''), o.name); if ((wi || c.pre) && pi === 0) S(ln, { marginLeft: '22px' }); if (isS) S(ln, { color: c.acc, paddingRight: '14px', marginLeft: '22px' });
      [...pt].forEach(ch => { const s = mk('span', 'ch', ln, ch); o.letters.push(s); }); });
  });
  o.pp = mk('div', 'ppill', st);
  o.pp.innerHTML = c.price ? `<span class="pk">ONLINE PRICE*</span><span class="rs">~₹</span><span class="pv">0</span><span class="pm">${c.ml} ml${c.conc ? ' · ' + c.conc : ''}</span>`
    : `<span class="pk">INDIA PRICE</span><span class="se" style="margin-left:0">seller se confirm karo</span><span class="pm">${c.ml} ml · ${c.conc}</span>`;
  o.pv = o.pp.querySelector('.pv');
  // notes dock: one row, each chip on its word
  o.dock = mk('div', 'dock', st);
  { const n = c.notes.length, CW = 184, gap = n <= 3 ? 40 : 22, tot = n * CW + (n - 1) * gap;
    o.chips = c.notes.map(([img, ph, lab], k) => {
      const ch = mk('div', 'chip', o.dock);
      ch.innerHTML = `<div class="well" style="background:${c.glow}"><img src="img/n-${img}.png"${img === 'leather' ? ' class="cover"' : ''}></div><div class="nm">${lab || ph.toLowerCase()}</div>`;
      S(ch, { left: (540 - tot / 2 + k * (CW + gap)) + 'px', top: '0px' });
      const m = (n - 1) / 2; return { el: ch, ph, rot: (k - m) * 2.2, dy: Math.pow(Math.abs(k - m), 2) * 7 };
    }); }
  o.step = mk('div', 'tstep', o.dock, `<span>KEY NOTES</span>`);
  return o;
});
const foot = mk('div', 'foot', stage, '*online price, 20 Dec 2026 · seller ke hisaab se badalta hai');

// ---------- hissa divider cards ----------
const secs = SEC.map(s => {
  const o = { s };
  o.g = mk('div', 'secc'); const h = HIS[s.h];
  o.bg = mk('div', 'sbg', o.g); S(o.bg, { background: `radial-gradient(80% 55% at 50% 50%, ${h.col}22, rgba(255,255,255,0)), radial-gradient(120% 80% at 50% 40%,#FAF8F4 0%,#F2EEE7 60%,#E9E4DB 100%)` });
  o.num = mk('div', 'snum', o.g, String(s.n)); S(o.num, { WebkitTextStroke: `3px ${h.col}55` });
  o.k1 = mk('div', 'htitle k1', o.g, s.k1); S(o.k1, { top: '330px' });
  o.k2 = mk('div', 'htitle k2', o.g, s.k2); S(o.k2, { top: '385px' });
  o.k3 = mk('div', 'htitle k3', o.g, 'wale'); S(o.k3, { top: '530px' });
  o.med = mk('div', 'smed', o.g, icoSvg(h.ic, 'hi')); S(o.med, { background: h.col });
  o.shelf = mk('div', 'shelf', o.g); S(o.shelf, { top: '1300px', left: s.ch.length === 3 ? '130px' : '200px', width: s.ch.length === 3 ? '820px' : '680px' });
  o.b = s.ch.map((ci, k) => {
    const c = C[ci], [w0, h0] = IMG[c.img], n3 = s.ch.length === 3; const sc = n3 ? Math.min(400 / h0, 215 / w0) : Math.min(430 / h0, 300 / w0); const w = w0 * sc, hh = h0 * sc, x = n3 ? [265, 540, 815][k] : (k ? 700 : 380);
    const e = mk('div', 'slot', o.g, `<img src="img/${c.img}.png">`); S(e, { width: w + 'px', height: hh + 'px', left: (x - w / 2) + 'px', top: (1300 - hh + 4) + 'px' });
    const tg = mk('div', 'ntag', o.g, `<b${n3 ? ' style="font-size:27px"' : ''}>${c.short}</b>`); S(tg, { left: x + 'px', top: '1345px' });
    return { e, tg };
  });
  o.ic = o.med.querySelector('svg');
  return o;
});

// ---------- outro ----------
const OUT = mk('div', 'abs'); S(OUT, { width: '1080px', height: '1920px' });
const fv = {};
fv.t = [mk('div', 'htitle k1', OUT, 'FINAL'), mk('div', 'htitle k2', OUT, '<span class="mark">VERDICT</span>')];
const PICK = [['DIN KE LIYE', 0, 'Aether', 'Din ke liye', 'leaf'], ['GARMI KE LIYE', 1, 'Vulcan Feu', 'garmi ke liye', 'sun'],
  ['DATE KE LIYE', 2, 'Liquid Brun', 'date ke liye', 'heart'], ['SABSE SHAHI', 5, 'Royal Blend', 'sabse shahi chahiye', 'crown']];
fv.c = PICK.map(([k, ci, nm, ph, ic], j) => {
  const c = C[ci], [w0, h0] = IMG[c.img]; const sc = Math.min(290 / h0, 230 / w0); const w = w0 * sc, h = h0 * sc;
  const x = j % 2 ? 790 : 290, base = j < 2 ? 900 : 1370;
  const cell = mk('div', 'vcell', OUT); S(cell, { left: (x - 225) + 'px', top: (base - 340) + 'px' });
  const sh = mk('div', 'bshadow', OUT); S(sh, { width: w * 1.1 + 'px', height: '34px', left: (x - w * .55) + 'px', top: (base - 17) + 'px' });
  const e = mk('div', 'bot', OUT, `<img src="img/${c.img}.png">`); S(e, { width: w + 'px', height: h + 'px', left: (x - w / 2) + 'px', top: (base - h) + 'px' });
  const tg = mk('div', 'ctag', OUT, `<div class="cm" style="background:${HIS[c.h].col}">${icoSvg(ic, 'ti')}</div><div class="cl"><small>${k}</small>${nm}</div>`); S(tg, { left: x + 'px', top: (base + 16) + 'px' });
  return { cell, e, sh, tg, ic: tg.querySelector('svg'), ph, ci };
});
const cm = {};
cm.t = [mk('div', 'htitle k1', OUT, 'COMMENT ME LIKHO'), mk('div', 'htitle k2', OUT, '<span class="mark">LINK</span>')];
cm.mini = [0, 1, 2, 5].map((ci, k) => { const c = C[ci], [w0, h0] = IMG[c.img]; const sc = Math.min(300 / h0, 200 / w0); const w = w0 * sc * .85, h = h0 * sc * .85, x = 225 + k * 210;
  const e = mk('div', 'slot', OUT, `<img src="img/${c.img}.png">`); S(e, { width: w + 'px', height: h + 'px', left: (x - w / 2) + 'px', top: (900 - h) + 'px' }); return e; });
cm.shelf = mk('div', 'shelf', OUT); S(cm.shelf, { top: '900px', left: '110px', width: '860px' });
cm.bar = mk('div', 'cbar', OUT); S(cm.bar, { top: '1000px' });
cm.bar.innerHTML = `<div class="av"></div><span class="tx"></span><span class="cur"></span>`;
cm.tx = cm.bar.querySelector('.tx'); cm.cur = cm.bar.querySelector('.cur');
cm.dm = mk('div', 'dmc', OUT, `${icoSvg('send', 'dmi')}<span>saare perfume ke link <b>DM</b> me</span>`); S(cm.dm, { top: '1150px' });
cm.dmi = cm.dm.querySelector('svg');

// ---------- follow profile end card ----------
const pf = {};
pf.g = mk('div', 'pfc', OUT);
pf.av = mk('div', 'pfa', pf.g, `<svg viewBox="0 0 200 200"><defs><linearGradient id="pfg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F5B53F"/><stop offset=".5" stop-color="#E2456B"/><stop offset="1" stop-color="#8A3FD1"/></linearGradient></defs><circle cx="100" cy="100" r="93" fill="none" stroke="url(#pfg)" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg><img src="img/avatar.png">`);
pf.ring = pf.av.querySelector('circle'); pf.svg = pf.av.querySelector('svg'); pf.img = pf.av.querySelector('img');
pf.n = mk('div', 'pfn', pf.g, 'fragsniffer'); pf.r = mk('div', 'pfr', pf.g, 'Honest Perfume Reviewer');
pf.b = mk('div', 'pfb', pf.g, 'I Smell It. I Try It. I Explain It.');
pf.btn = mk('div', 'pfbtn', pf.g, '<span class="f1">Follow</span><span class="f2">Following <svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg></span>');
pf.f1 = pf.btn.querySelector('.f1'); pf.f2 = pf.btn.querySelector('.f2'); pf.tk = pf.btn.querySelector('path');
pf.hand = mk('div', 'pfh', OUT, icoSvg('hand', 'pfhi'));
pf.hearts = [0, 1, 2, 3, 4, 5].map(k => ({ e: mk('div', 'pfht', OUT, `<svg viewBox="0 0 24 24">${ICO.heart}</svg>`), x: 560 + k * 70, d: (k % 3) * .09, v: 300 + (k % 3) * 90, s: .7 + (k % 2) * .4 }));
const credit = mk('div', '', stage, '@fragsniffer'); credit.id = 'credit';
const mbg = document.getElementById('mbg');

// ---------------- chapter times ----------------
const CHT = C.map((c, i) => {
  const o = { t0: c.t0, t1: c.t1 };
  o.brand = c.t0; o.name = T(c.np, c.t0 - .2);
  let after = (() => { const r = find(c.np, c.t0 - .2); return r ? WORDS[r[1]][0] + .02 : o.name; })();
  o.notes = c.notes.map(([, ph]) => { const tt = T(ph, after); after = tt + .05; return tt; });
  o.insp = c.insp ? T(c.insp[3], after) : 1e9; o.vd = T(c.vd[3], after); let ba = Math.max(o.vd, c.insp ? o.insp : 0) + .02;
  o.best = c.best.map(([, ph]) => { const tt = T(ph, ba); ba = tt + .02; return tt; });
  o.mn = c.mn ? T(c.mn[3], ba) : 1e9;
  o.side = Math.min(o.vd, o.insp) - .35;
  return o;
});
const OT = { picks: PICK.map(p => T(p[3], T_OUT)), cmt: T('Comment me', T_OUT), dm: T('tumhare D M', T_OUT) };
T_PF = OT.dm + .55; DUR = Math.max(T_END + 1.3, T_PF + 3.3);
window.CUES = { scenes: [...C.map(c => c.t0), ...SEC.map(s => s.t), T_OUT, OT.cmt], cab: T_AAJ, chime: CHT[3].vd, click: OT.cmt,
  notes: CHT.flatMap(o => o.notes.map(x => x - .1)), occ: CHT.flatMap(o => o.best.map(x => x - .15)), vd: CHT.flatMap(o => [o.vd - .15, ...(o.mn < 1e8 ? [o.mn - .15] : [])]),
  insp: CHT.filter(o => o.insp < 1e8).map(o => o.insp - .2), pf: T_PF, notesN: CHT.map(o => o.notes.length), mn: CHT.filter(o => o.mn < 1e8).map(o => o.mn - .15),
  prices: CHT.map(o => o.name + .35), hissa: T_HW, galat: T_GALAT, paisa: T_PAISA, ruk: T_RUK, aaj: T_AAJ, link: T('LINK', OT.cmt), dm: OT.dm, fin: T_OUT, picks: OT.picks.map(x => x - .15), intro: [.12, T_SAAT - .15], wall: T_SAAT };

// ---------------- render helpers ----------------
function camX(t) {
  if (t < C[0].t0) return 0;
  for (let i = 0; i < NCH - 1; i++) {
    const tc = C[i + 1].t0;
    if (t < tc - .62) return i * W;
    if (t < tc + .3) return lerp(i * W, (i + 1) * W, E.io5(P(t, tc - .62, .92)));
  }
  return (NCH - 1) * W;
}
function fitW(el, max = 1000) { const ow = el.style.width, od = el.style.display; el.style.width = 'auto'; el.style.display = 'inline-block'; const w = el.offsetWidth; el.style.width = ow; el.style.display = od; if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w) + 'px'; return true; }
function wordIn(el, t, a, opt = {}) {
  const p = E.out5(P(t, a - .06, opt.d || .42));
  S(el, { opacity: p, transform: `translateY(${(1 - p) * (opt.dy ?? 26)}px) scale(${lerp(opt.s0 ?? .96, 1, p)})`, filter: `blur(${(1 - p) * (opt.blur ?? 10)}px)` });
  return p;
}
const setT = (el, html, fs) => { if (el._h === html) return; el._h = html; el.innerHTML = html; el.style.fontSize = fs || ''; fitW(el, 960); };
const fadeAll = (els, k) => els.forEach(e => S(e, { opacity: (1 - k) * (+e.style.opacity), filter: `blur(${k * 14}px)` }));

// ---- per-bottle light background (pastel wash that follows the camera) ----
const hx = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16));
const mixc = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
function bgAt(t, cx) {
  let col = BG0;
  if (t > C[0].t0 - .7) { const f = cx / W, i = Math.min(NCH - 1, Math.floor(f)), j = Math.min(NCH - 1, i + 1); col = mixc(C[i].bg, C[j].bg, E.io3(f - i)); }
  const a = E.io3(P(t, C[0].t0 - .7, .9)), z = E.io3(P(t, T_OUT - .75, .7));
  return mixc(BG0, col, a * (1 - z));
}
function paintBg(col) {
  if (wall._c === col) return; wall._c = col;
  S(wall, { background: `radial-gradient(120% 80% at 50% 40%, ${mixc(col, '#FFFFFF', .62)} 0%, ${col} 62%, ${mixc(col, '#CFC6B8', .22)} 100%)` });
  stage.style.background = col;
}

// ---------------- seek ----------------
window.seek = function (t) {
  const cx = camX(t);
  paintBg(bgAt(t, cx));
  const wk = E.io3(P(t, T_FAM7 - .3, .35)) * (1 - E.io3(P(t, T_GALAT - .3, .35)));
  // ---- hook text ----
  const hOn = t < T_AAJ + .3; vis(hk.g, hOn);
  if (hOn) {
    const sA = t < T_FAM7 + .1, sA2 = t > T_FAM7 - .25 && t < T_GALAT + .1, sB = t > T_GALAT - .25 && t < T_PAISA + .1, sC = t > T_PAISA - .25;
    const oA = E.io3(P(t, T_FAM7 - .25, .3)), oA2 = E.io3(P(t, T_GALAT - .25, .3)), oB = E.io3(P(t, T_PAISA - .25, .3)), oC = E.io3(P(t, T_AAJ - .3, .4));
    [hk.a1, hk.a2, hk.a3, hk.a4].forEach(e => vis(e, sA)); if (BTWO) vis(hk.a2p, sA); vis(hk.stop, t < T_GALAT + .1);
    if (sA) {
      // living headline: letters rise in, highlighter sweeps, then a slow wave + gleam keep it moving
      const fl = Math.sin(t * .9) * 4;
      S(hk.a1w, { opacity: 1, filter: 'none', transform: `translateY(${fl * .6}px)`, letterSpacing: lerp(34, 14, E.out5(P(t, 0, 1.2))) + Math.sin(t * 1.1) * 1.2 + 'px' });
      hk.a1l.forEach((e, k) => { const p = E.out5(P(t, .02 + k * .028, .5)); S(e, { opacity: p, transform: `translateY(${(1 - p) * 18}px)`, filter: `blur(${(1 - p) * 6}px)` }); });
      S(hk.a3w, { opacity: 1, filter: 'none', transform: `translateY(${fl}px) scale(${1 + Math.sin(t * .7) * .008})` });
      S(hk.a2pw, { opacity: 1, filter: 'none', transform: `translateY(${fl}px) scale(${1 + Math.sin(t * .7) * .008})` });
      hk.a2l.forEach((e, k) => { const a = .12 + k * .07, p = E.out5(P(t, a, .62)), land = E.io3(P(t, a + .5, .6));
        S(e, { transform: `translateY(${(1 - p) * 112 + Math.sin(t * 2.1 - k * .7) * 2.2 * land}%) rotate(${(1 - p) * 8}deg)` }); });
      S(hk.hbar, { transform: `scaleX(${E.io3(P(t, .62, .55))}) skewX(-8deg)` });
      { const per = 3.4, u = t > 1.1 ? ((t - 1.1) % per) / per : -1; S(hk.sheen, { opacity: u >= 0 && u < .45 ? 1 : 0, left: lerp(-30, 120, cl(u / .45)) + '%' }); }
      hk.a4w.forEach((el, k) => wordIn(el, t, k === 0 ? T_LENE : T(['lene', 'ka', 'soch', 'rahe', 'ho'][k], T_LENE), { dy: 20 }));
      const sp = E.back(P(t, T_RUK - .05, .45)); S(hk.stop, { opacity: cl(sp * 1.5), transform: `translateX(-50%) scale(${lerp(.6, 1, cl(sp, 0, 1.15))}) rotate(${(1 - cl(sp)) * -8 - 2}deg)` });
      hk.stop.querySelector('svg').style.strokeDashoffset = 1 - E.io3(P(t, T_RUK, .5));
      fadeAll([hk.a1w, hk.a3w, hk.a2pw, ...hk.a4w], oA);
    }
    if (t > T_FAM7 - .3 && t < T_GALAT + .1) { const sp = E.back(P(t, T_RUK - .05, .45)); S(hk.stop, { opacity: 1 - Math.max(oA2, wk), filter: `blur(${Math.max(oA2, wk) * 14}px)`, transform: `translateX(-50%) scale(${cl(sp, 0, 1.15)}) rotate(-2deg)` }); }
    [hk.b1, hk.b2, hk.b3, hk.b4].forEach(e => vis(e, sA2));
    if (sA2) {
      hk.b1w.forEach((el, k) => wordIn(el, t, T_FAM7 + k * .12 - .1));
      wordIn(hk.b2w, t, T_SAAT - .1, { dy: 60, blur: 16, s0: .7, d: .4 }); hk.b2w.textContent = String(Math.round(15 * E.out3(P(t, T_SAAT - .1, .9))));
      hk.b3w.forEach((el, k) => wordIn(el, t, T(['famous', 'perfume'][k], T_SAAT), { dy: 30 }));
      hk.b4w.forEach((el, k) => wordIn(el, t, T(['sabki', 'smell', 'alag'][k], T_SABKI - .1), { dy: 20 }));
      fadeAll([...hk.b1w, hk.b2w, ...hk.b3w, ...hk.b4w], oA2);
    }
    vis(hk.l4, sB); vis(hk.l4b, sB);
    if (sB) {
      hk.w4.forEach((el, k) => { const p = E.back(P(t, T_GALAT + k * .18, .45)); S(el, { display: 'inline-block', opacity: cl(p * 1.5), transform: `scale(${lerp(.8, 1, p)}) rotate(${Math.sin(t * 9 + k) * 1.4}deg)` }); });
      hk.w4b.forEach((el, k) => wordIn(el, t, T(['liya', 'to'][k], T_GALAT), { dy: 20 }));
      if (!hk.fit4) { hk.fit4 = 1; fitW(hk.l4, 980); }
      fadeAll([...hk.w4, ...hk.w4b], oB);
    }
    vis(hk.l5, sC);
    if (sC) { hk.w5.forEach((el, k) => wordIn(el, t, k ? TE('paisa', T_PAISA) - .05 : T_PAISA - .05, { dy: 60, blur: 16, s0: .8, d: .38 })); fadeAll(hk.w5, oC); }
    hk.coins.forEach(c => { const tt = t - (T_PAISA + c.d * .8); const on = tt > 0 && tt < 2.2;
      vis(c.e, on); if (on) S(c.e, { left: c.x + 'px', top: (-140 + tt * c.v + tt * tt * 320) + 'px', transform: `rotate(${c.rot * tt}deg) scale(${c.s})`, opacity: (1 - oC) * cl(tt * 5) }); });
  }

  // ---- 14 wall ----
  vis(w14, wk > 0);
  if (wk > 0) W14.forEach((o, k) => { const a = T_SAAT - .15 + k * .05, p = E.out5(P(t, a, .5)), b = E.back(P(t, a, .55));
    const out = E.io3(P(t, T_GALAT - .3, .35));
    const bob = Math.sin(t * 1.7 + k * .8) * 5 * E.io3(P(t, a + .5, .6));
    S(o.e, { opacity: cl(p * 1.5) * (1 - out), transform: `translateY(${(1 - cl(b)) * 50 - out * 30 + bob}px) rotate(${Math.sin(t * 1.2 + k) * .9}deg) scale(${lerp(.8, 1, cl(b, 0, 1.1))})`, filter: `blur(${(1 - p) * 8 + out * 10}px)` });
    S(o.sh, { opacity: p * .7 * (1 - out) });
    const q = E.out3(P(t, a + .2, .4)); S(o.tg, { opacity: q * (1 - out), transform: `translateY(${(1 - q) * 8}px)` }); });

  // ---- cabinet ----
  const cabVis = t < C[0].t0 + .4;
  vis(cab, cabVis);
  if (cabVis) {
    let sc = 1, ox = 0, oy = 0, blur = 0, op = 1;
    const z = E.in3(P(t, C[0].t0 - .45, .75));
    const s0 = slots[0]; sc = lerp(1, 560 / s0.h, z); ox = -(s0.x - 540) * sc * z; oy = (890 - 960 - (s0.y - s0.h / 2 - 960) * sc) * z;
    blur += z * 18; op *= 1 - E.in3(P(t, C[0].t0 - .05, .4));
    sc *= lerp(1, 1.03, E.ss(P(t, T_AAJ, C[0].t0 - T_AAJ))) * (1 + .03 * E.ss(P(t, 0, T_AAJ)));
    S(cab, { transform: `translate(${ox}px,${oy}px) scale(${sc})`, filter: blur > .3 ? `blur(${blur}px)` : 'none', opacity: cl(op) });
    const fly = t > T_AAJ - .5;
    const h1 = t > T_H1 - .3;
    const cnt = Math.round(3 * E.out3(P(t, T_TEEN, .8)));
    setT(cabTitle[0], h1 ? 'PEHLA HISSA' : 'SABSE FAMOUS 7');
    setT(cabTitle[1], h1 ? 'FRESH <span class="ser" style="color:#2E8F7A">+</span> DIN' : `<span class="mark">${cnt}</span> HISSE`);
    S(cabTitle[0], { top: '300px' }); S(cabTitle[1], { top: '350px' });
    if (h1) { wordIn(cabTitle[0], t, T_H1); wordIn(cabTitle[1], t, T('fresh aur', T_H1), { s0: .9 }); }
    else { wordIn(cabTitle[0], t, T_AAJ); wordIn(cabTitle[1], t, T_TEEN - .1, { s0: .9 }); }
    const tf0 = 1 - P(t, C[0].t0 - .55, .25); cabTitle.forEach(e => e.style.opacity = (+e.style.opacity) * tf0 * (fly ? 1 : 0));
    const hDim = k => h1 && k > 0 ? E.io3(P(t, T_H1, .45)) : 0;
    shelves.forEach((s, k) => { const p = E.out3(P(t, T_AAJ + k * .08, .6)); S(s, { opacity: p * tf0 * (1 - hDim(k) * .6), transform: `scaleX(${lerp(.6, 1, p)})` }); });
    shLab.forEach((l, k) => { const a = T_HW[k] - .1; const p = E.out5(P(t, a, .5)), b = E.back(P(t, a, .55));
      S(l.e, { opacity: p * tf0 * (1 - hDim(k) * .65), transform: `translateX(${(1 - p) * -40}px) scale(${lerp(.85, 1, cl(b, 0, 1.1))})` });
      l.ic.style.strokeDashoffset = 1 - E.io3(P(t, a + .1, .5)); });
    slots.forEach((s, i) => {
      const k = E.io5(P(t, T_AAJ - .45 + i * .05, .95));
      const ea = .18 + Math.abs(i - 3) * .09, ap = E.out5(P(t, ea, .5)), up = E.back(P(t, ea, .8));
      const idle = (1 - k) * E.io3(P(t, ea + .5, .8)), bob = Math.sin(t * 1.6 + i * .95) * 10 * idle, sway = Math.sin(t * 1.15 + i * 1.3) * 1.3 * idle;
      const jig = t > T_GALAT && t < T_PAISA + .2 ? Math.sin(t * 20 + i * 1.7) * 3 * (1 - P(t, T_PAISA, .2)) : 0;
      const drop = E.out3(P(t, T_PAISA, .5)) * (1 - k);
      const fx = s.fx - s.x, fy = s.fb - s.y;
      const sc2 = lerp(s.fsc, 1, k);
      const pop = E.out3(P(t, T_HW[s.sh] - .1, .3)) * (1 - E.io3(P(t, T_HW[s.sh] + .5, .4)));
      const dim = hDim(s.sh), lift = s.sh === 0 && h1 ? E.out3(P(t, T_H1 + .2 + i * .1, .45)) : 0;
      const grey = E.io3(P(t, T_PAISA, .4)) * (1 - k);
      S(s.el, { transform: `translate(${fx * (1 - k)}px,${fy * (1 - k) + drop * 60 - pop * 22 - lift * 16 + (1 - cl(up)) * 320 * (1 - k) + bob}px) rotate(${(s.frot + jig + sway + (1 - ap) * (i - 3) * 6) * (1 - k)}deg) scale(${sc2 * (1 + lift * .06)})`,
        opacity: ap * (1 - dim * .55) * (1 - wk),
        filter: `grayscale(${Math.max(grey * .9, dim * .85)}) blur(${(1 - ap) * 8}px)` });
      const tp = E.out3(P(t, T_HW[s.sh] + .05, .4)); S(s.tag, { opacity: tp * tf0 * (fly ? 1 : 0) * (1 - dim * .6), transform: `translateX(-50%) translateY(${(1 - tp) * 10}px)` });
    });
  }

  // ---- stations ----
  const trackOn = t > C[0].t0 - .5 && t < T_OUT + .2;
  vis(track, trackOn); vis(foot, trackOn);
  if (trackOn) {
    let st0 = 1, sb = 0;
    const zin = P(t, C[0].t0 - .15, .6); if (t < C[0].t0 + .6) { st0 = lerp(.82, 1, E.out5(zin)); sb = (1 - E.out3(zin)) * 14; }
    const zout = E.in3(P(t, T_OUT - .75, .55)); if (zout > 0) { st0 = lerp(1, .6, zout); sb = zout * 14; }
    S(track, { transform: `translateX(${-cx}px)`, opacity: cl(zin * 2) * (1 - zout), filter: sb > .3 ? `blur(${sb}px)` : 'none' });
    S(foot, { opacity: cl(zin * 2) * (1 - zout) * .9 });
    const v = Math.abs(camX(t + 1 / 60) - camX(t - 1 / 60)) * 30;
    const mbv = Math.min(26, v / 120); mbg.setAttribute('stdDeviation', `${mbv} 0`);
    if (mbv > .4 && sb <= .3) track.style.filter = 'url(#mb)';
    const ci = Math.min(NCH - 1, Math.round(cx / W)); S(tint, { background: `radial-gradient(90% 60% at 50% 45%, ${C[ci].glow}66, rgba(255,255,255,0))` });
    ST.forEach((o, i) => {
      const near = Math.abs(i * W - cx) < W - .5; vis(o.st, near); if (!near) return;
      const ct = CHT[i], c = o.c, rel = i * W - cx;
      S(o.st, { transform: i === 0 ? `scale(${st0})` : (i === NCH - 1 && zout > 0 ? `scale(${st0})` : 'none'), transformOrigin: '540px 900px' });
      const side = E.io5(P(t, ct.side, .8));
      const dp = E.io3(P(t, ct.t0 - .5, 1.8));
      o.num.setAttribute('stroke-dasharray', '1885'); o.num.setAttribute('stroke-dashoffset', String(1885 * (1 - dp)));
      S(o.numsvg, { transform: `translateX(${-rel * .45}px) scale(${lerp(1, .84, side)})`, transformOrigin: '540px 890px', opacity: .35 });
      { const tt = t - ct.t0 + .5, da = E.io3(P(t, ct.t0, 1.2)), ang = tt * 30 + 160 * E.out3(cl(tt / 1.6)) % 360, A = ((ang % 360) + 360) % 360;
        o.dial.setAttribute('transform', `rotate(${tt * -2} 540 890)`);
        o.ticks.forEach((l, k) => { const d = ((A + tt * 2 - k * 6) % 360 + 360) % 360; const lit = d < 48 ? 1 - d / 48 : 0;
          l.setAttribute('opacity', (da * (.6 + .4 * lit) * cl((k * 6 - (1 - da) * 360) / 30 + 1)).toFixed(3)); });
        const tl = 150 * da; o.trail.setAttribute('stroke-dasharray', `${tl} 1885`); o.trail.setAttribute('transform', `rotate(${A - 90 - tl / 300 * 57.3} 540 890)`);
        o.trail.setAttribute('opacity', (.55 * da).toFixed(3)); o.trail.style.strokeDashoffset = 0;
        if (o.kanta) { o.kanta.setAttribute('transform', `rotate(${A} 540 890)`); o.kanta.setAttribute('opacity', (da * .9).toFixed(3)); }
        if (o.nums) o.nums.forEach((e, k) => e.setAttribute('opacity', (da * cl((k * 30 - (1 - da) * 360) / 30 + 1) * .8).toFixed(3)));
        const ar = A * Math.PI / 180; o.hand.setAttribute('cx', 540 + Math.sin(ar) * 300); o.hand.setAttribute('cy', 890 - Math.cos(ar) * 300); o.hand.setAttribute('opacity', da.toFixed(3)); }
      S(o.glow, { transform: `translateX(${-rel * .2}px) scale(${lerp(.85, 1.05, E.ss(P(t, ct.t0 - .4, 1.6)))})`, opacity: lerp(.5, 1, E.ss(P(t, ct.t0 - .4, 1.2))) });
      const tf = -rel * .18;
      const bp = E.out5(P(t, ct.brand - .25, .5)); S(o.brand, { opacity: bp, transform: `translateX(${tf}px) translateY(${(1 - bp) * 14}px)`, letterSpacing: lerp(10, 5, bp) + 'px' });
      o.letters.forEach((s, k) => { const p = E.out5(P(t, ct.brand - .1 + k * .025, .55)); S(s, { transform: `translateY(${(1 - p) * 112}%)` }); });
      S(o.name, { transform: `translateX(${tf}px)` });
      if (!o.fit) { const w = [...o.name.children].reduce((a, e) => a + e.offsetWidth + (parseFloat(e.style.marginLeft) || 0), 0); if (w > 990) o.name.style.fontSize = (parseFloat(getComputedStyle(o.name).fontSize) * 990 / w) + 'px'; o.fit = 1; }
      const pa = ct.name + .3, pp = E.out5(P(t, pa, .6)), pb = E.back(P(t, pa, .55));
      S(o.pp, { opacity: cl(pp * 1.5), transform: `translateX(-50%) translateX(${tf}px) translateY(${(1 - pp) * 24}px) scale(${lerp(.8, 1, cl(pb, 0, 1.1))})` });
      if (o.pv) o.pv.textContent = Math.round(c.price * E.out3(P(t, pa + .05, .8))).toLocaleString('en-IN');
      const settle = E.out3(P(t, ct.t0 - .35, .9)); const push = E.ss(P(t, ct.t0, ct.t1 - ct.t0));
      const bs = lerp(.965, 1, settle) * lerp(1, 1.025, push) * lerp(1, .86, side);
      S(o.bot, { transform: `scale(${bs})` });
      S(o.shadow, { transform: `scaleX(${bs})`, opacity: .9 });
      S(o.plinth, { transform: `scale(${lerp(1, .9, side)})`, transformOrigin: '300px 36px' });
      // smells-like card (left top)
      if (o.insp) { const a = ct.insp - .2, p = E.out5(P(t, a, .7)), b = E.back(P(t, a, .7)), q = E.out3(P(t, a + .25, .5));
        S(o.insp, { opacity: cl(p * 1.5), transform: `translateX(${(p - 1) * 90 + tf}px) scale(${lerp(.9, 1, cl(b, 0, 1.1))})`, filter: `blur(${(1 - p) * 8}px)` });
        S(o.ib, { transform: `translateY(${(1 - cl(b)) * 60}px) scale(${lerp(.8, 1, cl(b, 0, 1.08))})` });
        o.insp.querySelectorAll('.vk').forEach(e => S(e, { opacity: q, transform: `translateY(${(1 - q) * 10}px)` }));
        S(o.inm, { opacity: q, transform: `translateY(${(1 - q) * 10}px)` });
        if (o.hvi) o.hvi.style.strokeDashoffset = 1 - E.io3(P(t, a + .2, .6));
        if (!o.ifit) { o.ifit = 1; const w = o.inm.scrollWidth; if (w > 236) o.inm.style.fontSize = (36 * 236 / w) + 'px'; } }
      // 3D verdict element (left, under smells-like)
      const v3a = (m, a, dir) => { const p = E.out5(P(t, a, .7)), b = E.back(P(t, a, .75)), q = E.out3(P(t, a + .2, .5)), fl = E.io3(P(t, a + .6, .6));
        vis(m.e, p > 0); if (!(p > 0)) return;
        S(m.e, { opacity: cl(p * 1.6), transform: `translateX(${(1 - p) * 70 * dir + tf}px)`, filter: `blur(${(1 - p) * 8}px)` });
        S(m.im, { transform: `translateY(${(1 - cl(b)) * 70 + Math.sin(t * 1.5 + dir) * 6 * fl}px) rotate(${(1 - p) * -12 * dir + Math.sin(t * 1.05 + dir) * 2.5 * fl}deg) scale(${lerp(.55, 1, b)})` });
        S(m.g, { opacity: p, transform: `scale(${lerp(.4, 1, p) * (1 + Math.sin(t * 1.3) * .04 * fl)})` });
        m.tx.forEach((e, k) => { const r = E.out3(P(t, a + .18 + k * .08, .45)); S(e, { opacity: r, transform: `translateY(${(1 - r) * 12}px)` }); });
        if (!m.fit) { m.fit = 1; m.tx.slice(1).forEach(x => { const w = x.scrollWidth; if (w > 214) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) * 214 / w) + 'px'; }); } };
      // podium verdict (flips to the minus point when it is spoken)
      const podA = (m, a, outAt) => { const p = E.out5(P(t, a, .6)), b = E.back(P(t, a, .6)), o2 = E.io3(P(t, outAt - .25, .35));
        vis(m.e, p > 0 && o2 < 1); if (!(p > 0)) return;
        S(m.e, { opacity: cl(p * 1.5) * (1 - o2), transform: `translateY(${(1 - p) * 18 - o2 * 14}px)`, filter: `blur(${(1 - p) * 6 + o2 * 8}px)` });
        S(m.pm, { transform: `scale(${lerp(.4, 1, cl(b, 0, 1.12))}) rotate(${(1 - p) * -40}deg)` }); m.ic.style.strokeDashoffset = 1 - E.io3(P(t, a + .15, .5));
        m.tx.forEach((e, k) => { const r = E.out3(P(t, a + .1 + k * .1, .45)); S(e, { opacity: r, transform: `translateX(${(1 - r) * 18}px)` }); });
        if (!m.fit) { m.fit = 1; const w = m.e.scrollWidth; if (w > 560) S(m.e, { zoom: 560 / w }); } };
      podA(o.vd, ct.vd - .15, o.mn ? ct.mn - .1 : 1e9);
      // props -> minus
      const propOut = 0;
      o.best.forEach((w, k) => { const a = ct.best[k], p = E.out5(P(t, a - .15, .8)), b = E.back(P(t, a - .15, .7)), lp = E.out3(P(t, a + .1, .5));
        vis(w.el, propOut < 1);
        S(w.el, { opacity: cl(p * 1.6) * (1 - propOut), transform: `translateX(${(1 - p) * 70 + tf + propOut * 60}px)`, filter: `blur(${(1 - p) * 10 + propOut * 10}px)` });
        S(w.med, { transform: `translateY(${(1 - cl(b)) * 60 + Math.sin(t * 1.35 + k * 2) * 4 * lp}px) rotate(${Math.sin(t * .95 + k) * 1.5 * lp}deg) scale(${lerp(.7, 1, b)})` });
        [...w.el.querySelectorAll('.pk,.pl')].forEach(e => S(e, { opacity: lp, transform: `translateY(${(1 - lp) * 10}px)` })); });
      if (o.mn) podA(o.mn, ct.mn - .05, 1e9);
      // notes
      if (!o.cfit) { o.chips.forEach(ch => { const nm = ch.el.querySelector('.nm'); const w = nm.scrollWidth; if (w > 170) nm.style.fontSize = (28 * 170 / w) + 'px'; }); o.cfit = 1; }
      o.chips.forEach((ch, k) => {
        const a = ct.notes[k];
        const p = E.out5(P(t, a - .1, .6)), r = E.out3(P(t, a - .1, .9));
        vis(ch.el, p > 0);
        S(ch.el, { opacity: cl(p * 1.6), transform: `translateY(${(1 - p) * 230 + ch.dy}px) rotate(${lerp(ch.rot * 4 - 10, ch.rot, r)}deg) scale(${lerp(.7, 1, p)})`, filter: `blur(${(1 - p) * 8}px)` });
      });
      const sp = E.out3(P(t, ct.notes[0] - .3, .5)); S(o.step, { opacity: sp, transform: `translateX(-50%) translateY(${(1 - sp) * 14}px)`, color: c.acc });
      S(o.dock, { transform: `translateX(${tf * .6}px)` });
    });
  }

  // ---- hissa divider cards ----
  secs.forEach(o => {
    const s = o.s, on = t > s.t - .3 && t < s.end + .2; vis(o.g, on); if (!on) return;
    const wi = E.io3(P(t, s.t - .3, .55)), wo = E.in3(P(t, s.end - .45, .5));
    S(o.g, { clipPath: `circle(${lerp(0, 1250, wi)}px at 540px 900px)`, opacity: 1 - wo, filter: wo > .01 ? `blur(${wo * 12}px)` : 'none', transform: `scale(${lerp(1, 1.06, wo)})` });
    const np = E.out5(P(t, s.t - .1, 1)); S(o.num, { opacity: np * .9, transform: `translate(-50%,-50%) scale(${lerp(1.25, 1, np)})` });
    wordIn(o.k1, t, s.t); wordIn(o.k2, t, s.kt - .05, { s0: .88, dy: 40 }); wordIn(o.k3, t, TE(s.kp, s.t) + .05);
    if (!o.fit) { o.fit = fitW(o.k2, 960); }
    const mp = E.back(P(t, s.t + .1, .55)); S(o.med, { opacity: cl(mp * 1.5), transform: `translateX(-50%) scale(${cl(mp, 0, 1.15)})` }); o.ic.style.strokeDashoffset = 1 - E.io3(P(t, s.t + .3, .6));
    const shp = E.out3(P(t, s.t + .1, .6)); S(o.shelf, { opacity: shp, transform: `scaleX(${lerp(.6, 1, shp)})` });
    o.b.forEach((b, k) => { const p = E.out5(P(t, s.t + .15 + k * .14, .7)), bb = E.back(P(t, s.t + .15 + k * .14, .7));
      S(b.e, { opacity: cl(p * 1.4), transform: `translateY(${(1 - cl(bb)) * 80}px) rotate(${(k ? 1 : -1) * 2 * (1 - p)}deg)`, filter: `blur(${(1 - p) * 10}px)` });
      S(b.tg, { opacity: E.out3(P(t, s.t + .5 + k * .12, .4)) }); });
  });

  // ---- outro ----
  const oOn = t > T_OUT - .5;
  vis(OUT, oOn);
  if (oOn) {
    const vOn = t < OT.cmt + .1, vOut = E.in3(P(t, OT.cmt - .35, .4));
    [...fv.t, ...fv.c.flatMap(c => [c.cell, c.e, c.sh, c.tg])].forEach(e => vis(e, vOn));
    if (vOn) {
      S(fv.t[0], { top: '240px' }); S(fv.t[1], { top: '290px', fontSize: '120px' });
      wordIn(fv.t[0], t, T_OUT - .1); wordIn(fv.t[1], t, T('verdict', T_OUT) - .05, { s0: .88 });
      fv.c.forEach((c, k) => { const a = OT.picks[k], p = E.out5(P(t, a - .15, .7)), bb = E.back(P(t, a - .15, .7)), q = E.out3(P(t, a + .05, .45));
        const pre = E.out3(P(t, T_OUT + .1 + k * .08, .5));
        S(c.cell, { opacity: pre * lerp(.5, 1, p), transform: `scale(${lerp(.94, 1, pre)})`, borderColor: p > .5 ? HIS[C[c.ci].h].col + '55' : '' });
        S(c.e, { opacity: cl(p * 1.4), transform: `translateY(${(1 - cl(bb)) * 80}px) scale(${lerp(.85, 1, cl(bb, 0, 1.1))})`, filter: `blur(${(1 - p) * 10}px)` });
        S(c.sh, { opacity: p * .8 });
        S(c.tg, { opacity: q, transform: `translateX(-50%) translateY(${(1 - q) * 12}px) scale(${lerp(.85, 1, E.back(P(t, a, .5)))})` });
        c.ic.style.strokeDashoffset = 1 - E.io3(P(t, a + .1, .6)); });
      if (vOut > 0) [...fv.t, ...fv.c.flatMap(c => [c.cell, c.e, c.sh, c.tg])].forEach(e => S(e, { opacity: (1 - vOut) * (+e.style.opacity || 1), filter: `blur(${vOut * 12}px)` }));
    }
    const cOn = t > OT.cmt - .35; [...cm.t, cm.bar, cm.shelf, cm.dm, ...cm.mini].forEach(e => vis(e, cOn));
    if (cOn) {
      S(cm.t[0], { top: '250px' }); S(cm.t[1], { top: '300px', fontSize: '200px' });
      wordIn(cm.t[0], t, OT.cmt - .1); wordIn(cm.t[1], t, T('LINK', OT.cmt) - .05, { s0: .8, dy: 50 });
      const shp = E.out3(P(t, OT.cmt, .5)); S(cm.shelf, { opacity: shp, transform: `scaleX(${lerp(.6, 1, shp)})` });
      cm.mini.forEach((e, k) => { const p = E.out5(P(t, OT.cmt + .05 + k * .08, .6)); S(e, { opacity: p, transform: `translateY(${(1 - p) * 60}px)` }); });
      const bp = E.out5(P(t, OT.cmt + .2, .6)); S(cm.bar, { opacity: bp, transform: `translateY(${(1 - bp) * 60}px)` });
      const msg = 'LINK'; const n = Math.floor(cl((t - T('LINK', OT.cmt)) / .5) * msg.length);
      cm.tx.textContent = msg.slice(0, n); cm.cur.style.opacity = (Math.floor(t * 2.2) % 2) ? 1 : .15;
      const dp = E.back(P(t, OT.dm - .2, .6)); S(cm.dm, { opacity: cl(dp * 1.5), transform: `translateX(-50%) scale(${lerp(.8, 1, cl(dp, 0, 1.1))})` });
      cm.dmi.style.strokeDashoffset = 1 - E.io3(P(t, OT.dm, .6));
    }
    // ---- follow profile card (horizontal, under the LINK bar) ----
    const pOn = t > T_PF - .1; vis(pf.g, pOn); vis(pf.hand, pOn); if (!pOn) pf.hearts.forEach(h => vis(h.e, false));
    if (pOn) {
      const u = t - T_PF;
      const cp = E.out5(P(u, 0, .6)), cb = E.back(P(u, 0, .65));
      S(pf.g, { opacity: cl(cp * 1.5), transform: `translateY(${(1 - cp) * 70}px) scale(${lerp(.92, 1, cl(cb, 0, 1.05))})`, filter: `blur(${(1 - cp) * 8}px)` });
      const ab = E.back(P(u, .1, .6)); S(pf.av, { transform: `scale(${lerp(.6, 1, cl(ab, 0, 1.1))})` });
      pf.ring.style.strokeDashoffset = 1 - E.io3(P(u, .2, .7)); S(pf.svg, { transform: `rotate(${u * 50}deg)` });
      [pf.n, pf.r, pf.b].forEach((e, k) => { const q = E.out5(P(u, .2 + k * .1, .45)); S(e, { opacity: q, transform: `translateX(${(1 - q) * 30}px)` }); });
      const bp = E.out5(P(u, .45, .45)), tap = P(u, 1.55, .3), press = tap > 0 && tap < 1 ? Math.sin(Math.PI * tap) : 0, on = u > 1.63;
      S(pf.btn, { opacity: bp, transform: `scale(${(1 - press * .05) * lerp(.9, 1, bp)})`,
        background: on ? '#FFFFFF' : '#1B1D22', boxShadow: on ? '0 0 0 2.5px #1B1D22 inset' : '0 16px 28px -14px rgba(0,0,0,.5)' });
      S(pf.f1, { display: on ? 'none' : '' }); S(pf.f2, { display: on ? '' : 'none' }); pf.tk.style.strokeDashoffset = 1 - E.io3(P(u, 1.65, .4));
      const hm = E.io3(P(u, .9, .6)), ho = E.io3(P(u, 2.2, .5));
      S(pf.hand, { opacity: cl(hm * 2) * (1 - ho), transform: `translate(${lerp(220, 0, hm) + ho * 120}px, ${lerp(260, 0, hm) + ho * 150}px) scale(${1 - press * .12})` });
      pf.hearts.forEach(h => { const q = u - 1.65 - h.d, onh = q > 0 && q < 1.4; vis(h.e, onh);
        if (onh) S(h.e, { left: (h.x + Math.sin(q * 5 + h.d * 20) * 18) + 'px', top: (1590 - q * h.v * .7) + 'px', opacity: cl(q * 6) * (1 - cl((q - .8) / .6)), transform: `scale(${h.s * .8 * E.back(cl(q / .35))})` }); });
    }
  }

  const cw = credit.offsetWidth || 260; S(credit, { left: (540 - cw / 2 + Math.sin(t * .35) * 120) + 'px', transform: `translateY(${Math.sin(t * .5) * 6}px)`, opacity: E.out3(P(t, .6, .6)) * (1 - P(t, DUR - .6, .5)) });
};

// ---------------- boot ----------------
(async () => {
  const imgs = [...document.images]; await Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
  await document.fonts.ready;
  window.seek(0); window.DUR = DUR; window.ready = true;
})();
