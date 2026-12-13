
// ---------- удары, кровь, падающие тела ----------
const BLN = 260, bloodP = [], blood = imesh(quad, new THREE.MeshBasicMaterial({ color: 0x8c0d0a, side: THREE.DoubleSide }), BLN), rags = [], decals = [], decalG = new THREE.CircleGeometry(1, 12); let shake = 0;
const decalM = () => new THREE.MeshBasicMaterial({ color: 0x4d0705, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
function addDecal(x, z, r) { if (decals.length > 46) { const o = decals.shift(); amb.remove(o.m); o.m.material.dispose(); } const m = new THREE.Mesh(decalG, decalM()); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6.28; m.position.set(x, groundY(x, z) + 0.025 + decals.length * 0.0004, z); m.scale.set(0.01, 0.01, 1); amb.add(m); decals.push({ m, r, t: 0 }); }
function spurt(x, y, z, n, nx, nz, pow) { for (let i = 0; i < n && bloodP.length < BLN; i++) { const a = Math.random() * 6.28, s = 0.6 + Math.random() * 2.2; bloodP.push({ x, y, z, vx: Math.cos(a) * s + nx * pow, vy: 1.5 + Math.random() * 3.2, vz: Math.sin(a) * s + nz * pow, s: 0.03 + Math.random() * 0.05 }); } }
const agentPos = a => RX[a.id] !== undefined ? [RX[a.id], RZ[a.id]] : [a.x, a.y];
function goreHit(f) { const a = S.agents[f.id]; if (!a) return; const [x, z] = agentPos(a); spurt(x, groundY(x, z) + 0.6, z, 14, f.nx * 1.2, f.ny * 1.2, 1); addSay(f.id, ['Ай!', 'Ох!', 'За что?!', 'Помогите!'][(Math.random() * 4) | 0]); shake = Math.max(shake, 0.12); }
function goreKill(f) {
  const a = S.agents[f.id]; if (!a) return; const [x, z] = agentPos(a), y = groundY(x, z), pow = Math.min(3.2, 0.9 + (f.pow || 10) / 14), sc = (a.age < 15 ? 0.5 + a.age * 0.03 : a.sex === 'f' ? 0.94 : 1) * 1.22;
  let nx = f.nx, nz = f.ny; if (!nx && !nz) { const an = Math.random() * 6.28; nx = Math.cos(an) * 0.3; nz = Math.sin(an) * 0.3; }
  const mk = (geo, col) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, flatShading: true })); m.castShadow = true; m.rotation.order = 'YXZ'; m.scale.setScalar(sc); return m; };
  const body = mk(bodyG, a._c || 0x7d6a58), head = mk(headG, SKIN[a.id % 3]), off = Math.random() < 0.4 || (f.pow || 0) > 30;
  body.position.set(x, y, z); body.rotation.y = Math.atan2(nx, nz); amb.add(body);
  const r = { body, head, off, t: 0, x, y, z, vx: nx * pow * 2.2, vy: 2.4 + pow * 0.5, vz: nz * pow * 2.2, tilt: 0, vt: 2.5 + pow, hx: x, hy: y + 0.62 * sc, hz: z, hvx: nx * pow * 2.8 + (Math.random() - 0.5) * 2, hvy: 3.4 + Math.random() * 2, hvz: nz * pow * 2.8 + (Math.random() - 0.5) * 2, hs: 0, dec: 0 };
  if (off) { head.geometry = headG.clone(); head.geometry.translate(0, -0.62, 0); head.position.set(r.hx, r.hy, r.hz); amb.add(head); } else { head.scale.setScalar(1); body.add(head); }
  rags.push(r); if (rags.length > 14) dropRag(rags.shift());
  spurt(x, y + 0.7, z, off ? 70 : 40, nx * 1.6, nz * 1.6, 1.4); addDecal(x, z, 0.5 + Math.random() * 0.3); shake = Math.max(shake, 0.4);
}
function dropRag(r) { amb.remove(r.body); r.body.material.dispose(); if (r.off) { amb.remove(r.head); r.head.geometry.dispose(); } r.head.material.dispose(); }
function goreFrame(dt, time) {
  const G9 = 9.5; dt = Math.min(dt, 0.05);
  for (let i = bloodP.length - 1; i >= 0; i--) { const p = bloodP[i]; p.vy -= G9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y <= groundY(p.x, p.z) + 0.02) { if (Math.random() < 0.3) addDecal(p.x, p.z, 0.05 + Math.random() * 0.1); bloodP.splice(i, 1); } }
  for (let i = 0; i < BLN; i++) { const p = bloodP[i]; if (!p) { blood.setMatrixAt(i, Z0); continue; } ad.position.set(p.x, p.y, p.z); ad.quaternion.copy(camera.quaternion); ad.scale.setScalar(p.s); ad.updateMatrix(); blood.setMatrixAt(i, ad.matrix); } blood.instanceMatrix.needsUpdate = true; ad.rotation.set(0, 0, 0); ad.scale.setScalar(1);
  for (const d of decals) { d.t += dt; const k = Math.min(1, d.t / 1.6), s = d.r * (0.25 + 0.75 * k * (2 - k)); d.m.scale.set(s, s * 0.8, 1); d.m.material.opacity = d.t > 150 ? Math.max(0, 0.78 * (1 - (d.t - 150) / 30)) : 0.78; }
  for (let i = rags.length - 1; i >= 0; i--) {
    const r = rags[i]; r.t += dt; const gy = groundY(r.x, r.z);
    r.vy -= G9 * dt; r.x += r.vx * dt; r.z += r.vz * dt; r.y += r.vy * dt; if (r.y <= gy) { r.y = gy; if (r.vy < -1.2) { r.vy = -r.vy * 0.28; spurt(r.x, gy + 0.1, r.z, 5, 0, 0, 0.3); } else r.vy = 0; r.vx *= 1 - Math.min(1, dt * 6); r.vz *= 1 - Math.min(1, dt * 6); }
    if (r.tilt < 1.5) { r.vt += dt * 7; r.tilt = Math.min(1.5, r.tilt + r.vt * dt); if (r.tilt >= 1.5) { spurt(r.x, gy + 0.15, r.z, 8, 0, 0, 0.4); if (!r.dec++) addDecal(r.x + Math.sin(r.body.rotation.y) * 0.4, r.z + Math.cos(r.body.rotation.y) * 0.4, 0.45); } }
    r.body.position.set(r.x, r.y + Math.sin(r.tilt) * 0.11, r.z); r.body.rotation.x = r.tilt;
    if (r.off) { const hg = groundY(r.hx, r.hz) + 0.16; r.hvy -= G9 * dt; r.hx += r.hvx * dt; r.hy += r.hvy * dt; r.hz += r.hvz * dt; if (r.hy <= hg) { r.hy = hg; if (r.hvy < -0.8) { r.hvy = -r.hvy * 0.42; addDecal(r.hx, r.hz, 0.1 + Math.random() * 0.08); } else r.hvy = 0; r.hvx *= 1 - Math.min(1, dt * 2.2); r.hvz *= 1 - Math.min(1, dt * 2.2); } const sp = Math.hypot(r.hvx, r.hvz); r.hs += sp * dt * 5; r.head.position.set(r.hx, r.hy, r.hz); r.head.rotation.set(r.hs, Math.atan2(r.hvx, r.hvz), 0); if (sp > 0.6 && Math.random() < dt * 14) spurt(r.hx, r.hy, r.hz, 1, 0, 0, 0.2); }
    if (r.t > 60) { const k = (r.t - 60) / 6; r.body.position.y -= k * 0.5; if (k >= 1) { dropRag(r); rags.splice(i, 1); } }
  }
  if (shake > 0) { shake = Math.max(0, shake - dt * 1.4); camera.position.x += (Math.random() - 0.5) * shake * 0.9; camera.position.y += (Math.random() - 0.5) * shake * 0.9; camera.updateMatrixWorld(); }
}

// ---------- следы на мягкой земле: снег, грязь, трава ----------
const TRN = 1200, trackM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), tracks = imesh(new THREE.CircleGeometry(1, 8), trackM, TRN), trackAge = new Float32Array(TRN).fill(1e9), trackS = new Float32Array(TRN); let trackI = 0;
const TRC = { sand: C(0x5d4f33), snow: C(0x5d6f86), mud: C(0x241a12), grass: C(0x1c2a14) };
function tracksFrame(dt) {
  const sf = seasonF(), snow = sf.snow > 0.4, wet = sf.d < 4 || (sf.d > 17 && sf.d < 21), R = clamp(34 / cam.zoom, 14, 50), life = snow ? 70 : 34;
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
