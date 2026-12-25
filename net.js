// Conexión entre jugadores. Se encuentran por dos servidores MQTT públicos y,
// si la red lo permite, pasan a una conexión directa (WebRTC), mucho más rápida.
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
const rid = () => Math.random().toString(36).slice(2, 12);

export function join(name, { onPeers, onData }) {
  return new Promise((ok, no) => {
    const me = rid(), base = 'guerra-croquetas/v3/' + name + '/', M = {}, last = {};
    let mine = {}, seq = Date.now(), dead = false, timer = 0, open = false, pc = null, dc = null, offer = null, answered = null, retry = 0;
    const pub = (t, o) => { const m = JSON.stringify(o); for (const c of cs) if (c.connected) c.publish(base + t, m); };
    const announce = () => { timer = 0; if (!dead) pub('p/' + me, { s: ++seq, q: mine }); };
    const soon = () => { if (!timer) timer = setTimeout(announce, 40); };
    const peers = () => Object.entries(M).filter(([, v]) => v.q).map(([peer, v]) => ({ ...v.q, peer }));
    const got = (from, m) => { if (!m || !Number.isFinite(m.s) || m.s <= (last[from] || 0)) return; last[from] = m.s; if (M[from]) M[from].u = Date.now(); onData(from, m.d); };

    const cs = BROKERS.map(u => {
      const c = mqtt.connect(u, { clientId: 'croq' + rid(), reconnectPeriod: 2500, connectTimeout: 9000, keepalive: 30, queueQoSZero: false });
      c.on('error', () => {});
      c.on('connect', () => c.subscribe([base + 'p/+', base + 'd/' + me], e => { if (e || dead) return; soon(); if (!open) { open = true; ok(R); } }));
      c.on('message', (t, b) => {
        if (dead || b.length > 20000) return; let m; try { m = JSON.parse(b.toString()); } catch (e) { return; }
        if (!m) return;
        if (t.startsWith(base + 'p/')) {
          const k = t.slice(base.length + 2), o = M[k]; if (k === me || !Number.isFinite(m.s) || (o && m.s <= o.s) || (!o && Object.keys(M).length > 20)) return;
          M[k] = { s: m.s, q: m.q && typeof m.q === 'object' ? m.q : null, u: Date.now() }; if (!o) soon(); onPeers();
        } else if (typeof m.f === 'string') { if (m.rtc) signal(m.f, m.rtc).catch(() => {}); else got(m.f, m); }
      });
      return c;
    });

    // --- conexión directa
    const gathered = p => new Promise(r => { if (p.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2500); p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
    const drop = () => { try { if (pc) pc.close(); } catch (e) {} pc = dc = null; };
    const wire = (from, ch) => { ch.onopen = () => { dc = ch; }; ch.onclose = () => { if (dc === ch) dc = null; }; ch.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 20000) return; try { got(from, JSON.parse(e.data)); } catch (x) {} }; };
    async function call(to) {
      if (!self.RTCPeerConnection || dead) return; drop(); const p = pc = new RTCPeerConnection({ iceServers: ICE }), id = rid(); offer = { id, to, done: false };
      wire(to, p.createDataChannel('g', { ordered: false, maxRetransmits: 0 }));
      await p.setLocalDescription(await p.createOffer()); await gathered(p); if (pc !== p) return; offer.sdp = p.localDescription.sdp; pub('d/' + to, { f: me, rtc: { id, o: offer.sdp } });
    }
    async function signal(from, r) {
      if (!self.RTCPeerConnection) return;
      if (r.a) { if (offer && r.id === offer.id && !offer.done) { offer.done = true; await pc.setRemoteDescription({ type: 'answer', sdp: r.a }); } return; }
      if (!r.o) return;
      if (answered && answered.id === r.id) { if (answered.sdp) pub('d/' + from, { f: me, rtc: { id: r.id, a: answered.sdp } }); return; }
      const A = answered = { id: r.id }; drop(); const p = pc = new RTCPeerConnection({ iceServers: ICE }); p.ondatachannel = e => wire(from, e.channel);
      await p.setRemoteDescription({ type: 'offer', sdp: r.o }); await p.setLocalDescription(await p.createAnswer()); await gathered(p);
      A.sdp = p.localDescription.sdp; pub('d/' + from, { f: me, rtc: { id: r.id, a: A.sdp } });
    }

    const beat = setInterval(announce, 1500), sweep = setInterval(() => {
      let ch = false; for (const k in M) if (Date.now() - M[k].u > 7000) { delete M[k]; ch = true; } if (ch) onPeers();
      if (offer && !R.direct() && M[offer.to]) { retry++; if (offer.sdp && !offer.done && retry % 3 === 0) pub('d/' + offer.to, { f: me, rtc: { id: offer.id, o: offer.sdp } }); if (retry % 20 === 0) call(offer.to).catch(() => {}); }
    }, 1000);
    const back = () => { if (!document.hidden) { for (const c of cs) if (!c.connected) c.reconnect(); announce(); } };
    document.addEventListener('visibilitychange', back);
    const R = {
      me, name, peers, call: to => { retry = 0; call(to).catch(() => {}); }, direct: () => !!dc && dc.readyState === 'open',
      set(o) { mine = { ...mine, ...o }; soon(); },
      send(to, d) { const m = { s: ++seq, d }; if (R.direct() && dc.bufferedAmount < 60000) { try { dc.send(JSON.stringify(m)); return; } catch (e) {} } pub('d/' + to, { f: me, ...m }); },
      leave() { if (dead) return; pub('p/' + me, { s: ++seq, q: null }); dead = true; clearInterval(beat); clearInterval(sweep); document.removeEventListener('visibilitychange', back); drop(); for (const c of cs) c.end(); },
    };
    setTimeout(() => { if (!open) { R.leave(); no(Error('sin conexión')); } }, 15000);
  });
}
