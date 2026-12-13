// ===== Элдмир: ядро симуляции (без рендера) =====
const KW = 112, BIG = 240; let W = BIG, H = BIG, N = W * H; // королевство строится на сетке KW и вкладывается в северо-западный угол большого мира
const T = { WATER: 0, GRASS: 1, FOREST: 2, ROAD: 3, FIELD: 4, ROCK: 5, BUILD: 6, SQUARE: 7, BRIDGE: 8, PASTURE: 9, YARD: 10, GRAVE: 11, WALL: 12, MARSH: 13, SAND: 14, SNOW: 15, HEATH: 16 };
const DAY = 1440, YEARD = 28, Y0 = 1247;
const SPEED = 0.6; // тайлов за игровую минуту

function rng(S) { let t = (S.rs = (S.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (S, a, b) => a + Math.floor(rng(S) * (b - a + 1));
const pick = (S, arr) => arr[Math.floor(rng(S) * arr.length)];
function hash2(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s) { return vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.15; }
const idx = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

// ---------- поиск пути ----------
const _g = new Float32Array(N), _from = new Int32Array(N), _st = new Uint32Array(N), _cl = new Uint32Array(N); let _gen = 1;
const hp = [], hf = [];
function hpush(n, f) { let i = hp.length; hp.push(n); hf.push(f); while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hp[i] = hp[p]; hf[i] = hf[p]; i = p; } hp[i] = n; hf[i] = f; }
function hpop() { const n = hp[0]; const ln = hp.pop(), lf = hf.pop(); const L = hp.length; if (L > 0) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && hf[c + 1] < hf[c]) c++; if (hf[c] >= lf) break; hp[i] = hp[c]; hf[i] = hf[c]; i = c; } hp[i] = ln; hf[i] = lf; } return n; }
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
//             WATER GRASS FOREST ROAD FIELD ROCK BUILD SQUARE BRIDGE PASTURE YARD GRAVE WALL
const WALKC = [0, 1.7, 2.6, 1, 2.3, 0, 0, 1, 1, 1.7, 1, 1.7, 0, 4.5, 2.2, 3.4, 1.9];
const ROADC = [0, 1, 1.4, 0.45, 40, 0, 0, 0.45, 0.45, 40, 0.6, 40, 0, 6, 1.6, 3, 1.3];
function findPath(S, sx, sy, tx, ty, mode) {
  if (!inb(tx, ty) || !inb(sx, sy)) return null;
  const tt = S.tt, th = S.th, C = mode ? ROADC : WALKC; const goal = idx(tx, ty), start = idx(sx, sy);
  if (C[tt[goal]] === 0) return null; if (start === goal) return [];
  _gen++; hp.length = 0; hf.length = 0; _g[start] = 0; _st[start] = _gen; _from[start] = -1; hpush(start, 0);
  while (hp.length) {
    const c = hpop(); if (c === goal) break; if (_cl[c] === _gen) continue; _cl[c] = _gen;
    const cx = c % W, cy = (c / W) | 0;
    for (let d = 0; d < 8; d++) {
      const nx = cx + DX[d], ny = cy + DY[d]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const n = ny * W + nx; const k = C[tt[n]]; if (k === 0 || _cl[n] === _gen) continue;
      if (d > 3) { if (C[tt[cy * W + nx]] === 0 || C[tt[ny * W + cx]] === 0) continue; }
      let step = k * (d > 3 ? 1.414 : 1); if (mode) { step += Math.abs(th[n] - th[c]) * 1.5; if (d > 3) step += 0.6; }
      const g = _g[c] + step;
      if (_st[n] !== _gen || g < _g[n]) { _g[n] = g; _st[n] = _gen; _from[n] = c; const h = Math.max(Math.abs(nx - tx), Math.abs(ny - ty)) * (mode ? 0.45 : 1); hpush(n, g + h); }
    }
  }
  if (_st[goal] !== _gen) return null; const out = []; let c = goal; while (c !== start && c !== -1) { out.push(c); c = _from[c]; } out.reverse(); return out;
}
function computeReach(S) {
  const r = S.reach = new Uint8Array(N); const st = [idx(41, 54)]; r[st[0]] = 1;
  while (st.length) { const c = st.pop(); const cx = c % W, cy = (c / W) | 0; for (let d = 0; d < 4; d++) { const nx = cx + DX[d], ny = cy + DY[d]; if (!inb(nx, ny)) continue; const n = idx(nx, ny); if (r[n] || WALKC[S.tt[n]] === 0) continue; r[n] = 1; st.push(n); } }
}

// ---------- постройки ----------
function addB(S, type, x, y, w, h, side, sett, name) {
  const b = { id: S.blds.length, type, x, y, w, h, side, sett, name: name || '', hh: -1 };
  if (side === 'S') { b.dx = x + (w >> 1); b.dy = y + h; } else if (side === 'N') { b.dx = x + (w >> 1); b.dy = y - 1; } else if (side === 'E') { b.dx = x + w; b.dy = y + (h >> 1); } else { b.dx = x - 1; b.dy = y + (h >> 1); }
  const lv = S.th[idx(b.dx, b.dy)];
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { S.tt[idx(i, j)] = T.BUILD; S.th[idx(i, j)] = lv; }
  const dt = S.tt[idx(b.dx, b.dy)]; if (dt === T.GRASS || dt === T.FOREST) S.tt[idx(b.dx, b.dy)] = T.ROAD;
  S.blds.push(b); return b;
}
function freeRect(S, x, y, w, h, mg) { for (let j = y - mg; j < y + h + mg; j++) for (let i = x - mg; i < x + w + mg; i++) { if (!inb(i, j)) return false; const t = S.tt[idx(i, j)]; if (t !== T.GRASS && t !== T.FOREST) return false; } return true; }
function placeNear(S, cx, cy, w, h, r0, r1, mg) {
  const a0 = rng(S) * 6.283;
  for (let r = r0; r <= r1; r++) { const n = 8 + r * 3; for (let k = 0; k < n; k++) { const an = a0 + k * 6.283 / n + r * 0.7; const x = Math.round(cx + Math.cos(an) * r - w / 2), y = Math.round(cy + Math.sin(an) * r - h / 2); if (x < 2 || y < 2 || x + w > W - 2 || y + h > H - 2) continue; if (freeRect(S, x, y, w, h, mg)) return [x, y]; } }
  return null;
}
function sideTo(x, y, w, h, cx, cy) { const dx = cx - (x + w / 2), dy = cy - (y + h / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : (dy > 0 ? 'S' : 'N'); }
function carve(S, x1, y1, x2, y2) { const p = findPath(S, x1, y1, x2, y2, 1); if (!p) return false; p.unshift(idx(x1, y1)); for (const c of p) { const t = S.tt[c]; if (t === T.GRASS || t === T.FOREST) S.tt[c] = T.ROAD; } return true; }
function placeHouse(S, sett, type, name, r0, r1) {
  const st = S.setts[sett]; const p = placeNear(S, st.cx, st.cy, 3, 3, r0 || 3, r1 || 15, 1); if (!p) return null;
  const b = addB(S, type, p[0], p[1], 3, 3, sideTo(p[0], p[1], 3, 3, st.cx, st.cy), sett, name);
  carve(S, b.dx, b.dy, st.cx, st.cy); return b;
}
function placeField(S, cx, cy, hh, r0, r1, big) {
  const horiz = rng(S) < 0.5; const w = big ? (horiz ? 9 : 6) : (horiz ? 6 : 6), h = big ? (horiz ? 6 : 9) : 6;
  const p = placeNear(S, cx, cy, w, h, r0, r1, 0); if (!p) return null;
  const lv = S.th[idx(p[0], p[1])];
  for (let j = p[1]; j < p[1] + h; j++) for (let i = p[0]; i < p[0] + w; i++) { S.tt[idx(i, j)] = T.FIELD; S.th[idx(i, j)] = Math.max(0, lv); }
  const f = { id: S.fields.length, x: p[0], y: p[1], w, h, hh, sx: big ? w === 9 : rng(S) < 0.5, work: 0, left: 1, dem: hh < 0 }; S.fields.push(f); return f;
}

// ---------- генерация мира ----------
function genWorld(S) {
  const s = S.seed; const tt = S.tt = new Uint8Array(N), th = S.th = new Int8Array(N);
  S.blds = []; S.fields = []; S.setts = []; S.spots = {};
  const riverX = y => 74 + 9 * Math.sin(y * 0.06 + 1) + 4 * Math.sin(y * 0.17 + (s % 7));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = fbm(x / 22, y / 22, s); let lvl = e > 0.6 ? 2 : e < 0.36 ? 0 : 1, t = T.GRASS;
    const m = (22 - y) / 22 + (fbm(x / 14, y / 14, s + 31) - 0.5) * 1.2 + Math.max(0, (12 - x) / 40) + Math.max(0, (x - 100) / 40);
    if (m > 0.55) { t = T.ROCK; lvl = 3 + Math.min(7, Math.floor((m - 0.55) * 14)); } else if (m > 0.3) lvl = m > 0.42 ? 3 : 2;
    const rx = riverX(y), rw = 1.6 + vnoise(y / 9, 3, s) * 1.2; if (Math.abs(x + 0.5 - rx) < rw) { t = T.WATER; lvl = -1; }
    const pd = Math.hypot(x - 17, y - 86) + (vnoise(x / 3, y / 3, s + 5) - 0.5) * 2.5; if (pd < 4.3) { t = T.WATER; lvl = -1; }
    tt[idx(x, y)] = t; th[idx(x, y)] = lvl;
  }
  // замковый холм
  for (let y = 16; y <= 42; y++) for (let x = 26; x <= 54; x++) {
    const dxo = Math.max(0, 31 - x, x - 49), dyo = Math.max(0, 21 - y, y - 37), d = Math.max(dxo, dyo); if (d > 3) continue; const i = idx(x, y);
    if (tt[i] === T.WATER) continue; if (d === 0) { tt[i] = T.GRASS; th[i] = 4; } else { if (tt[i] === T.ROCK && th[i] > 4) continue; tt[i] = T.GRASS; th[i] = Math.max(1, 4 - d); }
  }
  for (let y = 22; y <= 36; y++) for (let x = 32; x <= 48; x++) { const edge = x === 32 || x === 48 || y === 22 || y === 36; tt[idx(x, y)] = edge ? T.WALL : T.YARD; }
  tt[idx(40, 36)] = T.ROAD;
  // город: ровная площадка
  for (let y = 43; y <= 63; y++) for (let x = 29; x <= 57; x++) { const i = idx(x, y); if (tt[i] !== T.WATER) { tt[i] = T.GRASS; th[i] = 1; } }
  for (let y = 50; y <= 56; y++) for (let x = 38; x <= 45; x++) tt[idx(x, y)] = T.SQUARE;
  // мост
  const by = 55; let bx1 = -1, bx2 = -1; for (let x = 50; x < W - 4; x++) { if (tt[idx(x, by)] === T.WATER) { if (bx1 < 0) bx1 = x; bx2 = x; } else if (bx1 >= 0 && x > bx2 + 3) break; }
  for (let x = bx1; x <= bx2; x++) { tt[idx(x, by)] = T.BRIDGE; th[idx(x, by)] = 1; }
  for (let x = bx1 - 2; x <= bx2 + 2; x++) if (tt[idx(x, by)] !== T.BRIDGE && tt[idx(x, by)] !== T.WATER) th[idx(x, by)] = 1;
  S.bridge = { x1: bx1, x2: bx2, y: by };
  const ex = Math.min(W - 16, bx2 + 12);
  const defs = [['Замок Элдхолм', 40, 32], ['Торнбридж', 41, 54], ['Уэстли', 20, 67], ['Саутмид', 44, 85], ['Милфорд', ex, 58], ['Хартвуд', 15, 39]];
  defs.forEach((d, i) => S.setts.push({ id: i, name: d[0], cx: d[1], cy: d[2] }));
  // расчистка под деревни
  for (let k = 2; k < 6; k++) { const st = S.setts[k]; const lv = Math.max(0, Math.min(2, th[idx(st.cx, st.cy)])); for (let y = st.cy - 7; y <= st.cy + 7; y++) for (let x = st.cx - 7; x <= st.cx + 7; x++) { if (!inb(x, y)) continue; const i = idx(x, y); if (tt[i] === T.WATER) continue; if (Math.hypot(x - st.cx, y - st.cy) < 7.5) { tt[i] = T.GRASS; th[i] = lv; } } tt[idx(st.cx, st.cy)] = T.ROAD; }
  // замок и город — фиксированная планировка
  const B = (type, x, y, w, h, side, sett, name) => addB(S, type, x, y, w, h, side, sett, name);
  S.keep = B('keep', 38, 24, 5, 5, 'S', 0, 'Донжон').id;
  S.barracks = B('barracks', 34, 30, 4, 3, 'E', 0, 'Казарма').id;
  S.granaryB = B('granary', 43, 30, 4, 3, 'W', 0, 'Королевский амбар').id;
  S.churchB = B('church', 48, 50, 7, 4, 'W', 1, 'Церковь св. Освальда').id;
  S.rectory = B('townhouse', 50, 45, 3, 3, 'S', 1, 'Дом священника').id;
  S.tavern = B('tavern', 33, 51, 4, 4, 'E', 1, 'Таверна «Три колоса»').id;
  S.smithy = B('smithy', 38, 58, 3, 3, 'N', 1, 'Кузница').id;
  S.bakery = B('bakery', 42, 58, 3, 3, 'N', 1, 'Пекарня').id;
  const m1 = B('townhouse', 36, 46, 3, 3, 'S', 1, 'Дом купца').id, m2 = B('townhouse', 42, 46, 3, 3, 'S', 1, 'Дом купца').id;
  const stw = B('townhouse', 32, 46, 3, 3, 'S', 1, 'Дом сенешаля').id;
  for (let y = 57; y <= 61; y++) for (let x = 49; x <= 55; x++) if (tt[idx(x, y)] === T.GRASS) tt[idx(x, y)] = T.GRAVE;
  S.grave = { x: 49, y: 57, w: 7, h: 5 }; S.graves = 0;
  // колодцы
  const wells = [B('well', 41, 53, 1, 1, 'S', 1, 'Колодец')];
  for (let k = 2; k < 6; k++) { const st = S.setts[k]; wells.push(B('well', st.cx + 1, st.cy - 2, 1, 1, 'S', k, 'Колодец')); }
  S.setts[0].well = [41, 54]; S.setts[1].well = [41, 54]; for (let k = 2; k < 6; k++) S.setts[k].well = [wells[k - 1].dx, wells[k - 1].dy];
  // мельница у реки
  let mx = -1; for (let x = 50; x < W; x++) if (tt[idx(x, 66)] === T.WATER) { mx = x; break; }
  let mpos = null; for (let k = 3; k < 9 && !mpos; k++) if (freeRect(S, mx - k, 65, 3, 3, 1)) mpos = [mx - k, 65];
  if (!mpos) mpos = placeNear(S, mx - 6, 66, 3, 3, 0, 10, 1);
  S.mill = B('mill', mpos[0], mpos[1], 3, 3, 'W', 1, 'Водяная мельница').id;
  // лес
  const fb = (x, y) => 0.26 * Math.exp(-Math.hypot(x - 12, y - 34) / 18) + 0.22 * Math.exp(-Math.hypot(x - 92, y - 92) / 20) + 0.16 * Math.exp(-Math.hypot(x - 96, y - 28) / 16) + 0.14 * Math.exp(-Math.hypot(x - 70, y - 100) / 14);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = idx(x, y); if (tt[i] !== T.GRASS) continue;
    if (x >= 28 && x <= 58 && y >= 15 && y <= 64) continue;
    let near = false; for (let k = 2; k < 6; k++) if (Math.hypot(x - S.setts[k].cx, y - S.setts[k].cy) < (k === 5 ? 5 : 8)) near = true; if (near) continue;
    if (fbm(x / 10, y / 10, s + 5) + fb(x, y) > 0.62) tt[i] = T.FOREST;
  }
  // дороги
  const st = S.setts; const R = (a, b, c, d) => carve(S, a, b, c, d);
  R(40, 37, 40, 49); R(37, 53, st[2].cx, st[2].cy); R(41, 57, st[3].cx, st[3].cy); R(46, 55, bx1 - 1, by); R(bx2 + 1, by, st[4].cx, st[4].cy);
  R(st[2].cx, st[2].cy, st[5].cx, st[5].cy); R(st[3].cx, st[3].cy, 44, H - 1); R(st[4].cx, st[4].cy, W - 1, 60); R(st[2].cx, st[2].cy, 0, 70);
  S.edges = [[44, H - 1], [W - 1, 60], [0, 70]];
  for (const b of S.blds) if (b.sett === 1 && b.type !== 'well') carve(S, b.dx, b.dy, 41, 54);
  // королевские поля (домен)
  S.demesne = []; for (let k = 0; k < 3; k++) { const f = placeField(S, 22, 47, -1, 0, 16, true); if (f) S.demesne.push(f.id); }
  // пастбище
  const pp = placeNear(S, st[2].cx - 8, st[2].cy - 6, 9, 6, 0, 14, 0);
  if (pp) { for (let j = pp[1]; j < pp[1] + 6; j++) for (let i = pp[0]; i < pp[0] + 9; i++) tt[idx(i, j)] = T.PASTURE; S.pasture = { x: pp[0], y: pp[1], w: 9, h: 6 }; } else S.pasture = { x: st[2].cx - 3, y: st[2].cy - 3, w: 3, h: 3 };
}

function buildSpots(S) {
  computeReach(S); const tt = S.tt, r = S.reach; const sp = S.spots = { wood: [], fish: [], yard: [], church: [], square: [], gate: [[39, 37], [41, 37]], stall: [[39, 51], [44, 51], [39, 55], [44, 55]] };
  const camp = S.setts[5], east = S.setts[4];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = idx(x, y); if (!r[i]) continue; const t = tt[i];
    if (t === T.FOREST && Math.hypot(x - camp.cx, y - camp.cy) < 18 && hash2(x, y, 3) < 0.3) sp.wood.push([x, y]);
    if (t !== T.BRIDGE && t !== T.FIELD && (tt[i + 1] === T.WATER || tt[i - 1] === T.WATER || tt[i + W] === T.WATER || tt[i - W] === T.WATER)) { if ((Math.hypot(x - east.cx, y - east.cy) < 24 || Math.hypot(x - 17, y - 86) < 9) && hash2(x, y, 9) < 0.5) sp.fish.push([x, y]); }
    if (t === T.YARD && y >= 29) sp.yard.push([x, y]);
    if (t === T.SQUARE) sp.square.push([x, y]);
  }
  for (let y = 47; y <= 56; y++) for (let x = 44; x <= 47; x++) if (r[idx(x, y)] && WALKC[tt[idx(x, y)]] > 0) sp.church.push([x, y]);
  if (!sp.wood.length) sp.wood.push([camp.cx, camp.cy]); if (!sp.fish.length) sp.fish.push([east.cx, east.cy]);
  for (const st of S.setts) {
    st.gather = []; for (let y = st.cy - 3; y <= st.cy + 3; y++) for (let x = st.cx - 3; x <= st.cx + 3; x++) if (inb(x, y) && r[idx(x, y)] && WALKC[tt[idx(x, y)]] > 0 && tt[idx(x, y)] !== T.FIELD) st.gather.push([x, y]);
    if (!st.gather.length) st.gather.push([st.cx, st.cy]);
    let best = null, bd = 30; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = idx(x, y); if (!r[i] || tt[i] === T.BRIDGE) continue; if (tt[i + 1] === T.WATER || tt[i - 1] === T.WATER || tt[i + W] === T.WATER || tt[i - W] === T.WATER) { const d = Math.hypot(x - st.cx, y - st.cy); if (d < bd) { bd = d; best = [x, y]; } } }
    st.wash = best;
  }
  S.setts[0].gather = sp.yard.length ? sp.yard : S.setts[0].gather;
  S.setts[1].gather = sp.square;
  S.routes = { town: [[40, 38], [40, 49], [44, 53], [46, 55], [S.bridge.x1 - 1, S.bridge.y], [41, 57], [38, 53], [40, 49]], far: [[40, 49], [S.setts[2].cx, S.setts[2].cy], [S.setts[3].cx, S.setts[3].cy], [41, 57], [S.setts[4].cx, S.setts[4].cy], [46, 55]] };
}

// ---------- большой мир: дикие земли вокруг королевства ----------
function genWild(S) {
  const s = S.seed, kt = S.tt, kh = S.th; W = H = BIG; N = W * H;
  const tt = S.tt = new Uint8Array(N).fill(T.GRASS), th = S.th = new Int8Array(N).fill(1);
  for (let y = 0; y < KW; y++) for (let x = 0; x < KW; x++) { tt[y * W + x] = kt[y * KW + x]; th[y * W + x] = kh[y * KW + x]; }
  const wild = (x, y) => x >= KW || y >= KW, riverX = y => 74 + 9 * Math.sin(y * 0.06 + 1) + 4 * Math.sin(y * 0.17 + (s % 7));
  const elev = (x, y) => {
    const base = fbm(x / 44, y / 44, s + 101), r = 1 - Math.abs(fbm(x / 34, y / 34, s + 113) * 2 - 1), east = Math.max(0, Math.min(1, (x - 140) / 70)), north = Math.max(0, (60 - y) / 60) * (x > 120 ? 1 : 0);
    let e = base * 0.42 + r * r * (0.16 + east * 0.5 + north * 0.25) + east * 0.12;
    e -= 0.3 * Math.exp(-Math.abs(x - riverX(y)) / 13) * (y > 96 ? 1 : 0); e -= Math.max(0, 1 - Math.hypot(BIG - x, BIG - y) / 95) * 0.6; return e;
  };
  const moist = (x, y) => fbm(x / 36, y / 36, s + 127);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!wild(x, y)) continue; const i = y * W + x, e = elev(x, y), m = moist(x, y), n = hash2(x, y, s + 3);
    let lvl = Math.floor(e * 17); if (lvl >= 5) lvl = 5 + Math.floor((lvl - 5) / 3) * 3 + (fbm(x / 5, y / 5, s + 61) > 0.6 ? 1 : 0); lvl = Math.max(0, Math.min(15, lvl));
    const d = Math.max(x - (KW - 1), y - (KW - 1)), b = Math.min(1, d / 9), kl = kh[Math.min(y, KW - 1) * KW + Math.min(x, KW - 1)]; lvl = Math.round(Math.max(0, kl) + (lvl - Math.max(0, kl)) * b);
    let t = T.GRASS; const sea = Math.hypot(BIG - x, BIG - y) + (fbm(x / 12, y / 12, s + 9) - 0.5) * 22;
    if (sea < 62) { t = T.WATER; lvl = -1; } else if (sea < 68) { t = T.SAND; lvl = 0; }
    else if (lvl >= 12) t = T.SNOW; else if (lvl >= 8) t = n < 0.22 && m > 0.5 ? T.FOREST : T.ROCK;
    else if (lvl >= 5) t = m > 0.5 ? T.FOREST : m < 0.34 ? T.HEATH : fbm(x / 9, y / 9, s + 5) > 0.56 ? T.FOREST : T.GRASS;
    else if (m > 0.55 && lvl <= 2 && d > 6) { t = vnoise(x / 3.2, y / 3.2, s + 41) > 0.7 ? T.WATER : T.MARSH; lvl = t === T.WATER ? 0 : Math.min(lvl, 1); }
    else if (m > 0.5) t = T.FOREST; else if (m > 0.3 && fbm(x / 9, y / 9, s + 5) > 0.55) t = T.FOREST;
    const rx = riverX(y), rw = 1.7 + vnoise(y / 9, 3, s) * 1.3 + Math.max(0, (y - 150) / 60); if (y >= KW - 1 && Math.abs(x + 0.5 - rx) < rw) { t = T.WATER; lvl = -1; } else if (y >= KW && Math.abs(x + 0.5 - rx) < rw + 1.2 && lvl <= 1) t = T.SAND;
    tt[i] = t; th[i] = lvl;
  }
  // горные реки: текут вниз к большой реке или к морю, прорезают ущелья, на уступах — водопады
  const falls = [], own = new Uint8Array(N); let made = 0;
  const goal = (x, y) => Math.min(Math.abs(x - riverX(y)) + (y < KW ? 60 : 0), Math.hypot(BIG - x, BIG - y) - 60);
  for (let k = 0; k < 160 && made < 10; k++) {
    let x = KW + 8 + Math.floor(hash2(k, 1, s + 201) * (BIG - KW - 16)), y = 6 + Math.floor(hash2(k, 2, s + 201) * (BIG - 12)); if (!wild(x, y) || th[y * W + x] < 9 || tt[y * W + x] === T.WATER) continue;
    let cur = th[y * W + x], px = x, py = y; made++; const id = made;
    for (let step = 0; step < 760; step++) {
      const i = y * W + x; if (tt[i] === T.WATER && own[i] !== id) { if (cur - th[i] >= 2) falls.push([px, py, x, y, cur, th[i]]); break; }
      if (th[i] < cur) { if (cur - th[i] >= 2 && step > 0) falls.push([px, py, x, y, cur, th[i]]); cur = th[i]; } tt[i] = T.WATER; th[i] = cur; own[i] = id;
      if (step % 2 === 1) { const j = px === x ? i + 1 : i + W; if (j < N && tt[j] !== T.WATER && th[j] >= cur && wild(j % W, (j / W) | 0)) { tt[j] = T.WATER; th[j] = cur; own[j] = id; } }
      let bx = -1, by = -1, be = 1e9; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1 || !wild(nx, ny) || own[ny * W + nx] === id) continue; const e = elev(nx, ny) + goal(nx, ny) * 0.0042 + hash2(nx, ny, s + 77) * 0.015 + (nx === x + (x - px) && ny === y + (y - py) ? -0.006 : 0); if (e < be) { be = e; bx = nx; by = ny; } }
      if (bx < 0) break; px = x; py = y; x = bx; y = by;
    }
  }
  S.falls = falls;
  // песок у воды
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!wild(x, y) || th[i] > 1 || (tt[i] !== T.GRASS && tt[i] !== T.FOREST)) continue; if ((tt[i - 1] === T.WATER && th[i - 1] <= 0) || (tt[i + 1] === T.WATER && th[i + 1] <= 0) || (tt[i - W] === T.WATER && th[i - W] <= 0) || (tt[i + W] === T.WATER && th[i + W] <= 0)) tt[i] = T.SAND; }
  // тракты уходят за край карты
  const road = (x, y) => { const i = y * W + x; if (tt[i] === T.WATER) { tt[i] = T.BRIDGE; th[i] = Math.max(th[i], 0); } else { tt[i] = T.ROAD; if (th[i] > 6) th[i] = 6; } for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < N && tt[j] !== T.WATER && tt[j] !== T.ROAD && tt[j] !== T.BRIDGE && wild(j % W, (j / W) | 0)) { if (th[j] > 7) th[j] = 7; if (tt[j] === T.SNOW) tt[j] = T.ROCK; } };
  for (let y = KW; y < H; y++) road(44 + Math.round(Math.sin(y / 17) * 3), y); for (let x = KW; x < W; x++) road(x, 60 + Math.round(Math.sin(x / 15) * 3));
  for (const a of S.agents) { a.path = null; if (a.act === 'walk') { a.act = 'idle'; a.until = S.t; } }
  computeReach(S);
}
