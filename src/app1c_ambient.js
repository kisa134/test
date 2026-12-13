
// ---------- живой воздух: ветер, трава, птицы, листья, дым, светлячки, блики, куры, тени облаков ----------
const WIND = { t: { value: 0 }, g: { value: 1 } }, WX = 0.94, WZ = 0.34;
function windMat(m, amp) {
  m.onBeforeCompile = sh => { sh.uniforms.uT = WIND.t; sh.uniforms.uG = WIND.g; sh.vertexShader = 'uniform float uT;\nuniform float uG;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;\n#else\nfloat wph = 0.0;\n#endif\nfloat wsw = (sin(uT * 1.9 + wph) + 0.5 * sin(uT * 3.7 + wph * 1.7)) * uG;\ntransformed.x += wsw * ' + amp.toFixed(3) + ' * transformed.y * transformed.y;\ntransformed.z += wsw * ' + (amp * 0.6).toFixed(3) + ' * transformed.y * transformed.y;'); };
  return m;
}
const amb = new THREE.Group(); scene.add(amb);
const ad = new THREE.Object3D(), ac = new THREE.Color(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), quad = new THREE.PlaneGeometry(1, 1), fract = v => v - Math.floor(v), wrap = (v, lo, span) => lo + ((v - lo) % span + span) % span;
const imesh = (geo, mat, n, shadow) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = !!shadow; for (let i = 0; i < n; i++) m.setMatrixAt(i, Z0); amb.add(m); return m; };
const softTex = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const s of stops) gr.addColorStop(s[0], s[1]); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// трава: плотные поля, по которым ветер гонит волны света
let grass = null, grassN = 0, grassXY = null;
const tuftG = (() => { const p = [], nr = []; for (let k = 0; k < 4; k++) { const a = k * 1.7 + 0.4, c = Math.cos(a), s = Math.sin(a), h = 0.3 + (k % 3) * 0.07, l = 0.05 + k * 0.012, ox = c * 0.05 * k, oz = s * 0.05 * k; p.push(ox - 0.03 * c, 0, oz - 0.03 * s, ox + 0.03 * c, 0, oz + 0.03 * s, ox + l * s, h, oz - l * c); for (let j = 0; j < 3; j++) nr.push(0, 1, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); return g; })();
const grassMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
grassMat.onBeforeCompile = sh => {
  sh.uniforms.uT = WIND.t; sh.uniforms.uG = WIND.g;
  sh.vertexShader = 'uniform float uT;\nuniform float uG;\nvarying float vWave;\nvarying float vH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vH = clamp(transformed.y / 0.36, 0.0, 1.0); vWave = 0.0;
#ifdef USE_INSTANCING
vec2 gp = instanceMatrix[3].xz; float gd = dot(gp, vec2(${WX.toFixed(2)}, ${WZ.toFixed(2)}));
float band = sin(gd * 0.33 - uT * 1.5) * 0.5 + 0.5; band = band * band;
float rip = sin(gd * 1.3 - uT * 3.1 + gp.y * 0.7) * 0.5 + 0.5;
float flut = sin(uT * 6.0 + gp.x * 3.1 + gp.y * 2.3) * 0.12;
float bend = (0.12 + band * 0.95 + rip * 0.3 + flut) * uG; vWave = band * 0.75 + rip * 0.25;
float gs = dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
vec3 wo = vec3(${WX.toFixed(2)}, 0.0, ${WZ.toFixed(2)}) * bend * 0.85 * transformed.y * transformed.y; wo.y = -bend * bend * 0.3 * transformed.y * transformed.y;
transformed += transpose(mat3(instanceMatrix)) * wo / gs * sqrt(gs);
#endif`);
  sh.fragmentShader = 'varying float vWave;\nvarying float vH;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.62, 1.15, vH) * (1.0 + vWave * vH * 0.9);');
};
function buildGrass() {
  if (grass) { amb.remove(grass); grass.dispose(); } const xs = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = S.tt[y * W + x], far = x >= 112 || y >= 112; let n = 0; if (t === T.GRASS || t === T.PASTURE) n = far ? 2 + ((hash(x, y, 61) * 2) | 0) : 5 + ((hash(x, y, 61) * 3) | 0); else if (t === T.GRAVE) n = 4; else if (t === T.FOREST) n = far ? (hash(x, y, 61) < 0.35 ? 1 : 0) : 2; else if (t === T.MARSH) n = 3; else if (t === T.HEATH) n = 2; for (let k = 0; k < n; k++) xs.push(x, y, k); }
  const n = grassN = xs.length / 3; grassXY = Uint8Array.from(xs); grass = new THREE.InstancedMesh(tuftG, grassMat, Math.max(1, n)); grass.count = n; grass.frustumCulled = false; grass.receiveShadow = true;
  for (let i = 0; i < n; i++) { const x = xs[i * 3], y = xs[i * 3 + 1], k = xs[i * 3 + 2], tall = S.tt[y * W + x] === T.MARSH ? 2.1 : hash(x >> 2, y >> 2, 60) > 0.62 ? 1.75 : 1; ad.position.set(x + hash(x, y, 63 + k), hOf(S.th[y * W + x]), y + hash(x, y, 73 + k)); ad.rotation.set(0, hash(x, y, 83 + k) * 6.28, 0); ad.scale.setScalar((0.75 + hash(x, y, 93 + k) * 0.6) * tall); ad.updateMatrix(); grass.setMatrixAt(i, ad.matrix); }
  amb.add(grass); colorGrass();
}
const PALE = C(0xcdbb7a);
function colorGrass() { if (!grass) return; const sf = seasonF(); for (let i = 0; i < grassN; i++) { const x = grassXY[i * 3], y = grassXY[i * 3 + 1], k = grassXY[i * 3 + 2]; tileColor(x, y, sf, ac); if (hash(x >> 2, y >> 2, 60) > 0.62) ac.lerp(PALE, 0.4); ac.multiplyScalar(0.85 + hash(x, y, 103 + k) * 0.5); grass.setColorAt(i, ac); } if (grass.instanceColor) grass.instanceColor.needsUpdate = true; grass.visible = sf.snow < 0.55; }

// птицы
const birdG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.13, -0.32, 0.03, -0.04, 0, 0, -0.1, 0, 0, 0.13, 0, 0, -0.1, 0.32, 0.03, -0.04], 3)); return g; })();
const birds = imesh(birdG, new THREE.MeshBasicMaterial({ color: 0x15130f, side: THREE.DoubleSide }), 30, true);
// листья, снег, пух
const AIRN = 320, air = imesh(quad, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), AIRN);
const AIRC = [[0xf3e9c0, 0xf6d7dc, 0xffffff], [0x7f9a4a, 0xf4f1e4, 0x93a85a], [0xc9772a, 0xd9a42e, 0x8a4a22, 0xb23a22], [0xffffff, 0xeaf2fa]].map(l => l.map(C));
// дым
const SMN = 160, smokeMat = new THREE.MeshBasicMaterial({ map: softTex([[0, 'rgba(255,255,255,.85)'], [0.5, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, opacity: 0.5 }), smoke = imesh(quad, smokeMat, SMN);
// светлячки и блики на воде
const addMat = (tex, col) => new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const flyTex = softTex([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
const FLN = 70, flies = imesh(quad, addMat(flyTex, 0xd8f07a), FLN), GLN = 110, glintMat = addMat(flyTex, 0xdfeeff), glints = imesh(quad, glintMat, GLN);
// куры
const HENN = 70, hens = imesh((() => { const g = new THREE.SphereGeometry(0.1, 6, 4); g.scale(0.85, 0.9, 1.3); g.translate(0, 0.1, 0); return g; })(), new THREE.MeshLambertMaterial({ flatShading: true }), HENN, true);
const HENC = [0xe9e2d0, 0x8a4f2a, 0x2a2420, 0xc9a56a].map(C);
// тени облаков
const cloudTex = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); for (let i = 0; i < 9; i++) { const x = hash(i, 1, 95) * n, y = hash(i, 2, 95) * n, r = n * (0.14 + hash(i, 3, 95) * 0.16); for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.55, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 2.5); return t; })();
const cloud = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: cloudTex, color: 0x000000, transparent: true, depthTest: false, depthWrite: false, opacity: 0.3, fog: false })); cloud.rotation.x = -Math.PI / 2; cloud.position.set(W / 2, 0.4, H / 2); cloud.renderOrder = 3; amb.add(cloud);

let smokers = [], henHomes = [], waterTiles = [], keepC = [40, 28];
function buildAmbient() {
  closeInterior();
  const SH = { smithy: 2.5, bakery: 2.5, tavern: 3.3, townhouse: 3.1, cottage: 2.1, hut: 2.0 }, pr = { smithy: 0, bakery: 0, tavern: 0, townhouse: 1, cottage: 2, hut: 2 };
  smokers = S.blds.filter(b => SH[b.type]).sort((a, b) => pr[a.type] - pr[b.type] || hash(a.id, 1, 97) - hash(b.id, 1, 97)).slice(0, SMN / 4).map(b => ({ x: b.x + b.w / 2 + 0.45, z: b.y + b.h / 2 - 0.2, y: hOf(S.th[b.y * W + b.x]) + SH[b.type], work: pr[b.type] === 0 }));
  henHomes = S.blds.filter(b => b.type === 'cottage' && b.hh >= 0).slice(0, HENN / 2).map(b => [b.dx + 0.5, b.dy + 0.5]);
  waterTiles = []; for (let i = 0; i < W * H; i++) if (S.tt[i] === T.WATER) waterTiles.push(i);
  const k = S.blds[S.keep]; if (k) keepC = [k.x + k.w / 2, k.y + k.h / 2];
  buildFalls(); buildFauna();
  for (let i = 0; i < HENN; i++) hens.setColorAt(i, HENC[i % 4]); if (hens.instanceColor) hens.instanceColor.needsUpdate = true;
}
// водопады: падающая вода и водяная пыль
const fallTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#5d8fa8'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + hash(i, 1, 111) * 0.6) + ')'; g.fillRect(hash(i, 2, 111) * 64, hash(i, 3, 111) * 128, 1 + hash(i, 4, 111) * 3, 14 + hash(i, 5, 111) * 40); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const fallMat = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }), mistMat = new THREE.SpriteMaterial({ map: flyTex, color: 0xe6f2f7, transparent: true, opacity: 0.4, depthWrite: false });
let fallG = null, mists = [];
function buildFalls() {
  if (fallG) { amb.remove(fallG); fallG.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } fallG = new THREE.Group(); mists = []; amb.add(fallG);
  for (const f of S.falls || []) { const [px, py, x, y, top, bot] = f, h = hOf(top) - hOf(bot), dx = x - px, dz = y - py; if (h <= 0) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, h), fallMat); m.position.set((px + x) / 2 + 0.5 + dx * 0.04, hOf(bot) + h / 2, (py + y) / 2 + 0.5 + dz * 0.04); m.rotation.y = Math.atan2(dx, dz); fallG.add(m);
    for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(mistMat); sp.position.set(x + 0.5, hOf(bot) + 0.2, y + 0.5); fallG.add(sp); mists.push({ sp, x: x + 0.5, y: hOf(bot) + 0.15, z: y + 0.5, k, h }); } }
}
function ambFrame(dt, time) {
  faunaFrame(time);
  fallTex.offset.y += dt * 1.6; for (const m of mists) { const ph = fract(time * 0.35 + m.k / 3); m.sp.position.set(m.x + Math.sin(time + m.k * 2) * 0.2, m.y + ph * (0.5 + m.h * 0.25), m.z + Math.cos(time * 0.8 + m.k) * 0.2); m.sp.scale.setScalar((0.5 + ph * 1.3) * Math.sin(Math.PI * ph) + 0.01); }
  const hr = (S.t % DAY) / 60, sf = seasonF(), day = 1 - nightF, R = fp ? 28 : clamp(30 / cam.zoom, 12, 46), lf = 0.22 + 0.78 * day;
  WIND.t.value = time; const gust = clamp(0.75 + 0.55 * Math.sin(time * 0.21) * Math.sin(time * 0.13 + 1), 0.25, 1.4); WIND.g.value = gust;
  cloud.material.opacity = 0.2 * day; cloudTex.offset.x -= dt * 0.006 * gust; cloudTex.offset.y -= dt * 0.0022 * gust;
  // птицы: четыре стаи клином и вороны над замком
  ad.rotation.set(0, 0, 0);
  for (let i = 0; i < 30; i++) {
    let x, z, y, ry;
    if (i < 24) { const f = (i / 6) | 0, j = i % 6, th = 0.6 + f * 1.9, dx = Math.cos(th), dz = Math.sin(th), u = ((time * (2.6 + f * 0.5) + f * 53) % 190) - 95, off = (f - 1.5) * 18, lat = ((j + 1) >> 1) * (j & 1 ? 1 : -1) * 0.6, back = ((j + 1) >> 1) * 0.5; x = W / 2 + dx * (u - back) - dz * (off + lat); z = H / 2 + dz * (u - back) + dx * (off + lat); y = 7 + f * 0.8 + Math.sin(time * 2 + i) * 0.15; ry = Math.atan2(dx, dz); }
    else { const a = time * 0.45 + i * 1.05, r = 4.5 + (i % 3) * 1.2; x = keepC[0] + Math.cos(a) * r; z = keepC[1] + Math.sin(a) * r; y = 8.5 + Math.sin(time * 0.7 + i) * 0.8; ry = Math.atan2(-Math.sin(a), Math.cos(a)); }
    if (day < 0.3) { birds.setMatrixAt(i, Z0); continue; }
    ad.position.set(x, y, z); ad.rotation.y = ry; ad.scale.set(0.5 + 0.5 * Math.abs(Math.sin(time * 9 + i * 1.3)), 1, 1); ad.updateMatrix(); birds.setMatrixAt(i, ad.matrix);
  }
  birds.instanceMatrix.needsUpdate = true;
  // воздух по сезону: пух весной, листья летом и осенью, снег зимой
  const season = sf.d < 7 ? 0 : sf.d < 14 ? 1 : sf.d < 21 ? 2 : 3, nAir = [70, 60, 240, AIRN][season], cols = AIRC[season], top = 7, sz = [0.045, 0.085, 0.12, 0.06][season];
  for (let i = 0; i < AIRN; i++) {
    if (i >= nAir) { air.setMatrixAt(i, Z0); continue; }
    const h1 = hash(i, 1, 81), h2 = hash(i, 2, 81), h3 = hash(i, 3, 81), fall = season === 3 ? 0.9 + h3 * 0.6 : season === 2 ? 0.7 + h3 * 0.7 : 0.12 + h3 * 0.2, drift = time * (0.9 + h2) * gust * (season === 3 ? 0.6 : 1);
    ad.position.set(wrap(h1 * 997 + drift * WX + Math.sin(time * 1.3 + i) * 0.5, cam.x - R, 2 * R), 0.2 + top - ((time * fall + h2 * top) % top), wrap(h3 * 991 + drift * WZ + Math.cos(time * 1.1 + i * 2) * 0.5, cam.z - R, 2 * R));
    if (season === 3 || season === 0) ad.quaternion.copy(camera.quaternion); else ad.rotation.set(time * 2.1 + i, time * 1.3 + i * 2, i);
    ad.scale.setScalar(sz * (0.7 + h1 * 0.7)); ad.updateMatrix(); air.setMatrixAt(i, ad.matrix); ac.copy(cols[i % cols.length]).multiplyScalar(lf); air.setColorAt(i, ac);
  }
  air.instanceMatrix.needsUpdate = true; if (air.instanceColor) air.instanceColor.needsUpdate = true;
  // дым из труб
  const homeFire = season === 3 || (hr > 4.8 && hr < 8.2) || (hr > 16.8 && hr < 22.6), workFire = hr > 6 && hr < 20; smokeMat.color.setScalar(0.16 + 0.5 * day);
  for (let s = 0; s < SMN / 4; s++) { const m = smokers[s], on = m && (m.work ? workFire || homeFire : homeFire); for (let j = 0; j < 4; j++) { const i = s * 4 + j; if (!on) { smoke.setMatrixAt(i, Z0); continue; } const ph = fract(time * 0.16 + j / 4 + s * 0.37); ad.position.set(m.x + ph * ph * WX * 2.2 * gust + Math.sin(time + i) * 0.08, m.y + ph * 2.8, m.z + ph * ph * WZ * 2.2 * gust); ad.quaternion.copy(camera.quaternion); ad.scale.setScalar((0.3 + ph * 1.0) * Math.sqrt(Math.sin(Math.PI * ph))); ad.updateMatrix(); smoke.setMatrixAt(i, ad.matrix); } }
  smoke.instanceMatrix.needsUpdate = true;
  // светлячки тёплыми ночами
  const flyOn = nightF > 0.5 && season < 2;
  for (let i = 0; i < FLN; i++) { if (!flyOn) { flies.setMatrixAt(i, Z0); continue; } const h1 = hash(i, 1, 85), h2 = hash(i, 2, 85), x = wrap(h1 * 983 + Math.sin(time * 0.4 + i) * 1.5, cam.x - R, 2 * R), z = wrap(h2 * 977 + Math.cos(time * 0.33 + i * 2) * 1.5, cam.z - R, 2 * R); ad.position.set(x, groundY(x, z) + 0.5 + Math.sin(time * 0.9 + i) * 0.35, z); ad.quaternion.copy(camera.quaternion); ad.scale.setScalar(Math.max(0, Math.sin(time * 1.6 + i * 2.3)) * 0.2); ad.updateMatrix(); flies.setMatrixAt(i, ad.matrix); }
  flies.instanceMatrix.needsUpdate = true;
  // блики на воде
  glintMat.opacity = 0.25 + 0.6 * day; const wn = waterTiles.length, frozen = sf.snow > 0.5;
  for (let i = 0; i < GLN; i++) { if (!wn || frozen) { glints.setMatrixAt(i, Z0); continue; } const t = time * (0.35 + hash(i, 1, 87) * 0.3) + i * 0.61, cyc = Math.floor(t), ph = t - cyc, ti = waterTiles[(i * 7919 + cyc * 104729) % wn]; ad.position.set((ti % W) + hash(i, cyc, 88), hOf(S.th[ti]) + 0.03, ((ti / W) | 0) + hash(i, cyc, 89)); ad.rotation.set(-Math.PI / 2, 0, 0); const s = Math.sin(Math.PI * ph); ad.scale.set(s * s * 0.5, s * s * 0.16, 1); ad.updateMatrix(); glints.setMatrixAt(i, ad.matrix); }
  glints.instanceMatrix.needsUpdate = true;
  // куры у дворов
  const hensOut = hr > 5.6 && hr < 19.4 && season < 3;
  for (let i = 0; i < HENN; i++) { const hm = henHomes[i >> 1]; if (!hm || !hensOut) { hens.setMatrixAt(i, Z0); continue; } const t = time / 4 + i * 0.37, c = Math.floor(t), ph = t - c, k = Math.min(1, ph / 0.35), e = k * k * (3 - 2 * k), ax = hm[0] + (hash(i, c - 1, 91) - 0.5) * 2.8, az = hm[1] + (hash(i, c - 1, 92) - 0.2) * 2.2, bx = hm[0] + (hash(i, c, 91) - 0.5) * 2.8, bz = hm[1] + (hash(i, c, 92) - 0.2) * 2.2, x = ax + (bx - ax) * e, z = az + (bz - az) * e; ad.position.set(x, groundY(x, z) + (k < 1 ? Math.abs(Math.sin(time * 9 + i)) * 0.05 : Math.max(0, Math.sin(time * 6 + i * 3)) * 0.015), z); ad.rotation.set(k < 1 ? 0 : Math.max(0, Math.sin(time * 6 + i * 3)) * 0.5, Math.atan2(bx - ax, bz - az), 0); ad.scale.setScalar(0.8 + (i % 3) * 0.15); ad.updateMatrix(); hens.setMatrixAt(i, ad.matrix); }
  hens.instanceMatrix.needsUpdate = true; ad.rotation.set(0, 0, 0); ad.scale.setScalar(1);
}

// ---------- звери диких земель: олени на лугах, волки в лесу, цапли у воды ----------
function boxesGeo(list) { const p = [], n = []; for (const [w, h, d, x, y, z] of list) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; }
const quadruped = (L, hgt, w, neck) => boxesGeo([[w, hgt * 0.42, L, 0, hgt * 0.72, 0], [w * 0.7, neck, w * 0.8, 0, hgt * 0.9 + neck / 2, L * 0.48], [w * 0.75, w * 0.8, L * 0.34, 0, hgt * 0.92 + neck, L * 0.6], [0.05, hgt * 0.55, 0.05, w * 0.3, hgt * 0.27, L * 0.38], [0.05, hgt * 0.55, 0.05, -w * 0.3, hgt * 0.27, L * 0.38], [0.05, hgt * 0.55, 0.05, w * 0.3, hgt * 0.27, -L * 0.38], [0.05, hgt * 0.55, 0.05, -w * 0.3, hgt * 0.27, -L * 0.38]]);
const DEERN = 80, WOLFN = 28, HERN = 36, fm = () => new THREE.MeshLambertMaterial({ flatShading: true });
const deer = imesh(quadruped(0.62, 0.62, 0.2, 0.2), fm(), DEERN, true), wolves = imesh(quadruped(0.6, 0.42, 0.17, 0.05), fm(), WOLFN, true), herons = imesh(boxesGeo([[0.1, 0.14, 0.26, 0, 0.5, 0], [0.04, 0.26, 0.04, 0, 0.68, 0.1], [0.04, 0.04, 0.2, 0, 0.8, 0.2], [0.025, 0.44, 0.025, 0.03, 0.22, 0], [0.025, 0.44, 0.025, -0.03, 0.22, 0]]), fm(), HERN, true);
let herds = [], packs = [], waders = [];
function buildFauna() {
  herds = []; packs = []; waders = []; const far = (x, y) => x >= 112 || y >= 112;
  for (let k = 0; k < 900 && (herds.length < DEERN / 5 || packs.length < WOLFN / 4 || waders.length < HERN); k++) { const x = 4 + Math.floor(hash(k, 1, 131) * (W - 8)), y = 4 + Math.floor(hash(k, 2, 131) * (H - 8)); if (!far(x, y)) continue; const i = y * W + x, t = S.tt[i];
    if ((t === T.GRASS || t === T.HEATH) && herds.length < DEERN / 5) herds.push([x, y, hash(k, 3, 131) * 6.28]); else if (t === T.FOREST && S.th[i] < 8 && packs.length < WOLFN / 4 && hash(k, 4, 131) < 0.25) packs.push([x, y, hash(k, 3, 131) * 6.28]);
    else if ((t === T.SAND || t === T.MARSH) && waders.length < HERN) waders.push([x + 0.5, y + 0.5, hash(k, 3, 131) * 6.28]); }
  const dc = [0x8a5a34, 0x9a6a3e, 0x7a4e2c].map(C), wc = [0x5a5a5e, 0x47474c, 0x6e6a66].map(C); for (let i = 0; i < DEERN; i++) deer.setColorAt(i, dc[i % 3]); for (let i = 0; i < WOLFN; i++) wolves.setColorAt(i, wc[i % 3]); for (let i = 0; i < HERN; i++) herons.setColorAt(i, C(i % 4 ? 0xd9dde0 : 0x8f989e));
  for (const m of [deer, wolves, herons]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function faunaFrame(time) {
  const tg = (S.t + (typeof acc === 'number' ? Math.min(1, acc) : 0)) * 0.25, day = 1 - nightF, walkable = (x, z) => { const t = S.tt[clamp(Math.floor(z), 0, H - 1) * W + clamp(Math.floor(x), 0, W - 1)]; return t !== T.WATER && t !== T.ROCK && t !== T.BUILD && t !== T.WALL; };
  const group = (mesh, homes, per, n, rad, sp, show) => { for (let i = 0; i < n; i++) { const hm = homes[(i / per) | 0]; if (!hm || !show) { mesh.setMatrixAt(i, Z0); continue; } const j = i % per, ph = hm[2] + j * 1.9, pos = t => [hm[0] + Math.sin(t * sp + hm[2]) * rad + Math.sin(t * sp * 2.7 + ph) * 1.8 + Math.cos(ph) * 1.6, hm[1] + Math.cos(t * sp * 0.8 + hm[2] * 2) * rad + Math.cos(t * sp * 2.3 + ph) * 1.8 + Math.sin(ph) * 1.6], [x, z] = pos(tg), [x2, z2] = pos(tg + 1.5); if (!walkable(x, z)) { mesh.setMatrixAt(i, Z0); continue; } const mv = Math.hypot(x2 - x, z2 - z); ad.position.set(x, groundY(x, z) + (mv > 0.25 ? Math.abs(Math.sin(time * 7 + i)) * 0.04 : 0), z); ad.rotation.set(mv > 0.25 ? 0 : Math.max(0, Math.sin(time * 0.6 + i * 2)) * 0.25, Math.atan2(x2 - x, z2 - z), 0); ad.scale.setScalar(0.9 + (i % 3) * 0.12); ad.updateMatrix(); mesh.setMatrixAt(i, ad.matrix); } mesh.instanceMatrix.needsUpdate = true; };
  group(deer, herds, 5, DEERN, 7, 0.012, day > 0.25); group(wolves, packs, 4, WOLFN, 10, 0.02, true);
  for (let i = 0; i < HERN; i++) { const w = waders[i]; if (!w || day < 0.3) { herons.setMatrixAt(i, Z0); continue; } ad.position.set(w[0], groundY(w[0], w[1]), w[1]); ad.rotation.set(Math.max(0, Math.sin(time * 0.4 + i * 3) - 0.7) * 1.4, w[2] + Math.sin(time * 0.1 + i) * 0.6, 0); ad.scale.setScalar(1); ad.updateMatrix(); herons.setMatrixAt(i, ad.matrix); } herons.instanceMatrix.needsUpdate = true; ad.rotation.set(0, 0, 0); ad.scale.setScalar(1);
}
