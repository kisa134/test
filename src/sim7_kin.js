
// ===== род и дворы: отношения между домами, сватовство с расчётом, приданое, наследство =====
const hkey = (a, b) => a < b ? a + ':' + b : b + ':' + a;
function hrel(S, a, b) { return (S.hrel && S.hrel[hkey(a, b)]) || 0; }
function hrelAdd(S, a, b, d) { if (a === b || !(a >= 0) || !(b >= 0)) return; S.hrel = S.hrel || {}; const k = hkey(a, b), v = Math.max(-100, Math.min(100, (S.hrel[k] || 0) + d)); if (Math.abs(v) < 0.5) delete S.hrel[k]; else S.hrel[k] = Math.round(v * 10) / 10; }
function kinOk(S, m, f) { // родня решает, быть ли свадьбе: вражда домов и пропасть в достатке
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh]; if (!mh || !fh || mh === fh) return true; if (hrel(S, mh.id, fh.id) <= -30) return false;
  const a = mh.cls, b = fh.cls; if (a === undefined || b === undefined) return true; if ((a === 5) !== (b === 5) && Math.min(a, b) < 4) return false; return Math.abs(a - b) < 3 || (m.id * 31 + f.id * 17) % 10 < 2;
}
function wedKin(S, m, f) {
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh]; if (!mh || !fh || mh === fh || mh.id === S.royalHH) return; const dow = Math.round(Math.min(fh.coins * 0.15, 40)); fh.coins -= dow; mh.coins += dow; if (fh.st && mh.st && fh.st.cloth >= 2) { fh.st.cloth -= 1; mh.st.cloth += 1; }
  hrelAdd(S, mh.id, fh.id, 25); if (dow >= 8) log(S, 'За невестой из двора ' + fh.sur + ' дали ' + dow + ' ' + plural(dow, 'монету', 'монеты', 'монет') + ' приданого. Дворы ' + mh.sur + ' и ' + fh.sur + ' теперь родня.', [m.id, f.id], 'wed');
}
function inherit(S, a, hh) { // наследство: земля старшему, остальным доля; обделённые помнят
  if (a.age < 18 || hh.id === S.royalHH || hh.inst) return; const sp = S.agents[a.spouse]; if (sp && sp.alive && sp.hh === hh.id) return; S.stats.estates = (S.stats.estates || 0) + 1;
  const adults = hh.members.filter(i => i !== a.id && S.agents[i].alive && S.agents[i].age >= 15), heirs = a.kids.map(i => S.agents[i]).filter(k => k.alive && k.age >= 15 && k.hh !== hh.id && S.hhs[k.hh] && !S.hhs[k.hh].inst).sort((x, y) => (x.sex === 'm' ? 0 : 1) - (y.sex === 'm' ? 0 : 1) || y.age - x.age); if (!heirs.length) return;
  const last = !adults.length, share = hh.coins * (last ? 1 : 0.4) / heirs.length, hs = [...new Set(heirs.map(k => k.hh))]; let landTo = null;
  for (const k of heirs) { const kh = S.hhs[k.hh]; kh.coins += share; if (last) kh.food += hh.food / heirs.length; } hh.coins -= share * heirs.length; if (last) hh.food = 0;
  const fid = last ? hh.field : hh.field2; if (fid !== undefined && fid >= 0 && S.fields[fid]) { const el = heirs.find(k => k.sex === 'm') || heirs[0], eh = S.hhs[el.hh], f = S.fields[fid]; if (eh.field < 0) { eh.field = fid; f.hh = eh.id; landTo = el; } else if (eh.field2 === undefined) { eh.field2 = fid; f.hh = eh.id; landTo = el; } if (landTo) { if (last) hh.field = -1; else hh.field2 = undefined; for (const k of heirs) if (k.hh !== el.hh) hrelAdd(S, k.hh, el.hh, -12); } }
  if (share >= 3 || landTo) S.stats.inherited = (S.stats.inherited || 0) + 1; if (landTo) S.stats.landInh = (S.stats.landInh || 0) + 1;
  if (share >= 3 || landTo) log(S, 'Наследство двора ' + hh.sur + ': ' + (landTo ? 'надел отошёл ' + (landTo.sex === 'm' ? 'сыну' : 'дочери') + ' — ' + full(landTo) + (hs.length > 1 ? ', остальным — по ' + Math.round(share) + ' ' + plural(Math.round(share), 'монете', 'монеты', 'монет') + '. Обделённые запомнят.' : '.') : 'детям досталось по ' + Math.round(share) + ' ' + plural(Math.round(share), 'монете', 'монеты', 'монет') + '.'), heirs.slice(0, 2).map(k => k.id), 'death');
}
function kin(S) {
  const day = dayOf(S), R = S.hrel; if (!R) return; const adult = h => h.members.map(i => S.agents[i]).filter(a => a.alive && !a.away && !a.ctl && a.sex === 'm' && a.age >= 16 && a.age < 58);
  for (const k in R) {
    const [x, y] = k.split(':').map(Number), A = S.hhs[x], B = S.hhs[y], v = R[k]; if (!A || !B || !A.members.length || !B.members.length) { delete R[k]; continue; } if (day % 7 === 0) { R[k] = Math.round(v * 0.97 * 10) / 10; if (Math.abs(R[k]) < 0.5) { delete R[k]; continue; } }
    if (v <= -30 && A.sett === B.sett && rng(S) < 0.04) { const flip = rng(S) < 0.5, ag = adult(flip ? A : B)[0], vi = adult(flip ? B : A)[0]; if (ag && vi && !(ag.fight >= 0)) { ag.fight = vi.id; ag.fightT = S.t + 17 * 60; ag.blood = 0; if (rng(S) < 0.6) log(S, 'Вражда дворов ' + A.sur + ' и ' + B.sur + ' (' + S.setts[A.sett].name + '): ' + full(ag) + ' грозится проучить обидчиков. ' + full(vi) + ' ходит с оглядкой.', [ag.id, vi.id], 'talk'); } }
    else if (v <= -15 && v > -30 && S.agents[S.priest] && S.agents[S.priest].alive && rng(S) < 0.012) { hrelAdd(S, x, y, 25); log(S, cap(full(S.agents[S.priest])) + ' помирил дворы ' + A.sur + ' и ' + B.sur + ': ударили по рукам на церковном дворе.', [S.priest], 'church'); }
    else if (v >= 30) { for (const [P, Q] of [[A, B], [B, A]]) if (P.food < P.members.length * 2 && Q.food > Q.members.length * 12 + 15) { Q.food -= 10; P.food += 10; hrelAdd(S, x, y, 2); if (rng(S) < 0.3) log(S, 'Двор ' + Q.sur + ' выручил родню — двор ' + P.sur + ': 10 мер зерна до урожая.', [Q.members[0]], 'alms'); break; } }
  }
}
