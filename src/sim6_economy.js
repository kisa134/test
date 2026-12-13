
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
