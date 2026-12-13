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
