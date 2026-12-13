
// ---------- удары, кровь, тела разлетаются на куски ----------
const BLN = 320, bloodP = [], blood = imesh(quad, new THREE.MeshBasicMaterial({ color: 0x8c0d0a, side: THREE.DoubleSide }), BLN), chunks = [], decals = [], decalG = new THREE.CircleGeometry(1, 12); let shake = 0;
const decalM = () => new THREE.MeshBasicMaterial({ color: 0x4d0705, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
function addDecal(x, z, r) { if (decals.length > 60) { const o = decals.shift(); amb.remove(o.m); o.m.material.dispose(); } const m = new THREE.Mesh(decalG, decalM()); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6.28; m.position.set(x, groundY(x, z) + 0.025 + decals.length * 0.0004, z); m.scale.set(0.01, 0.01, 1); amb.add(m); decals.push({ m, r, t: 0 }); }
function spurt(x, y, z, n, nx, nz, pow) { for (let i = 0; i < n && bloodP.length < BLN; i++) { const a = Math.random() * 6.28, s = 0.6 + Math.random() * 2.2; bloodP.push({ x, y, z, vx: Math.cos(a) * s + nx * pow, vy: 1.5 + Math.random() * 3.2, vz: Math.sin(a) * s + nz * pow, s: 0.03 + Math.random() * 0.05 }); } }
const agentPos = a => RX[a.id] !== undefined ? [RX[a.id], RZ[a.id]] : [a.x, a.y];
const GORE = new THREE.Color(0x7a0c08), cubeG = new THREE.BoxGeometry(1, 1, 1);
function dropChunk(c) { amb.remove(c.m); c.m.material.dispose(); }
function chunk(x, y, z, w, h, d, col, vx, vy, vz, bleed) { if (chunks.length > 200) dropChunk(chunks.shift()); const m = new THREE.Mesh(cubeG, new THREE.MeshLambertMaterial({ color: col, flatShading: true })); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; amb.add(m); chunks.push({ m, x, y, z, vx, vy, vz, ax: (Math.random() - 0.5) * 14, ay: (Math.random() - 0.5) * 10, az: (Math.random() - 0.5) * 14, r: Math.min(w, h, d) / 2 + 0.01, t: 0, bleed, hit: 0 }); }
function goreHit(f) { const a = S.agents[f.id]; if (!a) return; const [x, z] = agentPos(a), y = groundY(x, z); spurt(x, y + 0.6, z, 16, f.nx * 1.2, f.ny * 1.2, 1); for (let i = 0; i < 3; i++) chunk(x, y + 0.5 + Math.random() * 0.3, z, 0.045, 0.045, 0.045, i ? GORE : (a._c || GORE), f.nx * 2 + (Math.random() - 0.5) * 2.5, 2 + Math.random() * 2, f.ny * 2 + (Math.random() - 0.5) * 2.5, false); addSay(f.id, ['Ай!', 'Ох!', 'За что?!', 'Помогите!'][(Math.random() * 4) | 0]); shake = Math.max(shake, 0.12); }
function goreKill(f) {
  const a = S.agents[f.id]; if (!a) return; const [x, z] = agentPos(a), y = groundY(x, z), pow = Math.min(3.4, 0.5 + (f.pow || 10) / 11), sc = (a.age < 15 ? 0.5 + a.age * 0.03 : a.sex === 'f' ? 0.94 : 1) * 1.22;
  const nx = f.nx || 0, nz = f.ny || 0, hd = Math.atan2(Math.cos(a.dir), Math.sin(a.dir)), rx = Math.cos(hd), rz = -Math.sin(hd), c = a._c || new THREE.Color(0x7d6a58), dark = c.clone().multiplyScalar(0.6), skin = SKIN[a.id % 3];
  const part = (w, h, d, side, py, col, bleed) => { const k = pow * (1.1 + Math.random() * 1.6), sp = 0.8 + pow * 0.9; chunk(x + rx * side * sc, y + py * sc, z + rz * side * sc, w * sc, h * sc, d * sc, col, nx * k + rx * side * 6 + (Math.random() - 0.5) * sp, 1.6 + Math.random() * (1.2 + pow * 1.3), nz * k + rz * side * 6 + (Math.random() - 0.5) * sp, bleed); };
  part(0.25, 0.3, 0.15, 0, 0.45, c, true); part(0.17, 0.17, 0.17, 0, 0.72, skin, true); part(0.095, 0.3, 0.11, -0.065, 0.15, dark, true); part(0.095, 0.3, 0.11, 0.065, 0.15, dark, true); part(0.075, 0.28, 0.09, -0.165, 0.44, c, false); part(0.075, 0.28, 0.09, 0.165, 0.44, c, false); if (a._hat) part(0.2, 0.07, 0.2, 0, 0.84, c, false);
  for (let i = 0; i < 16; i++) { const s = 0.035 + Math.random() * 0.05; chunk(x, y + 0.3 + Math.random() * 0.5, z, s, s, s, i % 3 ? GORE : c, nx * pow * 1.5 + (Math.random() - 0.5) * (3 + pow), 2 + Math.random() * (2 + pow), nz * pow * 1.5 + (Math.random() - 0.5) * (3 + pow), false); }
  spurt(x, y + 0.7, z, 80, nx * 1.6, nz * 1.6, 1.4); addDecal(x, z, 0.55 + Math.random() * 0.3); shake = Math.max(shake, 0.45);
}
function goreFrame(dt, time) {
  const G9 = 9.5; dt = Math.min(dt, 0.05);
  for (let i = bloodP.length - 1; i >= 0; i--) { const p = bloodP[i]; p.vy -= G9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y <= groundY(p.x, p.z) + 0.02) { if (Math.random() < 0.3) addDecal(p.x, p.z, 0.05 + Math.random() * 0.1); bloodP.splice(i, 1); } }
  for (let i = 0; i < BLN; i++) { const p = bloodP[i]; if (!p) { blood.setMatrixAt(i, Z0); continue; } ad.position.set(p.x, p.y, p.z); ad.quaternion.copy(camera.quaternion); ad.scale.setScalar(p.s); ad.updateMatrix(); blood.setMatrixAt(i, ad.matrix); } blood.instanceMatrix.needsUpdate = true; ad.rotation.set(0, 0, 0); ad.scale.setScalar(1);
  for (const d of decals) { d.t += dt; const k = Math.min(1, d.t / 1.6), s = d.r * (0.25 + 0.75 * k * (2 - k)); d.m.scale.set(s, s * 0.8, 1); d.m.material.opacity = d.t > 150 ? Math.max(0, 0.78 * (1 - (d.t - 150) / 30)) : 0.78; }
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i]; c.t += dt; c.vy -= G9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const gy = groundY(c.x, c.z) + c.r;
    if (c.y <= gy) { c.y = gy; if (c.vy < -1) { c.vy = -c.vy * 0.32; if (c.bleed && c.hit++ < 3) { addDecal(c.x, c.z, 0.12 + Math.random() * 0.16); spurt(c.x, gy + 0.05, c.z, 4, 0, 0, 0.3); } } else c.vy = 0; const fr = 1 - Math.min(1, dt * 5); c.vx *= fr; c.vz *= fr; c.ax *= fr; c.ay *= fr; c.az *= fr; }
    else if (c.bleed && Math.random() < dt * 9) spurt(c.x, c.y, c.z, 1, 0, 0, 0.15);
    c.m.position.set(c.x, c.y, c.z); c.m.rotation.x += c.ax * dt; c.m.rotation.y += c.ay * dt; c.m.rotation.z += c.az * dt;
    if (c.t > 70) { c.m.position.y -= (c.t - 70) * 0.08; if (c.t > 76) { dropChunk(c); chunks.splice(i, 1); } }
  }
  if (shake > 0) { shake = Math.max(0, shake - dt * 1.4); camera.position.x += (Math.random() - 0.5) * shake * (fp ? 0.12 : 0.9); camera.position.y += (Math.random() - 0.5) * shake * (fp ? 0.12 : 0.9); camera.updateMatrixWorld(); }
}

// ---------- следы на мягкой земле: снег, грязь, трава ----------
const TRN = 1200, trackM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), tracks = imesh(new THREE.CircleGeometry(1, 8), trackM, TRN), trackAge = new Float32Array(TRN).fill(1e9), trackS = new Float32Array(TRN); let trackI = 0;
const TRC = { sand: C(0x5d4f33), snow: C(0x5d6f86), mud: C(0x241a12), grass: C(0x1c2a14) };
function tracksFrame(dt) {
  const sf = seasonF(), snow = sf.snow > 0.4, wet = sf.d < 4 || (sf.d > 17 && sf.d < 21), R = fp ? 26 : clamp(34 / cam.zoom, 14, 50), life = snow ? 70 : 34;
  for (const a of S.agents) {
    if (!a.alive || a.inside || a.away || a.act !== 'walk' || RX[a.id] === undefined) continue; const x = RX[a.id], z = RZ[a.id]; if (Math.abs(x - cam.x) > R || Math.abs(z - cam.z) > R) continue;
    if (a._tx !== undefined && Math.hypot(x - a._tx, z - a._tz) < 0.34) continue; a._tx = x; a._tz = z; a._tf = !a._tf;
    const t = S.tt[clamp(Math.floor(z), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)], soft = t === T.ROAD || t === T.YARD || t === T.FIELD; let col = null, s = 0.075;
    if ((snow || t === T.SNOW) && t !== T.WATER && t !== T.BRIDGE) { col = TRC.snow; s = 0.085; } else if (t === T.SAND) { col = TRC.sand; s = 0.08; } else if (t === T.MARSH) col = TRC.mud; else if (soft && (wet || t === T.FIELD)) col = TRC.mud; else if (t === T.GRASS || t === T.PASTURE) { col = TRC.grass; s = 0.11; } if (!col) continue;
    const i = trackI; trackI = (trackI + 1) % TRN; const side = a._tf ? 0.07 : -0.07, c = Math.cos(a.dir), sn = Math.sin(a.dir); ad.position.set(x - sn * side, groundY(x, z) + 0.018, z + c * side); ad.rotation.set(-Math.PI / 2, 0, -a.dir); ad.scale.set(s * 1.5, s, 1); ad.updateMatrix(); tracks.setMatrixAt(i, ad.matrix); tracks.setColorAt(i, col); trackAge[i] = 0; trackS[i] = life;
  }
  for (let i = 0; i < TRN; i++) { if (trackAge[i] > 1e8) continue; trackAge[i] += dt; if (trackAge[i] > trackS[i]) { tracks.setMatrixAt(i, Z0); trackAge[i] = 1e9; } }
  tracks.instanceMatrix.needsUpdate = true; if (tracks.instanceColor) tracks.instanceColor.needsUpdate = true; ad.rotation.set(0, 0, 0); ad.scale.setScalar(1);
}
