
// ---------- мрачная готика: фактуры, туман, огни ----------
function gritTex(n, rep, draw) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); draw(g, n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(rep, rep); return t; }
const gray = (v, a) => 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + (a === undefined ? 1 : a) + ')';
function speck(g, n, count, lo, hi, a, seed, smax) { for (let i = 0; i < count; i++) { g.fillStyle = gray(lo + hash(i, seed, 1) * (hi - lo), a); const s = 1 + hash(i, seed, 2) * (smax || 3); g.fillRect(hash(i, seed, 3) * n, hash(i, seed, 4) * n, s, s * (0.6 + hash(i, seed, 5))); } }
function blots(g, n, count, seed, a) { for (let i = 0; i < count; i++) { const x = hash(i, seed, 6) * n, y = hash(i, seed, 7) * n, r = n * (0.05 + hash(i, seed, 8) * 0.14), dark = hash(i, seed, 9) < 0.6; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, dark ? 'rgba(20,18,14,' + a + ')' : 'rgba(255,250,235,' + a * 0.7 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } }
const TX = {
  ground: gritTex(512, 1, (g, n) => { g.fillStyle = gray(206); g.fillRect(0, 0, n, n); blots(g, n, 46, 41, 0.34); speck(g, n, 5200, 70, 255, 0.2, 42, 3); speck(g, n, 900, 30, 90, 0.26, 43, 2); }),
  stone: gritTex(256, 0.42, (g, n) => { g.fillStyle = gray(60); g.fillRect(0, 0, n, n); for (let r = 0; r < 8; r++) { let x = -hash(r, 3, 50) * 40; while (x < n) { const w = 34 + hash(r, x | 0, 51) * 44; g.fillStyle = gray(150 + hash(r, x | 0, 52) * 90); g.fillRect(x + 1.5, r * 32 + 1.5, w - 3, 29); x += w; } } blots(g, n, 18, 53, 0.22); speck(g, n, 1500, 40, 240, 0.2, 54, 3); }),
  wood: gritTex(256, 0.5, (g, n) => { for (let i = 0; i < 8; i++) { g.fillStyle = gray(150 + hash(i, 1, 60) * 80); g.fillRect(i * 32, 0, 32, n); g.fillStyle = gray(20, 0.6); g.fillRect(i * 32, 0, 2, n); } for (let i = 0; i < 520; i++) { g.fillStyle = gray(hash(i, 2, 61) < 0.5 ? 40 : 235, 0.16); g.fillRect(hash(i, 3, 62) * n, hash(i, 4, 63) * n, 1.5, 14 + hash(i, 5, 64) * 60); } blots(g, n, 10, 65, 0.2); }),
  plaster: gritTex(256, 0.36, (g, n) => { g.fillStyle = gray(214); g.fillRect(0, 0, n, n); blots(g, n, 30, 70, 0.3); speck(g, n, 1800, 90, 255, 0.16, 71, 3); g.strokeStyle = gray(30, 0.42); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { let x = hash(i, 1, 72) * n, y = hash(i, 2, 72) * n; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (hash(i, k, 73) - 0.5) * 30; y += 8 + hash(i, k, 74) * 16; g.lineTo(x, y); } g.stroke(); } }),
  roof: gritTex(256, 0.55, (g, n) => { g.fillStyle = gray(40); g.fillRect(0, 0, n, n); for (let r = 0; r < 8; r++) { let x = -hash(r, 5, 80) * 30; while (x < n) { const w = 20 + hash(r, x | 0, 81) * 18; g.fillStyle = gray(140 + hash(r, x | 0, 82) * 100); g.fillRect(x + 1, r * 32 + 5, w - 2, 27); x += w; } g.fillStyle = gray(0, 0.5); g.fillRect(0, r * 32, n, 5); } speck(g, n, 900, 30, 250, 0.18, 83, 3); }),
  thatch: gritTex(256, 0.6, (g, n) => { g.fillStyle = gray(178); g.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { g.fillStyle = gray(hash(i, 1, 90) < 0.55 ? 60 + hash(i, 2, 90) * 60 : 225, 0.3); g.fillRect(hash(i, 3, 91) * n, hash(i, 4, 92) * n, 1.4, 8 + hash(i, 5, 93) * 22); } for (let r = 0; r < 5; r++) { const gr = g.createLinearGradient(0, r * 51.2, 0, r * 51.2 + 12); gr.addColorStop(0, gray(0, 0.55)); gr.addColorStop(1, gray(0, 0)); g.fillStyle = gr; g.fillRect(0, r * 51.2, n, 12); } })
};
for (const k of ['plaster', 'daub', 'white']) { M[k].map = TX.plaster; M[k].color.multiplyScalar(0.86); }
for (const k of ['stone', 'stoneL', 'stoneD']) { M[k].map = TX.stone; M[k].color.multiplyScalar(0.92); }
for (const k of ['timber', 'wood', 'woodD', 'door']) M[k].map = TX.wood;
for (const k in roofMats) { const m = roofMats[k]; m.map = k.startsWith('thatch') ? TX.thatch : TX.roof; m.userData.base.multiplyScalar(k.startsWith('thatch') ? 0.82 : 0.9); m.color.copy(m.userData.base); }
const TERR = [0, 1, 2, 3, 4].map(() => new THREE.MeshLambertMaterial({ vertexColors: true, map: TX.ground }));
// фактуры, нарисованные для игры в Higgsfield: сервер отдаёт их со своего адреса; если их нет, остаются процедурные
function loadRealTex() {
  const L = new THREE.TextureLoader(), get = (name, rep, fn) => L.load('/tex/' + name + '.webp', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(rep, rep); fn(t); }, undefined, () => { });
  const mats = (keys, k) => t => { for (const n of keys) { const m = M[n]; m.map = t; m.color.lerp(WHITE, k); m.needsUpdate = true; } };
  const roofs = keys => t => { for (const n of keys) { const m = roofMats[n]; m.map = t; m.userData.base.lerp(WHITE, 0.62); m.needsUpdate = true; } if (S) snowRoofs(); };
  const ground = i => t => { TERR[i].map = t; TERR[i].needsUpdate = true; REAL[i] = true; if (terrain) colorTerrain(); };
  get('plaster', 0.45, mats(['plaster', 'daub', 'white'], 0.66)); get('stone', 0.4, mats(['stone', 'stoneL', 'stoneD'], 0.66)); get('wood', 0.5, mats(['timber', 'wood', 'woodD', 'door'], 0.5));
  get('thatch', 0.5, roofs(['thatch', 'thatchD'])); get('slate', 0.5, roofs(['slate', 'slateD'])); get('tile', 0.5, roofs(['tile', 'tileD']));
  get('grass', 2, ground(0)); get('cobble', 2.4, ground(1)); get('dirt', 2, ground(2));
}
if (ONLINE) loadRealTex();

const heroLight = new THREE.PointLight(0xffa860, 0, 16, 1.5); scene.add(heroLight);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(0.25, 'rgba(255,150,60,.55)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
let torches = [];
function buildTorches() {
  torches = []; const sq = S.spots.square, put = (x, z, power, lit) => {
    const y = groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z);
    g.add(box(0.09, 1.25, 0.09, M.timber, 0, 0.62, 0)); const cup = box(0.24, 0.1, 0.24, M.iron, 0, 1.28, 0); g.add(cup);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 5), M.fire); flame.position.y = 1.5; g.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); glow.position.y = 1.52; glow.scale.setScalar(1.7); g.add(glow);
    let light = null; if (lit) { light = new THREE.PointLight(0xff9a48, 0, 11, 1.5); light.position.y = 1.7; g.add(light); }
    bGroup.add(g); torches.push({ flame, glow, light, power, p: x * 1.7 + z });
  };
  let cx = 0, cz = 0; for (const p of sq) { cx += p[0]; cz += p[1]; } cx = cx / sq.length + 0.5; cz = cz / sq.length + 0.5;
  put(cx - 3.4, cz - 2.6, 20, true); put(cx + 3.6, cz + 2.8, 20, true); put(cx + 3.6, cz - 2.6, 0, false); put(cx - 3.4, cz + 2.8, 0, false);
  const gate = S.spots.gate && S.spots.gate[0]; if (gate) { put(gate[0] - 1.2, gate[1] + 1.4, 18, true); put(gate[0] + 2.2, gate[1] + 1.4, 0, false); }
  const ch = S.blds[S.churchB]; put(ch.dx + 1.6, ch.dy + 0.9, 16, true);
  for (let i = 2; i < S.setts.length; i++) { const st = S.setts[i]; let x = st.cx + 0.5, z = st.cy + 0.5; for (let k = 0; k < 12 && (S.tt[Math.floor(z) * W + Math.floor(x)] === T.BUILD || S.tt[Math.floor(z) * W + Math.floor(x)] === T.WATER); k++) x += 1; put(x, z, 14, i < 5); }
  buildAmbient();
}
function gothFrame(dt, time) {
  ambFrame(dt, time); interiorFrame(dt, time); goreFrame(dt, time); tracksFrame(dt);
  const d = 320; scene.fog.color.copy(scene.background); if (fp) { scene.fog.near = 10; scene.fog.far = 85; } else { scene.fog.near = d - 12 / cam.zoom; scene.fog.far = d + 66 / cam.zoom; }
  const me = S.agents[S.player]; let hx = cam.x, hz = cam.z, mine = false;
  if (me && me.alive && !me.away && !me.inside && RX[me.id] !== undefined) { hx = RX[me.id]; hz = RZ[me.id]; mine = true; }
  const fl = 0.93 + Math.sin(time * 11) * 0.045 + Math.sin(time * 23.7) * 0.025, r = mine ? 15 : clamp(22 / cam.zoom, 12, 36);
  heroLight.position.set(hx, groundY(hx, hz) + 2.4, hz); heroLight.distance = r; heroLight.intensity = (0.1 + nightF * 0.9) * fl * (mine ? 30 : 13 * r / 12);
  for (const t of torches) { const f = 0.84 + 0.16 * Math.sin(time * 9.3 + t.p) * Math.sin(time * 5.1 + t.p * 2); if (t.light) t.light.intensity = nightF * t.power * f; t.glow.material.opacity = (0.3 + nightF * 0.7) * f; t.glow.scale.setScalar(1.2 + nightF * 1.3); t.flame.scale.y = 0.9 + 0.3 * f; }
}
