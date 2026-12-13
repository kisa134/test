// ---------- поля: стадии полос ----------
function stripOf(f, x, y) { return f.sx ? Math.floor((x - f.x) * 3 / f.w) : Math.floor((y - f.y) * 3 / f.h); }
function stripStage(S, f, k) {
  const day = dayOf(S), doy = day % YEARD, year = (day / YEARD) | 0, c = (k + year) % 3;
  if (c === 0) { if (doy < 5) return ['shoots', 0]; if (doy < 10) return ['green', 0]; if (doy < 14) return ['gold', 0]; if (doy < 21) return ['reap', 1 - f.left]; return ['stubble', 0]; }
  if (c === 1) { if (doy < 3) return ['soil', 0]; if (doy < 7) return ['sown', 0]; if (doy < 10) return ['shoots', 0]; if (doy < 12) return ['green', 0]; if (doy < 14) return ['gold', 0]; if (doy < 21) return ['reap', 1 - f.left]; return ['stubble', 0]; }
  if (doy < 10) return ['fallow', 0]; if (doy < 19) return ['plowed', 0]; return ['shoots', 0];
}

// ---------- создание, сохранение ----------
const VERSION = 3;
function create(seed) {
  const S = { v: VERSION, seed: seed | 0, rs: seed | 0, t: 300, fx: [], stats: { births: 0, deaths: 0, weddings: 0 }, harv: { dem: 0, rent: 0, tithe: 0, own: 0 }, player: -1 };
  genWorld(S); populate(S); buildSpots(S);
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
    case 'talk': {
      let best = null, bd = 3.2; for (const o of S.agents) { if (o === a || !o.alive || o.inside || o.away || o.age < 3) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; best = o; } }
      if (!best) return 'Рядом никого нет. Подойдите к кому-нибудь ближе.'; const r = talk(S, a, best, true); S.fx.push({ k: 'say', id: best.id, text: r.quarrel ? 'Сам такой!' : pick(S, TALK) });
      return cap(full(best)) + (r.quarrel ? ': вышла ссора.' : ': поговорили по душам.') + ' Приязнь ' + (r.d > 0 ? '+' : '') + r.d.toFixed(1);
    }
  }
  return '';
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

root.Sim = { W, H, T, DAY, YEARD, Y0, SEASONS, WDAYS, TRAITS, ROLE, create, step, save, load, command, spawnPlayer, control, prune, stripOf, stripStage, full, fullGen, roleLabel, actLabel, dateStr, title, G, plural, findPath, dayOf };
