
// ===== общество: достаток, нужда, воровство, недовольство, бунты =====
const CLS = ['нищие', 'бедняки', 'середняки', 'зажиточные', 'богачи', 'знать'], RIOT_AT = 9;
function hhClass(h) { if (h.kind === 'castle' || h.inst || h.noble) return 5; const per = (h.coins + h.food * 0.25 + (h.field >= 0 ? 30 : 0)) / Math.max(1, h.members.length); return per < 5 ? 0 : per < 13 ? 1 : per < 34 ? 2 : per < 80 ? 3 : 4; }
function society(S) {
  const day = dayOf(S);
  for (const st of S.setts) st.soc = { pop: 0, cls: [0, 0, 0, 0, 0, 0], hungry: 0, crime: Math.round(((st.soc && st.soc.crime) || 0) * 0.93 * 100) / 100, unrest: (st.soc && st.soc.unrest) || 0 };
  for (const h of S.hhs) { if (!h.members.length) continue; h.cls = hhClass(h); const so = S.setts[h.sett].soc, n = h.members.length; so.pop += n; so.cls[h.cls] += n; if (h.cls < 5 && h.food < n * 1.2) so.hungry += n; }
  let U = 0, P = 0; for (const st of S.setts) { const so = st.soc; if (!so.pop) continue; const poor = (so.cls[0] + so.cls[1] * 0.4) / so.pop, hung = so.hungry / so.pop; so.unrest = Math.round(Math.min(100, so.unrest * 0.88 + poor * 9 + hung * 22 + so.crime * 0.6) * 10) / 10; U += so.unrest * so.pop; P += so.pop; }
  S.unrest = Math.round(U / Math.max(1, P) * 10) / 10;
  for (const h of S.hhs) { // нужда толкает на кражу
    if (h.cls !== 0 || !h.members.length || h.food >= h.members.length * 1.5 || rng(S) > 0.4) continue;
    const th = h.members.map(i => S.agents[i]).filter(a => a.alive && !a.away && !a.ctl && a.age >= 13 && a.age < 56 && !a.plan).sort((a, b) => (a.sex === 'm' ? 0 : 1) - (b.sex === 'm' ? 0 : 1))[0]; if (!th) continue;
    const tg = S.hhs.filter(o => o.sett === h.sett && o !== h && o.members.length && o.cls >= 2 && o.cls < 5 && o.food > 25).sort((a, b) => b.food - a.food)[0]; if (!tg) continue;
    th.plan = { k: 'steal', hh: tg.id, t: day * DAY + 23 * 60 + ri(S, 0, 150) };
  }
  if (S.unrest > RIOT_AT && day - (S.lastRiot === undefined ? -99 : S.lastRiot) > 12 && !S.riot) { // голодный бунт
    const men = S.agents.filter(a => a.alive && !a.away && !a.ctl && a.sex === 'm' && a.age >= 16 && a.age < 55 && S.hhs[a.hh].cls <= 1 && a.role !== 'guard' && a.role !== 'knight').slice(0, 16);
    if (men.length >= 5) { S.riot = { day, ids: men.map(a => a.id), t: day * DAY + 11 * 60, phase: 0 }; S.lastRiot = day; }
  }
}
function societyTick(S) {
  for (const a of S.agents) {
    const p = a.plan; if (!p) continue; if (!a.alive) { a.plan = null; continue; } if (S.t < p.t) continue; const tg = S.hhs[p.hh], b = tg && S.blds[tg.home]; if (!b || a.away || a.ctl || S.t > p.t + 240) { a.plan = null; continue; }
    if (Math.hypot(a.x - (b.dx + 0.5), a.y - (b.dy + 0.5)) > 2.6 || a.inside) { if (!p.go || !a.path) { p.go = 1; go(S, a, b.dx, b.dy, 'idle', 12, { wlab: 'крадётся в темноте' }); } continue; }
    const ws = witnesses(S, a.x, a.y, a, null), st = S.setts[tg.sett], own = S.hhs[a.hh]; a.plan = null; if (st.soc) st.soc.crime += 1; S.crimes = (S.crimes || 0) + 1;
    if (ws.length) { hrelAdd(S, own.id, tg.id, -15); a.wanted = S.t + 2 * DAY; a.crime = 1; a.infamy = (a.infamy || 0) + 1; for (const o of ws) o.rel[a.id] = (o.rel[a.id] || 0) - 8; S.fx.push({ k: 'say', id: ws[0].id, text: 'Держи вора!' }); log(S, cap(full(a)) + ' ' + G(a, 'пойман', 'поймана') + ' на краже у двора ' + tg.sur + ' (' + st.name + '). Дома у ' + G(a, 'него', 'неё') + ' пустые закрома.', [a.id], 'talk'); }
    else { const take = Math.min(14, Math.floor(tg.food * 0.3)); tg.food -= take; own.food += take; mem(S, a, 'Украл' + G(a, '', 'а') + ' зерно, чтобы дома не голодали.'); if (rng(S) < 0.6) log(S, 'У двора ' + tg.sur + ' (' + st.name + ') ночью пропало зерно. Вора никто не видел.', [tg.members[0]], 'talk'); }
    const hb = homeB(S, a); if (hb) goB(S, a, hb, 'sleep', 0, { endAt: nextWake(S, a) });
  }
  const r = S.riot; if (!r || S.t < r.t) return; const gate = S.spots.gate[0], men = r.ids.map(i => S.agents[i]).filter(a => a.alive && !a.away);
  if (r.phase === 0) { r.phase = 1; if (men.length < 3) { S.riot = null; return; } for (const a of men) go(S, a, gate[0] + ri(S, -1, 2), gate[1] + 1 + ri(S, 0, 2), 'idle', 150, { wlab: 'идёт к замку требовать хлеба' }); S.fx.push({ k: 'say', id: men[0].id, text: 'Хлеба!' }); log(S, 'Голодные идут к воротам замка: ' + men.length + ' ' + plural(men.length, 'мужик', 'мужика', 'мужиков') + ' из бедных дворов требуют открыть амбар.', [men[0].id], 'crown'); return; }
  if (S.t < r.t + 110) return; const king = S.agents[S.king], mercy = (S.granary > 260 && (!king || (king.id + S.seed) % 3 !== 0)) || ((r.players || 0) >= 2 && S.granary > 120), poor = S.hhs.filter(h => h.members.length && h.cls <= 1);
  if (mercy) { let out = 0; for (const h of poor) { if (S.granary - out < 80) break; h.food += 14; out += 14; } S.granary -= out; for (const st of S.setts) if (st.soc) st.soc.unrest = Math.max(0, st.soc.unrest - 16); for (const a of men) { if (king) a.rel[king.id] = (a.rel[king.id] || 0) + 8; const hb = homeB(S, a); if (hb) goB(S, a, hb, 'rest', 60, { wlab: 'несёт зерно домой' }); } log(S, (king ? cap(full(king)) : 'Король') + ' вышел к воротам и велел открыть амбар: бедным дворам роздано ' + out + ' мер зерна. Толпа разошлась с миром.', king ? [king.id] : [], 'crown'); }
  else { const guards = S.agents.filter(a => a.alive && !a.away && (a.role === 'guard' || a.role === 'knight')); let beaten = 0; for (const a of men) { if (beaten >= 5 || a.inside || !guards.length) continue; a.hp = Math.max(8, a.hp - 28 - rng(S) * 20); S.fx.push({ k: 'hit', id: a.id, by: guards[beaten % guards.length].id, nx: 0, ny: 1 }); beaten++; } for (const a of men) { if (king) a.rel[king.id] = (a.rel[king.id] || 0) - 15; const hb = homeB(S, a); if (hb) goB(S, a, hb, 'rest', 120, { wlab: 'бредёт домой' }); } for (const st of S.setts) if (st.soc) st.soc.unrest = Math.max(0, st.soc.unrest - 7); log(S, 'Ворота замка не открылись. Стража разогнала толпу древками копий, избито ' + beaten + '. Этого не забудут.', king ? [king.id] : [], 'crown'); }
  S.riot = null;
}

// ---------- рычаги игрока: милостыня, зерно, кража, подкуп, сход и толпа ----------
function nearAgent(S, a, r, f) { let best = null, bd = r; for (const o of S.agents) { if (o === a || !o.alive || o.inside || o.away || o.age < 3 || (f && !f(o))) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; best = o; } } return best; }
function settAt(S, a) { let best = S.setts[S.hhs[a.hh].sett], bd = 22; for (const st of S.setts) { const d = Math.hypot(st.cx - a.x, st.cy - a.y); if (d < bd) { bd = d; best = st; } } return best; }
function civic(S, a, cmd) {
  const hh = S.hhs[a.hh]; if (a.inside) return 'Сначала выйдите на улицу.';
  if (cmd === 'alms') {
    if (hh.coins < 2) return 'В кошеле пусто.'; const o = nearAgent(S, a, 2.6); if (!o) return 'Рядом никого. Подойдите к тому, кому хотите помочь.'; const th = S.hhs[o.hh], poor = th.cls !== undefined && th.cls <= 1;
    hh.coins -= 2; th.coins += 2; o.rel[a.id] = (o.rel[a.id] || 0) + (poor ? 9 : 3); a.rel[o.id] = (a.rel[o.id] || 0) + 2; a.fame = (a.fame || 0) + 1; for (const w of witnesses(S, a.x, a.y, a, o)) w.rel[a.id] = (w.rel[a.id] || 0) + 1;
    const st = S.setts[th.sett]; if (poor && st.soc) st.soc.unrest = Math.max(0, Math.round((st.soc.unrest - 0.3) * 10) / 10); S.fx.push({ k: 'say', id: o.id, text: poor ? 'Спаси тебя Бог!' : 'Благодарствую.' }); mem(S, o, cap(full(a)) + ' ' + G(a, 'подал', 'подала') + ' мне две монеты.');
    return cap(full(o)) + ' ' + G(o, 'принял', 'приняла') + ' две монеты.' + (poor ? ' Двор бедный — этого не забудут.' : ' Двор не бедствует, но добро помнят.');
  }
  if (cmd === 'gift') {
    if (hh.food < 26) return 'Самим едва хватает: нужно больше 26 мер припасов.'; const st = settAt(S, a), tg = S.hhs.filter(h => h.sett === st.id && h !== hh && h.members.length && h.cls !== undefined && h.cls <= 1).sort((x, y) => x.food / x.members.length - y.food / y.members.length)[0]; if (!tg) return 'Здесь сейчас нет бедствующих дворов (' + st.name + ').';
    hh.food -= 12; tg.food += 12; hrelAdd(S, hh.id, tg.id, 8); for (const i of tg.members) { const o = S.agents[i]; o.rel[a.id] = (o.rel[a.id] || 0) + 8; } a.fame = (a.fame || 0) + 2; if (st.soc) st.soc.unrest = Math.max(0, Math.round((st.soc.unrest - 1.5) * 10) / 10);
    log(S, cap(full(a)) + ' ' + G(a, 'отдал', 'отдала') + ' двору ' + tg.sur + ' (' + st.name + ') 12 мер зерна.', [a.id], 'alms'); return 'Двор ' + tg.sur + ' получил 12 мер зерна. Здесь стало спокойнее (' + st.name + ').';
  }
  if (cmd === 'steal') {
    let b = null, bd = 2.7; for (const q of S.blds) { if (q.hh < 0 || q.hh === a.hh || !S.hhs[q.hh] || !S.hhs[q.hh].members.length) continue; const d = Math.hypot(q.dx + 0.5 - a.x, q.dy + 0.5 - a.y); if (d < bd) { bd = d; b = q; } } if (!b) return 'Подойдите к двери чужого дома.';
    const tg = S.hhs[b.hh], st = S.setts[tg.sett], ws = witnesses(S, a.x, a.y, a, null), awake = tg.members.map(i => S.agents[i]).filter(o => o.alive && o.inside && o.bld === b.id && o.act !== 'sleep' && o.act !== 'infant' && o.age >= 6); if (st.soc) st.soc.crime += 1; S.crimes = (S.crimes || 0) + 1;
    if (ws.length || awake.length) { hrelAdd(S, hh.id, tg.id, -15); a.wanted = Math.max(a.wanted || 0, S.t + 2 * DAY); a.crime = Math.max(a.crime || 0, 1); a.infamy = (a.infamy || 0) + 1; for (const o of ws.concat(awake)) o.rel[a.id] = (o.rel[a.id] || 0) - 8; S.fx.push({ k: 'say', id: (ws[0] || awake[0]).id, text: 'Держи вора!' }); log(S, cap(full(a)) + ' ' + G(a, 'пойман', 'поймана') + ' на краже у двора ' + tg.sur + ' (' + st.name + ').', [a.id], 'talk'); return awake.length && !ws.length ? 'Хозяева не спали. Вас узнали, стража уже ищет.' : 'Вас заметили: ' + ws.length + '. Стража уже ищет.'; }
    const f = Math.min(14, Math.floor(tg.food * 0.3)), c = Math.min(5, Math.floor(tg.coins * 0.3)); tg.food -= f; tg.coins -= c; hh.food += f; hh.coins += c; mem(S, a, 'Обокрал' + G(a, '', 'а') + ' двор ' + tg.sur + '.'); if (rng(S) < 0.7) log(S, 'У двора ' + tg.sur + ' (' + st.name + ') пропало добро. Вора никто не видел.', [tg.members[0]], 'talk');
    return 'Никто не видел. Унесли: ' + f + ' мер зерна и ' + c + ' ' + plural(c, 'монету', 'монеты', 'монет') + '.';
  }
  if (cmd === 'bribe') {
    if (!(a.wanted > S.t)) return 'Страже не за что вас искать.'; const g = nearAgent(S, a, 3.6, o => o.role === 'guard' || o.role === 'knight'); if (!g) return 'Рядом нет стражника.'; const cost = a.crime >= 2 ? 30 : 6; if (hh.coins < cost) return 'Нужно ' + cost + ' монет, а в кошеле ' + Math.floor(hh.coins) + '.';
    hh.coins -= cost; S.hhs[g.hh].coins += cost; if (a.crime >= 2 && rng(S) < 0.5) { S.fx.push({ k: 'say', id: g.id, text: 'Ко мне! Он здесь!' }); return cap(full(g)) + ' взял деньги и кликнул своих. За убийство так просто не откупиться.'; }
    a.wanted = 0; a.crime = 0; g.rel[a.id] = (g.rel[a.id] || 0) + 4; return cap(full(g)) + ' спрятал монеты и отвернулся. Вас больше не ищут.';
  }
  if (cmd === 'rally') {
    const r = S.riot, gate = S.spots.gate[0];
    if (r && r.phase === 1) { if (Math.hypot(a.x - gate[0], a.y - gate[1]) > 11) return 'Толпа собралась у ворот замка. Идите туда.'; if (r.ids.indexOf(a.id) >= 0) return 'Вы уже в толпе. Ждите, что решит король.'; r.ids.push(a.id); r.players = (r.players || 0) + 1; S.fx.push({ k: 'say', id: a.id, text: 'Хлеба!' }); return 'Вы встали в толпу. Чем больше народу, тем труднее королю отказать.'; }
    if (a.rallyT > S.t) return 'Вы уже говорили недавно. Дайте словам разойтись.'; const st = settAt(S, a), poor = S.agents.filter(o => o !== a && o.alive && !o.inside && !o.away && o.age >= 15 && S.hhs[o.hh].cls !== undefined && S.hhs[o.hh].cls <= 1 && Math.hypot(o.x - a.x, o.y - a.y) < 6.5); if (poor.length < 3) return 'Некого поднимать: рядом должно быть хотя бы трое бедняков.';
    a.rallyT = S.t + 360; a.infamy = (a.infamy || 0) + 1; if (st.soc) st.soc.unrest = Math.min(100, Math.round((st.soc.unrest + 2.5) * 10) / 10); for (const o of poor) o.rel[a.id] = (o.rel[a.id] || 0) + 3; S.fx.push({ k: 'say', id: a.id, text: 'Доколе терпеть?!' }, { k: 'say', id: poor[0].id, text: 'Верно говорит!' });
    const seen = witnesses(S, a.x, a.y, a, null).some(o => o.role === 'guard' || o.role === 'knight'); if (seen) { a.wanted = Math.max(a.wanted || 0, S.t + 2 * DAY); a.crime = Math.max(a.crime || 0, 1); }
    log(S, cap(full(a)) + ' мутит народ (' + st.name + '): говорит о хлебе и о том, чей амбар полон.', [a.id], 'talk'); return 'Вас слушали ' + poor.length + '. Недовольство выросло (' + st.name + ').' + (seen ? ' Стражник всё слышал — вас ищут.' : '');
  }
  return '';
}
