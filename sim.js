(function(root){'use strict';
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
// ---------- имена и слова ----------
const NM = ['Джон', 'Уильям', 'Роберт', 'Ричард', 'Томас', 'Генри', 'Хью', 'Уолтер', 'Роджер', 'Джеффри', 'Гилберт', 'Саймон', 'Адам', 'Николас', 'Питер', 'Ральф', 'Стивен', 'Алан', 'Мартин', 'Освальд', 'Лоренс', 'Осберт', 'Гай', 'Майлз', 'Эдвард', 'Филип', 'Реджинальд', 'Годвин', 'Эльфрик', 'Бертрам'];
const NF = ['Агнес', 'Матильда', 'Алиса', 'Джоан', 'Эмма', 'Изабелла', 'Марджери', 'Сесилия', 'Беатрис', 'Мод', 'Юлиана', 'Кристина', 'Роза', 'Авис', 'Эдит', 'Летиция', 'Сибилла', 'Милдред', 'Кэтрин', 'Маргарет', 'Аннора', 'Идония', 'Гунильда', 'Эла', 'Фелиция', 'Хавиза'];
const SUR = ['Картер', 'Фуллер', 'Хейворд', 'Тэтчер', 'Вебстер', 'Палмер', 'Аткин', 'Додд', 'Грин', 'Браун', 'Уайт', 'Рид', 'Хилл', 'Вуд', 'Брук', 'Форд', 'Нортон', 'Саттон', 'Кембл', 'Марш', 'Эш', 'Торн', 'Хоук', 'Литтл', 'Лонг', 'Янг', 'Гуд', 'Бонд', 'Фримен', 'Ньюман', 'Пейдж', 'Райт', 'Тёрнер', 'Чапмен', 'Дайер', 'Глоувер', 'Хоббс', 'Уэбб', 'Пирс', 'Локк', 'Барроу', 'Кроу', 'Финч', 'Холт', 'Нэш', 'Прайор', 'Сэйер', 'Тодд', 'Уорд', 'Фокс', 'Белл', 'Дин'];
const FROM = ['Норвича', 'Линкольна', 'Йорка', 'Винчестера', 'Бристоля', 'Честера', 'Кентербери', 'Дарема'];
const REALMS = ['Нортумбрии', 'Бретани', 'Наварры', 'Фландрии', 'Арагона'];
const TRAITS = { hard: ['трудяга', 'труженица'], pious: ['набожный', 'набожная'], merry: ['весельчак', 'хохотушка'], grumpy: ['ворчун', 'ворчунья'], kind: ['добряк', 'добрая душа'], greedy: ['прижимист', 'прижимиста'], dreamer: ['мечтатель', 'мечтательница'], brave: ['смельчак', 'бойкая'], shy: ['тихоня', 'тихоня'] };
const TKEYS = Object.keys(TRAITS);
const ROLE = { king: ['король', 'королева'], queen: ['королева', 'королева'], prince: ['принц', 'принцесса'], princess: ['принц', 'принцесса'], steward: ['сенешаль', 'сенешаль'], knight: ['рыцарь', 'рыцарь'], guard: ['стражник', 'стражница'], priest: ['священник', 'священник'], smith: ['кузнец', 'хозяйка кузни'], baker: ['пекарь', 'булочница'], miller: ['мельник', 'мельничиха'], innkeeper: ['трактирщик', 'трактирщица'], merchant: ['купец', 'купчиха'], minstrel: ['менестрель', 'менестрель'], farmer: ['крестьянин', 'крестьянка'], woodcutter: ['дровосек', 'дровосек'], fisher: ['рыбак', 'рыбачка'], shepherd: ['пастух', 'пастушка'] };
const SHOP = { smith: 1, baker: 1, miller: 1, innkeeper: 1, merchant: 1 };
const SEASONS = ['Весна', 'Лето', 'Осень', 'Зима'];
const WDAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота · торг', 'воскресенье'];

const INDECL = /[иуюеэо]$/;
function gen(n) { if (/а$/.test(n)) return n.slice(0, -1) + (/[гкхжчшщ]а$/.test(n) ? 'и' : 'ы'); if (/я$/.test(n)) return n.slice(0, -1) + 'и'; if (/й$/.test(n)) return n.slice(0, -1) + 'я'; return n; }
function genM(n) { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'я'; if (/[ая]$/.test(n)) return gen(n); return n + 'а'; }
function nameGen(a) { return a.sex === 'm' ? genM(a.name) : (/[ая]$/.test(a.name) ? gen(a.name) : a.name); }
function nameAcc(a) { if (a.sex === 'm') return genM(a.name); if (/а$/.test(a.name)) return a.name.slice(0, -1) + 'у'; if (/я$/.test(a.name)) return a.name.slice(0, -1) + 'ю'; return a.name; }
function nameIns(a) { const n = a.name; if (a.sex === 'm') { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'ем'; return n + 'ом'; } if (/а$/.test(n)) return n.slice(0, -1) + 'ой'; if (/я$/.test(n)) return n.slice(0, -1) + 'ей'; return n; }
function nameDat(a) { const n = a.name; if (a.sex === 'm') { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'ю'; return n + 'у'; } if (/ия$/.test(n)) return n.slice(0, -1) + 'и'; if (/[ая]$/.test(n)) return n.slice(0, -1) + 'е'; return n; }
const G = (a, m, f) => a.sex === 'm' ? m : f;
function title(a) { return a.role === 'king' ? G(a, 'король ', 'королева ') : a.role === 'queen' ? 'королева ' : (a.role === 'prince' || a.role === 'princess') ? G(a, 'принц ', 'принцесса ') : (a.role === 'knight' || a.role === 'steward') ? 'сэр ' : a.role === 'priest' ? 'отец ' : ''; }
function full(a) { const t = title(a); return t + a.name + (a.sur && !t.startsWith('кор') && !t.startsWith('прин') && a.role !== 'priest' ? ' ' + a.sur : ''); }
function fullGen(a) { const t = title(a); const tg = { 'король ': 'короля ', 'королева ': 'королевы ', 'принц ': 'принца ', 'принцесса ': 'принцессы ', 'сэр ': 'сэра ', 'отец ': 'отца ' }[t] || ''; return tg + nameGen(a) + (a.sur && !tg.startsWith('кор') && !tg.startsWith('прин') && a.role !== 'priest' ? ' ' + a.sur : ''); }
function roleLabel(S, a) {
  const hh = S.hhs[a.hh], royal = hh && hh.kind === 'castle' && hh.id === S.royalHH;
  if (a.age < 15 && royal) return G(a, 'принц', 'принцесса');
  if (a.age < 3) return 'младенец'; if (a.role === 'child') return a.age < 7 ? G(a, 'малыш', 'малышка') : G(a, 'мальчик', 'девочка');
  if (a.role === 'elder') return G(a, 'старик', 'старуха');
  if (a.role === 'queen' && a.spouse !== S.king) return 'королева-мать';
  if (a.role === 'house') { if (a.spouse < 0) return a.widow ? 'вдова' : 'девица'; return ({ farm: 'крестьянка', fish: 'рыбачка', wood: 'жена дровосека', herd: 'пастушка', town: 'горожанка', castle: 'придворная дама' })[hh.kind] || 'хозяйка'; }
  const L = ROLE[a.role] || ['житель', 'жительница']; return a.sex === 'f' ? L[1] : L[0];
}
function plural(n, a, b, c) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
function dateStr(S, t) { t = t == null ? S.t : t; const d = Math.floor(t / DAY), doy = d % YEARD; return (doy % 7 + 1) + '-й день · ' + SEASONS[Math.floor(doy / 7)] + ' ' + (Y0 + Math.floor(d / YEARD)); }
function log(S, text, ids, kind) { S.logSeq = (S.logSeq || 0) + 1; S.log.push({ t: S.t, text, ids: ids || [], kind: kind || '' }); if (S.log.length > 400) S.log.splice(0, 100); }
function mem(S, a, text) { a.mem.push({ t: S.t, text }); if (a.mem.length > 14) a.mem.shift(); }
const has = (a, tr) => a.traits.indexOf(tr) >= 0;

// ---------- люди и дворы ----------
function mkHH(S, o) { const h = Object.assign({ id: S.hhs.length, home: -1, members: [], food: 0, coins: 0, wood: 0, field: -1, kind: 'farm', sett: 0, sur: '', inst: false, mkt: -1 }, o); S.hhs.push(h); if (h.home >= 0) S.blds[h.home].hh = h.id; return h; }
function mkA(S, o) {
  const a = Object.assign({ id: S.agents.length, name: '', sur: '', sex: 'm', age: 30, role: 'farmer', hh: -1, home: -1, spouse: -1, father: -1, mother: -1, kids: [], alive: true, away: false, widow: false,
    x: 0, y: 0, dir: 0, path: null, pi: 0, q: null, act: 'sleep', until: 0, inside: true, bld: -1, fld: -1, task: '', wlab: '',
    sat: 60 + rng(S) * 30, rest: 80, soc: 40 + rng(S) * 40, pie: 40 + rng(S) * 40, hp: 100, fl: 0, lastEat: 0, traits: [], rel: {}, mem: [], thought: '', ctl: false, lastBirth: -99, betro: -1, shift: 0, wp: 0, bday: ri(S, 0, 27), grief: -99, born: 0 }, o);
  if (!a.name) a.name = pick(S, a.sex === 'm' ? NM : NF);
  const t1 = pick(S, TKEYS); let t2 = pick(S, TKEYS); if (t2 === t1) t2 = TKEYS[(TKEYS.indexOf(t1) + 3) % TKEYS.length]; a.traits = [t1, t2];
  a.wk = 4.9 + rng(S) * 0.9 + (has(a, 'hard') ? -0.3 : 0); a.bd2 = 20.8 + rng(S) * 1.1 + (has(a, 'merry') ? 0.6 : 0);
  S.agents.push(a); return a;
}
function join(S, a, hh) { a.hh = hh.id; a.home = hh.home; hh.members.push(a.id); const b = S.blds[hh.home]; a.x = b.dx + 0.5; a.y = b.dy + 0.5; a.bld = b.id; }
function uniqName(S, hh, sex) { for (let k = 0; k < 20; k++) { const n = pick(S, sex === 'm' ? NM : NF); if (!hh.members.some(id => S.agents[id].name === n)) return n; } return pick(S, sex === 'm' ? NM : NF); }
function comeOfAge(S, a, init) {
  const hh = S.hhs[a.hh]; if (hh.id === S.royalHH) { a.role = G(a, 'prince', 'princess'); return; }
  if (a.sex === 'f') { a.role = 'house'; } else {
    const f = S.agents[a.father]; const fr = f ? f.role : null; const byKind = { farm: 'farmer', fish: 'fisher', wood: 'woodcutter', herd: 'shepherd', town: 'farmer', castle: 'guard' };
    a.role = fr === 'steward' || fr === 'knight' ? 'knight' : fr === 'guard' ? 'guard' : SHOP[fr] ? fr : fr && ROLE[fr] && !({ king: 1, priest: 1, minstrel: 1, elder: 1 })[fr] ? fr : byKind[hh.kind] || 'farmer';
    if (a.role === 'farmer' && hh.field < 0) a.role = hh.kind === 'town' ? 'guard' : 'farmer';
    if (a.role === 'guard') a.shift = a.id % 3;
  }
  if (!init) { mem(S, a, 'Мне пятнадцать. Отныне я — ' + roleLabel(S, a) + '.'); }
}
function freshSur(S) { const used = {}; for (const h of S.hhs) if (h.members.length) used[h.sur] = 1; const free = SUR.filter(x => !used[x]); return pick(S, free.length ? free : SUR); }
function mkFamily(S, o) {
  const hh = mkHH(S, { home: o.home, kind: o.kind, sett: o.sett, field: o.field == null ? -1 : o.field, sur: o.sur || freshSur(S), food: 0, coins: o.coins || 10 });
  const am = o.ageM || ri(S, 24, 50); const m = mkA(S, { sex: o.sex || 'm', age: am, role: o.role, sur: hh.sur, name: o.name || '' }); join(S, m, hh);
  if (!o.single) {
    const af = Math.max(19, am - ri(S, 0, 7)); const f = mkA(S, { sex: 'f', age: af, role: 'house', sur: hh.sur, name: uniqName(S, hh, 'f') }); join(S, f, hh); m.spouse = f.id; f.spouse = m.id;
    let n = Math.min(o.kidsMax == null ? 5 : o.kidsMax, Math.max(0, Math.round((af - 19) / 4.2 + rng(S) * 2 - 0.8))); let ka = Math.min(21, af - 19);
    for (let k = 0; k < n && ka >= 0; k++) { const sex = rng(S) < 0.5 ? 'm' : 'f'; const kid = mkA(S, { sex, age: ka, sur: hh.sur, father: m.id, mother: f.id, role: 'child', name: uniqName(S, hh, sex) }); join(S, kid, hh); m.kids.push(kid.id); f.kids.push(kid.id); if (ka >= 15) comeOfAge(S, kid, true); ka -= ri(S, 2, 4); }
    if (o.elder && rng(S) < 0.4) { const sex = rng(S) < 0.5 ? 'm' : 'f'; const e = mkA(S, { sex, age: Math.min(76, am + ri(S, 20, 27)), sur: hh.sur, role: 'elder', widow: true, name: uniqName(S, hh, sex) }); join(S, e, hh); if (sex === 'm') m.father = e.id; else m.mother = e.id; e.kids.push(m.id); }
  }
  hh.food = hh.members.length * (o.kind === 'farm' ? 62 : 20);
  return hh;
}

function populate(S) {
  S.agents = []; S.hhs = []; S.log = []; S.sched = []; S.vacant = [];
  // королевский двор
  const royal = mkHH(S, { home: S.keep, kind: 'castle', sett: 0, sur: '', inst: true, coins: 60 }); S.royalHH = royal.id;
  const king = mkA(S, { name: 'Эдмунд', sex: 'm', age: 46, role: 'king' }); join(S, king, royal); S.king = king.id; S.reign = 2;
  const queen = mkA(S, { name: 'Элинор', sex: 'f', age: 38, role: 'queen' }); join(S, queen, royal); king.spouse = queen.id; queen.spouse = king.id;
  const pr = mkA(S, { name: 'Генри', sex: 'm', age: 16, role: 'prince', father: king.id, mother: queen.id }); join(S, pr, royal);
  const ps = mkA(S, { name: 'Изабелла', sex: 'f', age: 9, role: 'child', father: king.id, mother: queen.id }); join(S, ps, royal); king.kids = [pr.id, ps.id]; queen.kids = [pr.id, ps.id];
  // казарма: рыцари и стража
  const bar = mkHH(S, { home: S.barracks, kind: 'castle', sett: 0, sur: '', inst: true, coins: 30 }); S.barHH = bar.id;
  [['Хью', 'де Морли', 34], ['Майлз', 'Фиц-Алан', 27]].forEach(k => { const a = mkA(S, { name: k[0], sur: k[1], sex: 'm', age: k[2], role: 'knight' }); join(S, a, bar); });
  for (let i = 0; i < 6; i++) { const a = mkA(S, { sex: 'm', age: ri(S, 20, 41), role: 'guard', sur: pick(S, SUR), shift: i % 3 }); join(S, a, bar); }
  // сенешаль
  const sh = mkFamily(S, { home: S.blds.find(b => b.name === 'Дом сенешаля').id, kind: 'town', sett: 1, role: 'steward', sur: 'Бассет', name: 'Годфри', ageM: 49, kidsMax: 2, coins: 80 }); S.steward = sh.members[0];
  // священник
  const rec = mkHH(S, { home: S.rectory, kind: 'town', sett: 1, sur: '', inst: true, coins: 20 }); S.rectHH = rec.id; S.blds[S.rectory].hh = rec.id;
  const priest = mkA(S, { name: 'Бенедикт', sex: 'm', age: 52, role: 'priest', traits: [] }); join(S, priest, rec); priest.traits = ['pious', 'kind']; S.priest = priest.id; rec.food = 40;
  // ремесленники
  mkFamily(S, { home: S.smithy, kind: 'town', sett: 1, role: 'smith', sur: 'Смит', coins: 35 });
  mkFamily(S, { home: S.bakery, kind: 'town', sett: 1, role: 'baker', sur: 'Бейкер', coins: 30, kidsMax: 3 });
  mkFamily(S, { home: S.mill, kind: 'town', sett: 1, role: 'miller', sur: 'Миллер', coins: 40 });
  const tv = mkFamily(S, { home: S.tavern, kind: 'town', sett: 1, role: 'innkeeper', sur: 'Брюэр', coins: 45 }); S.tavHH = tv.id;
  S.blds.filter(b => b.name === 'Дом купца').forEach((b, i) => mkFamily(S, { home: b.id, kind: 'town', sett: 1, role: 'merchant', sur: i ? 'Мерсер' : 'Чепмен', coins: 90, kidsMax: 3 }));
  const mn = mkA(S, { name: 'Ален', sur: 'Сладкоголосый', sex: 'm', age: 29, role: 'minstrel' }); join(S, mn, tv); mn.traits = ['merry', 'dreamer']; mn.wk = 7.5; mn.bd2 = 22.6;
  // деревни
  const farm = (sett, n) => { for (let i = 0; i < n; i++) { const b = placeHouse(S, sett, 'cottage', 'Крестьянский двор'); if (!b) continue; const st = S.setts[sett]; const hh = mkFamily(S, { home: b.id, kind: 'farm', sett, role: 'farmer', elder: true }); const f = placeField(S, st.cx, st.cy, hh.id, 6, 24, false); if (f) hh.field = f.id; else { const h2 = S.hhs.find(h => h.field >= 0); if (h2) hh.field = h2.field; } } };
  farm(2, 7); farm(3, 5); farm(4, 2);
  for (let i = 0; i < 2; i++) { const b = placeHouse(S, 2, 'cottage', 'Двор пастуха'); if (b) mkFamily(S, { home: b.id, kind: 'herd', sett: 2, role: 'shepherd', kidsMax: 3, coins: 14 }); }
  for (let i = 0; i < 3; i++) { const b = placeHouse(S, 4, 'hut', 'Рыбацкая хижина'); if (b) mkFamily(S, { home: b.id, kind: 'fish', sett: 4, role: 'fisher', coins: 12 }); }
  for (let i = 0; i < 3; i++) { const b = placeHouse(S, 5, 'hut', 'Хижина дровосека', 2, 12); if (b) mkFamily(S, { home: b.id, kind: 'wood', sett: 5, role: 'woodcutter', coins: 12 }); }
  for (const a of S.agents) { a.born = -a.age * YEARD; a.until = Math.floor(a.wk * 60) + ri(S, 0, 10); a.lastBirth = -ri(S, 5, 30); }
  // стартовые симпатии: соседи знакомы
  for (const a of S.agents) for (const b of S.agents) if (a.id < b.id && a.hh !== b.hh && S.hhs[a.hh].sett === S.hhs[b.hh].sett && rng(S) < 0.25) { const v = ri(S, 1, 6); a.rel[b.id] = v; b.rel[a.id] = v; }
  S.granary = 900; S.churchStore = 120; S.treasury = 420; S.weather = 1; S.weatherTold = false;
  log(S, 'Год ' + Y0 + ' от Рождества Христова. В Элдмире правит король Эдмунд II. Писец начинает летопись.', [king.id], 'crown');
}
// ---------- мысли и речи ----------
const TH = {
  sleep: ['…сплю и вижу тёплый хлеб.', 'Снится ярмарка и запах пирогов.', 'Сплю без задних ног.', 'Снится, будто лечу над рекой.'],
  hungry: ['В животе урчит. Скорей бы к столу.', 'С утра маковой росинки во рту не было.', 'Похлёбки бы сейчас.'],
  starving: ['В доме шаром покати. Чем кормить семью?', 'Голодно. Дотянуть бы до жатвы.', 'Третий день на пустой воде.'],
  tired: ['Ноги гудят. Присесть бы.', '{Устал|Устала} как вол.', 'Глаза слипаются.'],
  mourn: ['Без $dead дом опустел.', 'Помолюсь о душе $dead.', 'Всё вспоминаю $dead.'],
  inlove: ['Всё думаю: что скажет $love?', 'Кажется, $love на меня смотрит.', 'Вот бы встретить у колодца… $love.'],
  family: ['Скорей бы домой: $sp ждёт.', '$kid растёт не по дням, а по часам.', 'Лишь бы дети были сыты.'],
  kid: ['Я рыцарь, а палка — мой меч!', 'Кто последний до колодца — тот гусь!', 'Вот вырасту — увижу море.', 'Хочу пирог с ярмарки.', 'А правда, что в лесу живёт дракон?'],
  plow: ['Земля тяжёлая после зимы, вол еле тянет.', 'Борозда к борозде — будет и хлеб.', 'Плуг опять увяз в глине.'],
  sow: ['Зерно — в землю, молитву — небу.', 'Сею и считаю: хватит ли семян на всю полосу?'],
  sow_w: ['Озимые лягут под снег, а к лету встанут стеной.', 'Успеть бы отсеяться до морозов.'],
  weed: ['Сорняк растёт быстрее ячменя.', 'Спина не разгибается, а полоса всё не кончается.'],
  hay: ['Сено сохнет хорошо — лишь бы дождь не нагнал.', 'Коси, коса, пока роса.'],
  reap: ['Колос нынче тяжёлый. Хватило бы рук до дождей.', 'Жатва весь год кормит.', 'Серп затупился, а полоса ещё длинная.'],
  thresh: ['Цеп в руки — и до темноты.', 'Мякина летит, зерно остаётся.'],
  corvee: ['Два дня в неделю на королевской земле — таков уговор.', 'Сенешаль смотрит. Работаем.', 'Свою бы полосу так пахать, как королевскую.'],
  wood: ['Хворост на зиму сам себя не соберёт.', 'Наберу вязанку — и к очагу.'],
  repair: ['Изгородь подгнила, надо менять колья.', 'Крышу бы перекрыть до снега.'],
  chop: ['Дуб крепкий, топор звенит.', 'Королевский лес: руби, да знай меру.', 'Щепки летят — значит, дело идёт.'],
  fish: ['Клюёт плохо. Видно, щука распугала.', 'Река кормит, река и забирает.', 'Ещё пяток окуней — и домой.'],
  herd: ['Овцы разбрелись. Где же Белянка?', 'Шерсть нынче густая — к холодной зиме.'],
  smith: ['Железо любит жар и терпение.', 'Подкова к подкове — вот и неделя прошла.', 'Сэр $knight опять заказал наконечники для копий.'],
  bake: ['Печь растоплена ещё до заутрени.', 'Хлеб не ждёт: передержишь — сгорит.'],
  sell: ['Свежий хлеб! Ещё тёплый!', 'Каравай за полпенни — честная цена.'],
  mill: ['Жёрнов крутится — и слава Богу.', 'Вода высокая, мелется быстро.'],
  carry: ['Мешок муки для пекарни. Спина помнит каждый.'],
  innkeep: ['Эль доварен, кружки вымыты.', 'Вечером будет полно народу.'],
  trade: ['Сукно из Фландрии, соль с побережья — подходи!', 'Торг нынче вялый.', 'За пошлину на мосту дерут втридорога.'],
  perform: ['Спою про рыцаря и деву — это всегда берёт за душу.', 'Новая баллада почти сложилась.', 'За песню — монетку, за две — ужин.'],
  guard: ['Тихо. Только совы да река.', 'Стой, смотри, не зевай.', 'Скорей бы смена.'],
  patrol: ['Обход как обход. В Торнбридже спокойно.', 'На торгу глаз да глаз.'],
  train: ['Меч должен стать продолжением руки.', 'Ещё сотня ударов по чучелу.'],
  court: ['Тяжбы о меже, тяжбы о долгах… Править — значит слушать.', 'Казна, амбары, дороги. Всё требует решения.'],
  inspect: ['Стены крепки. Надолго ли мир?', 'Народ должен видеть своего государя.'],
  lady: ['Вышивка для алтарного покрова почти готова.', 'Надо раздать милостыню в воскресенье.'],
  study: ['Латынь, счёт, Писание. Отец $priest строг.', 'Когда уже дадут настоящий меч?'],
  teach: ['Юный ум — что воск: лепи, пока тёплый.'],
  oversee: ['Барщина идёт. Борозду ровнее!', 'Сколько мер ляжет в амбар к Михайлову дню?'],
  accounts: ['Пергамент, чернила, счёты. Каждая мера на учёте.', 'Свечи кончаются. И воск нынче дорог.'],
  pray: ['Господи, даруй добрый урожай и здоровье детям.', 'Pater noster, qui es in caelis…', 'Прости нам долги наши.'],
  mass: ['Отец $priest сегодня говорит о смирении.', 'Хор поёт — и на душе светлее.'],
  preach: ['Паства собралась. Слово должно дойти до каждого.', 'Dominus vobiscum.'],
  churchyard: ['Вся округа в сборе — есть с кем словом перемолвиться.', 'После мессы узнаю все новости.'],
  tavern: ['Кружка эля после трудов — много ли надо?', 'Менестрель сегодня в ударе.', 'Ещё одну — и домой.'],
  gather: ['У колодца всегда узнаешь, что в мире делается.', 'Постою, послушаю, о чём люди говорят.'],
  visit: ['Давно не {заходил|заходила} к своим.', 'Гостю рады — так заведено.'],
  rest: ['Посижу у очага.', 'Дома и стены греют.'],
  water: ['Вода в колодце нынче студёная.', 'Два ведра на коромысле — и день начался.'],
  garden: ['Капуста, лук, бобы — своё, не купленное.', 'Куры опять в грядки забрались.'],
  cook: ['Похлёбка с бобами да ячменная каша.', 'Хлеб на столе — и ладно.'],
  spin: ['Веретено крутится, нить тянется.', 'К зиме нужно сукно на всю семью.'],
  wash: ['Вода ледяная, а бельё само не выстирается.'],
  buy: ['Соль подорожала. Опять.', 'Сторгую мерку муки подешевле.'],
  play: ['Я рыцарь, а палка — мой меч!', 'Кто последний до колодца — тот гусь!', 'Вот вырасту — увижу море.'],
  help: ['Помогаю старшим. Говорят, я уже {большой|большая}.'],
  geese: ['Гуси щиплются! Особенно серый.'],
  sit: ['Погреюсь на солнышке. Годы уже не те.', 'При старом короле зимы были снежнее.'],
  eat: ['Хлеб да похлёбка — и слава Богу.', 'Наконец-то к столу.'],
  walk: ['Дорога знакомая, ноги сами несут.', 'Иду, дел невпроворот.'],
  woo: ['Скажу всё как есть. Или завтра.', 'Сердце колотится, как у зайца.'],
  wedding: ['Свадьба! Вся округа гуляет.', 'Совет да любовь молодым.'],
  funeral: ['Упокой, Господи, душу $dead.', 'Вечный покой.', 'Все там будем.'],
  bonfire: ['Костёр до неба! Иванова ночь.', 'Прыгну через огонь — на счастье.'],
  feast: ['Столы ломятся. Раз в году можно.', 'За урожай! За короля!'],
  archery: ['Тетива поёт. Сотня шагов — и в яблочко.', 'По воскресеньям — лук в руки. Так велит обычай.'],
  infant: ['Агу.'], arrive: ['Говорят, здесь земля добрая. Начнём сначала.'], idle: ['Что теперь?', 'Жду, что решит судьба.'], alms: ['Кто подаёт бедному — даёт взаймы Господу.']
};
const TALK = ['Слыхал про волка?', 'Свадьба скоро, говорят.', 'Тесто нынче не подошло.', 'Как спина, не ломит?', 'Сено бы убрать до дождя.', 'Мельник опять обвесил.', 'Говорят, купец из Йорка едет.', 'Колокол-то как звонил!', 'Гуси у тебя знатные.', 'Заходи вечером на эль.', 'Сын-то как вырос!', 'Ну и погодка.', 'Рыба нынче идёт.', 'Оброк опять подняли?', 'Почём нынче зерно?', 'Говорят, зима будет лютой.', 'У мельника жёрнов треснул!', 'Король-то на торгу был!', 'Дай Бог здоровья.', 'Как твои?', 'Эль нынче кислый.', 'Овёс уродился.', 'Волка видели у Хартвуда.', 'Сенешаль опять считает.', 'Дождя бы.', 'Мост чинить пора.', 'Соль опять дорожает.', 'Слыхали новость?', 'А у нас кошка окотилась.', 'Храни тебя святой Освальд.'];
const ACT = { sleep: 'спит', eat: 'ест', walk: 'идёт', plow: 'пашет', sow: 'сеет яровые', weed: 'полет', hay: 'косит сено', reap: 'жнёт', thresh: 'молотит зерно', sow_w: 'сеет озимые', corvee: 'на барщине', wood: 'собирает хворост', repair: 'чинит изгородь', chop: 'рубит лес', fish: 'рыбачит', herd: 'пасёт овец', smith: 'куёт', bake: 'печёт хлеб', sell: 'торгует хлебом', mill: 'мелет зерно', carry: 'несёт муку в пекарню', innkeep: 'хозяйничает в таверне', trade: 'торгует на площади', perform: 'поёт и играет', guard: 'на посту', patrol: 'в дозоре', train: 'упражняется с мечом', court: 'при дворе', inspect: 'обходит владения', lady: 'вышивает', study: 'учится', oversee: 'надзирает за работами', accounts: 'ведёт счёты', churchwork: 'хлопочет в церкви', pray: 'молится', mass: 'на мессе', preach: 'служит мессу', churchyard: 'у церкви', tavern: 'в таверне', gather: 'беседует с соседями', visit: 'в гостях', rest: 'отдыхает дома', water: 'набирает воду', garden: 'в огороде', cook: 'стряпает', spin: 'прядёт', wash: 'стирает на реке', buy: 'на торгу', play: 'играет', help: 'помогает старшим', geese: 'пасёт гусей', sit: 'сидит у дома', woo: 'на свидании', archery: 'стреляет из лука по мишени', wedding: 'на свадьбе', funeral: 'на похоронах', bonfire: 'у костра', feast: 'на пиру', idle: 'ждёт', infant: 'в колыбели', teach: 'учит наследника', arrive: 'обживается', alms: 'раздаёт милостыню', depart: 'уезжает' };
const SOC = { gather: 1, churchyard: 1, buy: 1, trade: 1, water: 1, play: 1, tavern: 1, wash: 1, bonfire: 1, feast: 1, wedding: 1, visit: 1, sit: 1, perform: 1, funeral: 1, woo: 1, sell: 1, geese: 1, archery: 1 };
const RESTA = { rest: 1, sit: 1, infant: 1, tavern: 1, eat: 1, mass: 1 };
const HARD = { plow: 1, sow: 1, weed: 1, hay: 1, reap: 1, thresh: 1, corvee: 1, chop: 1, smith: 1, sow_w: 1, wood: 1, train: 1, mill: 1 };
const FTASK = ['plow', 'plow', 'plow', 'sow', 'sow', 'sow', 'sow', 'weed', 'weed', 'weed', 'hay', 'hay', 'hay', 'hay', 'reap', 'reap', 'reap', 'reap', 'thresh', 'sow_w', 'thresh'];
const YIELD = 26;

function actLabel(S, a) {
  if (a.away) return 'в отъезде'; if (a.act === 'walk') return a.wlab || 'идёт'; if (a.act === 'corvee') return 'на барщине: ' + (ACT[a.task] || 'работает');
  if (a.act === 'court' && a.role === 'king') return 'вершит суд'; return ACT[a.act] || a.act;
}
function sweetheart(S, a) { if (a.spouse >= 0 || a.age < 17 || a.betro >= 0) return a.betro >= 0 ? S.agents[a.betro] : null; let best = null, bv = 6; for (const k in a.rel) { const v = a.rel[k]; if (v > bv) { const o = S.agents[k]; if (o && eligible(S, a, o, 17)) { bv = v; best = o; } } } return best; }
function tpl(S, a, s) {
  s = s.replace(/\{([^|}]*)\|([^}]*)\}/g, (m, x, y) => a.sex === 'm' ? x : y); if (s.indexOf('$') < 0) return s; let ok = true;
  s = s.replace(/\$(\w+)/g, (m, k) => {
    let o = null;
    if (k === 'sp') o = S.agents[a.spouse]; else if (k === 'love') o = sweetheart(S, a); else if (k === 'dead') o = S.agents[a.griefFor]; else if (k === 'priest') o = S.agents[S.priest]; else if (k === 'king') o = S.agents[S.king];
    else if (k === 'kid') { const ks = a.kids.map(i => S.agents[i]).filter(x => x.alive && x.age < 15); o = ks[ks.length - 1]; } else if (k === 'knight') o = S.agents.find(x => x.alive && x.role === 'knight');
    if (!o || (!o.alive && k !== 'dead')) { ok = false; return ''; } return k === 'dead' ? nameGen(o) : o.name;
  });
  return ok ? s : null;
}
function think(S, a) {
  let pool = TH[a.act] || TH.idle; const r = rng(S), day = Math.floor(S.t / DAY);
  if (a.age < 3) return 'Агу.';
  if (a.age < 8 && a.act !== 'sleep') pool = TH.kid;
  else if (a.act !== 'sleep') { if (a.sat < 12 && r < 0.6) pool = TH.starving; else if (a.sat < 30 && r < 0.4) pool = TH.hungry; else if (a.rest < 18 && r < 0.4) pool = TH.tired; else if (day - a.grief < 6 && r < 0.4) pool = TH.mourn; else if (a.spouse < 0 && a.age >= 17 && r < 0.2) pool = TH.inlove; else if (r > 0.9 && a.spouse >= 0) pool = TH.family; }
  for (let k = 0; k < 4; k++) { const s = tpl(S, a, pick(S, pool)); if (s) return s; pool = TH[a.act] || TH.idle; }
  return 'День как день.';
}

// ---------- движение и занятия ----------
const dayOf = S => Math.floor(S.t / DAY);
const homeB = (S, a) => S.blds[a.home];
function near(S, x, y, r) { for (let k = 0; k < 14; k++) { const nx = x + ri(S, -r, r), ny = y + ri(S, -r, r); if (inb(nx, ny) && S.reach[idx(nx, ny)] && WALKC[S.tt[idx(nx, ny)]] > 0) return [nx, ny]; } return [x, y]; }
function arrive(S, a) {
  const q = a.q; a.path = null; if (!q) { a.act = 'idle'; a.until = S.t + 5; return; }
  a.act = q.act; a.until = q.endAt != null ? Math.max(S.t + 5, q.endAt) : S.t + q.dur; a.inside = !!q.inside; a.bld = q.bld == null ? -1 : q.bld; a.fld = q.fld == null ? -1 : q.fld; a.task = q.task || ''; a.q = null;
  if (a.act === 'mass') a.fl |= 32;
  a.thought = think(S, a);
}
function go(S, a, x, y, act, dur, o) {
  a.q = Object.assign({ act, dur, x, y }, o || {}); a.inside = false; a.bld = -1; a.wlab = (o && o.wlab) || '';
  const sx = Math.floor(a.x), sy = Math.floor(a.y);
  if (sx === x && sy === y) { arrive(S, a); return true; }
  const p = findPath(S, sx, sy, x, y, 0);
  if (!p) { S.dbgFail = (S.dbgFail || 0) + 1; a.x = x + 0.5; a.y = y + 0.5; arrive(S, a); return true; }
  a.path = p; a.pi = 0; a.act = 'walk'; a.until = 1e12; return true;
}
function goB(S, a, b, act, dur, o) { o = o || {}; o.bld = b.id; if (o.inside === undefined) o.inside = true; return go(S, a, b.dx, b.dy, act, dur, o); }
function nextWake(S, a) { const d0 = dayOf(S) * DAY, m = S.t - d0, w = Math.floor(a.wk * 60); return m < w ? d0 + w : d0 + DAY + w; }
function eat(S, a, bit) { const b = homeB(S, a); a.mealBit = bit; if (bit === 2 && Math.hypot(a.x - b.dx, a.y - b.dy) > 20) return go(S, a, Math.floor(a.x), Math.floor(a.y), 'eat', 20, {}); return goB(S, a, b, 'eat', 25); }
function consume(S, a) {
  const hh = S.hhs[a.hh]; let ok = false;
  if (hh.kind === 'castle') { if (S.granary >= 1) { S.granary -= 1; ok = true; } } else if (hh.food >= 1) { hh.food -= 1; ok = true; } else if (a.id === S.priest && S.churchStore >= 1) { S.churchStore -= 1; ok = true; }
  a.sat = Math.min(100, a.sat + (ok ? 32 : 4)); a.fl |= (a.mealBit || 0); a.lastEat = S.t;
}
function harvest(S, a, f) {
  if (!f || f.left <= 0) return; const doy = dayOf(S) % YEARD; if (doy < 14 || doy > 20) return;
  const tiles = f.w * f.h * 2 / 3, q = S.weather * Math.max(0.6, Math.min(1.1, f.work / (f.dem ? 90 : 42)));
  const part = Math.min(f.left, f.dem ? 1 / 40 : 1 / 18); f.left -= part; const gross = tiles * YIELD * q * part;
  if (f.dem) { S.granary += gross; S.harv.dem += gross; } else { const hh = S.hhs[a.hh], pen = hh.noTools ? 0.7 : 1, own = f.owner !== undefined && f.owner !== hh.id ? S.hhs[f.owner] : null; if (own && own.members.length) { hh.food += gross * 0.45 * pen; own.food += gross * 0.25 * pen; } else hh.food += gross * 0.7 * pen; S.granary += gross * 0.2; S.churchStore += gross * 0.1; S.harv.rent += gross * 0.2; S.harv.tithe += gross * 0.1; S.harv.own += gross * 0.7; }
}
function buy(S, hh) {
  const n = hh.members.length; const need = n * 14 - hh.food;
  if (need > 0 && hh.coins >= 1) { const c = Math.min(Math.floor(hh.coins), Math.ceil(need / 4)); hh.coins -= c; hh.food += c * 4; S.treasury += c * 0.1; }
  if (hh.kind === 'farm' && hh.food > n * 95) { const ex = hh.food - n * 95; hh.food -= ex; hh.coins += ex / 5; }
}
function woo(S, a) { const l = sweetheart(S, a); if (!l || l.inside || !l.alive) return; if (Math.hypot(l.x - a.x, l.y - a.y) < 5) { a.rel[l.id] = (a.rel[l.id] || 0) + 3; l.rel[a.id] = (l.rel[a.id] || 0) + 3; S.fx.push({ k: 'say', id: a.id, text: '♥' }); } }
function finish(S, a) {
  const hh = S.hhs[a.hh];
  switch (a.act) {
    case 'eat': consume(S, a); break;
    case 'plow': case 'sow': case 'weed': case 'hay': case 'sow_w': { const f = S.fields[a.fld]; if (f) f.work += 1; break; }
    case 'reap': harvest(S, a, S.fields[a.fld]); break;
    case 'corvee': { const f = S.fields[a.fld]; if (f) { if (a.task === 'reap') harvest(S, a, f); else f.work += 1; } break; }
    case 'chop': hh.wood += 2; hh.coins += 0.8; break;
    case 'wood': hh.wood += 1; break;
    case 'fish': { hh.food += dayOf(S) % YEARD >= 21 ? ri(S, 0, 3) : ri(S, 2, 5); if (hh.food > hh.members.length * 28) { hh.food -= 8; hh.coins += 2; } break; }
    case 'herd': hh.food += 1.5; hh.coins += 0.3; break;
    case 'garden': hh.food += 1.5; break; case 'geese': hh.food += 0.5; break;
    case 'smith': hh.coins += 1.4; break; case 'bake': hh.coins += 0.6; hh.food += 1; break; case 'sell': hh.coins += 1; break; case 'mill': hh.coins += 1; hh.food += 0.6; break;
    case 'trade': hh.coins += 1.2; break; case 'innkeep': hh.coins += 0.4; hh.food += 0.8; break; case 'perform': hh.coins += 0.5; break;
    case 'buy': buy(S, hh); break;
    case 'mass': a.pie = Math.min(100, a.pie + 12); break;
    case 'woo': woo(S, a); break;
    case 'depart': a.away = true; a.inside = true; a.until = S.t + DAY * 2 + ri(S, 0, 700); log(S, cap(full(a)) + ' ' + G(a, 'отбыл', 'отбыла') + ' с товаром в сторону ' + pick(S, FROM) + '.', [a.id], 'road'); break;
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function fieldWork(S, a, c, helper) {
  const hh = S.hhs[a.hh], b = homeB(S, a);
  if (c.season === 3) { const r = rng(S); if (r < 0.4) { const sp = pick(S, S.spots.wood); if (Math.hypot(sp[0] - a.x, sp[1] - a.y) < 45) return go(S, a, sp[0], sp[1], 'wood', ri(S, 50, 80), {}); } if (r < 0.75) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'repair', ri(S, 40, 70), {}); } return goB(S, a, b, 'rest', 60); }
  let task = FTASK[c.doy] || 'weed'; const corvee = (c.wd === 1 || c.wd === 3) && !helper && S.demesne.length > 0;
  const f = corvee ? S.fields[S.demesne[(a.hh + c.day) % S.demesne.length]] : S.fields[hh.field]; if (!f) return false;
  if (task === 'reap' && f.left <= 0) task = 'thresh';
  if (task === 'thresh' && !corvee) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'thresh', ri(S, 50, 80), {}); }
  const tx = f.x + ri(S, 0, f.w - 1), ty = f.y + ri(S, 0, f.h - 1);
  return go(S, a, tx, ty, corvee ? 'corvee' : task, ri(S, 50, 85), { fld: f.id, task });
}
const WORK = {
  farmer: (S, a, c) => fieldWork(S, a, c, false),
  woodcutter(S, a, c) { const sp = pick(S, S.spots.wood); return go(S, a, sp[0], sp[1], 'chop', ri(S, 60, 95), {}); },
  fisher(S, a, c) { if (c.season === 3 && rng(S) < 0.45) { const b = homeB(S, a), p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'repair', ri(S, 40, 70), {}); } let sp = pick(S, S.spots.fish); for (let k = 0; k < 4 && Math.hypot(sp[0] - a.x, sp[1] - a.y) > 40; k++) sp = pick(S, S.spots.fish); return go(S, a, sp[0], sp[1], 'fish', ri(S, 60, 100), {}); },
  shepherd(S, a, c) { const p = S.pasture; return go(S, a, p.x + ri(S, 0, p.w - 1), p.y + ri(S, 0, p.h - 1), 'herd', ri(S, 60, 100), {}); },
  smith(S, a, c) { return goB(S, a, homeB(S, a), 'smith', ri(S, 50, 90), { inside: rng(S) < 0.35 }); },
  baker(S, a, c) { return c.hr < 10 ? goB(S, a, homeB(S, a), 'bake', ri(S, 60, 90)) : goB(S, a, homeB(S, a), 'sell', ri(S, 60, 100), { inside: false }); },
  miller(S, a, c) { if (c.hr >= 9 && c.hr < 11.5 && !(a.fl & 128)) { a.fl |= 128; return goB(S, a, S.blds[S.bakery], 'carry', 10, { inside: false, wlab: 'несёт муку в пекарню' }); } return goB(S, a, homeB(S, a), 'mill', ri(S, 60, 90), { inside: rng(S) < 0.5 }); },
  merchant(S, a, c) { if (c.wd === 0 && c.season !== 3 && c.hr < 9 && a.age >= 24 && !(a.fl & 128) && (a.fl |= 128) && rng(S) < 0.3) { let e = S.edges[0]; return go(S, a, e[0], e[1], 'depart', 1, { wlab: 'уезжает с товаром' }); } const st = S.spots.stall[a.hh % 4]; return go(S, a, st[0], st[1], 'trade', ri(S, 80, 120), {}); },
  innkeeper(S, a, c) { if (c.hr >= 9 && c.hr < 22.6) return goB(S, a, S.blds[S.tavern], 'innkeep', 90); if (c.hr < 9 && !(a.fl & 8)) { a.fl |= 8; const w = S.setts[1].well; return go(S, a, w[0], w[1], 'water', 12, {}); } return false; },
  minstrel(S, a, c) {
    if (c.hr >= 10 && c.hr < 16) { const p = c.wd === 1 ? pick(S, S.setts[2].gather) : c.wd === 3 ? pick(S, S.spots.yard) : c.wd === 4 ? pick(S, S.setts[3].gather) : pick(S, S.spots.square); return go(S, a, p[0], p[1], 'perform', ri(S, 70, 110), { wlab: 'бродит с лютней' }); }
    if (c.hr >= 18.3 && c.hr < 22.2) return goB(S, a, S.blds[S.tavern], 'perform', 0, { endAt: c.d0 + 1335 }); return false;
  },
  guard(S, a, c) {
    if (a.shift === 0 && c.hr >= 6 && c.hr < 18.5) { const p = S.spots.gate[a.id % 2]; return go(S, a, p[0], p[1], 'guard', ri(S, 100, 140), {}); }
    if (a.shift === 1 && c.hr >= 6.5 && c.hr < 18.5) { const r = S.routes.town, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 4, 12), { wlab: 'в дозоре' }); }
    return false;
  },
  knight(S, a, c) {
    if (c.wd === 6) return false;
    if (c.hr >= 6.5 && c.hr < 9) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    if (c.hr >= 9 && c.hr < 11.5) return goB(S, a, S.blds[S.keep], 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 17) { const r = S.routes.far, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 5, 15), { wlab: 'объезжает округу' }); }
    return false;
  },
  king(S, a, c) {
    const keep = S.blds[S.keep];
    if (c.hr < 7.2) return goB(S, a, keep, 'pray', 30);
    if (c.wd === 6) return false;
    if (c.hr >= 8.5 && c.hr < 11.5) return goB(S, a, keep, 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 15) { const r = rng(S); if (r < 0.45) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'inspect', ri(S, 25, 40), { wlab: 'обходит стены' }); } if (r < 0.8 && (c.wd === 2 || c.wd === 5)) { const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'inspect', ri(S, 40, 60), { wlab: 'идёт в город' }); } return goB(S, a, keep, 'accounts', 60); }
    if (c.hr >= 15 && c.hr < 17.5) return goB(S, a, keep, 'court', 60);
    return false;
  },
  queen(S, a, c) {
    const keep = S.blds[S.keep];
    if (c.wd === 6) return false;
    if (c.hr >= 8.5 && c.hr < 11.5) return goB(S, a, keep, 'lady', ri(S, 60, 90));
    if (c.hr >= 13 && c.hr < 15) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 50), { wlab: 'гуляет по двору' }); }
    if (c.hr >= 15 && c.hr < 17) return c.wd === 2 ? goB(S, a, S.blds[S.churchB], 'pray', 40) : goB(S, a, keep, 'lady', 60);
    return false;
  },
  prince(S, a, c) {
    if (c.wd === 6) return false; const keep = S.blds[S.keep];
    if (c.hr >= 6.5 && c.hr < 9) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    if (c.hr >= 9 && c.hr < 11.5) return goB(S, a, keep, c.wd % 2 === 0 ? 'study' : 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 16.5) { if (a.age >= 16 && rng(S) < 0.5) { const r = S.routes.far, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 5, 15), { wlab: 'объезжает округу' }); } const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    return false;
  },
  princess(S, a, c) { return WORK.queen(S, a, c); },
  steward(S, a, c) {
    if (c.wd === 6) return false;
    if (c.hr >= 7 && c.hr < 11.5) return goB(S, a, S.blds[S.keep], 'accounts', 80);
    if (c.hr >= 13 && c.hr < 17) { if ((c.wd === 1 || c.wd === 3) && c.season < 3 && S.demesne.length) { const f = S.fields[S.demesne[c.day % S.demesne.length]]; const p = near(S, f.x + (f.w >> 1), f.y + (f.h >> 1), 3); return go(S, a, p[0], p[1], 'oversee', ri(S, 70, 100), {}); } return goB(S, a, S.blds[S.granaryB], 'accounts', 60); }
    return false;
  },
  priest(S, a, c) {
    const ch = S.blds[S.churchB];
    if (c.hr < 6.8) return goB(S, a, ch, 'pray', 0, { endAt: c.d0 + 408 });
    if (c.wd === 6) return false;
    const visit = () => { const hs = S.hhs.filter(h => h.members.length && !h.inst && h.sett === 1 || h.members.some(i => S.agents[i].age > 60)); const h = pick(S, hs.length ? hs : S.hhs); const b = S.blds[h.home]; return go(S, a, b.dx, b.dy, 'visit', ri(S, 30, 45), { inside: true, bld: b.id, wlab: 'идёт навестить прихожан' }); };
    if (c.hr >= 7.3 && c.hr < 11.5) return rng(S) < 0.35 ? visit() : goB(S, a, ch, 'churchwork', ri(S, 50, 80));
    if (c.hr >= 13 && c.hr < 16) { if (c.wd === 0 || c.wd === 2) return goB(S, a, S.blds[S.keep], 'teach', 90); if (rng(S) < 0.5) { const b = homeB(S, a), p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'garden', ri(S, 40, 60), {}); } return visit(); }
    if (c.hr >= 16.6 && c.hr < 18.1) return goB(S, a, ch, 'preach', 0, { endAt: c.d0 + 1092 });
    return false;
  },
  elder(S, a, c) {
    if (c.hr < 8 || c.hr >= 18) return false; const b = homeB(S, a), r = rng(S);
    if (r < 0.4 && c.season < 3) { const p = near(S, b.dx, b.dy, 1); return go(S, a, p[0], p[1], 'sit', ri(S, 50, 90), {}); }
    if (r < 0.55) return a.sex === 'f' ? goB(S, a, b, 'spin', ri(S, 50, 80)) : go(S, a, b.dx, b.dy, 'repair', ri(S, 30, 50), {});
    if (r < 0.7 && Math.hypot(a.x - 47, a.y - 52) < 32) return goB(S, a, S.blds[S.churchB], 'pray', ri(S, 30, 45));
    return goB(S, a, b, 'rest', ri(S, 50, 80));
  },
  child(S, a, c) {
    const hh = S.hhs[a.hh], b = homeB(S, a), st = S.setts[hh.sett];
    if (hh.id === S.royalHH) { if (a.age >= 7 && c.hr >= 9 && c.hr < 11.5 && c.wd % 2 === 0) return goB(S, a, b, 'study', 0, { endAt: c.d0 + 690 }); if (c.hr >= 8 && c.hr < 18) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); } return false; }
    if (a.age < 7) { if (c.hr >= 8 && c.hr < 18.5 && rng(S) < 0.75) { const p = near(S, b.dx, b.dy, 3); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); } return false; }
    if (c.wd !== 6 && c.hr >= 6.5 && c.hr < 11.5) {
      const r = rng(S);
      if (r < 0.2) return go(S, a, st.well[0], st.well[1], 'water', ri(S, 8, 15), {});
      if (r < 0.45 && hh.kind === 'farm') { const p = near(S, b.dx, b.dy, 4); return go(S, a, p[0], p[1], 'geese', ri(S, 40, 70), {}); }
      if (r < 0.85) { const par = S.agents[a.sex === 'm' ? a.father : a.mother]; if (par && par.alive && !par.inside && !par.away && par.act !== 'walk' && Math.hypot(par.x - a.x, par.y - a.y) < 40) { const p = near(S, Math.floor(par.x), Math.floor(par.y), 1); return go(S, a, p[0], p[1], 'help', ri(S, 50, 80), {}); } }
    }
    if (c.hr >= 8 && c.hr < 18.5) { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'play', ri(S, 40, 70), {}); }
    return false;
  },
  house(S, a, c) {
    const hh = S.hhs[a.hh], b = homeB(S, a), st = S.setts[hh.sett];
    if (hh.kind === 'castle') return WORK.queen(S, a, c);
    if (!(a.fl & 8) && c.hr < 9.5) { a.fl |= 8; return go(S, a, st.well[0], st.well[1], 'water', ri(S, 8, 16), {}); }
    if (c.wd === 5 && hh.mkt !== c.day && c.hr >= 7.5 && c.hr < 12) { hh.mkt = c.day; const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'buy', ri(S, 40, 80), { wlab: 'идёт на торг' }); }
    if (hh.home === S.tavern) return goB(S, a, b, 'innkeep', ri(S, 60, 90));
    if (hh.kind !== 'farm' && hh.food < hh.members.length * 6 && hh.coins >= 2 && hh.mkt !== c.day) { hh.mkt = c.day; const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'buy', ri(S, 30, 50), { wlab: 'идёт за припасами' }); }
    if (hh.kind === 'farm' && c.season < 3 && c.hr >= 13 && hh.field >= 0) return fieldWork(S, a, c, true);
    const r = rng(S);
    if (r < 0.3 && c.season < 3) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'garden', ri(S, 40, 70), {}); }
    if (r < 0.45 && st.wash && c.season < 3) return go(S, a, st.wash[0], st.wash[1], 'wash', ri(S, 40, 60), { wlab: 'несёт бельё к реке' });
    if (r < 0.72) return goB(S, a, b, 'spin', ri(S, 50, 90));
    return goB(S, a, b, 'cook', ri(S, 40, 60));
  }
};
const ALWAYS = { guard: 1, king: 1, queen: 1, priest: 1, innkeeper: 1, minstrel: 1, knight: 1, steward: 1, child: 1, elder: 1, prince: 1, princess: 1 };

function leisure(S, a, c) {
  const hh = S.hhs[a.hh], st = S.setts[hh.sett], b = homeB(S, a), adult = a.age >= 15, royal = hh.id === S.royalHH, opts = [];
  const tav = S.blds[S.tavern], ch = S.blds[S.churchB], dT = Math.hypot(a.x - tav.dx, a.y - tav.dy), dC = Math.hypot(a.x - ch.dx, a.y - ch.dy);
  if (a.age < 15) { opts.push(['play', c.hr < 19 ? 4 : 0.2], ['rest', 1.5]); }
  else {
    if (!royal && c.hr >= 16 && c.hr < 21.3 && hh.coins >= 1 && dT < 55 && a.role !== 'priest') opts.push(['tavern', (a.sex === 'm' ? 2 : 0.4) + (60 - a.soc) / 15 + (has(a, 'merry') ? 3 : 0) - (dT > 30 ? 1.5 : 0)]);
    if (c.hr < 19.5 && dC < 50) opts.push(['pray', 0.3 + (55 - a.pie) / 14 + (has(a, 'pious') ? 2.5 : 0) + (c.hr >= 16.6 && c.hr < 18 ? 1.2 : 0)]);
    opts.push(['gather', 1.6 + (60 - a.soc) / 18]); if (!royal) opts.push(['visit', 0.6]);
    if (c.wd === 6 && a.sex === 'm' && a.age < 60 && c.hr >= 12.5 && c.hr < 18 && c.season < 3 && a.role !== 'priest') opts.push(['archery', 2.6]);
    opts.push(['rest', 1.2 + (50 - a.rest) / 8 + (c.hr > 20 ? 2 : 0)]);
    if (a.spouse < 0 && sweetheart(S, a)) opts.push(['woo', 3]);
  }
  let tot = 0; for (const o of opts) { o[1] = Math.max(0.05, o[1]); tot += o[1]; } let r = rng(S) * tot, ch2 = opts[0][0]; for (const o of opts) { r -= o[1]; if (r <= 0) { ch2 = o[0]; break; } }
  switch (ch2) {
    case 'tavern': { hh.coins -= 1; const th = S.hhs[S.blds[S.tavern].hh]; if (th) th.coins += 0.6; return goB(S, a, tav, 'tavern', ri(S, 50, 110), { wlab: 'идёт в таверну' }); }
    case 'pray': return goB(S, a, ch, 'pray', ri(S, 25, 45), { wlab: 'идёт в церковь' });
    case 'archery': { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'archery', ri(S, 40, 80), {}); }
    case 'gather': { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 70), {}); }
    case 'visit': { const cand = []; for (const id of a.kids) cand.push(id); if (a.father >= 0) cand.push(a.father); if (a.mother >= 0) cand.push(a.mother); let bf = -1, bv = 4; for (const k in a.rel) if (a.rel[k] > bv) { bv = a.rel[k]; bf = +k; } if (bf >= 0) cand.push(bf);
      const ok = cand.map(i => S.agents[i]).filter(o => o && o.alive && o.hh !== a.hh && !o.away); if (ok.length) { const o = pick(S, ok), b2 = S.blds[o.home]; if (Math.hypot(b2.dx - a.x, b2.dy - a.y) < 45) return go(S, a, b2.dx, b2.dy, 'visit', ri(S, 30, 60), { inside: true, bld: b2.id, wlab: 'идёт в гости' }); }
      const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 60), {}); }
    case 'woo': { const l = sweetheart(S, a); if (l && !l.inside && !l.away && Math.hypot(l.x - a.x, l.y - a.y) < 40) { const p = near(S, Math.floor(l.x), Math.floor(l.y), 1); return go(S, a, p[0], p[1], 'woo', ri(S, 20, 40), { wlab: 'спешит на свидание' }); } const w = st.well; return go(S, a, w[0], w[1], 'gather', ri(S, 20, 40), {}); }
    case 'play': { const p = rng(S) < 0.5 ? pick(S, st.gather) : near(S, b.dx, b.dy, 3); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); }
    default: if (c.hr > 8 && c.hr < 19 && c.season < 3 && rng(S) < 0.35) { const p = near(S, b.dx, b.dy, 1); return go(S, a, p[0], p[1], 'sit', ri(S, 30, 60), {}); } return goB(S, a, b, 'rest', ri(S, 40, 80));
  }
}
function attends(S, a, ev) { if (a.age < 3 || a.away || a.ctl) return false; if (Array.isArray(ev.who)) return ev.who.indexOf(a.id) >= 0; if (a.role === 'guard' && a.shift !== 1) return false; if (ev.who === 'town') return S.hhs[a.hh].sett <= 1; return true; }

function decide(S, a) {
  const day = dayOf(S), m = S.t % DAY, hr = m / 60, wd = day % 7, doy = day % YEARD, season = (doy / 7) | 0, d0 = day * DAY;
  const c = { day, m, hr, wd, doy, season, d0 };
  if (a.age < 3) return goB(S, a, homeB(S, a), 'infant', 180);
  for (const ev of S.sched) {
    if (ev.day !== day || ev.done || hr < ev.h0 - ev.lead || hr >= ev.h1 - 0.15 || !attends(S, a, ev)) continue;
    if (Math.hypot(a.x - ev.x, a.y - ev.y) / SPEED > ev.h1 * 60 - m - 10) continue;
    const p = near(S, ev.x, ev.y, ev.r || 2); return go(S, a, p[0], p[1], ev.kind, 0, { endAt: d0 + Math.round(ev.h1 * 60), wlab: ev.wlab || '' });
  }
  const nightG = a.role === 'guard' && a.shift === 2;
  if (nightG) { if (hr >= 20.5 || hr < 5.5) { const p = rng(S) < 0.5 ? pick(S, S.spots.gate) : pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'guard', ri(S, 60, 120), { wlab: 'ночной обход' }); } if (hr >= 7.5 && hr < 14.5) return goB(S, a, homeB(S, a), 'sleep', 0, { endAt: d0 + 870 }); }
  else if (hr >= a.bd2 || m < Math.floor(a.wk * 60)) return goB(S, a, homeB(S, a), 'sleep', 0, { endAt: nextWake(S, a) });
  const bit = hr < 10 ? 1 : hr < 15.5 ? 2 : 4;
  const inMeal = hr < a.wk + 2.2 || (hr >= 11.5 && hr < 13.3) || (hr >= 18.3 && hr < 20.6);
  if ((inMeal && !(a.fl & bit)) || (a.sat < 22 && S.t - a.lastEat > 200)) return eat(S, a, bit);
  if (wd === 6 && !(a.role === 'guard' && a.shift === 0)) {
    const ch = S.blds[S.churchB];
    if (a.role === 'priest') { if (hr >= 7.3 && hr < 10.7) return goB(S, a, ch, 'preach', 0, { endAt: d0 + 645 }); }
    else if (!(a.fl & 32)) {
      if (hr >= 7.1 && hr < 10.5) { const eta = m + Math.hypot(a.x - ch.dx, a.y - ch.dy) / SPEED * 1.25; if (hr < 9.5 && eta < 560) { const p = pick(S, S.spots.church); return go(S, a, p[0], p[1], 'churchyard', 0, { endAt: d0 + 570, wlab: 'идёт к мессе' }); } if (eta < 632) return goB(S, a, ch, 'mass', 0, { endAt: d0 + 645, wlab: 'идёт к мессе' }); a.fl |= 32; }
    } else if (hr >= 10.7 && hr < 11.5 && !(a.fl & 64)) { a.fl |= 64; const p = pick(S, S.spots.church); return go(S, a, p[0], p[1], 'churchyard', ri(S, 20, 45), {}); }
  }
  const wOn = season === 3 ? (hr >= 8 && hr < 11.5) || (hr >= 13 && hr < 16.5) : (hr >= 6.3 && hr < 11.5) || (hr >= 13 && hr < 18);
  const key = a.age < 15 ? 'child' : a.role, fn = WORK[key];
  if (fn && (ALWAYS[key] || (wOn && wd !== 6))) { if (fn(S, a, c)) return true; }
  return leisure(S, a, c);
}

function stepAgent(S, a) {
  if (a.away) { if (S.t >= a.until) { a.away = false; a.inside = false; const hh = S.hhs[a.hh]; hh.coins += ri(S, 10, 22); log(S, cap(full(a)) + ' ' + G(a, 'вернулся', 'вернулась') + ' из поездки с барышом и новостями.', [a.id], 'road'); decide(S, a); } return; }
  const act = a.act;
  if (a.age < 3) a.sat = 70; a.sat -= 0.055; if (a.sat <= 0) { a.sat = 0; a.hp -= 0.012; if (a.hp <= 0) { die(S, a, 'от голода'); return; } } else if (a.hp < 100 && a.sat > 40) a.hp += 0.004;
  if (act === 'sleep') a.rest += 0.21; else if (RESTA[act]) a.rest += 0.04; else a.rest -= HARD[act] ? 0.075 : 0.05;
  if (a.rest > 100) a.rest = 100; else if (a.rest < 0) a.rest = 0;
  a.soc += SOC[act] ? 0.07 : -0.03; if (a.soc < 0) a.soc = 0; else if (a.soc > 100) a.soc = 100;
  a.pie += (act === 'pray' || act === 'mass' || act === 'preach') ? 0.22 : -0.012; if (a.pie < 0) a.pie = 0; else if (a.pie > 100) a.pie = 100;
  if (a.path) {
    let sp = SPEED * (a.age < 7 ? 0.6 : a.age < 13 ? 0.85 : a.age > 65 ? 0.65 : 1) * (a.hp < 50 ? 0.7 : 1);
    const tcur = S.tt[idx(Math.floor(a.x), Math.floor(a.y))]; if (tcur === T.ROAD || tcur === T.SQUARE || tcur === T.BRIDGE) sp *= 1.2;
    while (sp > 0 && a.path) {
      const ti = a.path[a.pi], tx = (ti % W) + 0.5, ty = ((ti / W) | 0) + 0.5, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
      if (d > 0.001) a.dir = Math.atan2(dy, dx);
      if (d <= sp) { a.x = tx; a.y = ty; sp -= d; a.pi++; if (a.pi >= a.path.length) { arrive(S, a); } } else { a.x += dx / d * sp; a.y += dy / d * sp; sp = 0; }
    }
  } else if (S.t >= a.until) {
    finish(S, a); if (!a.alive || a.away) return;
    if (a.ctl) { a.act = 'idle'; a.inside = false; a.until = S.t + 30; a.thought = think(S, a); } else decide(S, a);
  }
}

// ---------- общение ----------
function eligible(S, m, f, minAge) {
  const A = minAge || 18; if (!m.alive || !f.alive || m.sex === f.sex || m.spouse >= 0 || f.spouse >= 0 || m.age < A || f.age < A || m.age > 60 || f.age > 52 || Math.abs(m.age - f.age) > 15) return false;
  const NO = { priest: 1, king: 1, queen: 1, prince: 1, princess: 1 }; if (NO[m.role] || NO[f.role]) return false;
  if (m.betro >= 0 && m.betro !== f.id) return false; if (f.betro >= 0 && f.betro !== m.id) return false;
  const anc = x => { const s = [x.id]; for (const p of [x.father, x.mother]) if (p >= 0) { s.push(p); const pp = S.agents[p]; if (pp.father >= 0) s.push(pp.father); if (pp.mother >= 0) s.push(pp.mother); } return s; };
  const am = anc(m), af = anc(f); for (const i of am) if (af.indexOf(i) >= 0) return false; return kinOk(S, m, f);
}
function talk(S, a, b, loud) {
  let d = 1 + rng(S) * 2; if (has(a, 'kind') || has(b, 'kind')) d += 0.7; if (has(a, 'merry') || has(b, 'merry')) d += 0.5; if (has(a, 'shy') && has(b, 'shy')) d -= 0.5;
  let quarrel = false; if ((has(a, 'grumpy') || has(b, 'grumpy')) && rng(S) < 0.1) { d = -3; quarrel = true; }
  if (a.sex !== b.sex && a.spouse < 0 && b.spouse < 0 && a.age >= 17 && b.age >= 17) d *= 1.6;
  a.rel[b.id] = (a.rel[b.id] || 0) + d; b.rel[a.id] = (b.rel[a.id] || 0) + d; a.soc = Math.min(100, a.soc + 5); b.soc = Math.min(100, b.soc + 5);
  const line = quarrel ? pick(S, ['Да что ты понимаешь!', 'Не твоего ума дело!', 'Тьфу на тебя!']) : (a.age < 12 ? pick(S, ['Догоняй!', 'Чур, я рыцарь!', 'А спорим?', 'Смотри, жук!']) : pick(S, TALK));
  if (!a.inside || loud) S.fx.push({ k: 'say', id: a.id, text: line });
  if (quarrel && a.age >= 15 && b.age >= 15 && a.hh !== b.hh) hrelAdd(S, a.hh, b.hh, -3);
  if (quarrel && a.age >= 15 && b.age >= 15 && rng(S) < 0.02) log(S, cap(full(a)) + ' и ' + full(b) + ' крепко повздорили. Соседи еле разняли.', [a.id, b.id], 'talk');
  return { line, quarrel, d };
}
function social(S) {
  justice(S); societyTick(S);
  const groups = new Map();
  for (const a of S.agents) { if (!a.alive || a.away || !SOC[a.act] || a.age < 3) continue; const key = a.inside ? 'b' + a.bld : ((a.x / 3) | 0) + ',' + ((a.y / 3) | 0); let g = groups.get(key); if (!g) groups.set(key, g = []); g.push(a); }
  for (const g of groups.values()) { if (g.length < 2) continue; const n = Math.min(4, g.length >> 1); for (let k = 0; k < n; k++) { if (rng(S) > 0.5) continue; const a = pick(S, g), b = pick(S, g); if (a !== b && ((a.age < 13) === (b.age < 13))) talk(S, a, b); } }
}

// ---------- жизнь и смерть ----------
function vacate(S, hh) { if (hh.inst || hh.members.length) return; const b = S.blds[hh.home]; if (b && b.hh === hh.id) b.hh = -1; hh.home = -1; }
function moveTo(S, a, hh) { const old = S.hhs[a.hh]; old.members = old.members.filter(i => i !== a.id); a.hh = hh.id; a.home = hh.home; hh.members.push(a.id); vacate(S, old); }
function newHome(S, sett, kind) {
  let b = S.blds.find(x => x.hh === -1 && x.sett === sett && (x.type === 'cottage' || x.type === 'hut' || (x.type === 'townhouse' && x.id !== S.rectory)));
  if (!b) { b = placeHouse(S, sett, sett === 1 ? 'townhouse' : kind === 'fish' || kind === 'wood' ? 'hut' : 'cottage', sett === 1 ? 'Дом горожанина' : 'Новый двор', sett === 1 ? 8 : 3, sett === 1 ? 24 : 18); if (!b) return null; computeReach(S); S.fx.push({ k: 'build', id: b.id }); for (const o of S.agents) if (o.alive && o.path && o.q) { const p = findPath(S, Math.floor(o.x), Math.floor(o.y), o.q.x, o.q.y, 0); if (p && p.length) { o.path = p; o.pi = 0; } } }
  return b;
}
function marry(S, m, f) {
  if (!m.alive || !f.alive) return; m.spouse = f.id; f.spouse = m.id; m.betro = f.betro = -1; m.widow = f.widow = false; S.stats.weddings++; wedKin(S, m, f);
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh];
  if (mh.id === S.royalHH) { if (fh.id !== mh.id) moveTo(S, f, mh); if (m.role === 'king') f.role = 'queen'; }
  else {
    f.sur = m.sur; const others = h => h.members.some(i => i !== m.id && i !== f.id && S.agents[i].age >= 18);
    const kidsOf = (p, h) => h.members.map(i => S.agents[i]).filter(k => k.age < 15 && (k.father === p.id || k.mother === p.id));
    if (!mh.inst && !others(mh)) { const ks = kidsOf(f, fh); moveTo(S, f, mh); ks.forEach(k => moveTo(S, k, mh)); }
    else if (!fh.inst && !others(fh)) { const ks = kidsOf(m, mh); moveTo(S, m, fh); ks.forEach(k => moveTo(S, k, fh)); fh.sur = m.sur; }
    else {
      const sett = mh.inst ? 1 : mh.sett, kind = mh.inst ? 'town' : mh.kind; const b = newHome(S, sett, kind);
      if (b) { const nh = mkHH(S, { home: b.id, kind, sett, sur: m.sur, field: mh.inst ? -1 : mh.field, coins: 6 }); const share = mh.inst ? 30 : Math.min(mh.food * 0.25, 120); if (!mh.inst) mh.food -= share; nh.food = share + 20; const ks = kidsOf(m, mh).concat(kidsOf(f, fh)); moveTo(S, m, nh); moveTo(S, f, nh); ks.forEach(k => moveTo(S, k, nh));
        if (kind === 'farm') { const st = S.setts[sett]; const fl = placeField(S, st.cx, st.cy, nh.id, 6, 26, false); if (fl) { nh.field = fl.id; S.fx.push({ k: 'terrain' }); log(S, 'Молодые ' + m.sur + ' расчистили под пашню новый надел близ ' + st.name + '.', [m.id, f.id], 'build'); } }
        log(S, cap(m.name) + ' и ' + f.name + ' ' + m.sur + ' поставили свой дом в ' + S.setts[sett].name + '.', [m.id, f.id], 'build'); }
      else moveTo(S, f, mh);
    }
  }
  mem(S, m, 'Обвенчался с ' + nameIns(f) + '.'); mem(S, f, 'Обвенчалась с ' + nameIns(m) + '.');
  log(S, 'Отец ' + S.agents[S.priest].name + ' обвенчал ' + nameAcc(m) + ' и ' + nameAcc(f) + (m.sur ? ' ' + m.sur : '') + '. ' + (mh.id === S.royalHH ? 'Королевство празднует.' : 'Гуляла вся округа.'), [m.id, f.id], 'wed');
}
function nextSunday(day) { let d = day + 1; while (d % 7 !== 6) d++; return d; }
function betroth(S, m, f, arranged) {
  m.betro = f.id; f.betro = m.id; const day = dayOf(S); const wday = nextSunday(day + 1);
  const who = S.hhs[m.hh].members.concat(S.hhs[f.hh].members, [S.priest, m.id, f.id]);
  S.sched.push({ day: wday, h0: 11.4, h1: 12.5, lead: 0.7, kind: 'wedding', who: mh_all(S, m, f, who), x: 46, y: 52, r: 2, data: [m.id, f.id] });
  mem(S, m, 'Помолвлен с ' + nameIns(f) + '.'); mem(S, f, 'Помолвлена с ' + nameIns(m) + '.');
  log(S, arranged ? 'Родня сосватала: ' + full(m) + ' и ' + full(f) + ' помолвлены.' : cap(full(m)) + ' посватался к ' + nameDat(f) + (f.sur ? ' ' + f.sur : '') + ' — и получил согласие.', [m.id, f.id], 'wed');
}
function mh_all(S, m, f, who) { return S.hhs[m.hh].id === S.royalHH ? 'town' : who; }
const HAZ = [[1, 0.10], [5, 0.035], [15, 0.008], [40, 0.007], [50, 0.018], [60, 0.04], [70, 0.09], [80, 0.2], [200, 0.38]];
function die(S, a, cause) {
  const day = dayOf(S), hh = S.hhs[a.hh], lab = roleLabel(S, a); a.alive = false; a.path = null; a.inside = true; a.diedT = S.t; a.cause = cause; S.stats.deaths++; inherit(S, a, hh);
  hh.members = hh.members.filter(i => i !== a.id);
  const griev = (o, text) => { if (o && o.alive) { o.grief = day; o.griefFor = a.id; mem(S, o, text); } };
  const sp = S.agents[a.spouse]; if (sp && sp.alive) { sp.spouse = -1; sp.widow = true; griev(sp, 'Не стало ' + G(a, 'мужа', 'жены') + ' — ' + nameGen(a) + '.'); }
  for (const k of a.kids) griev(S.agents[k], G(a, 'Умер отец.', 'Умерла мать.'));
  griev(S.agents[a.father], 'Не стало ' + G(a, 'сына', 'дочери') + ' ' + nameGen(a) + '.'); griev(S.agents[a.mother], 'Не стало ' + G(a, 'сына', 'дочери') + ' ' + nameGen(a) + '.');
  if (a.betro >= 0) { const o = S.agents[a.betro]; o.betro = -1; S.sched = S.sched.filter(e => !(e.kind === 'wedding' && e.data.indexOf(a.id) >= 0)); griev(o, 'Свадьбе не бывать.'); }
  log(S, cap(full(a)) + ', ' + lab + ', ' + G(a, 'умер', 'умерла') + ' ' + cause + (a.age < 1 ? ', не прожив и года.' : '. ' + G(a, 'Ему', 'Ей') + ' ' + (a.age < 5 ? 'шёл ' + (a.age + 1) + '-й год.' : 'было ' + a.age + ' ' + plural(a.age, 'год', 'года', 'лет') + '.')), [a.id], 'death');
  const fam = a.kids.concat([a.spouse, a.father, a.mother, S.priest], hh.members).filter(i => i >= 0);
  S.sched.push({ day: day + 1, h0: 15, h1: 15.8, lead: 1.2, kind: 'funeral', who: fam, x: S.grave.x + 3, y: S.grave.y + 2, r: 2, data: [a.id], wlab: 'идёт на похороны' });
  // преемники
  if (a.id === S.king) succession(S, a);
  else if (a.role === 'priest') S.vacant.push({ role: 'priest', day });
  else if (a.role === 'steward') { const k = S.agents.find(x => x.alive && x.role === 'knight'); if (k) { k.role = 'steward'; S.steward = k.id; log(S, 'Король назначил сэра ' + nameAcc(k) + ' новым сенешалем.', [k.id], 'crown'); } }
  else if (SHOP[a.role]) { const ads = hh.members.map(i => S.agents[i]).filter(x => x.age >= 15); if (!ads.some(x => x.role === a.role)) { const w = ads[0]; if (w) { w.role = a.role; log(S, cap(full(w)) + ' теперь ведёт дело: ' + roleLabel(S, w) + '.', [w.id], 'work'); } else S.vacant.push({ role: a.role, bld: hh.home, day }); } }
  // сироты
  const adults = hh.members.map(i => S.agents[i]).filter(x => x.age >= 15);
  if (!adults.length && hh.members.length && !hh.inst) {
    const kids = hh.members.map(i => S.agents[i]); let kin = null;
    for (const k of kids) { for (const pid of [k.father, k.mother]) { const p = S.agents[pid]; if (!p) continue; for (const gp of [p.father, p.mother]) { const g = S.agents[gp]; if (g && g.alive) kin = g; } for (const sid of (S.agents[p.father] || { kids: [] }).kids) { const u = S.agents[sid]; if (u.alive && u.age >= 18 && u.hh !== hh.id) kin = kin || u; } } }
    const dest = kin ? S.hhs[kin.hh] : S.hhs[S.rectHH];
    kids.forEach(k => moveTo(S, k, dest)); log(S, kin ? 'Сирот ' + hh.sur + ' ' + G(kin, 'взял', 'взяла') + ' к себе ' + full(kin) + '.' : 'Сирот ' + hh.sur + ' приютила церковь.', kids.map(k => k.id), 'death');
  }
  vacate(S, hh); if (a.ctl) S.fx.push({ k: 'ctlDead', id: a.id });
}
function succession(S, old) {
  const kids = old.kids.map(i => S.agents[i]).filter(k => k.alive); kids.sort((x, y) => x.sex === y.sex ? y.age - x.age : x.sex === 'm' ? -1 : 1);
  let heir = kids[0], how = ''; if (!heir) { const q = S.agents[old.spouse]; if (q && q.alive) { heir = q; how = 'Наследников нет: корону приняла вдовствующая королева. '; } }
  if (!heir) { heir = S.agents[S.steward]; if (!heir || !heir.alive) heir = S.agents.find(x => x.alive && x.role === 'knight') || S.agents.find(x => x.alive && x.age >= 20); how = 'Династия пресеклась. Совет избрал нового государя. '; if (heir.hh !== S.royalHH) moveTo(S, heir, S.hhs[S.royalHH]); const sp = S.agents[heir.spouse]; if (sp && sp.alive) moveTo(S, sp, S.hhs[S.royalHH]); }
  heir.role = 'king'; S.king = heir.id; S.reign++; const sp = S.agents[heir.spouse]; if (sp && sp.alive) sp.role = 'queen';
  mem(S, heir, 'Корона Элдмира отныне на моей голове.');
  log(S, 'Король умер. ' + how + 'Да здравствует ' + G(heir, 'король ', 'королева ') + heir.name + '!' + (heir.age < 15 ? ' Государь ещё дитя: до совершеннолетия правит сенешаль.' : ''), [heir.id], 'crown');
}
function birth(S, mo) {
  const fa = S.agents[mo.spouse], hh = S.hhs[mo.hh], sex = rng(S) < 0.51 ? 'm' : 'f';
  const k = mkA(S, { sex, age: 0, sur: mo.sur, father: fa.id, mother: mo.id, role: 'child', name: uniqName(S, hh, sex), act: 'infant', sat: 80 }); join(S, k, hh); k.born = dayOf(S); k.bday = dayOf(S) % YEARD; k.until = S.t + 60; k.inside = true;
  fa.kids.push(k.id); mo.kids.push(k.id); mo.lastBirth = dayOf(S); S.stats.births++;
  mem(S, mo, G(k, 'Родился сын ', 'Родилась дочь ') + k.name + '.'); mem(S, fa, G(k, 'Родился сын ', 'Родилась дочь ') + k.name + '.');
  log(S, 'У ' + fullGen(fa) + ' и ' + nameGen(mo) + G(k, ' родился сын ', ' родилась дочь ') + k.name + '.', [k.id, mo.id, fa.id], 'birth');
  if (rng(S) < 0.012) die(S, mo, 'родами');
}
function arriveFamily(S, hh, text) {
  const st = S.setts[hh.sett]; let e = S.edges[0], bd = 1e9; for (const ed of S.edges) { const d = Math.hypot(ed[0] - st.cx, ed[1] - st.cy); if (d < bd) { bd = d; e = ed; } }
  const b = S.blds[hh.home];
  for (const id of hh.members) { const a = S.agents[id]; a.x = e[0] + 0.5; a.y = e[1] + 0.5; a.inside = false; a.act = 'idle'; a.born = dayOf(S) - a.age * YEARD; go(S, a, b.dx, b.dy, 'arrive', 90, { inside: true, bld: b.id, wlab: 'идёт к новому дому' }); mem(S, a, 'Пришли в Элдмир из ' + text + '.'); }
}
function immigrate(S, role, kind, sett, opts) {
  const b = (opts && opts.bld != null && S.blds[opts.bld].hh === -1) ? S.blds[opts.bld] : newHome(S, sett, kind); if (!b) return null;
  const hh = mkFamily(S, Object.assign({ home: b.id, kind, sett, role, coins: 12 }, opts || {}));
  if (kind === 'farm') { const old = S.fields.find(f => !f.dem && !S.hhs.some(h => h.field === f.id && h.members.length)); if (old) { hh.field = old.id; old.hh = hh.id; } else { const st = S.setts[sett]; const fl = placeField(S, st.cx, st.cy, hh.id, 6, 26, false); if (fl) { hh.field = fl.id; S.fx.push({ k: 'terrain' }); } else { const h2 = S.hhs.find(h => h.field >= 0 && h.sett === sett); if (h2) hh.field = h2.field; } } hh.food = hh.members.length * 40; }
  const from = pick(S, FROM); arriveFamily(S, hh, from); return { hh, from };
}
function relief(S, day, season) {
  const poor = S.hhs.filter(h => !h.inst && h.kind !== 'castle' && h.members.length && h.food < h.members.length * 1.5);
  for (const h of poor) { if (h.coins >= 2) { const c = Math.min(Math.floor(h.coins), h.members.length * 2); h.coins -= c; h.food += c * 4; } }
  const still = poor.filter(h => h.food < h.members.length * 1.5); if (!still.length) return;
  let alms = 0; for (const h of still) { const need = h.members.length * 6; if (S.churchStore >= need) { S.churchStore -= need; h.food += need; alms++; } }
  if (alms && day - (S.lastAlms || -99) > 13) { S.lastAlms = day; log(S, 'Отец ' + S.agents[S.priest].name + ' раздал хлеб из церковной десятины ' + alms + ' ' + plural(alms, 'голодающему двору', 'голодающим дворам', 'голодающим дворам') + '.', [S.priest], 'alms'); }
  const hungry = still.filter(h => h.food < h.members.length * 1.5);
  if (hungry.length >= 3 && S.granary > 600 && day - (S.lastGrant || -99) > 5) { S.lastGrant = day; for (const h of hungry) { h.food += h.members.length * 12; S.granary -= h.members.length * 12; } const k = S.agents[S.king]; log(S, cap(full(k)) + ' ' + G(k, 'велел', 'велела') + ' открыть амбары: ' + hungry.length + ' ' + plural(hungry.length, 'двор получил', 'двора получили', 'дворов получили') + ' зерно. Народ славит государя.', [k.id], 'crown'); }
}
function happening(S, day, wd) {
  const A = r => { const l = S.agents.filter(x => x.alive && !x.away && x.role === r && x.age >= 15); return l.length ? pick(S, l) : null; };
  const r = ri(S, 0, 9); let a, b;
  if (r === 0 && wd === 5 && (a = A('guard'))) log(S, 'Стражник ' + a.name + ' ' + a.sur + ' поймал на торгу карманника. Вора выставили у позорного столба.', [a.id], 'talk');
  else if (r === 1) log(S, 'У Хартвуда видели волка. Дровосеки ходят в лес по двое.', [], 'talk');
  else if (r === 2) log(S, 'Через Торнбридж прошёл странствующий монах. Принёс вести из Святой земли и ушёл на север.', [], 'road');
  else if (r === 3 && (a = A('fisher'))) log(S, cap(full(a)) + ' вытащил щуку длиной в руку. В Милфорде только об этом и говорят.', [a.id], 'talk');
  else if (r === 4 && (a = A('farmer'))) { S.hhs[a.hh].coins = Math.max(0, S.hhs[a.hh].coins - 1); S.treasury += 1; log(S, 'Корова со двора ' + a.sur + ' забрела на королевскую полосу. Сенешаль взыскал пеню.', [a.id], 'talk'); }
  else if (r === 5 && (a = A('minstrel'))) log(S, 'Менестрель ' + a.name + ' сложил новую балладу. В таверне её требуют петь по три раза.', [a.id], 'talk');
  else if (r === 6 && (a = A('knight')) && (b = A('knight')) && a !== b) log(S, 'Сэр ' + a.name + ' и сэр ' + b.name + ' бились на потеху двору. Верх взял сэр ' + a.name + '.', [a.id, b.id], 'talk');
  else if (r === 7 && (a = A('farmer')) && (b = A('farmer')) && a.hh !== b.hh) log(S, 'Король рассудил тяжбу о меже между дворами ' + a.sur + ' и ' + b.sur + '.', [a.id, b.id, S.king], 'crown');
  else if (r === 8 && (a = A('smith'))) log(S, 'Кузнец ' + a.name + ' выковал новый лемех. Говорят, режет глину как масло.', [a.id], 'work');
  else if (r === 9 && (a = A('miller'))) log(S, 'На мельнице треснул жёрнов. ' + cap(a.name) + ' ' + a.sur + ' чинил его до ночи.', [a.id], 'work');
}

function dailyTick(S) {
  const day = dayOf(S), doy = day % YEARD, wd = day % 7, season = (doy / 7) | 0, year = Y0 + ((day / YEARD) | 0);
  S.sched = S.sched.filter(e => e.day >= day);
  if (wd === 0) prune(S);
  growFounded(S); economy(S); society(S); kin(S);
  if (doy === 0 && day > 0) { S.weather = 0.62 + rng(S) * 0.66; S.weatherTold = false; for (const f of S.fields) { f.work = 0; f.left = 1; } S.fx.push({ k: 'terrain' }); }
  if (doy % 7 === 0) log(S, ['Весна ' + year + ' года. Сошёл снег, крестьяне выводят волов на пашню.', 'Лето. Хлеба поднялись, начинается покос.', 'Осень. Пора жатвы: серпы наточены, амбары ждут зерна.', 'Зима. Поля под снегом, дым над каждой крышей.'][season], [], 'season');
  if (doy === 9 && !S.weatherTold) { S.weatherTold = true; if (S.weather < 0.82) log(S, 'Засуха. Колос тощий — быть голодной зиме.', [], 'season'); else if (S.weather > 1.12) log(S, 'Дожди в меру, солнце в меру. Год обещает добрый урожай.', [], 'season'); }
  if (doy === 13) { S.sched.push({ day, h0: 19, h1: 21.5, lead: 1.5, kind: 'bonfire', who: 'all', x: 42, y: 54, r: 3, wlab: 'идёт на праздник' }); log(S, 'Иванов день. Вечером на площади Торнбриджа зажгут большой костёр.', [], 'feast'); }
  if (doy === 20) {
    S.sched.push({ day, h0: 16, h1: 19.5, lead: 1.5, kind: 'feast', who: 'all', x: 42, y: 54, r: 3, wlab: 'идёт на праздник' }); const h = S.harv;
    log(S, 'Михайлов день. Урожай собран: в королевский амбар легло ' + Math.round(h.dem + h.rent) + ' мер зерна, церкви отошла десятина — ' + Math.round(h.tithe) + ' мер. Вечером праздник урожая.', [], 'feast');
    for (const f of S.fields) f.left = 0; S.harv = { dem: 0, rent: 0, tithe: 0, own: 0 };
    if (S.granary > 2600) { const sold = S.granary - 2600; S.granary = 2600; S.treasury += sold / 6; log(S, 'Сенешаль продал купцам излишки зерна: казна пополнилась на ' + Math.round(sold / 6) + ' монет.', [S.steward], 'crown'); }
  }
  if (doy === 24) { S.sched.push({ day, h0: 15.5, h1: 19.5, lead: 1.5, kind: 'feast', who: 'town', x: 40, y: 33, r: 3, wlab: 'идёт на пир в замок' }); log(S, 'Рождество. ' + cap(title(S.agents[S.king])) + S.agents[S.king].name + ' даёт пир во дворе замка.', [S.king], 'feast'); }
  if (wd === 0) { const n = S.hhs[S.barHH].members.length; S.hhs[S.barHH].coins += n * 2; S.treasury += 14 - n * 2; for (const h of S.hhs) if (!h.inst && h.coins > 40) { const tax = (h.coins - 40) * 0.2; h.coins -= tax; S.treasury += tax; } if (S.treasury > 600) S.treasury -= (S.treasury - 600) * 0.12; }
  const list = S.agents.slice();
  for (const a of list) {
    if (!a.alive) continue; a.fl = 0;
    if (doy === a.bday && day > a.born) {
      a.age++;
      if (a.age === 15 && a.role === 'child') comeOfAge(S, a, false);
      if (a.age === 64 && (a.role === 'farmer' || a.role === 'house' || a.role === 'woodcutter' || a.role === 'fisher' || a.role === 'shepherd' || a.role === 'guard')) { if (a.role === 'guard' && a.hh === S.barHH) { /* остаётся в казарме */ } a.role = 'elder'; mem(S, a, 'Силы уже не те. Работу оставляю молодым.'); }
    }
    let hz = 0.38; for (const h of HAZ) if (a.age < h[0]) { hz = h[1]; break; }
    const p = hz / YEARD * (season === 3 ? 1.5 : 1) * (a.hp < 50 ? 3 : 1);
    if (rng(S) < p) { const cause = a.age >= 62 ? 'от старости' : a.age < 5 ? 'от детской хвори' : pick(S, a.role === 'woodcutter' ? ['под упавшим деревом', 'от лихорадки'] : a.role === 'fisher' ? ['утонув в реке', 'от грудной хвори'] : ['от лихорадки', 'от грудной хвори', 'от горячки', 'после долгой болезни']); die(S, a, cause); }
  }
  // рождения
  const pop = S.agents.reduce((n, a) => n + (a.alive ? 1 : 0), 0);
  for (const a of list) { if (!a.alive || a.sex !== 'f' || a.spouse < 0 || a.age < 18 || a.age > 42) continue; const h = S.agents[a.spouse]; if (!h.alive || h.away) continue; const kids = a.kids.filter(i => S.agents[i].alive).length; if (day - a.lastBirth > 24 && kids < 7 && rng(S) < (pop > 210 ? 0.005 : 0.012)) birth(S, a); }
  // сватовство
  for (const m of list) {
    if (!m.alive || m.sex !== 'm' || m.spouse >= 0 || m.betro >= 0 || m.age < 18 || m.away) continue;
    if (m.role === 'prince' && rng(S) < 0.05) { const br = mkA(S, { sex: 'f', age: ri(S, 18, 23), role: 'princess' }); join(S, br, S.hhs[S.royalHH]); const e = S.edges[0]; br.x = e[0] + 0.5; br.y = e[1] + 0.5; br.inside = false; br.born = day - br.age * YEARD; const kb = S.blds[S.keep]; go(S, br, kb.dx, kb.dy, 'arrive', 120, { inside: true, bld: kb.id, wlab: 'едет в замок' }); const rl = pick(S, REALMS); mem(S, br, 'Покинула дом в ' + rl + ' ради короны Элдмира.'); m.betro = br.id; br.betro = m.id; S.sched.push({ day: nextSunday(day + 1), h0: 11.4, h1: 12.5, lead: 0.7, kind: 'wedding', who: 'town', x: 46, y: 52, r: 3, data: [m.id, br.id] }); log(S, 'Принцесса ' + br.name + ' из ' + rl + ' прибыла в Элдмир: она обручена с принцем ' + nameIns(m) + '.', [br.id, m.id], 'crown'); continue; }
    let best = null, bv = 14; for (const k in m.rel) { const v = m.rel[k]; if (v >= bv) { const f = S.agents[k]; if (f && eligible(S, m, f)) { bv = v; best = f; } } }
    if (best && rng(S) < 0.5) { betroth(S, m, best, false); continue; }
    if (m.age >= 21 && rng(S) < 0.04) { const c = list.filter(f => f.sex === 'f' && eligible(S, m, f) && f.betro < 0); if (c.length) { c.sort((x, y) => (m.rel[y.id] || 0) - (m.rel[x.id] || 0)); betroth(S, m, c[Math.min(c.length - 1, ri(S, 0, 2))], true); } }
  }
  // вакансии и переселенцы
  S.vacant = S.vacant.filter(v => {
    if (day < v.day + 3) return true;
    if (v.role === 'priest') { const p = mkA(S, { sex: 'm', age: ri(S, 30, 50), role: 'priest' }); p.traits = ['pious', pick(S, ['kind', 'grumpy', 'dreamer'])]; join(S, p, S.hhs[S.rectHH]); S.priest = p.id; arriveFamily(S, { sett: 1, home: S.rectory, members: [p.id] }, pick(S, FROM)); log(S, 'Епископ прислал нового священника: отец ' + p.name + ' принял приход св. Освальда.', [p.id], 'road'); return false; }
    if (v.bld != null && S.blds[v.bld].hh !== -1) return false;
    const r = immigrate(S, v.role, 'town', 1, { bld: v.bld }); if (r) log(S, 'В Торнбридж из ' + r.from + ' пришёл новый ' + ROLE[v.role][0] + ' — ' + full(S.agents[r.hh.members[0]]) + ' с семьёй.', r.hh.members.slice(), 'road'); return false;
  });
  if (wd === 0 && day > 0) {
    const guards = S.agents.filter(a => a.alive && a.role === 'guard'); if (guards.length < 5) { const c = S.agents.filter(a => a.alive && a.sex === 'm' && a.role === 'farmer' && a.spouse < 0 && a.age >= 16 && a.age < 28 && !a.ctl); if (c.length) { const g = pick(S, c); g.role = 'guard'; g.shift = guards.length % 3; moveTo(S, g, S.hhs[S.barHH]); mem(S, g, 'Взят в королевскую стражу.'); log(S, cap(full(g)) + ' взят в королевскую стражу.', [g.id], 'work'); } }
    const empty = S.blds.filter(b => b.hh === -1 && (b.type === 'cottage' || b.type === 'hut')); if (empty.length && pop < 170 && rng(S) < 0.5) { const b = pick(S, empty); const kind = b.name.indexOf('Рыбац') >= 0 ? 'fish' : b.name.indexOf('дровосек') >= 0 ? 'wood' : b.name.indexOf('пастух') >= 0 ? 'herd' : 'farm'; const role = { fish: 'fisher', wood: 'woodcutter', herd: 'shepherd', farm: 'farmer' }[kind]; const r = immigrate(S, role, kind, b.sett, { bld: b.id }); if (r) log(S, 'Семья ' + r.hh.sur + ' пришла из ' + r.from + ' и заняла пустующий двор в ' + S.setts[b.sett].name + '.', r.hh.members.slice(), 'road'); }
  }
  relief(S, day, season);
  if (rng(S) < 0.3) happening(S, day, wd);
}
function completeEv(S, ev) {
  if (ev.kind === 'wedding') { const m = S.agents[ev.data[0]], f = S.agents[ev.data[1]]; if (m.alive && f.alive && m.betro === f.id) marry(S, m, f); }
  else if (ev.kind === 'funeral') { S.graves++; S.fx.push({ k: 'grave' }); }
}
function step(S) {
  S.t++; const m = S.t % DAY;
  if (m === 0) dailyTick(S);
  if (S.t % 10 === 0) social(S);
  if (m % 6 === 0 && S.sched.length) { const day = dayOf(S); for (const ev of S.sched) if (!ev.done && ev.day === day && m >= Math.round(ev.h1 * 60)) { ev.done = true; completeEv(S, ev); } }
  const ag = S.agents; for (let i = 0; i < ag.length; i++) { const a = ag[i]; if (a.alive) stepAgent(S, a); }
}

// ===== общество: достаток, нужда, воровство, недовольство, бунты =====
const CLS = ['нищие', 'бедняки', 'середняки', 'зажиточные', 'богачи', 'знать'], RIOT_AT = 9;
function hhClass(h) { if (h.kind === 'castle' || h.inst || h.noble) return 5; const per = (h.coins + h.food * 0.25 + (h.field >= 0 ? 30 : 0)) / Math.max(1, h.members.length); return per < 5 ? 0 : per < 13 ? 1 : per < 34 ? 2 : per < 80 ? 3 : 4; }
function society(S) {
  const day = dayOf(S);
  for (const st of S.setts) st.soc = { pop: 0, cls: [0, 0, 0, 0, 0, 0], hungry: 0, crime: Math.round(((st.soc && st.soc.crime) || 0) * 0.93 * 100) / 100, unrest: (st.soc && st.soc.unrest) || 0 };
  for (const h of S.hhs) { if (!h.members.length) continue; h.cls = hhClass(h); const so = S.setts[h.sett].soc, n = h.members.length; so.pop += n; so.cls[h.cls] += n; if (h.cls < 5 && h.food < n * 1.2) so.hungry += n; }
  let U = 0, P = 0; for (const st of S.setts) { const so = st.soc; if (!so.pop) continue; const poor = (so.cls[0] + so.cls[1] * 0.4) / so.pop, hung = so.hungry / so.pop; so.unrest = Math.round(Math.min(100, so.unrest * 0.88 + poor * 9 + hung * 22 + so.crime * 0.6) * 10) / 10; U += so.unrest * so.pop; P += so.pop; }
  S.unrest = Math.round(U / Math.max(1, P) * 10) / 10;
  for (const h of S.hhs) { // нужда толкает на кражу
    if (h.cls !== 0 || !h.members.length || h.food >= h.members.length * 1.5 || rng(S) > 0.4) continue;
    const th = h.members.map(i => S.agents[i]).filter(a => a.alive && !a.away && !a.ctl && a.age >= 13 && a.age < 56 && !a.plan).sort((a, b) => (a.sex === 'm' ? 0 : 1) - (b.sex === 'm' ? 0 : 1))[0]; if (!th) continue;
    const tg = S.hhs.filter(o => o.sett === h.sett && o !== h && o.members.length && o.cls >= 2 && o.cls < 5 && o.food > 25).sort((a, b) => b.food - a.food)[0]; if (!tg) continue;
    th.plan = { k: 'steal', hh: tg.id, t: day * DAY + 23 * 60 + ri(S, 0, 150) };
  }
  if (S.unrest > RIOT_AT && day - (S.lastRiot === undefined ? -99 : S.lastRiot) > 12 && !S.riot) { // голодный бунт
    const men = S.agents.filter(a => a.alive && !a.away && !a.ctl && a.sex === 'm' && a.age >= 16 && a.age < 55 && S.hhs[a.hh].cls <= 1 && a.role !== 'guard' && a.role !== 'knight').slice(0, 16);
    if (men.length >= 5) { S.riot = { day, ids: men.map(a => a.id), t: day * DAY + 11 * 60, phase: 0 }; S.lastRiot = day; }
  }
}
function societyTick(S) {
  for (const a of S.agents) {
    const p = a.plan; if (!p) continue; if (!a.alive) { a.plan = null; continue; } if (S.t < p.t) continue; const tg = S.hhs[p.hh], b = tg && S.blds[tg.home]; if (!b || a.away || a.ctl || S.t > p.t + 240) { a.plan = null; continue; }
    if (Math.hypot(a.x - (b.dx + 0.5), a.y - (b.dy + 0.5)) > 2.6 || a.inside) { if (!p.go || !a.path) { p.go = 1; go(S, a, b.dx, b.dy, 'idle', 12, { wlab: 'крадётся в темноте' }); } continue; }
    const ws = witnesses(S, a.x, a.y, a, null), st = S.setts[tg.sett], own = S.hhs[a.hh]; a.plan = null; if (st.soc) st.soc.crime += 1; S.crimes = (S.crimes || 0) + 1;
    if (ws.length) { hrelAdd(S, own.id, tg.id, -15); a.wanted = S.t + 2 * DAY; a.crime = 1; a.infamy = (a.infamy || 0) + 1; for (const o of ws) o.rel[a.id] = (o.rel[a.id] || 0) - 8; S.fx.push({ k: 'say', id: ws[0].id, text: 'Держи вора!' }); log(S, cap(full(a)) + ' ' + G(a, 'пойман', 'поймана') + ' на краже у двора ' + tg.sur + ' (' + st.name + '). Дома у ' + G(a, 'него', 'неё') + ' пустые закрома.', [a.id], 'talk'); }
    else { const take = Math.min(14, Math.floor(tg.food * 0.3)); tg.food -= take; own.food += take; mem(S, a, 'Украл' + G(a, '', 'а') + ' зерно, чтобы дома не голодали.'); if (rng(S) < 0.6) log(S, 'У двора ' + tg.sur + ' (' + st.name + ') ночью пропало зерно. Вора никто не видел.', [tg.members[0]], 'talk'); }
    const hb = homeB(S, a); if (hb) goB(S, a, hb, 'sleep', 0, { endAt: nextWake(S, a) });
  }
  const r = S.riot; if (!r || S.t < r.t) return; const gate = S.spots.gate[0], men = r.ids.map(i => S.agents[i]).filter(a => a.alive && !a.away);
  if (r.phase === 0) { r.phase = 1; if (men.length < 3) { S.riot = null; return; } for (const a of men) go(S, a, gate[0] + ri(S, -1, 2), gate[1] + 1 + ri(S, 0, 2), 'idle', 150, { wlab: 'идёт к замку требовать хлеба' }); S.fx.push({ k: 'say', id: men[0].id, text: 'Хлеба!' }); log(S, 'Голодные идут к воротам замка: ' + men.length + ' ' + plural(men.length, 'мужик', 'мужика', 'мужиков') + ' из бедных дворов требуют открыть амбар.', [men[0].id], 'crown'); return; }
  if (S.t < r.t + 110) return; const king = S.agents[S.king], mercy = (S.granary > 260 && (!king || (king.id + S.seed) % 3 !== 0)) || ((r.players || 0) >= 2 && S.granary > 120), poor = S.hhs.filter(h => h.members.length && h.cls <= 1);
  if (mercy) { let out = 0; for (const h of poor) { if (S.granary - out < 80) break; h.food += 14; out += 14; } S.granary -= out; for (const st of S.setts) if (st.soc) st.soc.unrest = Math.max(0, st.soc.unrest - 16); for (const a of men) { if (king) a.rel[king.id] = (a.rel[king.id] || 0) + 8; const hb = homeB(S, a); if (hb) goB(S, a, hb, 'rest', 60, { wlab: 'несёт зерно домой' }); } log(S, (king ? cap(full(king)) : 'Король') + ' вышел к воротам и велел открыть амбар: бедным дворам роздано ' + out + ' мер зерна. Толпа разошлась с миром.', king ? [king.id] : [], 'crown'); }
  else { const guards = S.agents.filter(a => a.alive && !a.away && (a.role === 'guard' || a.role === 'knight')); let beaten = 0; for (const a of men) { if (beaten >= 5 || a.inside || !guards.length) continue; a.hp = Math.max(8, a.hp - 28 - rng(S) * 20); S.fx.push({ k: 'hit', id: a.id, by: guards[beaten % guards.length].id, nx: 0, ny: 1 }); beaten++; } for (const a of men) { if (king) a.rel[king.id] = (a.rel[king.id] || 0) - 15; const hb = homeB(S, a); if (hb) goB(S, a, hb, 'rest', 120, { wlab: 'бредёт домой' }); } for (const st of S.setts) if (st.soc) st.soc.unrest = Math.max(0, st.soc.unrest - 7); log(S, 'Ворота замка не открылись. Стража разогнала толпу древками копий, избито ' + beaten + '. Этого не забудут.', king ? [king.id] : [], 'crown'); }
  S.riot = null;
}

// ---------- рычаги игрока: милостыня, зерно, кража, подкуп, сход и толпа ----------
function nearAgent(S, a, r, f) { let best = null, bd = r; for (const o of S.agents) { if (o === a || !o.alive || o.inside || o.away || o.age < 3 || (f && !f(o))) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; best = o; } } return best; }
function settAt(S, a) { let best = S.setts[S.hhs[a.hh].sett], bd = 22; for (const st of S.setts) { const d = Math.hypot(st.cx - a.x, st.cy - a.y); if (d < bd) { bd = d; best = st; } } return best; }
function civic(S, a, cmd) {
  const hh = S.hhs[a.hh]; if (a.inside) return 'Сначала выйдите на улицу.';
  if (cmd === 'alms') {
    if (hh.coins < 2) return 'В кошеле пусто.'; const o = nearAgent(S, a, 2.6); if (!o) return 'Рядом никого. Подойдите к тому, кому хотите помочь.'; const th = S.hhs[o.hh], poor = th.cls !== undefined && th.cls <= 1;
    hh.coins -= 2; th.coins += 2; o.rel[a.id] = (o.rel[a.id] || 0) + (poor ? 9 : 3); a.rel[o.id] = (a.rel[o.id] || 0) + 2; a.fame = (a.fame || 0) + 1; for (const w of witnesses(S, a.x, a.y, a, o)) w.rel[a.id] = (w.rel[a.id] || 0) + 1;
    const st = S.setts[th.sett]; if (poor && st.soc) st.soc.unrest = Math.max(0, Math.round((st.soc.unrest - 0.3) * 10) / 10); S.fx.push({ k: 'say', id: o.id, text: poor ? 'Спаси тебя Бог!' : 'Благодарствую.' }); mem(S, o, cap(full(a)) + ' ' + G(a, 'подал', 'подала') + ' мне две монеты.');
    return cap(full(o)) + ' ' + G(o, 'принял', 'приняла') + ' две монеты.' + (poor ? ' Двор бедный — этого не забудут.' : ' Двор не бедствует, но добро помнят.');
  }
  if (cmd === 'gift') {
    if (hh.food < 26) return 'Самим едва хватает: нужно больше 26 мер припасов.'; const st = settAt(S, a), tg = S.hhs.filter(h => h.sett === st.id && h !== hh && h.members.length && h.cls !== undefined && h.cls <= 1).sort((x, y) => x.food / x.members.length - y.food / y.members.length)[0]; if (!tg) return 'Здесь сейчас нет бедствующих дворов (' + st.name + ').';
    hh.food -= 12; tg.food += 12; hrelAdd(S, hh.id, tg.id, 8); for (const i of tg.members) { const o = S.agents[i]; o.rel[a.id] = (o.rel[a.id] || 0) + 8; } a.fame = (a.fame || 0) + 2; if (st.soc) st.soc.unrest = Math.max(0, Math.round((st.soc.unrest - 1.5) * 10) / 10);
    log(S, cap(full(a)) + ' ' + G(a, 'отдал', 'отдала') + ' двору ' + tg.sur + ' (' + st.name + ') 12 мер зерна.', [a.id], 'alms'); return 'Двор ' + tg.sur + ' получил 12 мер зерна. Здесь стало спокойнее (' + st.name + ').';
  }
  if (cmd === 'steal') {
    let b = null, bd = 2.7; for (const q of S.blds) { if (q.hh < 0 || q.hh === a.hh || !S.hhs[q.hh] || !S.hhs[q.hh].members.length) continue; const d = Math.hypot(q.dx + 0.5 - a.x, q.dy + 0.5 - a.y); if (d < bd) { bd = d; b = q; } } if (!b) return 'Подойдите к двери чужого дома.';
    const tg = S.hhs[b.hh], st = S.setts[tg.sett], ws = witnesses(S, a.x, a.y, a, null), awake = tg.members.map(i => S.agents[i]).filter(o => o.alive && o.inside && o.bld === b.id && o.act !== 'sleep' && o.act !== 'infant' && o.age >= 6); if (st.soc) st.soc.crime += 1; S.crimes = (S.crimes || 0) + 1;
    if (ws.length || awake.length) { hrelAdd(S, hh.id, tg.id, -15); a.wanted = Math.max(a.wanted || 0, S.t + 2 * DAY); a.crime = Math.max(a.crime || 0, 1); a.infamy = (a.infamy || 0) + 1; for (const o of ws.concat(awake)) o.rel[a.id] = (o.rel[a.id] || 0) - 8; S.fx.push({ k: 'say', id: (ws[0] || awake[0]).id, text: 'Держи вора!' }); log(S, cap(full(a)) + ' ' + G(a, 'пойман', 'поймана') + ' на краже у двора ' + tg.sur + ' (' + st.name + ').', [a.id], 'talk'); return awake.length && !ws.length ? 'Хозяева не спали. Вас узнали, стража уже ищет.' : 'Вас заметили: ' + ws.length + '. Стража уже ищет.'; }
    const f = Math.min(14, Math.floor(tg.food * 0.3)), c = Math.min(5, Math.floor(tg.coins * 0.3)); tg.food -= f; tg.coins -= c; hh.food += f; hh.coins += c; mem(S, a, 'Обокрал' + G(a, '', 'а') + ' двор ' + tg.sur + '.'); if (rng(S) < 0.7) log(S, 'У двора ' + tg.sur + ' (' + st.name + ') пропало добро. Вора никто не видел.', [tg.members[0]], 'talk');
    return 'Никто не видел. Унесли: ' + f + ' мер зерна и ' + c + ' ' + plural(c, 'монету', 'монеты', 'монет') + '.';
  }
  if (cmd === 'bribe') {
    if (!(a.wanted > S.t)) return 'Страже не за что вас искать.'; const g = nearAgent(S, a, 3.6, o => o.role === 'guard' || o.role === 'knight'); if (!g) return 'Рядом нет стражника.'; const cost = a.crime >= 2 ? 30 : 6; if (hh.coins < cost) return 'Нужно ' + cost + ' монет, а в кошеле ' + Math.floor(hh.coins) + '.';
    hh.coins -= cost; S.hhs[g.hh].coins += cost; if (a.crime >= 2 && rng(S) < 0.5) { S.fx.push({ k: 'say', id: g.id, text: 'Ко мне! Он здесь!' }); return cap(full(g)) + ' взял деньги и кликнул своих. За убийство так просто не откупиться.'; }
    a.wanted = 0; a.crime = 0; g.rel[a.id] = (g.rel[a.id] || 0) + 4; return cap(full(g)) + ' спрятал монеты и отвернулся. Вас больше не ищут.';
  }
  if (cmd === 'rally') {
    const r = S.riot, gate = S.spots.gate[0];
    if (r && r.phase === 1) { if (Math.hypot(a.x - gate[0], a.y - gate[1]) > 11) return 'Толпа собралась у ворот замка. Идите туда.'; if (r.ids.indexOf(a.id) >= 0) return 'Вы уже в толпе. Ждите, что решит король.'; r.ids.push(a.id); r.players = (r.players || 0) + 1; S.fx.push({ k: 'say', id: a.id, text: 'Хлеба!' }); return 'Вы встали в толпу. Чем больше народу, тем труднее королю отказать.'; }
    if (a.rallyT > S.t) return 'Вы уже говорили недавно. Дайте словам разойтись.'; const st = settAt(S, a), poor = S.agents.filter(o => o !== a && o.alive && !o.inside && !o.away && o.age >= 15 && S.hhs[o.hh].cls !== undefined && S.hhs[o.hh].cls <= 1 && Math.hypot(o.x - a.x, o.y - a.y) < 6.5); if (poor.length < 3) return 'Некого поднимать: рядом должно быть хотя бы трое бедняков.';
    a.rallyT = S.t + 360; a.infamy = (a.infamy || 0) + 1; if (st.soc) st.soc.unrest = Math.min(100, Math.round((st.soc.unrest + 2.5) * 10) / 10); for (const o of poor) o.rel[a.id] = (o.rel[a.id] || 0) + 3; S.fx.push({ k: 'say', id: a.id, text: 'Доколе терпеть?!' }, { k: 'say', id: poor[0].id, text: 'Верно говорит!' });
    const seen = witnesses(S, a.x, a.y, a, null).some(o => o.role === 'guard' || o.role === 'knight'); if (seen) { a.wanted = Math.max(a.wanted || 0, S.t + 2 * DAY); a.crime = Math.max(a.crime || 0, 1); }
    log(S, cap(full(a)) + ' мутит народ (' + st.name + '): говорит о хлебе и о том, чей амбар полон.', [a.id], 'talk'); return 'Вас слушали ' + poor.length + '. Недовольство выросло (' + st.name + ').' + (seen ? ' Стражник всё слышал — вас ищут.' : '');
  }
  return '';
}

// ===== хозяйство: ресурсы, ремёсла, рынок и цены, долги, земля, стройка, наследственность =====
Object.assign(ROLE, { miner: ['рудокоп', 'рудокоп'], weaver: ['ткач', 'ткачиха'], mason: ['каменщик', 'каменщица'], labourer: ['батрак', 'батрачка'] });
const RES = ['wood', 'stone', 'iron', 'wool', 'tools', 'cloth'], RESN = { wood: 'дрова', stone: 'камень', iron: 'железо', wool: 'шерсть', tools: 'инструмент', cloth: 'сукно' }, BASEP = { wood: 0.5, stone: 0.8, iron: 2, wool: 1.2, tools: 5, cloth: 4 };
const GEN = ['str', 'wit', 'cha', 'hlt'];
function genes(S, a) { const f = S.agents[a.father], m = S.agents[a.mother], g = {}; for (const k of GEN) { const base = f && m && f.g && m.g ? (f.g[k] + m.g[k]) / 2 + (rng(S) - 0.5) * 4 : 2 + rng(S) * 6 + rng(S) * 2; g[k] = Math.max(1, Math.min(10, Math.round(base))); } g.tall = f && m && f.g && m.g ? Math.max(0, Math.min(4, Math.round((f.g.tall + m.g.tall) / 2 + (rng(S) - 0.5) * 2))) : ri(S, 0, 4); return g; }
function stockOf(h) { if (!h.st) h.st = { stone: 0, iron: 0, wool: 0, tools: 2, cloth: Math.ceil(h.members.length / 2) }; if (h.wood === undefined) h.wood = 8; return h.st; }
const getR = (h, k) => k === 'wood' ? h.wood : h.st[k], addR = (h, k, v) => { if (k === 'wood') h.wood = Math.max(0, h.wood + v); else h.st[k] = Math.max(0, h.st[k] + v); };
function edgeSpot(S, cx, cy, type, rmax) { for (let r = 3; r < rmax; r += 2) for (let k = 0; k < 28; k++) { const an = rng(S) * 6.283, x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r); if (!inb(x, y) || x < 2 || y < 2 || x > W - 3 || y > H - 3) continue; const i = idx(x, y); if (!S.reach[i] || WALKC[S.tt[i]] === 0 || S.tt[i] === T.FIELD) continue; if (S.tt[i - 1] === type || S.tt[i + 1] === type || S.tt[i - W] === type || S.tt[i + W] === type) return [x, y]; } return null; }
WORK.miner = (S, a) => { const sp = S.spots.mine && S.spots.mine.length ? pick(S, S.spots.mine) : null; return sp ? go(S, a, sp[0], sp[1], 'idle', ri(S, 70, 110), { wlab: 'рубит камень в карьере' }) : false; };
WORK.weaver = (S, a) => { const b = homeB(S, a); return b ? goB(S, a, b, 'idle', ri(S, 80, 130), { wlab: 'ткёт сукно' }) : false; };
WORK.mason = (S, a) => { const st = S.setts[S.hhs[a.hh].sett]; return go(S, a, st.cx + ri(S, -2, 2), st.cy + ri(S, -2, 2), 'idle', ri(S, 60, 100), { wlab: 'тешет камень' }); };
WORK.labourer = (S, a) => { const e = S.hhs[a.emp], f = e && S.fields[e.field]; if (!f) return false; return go(S, a, f.x + ri(S, 0, f.w - 1), f.y + ri(S, 0, f.h - 1), 'idle', ri(S, 90, 140), { wlab: 'батрачит на чужом поле' }); };
function poolOf(S, dep) { let pool = 0; for (const id in dep) { if (id !== 't' && (!S.hhs[id] || !S.hhs[id].members.length) || dep[id] < 0.01) delete dep[id]; else pool += dep[id]; } return pool; }
function keepOf(S, h, k) { const r = h.members.map(i => S.agents[i].role); return k === 'wood' ? 12 : k === 'tools' ? (r.indexOf('smith') >= 0 ? 1 : 2) : k === 'cloth' ? (r.indexOf('weaver') >= 0 ? 1 : h.members.length * 0.3 + 1) : k === 'iron' ? (r.indexOf('smith') >= 0 ? 6 : 0) : k === 'wool' ? (r.indexOf('weaver') >= 0 ? 5 : 0) : (h.build ? 8 : 0); }
function marketBuy(S, st, h, k, n, noAdd) { const dep = st.mk.dep && st.mk.dep[k]; if (!dep || !(n > 0.01)) return 0; const pool = poolOf(S, dep); n = Math.min(n, pool); if (!(n > 0.01)) return 0; const pay = n * st.mk.p[k]; h.coins -= pay; if (!noAdd) addR(h, k, n); for (const id in dep) { const sh = dep[id] / pool; if (id === 't') S.treasury += pay * sh; else S.hhs[id].coins += pay * sh; dep[id] -= n * sh; } return n; }
function economy(S) {
  const day = dayOf(S), doy = day % YEARD, winter = doy >= 21, eco = S.eco = S.eco || { cut: 0, fields0: S.fields.length, lastBuild: -9, lastJob: -9 };
  if (!S.spots.mine) { S.spots.mine = []; for (let k = 0; k < 8; k++) { const sp = edgeSpot(S, 40, 14, T.ROCK, 40); if (sp) S.spots.mine.push(sp); } }
  for (const a of S.agents) if (a.alive && !a.g) a.g = genes(S, a);
  for (const st of S.setts) if (!st.mk) st.mk = { p: Object.assign({}, BASEP), q: { wood: 0, stone: 0, iron: 0, wool: 0, tools: 0, cloth: 0 }, dep: {} };
  const live = S.hhs.filter(h => h.members.length);
  for (const h of live) { // производство и расход
    const s = stockOf(h), ad = h.members.map(i => S.agents[i]).filter(a => a.alive && !a.away && a.age >= 15); let toolUse = 0;
    for (const a of ad) { const k = 0.75 + ((a.g ? a.g.str : 5) / 20), has = s.tools > 0.05 ? 1 : 0.6;
      if (a.role === 'woodcutter') { const q = h.wood > 40 ? 0.15 : 1; h.wood += 1.6 * k * has * q; eco.cut += 1.6 * q; toolUse++; } else if (a.role === 'shepherd') s.wool += s.wool > 30 ? 0.2 : 1.8; else if (a.role === 'miner') { s.stone += (s.stone > 30 ? 0.15 : 1.0) * k * has; s.iron += (s.iron > 24 ? 0.1 : 0.9) * k * has; toolUse++; }
      else if (a.role === 'smith') { if (s.iron >= 1 && h.wood >= 0.5 && s.tools < 16) { s.iron -= 1; h.wood -= 0.5; s.tools += 1.3; } } else if (a.role === 'weaver') { if (s.wool >= 1 && s.cloth < 16) { s.wool -= 1; s.cloth += 1; } } else if (a.role === 'farmer') toolUse++;
      else if (a.role === 'labourer') { const e = S.hhs[a.emp]; if (e && e.members.length && e.coins >= 0.5) { e.coins -= 0.5; h.coins += 0.5; e.food += 1.4; } else if (!e || !e.members.length) { a.role = 'farmer'; a.emp = undefined; } } }
    s.tools = Math.max(0, s.tools - toolUse * 0.035); h.noTools = toolUse > 0 && s.tools <= 0.05; s.cloth = Math.max(0, s.cloth - h.members.length * 0.005); if (h.coins > 80 && h.kind !== 'castle') { const sp = h.coins * 0.012; h.coins -= sp; S.treasury += sp; }
    h.wood -= winter ? 0.55 : 0.1; if (h.wood < 0) { h.wood = 0; if (winter && h.kind !== 'castle') { h.cold = (h.cold || 0) + 1; for (const i of h.members) { const a = S.agents[i]; if (!a.alive) continue; a.hp = Math.max(1, a.hp - (3.2 - (a.g ? a.g.hlt : 5) * 0.2)); if (a.hp <= 3 && (a.age < 6 || a.age > 55) && rng(S) < 0.3) die(S, a, 'от холода'); } if (h.cold === 3) log(S, 'Во дворе ' + h.sur + ' (' + S.setts[h.sett].name + ') нечем топить: дров нет третий день.', [h.members[0]], 'talk'); } } else h.cold = 0;
  }
  for (const st of S.setts) { // рынок селения: излишки сдают на прилавок, деньги приходят продавцу, когда товар купили
    const mk = st.mk, loc = live.filter(h => h.sett === st.id); mk.dep = mk.dep || {};
    for (const k of RES) {
      const dep = mk.dep[k] = mk.dep[k] || {}; let pool = poolOf(S, dep), dem = 0; const p = mk.p[k];
      for (const h of loc) { const has = getR(h, k), keep = keepOf(S, h, k); if (has > keep + 0.5 && pool < 60) { const v = Math.min(has - keep, 60 - pool); addR(h, k, -v); dep[h.id] = (dep[h.id] || 0) + v; pool += v; } }
      for (const h of loc) { const has = getR(h, k), keep = keepOf(S, h, k); if (has >= keep * 0.6 || dep[h.id] > 0) continue; const want = keep - has; dem += want; pool -= marketBuy(S, st, h, k, Math.min(want, pool, Math.max(0, (h.coins - 1) / p))); }
      mk.q[k] = Math.round(pool * 10) / 10; mk.p[k] = Math.round(Math.max(BASEP[k] * 0.35, Math.min(BASEP[k] * 5, p * (dem > pool + 0.5 ? 1.05 : pool > dem * 3 + 4 ? 0.95 : 1))) * 100) / 100;
    }
  }
  for (const h of live) { // купцы скупают там, где дёшево, и выставляют там, где дорого
    const m = h.members.map(i => S.agents[i]).find(a => a.alive && !a.away && a.role === 'merchant'); if (!m) continue; let best = null, gain = 0.3;
    for (const k of RES) for (const A of S.setts) { if (!A.mk || A.mk.q[k] < 2) continue; for (const B of S.setts) { if (B === A || !B.mk || !B.soc || !B.soc.pop || B.mk.q[k] > 40) continue; const d = B.mk.p[k] - A.mk.p[k]; if (d > gain) { gain = d; best = [k, A, B]; } } }
    if (!best) continue; const [k, A, B] = best, n = marketBuy(S, A, h, k, Math.min(8 + (m.g ? m.g.wit : 5), A.mk.q[k], Math.max(0, (h.coins - 2) / A.mk.p[k])), true); if (n < 0.5) continue;
    A.mk.q[k] -= n; B.mk.dep[k] = B.mk.dep[k] || {}; B.mk.dep[k][h.id] = (B.mk.dep[k][h.id] || 0) + n; B.mk.q[k] += n; if (rng(S) < 0.05) log(S, cap(full(m)) + ' повёз ' + RESN[k] + ': ' + A.name + ' → ' + B.name + '. Там за это дают больше.', [m.id], 'road');
  }
  for (const h of live) { // долги
    const n = h.members.length; if (h.kind === 'castle' || h.inst) continue;
    if (!h.debt && h.food < n * 4 && h.coins < 6) { const L = live.filter(o => o.sett === h.sett && o !== h && o.cls >= 3 && o.cls < 5 && o.food > o.members.length * 10 + 25).sort((x, y) => y.food - x.food)[0]; if (L) { L.food -= 20; h.food += 20; hrelAdd(S, h.id, L.id, 4); h.debt = { to: L.id, amt: 26, due: day + 28 }; if (rng(S) < 0.5) log(S, 'Двор ' + h.sur + ' занял зерно у двора ' + L.sur + ' (' + S.setts[h.sett].name + '): 20 мер, вернуть 26 через месяц.', [h.members[0]], 'talk'); } }
    else if (h.debt && day >= h.debt.due) { const L = S.hhs[h.debt.to], d = h.debt; h.debt = null; if (!L || !L.members.length) continue;
      if (h.food > n * 6 + d.amt) { h.food -= d.amt; L.food += d.amt; } else if (h.coins >= d.amt * 0.3) { h.coins -= d.amt * 0.3; L.coins += d.amt * 0.3; }
      else if (h.field >= 0 && S.fields[h.field] && S.fields[h.field].owner === undefined) { S.fields[h.field].owner = L.id; hrelAdd(S, h.id, L.id, -18); log(S, 'Двор ' + h.sur + ' не вернул долг: надел отошёл двору ' + L.sur + '. ' + h.sur + ' теперь пашут свою бывшую землю за долю урожая.', [h.members[0]], 'talk'); }
      else { const w = h.members.map(i => S.agents[i]).find(a => a.alive && a.age >= 15 && a.age < 56 && !a.ctl && (a.role === 'farmer' || a.role === 'house' && a.sex === 'm')); if (w && L.field >= 0) { w.role = 'labourer'; w.emp = L.id; log(S, cap(full(w)) + ' ' + G(w, 'пошёл', 'пошла') + ' в батраки ко двору ' + L.sur + ': долг отдавать нечем.', [w.id], 'talk'); } } }
    if (h.field >= 0) { const f = S.fields[h.field]; if (f && f.owner !== undefined && f.owner !== h.id && h.coins >= 45) { const L = S.hhs[f.owner]; h.coins -= 40; if (L) L.coins += 40; f.owner = undefined; log(S, 'Двор ' + h.sur + ' выкупил свой надел обратно за 40 монет.', [h.members[0]], 'talk'); } }
  }
  if (day - eco.lastBuild >= 2) { // достаток меняет карту: каменные дома и новые поля
    const rich = live.filter(h => h.cls >= 3 && h.cls < 5 && !h.ctlOnly).sort((x, y) => y.coins - x.coins);
    for (const h of rich) { const b = S.blds[h.home], s = stockOf(h); if (!b) continue;
      if (b.type === 'cottage' && h.coins >= 30) { h.build = 1; if (h.wood >= 12 && s.stone >= 6) { h.wood -= 10; s.stone -= 6; h.coins -= 25; h.build = 0; b.type = 'townhouse'; b.name = 'Каменный дом ' + h.sur; eco.lastBuild = day; S.fx.push({ k: 'build', id: b.id }); log(S, 'Двор ' + h.sur + ' (' + S.setts[h.sett].name + ') перестроил избу в каменный дом: камень из карьера, лес из Хартвуда.', [h.members[0]], 'build'); break; } }
      else if (h.field >= 0 && h.field2 === undefined && h.coins >= 50 && s.tools >= 1 && S.fields.length < eco.fields0 + 14) { const st = S.setts[h.sett], fl = placeField(S, st.cx, st.cy, h.id, 5, 24, false); if (fl) { h.field2 = fl.id; h.coins -= 35; eco.lastBuild = day; computeReach(S); S.fx.push({ k: 'terrain' }); log(S, 'Двор ' + h.sur + ' (' + st.name + ') распахал новое поле: земли стало больше, работать на нём будут батраки.', [h.members[0]], 'build'); break; } } }
  }
  if (doy >= 14 && doy <= 20) for (const h of live) if (h.field2 !== undefined && S.fields[h.field2]) { const f = S.fields[h.field2], hands = h.members.length >= 4 || S.agents.some(a => a.alive && a.emp === h.id); h.food += f.w * f.h * 2 / 3 * YIELD * S.weather / 7 * (hands ? 0.55 : 0.2); }
  if (eco.cut >= 70) { eco.cut -= 70; const spots = S.spots.wood, k = ri(S, 0, spots.length - 1), sp = spots[k]; let done = false; // лес отступает под топором
    for (let r = 1; r <= 4 && !done; r++) for (let dy = -r; dy <= r && !done; dy++) for (let dx = -r; dx <= r && !done; dx++) { const x = sp[0] + dx, y = sp[1] + dy; if (inb(x, y) && S.tt[idx(x, y)] === T.FOREST) { S.tt[idx(x, y)] = T.GRASS; done = true; } }
    if (!done) { const st = S.setts[5] || S.setts[1], ns = edgeSpot(S, sp[0], sp[1], T.FOREST, 46) || edgeSpot(S, st.cx, st.cy, T.FOREST, 70); if (ns) spots[k] = ns; } else { computeReach(S); S.fx.push({ k: 'terrain' }); }
  }
  if (doy === 0) { let grown = 0; for (let k = 0; k < 400 && grown < 8; k++) { const x = ri(S, 3, W - 4), y = ri(S, 3, H - 4), i = idx(x, y); if (S.tt[i] !== T.GRASS) continue; let fo = 0, bad = 0; for (const j of [i - 1, i + 1, i - W, i + W]) { if (S.tt[j] === T.FOREST) fo++; else if (S.tt[j] !== T.GRASS && S.tt[j] !== T.ROCK) bad++; } if (fo >= 2 && !bad) { S.tt[i] = T.FOREST; grown++; } } if (grown) S.fx.push({ k: 'terrain' }); }
  if (day - eco.lastJob >= 3) { // каждый может стать каждым: идут туда, где ремесло в цене
    const town = S.setts[1], need = [['tools', 'smith'], ['cloth', 'weaver'], ['stone', 'miner'], ['iron', 'miner'], ['wood', 'woodcutter']].map(([k, r]) => [Math.max(...S.setts.filter(s => s.mk && s.soc && s.soc.pop).map(s => s.mk.p[k] / BASEP[k])), k, r]).sort((x, y) => y[0] - x[0])[0];
    const CAPJ = { smith: 3, weaver: 9, miner: 9, woodcutter: 14 }, cnt = r => S.agents.filter(a => a.alive && a.role === r).length;
    const hire = live.find(h => h.field2 !== undefined && !S.agents.some(a => a.alive && a.emp === h.id)), hand = hire && S.agents.filter(a => a.alive && !a.away && !a.ctl && a.sex === 'm' && a.age >= 15 && a.age < 50 && a.role === 'farmer' && a.hh !== hire.id && S.hhs[a.hh].sett === hire.sett && S.hhs[a.hh].cls <= 2 && (S.hhs[a.hh].field < 0 || S.hhs[a.hh].members.filter(i => { const o = S.agents[i]; return o.alive && o.sex === 'm' && o.age >= 15 && o.role === 'farmer'; }).length >= 2)).sort((x, y) => S.hhs[x.hh].cls - S.hhs[y.hh].cls)[0];
    if (hand) { hand.role = 'labourer'; hand.emp = hire.id; eco.lastJob = day; log(S, cap(full(hand)) + ' нанялся в батраки ко двору ' + hire.sur + ' (' + S.setts[hire.sett].name + '): своей земли нет, а у тех поле без рук.', [hand.id], 'talk'); }
    else if (need && need[0] > 1.5 && cnt(need[2]) < CAPJ[need[2]]) { const c = S.agents.filter(a => a.alive && !a.away && !a.ctl && a.age >= 15 && a.age < 34 && S.hhs[a.hh].cls <= 2 && (a.role === 'labourer' || (a.role === 'farmer' && (S.hhs[a.hh].field < 0 || S.agents[a.father] && S.agents[a.father].alive && S.agents[a.father].hh === a.hh)) || (a.role === 'house' && a.sex === 'f' && need[2] === 'weaver' && a.spouse < 0))).sort((x, y) => (y.g ? y.g.wit + y.g.str : 0) - (x.g ? x.g.wit + x.g.str : 0))[0];
      if (c && c.role !== need[2]) { c.role = need[2]; c.emp = undefined; eco.lastJob = day; log(S, cap(full(c)) + ' ' + G(c, 'сменил', 'сменила') + ' ремесло: теперь ' + ROLE[need[2]][c.sex === 'm' ? 0 : 1] + '. ' + cap(RESN[need[1]]) + ' в цене, а рук не хватает.', [c.id], 'talk'); } }
  }
  if (day - (eco.lastNoble || -99) > 56) for (const h of live) if (!h.noble && h.kind !== 'castle' && !h.inst && h.coins >= 500 && S.agents[S.king]) { h.coins -= 350; S.treasury += 350; h.noble = 1; eco.lastNoble = day; log(S, 'Король пожаловал двору ' + h.sur + ' дворянство — за верность и триста пятьдесят монет в казну. Вчерашние простолюдины теперь знать.', [h.members[0]], 'crown'); break; }
}

// ---------- игрок в хозяйстве: рынок, ссуды, наём ----------
function econCmd(S, a, cmd, x) {
  const hh = S.hhs[a.hh], st = settAt(S, a), s = stockOf(hh); if (!st.mk) return 'Рынок здесь ещё не сложился. Загляните завтра.';
  if (cmd === 'buy' || cmd === 'sell') {
    if (Math.hypot(st.cx - a.x, st.cy - a.y) > 24) return 'До ближайшего рынка далеко. Подойдите к селению.';
    if (x === 6) { if (cmd === 'buy') { if (hh.coins < 1) return 'Нужна хотя бы монета.'; hh.coins -= 1; hh.food += 4; S.treasury += 1; return 'Куплено 4 меры зерна за монету.'; } if (hh.food < 14) return 'Зерна самим в обрез.'; hh.food -= 5; hh.coins += 1; S.granary += 5; return 'Продано 5 мер зерна в королевский амбар за монету.'; }
    const k = RES[x]; if (!k) return ''; const p = st.mk.p[k];
    if (cmd === 'buy') { if (hh.coins < p) return 'Не хватает монет: ' + RESN[k] + ' стоит ' + p + '.'; const n = marketBuy(S, st, hh, k, 1); if (n < 0.99) { if (n > 0) return 'На прилавке осталось меньше меры — забрали последнее.'; return 'На прилавке пусто (' + st.name + '): ' + RESN[k] + ' никто не привёз.'; } st.mk.q[k] = Math.round((st.mk.q[k] - 1) * 10) / 10; return 'Куплено: ' + RESN[k] + ', 1 мера за ' + p + '.'; }
    if (getR(hh, k) < 1) return 'Продавать нечего: ' + RESN[k] + ' у вас нет.'; const pay = Math.round(p * 0.7 * 100) / 100; if (S.treasury < pay + 20) return 'Скупщик разводит руками: казна пуста.'; addR(hh, k, -1); hh.coins += pay; S.treasury -= pay; st.mk.dep[k] = st.mk.dep[k] || {}; st.mk.dep[k].t = (st.mk.dep[k].t || 0) + 1; st.mk.q[k] = Math.round((st.mk.q[k] + 1) * 10) / 10; return 'Продано скупщику: ' + RESN[k] + ', 1 мера за ' + pay + '.';
  }
  if (cmd === 'lend') {
    if (hh.food < 46) return 'В долг дают от избытка: нужно больше 46 мер припасов.'; const tg = S.hhs.filter(h => h.sett === st.id && h !== hh && h.members.length && !h.debt && h.kind !== 'castle' && !h.inst && h.cls !== undefined && h.cls <= 1).sort((p, q) => p.food / p.members.length - q.food / q.members.length)[0]; if (!tg) return 'Здесь некому давать в долг (' + st.name + '): бедных дворов без долга нет.';
    hh.food -= 20; tg.food += 20; hrelAdd(S, hh.id, tg.id, 4); tg.debt = { to: hh.id, amt: 26, due: dayOf(S) + 28 }; for (const i of tg.members) S.agents[i].rel[a.id] = (S.agents[i].rel[a.id] || 0) + 3; log(S, cap(full(a)) + ' ' + G(a, 'ссудил', 'ссудила') + ' двору ' + tg.sur + ' (' + st.name + ') 20 мер зерна. Вернуть 26 через месяц — или отдать надел.', [a.id], 'talk'); return 'Двор ' + tg.sur + ' взял 20 мер, должен 26 через месяц. Не вернут — их надел перейдёт вам.';
  }
  if (cmd === 'hire') {
    if (hh.coins < 5) return 'Батраку надо платить: нужно хотя бы 5 монет.'; if (S.agents.filter(o => o.alive && o.emp === hh.id).length >= 3) return 'У вас уже трое батраков.';
    const w = S.agents.filter(o => o.alive && !o.away && !o.ctl && !o.pl && o.sex === 'm' && o.age >= 15 && o.age < 52 && o.role === 'farmer' && o.hh !== hh.id && S.hhs[o.hh].sett === st.id && S.hhs[o.hh].cls <= 2 && (S.hhs[o.hh].field < 0 || S.hhs[o.hh].members.filter(i => { const q = S.agents[i]; return q.alive && q.sex === 'm' && q.age >= 15 && q.role === 'farmer'; }).length >= 2)).sort((p, q) => S.hhs[p.hh].cls - S.hhs[q.hh].cls)[0]; if (!w) return 'Свободных рук нет (' + st.name + ').';
    w.role = 'labourer'; w.emp = hh.id; w.rel[a.id] = (w.rel[a.id] || 0) + 2; log(S, cap(full(w)) + ' нанялся в батраки к ' + G(a, 'хозяину', 'хозяйке') + ' по имени ' + full(a) + ' (' + st.name + ').', [w.id, a.id], 'talk'); return cap(full(w)) + ' теперь работает на вас: полмонеты в день ему, зерно в ваш амбар.';
  }
  if (cmd === 'fire') { const ws = S.agents.filter(o => o.alive && o.emp === hh.id); if (!ws.length) return 'У вас нет батраков.'; const w = ws[0]; w.role = 'farmer'; w.emp = undefined; w.rel[a.id] = (w.rel[a.id] || 0) - 4; return cap(full(w)) + ' рассчитан и ушёл.'; }
  return '';
}

// ===== род и дворы: отношения между домами, сватовство с расчётом, приданое, наследство =====
const hkey = (a, b) => a < b ? a + ':' + b : b + ':' + a;
function hrel(S, a, b) { return (S.hrel && S.hrel[hkey(a, b)]) || 0; }
function hrelAdd(S, a, b, d) { if (a === b || !(a >= 0) || !(b >= 0)) return; S.hrel = S.hrel || {}; const k = hkey(a, b), v = Math.max(-100, Math.min(100, (S.hrel[k] || 0) + d)); if (Math.abs(v) < 0.5) delete S.hrel[k]; else S.hrel[k] = Math.round(v * 10) / 10; }
function kinOk(S, m, f) { // родня решает, быть ли свадьбе: вражда домов и пропасть в достатке
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh]; if (!mh || !fh || mh === fh) return true; if (hrel(S, mh.id, fh.id) <= -30) return false;
  const a = mh.cls, b = fh.cls; if (a === undefined || b === undefined) return true; if ((a === 5) !== (b === 5) && Math.min(a, b) < 4) return false; return Math.abs(a - b) < 3 || (m.id * 31 + f.id * 17) % 10 < 2;
}
function wedKin(S, m, f) {
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh]; if (!mh || !fh || mh === fh || mh.id === S.royalHH) return; const dow = Math.round(Math.min(fh.coins * 0.15, 40)); fh.coins -= dow; mh.coins += dow; if (fh.st && mh.st && fh.st.cloth >= 2) { fh.st.cloth -= 1; mh.st.cloth += 1; }
  hrelAdd(S, mh.id, fh.id, 25); if (dow >= 8) log(S, 'За невестой из двора ' + fh.sur + ' дали ' + dow + ' ' + plural(dow, 'монету', 'монеты', 'монет') + ' приданого. Дворы ' + mh.sur + ' и ' + fh.sur + ' теперь родня.', [m.id, f.id], 'wed');
}
function inherit(S, a, hh) { // наследство: земля старшему, остальным доля; обделённые помнят
  if (a.age < 18 || hh.id === S.royalHH || hh.inst) return; const sp = S.agents[a.spouse]; if (sp && sp.alive && sp.hh === hh.id) return; S.stats.estates = (S.stats.estates || 0) + 1;
  const adults = hh.members.filter(i => i !== a.id && S.agents[i].alive && S.agents[i].age >= 15), heirs = a.kids.map(i => S.agents[i]).filter(k => k.alive && k.age >= 15 && k.hh !== hh.id && S.hhs[k.hh] && !S.hhs[k.hh].inst).sort((x, y) => (x.sex === 'm' ? 0 : 1) - (y.sex === 'm' ? 0 : 1) || y.age - x.age); if (!heirs.length) return;
  const last = !adults.length, share = hh.coins * (last ? 1 : 0.4) / heirs.length, hs = [...new Set(heirs.map(k => k.hh))]; let landTo = null;
  for (const k of heirs) { const kh = S.hhs[k.hh]; kh.coins += share; if (last) kh.food += hh.food / heirs.length; } hh.coins -= share * heirs.length; if (last) hh.food = 0;
  const fid = last ? hh.field : hh.field2; if (fid !== undefined && fid >= 0 && S.fields[fid]) { const el = heirs.find(k => k.sex === 'm') || heirs[0], eh = S.hhs[el.hh], f = S.fields[fid]; if (eh.field < 0) { eh.field = fid; f.hh = eh.id; landTo = el; } else if (eh.field2 === undefined) { eh.field2 = fid; f.hh = eh.id; landTo = el; } if (landTo) { if (last) hh.field = -1; else hh.field2 = undefined; for (const k of heirs) if (k.hh !== el.hh) hrelAdd(S, k.hh, el.hh, -12); } }
  if (share >= 3 || landTo) S.stats.inherited = (S.stats.inherited || 0) + 1; if (landTo) S.stats.landInh = (S.stats.landInh || 0) + 1;
  if (share >= 3 || landTo) log(S, 'Наследство двора ' + hh.sur + ': ' + (landTo ? 'надел отошёл ' + (landTo.sex === 'm' ? 'сыну' : 'дочери') + ' — ' + full(landTo) + (hs.length > 1 ? ', остальным — по ' + Math.round(share) + ' ' + plural(Math.round(share), 'монете', 'монеты', 'монет') + '. Обделённые запомнят.' : '.') : 'детям досталось по ' + Math.round(share) + ' ' + plural(Math.round(share), 'монете', 'монеты', 'монет') + '.'), heirs.slice(0, 2).map(k => k.id), 'death');
}
function kin(S) {
  const day = dayOf(S), R = S.hrel; if (!R) return; const adult = h => h.members.map(i => S.agents[i]).filter(a => a.alive && !a.away && !a.ctl && a.sex === 'm' && a.age >= 16 && a.age < 58);
  for (const k in R) {
    const [x, y] = k.split(':').map(Number), A = S.hhs[x], B = S.hhs[y], v = R[k]; if (!A || !B || !A.members.length || !B.members.length) { delete R[k]; continue; } if (day % 7 === 0) { R[k] = Math.round(v * 0.97 * 10) / 10; if (Math.abs(R[k]) < 0.5) { delete R[k]; continue; } }
    if (v <= -30 && A.sett === B.sett && rng(S) < 0.04) { const flip = rng(S) < 0.5, ag = adult(flip ? A : B)[0], vi = adult(flip ? B : A)[0]; if (ag && vi && !(ag.fight >= 0)) { ag.fight = vi.id; ag.fightT = S.t + 17 * 60; ag.blood = 0; if (rng(S) < 0.6) log(S, 'Вражда дворов ' + A.sur + ' и ' + B.sur + ' (' + S.setts[A.sett].name + '): ' + full(ag) + ' грозится проучить обидчиков. ' + full(vi) + ' ходит с оглядкой.', [ag.id, vi.id], 'talk'); } }
    else if (v <= -15 && v > -30 && S.agents[S.priest] && S.agents[S.priest].alive && rng(S) < 0.012) { hrelAdd(S, x, y, 25); log(S, cap(full(S.agents[S.priest])) + ' помирил дворы ' + A.sur + ' и ' + B.sur + ': ударили по рукам на церковном дворе.', [S.priest], 'church'); }
    else if (v >= 30) { for (const [P, Q] of [[A, B], [B, A]]) if (P.food < P.members.length * 2 && Q.food > Q.members.length * 12 + 15) { Q.food -= 10; P.food += 10; hrelAdd(S, x, y, 2); if (rng(S) < 0.3) log(S, 'Двор ' + Q.sur + ' выручил родню — двор ' + P.sur + ': 10 мер зерна до урожая.', [Q.members[0]], 'alms'); break; } }
  }
}
// ---------- поля: стадии полос ----------
function stripOf(f, x, y) { return f.sx ? Math.floor((x - f.x) * 3 / f.w) : Math.floor((y - f.y) * 3 / f.h); }
function stripStage(S, f, k) {
  const day = dayOf(S), doy = day % YEARD, year = (day / YEARD) | 0, c = (k + year) % 3;
  if (c === 0) { if (doy < 5) return ['shoots', 0]; if (doy < 10) return ['green', 0]; if (doy < 14) return ['gold', 0]; if (doy < 21) return ['reap', 1 - f.left]; return ['stubble', 0]; }
  if (c === 1) { if (doy < 3) return ['soil', 0]; if (doy < 7) return ['sown', 0]; if (doy < 10) return ['shoots', 0]; if (doy < 12) return ['green', 0]; if (doy < 14) return ['gold', 0]; if (doy < 21) return ['reap', 1 - f.left]; return ['stubble', 0]; }
  if (doy < 10) return ['fallow', 0]; if (doy < 19) return ['plowed', 0]; return ['shoots', 0];
}

// ---------- создание, сохранение ----------
const VERSION = 4;
function create(seed) {
  const S = { v: VERSION, seed: seed | 0, rs: seed | 0, t: 300, fx: [], stats: { births: 0, deaths: 0, weddings: 0 }, harv: { dem: 0, rent: 0, tithe: 0, own: 0 }, player: -1 };
  W = H = KW; N = W * H; genWorld(S); populate(S); buildSpots(S); genWild(S);
  log(S, 'Весна ' + Y0 + ' года. Сошёл снег, крестьяне выводят волов на пашню.', [], 'season');
  return S;
}
function save(S) {
  const o = {}; for (const k in S) { if (k === 'tt' || k === 'th' || k === 'reach' || k === 'fx') continue; o[k] = S[k]; }
  o.tt = Array.from(S.tt); o.th = Array.from(S.th);
  return JSON.stringify(o, (k, v) => k === 'path' ? null : v);
}
function load(json) {
  const S = typeof json === 'string' ? JSON.parse(json) : json; if (!S || S.v !== VERSION) return null;
  S.tt = Uint8Array.from(S.tt); S.th = Int8Array.from(S.th); S.fx = []; computeReach(S);
  for (const a of S.agents) { a.path = null; if (a.alive && a.act === 'walk') { if (a.q) go(S, a, a.q.x, a.q.y, a.q.act, a.q.dur, a.q); else { a.act = 'idle'; a.until = S.t; } } }
  return S;
}

// ---------- игрок ----------
function command(S, a, cmd, x, y) {
  if (!a || !a.alive) return 'Его уже нет среди живых.'; if (a.away) return 'Он в отъезде.';
  const day = dayOf(S), m = S.t % DAY, c = { day, m, hr: m / 60, wd: day % 7, doy: day % YEARD, season: ((day % YEARD) / 7) | 0, d0: day * DAY };
  const b = homeB(S, a), hh = S.hhs[a.hh];
  switch (cmd) {
    case 'move': {
      if (!inb(x, y)) return 'Туда не пройти.'; let tx = x, ty = y, o = {};
      if (WALKC[S.tt[idx(x, y)]] === 0) { const bb = S.blds.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (!bb) return 'Туда не пройти.'; tx = bb.dx; ty = bb.dy; }
      if (!S.reach[idx(tx, ty)]) return 'Туда не пройти.'; go(S, a, tx, ty, 'idle', 20, o); return '';
    }
    case 'work': { const key = a.age < 15 ? 'child' : a.role; const c2 = Object.assign({}, c, { hr: Math.min(16, Math.max(9.2, c.hr)), wd: c.wd === 6 ? 0 : c.wd }); if (!(WORK[key] && WORK[key](S, a, c2))) return 'Сейчас работы нет.'; return ''; }
    case 'eat': eat(S, a, c.hr < 10 ? 1 : c.hr < 15.5 ? 2 : 4); return hh.food < 1 && hh.kind !== 'castle' ? 'В доме пусто. Надо работать или идти на торг.' : '';
    case 'sleep': goB(S, a, b, 'sleep', 0, { endAt: (c.hr >= 19 || c.hr < 4) ? nextWake(S, a) : S.t + 120 }); return '';
    case 'home': goB(S, a, b, 'rest', 60); return '';
    case 'tavern': { if (hh.coins < 1) return 'В кошеле пусто.'; hh.coins -= 1; const th = S.hhs[S.blds[S.tavern].hh]; if (th) th.coins += 1; goB(S, a, S.blds[S.tavern], 'tavern', 80, { wlab: 'идёт в таверну' }); return ''; }
    case 'pray': goB(S, a, S.blds[S.churchB], 'pray', 40, { wlab: 'идёт в церковь' }); return '';
    case 'market': { const p = pick(S, S.spots.square); go(S, a, p[0], p[1], 'buy', 40, { wlab: 'идёт на торг' }); return ''; }
    case 'buy': case 'sell': case 'lend': case 'hire': case 'fire': return econCmd(S, a, cmd, x);
    case 'alms': case 'gift': case 'steal': case 'bribe': case 'rally': return civic(S, a, cmd);
    case 'hit': {
      if (a.inside) return 'В доме драться тесно. Выйдите на улицу.'; let best = null, bd = 1.9; for (const o of S.agents) { if (o === a || !o.alive || o.inside || o.away || o.age < 3) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; best = o; } }
      if (x >= 0 && S.agents[x] && S.agents[x] !== a) { const o = S.agents[x]; if (o.alive && !o.inside && !o.away && Math.hypot(o.x - a.x, o.y - a.y) < 2.5) best = o; }
      if (!best) return 'Бить некого. Подойдите к кому-нибудь вплотную.'; return strike(S, a, best, true);
    }
    case 'talk': {
      let best = null, bd = 3.2; for (const o of S.agents) { if (o === a || !o.alive || o.inside || o.away || o.age < 3) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; best = o; } }
      if (!best) return 'Рядом никого нет. Подойдите к кому-нибудь ближе.'; const r = talk(S, a, best, true); S.fx.push({ k: 'say', id: best.id, text: r.quarrel ? 'Сам такой!' : pick(S, TALK) });
      return cap(full(best)) + (r.quarrel ? ': вышла ссора.' : ': поговорили по душам.') + ' Приязнь ' + (r.d > 0 ? '+' : '') + r.d.toFixed(1);
    }
  }
  return '';
}
// ---------- насилие, свидетели, шум, месть и расплата ----------
function sightR(S, x, y) { const hr = (S.t % DAY) / 60, night = hr < 5 || hr > 20.5, t = S.tt[idx(clampI(x, W), clampI(y, H))]; return (night ? 3.6 : 7.5) * (t === T.FOREST ? 0.6 : 1); }
const clampI = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v)));
function witnesses(S, x, y, s1, s2) { const r = sightR(S, x, y), out = []; for (const o of S.agents) { if (o === s1 || o === s2 || !o.alive || o.inside || o.away || o.age < 4) continue; if (Math.hypot(o.x - x, o.y - y) < r) out.push(o); } return out; }
const isKin = (a, b) => a.hh === b.hh || a.spouse === b.id || a.father === b.id || a.mother === b.id || b.father === a.id || b.mother === a.id || (a.father >= 0 && a.father === b.father);
const fighter = o => o.sex === 'm' && o.age >= 16 && o.age < 58 && o.hp > 40;
function strike(S, a, v, first) {
  if (!a.alive || !v.alive) return '';
  const strong = (a.role === 'knight' || a.role === 'guard' ? 1.6 : a.role === 'smith' || a.role === 'woodcutter' || a.role === 'miner' ? 1.25 : 1) * (a.g ? 0.7 + a.g.str * 0.06 : 1), dmg = (14 + rng(S) * 22) * strong * (a.age < 15 ? 0.4 : 1);
  const dx = v.x - a.x, dy = v.y - a.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d; v.hp -= dmg; a.rel[v.id] = (a.rel[v.id] || 0) - 6; v.rel[a.id] = (v.rel[a.id] || 0) - 14;
  if (!first && !a.blood && v.hp <= 0) v.hp = 5 + rng(S) * 8; // защитники бьют до полусмерти, насмерть — только кровная месть
  const lethal = v.hp <= 0, ws = first ? witnesses(S, v.x, v.y, a, v) : [], seen = ws.length; let helpers = 0, screams = 0;
  for (const o of ws) {
    o.rel[a.id] = (o.rel[a.id] || 0) - (lethal ? 20 : 7); if (lethal) mem(S, o, 'Видел' + G(o, '', 'а') + ', как ' + full(a) + ' ' + G(a, 'убил', 'убила') + ' человека.'); if (o.ctl) continue;
    if (o.role === 'guard' || o.role === 'knight') { go(S, o, clampI(a.x, W), clampI(a.y, H), 'idle', 4, { wlab: 'бежит на шум' }); continue; }
    if (fighter(o) && helpers < 3 && (isKin(o, v) || (o.rel[v.id] || 0) > 6 || (o.id * 7 + 3) % 5 < 2)) { o.fight = a.id; o.fightT = S.t + (lethal ? 2 * DAY : 90); o.blood = lethal ? 1 : 0; helpers++; go(S, o, clampI(a.x, W), clampI(a.y, H), 'idle', 3, { wlab: 'бросается на обидчика' }); if (screams++ < 4) S.fx.push({ k: 'say', id: o.id, text: pick(S, ['А ну стой!', 'Держи его!', 'Ты что творишь?!']) }); continue; }
    const hb = homeB(S, o); if (hb) goB(S, o, hb, 'rest', 80, { wlab: 'бежит в ужасе' }); if (screams++ < 5) S.fx.push({ k: 'say', id: o.id, text: pick(S, lethal ? ['Убивают!', 'Стража! Стража!', 'Господи помилуй!', 'Убийца!'] : ['Драка!', 'Стража!', 'Разнимите их!']) });
  }
  if (first && seen) { a.wanted = Math.max(a.wanted || 0, S.t + (lethal ? 28 : 2) * DAY); a.crime = Math.max(a.crime || 0, lethal ? 2 : 1); a.infamy = (a.infamy || 0) + (lethal ? 5 : 1); }
  if (lethal) {
    hrelAdd(S, a.hh, v.hh, -60); S.fx.push({ k: 'kill', id: v.id, by: a.id, nx, ny, pow: dmg }); if (first) mem(S, a, 'На моих руках кровь: ' + full(v) + '.');
    for (const o of S.agents) if (o.alive && o !== a && !o.ctl && fighter(o) && isKin(o, v)) { o.fight = a.id; o.fightT = S.t + 4 * DAY; o.blood = 1; o.rel[a.id] = (o.rel[a.id] || 0) - 40; }
    if (first && !seen) (S.corpses = S.corpses || []).push({ id: v.id, x: v.x, y: v.y, t: S.t, by: a.id });
    log(S, cap(full(v)) + ' ' + G(v, 'убит', 'убита') + (first || !a.blood ? ' в драке' : ' из мести') + '. Удар ' + G(a, 'нанёс', 'нанесла') + ' ' + full(a) + (!first ? '.' : seen ? ' — на глазах у людей' + (helpers ? ', мужики бросились на убийцу.' : '.') : '. Свидетелей не было.'), [v.id, a.id], 'death');
    die(S, v, 'от руки ' + fullGen(a)); return first ? 'Вы убили человека. ' + (seen ? 'Это видели ' + seen + ': крик поднят, стража ищет вас, родня убитого будет мстить.' : 'Никто не видел. Тело найдут — не стойте рядом.') : '';
  }
  S.fx.push({ k: 'hit', id: v.id, by: a.id, nx, ny }); mem(S, v, 'Меня ' + G(a, 'ударил', 'ударила') + ' ' + full(a) + '.');
  if (!first) return '';
  log(S, 'Драка: ' + full(a) + ' и ' + full(v) + ' сцепились' + (seen ? ' на глазах у людей.' : '.'), [a.id, v.id], 'talk'); let back = '';
  if (!v.ctl) { if (v.age >= 15 && v.hp > 25 && rng(S) < (v.sex === 'm' ? 0.6 : 0.3)) { v.fight = a.id; v.fightT = S.t + 60; v.blood = 0; strike(S, v, a, false); back = a.alive ? ' Вам ответили ударом.' : ''; } else { const hb = homeB(S, v); if (hb) goB(S, v, hb, 'rest', 90, { wlab: 'бежит домой' }); back = ' Противник бежит.'; } }
  return 'Удар! У противника сил: ' + Math.max(0, Math.round(v.hp)) + '.' + back + (seen ? ' Вас видели: ' + seen + (helpers ? ', на вас бегут.' : '.') : ' Никто не видел.');
}
function justice(S) {
  // найденные тела
  if (S.corpses && S.corpses.length) S.corpses = S.corpses.filter(c => {
    if (S.t - c.t > 2 * DAY) return false; let f = null; for (const o of S.agents) { if (!o.alive || o.inside || o.away || o.age < 6 || o.id === c.by) continue; if (Math.hypot(o.x - c.x, o.y - c.y) < 4.5) { f = o; break; } } if (!f) return true;
    const k = S.agents[c.by], near = k && k.alive && !k.inside && Math.hypot(k.x - c.x, k.y - c.y) < 12; S.fx.push({ k: 'say', id: f.id, text: 'Тело! Здесь тело!' });
    log(S, cap(full(f)) + ' ' + G(f, 'нашёл', 'нашла') + ' тело: ' + full(S.agents[c.id]) + '. ' + (near ? 'Рядом заметили чужака — ' + full(k) + '. Стража идёт по следу.' : 'Убийцу никто не видел. Люди запирают двери.'), [f.id, c.id], 'death');
    if (near) { k.wanted = S.t + 28 * DAY; k.crime = 2; k.infamy = (k.infamy || 0) + 3; } return false; });
  // мстители и защитники
  for (const a of S.agents) {
    if (!a.alive || a.fight === undefined || a.fight < 0) continue; const v = S.agents[a.fight]; if (!v || !v.alive || S.t > a.fightT || a.hp < 25 || (!a.blood && v.hp < 32)) { a.fight = -1; continue; } if (a.inside || a.away || a.ctl || v.inside || v.away) continue;
    const d = Math.hypot(v.x - a.x, v.y - a.y); if (d < 2.4) { if (rng(S) < 0.7) strike(S, a, v, false); } else if (d < 32) go(S, a, clampI(v.x, W), clampI(v.y, H), 'idle', 3, { wlab: 'ищет обидчика' });
  }
  // стража
  for (const a of S.agents) {
    if (!a.alive || !a.wanted || a.away) continue; if (S.t > a.wanted) { a.wanted = 0; a.crime = 0; continue; } if (a.inside) continue;
    let g = null, gd = 26; for (const o of S.agents) { if (!o.alive || o.away || o.inside || o.ctl || o === a || (o.role !== 'guard' && o.role !== 'knight')) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < gd) { gd = d; g = o; } }
    if (!g) continue; if (gd > 2.6) { go(S, g, clampI(a.x, W), clampI(a.y, H), 'idle', 5, { wlab: 'гонится за преступником' }); continue; }
    const hh = S.hhs[a.hh];
    if (a.crime >= 2) { log(S, 'Суд был скорым: ' + full(a) + ' ' + G(a, 'повешен', 'повешена') + ' за убийство.', [a.id], 'death'); S.fx.push({ k: 'kill', id: a.id, by: g.id, nx: 0, ny: 0, pow: 8 }); die(S, a, 'на виселице'); }
    else { const fine = Math.min(Math.floor(hh.coins), 8); hh.coins -= fine; S.treasury += fine; a.hp = Math.max(5, a.hp - 12); a.wanted = 0; a.crime = 0; S.fx.push({ k: 'hit', id: a.id, by: g.id, nx: 0, ny: 0 }); log(S, 'Стража разняла драку. ' + cap(full(a)) + ' ' + G(a, 'получил', 'получила') + ' палок и ' + G(a, 'заплатил', 'заплатила') + ' штраф: ' + fine + ' ' + plural(fine, 'монета', 'монеты', 'монет') + '.', [a.id], 'talk'); }
  }
}
// прямое управление: игрок сам ведёт героя, сервер проверяет, что туда можно встать
function place(S, a, x, y, dir, moving) { if (!a || !a.alive || a.away) return false; const tx = Math.floor(x), ty = Math.floor(y); if (!inb(tx, ty) || WALKC[S.tt[idx(tx, ty)]] === 0) return false; a.x = x; a.y = y; a.dir = dir; a.path = null; a.q = null; a.inside = false; a.bld = -1; a.act = moving ? 'walk' : 'idle'; a.wlab = ''; a.until = S.t + 3; return true; }
function eyesOn(S, a) { return a.inside ? 0 : witnesses(S, a.x, a.y, a, null).length; }
// ---------- своё поселение в диких землях ----------
function found(S, a, name) {
  if (!a || !a.alive) return 'Некому основывать.'; if (a.inside) return 'Выйдите из дома.'; if (a.age < 15) return 'Слишком молод для такого дела.';
  S.founded = S.founded || {}; if (S.founded[a.id] !== undefined) return 'Вы уже основали поселение: ' + S.setts[S.founded[a.id]].name + '.';
  const x = Math.floor(a.x), y = Math.floor(a.y), tt = S.tt, th = S.th; if (x < 7 || y < 7 || x > W - 8 || y > H - 8) return 'Слишком близко к краю мира.';
  for (const st of S.setts) if (Math.hypot(st.cx - x, st.cy - y) < 24) return 'Слишком близко к селению ' + st.name + '. Уйдите дальше в дикие земли.';
  let ok = 0; const good = t => t === T.GRASS || t === T.FOREST || t === T.HEATH || t === T.SAND || t === T.PASTURE || t === T.ROAD;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (good(tt[idx(x + dx, y + dy)])) ok++; if (ok < 92) return 'Место не годится: нужна ровная земля без скал, воды и болот.';
  const lv = Math.max(0, th[idx(x, y)]); for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const i = idx(x + dx, y + dy); if (Math.hypot(dx, dy) < 6.2 && good(tt[i])) { tt[i] = T.GRASS; th[i] = lv; } } tt[idx(x, y)] = T.ROAD;
  const id = S.setts.length, st = { id, name, cx: x, cy: y, founder: a.id, born: S.t }; S.setts.push(st); computeReach(S);
  const well = addB(S, 'well', x + 1, y - 2, 1, 1, 'S', id, 'Колодец'); st.well = [well.dx, well.dy];
  const b = placeHouse(S, id, 'cottage', 'Двор основателя', 2, 7); if (!b) { S.setts.pop(); return 'Не нашлось места под дом.'; }
  const hh = S.hhs[a.hh], old = S.blds[hh.home]; if (old) old.hh = -1; if (hh.field >= 0 && S.fields[hh.field] && S.fields[hh.field].hh === hh.id) S.fields[hh.field].hh = -1;
  hh.home = b.id; b.hh = hh.id; hh.sett = id; hh.kind = 'farm'; for (const m of hh.members) { const o = S.agents[m]; o.home = b.id; if (o.role !== 'house' && o.age >= 15) o.role = 'farmer'; }
  const fl = placeField(S, x, y, hh.id, 4, 14, false); hh.field = fl ? fl.id : -1; hh.food = Math.max(hh.food, 60);
  computeReach(S); st.gather = []; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const i = idx(x + dx, y + dy); if (S.reach[i] && WALKC[tt[i]] > 0 && tt[i] !== T.FIELD) st.gather.push([x + dx, y + dy]); } if (!st.gather.length) st.gather.push([x, y]);
  let best = null, bd = 30; for (let yy = Math.max(1, y - 30); yy < Math.min(H - 1, y + 30); yy++) for (let xx = Math.max(1, x - 30); xx < Math.min(W - 1, x + 30); xx++) { const i = idx(xx, yy); if (!S.reach[i] || tt[i] === T.BRIDGE) continue; if (tt[i + 1] === T.WATER || tt[i - 1] === T.WATER || tt[i + W] === T.WATER || tt[i - W] === T.WATER) { const d = Math.hypot(xx - x, yy - y); if (d < bd) { bd = d; best = [xx, yy]; } } } st.wash = best;
  a.path = null; a.q = null; a.act = 'idle'; a.until = S.t; a.inside = false;
  S.founded[a.id] = id; S.fx.push({ k: 'terrain' }, { k: 'build', id: well.id }, { k: 'build', id: b.id });
  mem(S, a, 'Основал' + G(a, '', 'а') + ' ' + name + '. Отсюда всё начнётся.'); log(S, cap(full(a)) + ' ' + G(a, 'основал', 'основала') + ' в диких землях поселение ' + name + '. Первый двор, колодец и полоска пашни.', [a.id], 'build'); return '';
}
function growFounded(S) {
  for (const st of S.setts) { if (st.founder === undefined) continue; const n = S.hhs.filter(h => h.sett === st.id && h.members.length).length; if (!n || n >= 9 || rng(S) > 0.07) continue;
    const r = immigrate(S, 'farmer', 'farm', st.id, {}); if (r) log(S, 'Слух о новой земле дошёл до ' + r.from + ': в ' + st.name + ' пришли поселенцы — ' + full(S.agents[r.hh.members[0]]) + ' с семьёй.', [r.hh.members[0]], 'road'); }
}
function spawnPlayer(S, o) {
  const kind = { farmer: 'farm', woodcutter: 'wood', fisher: 'fish', shepherd: 'herd', minstrel: 'town', merchant: 'town' }[o.role] || 'farm';
  const tries = { farm: [o.sett || 2, 2, 3, 4, 5], wood: [5, 3, 2, 4], fish: [4, 3, 2], herd: [2, 3, 4], town: [1, 2, 3, 4] }[kind]; let r = null, sett = tries[0];
  for (let i = 0; i < tries.length && !r; i++) { if (i && tries.indexOf(tries[i]) < i) continue; sett = tries[i]; r = immigrate(S, o.role, kind, sett, { single: true, name: o.name, ageM: o.age || 22, sex: o.sex, coins: 15 }); }
  if (!r) return null;
  const a = S.agents[r.hh.members[0]]; r.hh.food = 30; a.ctl = true; a.pl = 1;
  log(S, cap(full(a)) + ' ' + G(a, 'пришёл', 'пришла') + ' в ' + S.setts[sett].name + ' из ' + r.from + ' искать лучшей доли.', [a.id], 'road');
  return a;
}
function control(S, a, on) { if (!a || !a.alive) return; if (on) a.ctl = true; else { a.ctl = false; if (!a.path && a.act === 'idle') a.until = S.t; } }

// ---------- чистка памяти мира: умершие не копят связи, живые не помнят всех подряд ----------
function prune(S) {
  const cut = S.t - 28 * DAY;
  for (const a of S.agents) if (!a.alive && !a.pruned && (a.diedT || 0) < cut) { a.rel = {}; a.mem = a.mem.slice(-3); a.thought = ''; a.q = null; a.path = null; a.pruned = 1; }
  for (const a of S.agents) {
    if (!a.alive) continue; const r = a.rel; let n = 0;
    for (const k in r) { const o = S.agents[k]; if (!o || o.pruned) delete r[k]; else n++; }
    if (n > 48) { const ks = Object.keys(r).sort((x, y) => Math.abs(r[x]) - Math.abs(r[y])); for (let i = 0, d = n - 48; i < ks.length && d > 0; i++) { const o = S.agents[ks[i]]; if (o.hh !== a.hh && o.id !== a.betro) { delete r[ks[i]]; d--; } } }
  }
}

root.Sim = { CLS, RES, RESN, BASEP, W, H, T, DAY, YEARD, Y0, SEASONS, WDAYS, TRAITS, ROLE, create, step, save, load, command, spawnPlayer, control, prune, found, eyesOn, place, stripOf, stripStage, full, fullGen, roleLabel, actLabel, dateStr, title, G, plural, findPath, dayOf };
})(typeof window!=='undefined'?window:globalThis);
