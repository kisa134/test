// ---------- имена и слова ----------
const NM = ['Джон', 'Уильям', 'Роберт', 'Ричард', 'Томас', 'Генри', 'Хью', 'Уолтер', 'Роджер', 'Джеффри', 'Гилберт', 'Саймон', 'Адам', 'Николас', 'Питер', 'Ральф', 'Стивен', 'Алан', 'Мартин', 'Освальд', 'Лоренс', 'Осберт', 'Гай', 'Майлз', 'Эдвард', 'Филип', 'Реджинальд', 'Годвин', 'Эльфрик', 'Бертрам'];
const NF = ['Агнес', 'Матильда', 'Алиса', 'Джоан', 'Эмма', 'Изабелла', 'Марджери', 'Сесилия', 'Беатрис', 'Мод', 'Юлиана', 'Кристина', 'Роза', 'Авис', 'Эдит', 'Летиция', 'Сибилла', 'Милдред', 'Кэтрин', 'Маргарет', 'Аннора', 'Идония', 'Гунильда', 'Эла', 'Фелиция', 'Хавиза'];
const SUR = ['Картер', 'Фуллер', 'Хейворд', 'Тэтчер', 'Вебстер', 'Палмер', 'Аткин', 'Додд', 'Грин', 'Браун', 'Уайт', 'Рид', 'Хилл', 'Вуд', 'Брук', 'Форд', 'Нортон', 'Саттон', 'Кембл', 'Марш', 'Эш', 'Торн', 'Хоук', 'Литтл', 'Лонг', 'Янг', 'Гуд', 'Бонд', 'Фримен', 'Ньюман', 'Пейдж', 'Райт', 'Тёрнер', 'Чапмен', 'Дайер', 'Глоувер', 'Хоббс', 'Уэбб', 'Пирс', 'Локк', 'Барроу', 'Кроу', 'Финч', 'Холт', 'Нэш', 'Прайор', 'Сэйер', 'Тодд', 'Уорд', 'Фокс', 'Белл', 'Дин'];
const FROM = ['Норвича', 'Линкольна', 'Йорка', 'Винчестера', 'Бристоля', 'Честера', 'Кентербери', 'Дарема'];
const REALMS = ['Нортумбрии', 'Бретани', 'Наварры', 'Фландрии', 'Арагона'];
const TRAITS = { hard: ['трудяга', 'труженица'], pious: ['набожный', 'набожная'], merry: ['весельчак', 'хохотушка'], grumpy: ['ворчун', 'ворчунья'], kind: ['добряк', 'добрая душа'], greedy: ['прижимист', 'прижимиста'], dreamer: ['мечтатель', 'мечтательница'], brave: ['смельчак', 'бойкая'], shy: ['тихоня', 'тихоня'] };
const TKEYS = Object.keys(TRAITS);
const ROLE = { king: ['король', 'королева'], queen: ['королева', 'королева'], prince: ['принц', 'принцесса'], princess: ['принц', 'принцесса'], steward: ['сенешаль', 'сенешаль'], knight: ['рыцарь', 'рыцарь'], guard: ['стражник', 'стражница'], priest: ['священник', 'священник'], smith: ['кузнец', 'хозяйка кузни'], baker: ['пекарь', 'булочница'], miller: ['мельник', 'мельничиха'], innkeeper: ['трактирщик', 'трактирщица'], merchant: ['купец', 'купчиха'], minstrel: ['менестрель', 'менестрель'], farmer: ['крестьянин', 'крестьянка'], woodcutter: ['дровосек', 'дровосек'], fisher: ['рыбак', 'рыбачка'], shepherd: ['пастух', 'пастушка'] };
const SHOP = { smith: 1, baker: 1, miller: 1, innkeeper: 1, merchant: 1 };
const SEASONS = ['Весна', 'Лето', 'Осень', 'Зима'];
const WDAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота · торг', 'воскресенье'];

const INDECL = /[иуюеэо]$/;
function gen(n) { if (/а$/.test(n)) return n.slice(0, -1) + (/[гкхжчшщ]а$/.test(n) ? 'и' : 'ы'); if (/я$/.test(n)) return n.slice(0, -1) + 'и'; if (/й$/.test(n)) return n.slice(0, -1) + 'я'; return n; }
function genM(n) { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'я'; if (/[ая]$/.test(n)) return gen(n); return n + 'а'; }
function nameGen(a) { return a.sex === 'm' ? genM(a.name) : (/[ая]$/.test(a.name) ? gen(a.name) : a.name); }
function nameAcc(a) { if (a.sex === 'm') return genM(a.name); if (/а$/.test(a.name)) return a.name.slice(0, -1) + 'у'; if (/я$/.test(a.name)) return a.name.slice(0, -1) + 'ю'; return a.name; }
function nameIns(a) { const n = a.name; if (a.sex === 'm') { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'ем'; return n + 'ом'; } if (/а$/.test(n)) return n.slice(0, -1) + 'ой'; if (/я$/.test(n)) return n.slice(0, -1) + 'ей'; return n; }
function nameDat(a) { const n = a.name; if (a.sex === 'm') { if (INDECL.test(n)) return n; if (/й$/.test(n)) return n.slice(0, -1) + 'ю'; return n + 'у'; } if (/ия$/.test(n)) return n.slice(0, -1) + 'и'; if (/[ая]$/.test(n)) return n.slice(0, -1) + 'е'; return n; }
const G = (a, m, f) => a.sex === 'm' ? m : f;
function title(a) { return a.role === 'king' ? G(a, 'король ', 'королева ') : a.role === 'queen' ? 'королева ' : (a.role === 'prince' || a.role === 'princess') ? G(a, 'принц ', 'принцесса ') : (a.role === 'knight' || a.role === 'steward') ? 'сэр ' : a.role === 'priest' ? 'отец ' : ''; }
function full(a) { const t = title(a); return t + a.name + (a.sur && !t.startsWith('кор') && !t.startsWith('прин') && a.role !== 'priest' ? ' ' + a.sur : ''); }
function fullGen(a) { const t = title(a); const tg = { 'король ': 'короля ', 'королева ': 'королевы ', 'принц ': 'принца ', 'принцесса ': 'принцессы ', 'сэр ': 'сэра ', 'отец ': 'отца ' }[t] || ''; return tg + nameGen(a) + (a.sur && !tg.startsWith('кор') && !tg.startsWith('прин') && a.role !== 'priest' ? ' ' + a.sur : ''); }
function roleLabel(S, a) {
  const hh = S.hhs[a.hh], royal = hh && hh.kind === 'castle' && hh.id === S.royalHH;
  if (a.age < 15 && royal) return G(a, 'принц', 'принцесса');
  if (a.age < 3) return 'младенец'; if (a.role === 'child') return a.age < 7 ? G(a, 'малыш', 'малышка') : G(a, 'мальчик', 'девочка');
  if (a.role === 'elder') return G(a, 'старик', 'старуха');
  if (a.role === 'queen' && a.spouse !== S.king) return 'королева-мать';
  if (a.role === 'house') { if (a.spouse < 0) return a.widow ? 'вдова' : 'девица'; return ({ farm: 'крестьянка', fish: 'рыбачка', wood: 'жена дровосека', herd: 'пастушка', town: 'горожанка', castle: 'придворная дама' })[hh.kind] || 'хозяйка'; }
  const L = ROLE[a.role] || ['житель', 'жительница']; return a.sex === 'f' ? L[1] : L[0];
}
function plural(n, a, b, c) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
function dateStr(S, t) { t = t == null ? S.t : t; const d = Math.floor(t / DAY), doy = d % YEARD; return (doy % 7 + 1) + '-й день · ' + SEASONS[Math.floor(doy / 7)] + ' ' + (Y0 + Math.floor(d / YEARD)); }
function log(S, text, ids, kind) { S.logSeq = (S.logSeq || 0) + 1; S.log.push({ t: S.t, text, ids: ids || [], kind: kind || '' }); if (S.log.length > 400) S.log.splice(0, 100); }
function mem(S, a, text) { a.mem.push({ t: S.t, text }); if (a.mem.length > 14) a.mem.shift(); }
const has = (a, tr) => a.traits.indexOf(tr) >= 0;

// ---------- люди и дворы ----------
function mkHH(S, o) { const h = Object.assign({ id: S.hhs.length, home: -1, members: [], food: 0, coins: 0, wood: 0, field: -1, kind: 'farm', sett: 0, sur: '', inst: false, mkt: -1 }, o); S.hhs.push(h); if (h.home >= 0) S.blds[h.home].hh = h.id; return h; }
function mkA(S, o) {
  const a = Object.assign({ id: S.agents.length, name: '', sur: '', sex: 'm', age: 30, role: 'farmer', hh: -1, home: -1, spouse: -1, father: -1, mother: -1, kids: [], alive: true, away: false, widow: false,
    x: 0, y: 0, dir: 0, path: null, pi: 0, q: null, act: 'sleep', until: 0, inside: true, bld: -1, fld: -1, task: '', wlab: '',
    sat: 60 + rng(S) * 30, rest: 80, soc: 40 + rng(S) * 40, pie: 40 + rng(S) * 40, hp: 100, fl: 0, lastEat: 0, traits: [], rel: {}, mem: [], thought: '', ctl: false, lastBirth: -99, betro: -1, shift: 0, wp: 0, bday: ri(S, 0, 27), grief: -99, born: 0 }, o);
  if (!a.name) a.name = pick(S, a.sex === 'm' ? NM : NF);
  const t1 = pick(S, TKEYS); let t2 = pick(S, TKEYS); if (t2 === t1) t2 = TKEYS[(TKEYS.indexOf(t1) + 3) % TKEYS.length]; a.traits = [t1, t2];
  a.wk = 4.9 + rng(S) * 0.9 + (has(a, 'hard') ? -0.3 : 0); a.bd2 = 20.8 + rng(S) * 1.1 + (has(a, 'merry') ? 0.6 : 0);
  S.agents.push(a); return a;
}
function join(S, a, hh) { a.hh = hh.id; a.home = hh.home; hh.members.push(a.id); const b = S.blds[hh.home]; a.x = b.dx + 0.5; a.y = b.dy + 0.5; a.bld = b.id; }
function uniqName(S, hh, sex) { for (let k = 0; k < 20; k++) { const n = pick(S, sex === 'm' ? NM : NF); if (!hh.members.some(id => S.agents[id].name === n)) return n; } return pick(S, sex === 'm' ? NM : NF); }
function comeOfAge(S, a, init) {
  const hh = S.hhs[a.hh]; if (hh.id === S.royalHH) { a.role = G(a, 'prince', 'princess'); return; }
  if (a.sex === 'f') { a.role = 'house'; } else {
    const f = S.agents[a.father]; const fr = f ? f.role : null; const byKind = { farm: 'farmer', fish: 'fisher', wood: 'woodcutter', herd: 'shepherd', town: 'farmer', castle: 'guard' };
    a.role = fr === 'steward' || fr === 'knight' ? 'knight' : fr === 'guard' ? 'guard' : SHOP[fr] ? fr : fr && ROLE[fr] && !({ king: 1, priest: 1, minstrel: 1, elder: 1 })[fr] ? fr : byKind[hh.kind] || 'farmer';
    if (a.role === 'farmer' && hh.field < 0) a.role = hh.kind === 'town' ? 'guard' : 'farmer';
    if (a.role === 'guard') a.shift = a.id % 3;
  }
  if (!init) { mem(S, a, 'Мне пятнадцать. Отныне я — ' + roleLabel(S, a) + '.'); }
}
function freshSur(S) { const used = {}; for (const h of S.hhs) if (h.members.length) used[h.sur] = 1; const free = SUR.filter(x => !used[x]); return pick(S, free.length ? free : SUR); }
function mkFamily(S, o) {
  const hh = mkHH(S, { home: o.home, kind: o.kind, sett: o.sett, field: o.field == null ? -1 : o.field, sur: o.sur || freshSur(S), food: 0, coins: o.coins || 10 });
  const am = o.ageM || ri(S, 24, 50); const m = mkA(S, { sex: o.sex || 'm', age: am, role: o.role, sur: hh.sur, name: o.name || '' }); join(S, m, hh);
  if (!o.single) {
    const af = Math.max(19, am - ri(S, 0, 7)); const f = mkA(S, { sex: 'f', age: af, role: 'house', sur: hh.sur, name: uniqName(S, hh, 'f') }); join(S, f, hh); m.spouse = f.id; f.spouse = m.id;
    let n = Math.min(o.kidsMax == null ? 5 : o.kidsMax, Math.max(0, Math.round((af - 19) / 4.2 + rng(S) * 2 - 0.8))); let ka = Math.min(21, af - 19);
    for (let k = 0; k < n && ka >= 0; k++) { const sex = rng(S) < 0.5 ? 'm' : 'f'; const kid = mkA(S, { sex, age: ka, sur: hh.sur, father: m.id, mother: f.id, role: 'child', name: uniqName(S, hh, sex) }); join(S, kid, hh); m.kids.push(kid.id); f.kids.push(kid.id); if (ka >= 15) comeOfAge(S, kid, true); ka -= ri(S, 2, 4); }
    if (o.elder && rng(S) < 0.4) { const sex = rng(S) < 0.5 ? 'm' : 'f'; const e = mkA(S, { sex, age: Math.min(76, am + ri(S, 20, 27)), sur: hh.sur, role: 'elder', widow: true, name: uniqName(S, hh, sex) }); join(S, e, hh); if (sex === 'm') m.father = e.id; else m.mother = e.id; e.kids.push(m.id); }
  }
  hh.food = hh.members.length * (o.kind === 'farm' ? 62 : 20);
  return hh;
}

function populate(S) {
  S.agents = []; S.hhs = []; S.log = []; S.sched = []; S.vacant = [];
  // королевский двор
  const royal = mkHH(S, { home: S.keep, kind: 'castle', sett: 0, sur: '', inst: true, coins: 60 }); S.royalHH = royal.id;
  const king = mkA(S, { name: 'Эдмунд', sex: 'm', age: 46, role: 'king' }); join(S, king, royal); S.king = king.id; S.reign = 2;
  const queen = mkA(S, { name: 'Элинор', sex: 'f', age: 38, role: 'queen' }); join(S, queen, royal); king.spouse = queen.id; queen.spouse = king.id;
  const pr = mkA(S, { name: 'Генри', sex: 'm', age: 16, role: 'prince', father: king.id, mother: queen.id }); join(S, pr, royal);
  const ps = mkA(S, { name: 'Изабелла', sex: 'f', age: 9, role: 'child', father: king.id, mother: queen.id }); join(S, ps, royal); king.kids = [pr.id, ps.id]; queen.kids = [pr.id, ps.id];
  // казарма: рыцари и стража
  const bar = mkHH(S, { home: S.barracks, kind: 'castle', sett: 0, sur: '', inst: true, coins: 30 }); S.barHH = bar.id;
  [['Хью', 'де Морли', 34], ['Майлз', 'Фиц-Алан', 27]].forEach(k => { const a = mkA(S, { name: k[0], sur: k[1], sex: 'm', age: k[2], role: 'knight' }); join(S, a, bar); });
  for (let i = 0; i < 6; i++) { const a = mkA(S, { sex: 'm', age: ri(S, 20, 41), role: 'guard', sur: pick(S, SUR), shift: i % 3 }); join(S, a, bar); }
  // сенешаль
  const sh = mkFamily(S, { home: S.blds.find(b => b.name === 'Дом сенешаля').id, kind: 'town', sett: 1, role: 'steward', sur: 'Бассет', name: 'Годфри', ageM: 49, kidsMax: 2, coins: 80 }); S.steward = sh.members[0];
  // священник
  const rec = mkHH(S, { home: S.rectory, kind: 'town', sett: 1, sur: '', inst: true, coins: 20 }); S.rectHH = rec.id; S.blds[S.rectory].hh = rec.id;
  const priest = mkA(S, { name: 'Бенедикт', sex: 'm', age: 52, role: 'priest', traits: [] }); join(S, priest, rec); priest.traits = ['pious', 'kind']; S.priest = priest.id; rec.food = 40;
  // ремесленники
  mkFamily(S, { home: S.smithy, kind: 'town', sett: 1, role: 'smith', sur: 'Смит', coins: 35 });
  mkFamily(S, { home: S.bakery, kind: 'town', sett: 1, role: 'baker', sur: 'Бейкер', coins: 30, kidsMax: 3 });
  mkFamily(S, { home: S.mill, kind: 'town', sett: 1, role: 'miller', sur: 'Миллер', coins: 40 });
  const tv = mkFamily(S, { home: S.tavern, kind: 'town', sett: 1, role: 'innkeeper', sur: 'Брюэр', coins: 45 }); S.tavHH = tv.id;
  S.blds.filter(b => b.name === 'Дом купца').forEach((b, i) => mkFamily(S, { home: b.id, kind: 'town', sett: 1, role: 'merchant', sur: i ? 'Мерсер' : 'Чепмен', coins: 90, kidsMax: 3 }));
  const mn = mkA(S, { name: 'Ален', sur: 'Сладкоголосый', sex: 'm', age: 29, role: 'minstrel' }); join(S, mn, tv); mn.traits = ['merry', 'dreamer']; mn.wk = 7.5; mn.bd2 = 22.6;
  // деревни
  const farm = (sett, n) => { for (let i = 0; i < n; i++) { const b = placeHouse(S, sett, 'cottage', 'Крестьянский двор'); if (!b) continue; const st = S.setts[sett]; const hh = mkFamily(S, { home: b.id, kind: 'farm', sett, role: 'farmer', elder: true }); const f = placeField(S, st.cx, st.cy, hh.id, 6, 24, false); if (f) hh.field = f.id; else { const h2 = S.hhs.find(h => h.field >= 0); if (h2) hh.field = h2.field; } } };
  farm(2, 7); farm(3, 5); farm(4, 2);
  for (let i = 0; i < 2; i++) { const b = placeHouse(S, 2, 'cottage', 'Двор пастуха'); if (b) mkFamily(S, { home: b.id, kind: 'herd', sett: 2, role: 'shepherd', kidsMax: 3, coins: 14 }); }
  for (let i = 0; i < 3; i++) { const b = placeHouse(S, 4, 'hut', 'Рыбацкая хижина'); if (b) mkFamily(S, { home: b.id, kind: 'fish', sett: 4, role: 'fisher', coins: 12 }); }
  for (let i = 0; i < 3; i++) { const b = placeHouse(S, 5, 'hut', 'Хижина дровосека', 2, 12); if (b) mkFamily(S, { home: b.id, kind: 'wood', sett: 5, role: 'woodcutter', coins: 12 }); }
  for (const a of S.agents) { a.born = -a.age * YEARD; a.until = Math.floor(a.wk * 60) + ri(S, 0, 10); a.lastBirth = -ri(S, 5, 30); }
  // стартовые симпатии: соседи знакомы
  for (const a of S.agents) for (const b of S.agents) if (a.id < b.id && a.hh !== b.hh && S.hhs[a.hh].sett === S.hhs[b.hh].sett && rng(S) < 0.25) { const v = ri(S, 1, 6); a.rel[b.id] = v; b.rel[a.id] = v; }
  S.granary = 900; S.churchStore = 120; S.treasury = 420; S.weather = 1; S.weatherTold = false;
  log(S, 'Год ' + Y0 + ' от Рождества Христова. В Элдмире правит король Эдмунд II. Писец начинает летопись.', [king.id], 'crown');
}
