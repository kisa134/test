import * as THREE from './three.module.min.js';
const Sim = window.Sim, { W, H, T, DAY } = Sim;
const TEST = !!window.__TEST__, ONLINE = !!window.__ONLINE__;
const $ = s => document.querySelector(s);
const KEY = 'eldmir.world.v3';
let S = null;
const HS = 0.3, hOf = l => l < 0 ? -0.2 : l * HS;
const C = h => new THREE.Color(h);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- сцена ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST }); }
catch (e) { $('#veilText').textContent = 'Браузер не дал включить WebGL. Откройте страницу в Chrome, Edge, Firefox или Safari с аппаратным ускорением.'; throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = C(0x5f6a73); scene.fog = new THREE.Fog(0x5f6a73, 300, 380);
const camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900), camP = new THREE.PerspectiveCamera(74, 1, 0.06, 600); let camera = camO, fp = false, fpYaw = 0, fpPitch = -0.06, fpMoveT = 0, fpDirectT = 0, fpSendT = 0, fpBob = 0;
function setFP(on) { const me = S && S.agents[S.player]; if (on && (!me || !me.alive)) { on = false; } fp = on; camera = on ? camP : camO; if (on) { fpYaw = Math.atan2(Math.cos(me.dir), Math.sin(me.dir)); fpPitch = -0.06; cam.follow = me.id; try { cv.requestPointerLock(); } catch (e) { } } else { fpDirectT = 0; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } } document.body.classList.toggle('fp', on); }
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400;
const hemi = new THREE.HemisphereLight(0xbfd9ff, 0x6b5a3c, 1.5);
scene.add(sun, sun.target, hemi);
const world = new THREE.Group(); scene.add(world);
const cam = { x: 42, z: 50, yaw: Math.PI / 4, zoom: 1.3, el: 0.66, follow: -1 };
const groundY = (x, z) => { const tx = clamp(Math.floor(x), 0, W - 1), ty = clamp(Math.floor(z), 0, H - 1); return hOf(S.th[ty * W + tx]); };
function placeCamera() {
  const w = renderer.domElement.clientWidth || innerWidth, h = renderer.domElement.clientHeight || innerHeight, a = w / h, hh = 20 / cam.zoom;
  if (fp) { const me = S.agents[S.player]; if (!me || !me.alive || me.away) setFP(false); else { const dr = fpDirectT > 0 || RX[me.id] === undefined, x = dr ? me.x : RX[me.id], z = dr ? me.y : RZ[me.id], y = groundY(x, z) + 0.98 + Math.sin(fpBob) * 0.028, cp = Math.cos(fpPitch); cam.x = x; cam.z = z; camP.aspect = a; camP.position.set(x, y, z); camP.lookAt(x + Math.sin(fpYaw) * cp, y + Math.sin(fpPitch), z + Math.cos(fpYaw) * cp); camP.updateProjectionMatrix(); camP.updateMatrixWorld(); return; } }
  const camera = camO; camera.left = -hh * a; camera.right = hh * a; camera.top = hh; camera.bottom = -hh;
  const ty = 0.3, d = 320;
  camera.position.set(cam.x + Math.sin(cam.yaw) * Math.cos(cam.el) * d, ty + Math.sin(cam.el) * d, cam.z + Math.cos(cam.yaw) * Math.cos(cam.el) * d);
  camera.lookAt(cam.x, ty, cam.z); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); placeCamera(); }
addEventListener('resize', resize);

// ---------- свет по часам ----------
const KEYS = [ // час, солнце, сила, небо, земля, сила полусферы, фон и туман
  [0, 0x7f93c8, 0.3, 0x1c2745, 0x0b0d16, 0.5, 0x05070d], [4.6, 0x7f93c8, 0.3, 0x1c2745, 0x0b0d16, 0.5, 0x05070d], [5.8, 0xff9a5a, 1.1, 0x6b7896, 0x3a322c, 0.8, 0x43383f], [7.5, 0xffdcae, 2.4, 0x9aa9bd, 0x4f463a, 1.2, 0x56606a],
  [12, 0xfff0d8, 2.9, 0xa9b6c6, 0x554a3c, 1.35, 0x5f6a73], [16.5, 0xffe0b4, 2.6, 0xa3aebf, 0x554a3c, 1.25, 0x5b656e], [18.6, 0xff8748, 1.3, 0x7a7594, 0x3a312c, 0.8, 0x4a3840], [20, 0x8a82c8, 0.5, 0x2a3358, 0x10121c, 0.6, 0x10142a], [21.2, 0x7f93c8, 0.3, 0x1c2745, 0x0b0d16, 0.5, 0x05070d], [24, 0x7f93c8, 0.3, 0x1c2745, 0x0b0d16, 0.5, 0x05070d]
].map(k => [k[0], C(k[1]), k[2], C(k[3]), C(k[4]), k[5], C(k[6])]);
let nightF = 0;
function setLight(hr) {
  let i = 0; while (i < KEYS.length - 2 && hr >= KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hr - a[0]) / (b[0] - a[0]), 0, 1);
  sun.color.lerpColors(a[1], b[1], t); sun.intensity = a[2] + (b[2] - a[2]) * t; hemi.color.lerpColors(a[3], b[3], t); hemi.groundColor.lerpColors(a[4], b[4], t); hemi.intensity = a[5] + (b[5] - a[5]) * t; scene.background.lerpColors(a[6], b[6], t);
  const day = hr > 5.2 && hr < 20.2; let ang, el;
  if (day) { const p = (hr - 5.2) / 15; ang = Math.PI * (0.15 + 0.7 * p); el = 0.28 + Math.sin(p * Math.PI) * 0.75; } else { ang = Math.PI * 0.7; el = 0.85; }
  const dx = Math.cos(ang) * Math.cos(el), dy = Math.sin(el), dz = 0.45 * Math.cos(el) + 0.2;
  sun.target.position.set(cam.x, 0, cam.z); sun.position.set(cam.x + dx * 150, dy * 150, cam.z + dz * 150);
  const s = fp ? 38 : clamp(27 / cam.zoom, 22, 75), sc = sun.shadow.camera; if (sc.right !== s) { sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.updateProjectionMatrix(); }
  nightF = hr < 5 || hr > 20.6 ? 1 : hr < 6.2 ? (6.2 - hr) / 1.2 : hr > 18.9 ? (hr - 18.9) / 1.7 : 0;
}

// ---------- цвета земли ----------
const P = { marsh: C(0x3b4a2e), marsh2: C(0x2a3a30), sand: C(0xb9a676), heath: C(0x6a5a4a), heath2: C(0x6e4a66), grassS: C(0x5f7f3e), grassU: C(0x526f38), grassA: C(0x7d7840), snow: C(0xd5dde4), forest: C(0x2e4a2a), forestA: C(0x5d5230), road: C(0x86705a), square: C(0x8a8780), yard: C(0x7d7362), grave: C(0x4a5f3c), rock: C(0x7c7b78), rock2: C(0x5e5d5b), water: C(0x29536a), water2: C(0x1c3f56), ice: C(0xa9c0cc), pasture: C(0x6d8c48), bridge: C(0x5f4630), earth: C(0x4f3e2c), build: C(0x6f6350),
  soil: C(0x58402b), sown: C(0x4a3625), shoots: C(0x6a7a3e), green: C(0x4a7f33), gold: C(0xc09a3e), stubble: C(0x9a8650), fallow: C(0x6d7240), plowed: C(0x4d3825) };
const tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
function seasonF() { const d = (S.t / DAY) % 28; return { d, snow: d >= 21 ? Math.min(1, (d - 21) / 1.5) : d < 1.2 && S.t > DAY * 2 ? 1 - d / 1.2 : 0, autumn: d >= 13 && d < 21.5 ? Math.min(1, (d - 13) / 2.5) : 0 }; }
let fieldOf = null;
function indexFields() { fieldOf = new Int16Array(W * H).fill(-1); for (const f of S.fields) for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) fieldOf[y * W + x] = f.id; }
function tileColor(x, y, sf, out) {
  const i = y * W + x, t = S.tt[i], n = hash(x, y, 1), lv = S.th[i]; let snow = sf.snow;
  if (t >= T.MARSH) { if (t === T.MARSH) { out.copy(P.marsh).lerp(P.marsh2, n); snow *= 0.6; } else if (t === T.SAND) { out.copy(P.sand).offsetHSL(0, 0, (n - 0.5) * 0.05); snow *= 0.7; } else if (t === T.SNOW) { out.copy(P.snow).offsetHSL(0, 0, (n - 0.5) * 0.03); return out; } else { out.copy(P.heath).lerp(P.heath2, n * n); out.lerp(P.grassA, sf.autumn * 0.4); } if (snow > 0) out.lerp(P.snow, snow * (0.82 + n * 0.12)); return out; }
  switch (t) {
    case T.WATER: out.copy(P.water).lerp(P.water2, n * 0.7); if (snow > 0) out.lerp(P.ice, snow * 0.75); return out;
    case T.GRASS: case T.PASTURE: case T.GRAVE: out.copy(sf.d < 7 || sf.d >= 21 ? P.grassS : P.grassU); if (t === T.PASTURE) out.lerp(P.pasture, 0.7); if (t === T.GRAVE) out.lerp(P.grave, 0.8); out.lerp(P.grassA, sf.autumn * 0.75); out.offsetHSL(0, 0, (n - 0.5) * 0.045 + (lv - 1) * 0.012); break;
    case T.FOREST: out.copy(P.forest).lerp(P.forestA, sf.autumn * 0.7); out.offsetHSL(0, 0, (n - 0.5) * 0.04); break;
    case T.ROAD: out.copy(P.road); out.offsetHSL(0, 0, (n - 0.5) * 0.05); snow *= 0.55; break;
    case T.SQUARE: out.copy(P.square); out.offsetHSL(0, 0, ((x + y) & 1 ? 0.02 : -0.02) + (n - 0.5) * 0.03); snow *= 0.4; break;
    case T.YARD: out.copy(P.yard); out.offsetHSL(0, 0, (n - 0.5) * 0.04); snow *= 0.5; break;
    case T.ROCK: out.copy(P.rock).lerp(P.rock2, n); if (x >= 112 || y >= 112) { out.offsetHSL(0, 0, (lv - 9) * 0.02); if (lv >= 11) out.lerp(P.snow, 0.55); } else if (lv >= 7) out.lerp(P.snow, 0.8); else if (lv >= 6) out.lerp(P.snow, 0.35); break;
    case T.BRIDGE: out.copy(P.bridge); snow *= 0.3; break;
    case T.FIELD: {
      const f = S.fields[fieldOf[i]]; if (!f) { out.copy(P.soil); break; }
      const k = Sim.stripOf(f, x, y), st = Sim.stripStage(S, f, k); let key = st[0];
      if (key === 'reap') { const ord = f.sx ? (y - f.y) / f.h : (x - f.x) / f.w; key = ord + n * 0.12 < st[1] ? 'stubble' : 'gold'; }
      out.copy(P[key] || P.soil); const row = f.sx ? x : y; out.offsetHSL(0, 0, (row & 1 ? 0.018 : -0.018) + (n - 0.5) * 0.03); snow *= key === 'shoots' ? 0.7 : 0.85; break;
    }
    default: out.copy(P.build); snow *= 0.3;
  }
  if (snow > 0) out.lerp(P.snow, snow * (0.82 + n * 0.12)); return out;
}

// ---------- ландшафт ----------
let terrain = null, topCount = 0, tOrd = null, tCls = null; const REAL = {}, WHITE = new THREE.Color(1, 1, 1);
function buildTerrain() {
  if (terrain) { world.remove(terrain); terrain.geometry.dispose(); }
  indexFields(); const pos = [], nor = [], col = [], tt = S.tt, th = S.th;
  const cls = t => (t === T.GRASS || t === T.FOREST || t === T.PASTURE || t === T.GRAVE) ? 0 : (t === T.SQUARE || t === T.ROCK) ? 1 : (t === T.ROAD || t === T.YARD || t === T.BUILD || t === T.WALL || t === T.BRIDGE) ? 2 : 3;
  const cnt = [0, 0, 0, 0], at = [0, 0, 0, 0]; for (let i = 0; i < W * H; i++) cnt[cls(tt[i])]++; for (let c = 1; c < 4; c++) at[c] = at[c - 1] + cnt[c - 1]; const start = at.slice();
  tOrd = new Int32Array(W * H); tCls = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const c = cls(tt[i]), s = at[c]++; tOrd[s] = i; tCls[s] = c; }
  for (let s = 0; s < W * H; s++) { const i = tOrd[s], x = i % W, y = (i / W) | 0, h = hOf(th[i]); pos.push(x, h, y, x, h, y + 1, x + 1, h, y + 1, x, h, y, x + 1, h, y + 1, x + 1, h, y); for (let k = 0; k < 6; k++) { nor.push(0, 1, 0); col.push(1, 1, 1); } }
  topCount = W * H * 6;
  const side = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, nz, c) => { pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz); for (let k = 0; k < 6; k++) { nor.push(nx, 0, nz); col.push(c.r, c.g, c.b); } };
  const earth = P.earth, rock = P.rock2.clone().multiplyScalar(0.8), bank = C(0x4a5a4a);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = hOf(th[i]), c = tt[i] === T.ROCK ? rock : tt[i] === T.WATER ? bank : earth;
    const nh = (nx, ny) => nx < 0 || ny < 0 || nx >= W || ny >= H ? -1.4 : hOf(th[ny * W + nx]);
    let n = nh(x + 1, y); if (n < h - 0.001) side(x + 1, h, y, x + 1, h, y + 1, x + 1, n, y + 1, x + 1, n, y, 1, 0, c);
    n = nh(x - 1, y); if (n < h - 0.001) side(x, h, y + 1, x, h, y, x, n, y, x, n, y + 1, -1, 0, c);
    n = nh(x, y + 1); if (n < h - 0.001) side(x + 1, h, y + 1, x, h, y + 1, x, n, y + 1, x + 1, n, y + 1, 0, 1, c);
    n = nh(x, y - 1); if (n < h - 0.001) side(x, h, y, x + 1, h, y, x + 1, n, y, x, n, y, 0, -1, c);
  }
  const uv = new Float32Array(pos.length / 3 * 2); for (let k = 0, n = pos.length / 3; k < n; k++) { const px = pos[k * 3], py = pos[k * 3 + 1], pz = pos[k * 3 + 2]; if (k < topCount) { uv[k * 2] = px / 6; uv[k * 2 + 1] = pz / 6; } else { uv[k * 2] = (px + pz) / 3; uv[k * 2 + 1] = py / 3; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  for (let c = 0; c < 4; c++) if (cnt[c]) g.addGroup(start[c] * 6, cnt[c] * 6, c); g.addGroup(topCount, pos.length / 3 - topCount, 4);
  terrain = new THREE.Mesh(g, TERR); terrain.receiveShadow = true; world.add(terrain); colorTerrain(); buildGrass();
}
function colorTerrain() {
  const sf = seasonF(), a = terrain.geometry.attributes.color, arr = a.array; let o = 0;
  for (let s = 0; s < W * H; s++) { const i = tOrd[s]; tileColor(i % W, (i / W) | 0, sf, tmpC); if (REAL[tCls[s]]) tmpC.lerp(WHITE, 0.45).multiplyScalar(1.55); for (let k = 0; k < 6; k++) { arr[o++] = tmpC.r; arr[o++] = tmpC.g; arr[o++] = tmpC.b; } }
  a.needsUpdate = true; colorGrass();
}

// ---------- деревья ----------
let trees = null, treeList = [];
const TREEC = { con: C(0x2f5a36), conW: C(0xa9bdb0), broad: [C(0x4f8a3a), C(0x5d9a3f), C(0x47803a)], aut: [C(0xc9772a), C(0xd9a42e), C(0xa8492a), C(0xb98a2e)], bare: C(0x8f8a80), trunk: C(0x5a4030) };
function buildTrees() {
  if (trees) { world.remove(trees); trees.children.forEach(m => { m.geometry.dispose(); }); }
  treeList = []; const tt = S.tt;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, t = tt[i]; let n = 0; if (t === T.FOREST) n = (x >= 112 || y >= 112) ? (hash(x, y, 21) < 0.72 ? 1 : 0) : hash(x, y, 21) < 0.45 ? 2 : 1; else if (t === T.MARSH && hash(x, y, 22) < 0.05) n = 1; else if (t === T.HEATH && hash(x, y, 22) < 0.03) n = 1; else if (t === T.GRASS && hash(x, y, 22) < 0.012) n = 1; else if (t === T.GRAVE && hash(x, y, 22) < 0.06) n = 1;
    for (let k = 0; k < n; k++) { const con = S.th[i] >= 3 || hash(x >> 2, y >> 2, 23) < 0.38; treeList.push({ x: x + 0.2 + hash(x, y, 24 + k) * 0.6, z: y + 0.2 + hash(x, y, 26 + k) * 0.6, y: hOf(S.th[i]), s: 0.75 + hash(x, y, 28 + k) * 0.7, con, r: hash(x, y, 30 + k) }); }
  }
  const nC = treeList.filter(t => t.con).length, nB = treeList.length - nC;
  const tg = new THREE.CylinderGeometry(0.06, 0.1, 0.5, 5); tg.translate(0, 0.25, 0);
  const cg = new THREE.ConeGeometry(0.42, 1.25, 6); cg.translate(0, 0.95, 0);
  const bg = new THREE.IcosahedronGeometry(0.5, 0); bg.translate(0, 0.85, 0);
  const lm = () => windMat(new THREE.MeshLambertMaterial({ flatShading: true }), 0.035);
  const trunk = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ color: TREEC.trunk }), treeList.length), con = new THREE.InstancedMesh(cg, lm(), Math.max(1, nC)), broad = new THREE.InstancedMesh(bg, lm(), Math.max(1, nB));
  const d = new THREE.Object3D(); let ic = 0, ib = 0;
  treeList.forEach((t, i) => { d.position.set(t.x, t.y, t.z); d.rotation.y = t.r * 6.28; d.scale.setScalar(t.s); d.updateMatrix(); trunk.setMatrixAt(i, d.matrix); if (t.con) { t.i = ic; con.setMatrixAt(ic++, d.matrix); } else { d.scale.set(t.s, t.s * (0.8 + t.r * 0.4), t.s); d.updateMatrix(); t.i = ib; broad.setMatrixAt(ib++, d.matrix); } });
  con.count = nC; broad.count = nB;
  trees = new THREE.Group(); for (const m of [trunk, con, broad]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; trees.add(m); }
  trees.userData = { con, broad }; world.add(trees); colorTrees();
}
function colorTrees() {
  const sf = seasonF(), { con, broad } = trees.userData; const spring = sf.d < 7 ? 1 - sf.d / 7 : 0;
  for (const t of treeList) {
    if (t.con) { tmpC.copy(TREEC.con).offsetHSL(0, 0, (t.r - 0.5) * 0.05).lerp(TREEC.conW, sf.snow * 0.55); con.setColorAt(t.i, tmpC); }
    else { tmpC.copy(TREEC.broad[(t.r * 3) | 0]); if (spring) tmpC.offsetHSL(0.01, 0.05, spring * 0.07); if (sf.autumn) tmpC.lerp(TREEC.aut[(t.r * 4) | 0], Math.min(1, sf.autumn * (0.6 + t.r * 0.6))); if (sf.snow) tmpC.lerp(TREEC.bare, sf.snow).lerp(P.snow, sf.snow * 0.35); broad.setColorAt(t.i, tmpC); }
  }
  if (con.instanceColor) con.instanceColor.needsUpdate = true; if (broad.instanceColor) broad.instanceColor.needsUpdate = true;
}

// ---------- постройки ----------
const L = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}));
const M = { plaster: L(0xdccfae), daub: L(0xc9b78c), timber: L(0x5a4332), wood: L(0x8a6a48), woodD: L(0x6a4f36), stone: L(0xb3ada0), stoneL: L(0xc9c3b4), stoneD: L(0x8f8a80), door: L(0x3f2d20), gold: L(0xd9b23a), white: L(0xe9e2d0), fire: new THREE.MeshBasicMaterial({ color: 0xffa040 }), iron: L(0x4a4a50), cloth: [L(0x9c2a1c), L(0x2a4b86), L(0xc9a02e), L(0x4d7a3a)], banner: new THREE.MeshLambertMaterial({ color: 0x9c2a1c, side: THREE.DoubleSide }) };
const ROOF = { thatch: 0xc2a45c, thatchD: 0x9a8248, tile: 0xa5482f, tileD: 0x8a3f2c, slate: 0x56606e, slateD: 0x4a4f5a };
const roofMats = {}; for (const k in ROOF) { roofMats[k] = L(ROOF[k]); roofMats[k].userData.base = C(ROOF[k]); }
const BSU = [2, 2, 0, 0, 0, 0], BSV = [1, 1, 2, 2, 1, 1];
function box(w, h, d, m, x, y, z) { const gm = new THREE.BoxGeometry(w, h, d), uv = gm.attributes.uv, sz = [w, h, d]; for (let i = 0; i < 24; i++) { const f = i >> 2; uv.setXY(i, uv.getX(i) * sz[BSU[f]], uv.getY(i) * sz[BSV[f]]); } const b = new THREE.Mesh(gm, m); b.position.set(x || 0, y || 0, z || 0); b.castShadow = true; b.receiveShadow = true; return b; }
function gable(w, h, d) { const g = new THREE.BufferGeometry(), x = w / 2, z = d / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([-x, 0, z, x, 0, z, x, h, 0, -x, 0, z, x, h, 0, -x, h, 0, x, 0, -z, -x, 0, -z, -x, h, 0, x, 0, -z, -x, h, 0, x, h, 0, -x, 0, -z, -x, 0, z, -x, h, 0, x, 0, z, x, 0, -z, x, h, 0], 3)); const p = g.attributes.position, sl = Math.hypot(h, z) / h, uv = new Float32Array(36); for (let i = 0; i < 18; i++) { if (i < 12) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i) * sl; } else { uv[i * 2] = p.getZ(i); uv[i * 2 + 1] = p.getY(i); } } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
function house(g, o) { // дверь смотрит на +z
  g.add(box(o.w, o.h, o.d, o.wall, 0, o.h / 2, 0));
  const r = new THREE.Mesh(o.ridgeZ ? gable(o.d + 0.35, o.rh, o.w + 0.35) : gable(o.w + 0.35, o.rh, o.d + 0.35), o.roof); if (o.ridgeZ) r.rotation.y = Math.PI / 2; r.position.y = o.h; r.castShadow = true; r.receiveShadow = true; g.add(r);
  g.add(box(0.36, 0.62, 0.06, M.door, o.doorX || 0, 0.31, o.d / 2 + 0.02));
  const win = g.userData.win; const wy = o.winY || o.h * 0.62;
  for (const sx of o.wins || [-1, 1]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.05), win).translateX(sx * o.w * 0.3).translateY(wy).translateZ(o.d / 2 + 0.02));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.24), win).translateX(o.w / 2 + 0.02).translateY(wy)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.24), win).translateX(-o.w / 2 - 0.02).translateY(wy));
  if (o.chim) g.add(box(0.28, o.rh + 0.35, 0.28, M.stoneD, o.w * 0.28, o.h + (o.rh + 0.35) / 2 - 0.1, -o.d * 0.15));
}
const bGroup = new THREE.Group(), bMeshes = new Map(); let wheel = null, flags = [];
function makeBuilding(b) {
  const g = new THREE.Group(); g.userData.win = new THREE.MeshBasicMaterial({ color: 0x2a2018 }); g.userData.b = b;
  const ew = b.side === 'E' || b.side === 'W', fw = (ew ? b.h : b.w), fd = (ew ? b.w : b.h); const r = b.id * 7.3 % 1;
  switch (b.type) {
    case 'cottage': house(g, { w: 2.25, h: 0.95, d: 1.75, rh: 1.05, wall: b.id % 2 ? M.daub : M.plaster, roof: b.id % 3 ? roofMats.thatch : roofMats.thatchD, chim: false }); g.add(box(0.5, 0.3, 0.3, M.woodD, -1.25, 0.15, 0.4)); break;
    case 'hut': house(g, { w: 1.9, h: 0.8, d: 1.6, rh: 1.1, wall: M.wood, roof: roofMats.thatchD, wins: [1] }); g.add(box(0.55, 0.35, 0.35, M.woodD, 1.15, 0.17, 0.2)); break;
    case 'townhouse': house(g, { w: 2.3, h: 1.75, d: 2.1, rh: 1.0, wall: M.plaster, roof: b.id % 2 ? roofMats.tile : roofMats.tileD, chim: true, winY: 1.25 }); g.add(box(2.36, 0.08, 2.16, M.timber, 0, 0.9, 0)); g.add(box(2.34, 0.85, 2.14, M.stoneL, 0, 0.425, 0)); g.add(box(0.36, 0.62, 0.06, M.door, 0, 0.31, 1.1)); break;
    case 'tavern': house(g, { w: 3.3, h: 1.7, d: 3.0, rh: 1.3, wall: M.daub, roof: roofMats.tileD, chim: true, winY: 1.2, wins: [-1, 1] }); g.add(box(3.36, 0.1, 3.06, M.timber, 0, 0.85, 0)); g.add(box(0.06, 1.3, 0.06, M.timber, 1.0, 0.65, 1.75)); g.add(box(0.5, 0.36, 0.05, M.cloth[2], 1.0, 1.15, 1.75)); break;
    case 'smithy': house(g, { w: 2.3, h: 1.1, d: 2.0, rh: 0.9, wall: M.stone, roof: roofMats.slateD, chim: true, wins: [-1] }); g.add(box(0.5, 0.4, 0.3, M.fire, 0.65, 0.4, 1.02)); g.add(box(0.3, 0.3, 0.2, M.iron, -0.9, 0.15, 1.4)); break;
    case 'bakery': house(g, { w: 2.3, h: 1.2, d: 2.0, rh: 0.95, wall: M.plaster, roof: roofMats.tile, chim: true }); g.add(box(0.9, 0.08, 0.5, M.cloth[0], 0.6, 0.75, 1.3)); g.add(box(0.8, 0.4, 0.4, M.wood, 0.6, 0.2, 1.3)); break;
    case 'mill': { house(g, { w: 2.3, h: 1.5, d: 2.2, rh: 1.0, wall: M.stoneL, roof: roofMats.thatchD, winY: 1.0 }); wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.3, 10), M.woodD); wheel.rotation.x = Math.PI / 2; const wg = new THREE.Group(); wg.add(wheel); for (let k = 0; k < 5; k++) { const sp = box(1.9, 0.07, 0.34, M.wood); sp.rotation.z = k * Math.PI / 5; wg.add(sp); } wg.position.set(0, 0.55, -1.35); wg.castShadow = true; g.add(wg); wheel = wg; break; }
    case 'church': {
      house(g, { w: 2.9, h: 2.0, d: 5.2, rh: 1.7, wall: M.stoneL, roof: roofMats.slate, ridgeZ: true, wins: [] }); const win = g.userData.win;
      for (let k = -2; k <= 1; k++) { g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.3), win).translateX(1.47).translateY(1.2).translateZ(k * 1.1 + 0.2)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.3), win).translateX(-1.47).translateY(1.2).translateZ(k * 1.1 + 0.2)); }
      g.add(box(1.7, 4.3, 1.7, M.stone, 0, 2.15, 2.55)); const sp = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.9, 4), roofMats.slate); sp.rotation.y = Math.PI / 4; sp.position.set(0, 5.25, 2.55); sp.castShadow = true; g.add(sp);
      g.add(box(0.07, 0.6, 0.07, M.gold, 0, 6.45, 2.55)); g.add(box(0.34, 0.07, 0.07, M.gold, 0, 6.52, 2.55)); g.add(box(0.5, 0.8, 0.06, M.door, 0, 0.4, 3.42)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.05), win).translateY(2.9).translateZ(3.42)); break;
    }
    case 'keep': {
      g.add(box(4.1, 5.2, 4.1, M.stone, 0, 2.6, 0)); g.add(box(4.4, 0.25, 4.4, M.stoneD, 0, 5.2, 0)); const win = g.userData.win;
      for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) { if (k % 2) continue; g.add(box(0.5, 0.45, 0.4, M.stone, k * 0.65, 5.55, s * 2.0)); g.add(box(0.4, 0.45, 0.5, M.stone, s * 2.0, 5.55, k * 0.65)); }
      for (const y of [1.9, 3.5]) for (const x of [-1.1, 0, 1.1]) { g.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.05), win).translateX(x).translateY(y).translateZ(2.07)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.2), win).translateX(2.07).translateY(y).translateZ(x)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.2), win).translateX(-2.07).translateY(y).translateZ(x)); }
      g.add(box(0.7, 1.0, 0.08, M.door, 0, 0.5, 2.07)); g.add(box(0.07, 2.2, 0.07, M.timber, 0, 6.6, 0)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), M.banner); fl.position.set(0.62, 7.3, 0); g.add(fl); flags.push(fl); break;
    }
    case 'barracks': house(g, { w: fw - 0.5, h: 1.3, d: fd - 0.6, rh: 0.9, wall: M.stone, roof: roofMats.slateD }); break;
    case 'granary': house(g, { w: fw - 0.5, h: 1.5, d: fd - 0.6, rh: 1.1, wall: M.wood, roof: roofMats.thatch, wins: [] }); break;
    case 'well': { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.42, 8), M.stone); c.position.y = 0.21; c.castShadow = true; g.add(c); g.add(box(0.06, 0.9, 0.06, M.timber, -0.3, 0.6, 0)); g.add(box(0.06, 0.9, 0.06, M.timber, 0.3, 0.6, 0)); const rf = new THREE.Mesh(gable(0.95, 0.3, 0.7), roofMats.thatchD); rf.position.y = 1.02; rf.castShadow = true; g.add(rf); break; }
    default: house(g, { w: fw - 0.6, h: 1.1, d: fd - 0.6, rh: 0.9, wall: M.plaster, roof: roofMats.thatch });
  }
  g.rotation.y = b.side === 'S' ? 0 : b.side === 'N' ? Math.PI : b.side === 'E' ? Math.PI / 2 : -Math.PI / 2;
  g.position.set(b.x + b.w / 2, hOf(S.th[b.dy * W + b.dx]), b.y + b.h / 2); if (b.type === 'cottage' || b.type === 'hut') g.rotation.y += (r - 0.5) * 0.12;
  g.traverse(o => { if (o.isMesh && o.material !== g.userData.win && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } });
  bGroup.add(g); bMeshes.set(b.id, g); return g;
}
let graves = null, bonfire = null, sheep = null, sheepSt = [], lamp = null;
function buildStatics() {
  while (bGroup.children.length) bGroup.remove(bGroup.children[0]); bMeshes.clear(); flags = []; wheel = null; world.add(bGroup);
  for (const b of S.blds) makeBuilding(b);
  // стены замка
  let x1 = 1e9, x2 = -1, y1 = 1e9, y2 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (S.tt[y * W + x] === T.WALL) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
  if (x2 > 0) {
    const base = hOf(S.th[y1 * W + x1]), wh = 2.3, cg = new THREE.Group(); const gx = S.blds[S.keep].dx;
    const seg = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), m = box(xb !== xa ? len : 0.8, wh, zb !== za ? len : 0.8, M.stone, (xa + xb) / 2, base + wh / 2, (za + zb) / 2); cg.add(m); };
    seg(x1, y1 + 0.5, x2 + 1, y1 + 0.5); seg(x1 + 0.5, y1, x1 + 0.5, y2 + 1); seg(x2 + 0.5, y1, x2 + 0.5, y2 + 1); seg(x1, y2 + 0.5, gx, y2 + 0.5); seg(gx + 1, y2 + 0.5, x2 + 1, y2 + 0.5);
    cg.add(box(1.6, 0.8, 1.0, M.stoneD, gx + 0.5, base + wh + 0.1, y2 + 0.5));
    const mer = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.38, 0.95), M.stone, 80), d = new THREE.Object3D(); let n = 0;
    for (let x = x1; x <= x2; x += 1) { if (x % 2) continue; for (const z of [y1, y2]) { if (z === y2 && Math.abs(x - gx) < 1) continue; d.position.set(x + 0.5, base + wh + 0.19, z + 0.5); d.rotation.y = 0; d.updateMatrix(); mer.setMatrixAt(n++, d.matrix); } }
    for (let z = y1 + 1; z < y2; z += 1) { if (z % 2) continue; for (const x of [x1, x2]) { d.position.set(x + 0.5, base + wh + 0.19, z + 0.5); d.rotation.y = Math.PI / 2; d.updateMatrix(); mer.setMatrixAt(n++, d.matrix); } }
    mer.count = n; mer.castShadow = true; cg.add(mer);
    const tower = (x, z, r, h) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 8), M.stone); t.position.set(x, base + h / 2, z); t.castShadow = true; t.receiveShadow = true; cg.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 1.5, 8), roofMats.slate); c.position.set(x, base + h + r * 0.75, z); c.castShadow = true; cg.add(c); };
    tower(x1 + 0.5, y1 + 0.5, 1.15, 3.5); tower(x2 + 0.5, y1 + 0.5, 1.15, 3.5); tower(x1 + 0.5, y2 + 0.5, 1.15, 3.5); tower(x2 + 0.5, y2 + 0.5, 1.15, 3.5); tower(gx - 0.45, y2 + 0.6, 0.6, 3.1); tower(gx + 1.45, y2 + 0.6, 0.6, 3.1);
    bGroup.add(cg);
  }
  // мост
  const br = S.bridge, bl = br.x2 - br.x1 + 1.8, by = hOf(1) + 0.02; bGroup.add(box(bl, 0.14, 0.96, M.wood, (br.x1 + br.x2 + 1) / 2, by, br.y + 0.5)); bGroup.add(box(bl, 0.3, 0.07, M.woodD, (br.x1 + br.x2 + 1) / 2, by + 0.25, br.y + 0.06)); bGroup.add(box(bl, 0.3, 0.07, M.woodD, (br.x1 + br.x2 + 1) / 2, by + 0.25, br.y + 0.94));
  for (let x = br.x1; x <= br.x2 + 1; x += 2) bGroup.add(box(0.16, 1.1, 0.16, M.timber, x, by - 0.4, br.y + 0.5));
  // торговые ряды
  S.spots.stall.forEach((s, i) => { const g = new THREE.Group(), y = hOf(S.th[s[1] * W + s[0]]); g.add(box(1.25, 0.07, 0.95, M.cloth[i % 4], 0, 1.05, 0)); for (const dx of [-0.55, 0.55]) for (const dz of [-0.4, 0.4]) g.add(box(0.06, 1.05, 0.06, M.timber, dx, 0.52, dz)); g.add(box(1.1, 0.42, 0.5, M.wood, 0, 0.21, -0.2)); g.position.set(s[0] + 0.5 + (s[0] < 42 ? -0.9 : 0.9), y, s[1] + 0.5); bGroup.add(g); });
  // погост
  const gr = S.grave, gy = hOf(S.th[gr.y * W + gr.x]); for (const [x, z, w, d] of [[gr.x + gr.w / 2, gr.y + gr.h, gr.w, 0.14], [gr.x, gr.y + gr.h / 2, 0.14, gr.h], [gr.x + gr.w, gr.y + gr.h / 2, 0.14, gr.h], [gr.x + gr.w / 2 + 1.2, gr.y, gr.w - 2.4, 0.14]]) bGroup.add(box(w, 0.32, d, M.stoneD, x, gy + 0.16, z));
  graves = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.42, 0.09), M.stoneL, 160); graves.castShadow = true; bGroup.add(graves); updateGraves();
  // пастбище и овцы
  const pa = S.pasture, py = hOf(S.th[pa.y * W + pa.x]); for (const [x, z, w, d] of [[pa.x + pa.w / 2, pa.y, pa.w, 0.06], [pa.x + pa.w / 2, pa.y + pa.h, pa.w, 0.06], [pa.x, pa.y + pa.h / 2, 0.06, pa.h], [pa.x + pa.w, pa.y + pa.h / 2, 0.06, pa.h]]) { bGroup.add(box(w, 0.06, d, M.woodD, x, py + 0.36, z)); bGroup.add(box(w, 0.06, d, M.woodD, x, py + 0.2, z)); }
  const sg = new THREE.BoxGeometry(0.42, 0.26, 0.24); sg.translate(0, 0.22, 0); sheep = new THREE.InstancedMesh(sg, L(0xece6d6), 14); sheep.castShadow = true; sheep.frustumCulled = false; bGroup.add(sheep);
  sheepSt = []; for (let i = 0; i < 14; i++) sheepSt.push({ x: pa.x + 0.6 + hash(i, 1, 5) * (pa.w - 1.2), z: pa.y + 0.6 + hash(i, 2, 5) * (pa.h - 1.2), tx: 0, tz: 0, w: 0, r: 0, y: py }); sheepSt.forEach(s => { s.tx = s.x; s.tz = s.z; });
  // костёр и фонарь таверны
  bonfire = new THREE.Group(); const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 6), M.fire); f1.position.y = 0.65; bonfire.add(f1); bonfire.add(box(1.0, 0.16, 0.2, M.timber, 0, 0.08, 0)); bonfire.add(box(0.2, 0.16, 1.0, M.timber, 0, 0.08, 0)); const pl = new THREE.PointLight(0xff8a3a, 60, 16, 1.6); pl.position.y = 1.2; bonfire.add(pl); bonfire.position.set(42.5, hOf(1), 55.2); bonfire.visible = false; bGroup.add(bonfire);
  const tv = S.blds[S.tavern]; lamp = new THREE.PointLight(0xffb060, 0, 9, 1.6); lamp.position.set(tv.dx + 0.5, hOf(1) + 1.3, tv.dy + 0.5); bGroup.add(lamp); buildTorches();
}
function updateGraves() { const gr = S.grave, gy = hOf(S.th[gr.y * W + gr.x]), d = new THREE.Object3D(), n = Math.min(160, 9 + S.graves); for (let k = 0; k < n; k++) { const kk = k % 56; d.position.set(gr.x + 0.6 + (kk % 8) * 0.8 + hash(k, 1, 7) * 0.15, gy + 0.2, gr.y + 0.6 + Math.floor(kk / 8) * 0.62); d.rotation.set(0, (hash(k, 2, 7) - 0.5) * 0.4, (hash(k, 3, 7) - 0.5) * 0.12); d.updateMatrix(); graves.setMatrixAt(k, d.matrix); } graves.count = n; graves.instanceMatrix.needsUpdate = true; }
function snowRoofs() { const s = seasonF().snow; for (const k in roofMats) { const m = roofMats[k]; m.color.copy(m.userData.base).lerp(P.snow, s * 0.8); } }
