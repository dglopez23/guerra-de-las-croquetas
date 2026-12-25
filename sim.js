// Reglas del juego. Sin gráficos ni red: se puede probar por separado.
// Campo: x de -9 a 9, y de -15 a 15. El bando 0 defiende abajo (y negativa).
export const DT = 0.05, END = 180, SUDDEN = 240, BR = 5.5;

// hp vida, dmg daño, rate segundos entre golpes, range alcance, sp velocidad, r radio
export const U = {
  croq: { hp: 125, dmg: 42, rate: 1, range: 0.5, sp: 2.5, r: 0.38 },
  jamon: { hp: 1550, dmg: 165, rate: 1.5, range: 0.6, sp: 1.25, r: 0.85, onlyB: 1 },
  oliva: { hp: 200, dmg: 52, rate: 0.95, range: 5, sp: 1.8, r: 0.42, pr: 'hueso', psp: 13 },
  chile: { hp: 230, dmg: 310, rate: 0.3, range: 0.5, sp: 3.5, r: 0.4, boom: 1.9 },
  cafe: { hp: 540, dmg: 92, rate: 1.5, range: 4.4, sp: 1.4, r: 0.55, pr: 'gota', psp: 9, splash: 1.5 },
  tosta: { hp: 720, dmg: 66, rate: 0.85, range: 5.6, sp: 0, r: 0.8, pr: 'pan', psp: 12, b: 1, life: 28 },
  aceitera: { hp: 560, range: 0, sp: 0, r: 0.75, b: 1, life: 56, gen: 7.9 },
  huevera: { hp: 780, range: 0, sp: 0, r: 0.9, b: 1, life: 42, gen: 4.1, spawn: 'pollo' },
  mortero: { hp: 620, dmg: 115, rate: 3.6, range: 9, min: 2.6, sp: 0, r: 0.85, pr: 'ajo', psp: 7.5, splash: 1.7, lob: 1, b: 1, life: 30 },
  pollo: { hp: 95, dmg: 38, rate: 0.9, range: 0.5, sp: 2.3, r: 0.34 },
  flan: { hp: 980, dmg: 105, rate: 1.4, range: 0.6, sp: 1.35, r: 0.75, split: 'flanin' },
  flanin: { hp: 210, dmg: 48, rate: 1.1, range: 0.5, sp: 1.9, r: 0.42 },
  sopa: { hp: 520, dmg: 0, rate: 1.2, range: 4, sp: 1.55, r: 0.6, heal: 78, hr: 3.4 },
  gamba: { hp: 640, dmg: 128, rate: 0.9, range: 0.6, sp: 2.9, r: 0.48, jump: 1 },
  garb: { hp: 70, dmg: 30, rate: 0.9, range: 0.45, sp: 2.9, r: 0.28 },
  torre: { hp: 1000, dmg: 44, rate: 0.8, range: 6.6, sp: 0, r: 1.1, pr: 'grano', psp: 15, b: 1 },
  nevera: { hp: 1700, dmg: 54, rate: 1, range: 6.4, sp: 0, r: 1.5, pr: 'hielo', psp: 13, b: 1 },
};
export const KU = Object.keys(U);

export const CARDS = {
  croq: { n: 'Croquetas', c: 3, num: 4, t: 'Cuatro a la vez. Rápidas y débiles.', g: 'Rodean a los grandes. Cuidado con la cafetera.' },
  jamon: { n: 'Don Jamón', c: 5, num: 1, t: 'Aguanta muchísimo. Solo pega a edificios.', g: 'Ponlo delante y saca a otros detrás.' },
  oliva: { n: 'Aceitunas', c: 3, num: 2, t: 'Dos tiradoras que escupen huesos de lejos.', g: 'Ponlas detrás de alguien que aguante.' },
  chile: { n: 'Chile loco', c: 3, num: 1, t: 'Corre, choca y explota.', g: 'Ideal contra grupos de croquetas.' },
  cafe: { n: 'Cafetera', c: 4, num: 1, t: 'Lanza café hirviendo que salpica.', g: 'Limpia grupos enteros desde lejos.' },
  tosta: { n: 'Tostadora', c: 4, num: 1, t: 'Torreta que dispara tostadas 28 segundos.', g: 'Distrae a Don Jamón si la pones en el centro.' },
  garb: { n: 'Garbanzos', c: 1, num: 3, t: 'Tres por el precio de nada.', g: 'Distraen un momento y te traen antes tu mejor carta.' },
  gamba: { n: 'Gamba ninja', c: 4, num: 1, t: 'Muy rápida. Salta el río sin usar puentes.', g: 'Sorprende por el centro o caza extractores.' },
  flan: { n: 'Gran Flan', c: 5, num: 1, t: 'Grande y blandito. Al caer se parte en tres.', g: 'Guarda algo para los tres flanes pequeños.' },
  sopa: { n: 'Sopa mágica', c: 4, num: 1, t: 'No pega: cura a los tuyos que estén cerca.', g: 'Detrás de Don Jamón es un dolor de cabeza.' },
  aceitera: { n: 'Extractor', c: 5, num: 1, t: 'Te da 1 de aceite cada 8 segundos, hasta 7.', g: 'Lo recuperas y ganas 2 si nadie lo rompe. Ponlo detrás, en momentos tranquilos.' },
  huevera: { n: 'Granja', c: 5, num: 1, t: 'Saca un pollito cada 4 segundos.', g: 'Presión constante por un lado mientras atacas por el otro.' },
  mortero: { n: 'Mortero', c: 4, num: 1, t: 'Lanza ajos lejísimos, pero no a lo que tiene pegado.', g: 'Pegado al río llega a la torre rival.' },
  sal: { n: 'Sal gorda', c: 2, spell: 1, r: 2.4, dmg: 130, t: 'Daña y aturde un instante en una zona.', g: 'Limpia croquetas, garbanzos y pollitos.' },
  zapa: { n: 'Zapatillazo', c: 4, spell: 1, r: 2.3, dmg: 330, t: 'La abuela lanza su zapatilla donde quieras.', g: 'También vale en el campo rival.' },
  queso: { n: 'Quesazo', c: 2, spell: 1, r: 2.7, t: 'Charco que frena y quema a los enemigos.', g: 'Échalo en un puente cuando te ataquen.' },
};
export const KC = Object.keys(CARDS);
export const kind = k => CARDS[k].spell ? 'spell' : U[k].b ? 'build' : 'troop';
export const DECKS = {
  Equilibrado: ['croq', 'jamon', 'oliva', 'chile', 'cafe', 'tosta', 'zapa', 'queso'],
  Fábrica: ['aceitera', 'huevera', 'mortero', 'flan', 'cafe', 'oliva', 'sal', 'zapa'],
  Relámpago: ['garb', 'gamba', 'croq', 'chile', 'oliva', 'tosta', 'sal', 'queso'],
  Muralla: ['jamon', 'sopa', 'flan', 'oliva', 'cafe', 'aceitera', 'garb', 'sal'],
};
export const cleanDeck = d => Array.isArray(d) && d.length === 8 && new Set(d).size === 8 && d.every(k => KC.includes(k)) ? [...d] : [...DECKS.Equilibrado];

function rnd(S) { S.r = (S.r + 0x6D2B79F5) | 0; let t = Math.imul(S.r ^ S.r >>> 15, 1 | S.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const dist = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

export function add(S, k, s, x, y, dep = 0.7) {
  const e = { id: S.id++, k, s, x, y, hp: U[k].hp, cd: 0.35, dep, tg: 0, rt: 0, gt: U[k].gen || 0 }; S.e.push(e); return e;
}
const ev = (S, ...a) => { S.ev.push([S.eid++, S.t, ...a]); };

export function create(seed, names = ['', ''], decks = []) {
  const S = { t: -3, r: seed | 0, id: 1, eid: 1, names, e: [], p: [], z: [], sp: [], ev: [], over: null, wake: [0, 0], sd: [] };
  for (const s of [0, 1]) {
    let q = decks[s] ? cleanDeck(decks[s]) : [...KC]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    if (!decks[s]) { const n = { troop: 5, build: 1 + (rnd(S) < .5), spell: 2 }, o = []; for (const k of q) if (o.length < 8 && n[kind(k)]-- > 0) o.push(k); for (const k of q) if (o.length < 8 && !o.includes(k)) o.push(k); q = o; }
    S.sd.push({ oil: 6, hand: q.slice(0, 4), q: q.slice(4) });
    const d = s ? 1 : -1; add(S, 'nevera', s, 0, d * 12.6, 0); add(S, 'torre', s, -BR, d * 9, 0); add(S, 'torre', s, BR, d * 9, 0);
  }
  return S;
}
export const alive = (S, s, k) => S.e.filter(e => e.s === s && e.k === k);
export const crowns = (S, s) => alive(S, 1 - s, 'nevera').length ? 2 - alive(S, 1 - s, 'torre').length : 3;

export function legal(S, s, k, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 8.7 || Math.abs(y) > 14.6) return false;
  if (CARDS[k].spell) return true;
  const d = s ? 1 : -1, yy = y * d; // yy>0: mi lado
  if (S.e.some(e => U[e.k].b && Math.abs(e.x - x) < U[e.k].r + 0.3 && Math.abs(e.y - y) < U[e.k].r + 0.3)) return false;
  if (yy >= 1.4) return true;
  if (yy > -1.4 || yy < -6.5) return false;
  return !S.e.some(e => e.k === 'torre' && e.s !== s && e.x * x > 0); // hueco abierto si cayó esa torre
}
export function deploy(S, s, k, x, y) {
  const P = S.sd[s], i = P.hand.indexOf(k), C = CARDS[k];
  if (S.over || S.t < 0 || i < 0 || P.oil < C.c || !legal(S, s, k, x, y)) return false;
  P.oil -= C.c; P.q.push(k); P.hand[i] = P.q.shift();
  if (C.spell) { S.sp.push({ id: S.id++, k, s, x, y, t: k === 'zapa' ? 0.95 : k === 'sal' ? 0.35 : 0.45 }); ev(S, 'cast', k, s, x, y); return true; }
  const d = s ? -1 : 1, O = C.num === 4 ? [[-.6, .5], [.6, .5], [-.6, -.5], [.6, -.5]] : C.num === 3 ? [[0, .5], [-.55, -.3], [.55, -.3]] : C.num === 2 ? [[-.6, 0], [.6, 0]] : [[0, 0]];
  for (const o of O) add(S, k, s, Math.max(-8.8, Math.min(8.8, x + o[0])), y + o[1] * d);
  ev(S, 'dep', k, s, x, y); return true;
}
function hurt(S, e, n) {
  if (e.hp <= 0) return; e.hp -= n;
  if (e.k === 'nevera') S.wake[e.s] = 1;
}
function blast(S, s, x, y, r, n, tw = 1) { for (const e of S.e) if (e.s !== s && dist(e, { x, y }) < r + U[e.k].r) hurt(S, e, e.k === 'torre' || e.k === 'nevera' ? n * tw : n); }

function target(S, e) {
  const u = U[e.k], tower = e.k === 'torre' || e.k === 'nevera'; let b = null, bd = 1e9;
  for (const o of S.e) {
    if (o.s === e.s || o.hp <= 0) continue; const B = U[o.k].b, D = dist(e, o) - U[o.k].r - u.r;
    if (u.onlyB && !B) continue;
    if (u.sp === 0 && D > u.range || u.min && D < u.min) continue;
    const far = o.k === 'torre' || o.k === 'nevera';
    if (!far && D > (u.onlyB ? 7.5 : Math.max(5.5, u.range + .5))) continue;
    // las torres se ven de lejos, pero cualquier rival cercano tiene prioridad
    const v = D + (far && !tower && D > u.range ? 20 : 0) + (far && o.k === 'nevera' && u.sp ? 3 : 0);
    if (v < bd) { bd = v; b = o; }
  }
  return b;
}
const sideOf = y => y < -1 ? -1 : y > 1 ? 1 : 0;

export function step(S) {
  if (S.over) return; const dt = DT; S.t = Math.round((S.t + dt) * 100) / 100;
  if (S.ev.length > 40 || (S.ev[0] && S.ev[0][1] < S.t - 1.6)) S.ev = S.ev.filter(v => v[1] >= S.t - 1.6).slice(-40);
  if (S.t < 0) return;
  const rate = S.t >= END - 60 ? 1 / 1.15 : 1 / 2.1;
  for (const P of S.sd) P.oil = Math.min(10, P.oil + rate * dt);
  const by = {}; for (const e of S.e) by[e.id] = e;
  for (const z of S.z) { z.t -= dt; for (const e of S.e) if (e.s !== z.s && dist(e, z) < z.r + U[e.k].r * .5) { e.sl = 1; hurt(S, e, (U[e.k].b ? 6 : 26) * dt); } }
  S.z = S.z.filter(z => z.t > 0);
  for (const q of S.sp) {
    q.t -= dt; if (q.t > 0) continue; const C = CARDS[q.k];
    if (q.k === 'zapa') { blast(S, q.s, q.x, q.y, C.r, C.dmg, .35); ev(S, 'zapa', q.x, q.y); }
    else if (q.k === 'sal') { for (const e of S.e) if (e.s !== q.s && e.k !== 'torre' && e.k !== 'nevera' && dist(e, q) < C.r + U[e.k].r) e.dep = Math.max(e.dep, .6); blast(S, q.s, q.x, q.y, C.r, C.dmg, .35); ev(S, 'sal', q.x, q.y); }
    else { S.z.push({ id: q.id, s: q.s, x: q.x, y: q.y, r: C.r, t: 5 }); ev(S, 'queso', q.x, q.y); }
  }
  S.sp = S.sp.filter(q => q.t > 0);
  const born = [];
  for (const e of S.e) {
    const u = U[e.k], slow = e.sl ? .4 : 1; e.sl = 0;
    if (e.dep > 0) { e.dep -= dt; continue; }
    if (u.life) e.hp -= u.hp / u.life * dt;
    if (u.gen) {
      e.gt -= dt * slow; if (e.gt <= 0) { e.gt += u.gen; if (u.spawn) born.push([u.spawn, e.s, e.x, e.y + (e.s ? -1.3 : 1.3)]); else { S.sd[e.s].oil = Math.min(10, S.sd[e.s].oil + 1); ev(S, 'oil', e.x, e.y, e.s); } } continue;
    }
    if (u.heal) {
      e.cd -= dt * slow; if (e.cd <= 0) { let n = 0; for (const o of S.e) if (o.s === e.s && o !== e && U[o.k].sp && o.hp > 0 && o.hp < U[o.k].hp && dist(o, e) < u.hr) { o.hp = Math.min(U[o.k].hp, o.hp + u.heal); n++; } e.cd = n ? u.rate : .2; if (n) ev(S, 'heal', e.x, e.y, e.id); }
    }
    if (e.k === 'nevera' && !S.wake[e.s]) { if (alive(S, e.s, 'torre').length < 2) S.wake[e.s] = 1; else continue; }
    let o = by[e.tg]; e.rt -= dt;
    const inR = o && o.hp > 0 && dist(e, o) - U[o.k].r - u.r <= u.range + .1 && !(u.min && dist(e, o) - U[o.k].r - u.r < u.min);
    if (!inR && (e.rt <= 0 || !o || o.hp <= 0)) { o = target(S, e); e.tg = o ? o.id : 0; e.rt = .3; }
    if (e.cd > 0 && !u.heal) e.cd -= dt * slow;
    if (!o) continue;
    if (dist(e, o) - U[o.k].r - u.r <= u.range) {
      if (u.heal || e.cd > 0) continue; e.cd = u.rate;
      if (u.boom) { e.hp = 0; blast(S, e.s, e.x, e.y, u.boom, u.dmg, .8); ev(S, 'boom', e.x, e.y); }
      else { ev(S, 'atk', e.id, o.id); if (u.pr) S.p.push({ id: S.id++, k: u.pr, s: e.s, x: e.x, y: e.y, tg: u.lob ? 0 : o.id, tx: o.x, ty: o.y, d: u.dmg, sp: u.psp, a: u.splash || 0 }); else hurt(S, o, u.dmg); }
      continue;
    }
    if (!u.sp) continue;
    let tx = o.x, ty = o.y; const a = sideOf(e.y), b = sideOf(ty);
    if (a !== b && !u.jump) {
      if (a) { const c1 = Math.abs(e.x - BR) + Math.abs(tx - BR), c2 = Math.abs(e.x + BR) + Math.abs(tx + BR), bx = c1 < c2 ? BR : -BR;
        if (Math.abs(e.x - bx) > .9) { tx = bx; ty = a * 1.5; } else { tx = bx; ty = -a * 1.6; } }
      else { tx = e.x > 0 ? BR : -BR; ty = e.y + (ty > e.y ? 2 : -2); }
    }
    const dx = tx - e.x, dy = ty - e.y, L = Math.sqrt(dx * dx + dy * dy) || 1, v = Math.min(u.sp * dt * slow, L);
    e.x += dx / L * v; e.y += dy / L * v;
  }
  for (const b of born) if (S.e.length < 90) add(S, ...b, .3);
  // que no se amontonen
  for (let i = 0; i < S.e.length; i++) for (let j = i + 1; j < S.e.length; j++) {
    const a = S.e[i], b = S.e[j], A = U[a.k], B = U[b.k]; if (!A.sp && !B.sp) continue;
    let dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy), m = A.r + B.r - .05; if (L >= m) continue;
    if (L < .01) { dx = .01 * (i % 2 ? 1 : -1); dy = .01; L = .0141; }
    const wa = A.sp ? (B.sp ? B.r * B.r / (A.r * A.r + B.r * B.r) : 1) : 0, f = (m - L) * (A.sp && B.sp ? .45 : .8);
    // rodear edificios en vez de quedarse atascado
    const sx = !A.sp || !B.sp ? -dy / L * .35 * f : 0, sy = !A.sp || !B.sp ? dx / L * .35 * f : 0;
    a.x -= (dx / L * f + sx) * wa; a.y -= (dy / L * f + sy) * wa; b.x += (dx / L * f + sx) * (1 - wa); b.y += (dy / L * f + sy) * (1 - wa);
  }
  for (const e of S.e) if (U[e.k].sp) {
    e.x = Math.max(-8.8, Math.min(8.8, e.x)); e.y = Math.max(-14.6, Math.min(14.6, e.y));
    if (Math.abs(e.y) < 1 && !U[e.k].jump) { const bx = e.x > 0 ? BR : -BR; if (Math.abs(e.x - bx) > 2) e.y = e.y < 0 ? -1 : 1; else e.x = Math.max(bx - 1.1, Math.min(bx + 1.1, e.x)); }
  }
  for (const p of S.p) {
    const o = by[p.tg]; if (o && o.hp > 0) { p.tx = o.x; p.ty = o.y; }
    const dx = p.tx - p.x, dy = p.ty - p.y, L = Math.sqrt(dx * dx + dy * dy), v = p.sp * dt;
    if (L <= v + .3) { p.dead = 1; if (p.a) { blast(S, p.s, p.tx, p.ty, p.a, p.d); ev(S, 'splash', p.tx, p.ty); } else if (o) hurt(S, o, p.d); }
    else { p.x += dx / L * v; p.y += dy / L * v; }
  }
  S.p = S.p.filter(p => !p.dead);
  for (const e of S.e) if (e.hp <= 0) { ev(S, 'die', e.k, e.s, e.x, e.y); if (e.k === 'torre') S.wake[e.s] = 1; }
  const cut = S.e.filter(e => e.hp <= 0 && U[e.k].split); S.e = S.e.filter(e => e.hp > 0);
  for (const e of cut) for (const o of [[0, .5], [-.6, -.3], [.6, -.3]]) add(S, U[e.k].split, e.s, Math.max(-8.7, Math.min(8.7, e.x + o[0])), e.y + o[1], .25);
  const f0 = alive(S, 0, 'nevera').length, f1 = alive(S, 1, 'nevera').length;
  if (!f0 || !f1) S.over = { w: f0 ? 0 : f1 ? 1 : -1 };
  else if (S.t >= END) {
    const a = crowns(S, 0), b = crowns(S, 1);
    if (a !== b) S.over = { w: a > b ? 0 : 1 };
    else if (S.t >= SUDDEN) { const h = s => S.e.filter(e => e.s === s && (e.k === 'torre' || e.k === 'nevera')).reduce((n, e) => n + e.hp, 0), A = h(0), B = h(1); S.over = { w: Math.abs(A - B) < 1 ? -1 : A > B ? 0 : 1 }; }
  }
}

// ---- estado compacto para la red
const R = n => Math.round(n * 100) / 100;
export function pack(S) {
  return [S.t, S.r, S.id, S.eid, S.names, S.e.map(e => [e.id, KU.indexOf(e.k), e.s, R(e.x), R(e.y), Math.ceil(e.hp), R(e.cd), R(e.dep), e.tg, R(e.gt)]),
    S.p.map(p => [p.id, p.k, p.s, R(p.x), R(p.y), p.tg, R(p.tx), R(p.ty), p.d, p.sp, p.a]), S.z.map(z => [z.id, z.s, R(z.x), R(z.y), z.r, R(z.t)]),
    S.sp.map(q => [q.id, q.k, q.s, R(q.x), R(q.y), R(q.t)]), S.ev.slice(-24).map(v => v.map(n => typeof n === 'number' ? R(n) : n)), S.over, S.wake, S.sd.map(P => [R(P.oil), P.hand, P.q])];
}
export function unpack(a) {
  const num = v => { if (!Number.isFinite(v)) throw Error('dato'); return v; }, bit = v => v ? 1 : 0, card = k => { if (!KC.includes(k)) throw Error('carta'); return k; };
  const S = { t: num(a[0]), r: num(a[1]), id: num(a[2]), eid: num(a[3]), names: a[4].slice(0, 2).map(n => String(n).slice(0, 14)) };
  S.e = a[5].slice(0, 200).map(e => { if (!KU[e[1]]) throw Error('unidad'); return { id: num(e[0]), k: KU[e[1]], s: bit(e[2]), x: num(e[3]), y: num(e[4]), hp: num(e[5]), cd: num(e[6]), dep: num(e[7]), tg: num(e[8]), rt: 0, gt: num(e[9]) }; });
  S.p = a[6].slice(0, 200).map(p => ({ id: num(p[0]), k: String(p[1]), s: bit(p[2]), x: num(p[3]), y: num(p[4]), tg: num(p[5]), tx: num(p[6]), ty: num(p[7]), d: num(p[8]), sp: num(p[9]), a: num(p[10]) }));
  S.z = a[7].slice(0, 20).map(z => ({ id: num(z[0]), s: bit(z[1]), x: num(z[2]), y: num(z[3]), r: num(z[4]), t: num(z[5]) }));
  S.sp = a[8].slice(0, 20).map(q => ({ id: num(q[0]), k: card(q[1]), s: bit(q[2]), x: num(q[3]), y: num(q[4]), t: num(q[5]) }));
  S.ev = a[9].slice(0, 40); S.over = a[10] ? { w: num(a[10].w) } : null; S.wake = a[11].map(bit);
  S.sd = a[12].slice(0, 2).map(P => ({ oil: num(P[0]), hand: P[1].map(card), q: P[2].map(card) }));
  if (S.sd.length !== 2 || S.sd.some(P => P.hand.length !== 4 || P.q.length !== 4)) throw Error('mano');
  return S;
}

// ---- rival automático. lv: 0 tranquilo, 1 normal
export function bot(S, s, B, lv = 1) {
  if (S.over || S.t < 1 || S.t < (B.n || 0)) return; B.n = S.t + (lv ? .7 : 1.6) + Math.random() * (lv ? .8 : 2);
  const P = S.sd[s], d = s ? 1 : -1, can = k => P.hand.includes(k) && P.oil >= CARDS[k].c, go = (k, x, y) => deploy(S, s, k, x, y);
  const near = S.e.filter(e => e.s !== s && !(['torre', 'nevera'].includes(e.k)) && e.y * d > -2.5).sort((a, b) => b.y * d - a.y * d);
  if (near.length) {
    const f = near[0], n = near.filter(e => dist(e, f) < 2.6).length, my = d * Math.min(12, Math.max(2.5, f.y * d + 2.5)), cx = Math.max(-8, Math.min(8, f.x));
    if (n >= 3) { for (const k of ['sal', 'cafe', 'chile', 'zapa', 'queso']) if (can(k)) return CARDS[k].spell ? go(k, f.x, f.y + d * .7) : go(k, cx, my); }
    if (f.k === 'jamon' || f.k === 'flan') for (const k of ['croq', 'gamba', 'tosta', 'oliva', 'cafe', 'flan']) if (can(k)) return go(k, k === 'tosta' ? (f.x > 0 ? 2 : -2) : cx, k === 'tosta' ? d * 6 : my);
    for (const k of ['oliva', 'croq', 'gamba', 'tosta', 'cafe', 'chile', 'garb', 'flan']) if (can(k)) { const y = k === 'tosta' ? d * 6 : my; if (go(k, cx, y) || go(k, cx * .4, y)) return; }
    if (lv && can('queso')) return go('queso', f.x, f.y);
  }
  if (!near.length && P.oil >= 6 && S.t < 150) for (const k of ['aceitera', 'huevera']) if (can(k) && !alive(S, s, k).length) return go(k, (Math.random() < .5 ? -1 : 1) * (k === 'aceitera' ? 2.6 : 5.5), d * (k === 'aceitera' ? 10 : 5.5));
  if (P.oil < (lv ? 7.5 : 9.3)) return;
  const tank = S.e.find(e => e.s === s && (e.k === 'jamon' || e.k === 'flan')), L = tank ? Math.sign(tank.x) || 1 : Math.random() < .5 ? 1 : -1, x = L * BR + (Math.random() - .5) * 2;
  if (tank) for (const k of ['sopa', 'oliva', 'cafe', 'croq']) if (can(k)) return go(k, x, Math.abs(tank.y * d) < 14 && tank.y * d > 4 ? tank.y + d * 2 : d * 2.5);
  if (can('mortero') && Math.random() < .6) return go('mortero', L * 5.5, d * 1.7);
  for (const k of ['jamon', 'flan']) if (can(k)) return go(k, x, d * 4.5);
  const o = P.hand.filter(k => can(k) && kind(k) === 'troop' && k !== 'sopa'); if (o.length) return go(o[Math.floor(Math.random() * o.length)], x, d * (2 + Math.random() * 3));
  if (can('zapa')) { const t = alive(S, 1 - s, 'torre')[0]; if (t) go('zapa', t.x, t.y); }
}
