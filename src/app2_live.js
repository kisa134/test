
// ---------- жители ----------
const CAP = 1536; let slotN = 0;
const bodyG = boxesGeo([[0.25, 0.3, 0.15, 0, 0.45, 0], [0.095, 0.3, 0.11, -0.065, 0.15, 0], [0.095, 0.3, 0.11, 0.065, 0.15, 0], [0.075, 0.28, 0.09, -0.165, 0.44, 0], [0.075, 0.28, 0.09, 0.165, 0.44, 0]]);
const headG = new THREE.BoxGeometry(0.17, 0.17, 0.17); headG.translate(0, 0.69, 0);
const hatG = new THREE.BoxGeometry(0.2, 0.07, 0.2); hatG.translate(0, 0.81, 0);
const torsoG = new THREE.BoxGeometry(0.25, 0.3, 0.15); torsoG.translate(0, 0.45, 0); const legG = new THREE.BoxGeometry(0.095, 0.3, 0.11); legG.translate(0, -0.15, 0); const armG = new THREE.BoxGeometry(0.075, 0.28, 0.09); armG.translate(0, -0.14, 0);
const pm = () => new THREE.MeshLambertMaterial({ flatShading: true });
const bodies = new THREE.InstancedMesh(torsoG, pm(), CAP), heads = new THREE.InstancedMesh(headG, pm(), CAP), hats = new THREE.InstancedMesh(hatG, pm(), CAP), legsM = new THREE.InstancedMesh(legG, pm(), CAP * 2), armsM = new THREE.InstancedMesh(armG, pm(), CAP * 2);
const mT = new THREE.Matrix4(), mR = new THREE.Matrix4(), mL = new THREE.Matrix4(), tmpL = new THREE.Color();
const limb = (mesh, k, base, px, py, ang) => { mT.makeTranslation(px, py, 0); mR.makeRotationX(ang); mL.multiplyMatrices(base, mT).multiply(mR); mesh.setMatrixAt(k, mL); };
for (const m of [bodies, heads, hats, legsM, armsM]) { m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); }
const ROLEC = { king: C(0x7a1f2b), queen: C(0x2c4a8a), prince: C(0xa33a2e), princess: C(0x4a6fb0), steward: C(0x2f4f3a), knight: C(0x9aa3ad), guard: C(0x8f2a22), priest: C(0x26221f), smith: C(0x5a4433), baker: C(0xe6dcc6), miller: C(0xd8d2c0), innkeeper: C(0xb08a2e), merchant: C(0x3d6b6b), minstrel: C(0xd9a520), woodcutter: C(0x3f5d33), fisher: C(0x5d7a8c), shepherd: C(0x9a9484), elder: C(0x8c8578) };
const PEAS = [0x8a7550, 0x6f7b4a, 0x93714a, 0x7d6a58, 0x86684a].map(C), WOM = [0x7a5a6a, 0x4f6a8a, 0x8a4f3a, 0x5f7a5a, 0x8a7a4a].map(C), KID = [0xc98a4a, 0x7aa0b8, 0xb86a6a, 0x8ab07a].map(C), SKIN = [0xe2b98f, 0xd9a981, 0xecc7a0].map(C);
const HATC = { king: C(0xd9b23a), queen: C(0xd9b23a), prince: C(0xd9b23a), princess: C(0xd9b23a), knight: C(0x6b7480), guard: C(0x6b7480), merchant: C(0x2b2118), minstrel: C(0xa3271c), baker: C(0xf2ecdc), shepherd: C(0xcdb36a), woodcutter: C(0x2f4526), steward: C(0x1f2f25) }, COIF = C(0xefe8d8), STRAW = C(0xcdb36a);
const PX = [], PY = [], RY = [], dummy = new THREE.Object3D(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const WALKY = { plow: 1, sow: 1, weed: 1, hay: 1, reap: 1, thresh: 1, corvee: 1, chop: 1, smith: 1, sow_w: 1, wood: 1, train: 1, garden: 1, repair: 1, wash: 1, archery: 1, fish: 0 };
function paintPeople() {
  const royal = S.royalHH; slotN = 0;
  for (const a of S.agents) {
    if (!a.alive || slotN >= CAP) { a._s = -1; continue; } const s = a._s = slotN++; let c, hat = null;
    if (a.age < 15) c = a.hh === royal ? (a.sex === 'm' ? ROLEC.prince : ROLEC.princess) : KID[a.id % 4];
    else if (ROLEC[a.role]) { c = ROLEC[a.role]; hat = HATC[a.role] || null; if (a.sex === 'f' && !hat && a.role !== 'elder') hat = COIF; }
    else if (a.role === 'house') { c = S.hhs[a.hh].kind === 'castle' ? ROLEC.princess : WOM[a.id % 5]; hat = a.spouse >= 0 || a.widow ? COIF : null; }
    else { c = a.sex === 'f' ? WOM[a.id % 5] : PEAS[a.id % 5]; hat = a.sex === 'f' ? COIF : a.id % 3 === 0 ? STRAW : null; }
    if (a.age < 15 && a.hh === royal) hat = HATC.king;
    a._c = c; bodies.setColorAt(s, c); heads.setColorAt(s, SKIN[a.id % 3]); hats.setColorAt(s, hat || c); a._hat = !!hat; tmpL.copy(c).multiplyScalar(0.6); legsM.setColorAt(s * 2, tmpL); legsM.setColorAt(s * 2 + 1, tmpL); tmpL.copy(c).multiplyScalar(0.88); armsM.setColorAt(s * 2, tmpL); armsM.setColorAt(s * 2 + 1, tmpL);
  }
  for (const m of [bodies, heads, hats, legsM, armsM]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function storePrev() { const ag = S.agents; for (let i = 0; i < ag.length; i++) { PX[i] = ag[i].x; PY[i] = ag[i].y; } }
const RX = [], RZ = [];
function drawPeople(alpha, time, dt) {
  const ag = S.agents, n = ag.length; let stale = false;
  for (let i = 0; i < n; i++) {
    const a = ag[i], s = a._s; if (s === undefined) { stale = true; continue; } if (s < 0) { RX[i] = undefined; continue; }
    if (!a.alive || a.inside || a.away) { bodies.setMatrixAt(s, ZERO); heads.setMatrixAt(s, ZERO); hats.setMatrixAt(s, ZERO); for (let q = 0; q < 2; q++) { legsM.setMatrixAt(s * 2 + q, ZERO); armsM.setMatrixAt(s * 2 + q, ZERO); } RX[i] = undefined; continue; }
    let px = PX[i], py = PY[i]; if (px === undefined || Math.abs(px - a.x) + Math.abs(py - a.y) > 2.5) { px = a.x; py = a.y; }
    const walking = a.act === 'walk'; const jx = walking ? 0 : (hash(i, 1, 3) - 0.5) * 0.5, jz = walking ? 0 : (hash(i, 2, 3) - 0.5) * 0.5;
    const tx = px + (a.x - px) * alpha + jx, tz = py + (a.y - py) * alpha + jz;
    if (RX[i] === undefined) { RX[i] = tx; RZ[i] = tz; RY[i] = groundY(tx, tz); } else { const k = Math.min(1, dt * 14); RX[i] += (tx - RX[i]) * k; RZ[i] += (tz - RZ[i]) * k; }
    const gy = groundY(RX[i], RZ[i]); RY[i] += (gy - RY[i]) * Math.min(1, dt * 9);
    const sc = (a.age < 15 ? 0.5 + a.age * 0.03 : a.sex === 'f' ? 0.94 : 1) * 1.22 * (a.g ? 0.94 + a.g.tall * 0.03 : 1); let y = RY[i], lean = 0;
    if (walking) y += Math.abs(Math.sin(time * 9 + i)) * 0.05; else if (WALKY[a.act]) lean = Math.sin(time * 4.5 + i) * 0.28 + 0.2; else if (a.act === 'play' || a.act === 'bonfire' || a.act === 'feast' || a.act === 'wedding') y += Math.abs(Math.sin(time * 6 + i * 1.7)) * 0.09;
    dummy.position.set(RX[i], y, RZ[i]); dummy.rotation.set(0, 0, 0); dummy.rotation.y = -a.dir + Math.PI / 2; dummy.rotation.x = lean; dummy.scale.set(sc, a.age > 64 ? sc * 0.93 : sc, sc); dummy.updateMatrix();
    if (fp && i === S.player) { bodies.setMatrixAt(s, ZERO); heads.setMatrixAt(s, ZERO); hats.setMatrixAt(s, ZERO); for (let q = 0; q < 2; q++) { legsM.setMatrixAt(s * 2 + q, ZERO); armsM.setMatrixAt(s * 2 + q, ZERO); } continue; }
    bodies.setMatrixAt(s, dummy.matrix); heads.setMatrixAt(s, dummy.matrix); hats.setMatrixAt(s, a._hat ? dummy.matrix : ZERO);
    const sw = walking ? Math.sin(time * 10 + i) * 0.7 : 0, wk = WALKY[a.act] ? -0.9 + Math.sin(time * 4.5 + i) * 0.7 : 0.04;
    limb(legsM, s * 2, dummy.matrix, -0.065, 0.3, sw); limb(legsM, s * 2 + 1, dummy.matrix, 0.065, 0.3, -sw); limb(armsM, s * 2, dummy.matrix, -0.165, 0.58, walking ? -sw * 0.8 : wk); limb(armsM, s * 2 + 1, dummy.matrix, 0.165, 0.58, walking ? sw * 0.8 : wk);
  }
  if (stale) paintPeople();
  legsM.count = armsM.count = slotN * 2; legsM.instanceMatrix.needsUpdate = armsM.instanceMatrix.needsUpdate = true;
  bodies.count = heads.count = hats.count = slotN; bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = hats.instanceMatrix.needsUpdate = true;
}
const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 28), new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.95, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 5; ring.visible = false; scene.add(ring);
const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.52, 28), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.95, depthTest: false })); ring2.rotation.x = -Math.PI / 2; ring2.renderOrder = 5; ring2.visible = false; scene.add(ring2);
function updateWindows(hr) {
  const dark = hr < 6 || hr > 18.6; const awake = new Set(); if (dark) for (const a of S.agents) if (a.alive && a.inside && a.bld >= 0 && a.act !== 'sleep' && a.act !== 'infant') awake.add(a.bld);
  for (const [id, g] of bMeshes) { const on = dark && (awake.has(id) || (id === S.keep && hr > 18.6 && hr < 22.5)); g.userData.win.color.setHex(on ? 0xffc76a : 0x2a2018); }
  lamp.intensity = dark && hr > 16 && hr < 22.8 ? 22 : 0;
  const day = Sim.dayOf(S); const ev = S.sched.find(e => e.kind === 'bonfire' && e.day === day); bonfire.visible = !!ev && hr >= ev.h0 - 0.3 && hr < ev.h1 + 0.3;
}

// ---------- надписи и реплики ----------
const labels = $('#labels'), v3 = new THREE.Vector3();
function toScreen(x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1) return [-9999, -9999]; return [(v3.x * 0.5 + 0.5) * innerWidth, (-v3.y * 0.5 + 0.5) * innerHeight]; }
let placeEls = [];
function buildPlaces() { placeEls.forEach(e => e.el.remove()); placeEls = S.setts.map((st, i) => { const el = document.createElement('div'); el.className = 'place'; el.textContent = st.name; const sm = document.createElement('small'); sm.textContent = ['королевский замок', 'город и торг', 'деревня пахарей', 'деревня пахарей', 'рыбаки и мельница', 'хутор дровосеков'][i] || ''; el.appendChild(sm); labels.appendChild(el); return { el, x: st.cx + 0.5, z: i === 0 ? st.cy - 9 : st.cy - 1, y: i === 0 ? 8.5 : 3.6 }; }); }
const says = []; const tagEl = document.createElement('div'); tagEl.className = 'tag'; labels.appendChild(tagEl);
function addSay(id, text, chat) { const old = says.findIndex(s => s.id === id); if (old >= 0) { if (!chat) return; says[old].el.remove(); says.splice(old, 1); } if (says.length > (chat ? 24 : 9)) return; const el = document.createElement('div'); el.className = chat ? 'say chat' : 'say'; el.textContent = text; labels.appendChild(el); says.push({ id, el, t: chat ? 6 : 3.4 }); }
function drawLabels(dt) {
  const show = cam.zoom < 2.6;
  for (const p of placeEls) { const [x, y] = toScreen(p.x, p.y, p.z); p.el.style.display = show ? '' : 'none'; if (show) { p.el.style.left = x + 'px'; p.el.style.top = y + 'px'; } }
  for (let i = says.length - 1; i >= 0; i--) { const s = says[i]; s.t -= dt; const a = S.agents[s.id]; if (s.t <= 0 || !a || !a.alive || a.inside || RX[s.id] === undefined) { s.el.remove(); says.splice(i, 1); continue; } const [x, y] = toScreen(RX[s.id], RY[s.id] + 1.0, RZ[s.id]); s.el.style.left = x + 'px'; s.el.style.top = y + 'px'; s.el.style.opacity = Math.min(1, s.t * 2); }
  if (ONLINE) drawPTags();
  const a = S.agents[sel.agent]; if (a && a.alive && !a.inside && !a.away && RX[a.id] !== undefined) { const [x, y] = toScreen(RX[a.id], RY[a.id] + 1.05, RZ[a.id]); tagEl.style.display = ''; tagEl.style.left = x + 'px'; tagEl.style.top = (y - (says.some(s => s.id === a.id) ? 22 : 0)) + 'px'; tagEl.textContent = a.name; } else tagEl.style.display = 'none';
}
const ptags = new Map();
function drawPTags() {
  const seen = new Set();
  for (const a of S.agents) { if (!a.pl || !a.on || !a.alive || a.inside || a.away || a.id === sel.agent || RX[a.id] === undefined) continue; let el = ptags.get(a.id); if (!el) { el = document.createElement('div'); el.className = 'tag pl'; el.textContent = a.name; labels.appendChild(el); ptags.set(a.id, el); } const [x, y] = toScreen(RX[a.id], RY[a.id] + 1.05, RZ[a.id]); el.style.left = x + 'px'; el.style.top = (y - (says.some(s => s.id === a.id) ? 22 : 0)) + 'px'; seen.add(a.id); }
  for (const [id, el] of ptags) if (!seen.has(id)) { el.remove(); ptags.delete(id); }
}

// ---------- управление камерой и выбор ----------
const sel = { agent: -1, bld: -1 };
const cv = renderer.domElement, keys = {}; const ptrs = new Map(); let dragMoved = 0, pinch = null;
function pan(dx, dy) { const upp = (40 / cam.zoom) / innerHeight, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), k = upp / Math.sin(cam.el); cam.x -= c * dx * upp + s * dy * k; cam.z -= -s * dx * upp + c * dy * k; cam.x = clamp(cam.x, 0, W); cam.z = clamp(cam.z, 0, H); cam.follow = -1; }
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button, sx: e.clientX, sy: e.clientY }); dragMoved = ptrs.size > 1 ? 99 : 0; pinch = null; cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x); if (pinch) { cam.zoom = clamp(cam.zoom * d / pinch.d, 0.3, 9); let da = an - pinch.an; if (da > 3) da -= 6.283; if (da < -3) da += 6.283; cam.yaw -= da; } pinch = { d, an }; dragMoved = 99; return; }
  dragMoved += Math.abs(dx) + Math.abs(dy); if (dragMoved < 5) return;
  if (fp) { fpYaw -= dx * 0.005; fpPitch = clamp(fpPitch - dy * 0.004, -1.2, 1.2); return; }
  if (p.b === 2 || e.shiftKey) cam.yaw -= dx * 0.006; else pan(dx, dy);
});
const endPtr = e => { const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = null; if (!ptrs.size) cv.classList.remove('drag'); if (p && dragMoved < 5 && e.type === 'pointerup' && p.b === 0) click(e.clientX, e.clientY, e.ctrlKey || e.altKey || e.metaKey); };
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * 0.0012), 0.3, 9); }, { passive: false });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); if (!ONLINE) setSpeed(speed ? 0 : lastSpeed); } if (e.code === 'Escape') { if (fp) setFP(false); select(-1); } if (e.code === 'KeyV' && S.agents[S.player]) { setFP(!fp); drawPlay(); } if (fp && e.code === 'KeyF') fpHit(); if (fp && e.code === 'KeyE') { const m = doCmd('talk'); if (m) toast(m); } });
addEventListener('keyup', e => { keys[e.code] = false; });
function fpWalk(dt) {
  const me = S.agents[S.player]; if (!me || !me.alive || me.away) return; if (keys.ArrowLeft) fpYaw += dt * 2.2; if (keys.ArrowRight) fpYaw -= dt * 2.2;
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), moving = !!(f || st); fpDirectT = Math.max(0, fpDirectT - dt); fpSendT -= dt;
  if (moving) {
    if (fpDirectT <= 0 && RX[me.id] !== undefined) { me.x = RX[me.id]; me.y = RZ[me.id]; }
    const sp = (keys.ShiftLeft || keys.ShiftRight ? 4.2 : 2.7) * dt / Math.hypot(f, st), fx = Math.sin(fpYaw), fz = Math.cos(fpYaw), dx = (fx * f - fz * st) * sp, dz = (fz * f + fx * st) * sp;
    const ok = (x, z) => { const t = S.tt[clamp(Math.floor(z), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)]; return t !== T.WATER && t !== T.ROCK && t !== T.BUILD && t !== T.WALL; };
    if (ok(me.x + dx + Math.sign(dx) * 0.2, me.y)) me.x = clamp(me.x + dx, 0.3, W - 0.3); if (ok(me.x, me.y + dz + Math.sign(dz) * 0.2)) me.y = clamp(me.y + dz, 0.3, H - 0.3);
    me.dir = Math.atan2(dz, dx); me.inside = false; me.act = 'walk'; fpDirectT = 1.2; fpBob += dt * 11;
  }
  if (fpDirectT > 0 && fpSendT <= 0) { fpSendT = 0.11; if (ONLINE) netSend({ t: 'pos', x: Math.round(me.x * 1000) / 1000, y: Math.round(me.y * 1000) / 1000, d: Math.round(me.dir * 100) / 100, m: moving ? 1 : 0 }); else Sim.place(S, me, me.x, me.y, me.dir, moving); }
}
function fpHit() { const me = S.agents[S.player]; if (!me) return; let best = -1, bd = 170; for (const a of S.agents) { if (!a.alive || a.inside || a.away || a === me || RX[a.id] === undefined || Math.hypot(RX[a.id] - me.x, RZ[a.id] - me.y) > 2.6) continue; const [x, y] = toScreen(RX[a.id], RY[a.id] + 0.5, RZ[a.id]), d = Math.hypot(x - innerWidth / 2, y - innerHeight / 2); if (d < bd) { bd = d; best = a.id; } } const m = doCmd('hit', best); if (m) toast(m); }
document.addEventListener('mousemove', e => { if (fp && document.pointerLockElement === cv) { fpYaw -= e.movementX * 0.0025; fpPitch = clamp(fpPitch - e.movementY * 0.0022, -1.2, 1.2); } });
function keyCam(dt) { if (fp) { fpWalk(dt); return; } const v = 620 * dt; let dx = 0, dy = 0; if (keys.KeyA || keys.ArrowLeft) dx += v; if (keys.KeyD || keys.ArrowRight) dx -= v; if (keys.KeyW || keys.ArrowUp) dy += v; if (keys.KeyS || keys.ArrowDown) dy -= v; if (dx || dy) pan(dx, dy); if (keys.KeyQ) cam.yaw += dt * 1.4; if (keys.KeyE) cam.yaw -= dt * 1.4; if (keys.Equal || keys.NumpadAdd) cam.zoom = clamp(cam.zoom * (1 + dt * 1.5), 0.3, 9); if (keys.Minus || keys.NumpadSubtract) cam.zoom = clamp(cam.zoom / (1 + dt * 1.5), 0.3, 9); }
const ro = new THREE.Vector3(), rd = new THREE.Vector3();
function groundHit(cx, cy) {
  ray.setFromCamera(rayV.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), camera); ro.copy(ray.ray.origin); rd.copy(ray.ray.direction); if (rd.y > -0.02) return null;
  let t = Math.max(0, (ro.y - 9) / -rd.y); for (let k = 0; k < 2400; k++, t += 0.08) { const x = ro.x + rd.x * t, y = ro.y + rd.y * t, z = ro.z + rd.z * t; if (y < -0.6) break; const tx = Math.floor(x), ty = Math.floor(z); if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue; const tt = S.tt[ty * W + tx]; const h = hOf(S.th[ty * W + tx]) + (tt === T.BUILD ? 1.9 : tt === T.WALL ? 2.3 : 0); if (y <= h) return { tx, ty, build: tt === T.BUILD }; }
  return null;
}
function click(cx, cy, e2) {
  if (fp) { if (document.pointerLockElement !== cv && cv.requestPointerLock && !TEST) { try { cv.requestPointerLock(); } catch (e) { } return; } fpHit(); return; }
  if (interiorClick(cx, cy)) return;
  let best = -1, bd = clamp(16 * cam.zoom, 12, 44);
  for (const a of S.agents) { if (!a.alive || a.inside || a.away || RX[a.id] === undefined) continue; const [x, y] = toScreen(RX[a.id], RY[a.id] + 0.4, RZ[a.id]); const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = a.id; } }
  const me = S.agents[S.player];
  if (best >= 0 && (e2 || !(me && best !== me.id))) { select(best); return; }
  const g = groundHit(cx, cy);
  if (e2 && g && g.build) { const b = S.blds.find(q => g.tx >= q.x && g.tx < q.x + q.w && g.ty >= q.y && g.ty < q.y + q.h); if (b) { selectB(b.id); return; } }
  if (me && me.alive) { if (best >= 0) { const o = S.agents[best]; doCmd('move', Math.floor(o.x), Math.floor(o.y)); toast('Идёте к: ' + Sim.full(o) + '. Подойдя, нажмите «Заговорить».'); return; } if (g) { const m = doCmd('move', g.tx, g.ty); if (m) toast(m); } return; }
  if (g && g.build) { const b = S.blds.find(q => g.tx >= q.x && g.tx < q.x + q.w && g.ty >= q.y && g.ty < q.y + q.h); if (b) { selectB(b.id); return; } }
  select(-1);
}

// ---------- миникарта ----------
const mini = $('#mini canvas'); mini.width = W; mini.height = H; const mctx = mini.getContext('2d'); let miniBase = null;
function buildMini() { const im = mctx.createImageData(W, H), sf = seasonF(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { tileColor(x, y, sf, tmpC2); const t = S.tt[y * W + x]; if (t === T.BUILD || t === T.WALL) tmpC2.setHex(0x3a2c20); tmpC2.convertLinearToSRGB(); const o = (y * W + x) * 4; im.data[o] = tmpC2.r * 255; im.data[o + 1] = tmpC2.g * 255; im.data[o + 2] = tmpC2.b * 255; im.data[o + 3] = 255; } miniBase = im; }
function drawMini() { if (!miniBase) return; mctx.putImageData(miniBase, 0, 0); mctx.fillStyle = '#fff3c4'; for (const a of S.agents) if (a.alive && !a.inside && !a.away) mctx.fillRect(a.x | 0, a.y | 0, 1, 1); const p = S.agents[sel.agent]; if (p && p.alive) { mctx.fillStyle = '#ff4d2e'; mctx.fillRect((p.x | 0) - 1, (p.y | 0) - 1, 3, 3); } mctx.strokeStyle = '#fff'; mctx.lineWidth = 1; const r = clamp(14 / cam.zoom, 3, 40); mctx.strokeRect(cam.x - r + 0.5, cam.z - r + 0.5, r * 2, r * 2); }
const miniGo = e => { const r = mini.getBoundingClientRect(); cam.x = clamp((e.clientX - r.left) / r.width * W, 0, W); cam.z = clamp((e.clientY - r.top) / r.height * H, 0, H); cam.follow = -1; };
mini.addEventListener('pointerdown', e => { mini.setPointerCapture(e.pointerId); miniGo(e); }); mini.addEventListener('pointermove', e => { if (e.buttons) miniGo(e); });
