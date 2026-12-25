// Personajes: cada uno se monta con formas simples fundidas en una sola malla, con contorno de dibujo animado.
import * as T from './three.module.min.js';

function rbox(r = .16) {
  const s = new T.Shape(), a = .5 - r, k = .5; s.moveTo(-a, -k); s.lineTo(a, -k); s.absarc(a, -a, r, -Math.PI / 2, 0); s.lineTo(k, a); s.absarc(a, a, r, 0, Math.PI / 2); s.lineTo(-a, k); s.absarc(-a, a, r, Math.PI / 2, Math.PI); s.lineTo(-k, -a); s.absarc(-a, -a, r, Math.PI, Math.PI * 1.5);
  const b = r * .7, g = new T.ExtrudeGeometry(s, { depth: 1 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * .7, bevelOffset: -b * .7, bevelSegments: 2, curveSegments: 3 });
  g.translate(0, 0, -(1 - 2 * b) / 2); return smooth(g);
}
function smooth(g) { // normales suaves por posición, para que el contorno no se abra
  const p = g.attributes.position, n = g.attributes.normal, m = {};
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); (m[k] = m[k] || new T.Vector3()).add(new T.Vector3(n.getX(i), n.getY(i), n.getZ(i))); }
  const o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = m[[p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join()].clone().normalize(); o.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('sn', new T.BufferAttribute(o, 3)); return g;
}
const G = {
  sph: smooth(new T.SphereGeometry(.5, 16, 11)), dot: smooth(new T.SphereGeometry(.5, 7, 5)), cap: smooth(new T.CapsuleGeometry(.5, 1, 4, 14)), cyl: smooth(new T.CylinderGeometry(.5, .5, 1, 14)),
  con: smooth(new T.CylinderGeometry(.02, .5, 1, 12)), tap: smooth(new T.CylinderGeometry(.36, .5, 1, 14)), oct: smooth(new T.CylinderGeometry(.37, .5, 1, 8)), tco: smooth(new T.CylinderGeometry(.5, .33, 1, 8)),
  box: rbox(), tor: smooth(new T.TorusGeometry(.5, .09, 6, 16)), arc: smooth(new T.TorusGeometry(.5, .13, 6, 10, Math.PI)),
};
function merge(prims) {
  const P = [], N = [], C = [], S = [], c = new T.Color();
  for (const [g, col, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]] of prims) {
    const sc = Array.isArray(s) ? s : [s, s, s]; let q = G[g === 'sph' && Math.max(...sc) < .3 ? 'dot' : g].clone(); if (q.index) q = q.toNonIndexed();
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...sc)), nm = new T.Matrix3().getNormalMatrix(m);
    q.applyMatrix4(m); const a = q.attributes, v = new T.Vector3(); c.set(col);
    for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); C.push(c.r, c.g, c.b); v.fromBufferAttribute(a.sn, i).applyMatrix3(nm).normalize(); S.push(v.x, v.y, v.z); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('sn', new T.Float32BufferAttribute(S, 3)); g.computeBoundingSphere(); return g;
}
export const INK = '#2a1420';
const line = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
line.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 sn;').replace('#include <begin_vertex>', 'vec3 transformed = position + sn * 0.045;'); };
const mat = () => new T.MeshLambertMaterial({ vertexColors: true });

export const TEAM = [{ m: '#2f8cff', d: '#1557b8', l: '#a9d3ff' }, { m: '#ff4438', d: '#b01f1c', l: '#ffc1b3' }]; // 0 yo, 1 rival
const eye = (x, y, z, r, look = .1) => [['sph', '#ffffff', [x, y, z], [r, r * 1.15, r * .6]], ['sph', INK, [x - Math.sign(x) * r * look, y - r * .03, z + r * .24], [r * .52, r * .62, r * .3]], ['sph', '#ffffff', [x - Math.sign(x) * r * look + r * .1, y + r * .16, z + r * .38], r * .17]];
const eyes = (y, z, dx, r) => [...eye(-dx, y, z, r), ...eye(dx, y, z, r)];
const brows = (y, z, dx, w, a = .45) => [['box', INK, [-dx, y, z], [w, w * .28, w * .3], [0, 0, -a]], ['box', INK, [dx, y, z], [w, w * .28, w * .3], [0, 0, a]]];
const shoe = (c, h, s = 1) => [['cyl', INK, [0, -h / 2, 0], [.13 * s, h, .13 * s]], ['sph', c, [0, -h, .07 * s], [.3 * s, .2 * s, .44 * s]]];
const crumbs = (n, h, r, cols) => { const o = []; for (let i = 0; i < n; i++) { const a = i * 2.4, y = ((i * .618) % 1 - .5) * h; o.push(['sph', cols[i % cols.length], [Math.cos(a) * r, y, Math.sin(a) * r], .1 + (i % 3) * .035]); } return o; };

const DEF = {
  croq: c => ({ h: 1.25, lx: .19, ly: .34, ax: .47, ay: .72, body: [['cap', '#d98a2b', [0, .82, 0], [.86, .56, .8]], ...crumbs(22, .78, .4, ['#f3b653', '#b4661a', '#efa53d']).map(p => [p[0], p[1], [p[2][0], p[2][1] + .82, p[2][2] * .94], p[3]]), ...eyes(.98, .37, .17, .27), ...brows(1.17, .43, .18, .22), ['sph', '#5b1520', [0, .72, .37], [.24, .15, .12]], ['tor', c.m, [0, 1.2, 0], [.68, .64, 1.6], [Math.PI / 2, 0, 0]], ['box', c.m, [.3, 1.18, -.35], [.34, .14, .08], [0, .5, .5]], ['box', c.d, [.18, 1.1, -.42], [.3, .13, .08], [0, .4, -.6]]], leg: shoe(c.d, .28), arm: [['sph', '#d98a2b', [0, -.06, .1], .24], ['cyl', '#f7e3b0', [0, .12, .36], [.05, .95, .05], [1.25, 0, 0]], ['con', '#c8d3da', [0, .28, .84], [.14, .3, .14], [1.25, 0, 0]]] }),
  jamon: c => ({ h: 3, lx: .42, ly: .5, ax: 1.02, ay: 1.15, body: [['sph', '#9c3322', [0, 1.35, 0], [1.9, 1.95, 1.6]], ['sph', '#fbe6cf', [0, 1.32, .22], [1.6, 1.66, 1.42]], ['sph', '#e4685a', [0, 1.3, .32], [1.38, 1.44, 1.3]], ['sph', '#f0897a', [-.3, .95, .75], [.5, .3, .3]], ['tap', '#9c3322', [.12, 2.35, -.1], [.95, .95, .95], [-.12, 0, -.15]], ['tap', '#ead2a8', [.25, 2.9, -.16], [.42, .5, .42], [-.12, 0, -.2]], ['sph', INK, [.32, 3.18, -.2], [.42, .3, .42]], ['tor', c.m, [.17, 2.55, -.12], [.82, .82, 2.2], [Math.PI / 2 - .12, .15, 0]], ...eyes(1.62, .88, .34, .5), ...brows(1.98, .98, .36, .44, .5), ['box', '#4b0f16', [0, 1.02, .97], [.62, .2, .12]], ['box', '#fff', [-.16, 1.07, 1.02], [.14, .1, .08]], ['box', '#fff', [.16, 1.07, 1.02], [.14, .1, .08]], ['tor', c.m, [0, .72, 0], [1.72, 1.5, 2.4], [Math.PI / 2, 0, 0]], ['cyl', '#ffd34a', [0, .72, .82], [.42, .1, .42], [Math.PI / 2, 0, 0]]], leg: shoe(c.d, .42, 1.9), arm: [['cap', '#9c3322', [0, -.16, .02], [.34, .3, .34]], ['sph', '#fbe6cf', [0, -.5, .1], .56]] }),
  oliva: c => ({ h: 1.25, lx: .19, ly: .3, ax: .47, ay: .66, body: [['sph', '#7fa02c', [0, .78, 0], [1, 1.04, .98]], ['sph', '#b9d35a', [-.22, 1.04, .22], [.22, .16, .2]], ['cyl', '#54701a', [0, 1.27, 0], [.34, .08, .34]], ['sph', '#e8342a', [0, 1.32, 0], [.28, .22, .28]], ...eyes(.92, .4, .18, .28), ...brows(1.12, .45, .19, .22, .3), ['tor', c.m, [0, .62, 0], [.99, .97, 2], [Math.PI / 2, 0, 0]], ['con', c.m, [0, .5, .46], [.42, .34, .12], [Math.PI, 0, 0]], ['cyl', '#8a5428', [0, .72, .74], [.17, .72, .17], [Math.PI / 2, 0, 0]], ['cyl', '#ffd34a', [0, .72, 1.08], [.24, .08, .24], [Math.PI / 2, 0, 0]]], leg: shoe(c.d, .24), arm: [['sph', '#7fa02c', [0, 0, .2], .22]] }),
  chile: c => ({ h: 1.5, lx: .15, ly: .32, ax: .38, ay: .72, body: [['sph', '#e8271c', [0, .98, 0], [.82, .9, .78]], ['sph', '#e8271c', [0, .68, .03], [.62, .7, .6]], ['con', '#c4170f', [0, .36, .16], [.44, .5, .44], [Math.PI - .5, 0, 0]], ['sph', '#ff8a70', [-.22, 1.18, .2], [.16, .22, .14]], ['tap', '#3f8f2e', [0, 1.4, 0], [.52, .16, .52]], ['cyl', '#3f8f2e', [.06, 1.6, 0], [.12, .4, .12], [0, 0, -.35]], ['sph', '#ffd34a', [.14, 1.82, 0], .22], ['sph', '#ff7a1a', [.18, 1.93, 0], .14], ...eyes(1.08, .34, .18, .32), ...brows(1.31, .4, .2, .24, .6), ['sph', '#4b0f16', [0, .8, .33], [.34, .22, .14]], ['box', '#fff', [0, .87, .39], [.24, .07, .06]], ['tor', c.m, [0, .66, .03], [.68, .66, 2], [Math.PI / 2, 0, 0]]], leg: shoe(c.d, .28), arm: [['sph', '#e8271c', [0, 0, .1], .22]] }),
  cafe: c => ({ h: 2, lx: .26, ly: .34, ax: .6, ay: .85, body: [['oct', '#b9c6d2', [0, .74, 0], [1.24, .84, 1.24], [0, Math.PI / 8, 0]], ['oct', c.m, [0, 1.17, 0], [1.04, .16, 1.04], [0, Math.PI / 8, 0]], ['tco', '#dbe4ec', [0, 1.52, 0], [1.16, .62, 1.16], [0, Math.PI / 8, 0]], ['con', '#b9c6d2', [0, 1.95, 0], [1.14, .3, 1.14]], ['sph', INK, [0, 2.12, 0], .24], ['con', '#dbe4ec', [0, 1.66, .56], [.34, .4, .34], [.9, 0, 0]], ['arc', INK, [0, 1.42, -.52], [.7, .7, 1.1], [0, Math.PI / 2, Math.PI / 2 * 0 - Math.PI / 2]], ...eyes(.86, .5, .22, .34), ...brows(1.08, .58, .23, .26, -.25), ['sph', '#4b0f16', [0, .56, .57], [.24, .14, .1]]], leg: shoe(c.d, .28, 1.2), arm: [['sph', '#8fa0ae', [0, 0, .08], .27]] }),
  tosta: c => ({ h: 1.9, body: [['box', c.m, [0, .82, 0], [1.75, 1.2, 1.15]], ['box', '#e8eef3', [0, .34, 0], [1.84, .26, 1.24]], ['box', c.l, [0, 1.42, 0], [1.5, .1, .9]], ['box', INK, [0, 1.46, .2], [1.2, .08, .2]], ['box', INK, [0, 1.46, -.2], [1.2, .08, .2]], ['box', '#f0b45c', [0, 1.62, .2], [1, .62, .16]], ['box', '#fbdc9d', [0, 1.62, .27], [.8, .44, .06]], ['box', '#f0b45c', [0, 1.7, -.2], [1, .62, .16]], ['box', INK, [1, .95, 0], [.2, .16, .36]], ...eyes(1, .58, .3, .42), ...brows(1.3, .64, .32, .34, .4), ['box', '#4b0f16', [0, .64, .6], [.5, .13, .08]], ...[-1, 1].flatMap(a => [-1, 1].map(b => ['cyl', INK, [a * .62, .1, b * .38], [.24, .2, .24]]))] }),
  torre: c => ({ h: 3.5, body: [['cyl', '#6b3a1c', [0, .18, 0], [2, .36, 2]], ['tap', '#a9632e', [0, .86, 0], [1.72, 1.1, 1.72]], ['cyl', c.m, [0, 1.46, 0], [1.42, .26, 1.42]], ['tap', '#bd7538', [0, 2.05, 0], [1.5, .95, 1.5], [Math.PI, 0, 0]], ['cyl', '#6b3a1c', [0, 2.6, 0], [1.56, .16, 1.56]], ['sph', '#a9632e', [0, 2.86, 0], [1.5, .84, 1.5]], ['sph', c.m, [0, 3.38, 0], .46], ...eyes(2.12, .62, .27, .42), ...brows(2.42, .72, .28, .36, .35), ['box', '#4b0f16', [0, 1.74, .6], [.4, .12, .1]]] }),
  nevera: c => ({ h: 4.4, body: [['box', '#c9d6df', [0, .16, 0], [2.7, .34, 2.3]], ['box', c.m, [0, 1.42, 0], [2.6, 2.5, 2.1]], ['box', c.m, [0, 3.2, 0], [2.6, 1.2, 2.1]], ['box', c.d, [0, 2.63, 0], [2.4, .12, 1.95]], ['box', '#eef4f8', [-1.02, 1.75, 1.1], [.16, .95, .2]], ['box', '#eef4f8', [-1.02, 3.05, 1.1], [.16, .5, .2]], ...eyes(3.16, 1.04, .42, .62), ...brows(3.62, 1.12, .44, .5, .3), ['sph', '#4b0f16', [.05, 2.2, 1.02], [.8, .34, .16]], ['box', '#fff', [.05, 2.32, 1.08], [.56, .1, .08]], ['box', '#ffe066', [.75, 1.2, 1.06], [.46, .46, .05], [0, 0, .12]], ['sph', '#ff7ab0', [.75, 1.4, 1.1], .13], ['cyl', '#ffd34a', [0, 3.98, 0], [1.3, .34, 1.3]], ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283 + .31; return ['con', '#ffd34a', [Math.sin(a) * .55, 4.3, Math.cos(a) * .55], [.36, .5, .36]]; }), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283 + .31; return ['sph', '#ff5b8f', [Math.sin(a) * .55, 4.56, Math.cos(a) * .55], .17]; })] }),
  zapa: () => ({ h: 1.4, body: [['box', '#f1d9b0', [0, .12, 0], [1.5, .26, 3.4]], ['box', '#8b2f6b', [0, .3, 0], [1.42, .14, 3.3]], ['sph', '#c0428f', [0, .5, .75], [1.62, 1.3, 1.9]], ['sph', '#e78fc4', [-.3, .98, .75], [.4, .16, .5]], ['sph', '#fff3fb', [0, 1.16, .75], .56], ['sph', '#ffd9ef', [.16, 1.28, .85], .36], ['sph', '#ffd9ef', [-.16, 1.25, .65], .36]] }),
  queso: () => ({ h: 1.2, body: [['cyl', '#ffc83a', [0, .5, 0], [2, .7, 2]], ['cyl', '#ffe58a', [0, .87, 0], [1.9, .08, 1.9]], ['sph', '#ffc83a', [.7, .2, .7], [.6, .5, .6]], ['sph', '#ffc83a', [-.8, .16, .6], [.7, .4, .7]], ['sph', '#ffc83a', [0, .12, 1], [.8, .34, .6]], ...[[.3, .2], [-.4, .3], [-.1, -.4], [.5, -.3]].map(([x, z]) => ['cyl', '#e79b1a', [x, .9, z], [.34, .06, .34]]), ...eyes(.6, .97, .26, .4), ['sph', '#4b0f16', [0, .32, 1.1], [.3, .16, .3]]] }),
};
const PROJ = { hueso: [['sph', '#c08a4a', [0, 0, 0], [.2, .2, .34]]], gota: [['sph', '#5a2d14', [0, 0, 0], .44], ['sph', '#a8683a', [.08, .1, .05], .16]], pan: [['box', '#e39a41', [0, 0, 0], [.6, .62, .16]], ['box', '#fbdc9d', [0, 0, .06], [.46, .48, .1]]], grano: [['sph', INK, [0, 0, 0], .3]], hielo: [['box', '#c9f1ff', [0, 0, 0], .42]] };

const cache = {};
const geo = (k, f) => cache[k] || (cache[k] = f());
function part(key, prims, m) { const g = geo(key, () => merge(prims)), o = new T.Group(), a = new T.Mesh(g, m); a.castShadow = true; o.add(a, new T.Mesh(g, line)); return o; }
export function make(k, team) {
  const d = geo('def' + k + team, () => DEF[k](TEAM[team])), g = new T.Group(), m = mat(), in_ = new T.Group(); g.add(in_);
  const u = { g, in: in_, m, h: d.h, legs: [], arms: [] }; in_.add(part(k + team + 'b', d.body, m));
  if (d.leg) for (const s of [-1, 1]) { const l = part(k + team + 'l', d.leg, m); l.position.set(s * d.lx, d.ly, 0); in_.add(l); u.legs.push(l); }
  if (d.arm) for (const s of [-1, 1]) { const l = part(k + team + 'a', d.arm, m); l.position.set(s * d.ax, d.ay, 0); if (k === 'croq' && s < 0) l.scale.setScalar(.95); in_.add(l); u.arms.push(l); }
  return u;
}
const pm = mat();
export const makeProj = k => part('p' + k, PROJ[k] || PROJ.grano, pm);
export const prop = (key, prims) => { const o = part(key, prims, pm); o.children[0].receiveShadow = true; return o; };
