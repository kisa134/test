
// ---------- внутри домов: крыша снимается, всё можно потрогать ----------
const IN = { cottage: [2.25, 1.75], hut: [1.9, 1.6], townhouse: [2.3, 2.1], tavern: [3.3, 3.0] };
const IM = { floor: L(0xa07a50), rug: [L(0x9a3328), L(0x2f5580), L(0x7a5a2a)], blanket: [L(0xa8502c), L(0x3f7260), L(0xb8923c), L(0x62508a)], straw: L(0xd2b970), clay: L(0xae5c3c), bread: L(0xd09a50), pewter: L(0xa6a6a2), fur: [L(0xd9833a), L(0x3a3530), L(0xcfc8b8)], wax: L(0xf2e9cc), spot: new THREE.MeshBasicMaterial({ color: 0x17110c, transparent: true, opacity: 0.6, depthWrite: false }) };
IM.floor.map = TX.wood;
let inG = null, inB = -1, inS = null, inSig = '', inT = 0; const inTw = [], cleanDay = new Map(), ray = new THREE.Raycaster(), rayV = new THREE.Vector2();
const tween = (d, fn) => inTw.push({ t: 0, d, fn });
const cyl = (r, h, m, x, y, z, seg) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 8), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; return c; };
const ball = (r, m, x, y, z, sx, sy, sz) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), m); c.position.set(x, y, z); c.scale.set(sx || 1, sy || 1, sz || 1); c.castShadow = true; return c; };
function closeInterior() {
  if (!inG) return; const g = bMeshes.get(inB); if (g) g.visible = true; inG.traverse(m => { if (m.geometry && m.geometry !== bodyG && m.geometry !== headG) m.geometry.dispose(); }); world.remove(inG); inG = null; inB = -1; inS = null; inTw.length = 0;
}
function openInterior(id) {
  closeInterior(); const b = S.blds[id], dim = b && IN[b.type], g = bMeshes.get(id); if (!dim || !g) return false;
  const [w, d] = dim, hw = w / 2, hd = d / 2, hh = S.hhs[b.hh], tav = b.type === 'tavern', day = Sim.dayOf(S); inB = id; g.visible = false; inSig = '';
  inG = new THREE.Group(); inG.position.copy(g.position); inG.rotation.copy(g.rotation); world.add(inG);
  const st = inS = { fire: null, glow: null, light: null, stoke: 0, lit: true, candles: [], cat: null, figs: new THREE.Group(), beds: [], seats: [], spots: 0 }; inG.add(st.figs);
  const add = (o, hit) => { if (hit) o.traverse(m => { m.userData.hit = hit; }); inG.add(o); return o; }, grp = (...ms) => { const q = new THREE.Group(); for (const m of ms) q.add(m); return q; };
  const wallM = b.type === 'hut' ? M.wood : tav ? M.daub : M.plaster, wh = 0.42, t = 0.09;
  add(box(w, 0.06, d, IM.floor, 0, 0.03, 0)); add(box(w, wh, t, wallM, 0, wh / 2, -hd + t / 2)); add(box(t, wh, d, wallM, -hw + t / 2, wh / 2, 0)); add(box(t, wh, d, wallM, hw - t / 2, wh / 2, 0));
  add(box(hw - 0.25, wh, t, wallM, -(hw + 0.25) / 2, wh / 2, hd - t / 2)); add(box(hw - 0.25, wh, t, wallM, (hw + 0.25) / 2, wh / 2, hd - t / 2));
  // очаг
  const hx = -hw + 0.42, hz = -hd + 0.34, fire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 6), M.fire); fire.position.set(hx, 0.3, hz + 0.02);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); glow.position.set(hx, 0.36, hz + 0.02);
  const light = new THREE.PointLight(0xff9448, 4, tav ? 7 : 5, 1.5); light.position.set(hx + 0.1, 0.75, hz + 0.25); st.fire = fire; st.glow = glow; st.light = light;
  add(grp(box(0.56, 0.12, 0.44, M.stoneD, hx, 0.12, hz), box(0.56, 0.62, 0.1, M.stone, hx, 0.37, hz - 0.2), box(0.1, 0.4, 0.4, M.stone, hx - 0.24, 0.3, hz), box(0.26, 0.06, 0.07, M.timber, hx, 0.2, hz + 0.04), box(0.07, 0.06, 0.24, M.timber, hx + 0.03, 0.22, hz), cyl(0.085, 0.1, M.iron, hx + 0.02, 0.5, hz + 0.02), fire, glow), () => { st.stoke = 1; st.lit = true; toast('Подбросили полено. Огонь разгорелся, по стенам пошли тёплые тени.'); }); inG.add(light);
  add(grp(box(0.3, 0.1, 0.1, M.timber, hx + 0.52, 0.11, hz - 0.14), box(0.3, 0.1, 0.1, M.woodD, hx + 0.52, 0.11, hz - 0.03), box(0.26, 0.1, 0.1, M.timber, hx + 0.52, 0.2, hz - 0.08)), () => toast('Поленница. Дрова берёзовые, сухие — на неделю хватит.'));
  // стол, лавка, еда, свеча
  const table = (x, z, i) => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 5), M.fire); fl.position.set(x + 0.19, 0.44, z - 0.06); const cl = new THREE.PointLight(0xffc070, 0.9, 2.4, 1.6); cl.position.set(x + 0.19, 0.55, z - 0.06); inG.add(cl); const c = { fl, cl, on: true }; st.candles.push(c);
    add(grp(box(0.6, 0.04, 0.38, M.wood, x, 0.32, z), box(0.07, 0.28, 0.3, M.woodD, x - 0.22, 0.17, z), box(0.07, 0.28, 0.3, M.woodD, x + 0.22, 0.17, z), ball(0.07, IM.bread, x - 0.14, 0.37, z + 0.04, 1.3, 0.7, 1), cyl(0.045, 0.03, IM.clay, x + 0.02, 0.355, z + 0.09), cyl(0.045, 0.03, IM.clay, x - 0.02, 0.355, z - 0.1), cyl(0.03, 0.07, IM.pewter, x + 0.1, 0.375, z + 0.02)), () => toast(tav ? 'Стол липкий от эля. Кружки, миски с похлёбкой и чей-то забытый нож.' : 'На столе каравай, две миски ячменной похлёбки и кружка. Тут едят всей семьёй.'));
    add(grp(cyl(0.016, 0.07, IM.wax, x + 0.19, 0.375, z - 0.06, 6), fl), () => { c.on = !c.on; toast(c.on ? 'Свеча зажжена.' : 'Свечу задули. Пахнет воском.'); });
    add(box(0.56, 0.14, 0.13, M.woodD, x, 0.1, z + 0.3), () => toast('Лавка. Отполирована до блеска тремя поколениями.')); st.seats.push([x - 0.15, z + 0.3], [x + 0.15, z + 0.3], [x, z - 0.32]);
  };
  // кровать
  const bed = (x, z, i) => { const bl = box(0.5, 0.05, 0.36, IM.blanket[(id + i) % 4], x + 0.14, 0.235, z); add(grp(box(0.88, 0.14, 0.4, M.woodD, x, 0.1, z), box(0.82, 0.06, 0.34, IM.straw, x, 0.19, z), bl, box(0.16, 0.06, 0.26, IM.wax, x - 0.32, 0.24, z)), () => { const sl = S.agents.filter(a => a.alive && a.inside && a.bld === id && (a.act === 'sleep' || a.act === 'infant')).slice(i * 2, i * 2 + 2); tween(0.5, k => { bl.position.y = 0.235 + Math.sin(k * Math.PI) * 0.05; }); toast(sl.length ? 'Тсс. Здесь ' + (sl.length > 1 ? 'спят ' : 'спит ') + sl.map(a => a.name).join(' и ') + '.' : 'Постель пуста. Солома свежая, одеяло шерстяное, колется.'); }); st.beds.push([x, z]); };
  const chest = (x, z) => { const lid = new THREE.Group(); lid.position.set(x, 0.22, z - 0.12); lid.add(box(0.38, 0.05, 0.26, M.wood, 0, 0.025, 0.12)); let open = false; const gold = grp(box(0.07, 0.02, 0.07, M.gold, x - 0.06, 0.2, z), box(0.07, 0.02, 0.07, M.gold, x + 0.05, 0.2, z + 0.03)); gold.visible = false; add(gold); add(grp(box(0.36, 0.18, 0.24, M.woodD, x, 0.12, z), box(0.38, 0.03, 0.05, M.iron, x, 0.15, z + 0.12), lid), () => { open = !open; const a = lid.rotation.x, to = open ? -1.15 : 0; tween(0.35, k => { lid.rotation.x = a + (to - a) * k; }); gold.visible = open && hh && hh.coins >= 1; toast(open ? (hh ? 'В сундуке ' + Math.round(hh.coins) + ' ' + Sim.plural(Math.round(hh.coins), 'монета', 'монеты', 'монет') + ', праздничная рубаха и материн гребень.' : 'В сундуке пусто, только сухая лаванда.') : 'Сундук закрыт.'); }); };
  const stores = (x, z) => add(grp(cyl(0.14, 0.32, M.wood, x, 0.22, z, 9), cyl(0.145, 0.03, M.iron, x, 0.3, z, 9), cyl(0.145, 0.03, M.iron, x, 0.14, z, 9), ball(0.13, IM.straw, x + 0.3, 0.16, z, 1, 0.9, 0.9), ball(0.11, IM.straw, x + 0.5, 0.14, z + 0.03, 1, 0.9, 0.9)), () => toast(tav ? 'Бочки с элем. Хозяин нальёт кружку за монету.' : hh ? 'Бочка солонины и мешки с зерном: припасов ' + Math.round(hh.food) + ' мер на ' + hh.members.length + ' ' + Sim.plural(hh.members.length, 'едока', 'едоков', 'едоков') + '.' : 'Бочка пуста, в мешках труха.'));
  const shelf = (x, z) => add(grp(box(0.5, 0.03, 0.12, M.wood, x, 0.44, z), cyl(0.045, 0.09, IM.clay, x - 0.16, 0.5, z), cyl(0.04, 0.07, IM.clay, x, 0.49, z), cyl(0.05, 0.06, IM.pewter, x + 0.16, 0.485, z)), () => toast('На полке горшок мёда, соль в туеске и сушёные яблоки на зиму.'));
  // коврик, метла, кот, пятна
  add(box(0.75, 0.014, 0.46, IM.rug[id % 3], tav ? 0 : -0.1, 0.067, tav ? 0.9 : 0.42), () => toast('Домотканый коврик. Ногам тепло.'));
  const broom = new THREE.Group(); broom.position.set(hw - 0.2, 0.07, hd - 0.22); broom.rotation.z = 0.22; broom.add(box(0.03, 0.62, 0.03, M.wood, 0, 0.36, 0), box(0.12, 0.14, 0.05, IM.straw, 0, 0.07, 0));
  const spots = []; const cleaned = () => cleanDay.get(id) === day; const wipe = sp => { if (!sp.visible) return; const s0 = sp.scale.x; tween(0.4, k => { sp.scale.setScalar(s0 * (1 - k)); if (k >= 1) sp.visible = false; }); st.spots--; if (st.spots <= 0) { cleanDay.set(id, day); toast('Пол чист. В доме стало уютнее.'); } };
  if (!cleaned()) for (let i = 0; i < (tav ? 8 : 5); i++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.07 + hash(id, i, 31) * 0.07, 9), IM.spot); sp.rotation.x = -Math.PI / 2; sp.position.set((hash(id, i, 32) - 0.5) * (w - 0.9), 0.066 + i * 0.001, (hash(id, i, 33) - 0.35) * (d - 0.9)); add(sp, () => wipe(sp)); spots.push(sp); st.spots++; }
  add(broom, () => { const r0 = broom.rotation.z; tween(0.9, k => { broom.rotation.z = r0 + Math.sin(k * Math.PI * 4) * 0.35; }); if (st.spots > 0) { spots.forEach(wipe); } else toast('Метла из берёзовых прутьев. Мести уже нечего.'); });
  if (hash(id, 3, 34) < 0.7 || tav) { const f = IM.fur[id % 3], cx = hx + 0.5, cz = hz + 0.42, cat = grp(ball(0.075, f, 0, 0.05, 0, 1.3, 0.8, 1), ball(0.05, f, 0.09, 0.07, 0.03), ball(0.03, f, -0.1, 0.03, 0.04, 1.6, 0.6, 0.6)); const e1 = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.035, 4), f), e2 = e1.clone(); e1.position.set(0.1, 0.125, 0.01); e2.position.set(0.1, 0.125, 0.055); cat.add(e1, e2); cat.position.set(cx, 0.06, cz); st.cat = cat; add(cat, () => { tween(0.45, k => { cat.position.y = 0.06 + Math.sin(k * Math.PI) * 0.14; }); toast(['Кот приоткрыл один глаз и замурчал.', 'Кот потянулся, зевнул и лёг обратно к теплу.', 'Мрр. Кот подставил ухо.'][(Math.random() * 3) | 0]); }); }
  if (tav) { table(-0.2, 0.1, 0); table(0.95, 0.75, 1); table(0.95, -0.55, 2); add(box(1.3, 0.34, 0.24, M.wood, 0.55, 0.2, -hd + 0.62), () => toast('Стойка. За ней хозяин знает все слухи королевства.')); stores(-0.1, -hd + 0.28); stores(0.75, -hd + 0.28); chest(-hw + 0.32, hd - 0.3); st.seats.push([0.3, -hd + 0.95], [0.8, -hd + 0.95]); }
  else { const nb = clamp(Math.ceil((hh ? hh.members.length : 1) / 2), 1, d > 2 ? 4 : 3); for (let i = 0; i < nb; i++) bed(hw - 0.56, -hd + 0.32 + i * 0.44, i); table(-0.12, 0.12, 0); chest(-hw + 0.32, hd - 0.3); stores(-0.12, -hd + 0.28); shelf(hx + 0.2, -hd + 0.1); st.seats.push([hx + 0.2, hz + 0.5], [hx + 0.75, hz + 0.2]); }
  cam.x = b.x + b.w / 2; cam.z = b.y + b.h / 2; cam.follow = -1; cam.zoom = Math.max(cam.zoom, tav ? 5.5 : 7.5); return true;
}
function interiorFigures() {
  const st = inS, list = S.agents.filter(a => a.alive && a.inside && a.bld === inB).slice(0, 12), sig = list.map(a => a.id + a.act).join(','); if (sig === inSig) return; inSig = sig;
  while (st.figs.children.length) st.figs.remove(st.figs.children[0]); let nb = 0, ns = 0;
  for (const a of list) {
    const lie = (a.act === 'sleep' || a.act === 'infant') && st.beds.length, f = new THREE.Group(), sc = (a.age < 15 ? 0.5 + a.age * 0.03 : a.sex === 'f' ? 0.94 : 1) * 0.92;
    const bm = new THREE.MeshLambertMaterial({ flatShading: true }), hm = new THREE.MeshLambertMaterial({ flatShading: true }); if (a._s >= 0 && bodies.instanceColor) { bodies.getColorAt(a._s, bm.color); heads.getColorAt(a._s, hm.color); }
    const b1 = new THREE.Mesh(bodyG, bm), h1 = new THREE.Mesh(headG, hm); b1.castShadow = h1.castShadow = true; f.add(b1, h1); f.scale.setScalar(sc); f.traverse(m => { m.userData.hit = () => select(a.id); });
    if (lie) { const bd = st.beds[(nb >> 1) % st.beds.length]; f.rotation.z = Math.PI / 2; f.position.set(bd[0] + 0.3, 0.33, bd[1] + ((nb & 1) ? 0.09 : -0.09)); nb++; }
    else { const p = st.seats[ns % st.seats.length]; f.position.set(p[0] + (ns >= st.seats.length ? 0.12 : 0), 0.06, p[1]); f.rotation.y = hash(a.id, 1, 36) * 6.28; ns++; }
    st.figs.add(f);
  }
}
function interiorClick(cx, cy) {
  if (!inG) return false; rayV.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(rayV, camera); const hits = ray.intersectObjects(inG.children, true);
  for (const h of hits) { if (h.object.userData.hit) { h.object.userData.hit(); return true; } if (h.object.isMesh) return true; } return false;
}
function interiorFrame(dt, time) {
  if (!inG) return; const st = inS; if (!S.blds[inB] || !bMeshes.get(inB)) return closeInterior();
  for (let i = inTw.length - 1; i >= 0; i--) { const w = inTw[i]; w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(k); if (k >= 1) inTw.splice(i, 1); }
  inT -= dt; if (inT <= 0) { inT = 0.5; interiorFigures(); }
  st.stoke = Math.max(0, st.stoke - dt * 0.12); const fl = 0.85 + Math.sin(time * 12) * 0.08 + Math.sin(time * 27) * 0.07, pw = 1 + st.stoke * 1.6;
  st.fire.scale.set(pw * (0.9 + fl * 0.15), pw * fl, pw * (0.9 + fl * 0.15)); st.glow.scale.setScalar(0.9 * pw * fl); st.light.intensity = (2.2 + nightF * 3.2) * pw * fl;
  for (const c of st.candles) { c.fl.visible = c.on; c.cl.intensity = c.on ? (0.4 + nightF * 1.1) * (0.9 + Math.sin(time * 17 + c.cl.position.x * 9) * 0.1) : 0; }
  if (st.cat) st.cat.scale.y = 1 + Math.sin(time * 1.6) * 0.06;
}
