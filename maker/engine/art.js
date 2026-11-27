// art.js - every drawing used by the episodes. Flat-vector style.
// People and robots: origin = feet centre. Props: origin = their centre (desk: floor centre).
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lerp = (a, b, p) => a + (b - a) * p;
const list = v => String(v ?? '').split(',').map(x => x.trim()).filter(Boolean);
const rich = s => esc(String(s ?? '').replace(/\\n/g, '\n')).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>').replace(/~([^~]+)~/g, '<span class="red">$1</span>').replace(/\n/g, '<br>');
const fo = (x, y, w, h, html) => `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px">${html}</div></foreignObject>`;
const txt = (x, y, s, size, col, w = 700, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Inter" font-weight="${w}" font-size="${size}" fill="${col}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;
const BG = {}, ART = {};

// ================= BACKGROUNDS (1080x1920) =================
BG.black = () => `<rect width="1080" height="1920" fill="#05060f"/>`;

BG.void = (v, t) => {
  const pal = { purple: ['#2c1d6b', '#0a0d24'], teal: ['#0f4a5a', '#06121f'], red: ['#5a1630', '#12060f'], gold: ['#5a3d12', '#120c05'] }[v] || ['#24246b', '#090b22'];
  let s = `<defs><radialGradient id="vg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#vg)"/>`;
  for (let i = 0; i < 4; i++) s += `<circle cx="${200 + rnd(i) * 700 + Math.sin(t * .2 + i) * 40}" cy="${300 + rnd(i + 5) * 1300}" r="${160 + rnd(i + 9) * 160}" fill="${pal[0]}" opacity=".55" filter="url(#soft)"/>`;
  for (let i = 0; i < 70; i++) {
    const x = (rnd(i) * 1080 + t * (5 + rnd(i + 1) * 12)) % 1080, y = ((rnd(i + 2) * 1920 - t * (4 + rnd(i + 3) * 10)) % 1920 + 1920) % 1920;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.5 + rnd(i + 4) * 3).toFixed(1)}" fill="#fff" opacity="${(.25 + .5 * Math.abs(Math.sin(t * 1.3 + i))).toFixed(2)}"/>`;
  }
  return s;
};

BG.office = (v, t) => {
  const n = v !== 'day';
  let s = `<defs><linearGradient id="ow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#262f5e' : '#efe9dc'}"/><stop offset="1" stop-color="${n ? '#171d40' : '#ddd3c2'}"/></linearGradient>
  <linearGradient id="osky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n ? '#090e2a' : '#6fc1f0'}"/><stop offset="1" stop-color="${n ? '#33236b' : '#d4f0ff'}"/></linearGradient>
  <clipPath id="ocl"><rect x="80" y="300" width="920" height="760" rx="18"/></clipPath></defs>
  <rect width="1080" height="1920" fill="url(#ow)"/><rect x="80" y="300" width="920" height="760" rx="18" fill="url(#osky)"/><g clip-path="url(#ocl)">`;
  if (n) {
    for (let i = 0; i < 45; i++) s += `<circle cx="${80 + rnd(i) * 920}" cy="${300 + rnd(i + 99) * 400}" r="${1.5 + rnd(i + 7) * 2.2}" fill="#fff" opacity="${(.3 + .7 * Math.abs(Math.sin(t * 1.4 + i))).toFixed(2)}"/>`;
    s += `<circle cx="850" cy="420" r="70" fill="#fdf3c4" opacity=".35" filter="url(#glow)"/><circle cx="850" cy="420" r="46" fill="#fdf3c4"/>`;
  } else for (let i = 0; i < 4; i++) {
    const x = ((rnd(i) * 1100 + t * 14 * (.5 + rnd(i + 3))) % 1300) - 150, y = 360 + rnd(i + 8) * 220;
    s += `<g opacity=".9"><ellipse cx="${x}" cy="${y}" rx="90" ry="34" fill="#fff"/><ellipse cx="${x + 50}" cy="${y - 22}" rx="60" ry="36" fill="#fff"/></g>`;
  }
  let x = 70, i = 0;
  while (x < 1010) {
    const w = 70 + rnd(i + 20) * 90, h = 180 + rnd(i + 40) * 340, y = 1060 - h;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${n ? '#141a3f' : '#a3b6cb'}"/>`;
    for (let r = 0; r < Math.floor(h / 46) - 1; r++) for (let c = 0; c < Math.floor(w / 30); c++)
      if (rnd(i * 97 + r * 13 + c) > (n ? .55 : .7)) s += `<rect x="${x + 10 + c * 30}" y="${y + 18 + r * 46}" width="14" height="22" fill="${n ? '#ffd36e' : '#e8f4ff'}" opacity="${n ? .85 : .7}"/>`;
    x += w + 6; i++;
  }
  s += `</g><rect x="80" y="300" width="920" height="760" rx="18" fill="none" stroke="${n ? '#0f1432' : '#b6a891'}" stroke-width="24"/>
  <line x1="540" y1="300" x2="540" y2="1060" stroke="${n ? '#0f1432' : '#b6a891'}" stroke-width="14"/><line x1="80" y1="690" x2="1000" y2="690" stroke="${n ? '#0f1432' : '#b6a891'}" stroke-width="14"/>
  <rect x="60" y="1060" width="960" height="26" rx="8" fill="${n ? '#0f1432' : '#c4b59c'}"/>
  ${n ? `<text x="540" y="228" text-anchor="middle" font-family="Inter" font-weight="800" font-size="62" fill="#5af0d0" filter="url(#glow)" opacity=".8">ThreadVault</text>` : ''}
  <text x="540" y="228" text-anchor="middle" font-family="Inter" font-weight="800" font-size="62" fill="${n ? '#b5fff0' : '#2b6f62'}">ThreadVault</text>
  <rect y="1500" width="1080" height="420" fill="${n ? '#11163a' : '#c2b096'}"/><rect y="1500" width="1080" height="14" fill="${n ? '#0b0f2a' : '#a8977d'}"/>
  <g transform="translate(120 1500)"><rect x="-44" y="-110" width="88" height="110" rx="14" fill="${n ? '#5b3a2e' : '#a8674a'}"/>
  ${[[-30, -230, -20], [10, -260, 15], [40, -215, 35], [-5, -190, -5]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="34" ry="78" transform="rotate(${r + Math.sin(t + a) * 2} ${a} ${b})" fill="${n ? '#2f7a5a' : '#3f9a6a'}"/>`).join('')}</g>`;
  if (n) s += `<ellipse cx="540" cy="1300" rx="420" ry="260" fill="#9fe8ff" opacity=".08" filter="url(#soft)"/>`;
  return s;
};

BG.stadium = (v, t) => {
  let s = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b26"/><stop offset="1" stop-color="#27306c"/></linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff9d6" stop-opacity="0"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#sk)"/>`;
  for (const [x, d] of [[110, 1], [970, -1]]) {
    s += `<polygon points="${x - 40},300 ${x + 40},300 ${x + d * 520},1100 ${x + d * 120},1100" fill="url(#beam)" opacity="${.6 + .1 * Math.sin(t * 2 + x)}"/>`;
    s += `<rect x="${x - 6}" y="300" width="12" height="420" fill="#1a1f45"/><rect x="${x - 60}" y="250" width="120" height="70" rx="10" fill="#2a3060"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${x - 40 + (i % 3) * 40}" cy="${270 + Math.floor(i / 3) * 30}" r="12" fill="#fffbe0"/>`;
  }
  const cols = ['#ff6b6b', '#ffd166', '#6bd3ff', '#ffffff', '#a78bfa', '#7cf0b0'];
  for (let r = 0; r < 9; r++) {
    const y = 620 + r * 46; s += `<rect x="0" y="${y - 24}" width="1080" height="48" fill="${r % 2 ? '#1c2252' : '#20275c'}"/>`;
    for (let c = 0; c < 30; c++) { const k = r * 31 + c; s += `<circle cx="${18 + c * 36 + (r % 2) * 18}" cy="${y + Math.sin(t * 6 + k) * 2}" r="11" fill="${cols[Math.floor(rnd(k) * 6)]}" opacity=".75"/>`; }
  }
  s += `<rect y="1030" width="1080" height="890" fill="#2f8f4e"/>`;
  for (let i = 0; i < 8; i++) s += `<rect y="${1030 + i * 112}" width="1080" height="56" fill="#2a8447"/>`;
  s += `<ellipse cx="540" cy="1420" rx="300" ry="110" fill="none" stroke="#e8fff0" stroke-width="8" opacity=".8"/><rect y="1414" width="1080" height="8" fill="#e8fff0" opacity=".8"/>`;
  return s;
};

BG.sea = (v, t) => {
  let s = `<defs><linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2160"/><stop offset=".6" stop-color="#7a4b9a"/><stop offset="1" stop-color="#f6a37a"/></linearGradient>
  <linearGradient id="swat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6f9e"/><stop offset="1" stop-color="#0c2440"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#ssky)"/><circle cx="540" cy="1000" r="150" fill="#ffd58a" opacity=".9"/>
  <rect y="1000" width="1080" height="920" fill="url(#swat)"/>`;
  for (let i = 0; i < 14; i++) {
    const y = 1030 + i * 64, ph = t * (1 + i * .1) + i;
    let d = `M 0 ${y}`; for (let x = 0; x <= 1080; x += 40) d += ` L ${x} ${(y + Math.sin(x / 70 + ph) * (4 + i * .6)).toFixed(1)}`;
    s += `<path d="${d}" fill="none" stroke="#bfe8ff" stroke-width="3" opacity="${.12 + i * .012}"/>`;
  }
  return s;
};

BG.server = (v, t) => {
  let s = `<rect width="1080" height="1920" fill="#0a0f24"/><rect y="1500" width="1080" height="420" fill="#070a18"/>`;
  for (let k = 0; k < 4; k++) {
    const x = 60 + k * 260; s += `<rect x="${x}" y="420" width="200" height="1080" rx="12" fill="#151c3d" stroke="#232c5c" stroke-width="4"/>`;
    for (let r = 0; r < 20; r++) { s += `<rect x="${x + 16}" y="${440 + r * 52}" width="168" height="40" rx="6" fill="#1c2550"/>`;
      for (let l = 0; l < 3; l++) { const on = Math.sin(t * (3 + rnd(k * 70 + r * 3 + l) * 9) + r) > 0; s += `<circle cx="${x + 36 + l * 22}" cy="${460 + r * 52}" r="6" fill="${on ? ['#5af0d0', '#ffbe46', '#6bd3ff'][l] : '#2a335f'}"/>`; } }
  }
  return s;
};

BG.cafe = (v, t) => {
  let s = `<rect width="1080" height="1920" fill="#3a2433"/><rect y="0" width="1080" height="1100" fill="#4a2c3c"/>
  <rect x="80" y="380" width="920" height="560" rx="20" fill="#1f2a55"/>`;
  for (let i = 0; i < 25; i++) s += `<circle cx="${100 + rnd(i) * 880}" cy="${400 + rnd(i + 4) * 520}" r="${10 + rnd(i + 8) * 22}" fill="${['#ffd166', '#ff9f68', '#fff2c4'][i % 3]}" opacity="${.25 + .2 * Math.sin(t + i)}" filter="url(#glow)"/>`;
  for (const x of [220, 540, 860]) s += `<line x1="${x}" y1="0" x2="${x}" y2="170" stroke="#1a1020" stroke-width="5"/><path d="M ${x - 60} 230 Q ${x} 140 ${x + 60} 230 Z" fill="#ffbe46"/><ellipse cx="${x}" cy="250" rx="80" ry="40" fill="#ffd98a" opacity=".35" filter="url(#glow)"/>`;
  s += `<rect y="1500" width="1080" height="420" fill="#2a1824"/><rect y="1100" width="1080" height="20" fill="#2a1824"/>`;
  return s;
};

// ================= PEOPLE =================
// Arm angles: [shoulder, elbow] in degrees. 0 = hanging down, 90 = straight out, 180 = straight up. Index 0 = arm on image-left.
const POSES = {
  idle: [[10, -8], [10, -8]], type: [[24, -112], [24, -112]], point: [[10, -8], [100, -10]], pointup: [[10, -8], [160, -15]],
  shrug: [[50, 80], [50, 80]], wave: [[10, -8], [150, 25]], cheer: [[160, 12], [160, 12]], think: [[10, -8], [26, -152]],
  facepalm: [[10, -8], [20, -168]], hold: [[30, -96], [30, -96]], phone: [[10, -8], [24, -138]], hips: [[38, -66], [38, -66]],
  cross: [[22, -128], [22, -128]], present: [[10, -8], [65, 35]], stop: [[10, -8], [95, 70]], panic: [[150, -40], [150, -40]], clip: [[30, -100], [10, -8]],
};
const MOUTHS = {
  neutral: 'M -20 0 L 20 0', happy: 'M -26 -6 Q 0 26 26 -6', worried: 'M -22 10 Q 0 -8 22 10', angry: 'M -22 8 Q 0 -6 22 8',
  think: 'M -16 4 L 20 -4', smug: 'M -20 2 Q 6 14 24 -8', sad: 'M -22 12 Q 0 -6 22 12',
};

function arm(side, ang, len1, len2, col, hand, t, jitter) {
  const sx = side * 88, sy = -388, [a1, a2b] = ang, a2 = a2b + (jitter ? Math.sin(t * 22 + side) * 9 : 0);
  const r1 = a1 * Math.PI / 180, r2 = (a1 + a2) * Math.PI / 180;
  const ex = sx + side * Math.sin(r1) * len1, ey = sy + Math.cos(r1) * len1;
  const hx = ex + side * Math.sin(r2) * len2, hy = ey + Math.cos(r2) * len2;
  return `<polyline points="${sx},${sy} ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}" fill="none" stroke="${col}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="22" fill="${hand}"/>`;
}

function hairBack(st, col) {
  if (st === 'long') return `<path d="M -100 -560 Q -120 -400 -96 -330 L 96 -330 Q 120 -400 100 -560 Z" fill="${col}"/>`;
  if (st === 'hood') return '';
  return '';
}
function hairFront(st, col, t) {
  switch (st) {
    case 'puffs': return [[-70, -600, 44], [-30, -628, 46], [16, -632, 46], [60, -612, 44], [-92, -556, 34], [90, -560, 34]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('') + `<path d="M -90 -560 Q 0 -640 90 -560 L 86 -540 Q 0 -590 -86 -540 Z" fill="${col}"/>`;
    case 'short': return `<path d="M -92 -540 Q -96 -630 0 -632 Q 96 -630 92 -540 Q 60 -590 0 -585 Q -50 -590 -92 -540 Z" fill="${col}"/>`;
    case 'long': return `<path d="M -98 -520 Q -100 -640 0 -638 Q 100 -640 98 -520 Q 70 -600 10 -592 Q -40 -560 -98 -520 Z" fill="${col}"/>`;
    case 'bun': return `<circle cx="0" cy="-650" r="40" fill="${col}"/><path d="M -92 -540 Q -96 -628 0 -630 Q 96 -628 92 -540 Q 50 -596 0 -594 Q -50 -596 -92 -540 Z" fill="${col}"/>`;
    case 'curly': return [...Array(9)].map((_, i) => `<circle cx="${-84 + i * 21}" cy="${-596 - Math.sin(i / 8 * Math.PI) * 38}" r="30" fill="${col}"/>`).join('');
    case 'bald': return '';
    default: return `<path d="M -92 -545 Q -96 -630 0 -632 Q 96 -630 92 -545 Q 0 -600 -92 -545 Z" fill="${col}"/>`;
  }
}

ART.person = (s, t) => {
  const p = s.p, skin = p.skin || '#c68642', shirt = p.shirt || '#4a90e2', pants = p.pants || '#2b2d42', hc = p.haircol || '#1c1416';
  const shade = shadeCol(skin, -.18), seed = s.seed || 0;
  const walk = s.walking ? Math.sin(t * 9) : 0;
  const bob = s.walking ? -Math.abs(Math.sin(t * 9)) * 12 : Math.sin(t * 2 + seed) * 3;
  // pose interpolation
  const pp = clamp((t - s.poseSince) / .35), A = POSES[s.prevPose] || POSES.idle, B = POSES[s.pose] || POSES.idle;
  const ang = [0, 1].map(k => [lerp(A[k][0], B[k][0], easeIO(pp)), lerp(A[k][1], B[k][1], easeIO(pp))]);
  if (s.pose === 'wave') ang[1][1] += Math.sin(t * 10) * 22;
  if (s.pose === 'panic') { ang[0][0] += Math.sin(t * 14) * 12; ang[1][0] += Math.cos(t * 14) * 12; }
  let o = `<ellipse cx="0" cy="6" rx="120" ry="18" fill="#000" opacity=".25"/>`;
  // legs
  for (const [lx, sw] of [[-40, walk * 24], [40, -walk * 24]])
    o += `<g transform="rotate(${sw.toFixed(1)} ${lx} -230)"><rect x="${lx - 30}" y="-235" width="60" height="215" rx="26" fill="${pants}"/><ellipse cx="${lx + 8}" cy="-16" rx="44" ry="20" fill="#22223a"/></g>`;
  o += `<g transform="translate(0 ${bob.toFixed(1)})">`;
  // torso (hoodie)
  o += `<path d="M -98 -400 Q 0 -428 98 -400 Q 116 -300 92 -214 L -92 -214 Q -116 -300 -98 -400 Z" fill="${shirt}"/>`;
  o += `<path d="M -98 -400 Q 0 -428 98 -400 Q 116 -300 92 -214 L -92 -214 Q -116 -300 -98 -400 Z" fill="url(#shade)"/>`;
  if (p.jersey) o += `<g transform="scale(${s.flip} 1)">${txt(0, -268, p.jersey, 110, '#fff', 800)}</g>`;
  else if (p.style !== 'suit') o += `<path d="M -40 -290 L 40 -290 L 34 -236 L -34 -236 Z" fill="${shadeCol(shirt, -.12)}"/><line x1="-14" y1="-404" x2="-18" y2="-340" stroke="#fff" stroke-width="5" opacity=".8"/><line x1="14" y1="-404" x2="18" y2="-340" stroke="#fff" stroke-width="5" opacity=".8"/>`;
  if (p.style === 'suit') o += `<path d="M -30 -410 L 0 -330 L 30 -410 Z" fill="#f5f5f5"/><path d="M -8 -380 L 8 -380 L 4 -300 L -4 -300 Z" fill="${p.tie || '#c0392b'}"/>`;
  if (p.badge) o += `<g transform="scale(${s.flip} 1)"><rect x="30" y="-360" width="56" height="34" rx="6" fill="#fff"/>${txt(58, -336, p.badge, 18, '#1d2140', 800)}</g>`;
  // neck + head
  o += `<rect x="-26" y="-450" width="52" height="60" rx="14" fill="${shade}"/>`;
  o += hairBack(p.hair, hc);
  if (p.hair === 'hood') o += `<path d="M -120 -520 Q -120 -660 0 -664 Q 120 -660 120 -520 Q 124 -440 90 -410 L -90 -410 Q -124 -440 -120 -520 Z" fill="${shadeCol(shirt, -.15)}"/>`;
  o += `<ellipse cx="-90" cy="-512" rx="16" ry="24" fill="${shade}"/><ellipse cx="90" cy="-512" rx="16" ry="24" fill="${shade}"/>`;
  o += `<circle cx="0" cy="-520" r="88" fill="${skin}"/>`;
  o += face(s, t, p);
  o += hairFront(p.hair, hc, t);
  if (p.beard) o += `<path d="M -70 -500 Q -64 -420 0 -418 Q 64 -420 70 -500 Q 40 -456 0 -458 Q -40 -456 -70 -500 Z" fill="${hc}"/>`;
  // arms (drawn last so gestures sit in front of the body)
  o += arm(-1, ang[0], 112, 104, shirt, skin, t, s.pose === 'type') + arm(1, ang[1], 112, 104, shirt, skin, t, s.pose === 'type');
  o += `</g>`;
  if (p.tag) { const m = clamp(+p.tagmask || 0); o += `<g transform="scale(${s.flip} 1)"><rect x="-140" y="-760" width="280" height="64" rx="16" fill="#fff"/>${txt(0, -716, p.tag, 34, '#1d2140', 800)}<rect x="-130" y="-752" width="${(260 * m).toFixed(0)}" height="48" rx="8" fill="#0b0b12"/></g>`; }
  return o;
};

function face(s, t, p) {
  const m = s.mood, seed = s.seed || 0;
  const blink = ((t + seed) % 3.7) < .13;
  const lx = (s.lookX || 0) * 6 + (m === 'think' ? 6 : 0), ly = m === 'think' ? -6 : 0;
  let o = '';
  for (const ex of [-34, 34]) {
    if (blink) { o += `<path d="M ${ex - 16} -522 Q ${ex} -514 ${ex + 16} -522" stroke="#1c1416" stroke-width="6" fill="none" stroke-linecap="round"/>`; continue; }
    const r = m === 'shock' ? 22 : 17, pr = m === 'shock' ? 7 : 9;
    o += `<circle cx="${ex}" cy="-522" r="${r}" fill="#fff"/><circle cx="${ex + lx}" cy="${-522 + ly}" r="${pr}" fill="#1a1216"/><circle cx="${ex + lx + 3}" cy="${-526 + ly}" r="3" fill="#fff"/>`;
  }
  if (p.glasses) o += `<g fill="none" stroke="#24243a" stroke-width="6"><circle cx="-34" cy="-522" r="29"/><circle cx="34" cy="-522" r="29"/><path d="M -6 -524 Q 0 -530 6 -524"/></g>`;
  const by = -562, brow = { worried: [[-58, by + 6, -14, by - 8], [58, by + 6, 14, by - 8]], shock: [[-58, by - 14, -14, by - 16], [58, by - 14, 14, by - 16]],
    angry: [[-58, by - 8, -14, by + 6], [58, by - 8, 14, by + 6]], think: [[-58, by, -14, by], [58, by - 12, 14, by - 6]], smug: [[-58, by - 4, -14, by - 8], [58, by + 2, 14, by + 2]] }[m] || [[-58, by - 2, -14, by - 4], [58, by - 2, 14, by - 4]];
  for (const b of brow) o += `<line x1="${b[0]}" y1="${b[1]}" x2="${b[2]}" y2="${b[3]}" stroke="#1c1416" stroke-width="8" stroke-linecap="round"/>`;
  o += `<path d="M 0 -505 Q -8 -486 4 -482" stroke="${shadeCol(p.skin || '#c68642', -.3)}" stroke-width="4" fill="none"/>`;
  if (s.talking) {
    const a = Math.abs(Math.sin(t * 13 + seed) * .7 + Math.sin(t * 7.3) * .3);
    o += `<ellipse cx="0" cy="-458" rx="${15 + a * 5}" ry="${3 + a * 15}" fill="#5a1a26"/>`;
  } else if (m === 'shock') o += `<ellipse cx="0" cy="-452" rx="16" ry="20" fill="#5a1a26"/>`;
  else o += `<path d="${MOUTHS[m] || MOUTHS.neutral}" transform="translate(0 -458)" stroke="#5a1a26" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (m === 'happy') o += `<ellipse cx="-58" cy="-478" rx="14" ry="8" fill="#ff7a8a" opacity=".35"/><ellipse cx="58" cy="-478" rx="14" ry="8" fill="#ff7a8a" opacity=".35"/>`;
  if (m === 'worried' || m === 'shock') { const q = ((t + seed) * .9) % 1; o += `<path d="M 100 ${-580 + q * 50} q -10 22 0 28 q 10 -6 0 -28 Z" fill="#8fd6ff" opacity="${1 - q}"/>`; }
  if (m === 'angry') o += `<g stroke="#ff4d5e" stroke-width="6" opacity=".9"><path d="M 96 -640 l 20 -20 M 110 -620 l 26 -4 M 92 -660 l 4 -26"/></g>`;
  return o;
}

function shadeCol(hex, k) {
  const n = parseInt(String(hex).replace('#', ''), 16); if (isNaN(n)) return hex;
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = c => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return '#' + [f(r), f(g), f(b)].map(c => c.toString(16).padStart(2, '0')).join('');
}

// ================= ROBOTS / AI =================
ART.robot = (s, t) => {
  const p = s.p, col = p.col || '#7c8cff', bob = Math.sin(t * 2.2 + (s.seed || 0)) * 6, m = s.mood;
  let o = `<ellipse cx="0" cy="6" rx="130" ry="18" fill="#000" opacity=".25"/><g transform="translate(0 ${bob.toFixed(1)})">`;
  o += `<rect x="-110" y="-330" width="220" height="250" rx="40" fill="${shadeCol(col, -.25)}"/><rect x="-110" y="-330" width="220" height="250" rx="40" fill="url(#shade)"/>`;
  o += `<rect x="-24" y="-80" width="48" height="70" fill="#2a2f55"/><rect x="-70" y="-24" width="140" height="28" rx="12" fill="#2a2f55"/>`;
  o += `<line x1="0" y1="-560" x2="0" y2="-620" stroke="#2a2f55" stroke-width="10"/><circle cx="0" cy="-628" r="16" fill="${(t * 2) % 1 < .5 ? '#ff5d6c' : '#ffbe46'}"/>`;
  o += `<rect x="-150" y="-560" width="300" height="220" rx="48" fill="${col}"/><rect x="-124" y="-534" width="248" height="168" rx="32" fill="#0d1230"/>`;
  const eyeH = m === 'shock' ? 46 : m === 'happy' ? 10 : 34, blink = ((t + (s.seed || 0)) % 4) < .12;
  for (const ex of [-52, 52]) o += m === 'happy' ? `<path d="M ${ex - 24} -440 Q ${ex} -470 ${ex + 24} -440" stroke="#5af0d0" stroke-width="10" fill="none" stroke-linecap="round"/>`
    : `<rect x="${ex - 18}" y="${-450 - eyeH / 2}" width="36" height="${blink ? 4 : eyeH}" rx="12" fill="${m === 'angry' ? '#ff5d6c' : '#5af0d0'}"/>`;
  if (s.talking) for (let i = 0; i < 7; i++) { const h = 6 + Math.abs(Math.sin(t * 14 + i * 1.3)) * 26; o += `<rect x="${-63 + i * 18}" y="${-392 - h / 2}" width="10" height="${h}" rx="4" fill="#5af0d0"/>`; }
  else o += `<rect x="-40" y="-396" width="80" height="8" rx="4" fill="#5af0d0" opacity=".7"/>`;
  if (p.label) o += txt(0, -205, p.label, 24, '#fff', 800);
  const sw = Math.sin(t * 2.2 + (s.seed || 0)) * 6;
  for (const sd of [-1, 1]) o += `<g transform="rotate(${sd * (14 + sw)} ${sd * 112} -300)"><rect x="${sd * 112 - 18}" y="-310" width="36" height="160" rx="18" fill="${shadeCol(col, -.35)}"/><circle cx="${sd * 112}" cy="-146" r="26" fill="${col}"/></g>`;
  o += `</g>`;
  if (p.meter != null) {
    const v = clamp(+p.meter);
    o += `<g transform="translate(200 -520)"><rect x="0" y="0" width="56" height="300" rx="20" fill="#0d1230" stroke="#fff" stroke-width="4"/>
      <rect x="8" y="${8 + 284 * (1 - v)}" width="40" height="${284 * v}" rx="14" fill="${v > .7 ? '#ff5d6c' : '#ffbe46'}"/>${txt(28, -16, Math.round(v * 100) + '%', 34, '#fff', 800)}${txt(28, 340, p.meterlabel || 'CONFIDENCE', 22, '#fff', 800)}</g>`;
  }
  return o;
};

// ================= PROPS =================
ART.desk = (s) => `<rect x="-330" y="-310" width="660" height="34" rx="10" fill="#6b4a3a"/><rect x="-310" y="-280" width="620" height="230" rx="8" fill="#523628"/><rect x="-300" y="-60" width="26" height="60" fill="#3d281e"/><rect x="274" y="-60" width="26" height="60" fill="#3d281e"/><rect x="-310" y="-280" width="620" height="40" fill="#000" opacity=".15"/>`;

ART.laptop = (s, t) => `<ellipse cx="0" cy="-40" rx="260" ry="120" fill="#bfe8ff" opacity=".12" filter="url(#soft)"/>
  <path d="M -170 0 L 170 0 L 150 -190 L -150 -190 Z" fill="#c9cfe3"/><path d="M -170 0 L 170 0 L 150 -190 L -150 -190 Z" fill="url(#shade)"/>
  <circle cx="0" cy="-96" r="22" fill="#eef1fb"/><rect x="-190" y="-6" width="380" height="16" rx="6" fill="#9aa1bd"/>`;

ART.phone = (s, t) => {
  const p = s.p; let o = `<rect x="-62" y="-112" width="124" height="224" rx="22" fill="#1d2140"/><rect x="-52" y="-96" width="104" height="186" rx="12" fill="${p.msg ? '#6b5bd6' : '#2c3260'}"/>`;
  if (p.msg) {
    const a = clamp((t - (s.since.msg ?? -9)) / .4), w = +p.mw || 600, h = +p.mh || 190, mx = +p.mx || -w / 2, my = +p.my || -360;
    o += `<g opacity="${a}" transform="translate(0 ${(1 - a) * 30})">${fo(mx, my, w, h, `<div class="note"><div class="from">${esc(p.from || 'Message')}</div><div class="msg">${rich(p.msg)}</div></div>`)}</g>`;
  }
  return o;
};

ART.panel = (s) => { const p = s.p, w = +p.w || 860, h = +p.h || 420;
  return fo(-w / 2, -h / 2, w, h, `<div class="panel" style="--acc:${p.acc || '#5ad6c8'}">${p.title ? `<div class="ptitle">${rich(p.title)}</div>` : ''}<div class="pbody ${p.mono ? 'mono' : ''}">${rich(p.text)}</div></div>`); };

ART.table = (s) => { const p = s.p, w = +p.w || 860, rows = String(p.rows || '').split(';').map(r => r.split('|')), h = +p.h || (90 + rows.length * 58);
  return fo(-w / 2, -h / 2, w, h, `<div class="panel" style="--acc:${p.acc || '#ffbe46'}">${p.title ? `<div class="ptitle">${rich(p.title)}</div>` : ''}<div class="pbody"><table class="tb">${rows.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</table></div></div>`); };

function cube(x, y, S, col, label, masked, op) {
  const d = S * .3, top = shadeCol(col, .25), side = shadeCol(col, -.25);
  let o = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${op.toFixed(2)}">
    <polygon points="${-S / 2},${-S / 2} ${-S / 2 + d},${-S / 2 - d} ${S / 2 + d},${-S / 2 - d} ${S / 2},${-S / 2}" fill="${top}"/>
    <polygon points="${S / 2},${-S / 2} ${S / 2 + d},${-S / 2 - d} ${S / 2 + d},${S / 2 - d} ${S / 2},${S / 2}" fill="${side}"/>
    <rect x="${-S / 2}" y="${-S / 2}" width="${S}" height="${S}" fill="${col}"/>`;
  const words = String(label).split(' '), fs = Math.max(13, S * .17);
  const lines = words.length > 1 && label.length > 7 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [label];
  lines.forEach((l, i) => o += txt(0, (i - (lines.length - 1) / 2) * fs * 1.15 + fs * .35, l, fs, '#fff', 800));
  if (masked) o += `<rect x="${-S * .44}" y="${-S * .2}" width="${S * .88}" height="${S * .4}" rx="6" fill="#0b0b12"/>`;
  return o + `</g>`;
}
ART.cubes = (s, t) => {
  const p = s.p, L = list(p.labels), n = L.length, sp = clamp(+p.spread || 0), glow = +p.glow || 0;
  const red = list(p.red), drop = list(p.drop), mask = list(p.mask), cols = +p.cols || 3, rows = Math.ceil(n / cols);
  const S = lerp(84, 150, sp); let o = '';
  if (glow > .01) o += `<ellipse cx="0" cy="0" rx="460" ry="420" fill="#ff5d6c" opacity="${.12 * glow}" filter="url(#soft)"/>`;
  L.forEach((lab, i) => {
    const rx = (i - (n - 1) / 2) * 96, gx = ((i % cols) - (cols - 1) / 2) * 300, gy = (Math.floor(i / cols) - (rows - 1) / 2) * 280;
    let x = lerp(rx, gx, easeIO(sp)) + Math.sin(t * 1.2 + i) * 6 * sp, y = lerp(0, gy, easeIO(sp)) + Math.cos(t * 1.4 + i * 2) * 8 * sp, op = 1;
    const isRed = red.includes(lab), col = glow > .5 ? (isRed ? '#ff5d6c' : '#4f9dff') : '#38c9b4';
    if (drop.includes(lab) && s.since.drop != null) { const d = Math.max(0, t - s.since.drop - i * .05); y += d * d * 1500; op = clamp(1 - d / .7); x += d * 120 * (i % 2 ? 1 : -1); }
    if (op > 0) o += cube(x, y, S, col, lab, mask.includes(lab), op);
  });
  return o;
};

ART.trash = () => `<rect x="-90" y="-200" width="180" height="200" rx="20" fill="#5a6488"/><rect x="-108" y="-224" width="216" height="34" rx="12" fill="#6e79a3"/><rect x="-30" y="-244" width="60" height="22" rx="8" fill="#6e79a3"/>` +
  [-45, 0, 45].map(x => `<rect x="${x - 8}" y="-170" width="16" height="140" rx="8" fill="#47506f"/>`).join('');

ART.crowd = (s, t) => {
  const p = s.p, n = +p.n || 12, w = +p.w || 1000, R = +p.rows || 3, ch = s.since.cheer; const pal = ['#ff6b6b', '#ffd166', '#6bd3ff', '#a78bfa', '#7cf0b0', '#ff9f68'];
  let o = '';
  for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + .5) * w / n + (r % 2) * w / n / 2, y = r * 80, k = r * 50 + i, c = pal[Math.floor(rnd(k) * 6)];
    const j = ch != null && t > ch ? -Math.abs(Math.sin((t - ch) * 8 + k)) * 30 : 0;
    o += `<g transform="translate(${x.toFixed(1)} ${(y + j).toFixed(1)})">${ch != null && t > ch ? `<line x1="-30" y1="-20" x2="-48" y2="-90" stroke="${c}" stroke-width="16" stroke-linecap="round"/><line x1="30" y1="-20" x2="48" y2="-90" stroke="${c}" stroke-width="16" stroke-linecap="round"/>` : ''}<ellipse cx="0" cy="0" rx="44" ry="34" fill="${c}"/><circle cx="0" cy="-62" r="30" fill="${shadeCol(c, -.45)}"/></g>`;
  }
  return o;
};

ART.burst = (s, t) => {
  const p = s.p, a = clamp(s.age / .35), k = .4 + .6 * easeOutBack(a), w = Math.sin(t * 30) * 2;
  let pts = ''; for (let i = 0; i < 24; i++) { const r = i % 2 ? 230 : 330, an = i / 24 * Math.PI * 2; pts += `${(Math.cos(an) * r * 1.3).toFixed(0)},${(Math.sin(an) * r * .75).toFixed(0)} `; }
  return `<g transform="scale(${k}) rotate(${w})"><polygon points="${pts}" fill="${p.col || '#ffbe46'}" stroke="#1d1430" stroke-width="10"/>${txt(0, 34, p.text || '!', +p.size || 110, '#1d1430', 800)}</g>`;
};

ART.label = (s) => { const p = s.p, fs = +p.size || 40, w = Math.max(160, String(p.text || '').length * fs * .58 + 60);
  return `<rect x="${-w / 2}" y="${-fs * .95}" width="${w}" height="${fs * 1.8}" rx="${fs * .9}" fill="${p.col || '#ffffff'}"/>${txt(0, fs * .32, p.text, fs, p.tc || '#1d2140', 800)}`; };

ART.text = (s) => { const p = s.p; return String(p.text || '').split('\\n').map((l, i) => txt(0, i * (+p.size || 70) * 1.15, l, +p.size || 70, p.col || '#fff', p.w || 800, 'middle', 'stroke="#0a0d24" stroke-width="3" paint-order="stroke"')).join(''); };

ART.island = (s, t) => { const p = s.p, w = +p.w || 380;
  return `<ellipse cx="0" cy="40" rx="${w / 2 + 30}" ry="46" fill="#bfe8ff" opacity=".25"/><path d="M ${-w / 2} 30 Q ${-w / 3} -110 0 -120 Q ${w / 3} -110 ${w / 2} 30 Z" fill="#e8c27a"/><path d="M ${-w / 2 + 40} -10 Q ${-w / 4} -120 0 -126 Q ${w / 4} -120 ${w / 2 - 40} -10 Q 0 -60 ${-w / 2 + 40} -10 Z" fill="${p.col || '#4caf6e'}"/>
  <rect x="-6" y="-260" width="12" height="150" fill="#5a3d2e"/><rect x="-110" y="-300" width="220" height="70" rx="12" fill="#fff"/>${txt(0, -252, p.label || '', 38, '#1d2140', 800)}`; };

ART.bridge = (s, t) => { const p = s.p, L = +p.len || 420, N = 12, pl = clamp(+p.planks ?? 1), gap = p.gap === 'yes', ropes = p.ropes !== 'no';
  let o = ropes ? `<path d="M ${-L / 2} -60 Q 0 ${gap ? 10 : -20} ${L / 2} -60" stroke="#8a6a4a" stroke-width="7" fill="none"/>` : '';
  for (let i = 0; i < N; i++) { const f = (i + .5) / N; if (f > pl) continue; if (gap && i >= 4 && i <= 7) continue;
    const x = -L / 2 + f * L, y = Math.sin(f * Math.PI) * 18; o += `<rect x="${x - 14}" y="${y - 8}" width="28" height="22" rx="4" fill="#a57c52"/>`; }
  if (gap) for (let i = 0; i < 3; i++) { const q = ((t * .6 + i * .33) % 1); o += `<rect x="${-30 + i * 30}" y="${20 + q * 260}" width="26" height="20" rx="4" fill="#a57c52" opacity="${1 - q}" transform="rotate(${q * 200} ${-17 + i * 30} ${30 + q * 260})"/>`; }
  return o; };

ART.group = (s, t) => { const p = s.p, n = +p.n || 5, hl = clamp(+p.hl || 0), col = p.col || '#7f8cc7';
  let o = ''; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 120, c = i === Math.floor(n / 2) && hl > 0 ? (hl > .5 ? '#ffbe46' : col) : col, b = Math.sin(t * 2 + i) * 3;
    o += `<g transform="translate(${x} ${b})"><path d="M -48 0 Q -52 -120 0 -124 Q 52 -120 48 0 Z" fill="${c}"/><circle cx="0" cy="-170" r="40" fill="${c}"/></g>`; }
  if (p.label) o += `<rect x="-200" y="-290" width="400" height="66" rx="18" fill="#fff"/>${txt(0, -245, p.label, 36, '#1d2140', 800)}`;
  return o; };

ART.cv = (s, t) => { const p = s.p, pe = clamp(+p.peel || 0), labs = list(p.layers || 'Direct identifiers,Professional info,Sensitive attributes,Inferred info'), cols = ['#ff5d6c', '#ffbe46', '#a78bfa', '#5ad6c8'];
  let o = '';
  for (let k = labs.length - 1; k >= 0; k--) { const dx = pe * (k * 40 - 60), dy = pe * (k * 150 - 230), r = pe * (k * 3 - 4);
    o += `<g transform="translate(${dx} ${dy}) rotate(${r})"><rect x="-190" y="-240" width="380" height="480" rx="18" fill="#fff" stroke="${cols[k % 4]}" stroke-width="${pe > .05 ? 10 : 0}"/>` +
      [0, 1, 2, 3, 4, 5].map(i => `<rect x="-150" y="${-180 + i * 62}" width="${i % 2 ? 220 : 300}" height="22" rx="8" fill="#d8dcef"/>`).join('') +
      (pe > .3 ? `<g opacity="${clamp((pe - .3) / .5)}"><rect x="210" y="-30" width="${labs[k].length * 21 + 40}" height="60" rx="16" fill="${cols[k % 4]}"/>${txt(230, 12, labs[k], 34, '#1d1430', 800, 'start')}</g>` : '') + `</g>`; }
  if (pe < .05) o += txt(0, -200, 'CV', 48, '#1d2140', 800);
  return o; };

ART.clipboard = (s, t) => { const p = s.p, items = String(p.items || '').split(';').filter(Boolean), ck = +p.checked || 0, h = 150 + items.length * 64;
  let o = `<rect x="-250" y="${-h / 2}" width="500" height="${h}" rx="22" fill="#a0744f"/><rect x="-224" y="${-h / 2 + 40}" width="448" height="${h - 64}" rx="12" fill="#fff"/><rect x="-80" y="${-h / 2 - 20}" width="160" height="56" rx="14" fill="#5a6488"/>`;
  o += txt(0, -h / 2 + 96, p.title || 'GDPR', 40, '#1d2140', 800);
  items.forEach((it, i) => { const y = -h / 2 + 150 + i * 64, done = ck >= i + 1, cur = !done && ck > i - .01 && ck < i + 1;
    o += `<rect x="-200" y="${y - 20}" width="34" height="34" rx="8" fill="none" stroke="#1d2140" stroke-width="4"/>${done ? `<path d="M -194 ${y - 2} l 10 12 l 22 -26" stroke="#2ec27e" stroke-width="7" fill="none"/>` : ''}` +
      (cur ? `<rect x="-150" y="${y - 30}" width="360" height="50" rx="10" fill="#ffe08a"/>` : '') + txt(-148, y + 8, it, 30, '#1d2140', done ? 700 : 600, 'start'); });
  return o; };

ART.coffee = (s, t) => `<rect x="-90" y="-320" width="180" height="320" rx="18" fill="#5a6488"/><rect x="-70" y="-290" width="140" height="80" rx="10" fill="#1d2140"/><circle cx="-30" cy="-250" r="10" fill="#5af0d0"/><circle cx="10" cy="-250" r="10" fill="#ffbe46"/>
  <rect x="-50" y="-170" width="100" height="16" fill="#3d4566"/><path d="M -36 -120 L 36 -120 L 30 -40 L -30 -40 Z" fill="#fff"/>` +
  [0, 1, 2].map(i => { const q = (t * .5 + i / 3) % 1; return `<path d="M ${-14 + i * 14} ${-130 - q * 60} q 8 -14 0 -28" stroke="#fff" stroke-width="5" fill="none" opacity="${.6 * (1 - q)}"/>`; }).join('');

ART.glow = (s) => `<circle r="${+s.p.r || 200}" fill="${s.p.col || '#ffbe46'}" opacity="${+s.p.a || .35}" filter="url(#soft)"/>`;

ART.arrow = (s, t) => { const p = s.p, dx = +p.dx || 200, dy = +p.dy || 0, a = clamp(s.age / .5), L = Math.hypot(dx, dy), an = Math.atan2(dy, dx) * 180 / Math.PI;
  return `<g transform="rotate(${an})"><line x1="0" y1="0" x2="${L * a}" y2="0" stroke="${p.col || '#fff'}" stroke-width="12" stroke-linecap="round"/>${a > .95 ? `<path d="M ${L - 34} -24 L ${L} 0 L ${L - 34} 24" stroke="${p.col || '#fff'}" stroke-width="12" fill="none" stroke-linecap="round"/>` : ''}</g>`; };

ART.lock = (s, t) => { const p = s.p, open = clamp(+p.open || 0), col = p.col || '#ffbe46';
  return `<path d="M -60 -60 L -60 -120 Q -60 -190 0 -190 Q 60 -190 60 -120 L 60 ${-60 - open * 70}" transform="translate(0 ${-open * 40})" stroke="#c9cfe3" stroke-width="26" fill="none"/><rect x="-100" y="-80" width="200" height="170" rx="26" fill="${col}"/><circle cx="0" cy="-10" r="20" fill="#1d1430"/><rect x="-8" y="0" width="16" height="44" rx="6" fill="#1d1430"/>`; };

ART.key = (s, t) => { const col = s.p.col || '#ffbe46';
  return `<circle cx="-70" cy="0" r="48" fill="none" stroke="${col}" stroke-width="24"/><rect x="-26" y="-12" width="180" height="24" rx="8" fill="${col}"/><rect x="100" y="0" width="22" height="46" fill="${col}"/><rect x="136" y="0" width="18" height="34" fill="${col}"/>`; };

ART.db = (s, t) => { const p = s.p, col = p.col || '#5ad6c8', w = +p.w || 240, d = shadeCol(col, -.3);
  let o = `<rect x="${-w / 2}" y="-140" width="${w}" height="240" fill="${d}"/><ellipse cx="0" cy="100" rx="${w / 2}" ry="40" fill="${d}"/>`;
  for (const y of [-60, 20]) o += `<path d="M ${-w / 2} ${y} Q 0 ${y + 80} ${w / 2} ${y}" stroke="${col}" stroke-width="6" fill="none"/>`;
  o += `<ellipse cx="0" cy="-140" rx="${w / 2}" ry="40" fill="${col}"/>`;
  if (p.label) o += txt(0, 190, p.label, 38, '#fff', 800);
  if (p.boom) { const q = clamp((t - (s.since.boom ?? 1e9)) / 1); if (q > 0) for (let i = 0; i < 14; i++) { const an = i / 14 * 6.28; o += `<rect x="${Math.cos(an) * q * 380 - 20}" y="${Math.sin(an) * q * 380 - 20}" width="40" height="40" fill="${col}" opacity="${1 - q}" transform="rotate(${q * 300})"/>`; } }
  return o; };

ART.title = (s, t) => { const p = s.p, a = clamp(s.age / .6);
  return `<g opacity="${a}">${p.kicker ? txt(0, -120, p.kicker, 44, '#ffbe46', 800) : ''}${String(p.text || '').split('\\n').map((l, i) => txt(0, i * 110, l, 96, '#fff', 800)).join('')}</g>`; };
