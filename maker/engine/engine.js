// engine.js - turns a timeline (made by build.py) into one frame for any time t.
// Everything is computed from t alone, so every frame can be rendered independently.
let TL = null;
const POP_DUR = 5.5;          // seconds a term card stays on screen
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeIO = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOutBack = p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };

const DEFS = `<defs>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
<radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
</defs>`;

function hashStr(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h % 1000) / 37; }

function load(tl) {
  TL = tl;
  for (const sc of TL.scenes) {
    sc.cam.sort((a, b) => a.t - b.t);
    for (const el of sc.elements) { el.actions.sort((a, b) => a.t - b.t); el.seed = hashStr(el.id); }
  }
  for (const ln of TL.lines) {           // split long lines into subtitle chunks
    const words = ln.text.split(/\s+/).filter(Boolean), chunks = []; let cur = [];
    for (const w of words) { cur.push(w); const len = cur.join(' ').length;
      if (len > 52 || (/[.!?;:]$/.test(w) && len > 26)) { chunks.push(cur); cur = []; } }
    if (cur.length) chunks.push(cur);
    const tot = words.join(' ').length || 1; let acc = 0;
    ln.chunks = chunks.map(c => { const len = c.join(' ').length + 1, a = acc / tot; acc += len; return { words: c, a, b: Math.min(1, acc / tot) }; });
  }
  return true;
}

// ---------- property tracks ----------
const track = v => ({ from: v, to: v, t0: 0, dur: 0 });
function val(tr, t) { if (tr.dur <= 0 || t >= tr.t0 + tr.dur) return tr.to; if (t <= tr.t0) return tr.from; return tr.from + (tr.to - tr.from) * easeIO((t - tr.t0) / tr.dur); }
function tween(tr, t, to, dur) { const f = val(tr, t); tr.from = f; tr.to = to; tr.t0 = t; tr.dur = dur || 0; }
const num = v => (typeof v === 'number' ? v : parseFloat(v));

function elemState(el, t) {
  const p = Object.assign({}, el.params);
  const s = { id: el.id, kind: el.kind, type: el.type, z: el.z, p, since: {}, seed: el.seed, t0: el.t0, instant: el.instant,
    mood: p.mood || 'neutral', pose: p.pose || 'idle', prevPose: p.pose || 'idle', poseSince: -9, moodSince: -9, face: p.face || 'r', walking: false };
  const tr = { x: track(el.x), y: track(el.y), sc: track(p.scale != null ? num(p.scale) : 1), op: track(1), rot: track(0) };
  const nt = {};
  for (const k in p) if (typeof p[k] === 'number') nt[k] = track(p[k]);
  for (const a of el.actions) {
    if (a.t > t) break;
    const A = a.args || [];
    switch (a.verb) {
      case 'move': case 'walk': {
        const d = num(A[2] ?? 1); const dx = num(A[0]) - val(tr.x, a.t);
        tween(tr.x, a.t, num(A[0]), d); tween(tr.y, a.t, num(A[1]), d);
        if (a.verb === 'walk') { s.walkFrom = a.t; s.walkTo = a.t + d; if (Math.abs(dx) > 5) s.face = dx < 0 ? 'l' : 'r'; }
        break; }
      case 'show': tween(tr.op, a.t, 1, num(A[0] ?? .4)); break;
      case 'hide': tween(tr.op, a.t, 0, num(A[0] ?? .4)); break;
      case 'scale': tween(tr.sc, a.t, num(A[0]), num(A[1] ?? .6)); break;
      case 'rotate': tween(tr.rot, a.t, num(A[0]), num(A[1] ?? .6)); break;
      case 'mood': s.mood = A[0]; s.moodSince = a.t; break;
      case 'pose': s.prevPose = s.pose; s.pose = A[0]; s.poseSince = a.t; break;
      case 'face': s.face = A[0]; break;
      case 'shake': s.shake = [a.t, num(A[0] ?? .6)]; break;
      case 'bounce': s.since.bounce = a.t; break;
      case 'set': {
        const kv = a.kv || {}; const d = num(kv.in ?? .8);
        for (const k in kv) { if (k === 'in') continue; const v = kv[k];
          if (typeof v === 'number') { if (!nt[k]) nt[k] = track(typeof p[k] === 'number' ? p[k] : 0); tween(nt[k], a.t, v, d); }
          else p[k] = v;
          s.since[k] = a.t; }
        break; }
    }
  }
  for (const k in nt) p[k] = val(nt[k], t);
  s.x = val(tr.x, t); s.y = val(tr.y, t); s.sc = val(tr.sc, t); s.op = val(tr.op, t); s.rot = val(tr.rot, t);
  s.walking = s.walkFrom != null && t >= s.walkFrom && t < s.walkTo;
  s.flip = (s.kind === 'cast' && s.face === 'l') ? -1 : 1;
  s.age = t - el.t0;
  return s;
}

function camAt(sc, t) {
  const c = sc.cam0, tx = track(c.x), ty = track(c.y), tz = track(c.z);
  for (const a of sc.cam) { if (a.t > t) break; tween(tx, a.t, a.x, a.dur); tween(ty, a.t, a.y, a.dur); tween(tz, a.t, a.z, a.dur); }
  return { x: val(tx, t), y: val(ty, t), z: val(tz, t) };
}

function drawElem(s, t) {
  const art = ART[s.type]; if (!art) return '';
  const app = s.instant ? 1 : clamp(s.age / .45);
  const pop = s.instant ? 1 : 0.6 + 0.4 * easeOutBack(app);
  const op = s.op * (s.instant ? 1 : clamp(s.age / .25));
  let sx = 0;
  if (s.shake) { const q = (t - s.shake[0]) / s.shake[1]; if (q >= 0 && q < 1) sx = Math.sin(t * 70) * 10 * (1 - q); }
  const b = s.since.bounce != null ? 1 + 0.14 * Math.sin(clamp((t - s.since.bounce) / .45) * Math.PI) : 1;
  const k = s.sc * pop * b;
  return `<g transform="translate(${(s.x + sx).toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.rot.toFixed(2)}) scale(${(k * s.flip).toFixed(4)} ${k.toFixed(4)})" opacity="${op.toFixed(3)}">${art(s, t)}</g>`;
}

function renderAt(t) {
  let sc = null; for (const x of TL.scenes) if (x.start <= t) sc = x;
  let svg = DEFS;
  if (sc) {
    const cam = camAt(sc, t);
    const drift = 1 + 0.03 * clamp((t - sc.start) / Math.max(1, sc.end - sc.start));
    const z = cam.z * drift;
    svg += `<g transform="translate(540 960) scale(${z.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})">`;
    svg += (BG[sc.bg] || BG.void)(sc.variant, t);
    const ln = TL.lines.find(l => t >= l.start && t < l.end);
    const states = sc.elements.filter(el => el.t0 <= t).map(el => elemState(el, t));
    for (const s of states) s.talking = !!ln && ln.speaker === s.id;
    const spk = states.find(s => s.talking);
    if (spk) for (const s of states) if (s !== spk && s.kind === 'cast') s.lookX = Math.sign(spk.x - s.x) * s.flip;
    states.sort((a, b) => (a.z - b.z) || (a.y - b.y));
    for (const s of states) if (s.op > 0.002) svg += drawElem(s, t);
    svg += '</g>';
  }
  svg += `<rect width="1080" height="1920" fill="url(#vig)"/>`;
  let ov = 0;
  for (const x of TL.scenes) if (x.start > 0) { const d = Math.abs(t - x.start); if (d < .3) ov = Math.max(ov, 1 - d / .3); }
  if (t < .35) ov = Math.max(ov, 1 - t / .35);
  if (t > TL.duration - .6) ov = Math.max(ov, (t - (TL.duration - .6)) / .6);
  if (ov > 0) svg += `<rect width="1080" height="1920" fill="#070a1c" opacity="${clamp(ov).toFixed(3)}"/>`;
  document.getElementById('stage').innerHTML = svg;
  renderUI(t);
  return true;
}

function renderUI(t) {
  let h = '';
  h += `<div class="prog"><i style="width:${(100 * t / TL.duration).toFixed(2)}%"></i></div>`;
  h += `<div class="hdr"><span class="ep">EP ${esc(TL.episode)}</span><span class="ttl">${esc(TL.title)}</span></div>`;
  if (TL.pops.length) h += `<div class="count">TERMS <b>${TL.pops.filter(p => p.t <= t).length}</b>/${TL.pops.length}</div>`;
  const vis = TL.pops.filter(p => p.t <= t && t < p.t + POP_DUR).slice(-2).reverse();
  h += '<div class="pops">';
  for (const p of vis) {
    const a = t - p.t, inP = clamp(a / .45), outP = clamp((p.t + POP_DUR - t) / .4);
    const op = Math.min(clamp(inP * 1.6), outP), ty = (1 - inP) * -50, sc = 0.86 + 0.14 * easeOutBack(inP);
    h += `<div class="pop ${p.star ? 'star' : ''}" style="opacity:${op.toFixed(3)};transform:translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})">` +
      `<div class="term">${esc(p.term)}${p.star ? '<span class="badge">★ EXAM</span>' : ''}</div><div class="mean">${esc(p.meaning)}</div></div>`;
  }
  h += '</div>';
  const ln = TL.lines.find(l => t >= l.start && t < l.end + .25);
  if (ln && ln.text) {
    const prog = clamp((t - ln.start) / Math.max(.01, ln.end - ln.start));
    let ch = ln.chunks[ln.chunks.length - 1];
    for (const c of ln.chunks) if (prog < c.b) { ch = c; break; }
    const local = clamp((prog - ch.a) / Math.max(.001, ch.b - ch.a));
    const nW = ch.words.length, done = Math.floor(local * nW + .3);
    const words = ch.words.map((w, i) => `<span class="${i < done ? '' : 'f'}">${esc(w)}</span>`).join(' ');
    h += `<div class="subs">${ln.name ? `<div class="spk" style="background:${ln.color}">${esc(ln.name)}</div><br>` : ''}<div class="line">${words}</div></div>`;
  }
  document.getElementById('ui').innerHTML = h;
}
