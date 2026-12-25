// Dibuja el estado de la partida en 3D.
import * as T from './three.module.min.js';
import { make, makeProj, prop, TEAM } from './models.js?v=3';
import { U, BR, CARDS } from './sim.js?v=3';

const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

export function createView(canvas, labels) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(); scene.background = new T.Color('#f0a64e');
  const cam = new T.PerspectiveCamera(30, 1, 1, 200);
  const hemi = new T.HemisphereLight('#fff6e6', '#d98f5a', 1.9), sun = new T.DirectionalLight('#fff0d0', 2.3);
  sun.position.set(-11, 24, 9); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 22, bottom: -22, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(hemi, sun);

  // ---- escenario: mesa de cocina con mantel, río de tomate y puentes de pan
  const flat = (w, h, m, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
  const wood = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#e59a4b'; c.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#dd8f41' : '#eba557'; c.fillRect(0, i * 128, w, 124); c.strokeStyle = '#c9762f55'; c.lineWidth = 3; for (let j = 0; j < 5; j++) { c.beginPath(); const y = i * 128 + 14 + j * 24; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 14 * Math.sin(i + j), w * .6, y - 14, w, y); c.stroke(); } } });
  wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(5, 5); flat(110, 110, new T.MeshLambertMaterial({ map: wood }), 0, -.62, 0);
  const cloth = (a, b, d) => { const t = canvasTex(256, 256, c => { c.fillStyle = a; c.fillRect(0, 0, 256, 256); c.fillStyle = b; c.fillRect(0, 0, 128, 256); c.fillStyle = b; c.fillRect(0, 0, 256, 128); c.fillStyle = d; c.fillRect(0, 0, 128, 128); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6.5, 5); return new T.MeshLambertMaterial({ map: t }); };
  const slab = (z, m, edge) => { const g = new T.Mesh(new T.BoxGeometry(19.6, .6, 14.6), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? m : new T.MeshLambertMaterial({ color: edge }))); g.position.set(0, -.3, z); g.receiveShadow = true; scene.add(g); };
  slab(8.3, cloth('#fff7e8', '#b4dcf7', '#7dbdee'), '#5d9bd0'); slab(-8.3, cloth('#fff7e8', '#ffc9b8', '#f79c86'), '#d1705c');
  const sauceT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#e5341f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { c.fillStyle = ['#f75a35', '#c9220f', '#ff7a4a'][i % 3]; c.beginPath(); c.ellipse(i * 97 % w, i * 53 % h, 12 + i % 5 * 9, 4 + i % 3 * 2, .1, 0, 7); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = '#4f9a35'; c.beginPath(); c.ellipse(i * 173 % w, i * 41 % h, 9, 4, i, 0, 7); c.fill(); } });
  sauceT.wrapS = T.RepeatWrapping; sauceT.repeat.x = 1.6; flat(19.6, 2.3, new T.MeshLambertMaterial({ map: sauceT }), 0, -.22, 0);
  for (const s of [-1, 1]) { const b = prop('bridge', [['box', '#c97a2c', [0, 0, 0], [3.1, .5, 3.7]], ['box', '#f7d391', [0, .12, 0], [2.7, .42, 3.4]], ...[-1, 0, 1].map(i => ['box', '#e8b466', [0, .29, i * 1], [2.3, .1, .16]])]); b.position.set(s * BR, -.24, 0); scene.add(b); }
  // decoración alrededor
  const put = (o, x, z, s = 1, r = 0, y = -.6) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; scene.add(o); };
  const tomato = () => prop('tom', [['sph', '#e8341f', [0, 1, 0], [2.4, 2, 2.4]], ['sph', '#ff8b6a', [-.5, 1.5, .5], [.6, .4, .5]], ...[0, 1, 2, 3, 4].map(i => ['con', '#4f9a35', [Math.sin(i * 1.257) * .4, 1.98, Math.cos(i * 1.257) * .4], [.3, .9, .12], [Math.PI / 2, 0, -i * 1.257 + Math.PI]]), ['cyl', '#3c7a28', [0, 2.15, 0], [.16, .5, .16]]]);
  const garlic = () => prop('gar', [...[0, 1, 2, 3, 4, 5].map(i => ['sph', i % 2 ? '#fff4ea' : '#eadbe8', [Math.sin(i * 1.047) * .5, .8, Math.cos(i * 1.047) * .5], [1.1, 1.6, 1.1]]), ['con', '#f3e6da', [0, 1.9, 0], [.6, 1.4, .6]]]);
  const lemon = () => prop('lem', [['sph', '#ffd93b', [0, .9, 0], [2.6, 1.8, 1.8]], ['sph', '#ffd93b', [1.25, .9, 0], [.6, .5, .5]], ['sph', '#fff09a', [-.3, 1.5, .4], [.7, .3, .4]]]);
  const shaker = (k, c) => prop('sh' + k, [['tap', '#f4f8fb', [0, 1.5, 0], [2, 3, 2]], ['cyl', c, [0, 1.3, 0], [1.9, .8, 1.9]], ['sph', '#b9c6d2', [0, 3, 0], [1.6, 1.2, 1.6]], ...[0, 1, 2].map(i => ['sph', '#2a1420', [Math.sin(i * 2.1) * .3, 3.57, Math.cos(i * 2.1) * .3], .15])]);
  const mug = () => prop('mug', [['cyl', '#ffffff', [0, 1.3, 0], [2.4, 2.6, 2.4]], ['cyl', '#5a2d14', [0, 2.58, 0], [2.1, .1, 2.1]], ['cyl', '#ffb52e', [0, 1.1, 0], [2.46, .5, 2.46]], ['arc', '#ffffff', [1.2, 1.3, 0], [1.5, 1.5, 1.8], [0, 0, -Math.PI / 2]]]);
  const fork = () => prop('fork', [['box', '#d5dee6', [0, .15, 3], [.5, .2, 7]], ['box', '#d5dee6', [0, .15, -1.1], [1.7, .2, 1.5]], ...[-1, 0, 1].map(i => ['box', '#d5dee6', [i * .6, .15, -2.6], [.3, .2, 2.4]])]);
  put(tomato(), -13, 7); put(tomato(), -14.6, 4.4, .75, 1); put(garlic(), 13, -7, 1.1); put(lemon(), 13.2, 3, 1, .8); put(lemon(), -13, -9.5, .9, 2.4); put(shaker(1, '#2f8cff'), -13.4, -3.5, 1.15); put(shaker(2, '#ffb52e'), 14, -12, 1.2); put(mug(), 14.2, 9, 1.25, -.6); put(fork(), -13, 14, 1.1, .15); put(tomato(), 12.5, -2.4, .7, 2); put(garlic(), 5, -19.5, 1); put(tomato(), -4, -20.5, 1.1); put(lemon(), -9.5, -19, .9, .5); put(shaker(1), 11, -20, 1.2); put(mug(), -15.5, -16, 1.2, 1);

  // ---- grupos reutilizables
  const units = new Map(), projs = new Map(), zones = new Map(), falling = new Map(), blobG = new T.CircleGeometry(1, 28), ringG = new T.RingGeometry(.82, 1, 32);
  const zoneM = new T.MeshLambertMaterial({ color: '#ffc83a', transparent: true, opacity: .92 }), ringM = TEAM.map(c => new T.MeshBasicMaterial({ color: c.m, transparent: true, opacity: .75 }));
  const barBg = new T.MeshBasicMaterial({ color: '#2a1420', depthTest: false }), barM = TEAM.map(c => new T.MeshBasicMaterial({ color: c.m, depthTest: false })), barG = new T.PlaneGeometry(1, 1), barG2 = new T.PlaneGeometry(1, 1).translate(.5, 0, 0);
  // partículas
  const NP = 260, inst = new T.InstancedMesh(new T.SphereGeometry(.5, 8, 6), new T.MeshBasicMaterial(), NP), parts = Array.from({ length: NP }, () => ({ l: 0 })), M4 = new T.Matrix4(), col = new T.Color(); let pi = 0; inst.frustumCulled = false; scene.add(inst);
  for (let i = 0; i < NP; i++) { inst.setMatrixAt(i, M4.makeScale(0, 0, 0)); inst.setColorAt(i, col.set('#fff')); }
  function burst(x, y, z, n, cols, sp = 5, size = .4, life = .7) { if (still) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const p = parts[pi], a = Math.random() * 6.28, v = sp * (.4 + Math.random() * .6); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: sp * (.4 + Math.random()), l: life * (.6 + Math.random() * .4), L: life, s: size * (.5 + Math.random() * .7) }); inst.setColorAt(pi, col.set(cols[i % cols.length])); pi = (pi + 1) % NP; } inst.instanceColor.needsUpdate = true; }
  const waves = []; function wave(x, z, r, c) { const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: c, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, .12, z); m.r = r; m.t = 0; scene.add(m); waves.push(m); }

  let me = 0, W = 1, H = 1, shake = 0, buf = [], off = null, delay = .06, seen = -1, time = 0, sens = null, fx = () => {};
  const wx = x => me ? -x : x, wz = y => me ? y : -y;

  // ---- cámara: encaja el campo en el hueco libre
  const base = new T.Vector3(); let camFit = '', q = 1, slow = 0, fast = 0, avg = 1 / 60, warm = 0;
  // si el dispositivo no llega a fluido, baja la resolución y, en último caso, quita sombras
  function quality(dt) { if ((warm += dt) < 1.5) return; avg += (dt - avg) * .05; slow = avg > 1 / 42 ? slow + dt : 0; if (slow < 1) return; slow = 0; avg = 1 / 60; warm = .8; if (q > .55) { q *= .8; camFit = ''; } else if (sun.castShadow) { sun.castShadow = false; } }
  function resize(top, bottom, right = 0) {
    const w = innerWidth, h = innerHeight, key = [w, h, top, bottom, right].join(); if (key === camFit) return; camFit = key; W = w; H = h;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, W * H > 1.2e6 ? 1.5 : 2) * q); R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset();
    const el = w / h > 1 ? 1.02 : .98, dir = new T.Vector3(0, Math.sin(el), Math.cos(el)), v = new T.Vector3(), corners = [[-9.9, 0, 15.6], [9.9, 0, 15.6], [-9.9, 0, -15.6], [9.9, 0, -15.6], [-1.6, 6, -12.6], [1.6, 6, -12.6]];
    const freeH = (h - top - bottom) / h * 2; let mid = 0;
    for (let d = 26; d < 160; d += .5) {
      cam.position.copy(dir).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let a = 9, b = -9, c = 0;
      for (const p of corners) { v.set(...p).project(cam); a = Math.min(a, v.y); b = Math.max(b, v.y); c = Math.max(c, Math.abs(v.x)); } mid = (a + b) / 2; if (b - a <= freeH && c <= .985 * (w - right) / w) break;
    }
    const want = (bottom - top) / h; cam.setViewOffset(w, h, right / 2, (want - mid) * h / 2, w, h); base.copy(cam.position);
  }
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  function toField(px, py) { ray.setFromCamera(new T.Vector2(px / W * 2 - 1, 1 - py / H * 2), cam); return ray.ray.intersectPlane(plane, hit) ? { x: me ? -hit.x : hit.x, y: me ? hit.z : -hit.z } : null; }
  const pv = new T.Vector3(); function toScreen(x, h, z) { pv.set(x, h, z).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; }

  // ---- marcador de colocación
  const zoneBad = new T.Mesh(new T.PlaneGeometry(19.6, 1), new T.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: .26, depthWrite: false })); zoneBad.rotation.x = -Math.PI / 2; zoneBad.position.y = .06; zoneBad.visible = false; scene.add(zoneBad);
  const spot = new T.Group(), spotR = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .95 })), spotD = new T.Mesh(blobG, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .3, depthWrite: false })); spotR.rotation.x = spotD.rotation.x = -Math.PI / 2; spotR.position.y = .14; spotD.position.y = .1; spot.add(spotR, spotD); spot.visible = false; scene.add(spot); let gm = null, gk = '';
  function aim(k, p, ok, open = []) {
    zoneBad.visible = !!k && !CARDS[k].spell; if (zoneBad.visible) { zoneBad.scale.y = 17; zoneBad.position.z = -7.1; }
    spot.visible = !!(k && p); if (gk !== k) { if (gm) scene.remove(gm.g); gm = null; gk = k; if (k) { gm = make(k, 0); gm.m.transparent = true; gm.m.opacity = .75; scene.add(gm.g); } }
    if (gm) gm.g.visible = !!p; if (!p || !k) return; const r = CARDS[k].r || (CARDS[k].num > 1 ? 1.2 : U[k].r + .35), c = ok ? '#ffffff' : '#ff2a1a'; spot.position.set(wx(p.x), 0, wz(p.y)); spotR.scale.setScalar(r); spotD.scale.setScalar(r); spotR.material.color.set(c); spotD.material.color.set(c);
    gm.g.position.set(wx(p.x), CARDS[k].spell ? 1 : .1, wz(p.y)); gm.g.rotation.y = Math.PI; gm.g.scale.setScalar(k === 'jamon' ? .8 : .9);
  }

  function feed(S, now) {
    const o = S.t - now; if (off === null || Math.abs(o - off) > 1.2) { off = o; buf = []; } else off += (o - off) * (o > off ? .3 : .03);
    if (buf.length && S.t <= buf[buf.length - 1].t) { if (S.t < buf[buf.length - 1].t - 1) buf = []; else return; }
    buf.push({ t: S.t, e: new Map(S.e.map(e => [e.id, { ...e }])), p: new Map(S.p.map(p => [p.id, { ...p }])), z: S.z.map(z => ({ ...z })), sp: S.sp.map(q => ({ ...q })), ev: S.ev }); if (buf.length > 40) buf.shift();
  }
  function reset(side) { me = side; buf = []; off = null; seen = -1; for (const m of [units, projs, zones, falling]) { for (const o of m.values()) scene.remove(o.g || o); m.clear(); } labels.textContent = ''; aim(null); }

  function events(ev, S) {
    for (const v of ev) {
      if (v[0] <= seen) continue; seen = v[0]; const [, , t, a, b, c, d] = v;
      if (t === 'atk') { const u = units.get(a); if (u) { u.atk = 1; const o = units.get(b); if (o && u.arms.length && !U[u.k].pr) burst(o.g.position.x, 1, o.g.position.z, 3, ['#fff', '#ffe066'], 3, .22, .35); } fx('atk', u && u.k); }
      else if (t === 'dep') { burst(wx(c), .3, wz(d), 14, ['#fff', '#ffe9c4'], 4, .5, .5); fx('dep', a); }
      else if (t === 'cast') fx('cast', a);
      else if (t === 'boom') { burst(wx(a), .8, wz(b), 40, ['#ffd34a', '#ff7a1a', '#ff3b1f', '#fff'], 9, .75, .7); wave(wx(a), wz(b), 2.4, '#ff7a1a'); shake = .5; pop('¡BUM!', wx(a), wz(b)); fx('boom'); }
      else if (t === 'zapa') { burst(wx(a), .4, wz(b), 34, ['#fff', '#f1d9b0', '#ffd9ef'], 9, .7, .6); wave(wx(a), wz(b), 2.8, '#ffffff'); shake = .8; pop('¡ZAPATILLAZO!', wx(a), wz(b)); fx('zapa'); }
      else if (t === 'queso') { burst(wx(a), .3, wz(b), 22, ['#ffc83a', '#ffe58a'], 5, .6, .6); fx('queso'); }
      else if (t === 'sal') { burst(wx(a), .6, wz(b), 40, ['#fff', '#dfe8ff'], 8, .3, .55); wave(wx(a), wz(b), 2.6, '#ffffff'); shake = .3; fx('sal'); }
      else if (t === 'oil') { burst(wx(a), 2, wz(b), 8, ['#ffd34a', '#ffb41f'], 3, .35, .5); if (c === me) { pop('+1', wx(a), wz(b)); fx('oil'); } }
      else if (t === 'heal') { wave(wx(a), wz(b), 3.2, '#5fe08a'); burst(wx(a), .8, wz(b), 8, ['#5fe08a', '#d6ffe2'], 3.4, .3, .6); fx('heal'); }
      else if (t === 'splash') { burst(wx(a), .4, wz(b), 12, ['#5a2d14', '#a8683a', '#fff'], 4.5, .4, .45); wave(wx(a), wz(b), 1.5, '#a8683a'); fx('splash'); }
      else if (t === 'die') { const big = a === 'torre' || a === 'nevera'; burst(wx(c), 1, wz(d), big ? 70 : 12, big ? ['#ffd34a', '#fff', '#a9632e', TEAM[b === me ? 0 : 1].m] : ['#fff', '#ffe9c4', TEAM[b === me ? 0 : 1].l], big ? 11 : 4, big ? .9 : .45, big ? 1.1 : .5); if (big) { shake = 1; pop(b === me ? '¡Has perdido una torre!' : '¡TORRE DERRIBADA!', wx(c), wz(d)); } fx(big ? 'tower' : 'die', b === me); }
    }
  }
  function pop(t, x, z) { const d = document.createElement('div'), [a, b] = toScreen(x, 2, z); d.className = 'pop'; d.textContent = t; d.style.left = Math.max(90, Math.min(W - 90, a)) + 'px'; d.style.top = b + 'px'; labels.append(d); setTimeout(() => d.remove(), 1100); }

  function unitObj(e) {
    const t = e.s === me ? 0 : 1, u = make(e.k, t), r = U[e.k].r; u.k = e.k; u.team = t; u.max = U[e.k].hp; u.hp = e.hp; u.flash = 0; u.atk = 0; u.ph = Math.random() * 6; u.ry = t ? 0 : Math.PI; u.born = time;
    const ring = new T.Mesh(ringG, ringM[t]); ring.rotation.x = -Math.PI / 2; ring.position.y = .07; ring.scale.setScalar(r + .28); u.g.add(ring);
    const bw = Math.max(1, r * 1.9), bar = new T.Group(), bg = new T.Mesh(barG, barBg), fg = new T.Mesh(barG2, barM[t]); bg.scale.set(bw + .16, .36, 1); fg.position.set(-bw / 2, 0, .01); fg.scale.set(bw, .2, 1); bg.renderOrder = 10; fg.renderOrder = 11; bar.add(bg, fg); bar.position.y = u.h * (U[e.k].b ? 1 : 1.25) + .55; bar.visible = false; u.g.add(bar); u.bar = bar; u.fg = fg; u.bw = bw;
    if (e.k === 'torre' || e.k === 'nevera') { u.lab = document.createElement('b'); u.lab.className = 'hp t' + t; labels.append(u.lab); }
    scene.add(u.g); units.set(e.id, u); return u;
  }
  function frame(now, dt) {
    time += dt; quality(dt); sauceT.offset.x = time * .025;
    if (buf.length) {
      const rt = now + off - delay; let i = buf.length - 1; while (i > 0 && buf[i].t > rt) i--; const A = buf[i], B = buf[i + 1] || A, f = B === A ? 0 : Math.max(0, Math.min(1, (rt - A.t) / (B.t - A.t))); events(A.ev);
      for (const [id, a] of A.e) {
        const u = units.get(id) || unitObj(a), b = B.e.get(id) || a, x = wx(a.x + (b.x - a.x) * f), z = wz(a.y + (b.y - a.y) * f), px = u.g.position.x, pz = u.g.position.z, still_ = Math.hypot(b.x - a.x, b.y - a.y) < .006;
        const mv = !still_ && U[a.k].sp > 0, o = A.e.get(a.tg); let want = u.ry; if (mv) want = Math.atan2(wx(b.x) - wx(a.x), wz(b.y) - wz(a.y)); else if (o) want = Math.atan2(wx(o.x) - x, wz(o.y) - z);
        let dr = want - u.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); u.ry += dr * Math.min(1, dt * (a.k === 'nevera' ? 3 : 9)); u.g.position.set(x, 0, z);
        if (a.hp < u.hp - 8) u.flash = 1; if (Math.abs(a.hp - u.hp) > .5 || u.first === undefined) { u.first = 1; u.hp = a.hp; const q = Math.max(0, Math.min(1, a.hp / u.max)); u.fg.scale.x = u.bw * q + .001; u.bar.visible = u.lab ? true : q < .995; if (u.lab) u.lab.textContent = Math.max(0, Math.round(a.hp)); }
        u.flash = Math.max(0, u.flash - dt * 6); u.atk = Math.max(0, u.atk - dt * 3.6); u.m.emissive.setRGB(u.flash * .75, u.flash * .6, u.flash * .5);
        const I = u.in, big = U[a.k].b ? (U[a.k].gen ? 1 + Math.max(0, .35 - (a.gt || 0)) * .5 : 1) : a.k === 'jamon' || a.k === 'flan' ? 1.12 : 1.3, sp = U[a.k].sp, w = time * (4.5 + sp * 3.2) + u.ph, atk = Math.sin(u.atk * Math.PI); I.rotation.y = u.ry;
        const drop = Math.min(1, (time - u.born) * 2.6), pre = time < .5 || a.k === 'torre' || a.k === 'nevera'; const fall = pre ? 0 : (1 - drop) * (1 - drop) * 7;
        const br = Math.sin(time * 2.6 + u.ph) * .025, sq = !pre && drop >= 1 && time - u.born < .62 ? Math.sin((time - u.born - .385) / .235 * Math.PI) * .25 : 0;
        I.position.y = fall + (mv ? Math.abs(Math.sin(w)) * .16 * Math.min(1.6, u.h * .6) : 0); I.scale.set(big * (1 + sq - br), big * (1 - sq + br + (U[a.k].b ? -atk * .07 : 0)), big * (1 + sq - br));
        I.rotation.z = mv ? Math.sin(w) * .09 : 0; I.rotation.x = mv ? .1 : 0; if (atk) { I.rotation.order = 'YXZ'; I.rotation.x += U[a.k].pr ? -atk * .16 : atk * .42; }
        u.legs.forEach((l, n) => l.rotation.x = mv ? Math.sin(w + n * Math.PI) * .85 : 0); u.arms.forEach((l, n) => l.rotation.x = (mv ? Math.sin(w + (1 - n) * Math.PI) * .6 : Math.sin(time * 3 + u.ph) * .08) - (U[a.k].pr ? .1 : atk * 1.9));
        u.bar.quaternion.copy(cam.quaternion); if (u.lab) { const [sx, sy] = toScreen(x, u.h + .55, z); u.lab.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-135%)`; }
      }
      for (const [id, u] of units) if (!A.e.has(id)) { scene.remove(u.g); u.m.dispose(); if (u.lab) u.lab.remove(); units.delete(id); }
      for (const [id, a] of A.p) { let o = projs.get(id); if (!o) { o = makeProj(a.k); o.sx = a.x; o.sy = a.y; scene.add(o); projs.set(id, o); } const b = B.p.get(id) || a, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, D = Math.hypot(a.tx - o.sx, a.ty - o.sy) || 1, q = Math.min(1, Math.hypot(x - o.sx, y - o.sy) / D); o.position.set(wx(x), 1.1 + Math.sin(q * Math.PI) * D * (a.k === 'gota' ? .28 : a.k === 'ajo' ? .5 : .1), wz(y)); o.rotation.x += dt * 11; o.rotation.y += dt * 5; }
      for (const [id, o] of projs) if (!A.p.has(id)) { scene.remove(o); projs.delete(id); }
      const zi = new Set(); for (const z of A.z) { zi.add(z.id); let o = zones.get(z.id); if (!o) { o = new T.Group(); for (let n = 0; n < 9; n++) { const m = new T.Mesh(blobG, zoneM), an = n * .785, q = n < 8 ? .72 : 0; m.rotation.x = -Math.PI / 2; m.position.set(Math.sin(an) * q, .08 + n * .002, Math.cos(an) * q); m.scale.setScalar(n < 8 ? .3 + n % 3 * .05 : .82); m.receiveShadow = true; o.add(m); } o.position.set(wx(z.x), 0, wz(z.y)); o.b = time; scene.add(o); zones.set(z.id, o); } const s = z.r * Math.min(1, (time - o.b) * 5, z.t * 2.5) * (1 + Math.sin(time * 5) * .015); o.scale.set(s, 1, s); if (Math.random() < dt * 9) burst(wx(z.x) + (Math.random() - .5) * z.r * 1.4, .1, wz(z.y) + (Math.random() - .5) * z.r * 1.4, 1, ['#ffe58a'], 1.3, .45, .6); }
      for (const [id, o] of zones) if (!zi.has(id)) { scene.remove(o); zones.delete(id); }
      const fi = new Set(); for (const q of A.sp) { fi.add(q.id); let o = falling.get(q.id); if (!o) { o = { g: new T.Group(), m: make(q.k, 0) }; o.r = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: q.s === me ? '#fff' : '#ff2a1a', transparent: true, opacity: .8 })); o.r.rotation.x = -Math.PI / 2; o.r.position.y = .13; o.r.scale.setScalar(CARDS[q.k].r); o.g.add(o.m.g, o.r); o.g.position.set(wx(q.x), 0, wz(q.y)); scene.add(o.g); falling.set(q.id, o); } const t = Math.max(0, q.t - (rt - A.t)); o.m.g.position.y = t * 21; o.m.g.rotation.set(t * 2.2, .4, t * 1.5); o.m.g.scale.setScalar(q.k === 'zapa' ? 1.25 : 1); }
      for (const [id, o] of falling) if (!fi.has(id)) { scene.remove(o.g); falling.delete(id); }
    }
    for (let i = 0; i < NP; i++) { const p = parts[i]; if (p.l <= 0) continue; p.l -= dt; p.vy -= 15 * dt; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; const s = p.l > 0 ? p.s * Math.min(1, p.l / p.L * 1.6) : 0; M4.makeScale(s, s, s).setPosition(p.x, p.y, p.z); inst.setMatrixAt(i, M4); } inst.instanceMatrix.needsUpdate = true;
    for (let i = waves.length; i--;) { const m = waves[i]; m.t += dt * 2.6; m.scale.setScalar(m.r * (.3 + m.t * .8)); m.material.opacity = Math.max(0, 1 - m.t); if (m.t >= 1) { scene.remove(m); m.material.dispose(); waves.splice(i, 1); } }
    shake = Math.max(0, shake - dt * 2.4); const k = still ? 0 : shake * shake * .6; cam.position.set(base.x + (Math.random() - .5) * k, base.y + (Math.random() - .5) * k, base.z + (Math.random() - .5) * k);
    if (spot.visible) spotR.rotation.z = time; R.render(scene, cam);
  }

  // ---- retratos de las cartas, sacados de los propios modelos
  function portraits(keys) {
    const out = {}, s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 50), rt = 256, sz = new T.Vector2(); s.add(new T.HemisphereLight('#fff', '#ffc890', 2.1)); const l = new T.DirectionalLight('#fff4dc', 2.4); l.position.set(-3, 5, 6); s.add(l);
    R.getSize(sz); const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(rt, rt, false); R.setClearColor(0, 0);
    for (const k of keys) {
      const g = new T.Group(), put = (x, z, ry, q = 1) => { const u = make(k, 0); u.g.position.set(x, 0, z); u.g.rotation.y = ry; u.g.scale.setScalar(q); u.arms.forEach((a, i) => a.rotation.x = i ? -.5 : .2); g.add(u.g); };
      if (k === 'croq') { put(-.62, -.5, .1, .9); put(.68, -.5, -.2, .9); put(0, .4, .15); } else if (k === 'garb') { put(-.42, -.2, .2); put(.42, -.2, -.2); put(0, .35, 0); } else if (k === 'oliva') { put(-.5, -.35, .25, .95); put(.42, .25, -.3); } else if (k === 'zapa') { put(0, 0, -.75); g.rotation.x = .35; } else put(0, 0, k === 'tosta' ? -.3 : -.2);
      s.add(g); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), r = Math.max(z.x, z.y) * .5; c.position.set(m.x, m.y + r * .9, m.z + r / Math.tan(.227) + z.z * .12); c.lookAt(m); R.render(s, c); out[k] = canvas.toDataURL('image/png'); s.remove(g);
    }
    R.setPixelRatio(pr); R.setSize(sz.x, sz.y, false); camFit = ''; return out;
  }
  return { resize, feed, frame, reset, aim, toField, toScreen: (x, y) => toScreen(wx(x), 0, wz(y)), portraits, setDelay: d => delay = d, onFx: f => fx = f, pop, info: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, q, shadow: sun.castShadow }) };
}
