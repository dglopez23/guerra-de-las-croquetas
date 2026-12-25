// Pantallas, controles, tutorial, sonido y partida (local, contra la máquina o en red).
import { CARDS, KC, DT, END, DECKS, cleanDeck, kind, create, step, deploy, legal, bot, add, pack, unpack, crowns } from './sim.js?v=3';
import { createView } from './view.js?v=3';
import { join } from './net.js?v=3';

const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
const store = (s, k, v) => { try { if (v === undefined) return JSON.parse(self[s].getItem(k)); self[s].setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };

// ---- sonido: efectos y una musiquilla sencilla
let ac = null, sound = store('localStorage', 'croq-sound') !== false, out = null, nz = null;
function audio() { if (!ac) { try { ac = new (self.AudioContext || self.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination); nz = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
function tone(f, d, { type = 'triangle', to = f, v = .14, at = 0 } = {}) { if (!sound || !ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); }
function noise(d, f, v = .2) { if (!sound || !ac || ac.state !== 'running') return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nz; b.type = 'lowpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(80, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + d); }
const lastS = {}; const FX = {
  atk: k => { if (k === 'torre' || k === 'nevera') tone(520, .07, { to: 260, v: .05 }); else if (k === 'jamon') { noise(.2, 500, .22); tone(110, .2, { to: 50, v: .2 }); } else if (k === 'croq') noise(.07, 2200, .08); else tone(700, .09, { to: 300, v: .06, type: 'square' }); },
  dep: k => { tone(k === 'jamon' ? 150 : 330, .16, { to: k === 'jamon' ? 70 : 660, v: .16 }); noise(.12, 900, .12); }, cast: () => tone(1300, .8, { to: 180, v: .1, type: 'sine' }),
  boom: () => { noise(.55, 1600, .5); tone(120, .45, { to: 34, v: .35 }); }, zapa: () => { noise(.3, 2600, .5); tone(170, .35, { to: 45, v: .35 }); }, sal: () => noise(.25, 6000, .3), oil: () => { tone(880, .1, { v: .08 }); tone(1320, .14, { v: .08, at: .07 }); }, heal: () => tone(660, .3, { to: 990, v: .05, type: 'sine' }), queso: () => tone(220, .4, { to: 90, v: .14, type: 'sine' }), splash: () => noise(.18, 1500, .14),
  die: () => tone(420, .14, { to: 130, v: .07 }), tower: mine => { noise(.6, 900, .5); (mine ? [330, 262, 196] : [523, 659, 784, 1046]).forEach((f, i) => tone(f, .28, { at: i * .11, v: .2 })); }, tick: () => tone(880, .08, { v: .12 }), go: () => tone(1046, .35, { v: .2 }), no: () => tone(170, .14, { type: 'square', v: .07 }), pick: () => tone(560, .06, { to: 760, v: .08 }), full: () => tone(990, .1, { v: .05 }),
};
const sfx = (k, a) => { const t = now(); if (t - (lastS[k] || 0) < .045) return; lastS[k] = t; if (FX[k]) FX[k](a); };
const MEL = [523, 0, 659, 784, 0, 659, 523, 0, 587, 0, 698, 880, 0, 698, 587, 0, 659, 0, 784, 988, 0, 784, 659, 523, 587, 698, 0, 587, 494, 0, 392, 0], BAS = [131, 147, 165, 98]; let beat = 0;
let mt = 0; function music() { if (!sound || !ac || ac.state !== 'running' || mode === 'demo' || (S && S.over)) return; const t = now(), sp = S && S.t > END - 60 ? .15 : .19; if (t - mt < sp) return; mt = t - mt > 1 ? t : mt + sp; const i = beat++ % 32, f = MEL[i], b = BAS[i >> 3]; if (f) tone(f, .13, { v: .028, type: 'square' }); if (i % 4 === 0) tone(b, .22, { v: .09 }); if (i % 4 === 2) tone(b * 1.5, .16, { v: .06 }); if (i % 2) noise(.03, 7000, .016); }

// ---- estado de la partida
let S = null, me = 0, mode = 'demo', B = [{}, {}], sel = null, drag = null, over = false, acc = 0, lastT = now(), tut = null, frozen = false;
let room = null, role = null, rival = null, mid = '', cmds = [], cmdN = 0, ack = 0, lastSend = 0, lastHeard = 0, again = false, latest = null, emN = 0, emSeen = 0, lastTick = 9, wasFull = false, paused = false;
const view = createView($('c'), $('labels')); view.onFx((k, a) => { if (mode !== 'demo') sfx(k, a); });
let art = {}; try { art = view.portraits(KC); } catch (e) { console.error(e); }
const id = store('sessionStorage', 'croq2-id') || { pid: Math.random().toString(36).slice(2, 11), t: Date.now() }; store('sessionStorage', 'croq2-id', id);
const show = n => { for (const s of ['home', 'wait', 'cards', 'end']) $(s).hidden = s !== n; $('hud').hidden = mode === 'demo'; $('labels').hidden = mode === 'demo'; fit(); };
const myName = () => $('name').value.trim().slice(0, 14) || 'Chef';

function fit() { if ($('hud').hidden) return view.resize(0, 0); const b = $('bottom').getBoundingClientRect(), t = $('top').getBoundingClientRect().bottom + 2; if (b.top < innerHeight * .3) view.resize(t, 6, innerWidth - b.left); else view.resize(t, innerHeight - b.top + 4); }
const onPanel = e => { const b = $('bottom').getBoundingClientRect(); return e.clientX > b.left - 3 && e.clientX < b.right + 3 && e.clientY > b.top - 3; };
function begin(m, side, st) { mode = m; me = side; S = st; view.reset(side); view.setDelay(m === 'guest' ? .22 : .075); sel = drag = null; over = false; acc = 0; frozen = false; cmds = []; cmdN = 0; ack = 0; again = false; lastTick = 9; wasFull = false; B = [{}, {}]; $('hint').hidden = $('hand2').hidden = $('tip').hidden = true; view.aim(null); tut = null; setPause(''); show(null); names(); hud(); }
const demo = () => { begin('demo', 0, create(Math.random() * 1e9)); S.t = 0; for (let i = 0; i < 500 && !S.over; i++) { bot(S, 0, B[0]); bot(S, 1, B[1]); step(S); } show('home'); };
function names() { $('nme').textContent = S.names[me] || 'Tú'; $('nri').textContent = S.names[1 - me] || 'Rival'; }
function setPause(t) { paused = !!t; $('pause').hidden = !t; $('pause').textContent = t; }

// ---- mano de cartas
const slots = [0, 1, 2, 3].map(i => { const b = el('button', 'card'); b.append(el('span', 'cost'), Object.assign(el('img'), { alt: '', draggable: false }), el('span', 'cn'), el('i', 'cool')); b.dataset.i = i; $('cards4').append(b); return b; });
function face(b, k) { if (b.dataset.k === k) return; b.dataset.k = k; b.dataset.tp = kind(k); b.querySelector('.cost').textContent = CARDS[k].c; b.querySelector('img').src = art[k] || ''; const n = b.querySelector('.cn'); if (n) n.textContent = CARDS[k].n; b.setAttribute('aria-label', CARDS[k].n + ', cuesta ' + CARDS[k].c + '. ' + CARDS[k].t); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); }
function hud() {
  if (!S || mode === 'demo') return; const P = S.sd[me], pend = cmds.reduce((n, c) => n + CARDS[c.k].c, 0), oil = Math.max(0, P.oil - pend);
  slots.forEach((b, i) => { const k = P.hand[i]; face(b, k); const w = cmds.some(c => c.k === k); b.classList.toggle('off', oil < CARDS[k].c || w); b.classList.toggle('sel', sel === k); b.querySelector('.cool').style.height = clamp(100 - oil / CARDS[k].c * 100, 0, 100) + '%'; });
  if ($('next').dataset.k !== P.q[0]) { $('next').dataset.k = P.q[0]; $('next').src = art[P.q[0]] || ''; $('next').alt = 'Siguiente carta: ' + CARDS[P.q[0]].n; }
  $('oilf').style.width = oil * 10 + '%'; $('oiln').textContent = Math.floor(oil); const full = oil >= 9.95; if (full && !wasFull) sfx('full'); wasFull = full; $('oil').classList.toggle('full', full);
  const left = Math.max(0, Math.ceil(END - Math.max(0, S.t))), sd = S.t >= END, tt = sd ? 'Muerte súbita' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if ($('time').textContent !== tt) $('time').textContent = tt; $('time').classList.toggle('hot', left <= 60);
  $('x2').hidden = left > 60 || S.t < 0; for (const [e, s] of [['cme', me], ['cri', 1 - me]]) { const n = String(crowns(S, s)); if ($(e).textContent !== n) $(e).textContent = n; }
  if (S.t < 0 && mode !== 'tut') { const n = Math.ceil(-S.t); if (n !== lastTick) { lastTick = n; big(String(n)); sfx('tick'); } } else if (lastTick !== 0) { lastTick = 0; if (mode !== 'tut') { big('¡A freír!'); sfx('go'); } }
  if (sel && !P.hand.includes(sel)) pick(null);
}
function big(t) { const b = $('big'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
function pick(k) { sel = k; $('tip').hidden = !k; if (k) { $('tipn').textContent = CARDS[k].n; $('tipt').textContent = CARDS[k].t; } view.aim(k, null); hud(); }
function play(k, p) {
  if (!S || S.over || paused) return false; const P = S.sd[me], pend = cmds.reduce((n, c) => n + CARDS[c.k].c, 0);
  if (!p || !legal(S, me, k, p.x, p.y)) { toast('Ahí no: colócalo en tu lado'); sfx('no'); return false; }
  if (S.t < 0) { toast('Espera a que empiece'); return false; }
  if (P.oil - pend < CARDS[k].c) { toast('Te falta aceite'); sfx('no'); return false; }
  if (tut && tut.want && !tut.want(k, p)) { toast(tut.no); sfx('no'); return false; }
  if (mode === 'guest') { if (cmds.some(c => c.k === k)) return false; cmds.push({ i: ++cmdN, k, x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 }); lastSend = 0; }
  else if (!deploy(S, me, k, p.x, p.y)) return false;
  if (tut && tut.done) tut.done(k); return true;
}
let tT = 0; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tT); tT = setTimeout(() => $('toast').hidden = true, 1300); }
const point = e => { const p = view.toField(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 38)); if (p) { p.x = clamp(p.x, -8.6, 8.6); const d = me ? 1 : -1; if (sel && !CARDS[sel].spell) { const yy = p.y * d; if (yy < 1.4 && yy > -.8) p.y = 1.45 * d; } p.y = clamp(p.y, -14.5, 14.5); } return p; };
$('cards4').addEventListener('pointerdown', e => { const b = e.target.closest('.card'); if (!b || !S || S.over) return; e.preventDefault(); audio(); const k = b.dataset.k; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, was: sel === k, mv: false }; pick(k); sfx('pick'); });
$('cards4').addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('.card'); if (b) pick(sel === b.dataset.k ? null : b.dataset.k); } });
$('c').addEventListener('pointerdown', e => { if (!sel || mode === 'demo') return; audio(); drag = { id: e.pointerId, mv: true, x: 0, y: 0 }; move(e); });
function move(e) { if (!sel) return; if (drag && drag.id !== e.pointerId) return; if (drag && !drag.mv && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) drag.mv = true; if (drag ? !drag.mv : e.pointerType !== 'mouse') return; const p = onPanel(e) ? null : point(e); $('tip').hidden = !!p; view.aim(sel, p, p && legal(S, me, sel, p.x, p.y)); }
addEventListener('pointermove', move);
addEventListener('pointerup', e => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (!sel) return; if (!d.mv) { if (d.was) pick(null); return; } if (onPanel(e)) { view.aim(sel, null); return; } if (play(sel, point(e))) pick(null); else view.aim(sel, null); });
addEventListener('pointercancel', e => { if (drag && drag.id === e.pointerId) { drag = null; view.aim(sel, null); } });
addEventListener('keydown', e => { if (mode === 'demo' || !S || e.target.tagName === 'INPUT') return; if ('1234'.includes(e.key)) { const k = S.sd[me].hand[e.key - 1]; pick(sel === k ? null : k); } if (e.key === 'Escape') pick(null); });
for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
document.addEventListener('touchmove', e => { if (!e.target.closest('.sheet,#dk')) e.preventDefault(); }, { passive: false });

// ---- tutorial jugable
function tutorial() {
  audio(); const s = create(7, [myName(), 'Pinche']); s.t = 0; s.sd[0] = { oil: 6, hand: ['croq', 'jamon', 'cafe', 'queso'], q: ['oliva', 'zapa', 'tosta', 'chile'] }; begin('tut', 0, s);
  const T = [
    { t: 'Arrastra las Croquetas a tu lado del mantel, el azul.', f: 1, h: ['croq', 5.5, -4], want: k => k === 'croq', no: 'Prueba primero con las Croquetas' },
    { t: '¡Van solas! Cruzan el puente y atacan la torre roja. Tú solo decides qué sacas, dónde y cuándo.', s: 5.5 },
    { t: 'Cada carta gasta aceite: el número de la gota. La barra dorada se rellena sola.', s: 5 },
    { t: '¡Que viene Don Jamón! Coloca las Aceitunas delante de tu torre para frenarlo.', pre: () => { const P = S.sd[0]; P.oil = Math.max(P.oil, 5); swap('oliva'); add(S, 'jamon', 1, -5.5, 2.4); }, d: 2.4, f: 1, h: ['oliva', -4, -5.5], want: k => k === 'oliva', no: 'Ahora saca las Aceitunas' },
    { t: 'Bien. Las torres también te ayudan a defender.', s: 4 },
    { t: 'Los hechizos valen en cualquier sitio. ¡Suéltale el Zapatillazo encima!', pre: () => { S.sd[0].oil = 8; swap('zapa'); if (!S.e.some(e => e.k === 'jamon' && e.s)) add(S, 'jamon', 1, -5.5, 3); }, d: .8, f: 1, h: ['zapa', () => { const j = S.e.find(e => e.k === 'jamon' && e.s); return j ? [j.x, j.y] : [-5.5, 0]; }], want: k => k === 'zapa', no: 'Usa el Zapatillazo' },
    { t: 'Ganas si derribas la nevera roja, o si al acabar los 3 minutos has tirado más torres. ¡Ahora tú solo!', s: 6, end: 1 },
  ];
  const swap = k => { const P = S.sd[0]; if (P.hand.includes(k)) return; const i = P.q.indexOf(k), j = P.hand.findIndex(h => h !== 'jamon'); [P.q[i], P.hand[j]] = [P.hand[j], P.q[i]]; };
  let n = -1; const next = () => { n++; const q = T[n]; if (!q) { tut = null; $('hint').hidden = $('hand2').hidden = true; return; } if (q.pre) q.pre(); tut = { ...q, at: S.t, wait: q.d || 0, want: q.want || null, bot: q.end, done: () => { if (q.f) next(); }, next }; $('hintt').textContent = q.t; $('skip').textContent = q.f ? 'Saltar' : 'Vale'; $('hint').hidden = false; $('hand2').hidden = true; frozen = false; };
  next();
}
function tutTick() {
  if (!tut) return; if (S.over) { tut = null; $('hint').hidden = $('hand2').hidden = true; return; }
  if (tut.f) { if (S.t - tut.at >= tut.wait) { frozen = true; const h = tut.h, q = typeof h[1] === 'function' ? h[1]() : [h[1], h[2]], b = slots.find(b => b.dataset.k === h[0]); if (b) { const r = b.getBoundingClientRect(), p = view.toScreen(q[0], q[1]), H = $('hand2'); H.hidden = !!(drag && drag.mv); H.style.setProperty('--x0', r.left + r.width / 2 + 'px'); H.style.setProperty('--y0', r.top + r.height / 2 + 'px'); H.style.setProperty('--x1', p[0] + 'px'); H.style.setProperty('--y1', p[1] + 'px'); } } }
  else if (S.t - tut.at > tut.s) tut.next();
}

// ---- red: el anfitrión lleva la partida y el invitado manda sus jugadas
const slug = t => t.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const newCode = () => ['sarten', 'abuela', 'jamon', 'bechamel', 'cuchara', 'mortero'][Math.random() * 6 | 0] + '-' + Math.random().toString(36).slice(2, 7);
const invited = slug(location.hash.slice(1)); let code = invited;
async function online() {
  audio(); store('localStorage', 'croq-name', $('name').value); code = code || newCode(); history.replaceState(null, '', '#' + code); show('wait'); $('wt').textContent = 'Conectando…'; $('ws').textContent = 'Un segundo.'; $('inv').hidden = true;
  try { const r = await join(code, { onPeers: peersCh, onData: data }); if ($('wait').hidden) { r.leave(); return; } room = r; } catch (e) { $('wt').textContent = 'No hay conexión'; $('ws').textContent = 'Puede que esta wifi bloquee el juego. Prueba con otra red o con los datos del móvil.'; return; }
  $('wt').textContent = invited ? 'Buscando a tu rival…' : 'Manda el enlace'; $('ws').textContent = invited ? 'Si no aparece, dile que abra el juego en la misma sala.' : 'En cuanto tu rival lo abra y pulse Jugar, empezáis.'; $('link').textContent = location.href; $('inv').hidden = false; room.set({ pid: id.pid, t: id.t, name: myName(), m: null, ag: '', dk: deck }); lastHeard = now(); peersCh();
}
function peersCh() {
  if (!room) return; const ps = room.peers().filter(p => typeof p.pid === 'string' && p.pid !== id.pid);
  if (role) {
    const q = ps.filter(p => p.pid === rival.pid).sort((a, b) => (b.peer === rival.peer) - (a.peer === rival.peer)); const alive = q.find(p => p.peer === rival.peer);
    const nu = q.find(p => p.peer !== rival.peer && !(p.m && p.m.id === mid)) || (!alive && q[0]); if (nu && nu.peer !== rival.peer) { rival.peer = nu.peer; if (role === 'host') room.call(rival.peer); }
    const c = q.find(p => p.peer === rival.peer); if (c) { if (over && again && c.ag === mid && role === 'host') start('host', c, mid + 'x'); else if (role === 'guest' && c.m && c.m.id !== mid && c.m.h === rival.pid) start('guest', c, String(c.m.id)); } return;
  }
  for (const p of ps) if (p.m && (p.m.h === id.pid || p.m.g === id.pid)) { start(p.m.h === id.pid ? 'host' : 'guest', p, String(p.m.id), p.m.h === id.pid); return; }
  const f = ps.filter(p => !p.m).sort((a, b) => a.t - b.t || (a.pid < b.pid ? -1 : 1))[0];
  if (f && (id.t < f.t || (id.t === f.t && id.pid < f.pid))) start('host', f, Math.random().toString(36).slice(2, 9));
  else if (!f && ps.length > 1) { $('wt').textContent = 'Sala ocupada'; $('ws').textContent = 'Ya hay dos jugando aquí. Vuelve y crea otra sala.'; }
}
function start(r, p, m, resume) {
  role = r; rival = { peer: p.peer, pid: p.pid, name: String(p.name || 'Rival').slice(0, 14) }; mid = m; latest = null; const nm = r === 'host' ? [myName(), rival.name] : [rival.name, myName()], s = create(Math.random() * 1e9, nm, r === 'host' ? [deck, cleanDeck(p.dk)] : [cleanDeck(p.dk), deck]); if (resume) s.wait = 1;
  begin(r, r === 'host' ? 0 : 1, s); lastHeard = now(); room.set({ m: { id: m, h: r === 'host' ? id.pid : rival.pid, g: r === 'host' ? rival.pid : id.pid }, ag: '' }); if (r === 'host') room.call(rival.peer);
}
function data(from, d) {
  if (!role || !d || from !== rival.peer || d.m !== mid) return; lastHeard = now();
  if (Array.isArray(d.em) && Number.isFinite(d.em[0]) && d.em[0] > emSeen) { emSeen = d.em[0]; bubble(1 - me, EMO[d.em[1] | 0]); }
  if (role === 'host') {
    if (S.wait) { if (d.full) try { const s = unpack(d.full); s.over = null; S = s; view.reset(0); names(); ack = d.ln | 0; } catch (e) {} if (d.full || d.none) delete S.wait; return; }
    if (Array.isArray(d.c)) for (const c of d.c.slice(0, 8)) if (c && c.i === ack + 1) { ack++; if (KC.includes(c.k)) deploy(S, 1, c.k, +c.x, +c.y); }
  } else if (d.need) { room.send(rival.peer, latest ? { m: mid, full: latest, ln: cmdN } : { m: mid, none: 1 }); cmds = []; }
  else if (d.s) { try { const s = unpack(d.s); if (latest && s.t < latest[0]) return; latest = d.s; S = s; if (cmdN < d.a) cmdN = d.a; cmds = cmds.filter(c => c.i > d.a); view.feed(S, now()); names(); } catch (e) {} }
}
function netTick(t) {
  if (!role || !room) return; const direct = room.direct(), gap = direct ? .08 : .17; if (role === 'guest') view.setDelay(direct ? .15 : .34);
  if (t - lastSend >= gap) { lastSend = t; const em = myEm && t - myEm.t < 1.2 ? { em: [myEm.i, myEm.k] } : {}; if (role === 'host') room.send(rival.peer, S.wait ? { m: mid, need: 1 } : { m: mid, s: pack(S), a: ack, ...em }); else if (cmds.length || em.em || t - lastPing > .5) { lastPing = t; room.send(rival.peer, { m: mid, c: cmds, ...em }); } }
  const lost = t - lastHeard > 3.5; if (!S.over) setPause(lost ? 'Esperando a ' + rival.name + '… La partida sigue cuando vuelva.' : ''); else setPause('');
}
let lastPing = 0, myEm = null;

const EMO = ['¡Croquetaaa!', 'Jajaja', 'Ay, mi madre', '¡A la cocina!', 'Bien jugado'];
function bubble(s, t) { if (!t) return; const b = $(s === me ? 'bme' : 'bri'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
EMO.forEach((t, k) => { const b = el('button', '', t); b.onclick = () => { bubble(me, t); $('emos').hidden = true; myEm = { i: Date.now() + emN++, k, t: now() }; if (mode === 'bot') setTimeout(() => mode === 'bot' && bubble(1, EMO[Math.random() * EMO.length | 0]), 1100); }; $('emos').append(b); });
$('emo').onclick = () => $('emos').hidden = !$('emos').hidden;

// ---- final
function finish() {
  over = true; pick(null); $('hint').hidden = $('hand2').hidden = true; const w = S.over.w === me, d = S.over.w < 0; setTimeout(() => {
    if (!S || !S.over || mode === 'demo') return; $('et').textContent = d ? '¡Empate!' : w ? '¡Victoria!' : 'Derrota'; $('end').className = 'screen ' + (d ? 'draw' : w ? 'win' : 'lose'); $('es').textContent = crowns(S, me) + ' - ' + crowns(S, 1 - me); $('ep').textContent = d ? 'Nadie se come la última croqueta.' : w ? 'Las croquetas son tuyas.' : 'Hoy cenas brócoli.'; $('eimg').src = art[d ? 'queso' : w ? 'croq' : 'zapa'] || ''; $('again').textContent = 'Revancha'; $('again').disabled = false; show('end');
    (d ? [440, 440] : w ? [523, 659, 784, 1046, 1318] : [392, 330, 262, 196]).forEach((f, i) => tone(f, .35, { at: i * .14, v: .2 }));
  }, 1700);
}
$('again').onclick = () => { if (role) { again = true; $('again').disabled = true; $('again').textContent = 'Esperando a ' + rival.name + '…'; room.set({ ag: mid }); peersCh(); } else versus(); };
function versus() { audio(); begin('bot', 0, create(Math.random() * 1e9, [myName(), 'Chef Robot'], [deck])); }
function home() { if (room) room.leave(); room = null; role = rival = null; id.t = Date.now(); store('sessionStorage', 'croq2-id', id); setPause(''); demo(); }

$('name').value = store('localStorage', 'croq-name') || ''; if (invited) { $('play').textContent = 'Aceptar el reto'; $('sub').textContent = '¡Te han retado! Pon tu nombre y entra a la batalla.'; }
$('home').querySelector('form').onsubmit = e => { e.preventDefault(); $('name').blur(); audio(); chooseDeck(online, invited ? '¡A la batalla!' : 'Jugar con este mazo'); };
$('tutb').onclick = tutorial; $('botb').onclick = () => { audio(); chooseDeck(versus, '¡A la batalla!'); }; $('cardsb').onclick = () => chooseDeck(() => show('home'), 'Guardar'); $('edeck').onclick = () => { const bot_ = !role; chooseDeck(() => { if (bot_) versus(); else { room.set({ dk: deck }); show('end'); } }, bot_ ? '¡A la batalla!' : 'Guardar', 'end'); }; $('wback').onclick = home; $('eback').onclick = home; $('exit').onclick = home; $('skip').onclick = () => { if (tut) tut.next(); };
$('inv').onclick = async () => { const url = location.href; if (navigator.share && navigator.maxTouchPoints > 1) { try { await navigator.share({ title: document.title, text: '¡Te reto a La guerra de las croquetas!', url }); } catch (e) {} return; } try { await navigator.clipboard.writeText(url); $('inv').textContent = '¡Enlace copiado!'; } catch (e) { $('inv').textContent = 'Copia el enlace de abajo'; } setTimeout(() => $('inv').textContent = 'Invitar', 2200); };
const sb = () => { $('snd').classList.toggle('mute', !sound); $('snd').setAttribute('aria-pressed', sound); }; $('snd').onclick = () => { sound = !sound; store('localStorage', 'croq-sound', sound); audio(); sb(); }; sb();
// ---- montar el mazo: tocas una carta de abajo y luego la del mazo que sale
let deck = cleanDeck(store('localStorage', 'croq-deck')), dsel = null, dgo = null, dback = 'home';
const mini = k => { const b = el('button', 'card'); b.append(el('span', 'cost'), Object.assign(el('img'), { alt: '', draggable: false }), el('span', 'cn')); face(b, k); return b; };
const TP = { troop: 'Personaje', build: 'Edificio', spell: 'Hechizo' };
function drawDeck() {
  const inD = k => deck.includes(k), order = l => l.sort((a, b) => CARDS[a].c - CARDS[b].c || KC.indexOf(a) - KC.indexOf(b));
  const fill = (box, l) => box.replaceChildren(...l.map(k => { const b = mini(k); b.classList.remove('in'); b.classList.toggle('sel', dsel === k); b.classList.toggle('swap', !!dsel && !inD(dsel) && inD(k)); b.onclick = () => tapCard(k); return b; }));
  fill($('mydeck'), [...deck]); fill($('pool'), order(KC.filter(k => !inD(k))));
  const avg = deck.reduce((n, k) => n + CARDS[k].c, 0) / 8; $('avg').textContent = 'Coste medio ' + avg.toFixed(1).replace('.', ',') + (avg < 3.2 ? ', mazo rápido' : avg > 4 ? ', mazo pesado' : '');
  const C = dsel && CARDS[dsel]; $('dn').textContent = C ? C.n + ' · ' + TP[kind(dsel)] : 'Elige tus 8 cartas'; $('dt').textContent = C ? C.t + ' ' + C.g : 'Toca una carta para ver qué hace. Para cambiarla, toca una de abajo y luego la de tu mazo que quieras quitar.'; $('dq').hidden = !C || inD(dsel);
  document.querySelectorAll('#pre button').forEach(b => b.setAttribute('aria-pressed', [...DECKS[b.dataset.p]].sort().join() === [...deck].sort().join()));
}
function setDeck(d) { deck = cleanDeck(d); store('localStorage', 'croq-deck', deck); }
function tapCard(k) {
  audio(); if (dsel && !deck.includes(dsel) && deck.includes(k)) { setDeck(deck.map(c => c === k ? dsel : c)); sfx('dep'); dsel = null; } else { dsel = dsel === k ? null : k; sfx('pick'); } drawDeck();
}
for (const n in DECKS) { const b = el('button', '', n); b.dataset.p = n; b.onclick = () => { audio(); setDeck(DECKS[n]); dsel = null; sfx('pick'); drawDeck(); }; $('pre').append(b); }
function chooseDeck(go, label, back = 'home') { dgo = go; dback = back; dsel = null; $('dgo').textContent = label; drawDeck(); show('cards'); }
$('dgo').onclick = () => { audio(); dgo(); }; $('cback').onclick = () => show(dback);
document.addEventListener('visibilitychange', () => { lastT = now(); });

function loop() {
  requestAnimationFrame(loop); const t = now(), dt = Math.min(.25, t - lastT); lastT = t; music();
  if (S) {
    if (mode === 'guest') { netTick(t); if (S.over && !over) finish(); }
    else {
      netTick(t); if (!paused && !frozen && !S.wait) { acc += dt; while (acc >= DT) { acc -= DT; if (mode === 'demo') { bot(S, 0, B[0]); bot(S, 1, B[1]); } else if (mode === 'bot') bot(S, 1, B[1]); else if (mode === 'tut' && (!tut || tut.bot)) bot(S, 1, B[1], 0); step(S); view.feed(S, t - acc); } } else view.feed(S, t);
      if (S.over && !over) { if (mode === 'demo') demo(); else finish(); } if (mode === 'tut') tutTick();
    }
    hud();
  }
  fit(); view.frame(t, dt);
}
demo(); $('load').remove(); loop();
export const game = { get S() { return S; }, get mode() { return mode; }, get role() { return role; }, get room() { return room; }, get paused() { return paused; }, get over() { return over; }, get tut() { return tut; }, play, pick, online, versus, tutorial, home, view, show, chooseDeck, get deck() { return deck; },  bot: () => { const c = unpack(pack(S)), b = {}; const h = c.sd[me].oil; bot(c, me, b); return c.sd[me].oil < h; } };
