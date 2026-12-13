// ---------- мысли и речи ----------
const TH = {
  sleep: ['…сплю и вижу тёплый хлеб.', 'Снится ярмарка и запах пирогов.', 'Сплю без задних ног.', 'Снится, будто лечу над рекой.'],
  hungry: ['В животе урчит. Скорей бы к столу.', 'С утра маковой росинки во рту не было.', 'Похлёбки бы сейчас.'],
  starving: ['В доме шаром покати. Чем кормить семью?', 'Голодно. Дотянуть бы до жатвы.', 'Третий день на пустой воде.'],
  tired: ['Ноги гудят. Присесть бы.', '{Устал|Устала} как вол.', 'Глаза слипаются.'],
  mourn: ['Без $dead дом опустел.', 'Помолюсь о душе $dead.', 'Всё вспоминаю $dead.'],
  inlove: ['Всё думаю: что скажет $love?', 'Кажется, $love на меня смотрит.', 'Вот бы встретить у колодца… $love.'],
  family: ['Скорей бы домой: $sp ждёт.', '$kid растёт не по дням, а по часам.', 'Лишь бы дети были сыты.'],
  kid: ['Я рыцарь, а палка — мой меч!', 'Кто последний до колодца — тот гусь!', 'Вот вырасту — увижу море.', 'Хочу пирог с ярмарки.', 'А правда, что в лесу живёт дракон?'],
  plow: ['Земля тяжёлая после зимы, вол еле тянет.', 'Борозда к борозде — будет и хлеб.', 'Плуг опять увяз в глине.'],
  sow: ['Зерно — в землю, молитву — небу.', 'Сею и считаю: хватит ли семян на всю полосу?'],
  sow_w: ['Озимые лягут под снег, а к лету встанут стеной.', 'Успеть бы отсеяться до морозов.'],
  weed: ['Сорняк растёт быстрее ячменя.', 'Спина не разгибается, а полоса всё не кончается.'],
  hay: ['Сено сохнет хорошо — лишь бы дождь не нагнал.', 'Коси, коса, пока роса.'],
  reap: ['Колос нынче тяжёлый. Хватило бы рук до дождей.', 'Жатва весь год кормит.', 'Серп затупился, а полоса ещё длинная.'],
  thresh: ['Цеп в руки — и до темноты.', 'Мякина летит, зерно остаётся.'],
  corvee: ['Два дня в неделю на королевской земле — таков уговор.', 'Сенешаль смотрит. Работаем.', 'Свою бы полосу так пахать, как королевскую.'],
  wood: ['Хворост на зиму сам себя не соберёт.', 'Наберу вязанку — и к очагу.'],
  repair: ['Изгородь подгнила, надо менять колья.', 'Крышу бы перекрыть до снега.'],
  chop: ['Дуб крепкий, топор звенит.', 'Королевский лес: руби, да знай меру.', 'Щепки летят — значит, дело идёт.'],
  fish: ['Клюёт плохо. Видно, щука распугала.', 'Река кормит, река и забирает.', 'Ещё пяток окуней — и домой.'],
  herd: ['Овцы разбрелись. Где же Белянка?', 'Шерсть нынче густая — к холодной зиме.'],
  smith: ['Железо любит жар и терпение.', 'Подкова к подкове — вот и неделя прошла.', 'Сэр $knight опять заказал наконечники для копий.'],
  bake: ['Печь растоплена ещё до заутрени.', 'Хлеб не ждёт: передержишь — сгорит.'],
  sell: ['Свежий хлеб! Ещё тёплый!', 'Каравай за полпенни — честная цена.'],
  mill: ['Жёрнов крутится — и слава Богу.', 'Вода высокая, мелется быстро.'],
  carry: ['Мешок муки для пекарни. Спина помнит каждый.'],
  innkeep: ['Эль доварен, кружки вымыты.', 'Вечером будет полно народу.'],
  trade: ['Сукно из Фландрии, соль с побережья — подходи!', 'Торг нынче вялый.', 'За пошлину на мосту дерут втридорога.'],
  perform: ['Спою про рыцаря и деву — это всегда берёт за душу.', 'Новая баллада почти сложилась.', 'За песню — монетку, за две — ужин.'],
  guard: ['Тихо. Только совы да река.', 'Стой, смотри, не зевай.', 'Скорей бы смена.'],
  patrol: ['Обход как обход. В Торнбридже спокойно.', 'На торгу глаз да глаз.'],
  train: ['Меч должен стать продолжением руки.', 'Ещё сотня ударов по чучелу.'],
  court: ['Тяжбы о меже, тяжбы о долгах… Править — значит слушать.', 'Казна, амбары, дороги. Всё требует решения.'],
  inspect: ['Стены крепки. Надолго ли мир?', 'Народ должен видеть своего государя.'],
  lady: ['Вышивка для алтарного покрова почти готова.', 'Надо раздать милостыню в воскресенье.'],
  study: ['Латынь, счёт, Писание. Отец $priest строг.', 'Когда уже дадут настоящий меч?'],
  teach: ['Юный ум — что воск: лепи, пока тёплый.'],
  oversee: ['Барщина идёт. Борозду ровнее!', 'Сколько мер ляжет в амбар к Михайлову дню?'],
  accounts: ['Пергамент, чернила, счёты. Каждая мера на учёте.', 'Свечи кончаются. И воск нынче дорог.'],
  pray: ['Господи, даруй добрый урожай и здоровье детям.', 'Pater noster, qui es in caelis…', 'Прости нам долги наши.'],
  mass: ['Отец $priest сегодня говорит о смирении.', 'Хор поёт — и на душе светлее.'],
  preach: ['Паства собралась. Слово должно дойти до каждого.', 'Dominus vobiscum.'],
  churchyard: ['Вся округа в сборе — есть с кем словом перемолвиться.', 'После мессы узнаю все новости.'],
  tavern: ['Кружка эля после трудов — много ли надо?', 'Менестрель сегодня в ударе.', 'Ещё одну — и домой.'],
  gather: ['У колодца всегда узнаешь, что в мире делается.', 'Постою, послушаю, о чём люди говорят.'],
  visit: ['Давно не {заходил|заходила} к своим.', 'Гостю рады — так заведено.'],
  rest: ['Посижу у очага.', 'Дома и стены греют.'],
  water: ['Вода в колодце нынче студёная.', 'Два ведра на коромысле — и день начался.'],
  garden: ['Капуста, лук, бобы — своё, не купленное.', 'Куры опять в грядки забрались.'],
  cook: ['Похлёбка с бобами да ячменная каша.', 'Хлеб на столе — и ладно.'],
  spin: ['Веретено крутится, нить тянется.', 'К зиме нужно сукно на всю семью.'],
  wash: ['Вода ледяная, а бельё само не выстирается.'],
  buy: ['Соль подорожала. Опять.', 'Сторгую мерку муки подешевле.'],
  play: ['Я рыцарь, а палка — мой меч!', 'Кто последний до колодца — тот гусь!', 'Вот вырасту — увижу море.'],
  help: ['Помогаю старшим. Говорят, я уже {большой|большая}.'],
  geese: ['Гуси щиплются! Особенно серый.'],
  sit: ['Погреюсь на солнышке. Годы уже не те.', 'При старом короле зимы были снежнее.'],
  eat: ['Хлеб да похлёбка — и слава Богу.', 'Наконец-то к столу.'],
  walk: ['Дорога знакомая, ноги сами несут.', 'Иду, дел невпроворот.'],
  woo: ['Скажу всё как есть. Или завтра.', 'Сердце колотится, как у зайца.'],
  wedding: ['Свадьба! Вся округа гуляет.', 'Совет да любовь молодым.'],
  funeral: ['Упокой, Господи, душу $dead.', 'Вечный покой.', 'Все там будем.'],
  bonfire: ['Костёр до неба! Иванова ночь.', 'Прыгну через огонь — на счастье.'],
  feast: ['Столы ломятся. Раз в году можно.', 'За урожай! За короля!'],
  archery: ['Тетива поёт. Сотня шагов — и в яблочко.', 'По воскресеньям — лук в руки. Так велит обычай.'],
  infant: ['Агу.'], arrive: ['Говорят, здесь земля добрая. Начнём сначала.'], idle: ['Что теперь?', 'Жду, что решит судьба.'], alms: ['Кто подаёт бедному — даёт взаймы Господу.']
};
const TALK = ['Слыхал про волка?', 'Свадьба скоро, говорят.', 'Тесто нынче не подошло.', 'Как спина, не ломит?', 'Сено бы убрать до дождя.', 'Мельник опять обвесил.', 'Говорят, купец из Йорка едет.', 'Колокол-то как звонил!', 'Гуси у тебя знатные.', 'Заходи вечером на эль.', 'Сын-то как вырос!', 'Ну и погодка.', 'Рыба нынче идёт.', 'Оброк опять подняли?', 'Почём нынче зерно?', 'Говорят, зима будет лютой.', 'У мельника жёрнов треснул!', 'Король-то на торгу был!', 'Дай Бог здоровья.', 'Как твои?', 'Эль нынче кислый.', 'Овёс уродился.', 'Волка видели у Хартвуда.', 'Сенешаль опять считает.', 'Дождя бы.', 'Мост чинить пора.', 'Соль опять дорожает.', 'Слыхали новость?', 'А у нас кошка окотилась.', 'Храни тебя святой Освальд.'];
const ACT = { sleep: 'спит', eat: 'ест', walk: 'идёт', plow: 'пашет', sow: 'сеет яровые', weed: 'полет', hay: 'косит сено', reap: 'жнёт', thresh: 'молотит зерно', sow_w: 'сеет озимые', corvee: 'на барщине', wood: 'собирает хворост', repair: 'чинит изгородь', chop: 'рубит лес', fish: 'рыбачит', herd: 'пасёт овец', smith: 'куёт', bake: 'печёт хлеб', sell: 'торгует хлебом', mill: 'мелет зерно', carry: 'несёт муку в пекарню', innkeep: 'хозяйничает в таверне', trade: 'торгует на площади', perform: 'поёт и играет', guard: 'на посту', patrol: 'в дозоре', train: 'упражняется с мечом', court: 'при дворе', inspect: 'обходит владения', lady: 'вышивает', study: 'учится', oversee: 'надзирает за работами', accounts: 'ведёт счёты', churchwork: 'хлопочет в церкви', pray: 'молится', mass: 'на мессе', preach: 'служит мессу', churchyard: 'у церкви', tavern: 'в таверне', gather: 'беседует с соседями', visit: 'в гостях', rest: 'отдыхает дома', water: 'набирает воду', garden: 'в огороде', cook: 'стряпает', spin: 'прядёт', wash: 'стирает на реке', buy: 'на торгу', play: 'играет', help: 'помогает старшим', geese: 'пасёт гусей', sit: 'сидит у дома', woo: 'на свидании', archery: 'стреляет из лука по мишени', wedding: 'на свадьбе', funeral: 'на похоронах', bonfire: 'у костра', feast: 'на пиру', idle: 'ждёт', infant: 'в колыбели', teach: 'учит наследника', arrive: 'обживается', alms: 'раздаёт милостыню', depart: 'уезжает' };
const SOC = { gather: 1, churchyard: 1, buy: 1, trade: 1, water: 1, play: 1, tavern: 1, wash: 1, bonfire: 1, feast: 1, wedding: 1, visit: 1, sit: 1, perform: 1, funeral: 1, woo: 1, sell: 1, geese: 1, archery: 1 };
const RESTA = { rest: 1, sit: 1, infant: 1, tavern: 1, eat: 1, mass: 1 };
const HARD = { plow: 1, sow: 1, weed: 1, hay: 1, reap: 1, thresh: 1, corvee: 1, chop: 1, smith: 1, sow_w: 1, wood: 1, train: 1, mill: 1 };
const FTASK = ['plow', 'plow', 'plow', 'sow', 'sow', 'sow', 'sow', 'weed', 'weed', 'weed', 'hay', 'hay', 'hay', 'hay', 'reap', 'reap', 'reap', 'reap', 'thresh', 'sow_w', 'thresh'];
const YIELD = 26;

function actLabel(S, a) {
  if (a.away) return 'в отъезде'; if (a.act === 'walk') return a.wlab || 'идёт'; if (a.act === 'corvee') return 'на барщине: ' + (ACT[a.task] || 'работает');
  if (a.act === 'court' && a.role === 'king') return 'вершит суд'; return ACT[a.act] || a.act;
}
function sweetheart(S, a) { if (a.spouse >= 0 || a.age < 17 || a.betro >= 0) return a.betro >= 0 ? S.agents[a.betro] : null; let best = null, bv = 6; for (const k in a.rel) { const v = a.rel[k]; if (v > bv) { const o = S.agents[k]; if (o && eligible(S, a, o, 17)) { bv = v; best = o; } } } return best; }
function tpl(S, a, s) {
  s = s.replace(/\{([^|}]*)\|([^}]*)\}/g, (m, x, y) => a.sex === 'm' ? x : y); if (s.indexOf('$') < 0) return s; let ok = true;
  s = s.replace(/\$(\w+)/g, (m, k) => {
    let o = null;
    if (k === 'sp') o = S.agents[a.spouse]; else if (k === 'love') o = sweetheart(S, a); else if (k === 'dead') o = S.agents[a.griefFor]; else if (k === 'priest') o = S.agents[S.priest]; else if (k === 'king') o = S.agents[S.king];
    else if (k === 'kid') { const ks = a.kids.map(i => S.agents[i]).filter(x => x.alive && x.age < 15); o = ks[ks.length - 1]; } else if (k === 'knight') o = S.agents.find(x => x.alive && x.role === 'knight');
    if (!o || (!o.alive && k !== 'dead')) { ok = false; return ''; } return k === 'dead' ? nameGen(o) : o.name;
  });
  return ok ? s : null;
}
function think(S, a) {
  let pool = TH[a.act] || TH.idle; const r = rng(S), day = Math.floor(S.t / DAY);
  if (a.age < 3) return 'Агу.';
  if (a.age < 8 && a.act !== 'sleep') pool = TH.kid;
  else if (a.act !== 'sleep') { if (a.sat < 12 && r < 0.6) pool = TH.starving; else if (a.sat < 30 && r < 0.4) pool = TH.hungry; else if (a.rest < 18 && r < 0.4) pool = TH.tired; else if (day - a.grief < 6 && r < 0.4) pool = TH.mourn; else if (a.spouse < 0 && a.age >= 17 && r < 0.2) pool = TH.inlove; else if (r > 0.9 && a.spouse >= 0) pool = TH.family; }
  for (let k = 0; k < 4; k++) { const s = tpl(S, a, pick(S, pool)); if (s) return s; pool = TH[a.act] || TH.idle; }
  return 'День как день.';
}

// ---------- движение и занятия ----------
const dayOf = S => Math.floor(S.t / DAY);
const homeB = (S, a) => S.blds[a.home];
function near(S, x, y, r) { for (let k = 0; k < 14; k++) { const nx = x + ri(S, -r, r), ny = y + ri(S, -r, r); if (inb(nx, ny) && S.reach[idx(nx, ny)] && WALKC[S.tt[idx(nx, ny)]] > 0) return [nx, ny]; } return [x, y]; }
function arrive(S, a) {
  const q = a.q; a.path = null; if (!q) { a.act = 'idle'; a.until = S.t + 5; return; }
  a.act = q.act; a.until = q.endAt != null ? Math.max(S.t + 5, q.endAt) : S.t + q.dur; a.inside = !!q.inside; a.bld = q.bld == null ? -1 : q.bld; a.fld = q.fld == null ? -1 : q.fld; a.task = q.task || ''; a.q = null;
  if (a.act === 'mass') a.fl |= 32;
  a.thought = think(S, a);
}
function go(S, a, x, y, act, dur, o) {
  a.q = Object.assign({ act, dur, x, y }, o || {}); a.inside = false; a.bld = -1; a.wlab = (o && o.wlab) || '';
  const sx = Math.floor(a.x), sy = Math.floor(a.y);
  if (sx === x && sy === y) { arrive(S, a); return true; }
  const p = findPath(S, sx, sy, x, y, 0);
  if (!p) { S.dbgFail = (S.dbgFail || 0) + 1; a.x = x + 0.5; a.y = y + 0.5; arrive(S, a); return true; }
  a.path = p; a.pi = 0; a.act = 'walk'; a.until = 1e12; return true;
}
function goB(S, a, b, act, dur, o) { o = o || {}; o.bld = b.id; if (o.inside === undefined) o.inside = true; return go(S, a, b.dx, b.dy, act, dur, o); }
function nextWake(S, a) { const d0 = dayOf(S) * DAY, m = S.t - d0, w = Math.floor(a.wk * 60); return m < w ? d0 + w : d0 + DAY + w; }
function eat(S, a, bit) { const b = homeB(S, a); a.mealBit = bit; if (bit === 2 && Math.hypot(a.x - b.dx, a.y - b.dy) > 20) return go(S, a, Math.floor(a.x), Math.floor(a.y), 'eat', 20, {}); return goB(S, a, b, 'eat', 25); }
function consume(S, a) {
  const hh = S.hhs[a.hh]; let ok = false;
  if (hh.kind === 'castle') { if (S.granary >= 1) { S.granary -= 1; ok = true; } } else if (hh.food >= 1) { hh.food -= 1; ok = true; } else if (a.id === S.priest && S.churchStore >= 1) { S.churchStore -= 1; ok = true; }
  a.sat = Math.min(100, a.sat + (ok ? 32 : 4)); a.fl |= (a.mealBit || 0); a.lastEat = S.t;
}
function harvest(S, a, f) {
  if (!f || f.left <= 0) return; const doy = dayOf(S) % YEARD; if (doy < 14 || doy > 20) return;
  const tiles = f.w * f.h * 2 / 3, q = S.weather * Math.max(0.6, Math.min(1.1, f.work / (f.dem ? 90 : 42)));
  const part = Math.min(f.left, f.dem ? 1 / 40 : 1 / 18); f.left -= part; const gross = tiles * YIELD * q * part;
  if (f.dem) { S.granary += gross; S.harv.dem += gross; } else { const hh = S.hhs[a.hh], pen = hh.noTools ? 0.7 : 1, own = f.owner !== undefined && f.owner !== hh.id ? S.hhs[f.owner] : null; if (own && own.members.length) { hh.food += gross * 0.45 * pen; own.food += gross * 0.25 * pen; } else hh.food += gross * 0.7 * pen; S.granary += gross * 0.2; S.churchStore += gross * 0.1; S.harv.rent += gross * 0.2; S.harv.tithe += gross * 0.1; S.harv.own += gross * 0.7; }
}
function buy(S, hh) {
  const n = hh.members.length; const need = n * 14 - hh.food;
  if (need > 0 && hh.coins >= 1) { const c = Math.min(Math.floor(hh.coins), Math.ceil(need / 4)); hh.coins -= c; hh.food += c * 4; S.treasury += c * 0.1; }
  if (hh.kind === 'farm' && hh.food > n * 95) { const ex = hh.food - n * 95; hh.food -= ex; hh.coins += ex / 5; }
}
function woo(S, a) { const l = sweetheart(S, a); if (!l || l.inside || !l.alive) return; if (Math.hypot(l.x - a.x, l.y - a.y) < 5) { a.rel[l.id] = (a.rel[l.id] || 0) + 3; l.rel[a.id] = (l.rel[a.id] || 0) + 3; S.fx.push({ k: 'say', id: a.id, text: '♥' }); } }
function finish(S, a) {
  const hh = S.hhs[a.hh];
  switch (a.act) {
    case 'eat': consume(S, a); break;
    case 'plow': case 'sow': case 'weed': case 'hay': case 'sow_w': { const f = S.fields[a.fld]; if (f) f.work += 1; break; }
    case 'reap': harvest(S, a, S.fields[a.fld]); break;
    case 'corvee': { const f = S.fields[a.fld]; if (f) { if (a.task === 'reap') harvest(S, a, f); else f.work += 1; } break; }
    case 'chop': hh.wood += 2; hh.coins += 0.8; break;
    case 'wood': hh.wood += 1; break;
    case 'fish': { hh.food += dayOf(S) % YEARD >= 21 ? ri(S, 0, 3) : ri(S, 2, 5); if (hh.food > hh.members.length * 28) { hh.food -= 8; hh.coins += 2; } break; }
    case 'herd': hh.food += 1.5; hh.coins += 0.3; break;
    case 'garden': hh.food += 1.5; break; case 'geese': hh.food += 0.5; break;
    case 'smith': hh.coins += 1.4; break; case 'bake': hh.coins += 0.6; hh.food += 1; break; case 'sell': hh.coins += 1; break; case 'mill': hh.coins += 1; hh.food += 0.6; break;
    case 'trade': hh.coins += 1.2; break; case 'innkeep': hh.coins += 0.4; hh.food += 0.8; break; case 'perform': hh.coins += 0.5; break;
    case 'buy': buy(S, hh); break;
    case 'mass': a.pie = Math.min(100, a.pie + 12); break;
    case 'woo': woo(S, a); break;
    case 'depart': a.away = true; a.inside = true; a.until = S.t + DAY * 2 + ri(S, 0, 700); log(S, cap(full(a)) + ' ' + G(a, 'отбыл', 'отбыла') + ' с товаром в сторону ' + pick(S, FROM) + '.', [a.id], 'road'); break;
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function fieldWork(S, a, c, helper) {
  const hh = S.hhs[a.hh], b = homeB(S, a);
  if (c.season === 3) { const r = rng(S); if (r < 0.4) { const sp = pick(S, S.spots.wood); if (Math.hypot(sp[0] - a.x, sp[1] - a.y) < 45) return go(S, a, sp[0], sp[1], 'wood', ri(S, 50, 80), {}); } if (r < 0.75) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'repair', ri(S, 40, 70), {}); } return goB(S, a, b, 'rest', 60); }
  let task = FTASK[c.doy] || 'weed'; const corvee = (c.wd === 1 || c.wd === 3) && !helper && S.demesne.length > 0;
  const f = corvee ? S.fields[S.demesne[(a.hh + c.day) % S.demesne.length]] : S.fields[hh.field]; if (!f) return false;
  if (task === 'reap' && f.left <= 0) task = 'thresh';
  if (task === 'thresh' && !corvee) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'thresh', ri(S, 50, 80), {}); }
  const tx = f.x + ri(S, 0, f.w - 1), ty = f.y + ri(S, 0, f.h - 1);
  return go(S, a, tx, ty, corvee ? 'corvee' : task, ri(S, 50, 85), { fld: f.id, task });
}
const WORK = {
  farmer: (S, a, c) => fieldWork(S, a, c, false),
  woodcutter(S, a, c) { const sp = pick(S, S.spots.wood); return go(S, a, sp[0], sp[1], 'chop', ri(S, 60, 95), {}); },
  fisher(S, a, c) { if (c.season === 3 && rng(S) < 0.45) { const b = homeB(S, a), p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'repair', ri(S, 40, 70), {}); } let sp = pick(S, S.spots.fish); for (let k = 0; k < 4 && Math.hypot(sp[0] - a.x, sp[1] - a.y) > 40; k++) sp = pick(S, S.spots.fish); return go(S, a, sp[0], sp[1], 'fish', ri(S, 60, 100), {}); },
  shepherd(S, a, c) { const p = S.pasture; return go(S, a, p.x + ri(S, 0, p.w - 1), p.y + ri(S, 0, p.h - 1), 'herd', ri(S, 60, 100), {}); },
  smith(S, a, c) { return goB(S, a, homeB(S, a), 'smith', ri(S, 50, 90), { inside: rng(S) < 0.35 }); },
  baker(S, a, c) { return c.hr < 10 ? goB(S, a, homeB(S, a), 'bake', ri(S, 60, 90)) : goB(S, a, homeB(S, a), 'sell', ri(S, 60, 100), { inside: false }); },
  miller(S, a, c) { if (c.hr >= 9 && c.hr < 11.5 && !(a.fl & 128)) { a.fl |= 128; return goB(S, a, S.blds[S.bakery], 'carry', 10, { inside: false, wlab: 'несёт муку в пекарню' }); } return goB(S, a, homeB(S, a), 'mill', ri(S, 60, 90), { inside: rng(S) < 0.5 }); },
  merchant(S, a, c) { if (c.wd === 0 && c.season !== 3 && c.hr < 9 && a.age >= 24 && !(a.fl & 128) && (a.fl |= 128) && rng(S) < 0.3) { let e = S.edges[0]; return go(S, a, e[0], e[1], 'depart', 1, { wlab: 'уезжает с товаром' }); } const st = S.spots.stall[a.hh % 4]; return go(S, a, st[0], st[1], 'trade', ri(S, 80, 120), {}); },
  innkeeper(S, a, c) { if (c.hr >= 9 && c.hr < 22.6) return goB(S, a, S.blds[S.tavern], 'innkeep', 90); if (c.hr < 9 && !(a.fl & 8)) { a.fl |= 8; const w = S.setts[1].well; return go(S, a, w[0], w[1], 'water', 12, {}); } return false; },
  minstrel(S, a, c) {
    if (c.hr >= 10 && c.hr < 16) { const p = c.wd === 1 ? pick(S, S.setts[2].gather) : c.wd === 3 ? pick(S, S.spots.yard) : c.wd === 4 ? pick(S, S.setts[3].gather) : pick(S, S.spots.square); return go(S, a, p[0], p[1], 'perform', ri(S, 70, 110), { wlab: 'бродит с лютней' }); }
    if (c.hr >= 18.3 && c.hr < 22.2) return goB(S, a, S.blds[S.tavern], 'perform', 0, { endAt: c.d0 + 1335 }); return false;
  },
  guard(S, a, c) {
    if (a.shift === 0 && c.hr >= 6 && c.hr < 18.5) { const p = S.spots.gate[a.id % 2]; return go(S, a, p[0], p[1], 'guard', ri(S, 100, 140), {}); }
    if (a.shift === 1 && c.hr >= 6.5 && c.hr < 18.5) { const r = S.routes.town, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 4, 12), { wlab: 'в дозоре' }); }
    return false;
  },
  knight(S, a, c) {
    if (c.wd === 6) return false;
    if (c.hr >= 6.5 && c.hr < 9) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    if (c.hr >= 9 && c.hr < 11.5) return goB(S, a, S.blds[S.keep], 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 17) { const r = S.routes.far, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 5, 15), { wlab: 'объезжает округу' }); }
    return false;
  },
  king(S, a, c) {
    const keep = S.blds[S.keep];
    if (c.hr < 7.2) return goB(S, a, keep, 'pray', 30);
    if (c.wd === 6) return false;
    if (c.hr >= 8.5 && c.hr < 11.5) return goB(S, a, keep, 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 15) { const r = rng(S); if (r < 0.45) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'inspect', ri(S, 25, 40), { wlab: 'обходит стены' }); } if (r < 0.8 && (c.wd === 2 || c.wd === 5)) { const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'inspect', ri(S, 40, 60), { wlab: 'идёт в город' }); } return goB(S, a, keep, 'accounts', 60); }
    if (c.hr >= 15 && c.hr < 17.5) return goB(S, a, keep, 'court', 60);
    return false;
  },
  queen(S, a, c) {
    const keep = S.blds[S.keep];
    if (c.wd === 6) return false;
    if (c.hr >= 8.5 && c.hr < 11.5) return goB(S, a, keep, 'lady', ri(S, 60, 90));
    if (c.hr >= 13 && c.hr < 15) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 50), { wlab: 'гуляет по двору' }); }
    if (c.hr >= 15 && c.hr < 17) return c.wd === 2 ? goB(S, a, S.blds[S.churchB], 'pray', 40) : goB(S, a, keep, 'lady', 60);
    return false;
  },
  prince(S, a, c) {
    if (c.wd === 6) return false; const keep = S.blds[S.keep];
    if (c.hr >= 6.5 && c.hr < 9) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    if (c.hr >= 9 && c.hr < 11.5) return goB(S, a, keep, c.wd % 2 === 0 ? 'study' : 'court', 0, { endAt: c.d0 + 690 });
    if (c.hr >= 13 && c.hr < 16.5) { if (a.age >= 16 && rng(S) < 0.5) { const r = S.routes.far, p = r[a.wp % r.length]; a.wp++; return go(S, a, p[0], p[1], 'patrol', ri(S, 5, 15), { wlab: 'объезжает округу' }); } const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'train', ri(S, 40, 70), {}); }
    return false;
  },
  princess(S, a, c) { return WORK.queen(S, a, c); },
  steward(S, a, c) {
    if (c.wd === 6) return false;
    if (c.hr >= 7 && c.hr < 11.5) return goB(S, a, S.blds[S.keep], 'accounts', 80);
    if (c.hr >= 13 && c.hr < 17) { if ((c.wd === 1 || c.wd === 3) && c.season < 3 && S.demesne.length) { const f = S.fields[S.demesne[c.day % S.demesne.length]]; const p = near(S, f.x + (f.w >> 1), f.y + (f.h >> 1), 3); return go(S, a, p[0], p[1], 'oversee', ri(S, 70, 100), {}); } return goB(S, a, S.blds[S.granaryB], 'accounts', 60); }
    return false;
  },
  priest(S, a, c) {
    const ch = S.blds[S.churchB];
    if (c.hr < 6.8) return goB(S, a, ch, 'pray', 0, { endAt: c.d0 + 408 });
    if (c.wd === 6) return false;
    const visit = () => { const hs = S.hhs.filter(h => h.members.length && !h.inst && h.sett === 1 || h.members.some(i => S.agents[i].age > 60)); const h = pick(S, hs.length ? hs : S.hhs); const b = S.blds[h.home]; return go(S, a, b.dx, b.dy, 'visit', ri(S, 30, 45), { inside: true, bld: b.id, wlab: 'идёт навестить прихожан' }); };
    if (c.hr >= 7.3 && c.hr < 11.5) return rng(S) < 0.35 ? visit() : goB(S, a, ch, 'churchwork', ri(S, 50, 80));
    if (c.hr >= 13 && c.hr < 16) { if (c.wd === 0 || c.wd === 2) return goB(S, a, S.blds[S.keep], 'teach', 90); if (rng(S) < 0.5) { const b = homeB(S, a), p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'garden', ri(S, 40, 60), {}); } return visit(); }
    if (c.hr >= 16.6 && c.hr < 18.1) return goB(S, a, ch, 'preach', 0, { endAt: c.d0 + 1092 });
    return false;
  },
  elder(S, a, c) {
    if (c.hr < 8 || c.hr >= 18) return false; const b = homeB(S, a), r = rng(S);
    if (r < 0.4 && c.season < 3) { const p = near(S, b.dx, b.dy, 1); return go(S, a, p[0], p[1], 'sit', ri(S, 50, 90), {}); }
    if (r < 0.55) return a.sex === 'f' ? goB(S, a, b, 'spin', ri(S, 50, 80)) : go(S, a, b.dx, b.dy, 'repair', ri(S, 30, 50), {});
    if (r < 0.7 && Math.hypot(a.x - 47, a.y - 52) < 32) return goB(S, a, S.blds[S.churchB], 'pray', ri(S, 30, 45));
    return goB(S, a, b, 'rest', ri(S, 50, 80));
  },
  child(S, a, c) {
    const hh = S.hhs[a.hh], b = homeB(S, a), st = S.setts[hh.sett];
    if (hh.id === S.royalHH) { if (a.age >= 7 && c.hr >= 9 && c.hr < 11.5 && c.wd % 2 === 0) return goB(S, a, b, 'study', 0, { endAt: c.d0 + 690 }); if (c.hr >= 8 && c.hr < 18) { const p = pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); } return false; }
    if (a.age < 7) { if (c.hr >= 8 && c.hr < 18.5 && rng(S) < 0.75) { const p = near(S, b.dx, b.dy, 3); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); } return false; }
    if (c.wd !== 6 && c.hr >= 6.5 && c.hr < 11.5) {
      const r = rng(S);
      if (r < 0.2) return go(S, a, st.well[0], st.well[1], 'water', ri(S, 8, 15), {});
      if (r < 0.45 && hh.kind === 'farm') { const p = near(S, b.dx, b.dy, 4); return go(S, a, p[0], p[1], 'geese', ri(S, 40, 70), {}); }
      if (r < 0.85) { const par = S.agents[a.sex === 'm' ? a.father : a.mother]; if (par && par.alive && !par.inside && !par.away && par.act !== 'walk' && Math.hypot(par.x - a.x, par.y - a.y) < 40) { const p = near(S, Math.floor(par.x), Math.floor(par.y), 1); return go(S, a, p[0], p[1], 'help', ri(S, 50, 80), {}); } }
    }
    if (c.hr >= 8 && c.hr < 18.5) { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'play', ri(S, 40, 70), {}); }
    return false;
  },
  house(S, a, c) {
    const hh = S.hhs[a.hh], b = homeB(S, a), st = S.setts[hh.sett];
    if (hh.kind === 'castle') return WORK.queen(S, a, c);
    if (!(a.fl & 8) && c.hr < 9.5) { a.fl |= 8; return go(S, a, st.well[0], st.well[1], 'water', ri(S, 8, 16), {}); }
    if (c.wd === 5 && hh.mkt !== c.day && c.hr >= 7.5 && c.hr < 12) { hh.mkt = c.day; const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'buy', ri(S, 40, 80), { wlab: 'идёт на торг' }); }
    if (hh.home === S.tavern) return goB(S, a, b, 'innkeep', ri(S, 60, 90));
    if (hh.kind !== 'farm' && hh.food < hh.members.length * 6 && hh.coins >= 2 && hh.mkt !== c.day) { hh.mkt = c.day; const p = pick(S, S.spots.square); return go(S, a, p[0], p[1], 'buy', ri(S, 30, 50), { wlab: 'идёт за припасами' }); }
    if (hh.kind === 'farm' && c.season < 3 && c.hr >= 13 && hh.field >= 0) return fieldWork(S, a, c, true);
    const r = rng(S);
    if (r < 0.3 && c.season < 3) { const p = near(S, b.dx, b.dy, 2); return go(S, a, p[0], p[1], 'garden', ri(S, 40, 70), {}); }
    if (r < 0.45 && st.wash && c.season < 3) return go(S, a, st.wash[0], st.wash[1], 'wash', ri(S, 40, 60), { wlab: 'несёт бельё к реке' });
    if (r < 0.72) return goB(S, a, b, 'spin', ri(S, 50, 90));
    return goB(S, a, b, 'cook', ri(S, 40, 60));
  }
};
const ALWAYS = { guard: 1, king: 1, queen: 1, priest: 1, innkeeper: 1, minstrel: 1, knight: 1, steward: 1, child: 1, elder: 1, prince: 1, princess: 1 };

function leisure(S, a, c) {
  const hh = S.hhs[a.hh], st = S.setts[hh.sett], b = homeB(S, a), adult = a.age >= 15, royal = hh.id === S.royalHH, opts = [];
  const tav = S.blds[S.tavern], ch = S.blds[S.churchB], dT = Math.hypot(a.x - tav.dx, a.y - tav.dy), dC = Math.hypot(a.x - ch.dx, a.y - ch.dy);
  if (a.age < 15) { opts.push(['play', c.hr < 19 ? 4 : 0.2], ['rest', 1.5]); }
  else {
    if (!royal && c.hr >= 16 && c.hr < 21.3 && hh.coins >= 1 && dT < 55 && a.role !== 'priest') opts.push(['tavern', (a.sex === 'm' ? 2 : 0.4) + (60 - a.soc) / 15 + (has(a, 'merry') ? 3 : 0) - (dT > 30 ? 1.5 : 0)]);
    if (c.hr < 19.5 && dC < 50) opts.push(['pray', 0.3 + (55 - a.pie) / 14 + (has(a, 'pious') ? 2.5 : 0) + (c.hr >= 16.6 && c.hr < 18 ? 1.2 : 0)]);
    opts.push(['gather', 1.6 + (60 - a.soc) / 18]); if (!royal) opts.push(['visit', 0.6]);
    if (c.wd === 6 && a.sex === 'm' && a.age < 60 && c.hr >= 12.5 && c.hr < 18 && c.season < 3 && a.role !== 'priest') opts.push(['archery', 2.6]);
    opts.push(['rest', 1.2 + (50 - a.rest) / 8 + (c.hr > 20 ? 2 : 0)]);
    if (a.spouse < 0 && sweetheart(S, a)) opts.push(['woo', 3]);
  }
  let tot = 0; for (const o of opts) { o[1] = Math.max(0.05, o[1]); tot += o[1]; } let r = rng(S) * tot, ch2 = opts[0][0]; for (const o of opts) { r -= o[1]; if (r <= 0) { ch2 = o[0]; break; } }
  switch (ch2) {
    case 'tavern': { hh.coins -= 1; const th = S.hhs[S.blds[S.tavern].hh]; if (th) th.coins += 0.6; return goB(S, a, tav, 'tavern', ri(S, 50, 110), { wlab: 'идёт в таверну' }); }
    case 'pray': return goB(S, a, ch, 'pray', ri(S, 25, 45), { wlab: 'идёт в церковь' });
    case 'archery': { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'archery', ri(S, 40, 80), {}); }
    case 'gather': { const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 70), {}); }
    case 'visit': { const cand = []; for (const id of a.kids) cand.push(id); if (a.father >= 0) cand.push(a.father); if (a.mother >= 0) cand.push(a.mother); let bf = -1, bv = 4; for (const k in a.rel) if (a.rel[k] > bv) { bv = a.rel[k]; bf = +k; } if (bf >= 0) cand.push(bf);
      const ok = cand.map(i => S.agents[i]).filter(o => o && o.alive && o.hh !== a.hh && !o.away); if (ok.length) { const o = pick(S, ok), b2 = S.blds[o.home]; if (Math.hypot(b2.dx - a.x, b2.dy - a.y) < 45) return go(S, a, b2.dx, b2.dy, 'visit', ri(S, 30, 60), { inside: true, bld: b2.id, wlab: 'идёт в гости' }); }
      const p = pick(S, st.gather); return go(S, a, p[0], p[1], 'gather', ri(S, 30, 60), {}); }
    case 'woo': { const l = sweetheart(S, a); if (l && !l.inside && !l.away && Math.hypot(l.x - a.x, l.y - a.y) < 40) { const p = near(S, Math.floor(l.x), Math.floor(l.y), 1); return go(S, a, p[0], p[1], 'woo', ri(S, 20, 40), { wlab: 'спешит на свидание' }); } const w = st.well; return go(S, a, w[0], w[1], 'gather', ri(S, 20, 40), {}); }
    case 'play': { const p = rng(S) < 0.5 ? pick(S, st.gather) : near(S, b.dx, b.dy, 3); return go(S, a, p[0], p[1], 'play', ri(S, 30, 60), {}); }
    default: if (c.hr > 8 && c.hr < 19 && c.season < 3 && rng(S) < 0.35) { const p = near(S, b.dx, b.dy, 1); return go(S, a, p[0], p[1], 'sit', ri(S, 30, 60), {}); } return goB(S, a, b, 'rest', ri(S, 40, 80));
  }
}
function attends(S, a, ev) { if (a.age < 3 || a.away || a.ctl) return false; if (Array.isArray(ev.who)) return ev.who.indexOf(a.id) >= 0; if (a.role === 'guard' && a.shift !== 1) return false; if (ev.who === 'town') return S.hhs[a.hh].sett <= 1; return true; }

function decide(S, a) {
  const day = dayOf(S), m = S.t % DAY, hr = m / 60, wd = day % 7, doy = day % YEARD, season = (doy / 7) | 0, d0 = day * DAY;
  const c = { day, m, hr, wd, doy, season, d0 };
  if (a.age < 3) return goB(S, a, homeB(S, a), 'infant', 180);
  for (const ev of S.sched) {
    if (ev.day !== day || ev.done || hr < ev.h0 - ev.lead || hr >= ev.h1 - 0.15 || !attends(S, a, ev)) continue;
    if (Math.hypot(a.x - ev.x, a.y - ev.y) / SPEED > ev.h1 * 60 - m - 10) continue;
    const p = near(S, ev.x, ev.y, ev.r || 2); return go(S, a, p[0], p[1], ev.kind, 0, { endAt: d0 + Math.round(ev.h1 * 60), wlab: ev.wlab || '' });
  }
  const nightG = a.role === 'guard' && a.shift === 2;
  if (nightG) { if (hr >= 20.5 || hr < 5.5) { const p = rng(S) < 0.5 ? pick(S, S.spots.gate) : pick(S, S.spots.yard); return go(S, a, p[0], p[1], 'guard', ri(S, 60, 120), { wlab: 'ночной обход' }); } if (hr >= 7.5 && hr < 14.5) return goB(S, a, homeB(S, a), 'sleep', 0, { endAt: d0 + 870 }); }
  else if (hr >= a.bd2 || m < Math.floor(a.wk * 60)) return goB(S, a, homeB(S, a), 'sleep', 0, { endAt: nextWake(S, a) });
  const bit = hr < 10 ? 1 : hr < 15.5 ? 2 : 4;
  const inMeal = hr < a.wk + 2.2 || (hr >= 11.5 && hr < 13.3) || (hr >= 18.3 && hr < 20.6);
  if ((inMeal && !(a.fl & bit)) || (a.sat < 22 && S.t - a.lastEat > 200)) return eat(S, a, bit);
  if (wd === 6 && !(a.role === 'guard' && a.shift === 0)) {
    const ch = S.blds[S.churchB];
    if (a.role === 'priest') { if (hr >= 7.3 && hr < 10.7) return goB(S, a, ch, 'preach', 0, { endAt: d0 + 645 }); }
    else if (!(a.fl & 32)) {
      if (hr >= 7.1 && hr < 10.5) { const eta = m + Math.hypot(a.x - ch.dx, a.y - ch.dy) / SPEED * 1.25; if (hr < 9.5 && eta < 560) { const p = pick(S, S.spots.church); return go(S, a, p[0], p[1], 'churchyard', 0, { endAt: d0 + 570, wlab: 'идёт к мессе' }); } if (eta < 632) return goB(S, a, ch, 'mass', 0, { endAt: d0 + 645, wlab: 'идёт к мессе' }); a.fl |= 32; }
    } else if (hr >= 10.7 && hr < 11.5 && !(a.fl & 64)) { a.fl |= 64; const p = pick(S, S.spots.church); return go(S, a, p[0], p[1], 'churchyard', ri(S, 20, 45), {}); }
  }
  const wOn = season === 3 ? (hr >= 8 && hr < 11.5) || (hr >= 13 && hr < 16.5) : (hr >= 6.3 && hr < 11.5) || (hr >= 13 && hr < 18);
  const key = a.age < 15 ? 'child' : a.role, fn = WORK[key];
  if (fn && (ALWAYS[key] || (wOn && wd !== 6))) { if (fn(S, a, c)) return true; }
  return leisure(S, a, c);
}

function stepAgent(S, a) {
  if (a.away) { if (S.t >= a.until) { a.away = false; a.inside = false; const hh = S.hhs[a.hh]; hh.coins += ri(S, 10, 22); log(S, cap(full(a)) + ' ' + G(a, 'вернулся', 'вернулась') + ' из поездки с барышом и новостями.', [a.id], 'road'); decide(S, a); } return; }
  const act = a.act;
  if (a.age < 3) a.sat = 70; a.sat -= 0.055; if (a.sat <= 0) { a.sat = 0; a.hp -= 0.012; if (a.hp <= 0) { die(S, a, 'от голода'); return; } } else if (a.hp < 100 && a.sat > 40) a.hp += 0.004;
  if (act === 'sleep') a.rest += 0.21; else if (RESTA[act]) a.rest += 0.04; else a.rest -= HARD[act] ? 0.075 : 0.05;
  if (a.rest > 100) a.rest = 100; else if (a.rest < 0) a.rest = 0;
  a.soc += SOC[act] ? 0.07 : -0.03; if (a.soc < 0) a.soc = 0; else if (a.soc > 100) a.soc = 100;
  a.pie += (act === 'pray' || act === 'mass' || act === 'preach') ? 0.22 : -0.012; if (a.pie < 0) a.pie = 0; else if (a.pie > 100) a.pie = 100;
  if (a.path) {
    let sp = SPEED * (a.age < 7 ? 0.6 : a.age < 13 ? 0.85 : a.age > 65 ? 0.65 : 1) * (a.hp < 50 ? 0.7 : 1);
    const tcur = S.tt[idx(Math.floor(a.x), Math.floor(a.y))]; if (tcur === T.ROAD || tcur === T.SQUARE || tcur === T.BRIDGE) sp *= 1.2;
    while (sp > 0 && a.path) {
      const ti = a.path[a.pi], tx = (ti % W) + 0.5, ty = ((ti / W) | 0) + 0.5, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
      if (d > 0.001) a.dir = Math.atan2(dy, dx);
      if (d <= sp) { a.x = tx; a.y = ty; sp -= d; a.pi++; if (a.pi >= a.path.length) { arrive(S, a); } } else { a.x += dx / d * sp; a.y += dy / d * sp; sp = 0; }
    }
  } else if (S.t >= a.until) {
    finish(S, a); if (!a.alive || a.away) return;
    if (a.ctl) { a.act = 'idle'; a.inside = false; a.until = S.t + 30; a.thought = think(S, a); } else decide(S, a);
  }
}

// ---------- общение ----------
function eligible(S, m, f, minAge) {
  const A = minAge || 18; if (!m.alive || !f.alive || m.sex === f.sex || m.spouse >= 0 || f.spouse >= 0 || m.age < A || f.age < A || m.age > 60 || f.age > 52 || Math.abs(m.age - f.age) > 15) return false;
  const NO = { priest: 1, king: 1, queen: 1, prince: 1, princess: 1 }; if (NO[m.role] || NO[f.role]) return false;
  if (m.betro >= 0 && m.betro !== f.id) return false; if (f.betro >= 0 && f.betro !== m.id) return false;
  const anc = x => { const s = [x.id]; for (const p of [x.father, x.mother]) if (p >= 0) { s.push(p); const pp = S.agents[p]; if (pp.father >= 0) s.push(pp.father); if (pp.mother >= 0) s.push(pp.mother); } return s; };
  const am = anc(m), af = anc(f); for (const i of am) if (af.indexOf(i) >= 0) return false; return kinOk(S, m, f);
}
function talk(S, a, b, loud) {
  let d = 1 + rng(S) * 2; if (has(a, 'kind') || has(b, 'kind')) d += 0.7; if (has(a, 'merry') || has(b, 'merry')) d += 0.5; if (has(a, 'shy') && has(b, 'shy')) d -= 0.5;
  let quarrel = false; if ((has(a, 'grumpy') || has(b, 'grumpy')) && rng(S) < 0.1) { d = -3; quarrel = true; }
  if (a.sex !== b.sex && a.spouse < 0 && b.spouse < 0 && a.age >= 17 && b.age >= 17) d *= 1.6;
  a.rel[b.id] = (a.rel[b.id] || 0) + d; b.rel[a.id] = (b.rel[a.id] || 0) + d; a.soc = Math.min(100, a.soc + 5); b.soc = Math.min(100, b.soc + 5);
  const line = quarrel ? pick(S, ['Да что ты понимаешь!', 'Не твоего ума дело!', 'Тьфу на тебя!']) : (a.age < 12 ? pick(S, ['Догоняй!', 'Чур, я рыцарь!', 'А спорим?', 'Смотри, жук!']) : pick(S, TALK));
  if (!a.inside || loud) S.fx.push({ k: 'say', id: a.id, text: line });
  if (quarrel && a.age >= 15 && b.age >= 15 && a.hh !== b.hh) hrelAdd(S, a.hh, b.hh, -3);
  if (quarrel && a.age >= 15 && b.age >= 15 && rng(S) < 0.02) log(S, cap(full(a)) + ' и ' + full(b) + ' крепко повздорили. Соседи еле разняли.', [a.id, b.id], 'talk');
  return { line, quarrel, d };
}
function social(S) {
  justice(S); societyTick(S);
  const groups = new Map();
  for (const a of S.agents) { if (!a.alive || a.away || !SOC[a.act] || a.age < 3) continue; const key = a.inside ? 'b' + a.bld : ((a.x / 3) | 0) + ',' + ((a.y / 3) | 0); let g = groups.get(key); if (!g) groups.set(key, g = []); g.push(a); }
  for (const g of groups.values()) { if (g.length < 2) continue; const n = Math.min(4, g.length >> 1); for (let k = 0; k < n; k++) { if (rng(S) > 0.5) continue; const a = pick(S, g), b = pick(S, g); if (a !== b && ((a.age < 13) === (b.age < 13))) talk(S, a, b); } }
}

// ---------- жизнь и смерть ----------
function vacate(S, hh) { if (hh.inst || hh.members.length) return; const b = S.blds[hh.home]; if (b && b.hh === hh.id) b.hh = -1; hh.home = -1; }
function moveTo(S, a, hh) { const old = S.hhs[a.hh]; old.members = old.members.filter(i => i !== a.id); a.hh = hh.id; a.home = hh.home; hh.members.push(a.id); vacate(S, old); }
function newHome(S, sett, kind) {
  let b = S.blds.find(x => x.hh === -1 && x.sett === sett && (x.type === 'cottage' || x.type === 'hut' || (x.type === 'townhouse' && x.id !== S.rectory)));
  if (!b) { b = placeHouse(S, sett, sett === 1 ? 'townhouse' : kind === 'fish' || kind === 'wood' ? 'hut' : 'cottage', sett === 1 ? 'Дом горожанина' : 'Новый двор', sett === 1 ? 8 : 3, sett === 1 ? 24 : 18); if (!b) return null; computeReach(S); S.fx.push({ k: 'build', id: b.id }); for (const o of S.agents) if (o.alive && o.path && o.q) { const p = findPath(S, Math.floor(o.x), Math.floor(o.y), o.q.x, o.q.y, 0); if (p && p.length) { o.path = p; o.pi = 0; } } }
  return b;
}
function marry(S, m, f) {
  if (!m.alive || !f.alive) return; m.spouse = f.id; f.spouse = m.id; m.betro = f.betro = -1; m.widow = f.widow = false; S.stats.weddings++; wedKin(S, m, f);
  const mh = S.hhs[m.hh], fh = S.hhs[f.hh];
  if (mh.id === S.royalHH) { if (fh.id !== mh.id) moveTo(S, f, mh); if (m.role === 'king') f.role = 'queen'; }
  else {
    f.sur = m.sur; const others = h => h.members.some(i => i !== m.id && i !== f.id && S.agents[i].age >= 18);
    const kidsOf = (p, h) => h.members.map(i => S.agents[i]).filter(k => k.age < 15 && (k.father === p.id || k.mother === p.id));
    if (!mh.inst && !others(mh)) { const ks = kidsOf(f, fh); moveTo(S, f, mh); ks.forEach(k => moveTo(S, k, mh)); }
    else if (!fh.inst && !others(fh)) { const ks = kidsOf(m, mh); moveTo(S, m, fh); ks.forEach(k => moveTo(S, k, fh)); fh.sur = m.sur; }
    else {
      const sett = mh.inst ? 1 : mh.sett, kind = mh.inst ? 'town' : mh.kind; const b = newHome(S, sett, kind);
      if (b) { const nh = mkHH(S, { home: b.id, kind, sett, sur: m.sur, field: mh.inst ? -1 : mh.field, coins: 6 }); const share = mh.inst ? 30 : Math.min(mh.food * 0.25, 120); if (!mh.inst) mh.food -= share; nh.food = share + 20; const ks = kidsOf(m, mh).concat(kidsOf(f, fh)); moveTo(S, m, nh); moveTo(S, f, nh); ks.forEach(k => moveTo(S, k, nh));
        if (kind === 'farm') { const st = S.setts[sett]; const fl = placeField(S, st.cx, st.cy, nh.id, 6, 26, false); if (fl) { nh.field = fl.id; S.fx.push({ k: 'terrain' }); log(S, 'Молодые ' + m.sur + ' расчистили под пашню новый надел близ ' + st.name + '.', [m.id, f.id], 'build'); } }
        log(S, cap(m.name) + ' и ' + f.name + ' ' + m.sur + ' поставили свой дом в ' + S.setts[sett].name + '.', [m.id, f.id], 'build'); }
      else moveTo(S, f, mh);
    }
  }
  mem(S, m, 'Обвенчался с ' + nameIns(f) + '.'); mem(S, f, 'Обвенчалась с ' + nameIns(m) + '.');
  log(S, 'Отец ' + S.agents[S.priest].name + ' обвенчал ' + nameAcc(m) + ' и ' + nameAcc(f) + (m.sur ? ' ' + m.sur : '') + '. ' + (mh.id === S.royalHH ? 'Королевство празднует.' : 'Гуляла вся округа.'), [m.id, f.id], 'wed');
}
function nextSunday(day) { let d = day + 1; while (d % 7 !== 6) d++; return d; }
function betroth(S, m, f, arranged) {
  m.betro = f.id; f.betro = m.id; const day = dayOf(S); const wday = nextSunday(day + 1);
  const who = S.hhs[m.hh].members.concat(S.hhs[f.hh].members, [S.priest, m.id, f.id]);
  S.sched.push({ day: wday, h0: 11.4, h1: 12.5, lead: 0.7, kind: 'wedding', who: mh_all(S, m, f, who), x: 46, y: 52, r: 2, data: [m.id, f.id] });
  mem(S, m, 'Помолвлен с ' + nameIns(f) + '.'); mem(S, f, 'Помолвлена с ' + nameIns(m) + '.');
  log(S, arranged ? 'Родня сосватала: ' + full(m) + ' и ' + full(f) + ' помолвлены.' : cap(full(m)) + ' посватался к ' + nameDat(f) + (f.sur ? ' ' + f.sur : '') + ' — и получил согласие.', [m.id, f.id], 'wed');
}
function mh_all(S, m, f, who) { return S.hhs[m.hh].id === S.royalHH ? 'town' : who; }
const HAZ = [[1, 0.10], [5, 0.035], [15, 0.008], [40, 0.007], [50, 0.018], [60, 0.04], [70, 0.09], [80, 0.2], [200, 0.38]];
function die(S, a, cause) {
  const day = dayOf(S), hh = S.hhs[a.hh], lab = roleLabel(S, a); a.alive = false; a.path = null; a.inside = true; a.diedT = S.t; a.cause = cause; S.stats.deaths++; inherit(S, a, hh);
  hh.members = hh.members.filter(i => i !== a.id);
  const griev = (o, text) => { if (o && o.alive) { o.grief = day; o.griefFor = a.id; mem(S, o, text); } };
  const sp = S.agents[a.spouse]; if (sp && sp.alive) { sp.spouse = -1; sp.widow = true; griev(sp, 'Не стало ' + G(a, 'мужа', 'жены') + ' — ' + nameGen(a) + '.'); }
  for (const k of a.kids) griev(S.agents[k], G(a, 'Умер отец.', 'Умерла мать.'));
  griev(S.agents[a.father], 'Не стало ' + G(a, 'сына', 'дочери') + ' ' + nameGen(a) + '.'); griev(S.agents[a.mother], 'Не стало ' + G(a, 'сына', 'дочери') + ' ' + nameGen(a) + '.');
  if (a.betro >= 0) { const o = S.agents[a.betro]; o.betro = -1; S.sched = S.sched.filter(e => !(e.kind === 'wedding' && e.data.indexOf(a.id) >= 0)); griev(o, 'Свадьбе не бывать.'); }
  log(S, cap(full(a)) + ', ' + lab + ', ' + G(a, 'умер', 'умерла') + ' ' + cause + (a.age < 1 ? ', не прожив и года.' : '. ' + G(a, 'Ему', 'Ей') + ' ' + (a.age < 5 ? 'шёл ' + (a.age + 1) + '-й год.' : 'было ' + a.age + ' ' + plural(a.age, 'год', 'года', 'лет') + '.')), [a.id], 'death');
  const fam = a.kids.concat([a.spouse, a.father, a.mother, S.priest], hh.members).filter(i => i >= 0);
  S.sched.push({ day: day + 1, h0: 15, h1: 15.8, lead: 1.2, kind: 'funeral', who: fam, x: S.grave.x + 3, y: S.grave.y + 2, r: 2, data: [a.id], wlab: 'идёт на похороны' });
  // преемники
  if (a.id === S.king) succession(S, a);
  else if (a.role === 'priest') S.vacant.push({ role: 'priest', day });
  else if (a.role === 'steward') { const k = S.agents.find(x => x.alive && x.role === 'knight'); if (k) { k.role = 'steward'; S.steward = k.id; log(S, 'Король назначил сэра ' + nameAcc(k) + ' новым сенешалем.', [k.id], 'crown'); } }
  else if (SHOP[a.role]) { const ads = hh.members.map(i => S.agents[i]).filter(x => x.age >= 15); if (!ads.some(x => x.role === a.role)) { const w = ads[0]; if (w) { w.role = a.role; log(S, cap(full(w)) + ' теперь ведёт дело: ' + roleLabel(S, w) + '.', [w.id], 'work'); } else S.vacant.push({ role: a.role, bld: hh.home, day }); } }
  // сироты
  const adults = hh.members.map(i => S.agents[i]).filter(x => x.age >= 15);
  if (!adults.length && hh.members.length && !hh.inst) {
    const kids = hh.members.map(i => S.agents[i]); let kin = null;
    for (const k of kids) { for (const pid of [k.father, k.mother]) { const p = S.agents[pid]; if (!p) continue; for (const gp of [p.father, p.mother]) { const g = S.agents[gp]; if (g && g.alive) kin = g; } for (const sid of (S.agents[p.father] || { kids: [] }).kids) { const u = S.agents[sid]; if (u.alive && u.age >= 18 && u.hh !== hh.id) kin = kin || u; } } }
    const dest = kin ? S.hhs[kin.hh] : S.hhs[S.rectHH];
    kids.forEach(k => moveTo(S, k, dest)); log(S, kin ? 'Сирот ' + hh.sur + ' ' + G(kin, 'взял', 'взяла') + ' к себе ' + full(kin) + '.' : 'Сирот ' + hh.sur + ' приютила церковь.', kids.map(k => k.id), 'death');
  }
  vacate(S, hh); if (a.ctl) S.fx.push({ k: 'ctlDead', id: a.id });
}
function succession(S, old) {
  const kids = old.kids.map(i => S.agents[i]).filter(k => k.alive); kids.sort((x, y) => x.sex === y.sex ? y.age - x.age : x.sex === 'm' ? -1 : 1);
  let heir = kids[0], how = ''; if (!heir) { const q = S.agents[old.spouse]; if (q && q.alive) { heir = q; how = 'Наследников нет: корону приняла вдовствующая королева. '; } }
  if (!heir) { heir = S.agents[S.steward]; if (!heir || !heir.alive) heir = S.agents.find(x => x.alive && x.role === 'knight') || S.agents.find(x => x.alive && x.age >= 20); how = 'Династия пресеклась. Совет избрал нового государя. '; if (heir.hh !== S.royalHH) moveTo(S, heir, S.hhs[S.royalHH]); const sp = S.agents[heir.spouse]; if (sp && sp.alive) moveTo(S, sp, S.hhs[S.royalHH]); }
  heir.role = 'king'; S.king = heir.id; S.reign++; const sp = S.agents[heir.spouse]; if (sp && sp.alive) sp.role = 'queen';
  mem(S, heir, 'Корона Элдмира отныне на моей голове.');
  log(S, 'Король умер. ' + how + 'Да здравствует ' + G(heir, 'король ', 'королева ') + heir.name + '!' + (heir.age < 15 ? ' Государь ещё дитя: до совершеннолетия правит сенешаль.' : ''), [heir.id], 'crown');
}
function birth(S, mo) {
  const fa = S.agents[mo.spouse], hh = S.hhs[mo.hh], sex = rng(S) < 0.51 ? 'm' : 'f';
  const k = mkA(S, { sex, age: 0, sur: mo.sur, father: fa.id, mother: mo.id, role: 'child', name: uniqName(S, hh, sex), act: 'infant', sat: 80 }); join(S, k, hh); k.born = dayOf(S); k.bday = dayOf(S) % YEARD; k.until = S.t + 60; k.inside = true;
  fa.kids.push(k.id); mo.kids.push(k.id); mo.lastBirth = dayOf(S); S.stats.births++;
  mem(S, mo, G(k, 'Родился сын ', 'Родилась дочь ') + k.name + '.'); mem(S, fa, G(k, 'Родился сын ', 'Родилась дочь ') + k.name + '.');
  log(S, 'У ' + fullGen(fa) + ' и ' + nameGen(mo) + G(k, ' родился сын ', ' родилась дочь ') + k.name + '.', [k.id, mo.id, fa.id], 'birth');
  if (rng(S) < 0.012) die(S, mo, 'родами');
}
function arriveFamily(S, hh, text) {
  const st = S.setts[hh.sett]; let e = S.edges[0], bd = 1e9; for (const ed of S.edges) { const d = Math.hypot(ed[0] - st.cx, ed[1] - st.cy); if (d < bd) { bd = d; e = ed; } }
  const b = S.blds[hh.home];
  for (const id of hh.members) { const a = S.agents[id]; a.x = e[0] + 0.5; a.y = e[1] + 0.5; a.inside = false; a.act = 'idle'; a.born = dayOf(S) - a.age * YEARD; go(S, a, b.dx, b.dy, 'arrive', 90, { inside: true, bld: b.id, wlab: 'идёт к новому дому' }); mem(S, a, 'Пришли в Элдмир из ' + text + '.'); }
}
function immigrate(S, role, kind, sett, opts) {
  const b = (opts && opts.bld != null && S.blds[opts.bld].hh === -1) ? S.blds[opts.bld] : newHome(S, sett, kind); if (!b) return null;
  const hh = mkFamily(S, Object.assign({ home: b.id, kind, sett, role, coins: 12 }, opts || {}));
  if (kind === 'farm') { const old = S.fields.find(f => !f.dem && !S.hhs.some(h => h.field === f.id && h.members.length)); if (old) { hh.field = old.id; old.hh = hh.id; } else { const st = S.setts[sett]; const fl = placeField(S, st.cx, st.cy, hh.id, 6, 26, false); if (fl) { hh.field = fl.id; S.fx.push({ k: 'terrain' }); } else { const h2 = S.hhs.find(h => h.field >= 0 && h.sett === sett); if (h2) hh.field = h2.field; } } hh.food = hh.members.length * 40; }
  const from = pick(S, FROM); arriveFamily(S, hh, from); return { hh, from };
}
function relief(S, day, season) {
  const poor = S.hhs.filter(h => !h.inst && h.kind !== 'castle' && h.members.length && h.food < h.members.length * 1.5);
  for (const h of poor) { if (h.coins >= 2) { const c = Math.min(Math.floor(h.coins), h.members.length * 2); h.coins -= c; h.food += c * 4; } }
  const still = poor.filter(h => h.food < h.members.length * 1.5); if (!still.length) return;
  let alms = 0; for (const h of still) { const need = h.members.length * 6; if (S.churchStore >= need) { S.churchStore -= need; h.food += need; alms++; } }
  if (alms && day - (S.lastAlms || -99) > 13) { S.lastAlms = day; log(S, 'Отец ' + S.agents[S.priest].name + ' раздал хлеб из церковной десятины ' + alms + ' ' + plural(alms, 'голодающему двору', 'голодающим дворам', 'голодающим дворам') + '.', [S.priest], 'alms'); }
  const hungry = still.filter(h => h.food < h.members.length * 1.5);
  if (hungry.length >= 3 && S.granary > 600 && day - (S.lastGrant || -99) > 5) { S.lastGrant = day; for (const h of hungry) { h.food += h.members.length * 12; S.granary -= h.members.length * 12; } const k = S.agents[S.king]; log(S, cap(full(k)) + ' ' + G(k, 'велел', 'велела') + ' открыть амбары: ' + hungry.length + ' ' + plural(hungry.length, 'двор получил', 'двора получили', 'дворов получили') + ' зерно. Народ славит государя.', [k.id], 'crown'); }
}
function happening(S, day, wd) {
  const A = r => { const l = S.agents.filter(x => x.alive && !x.away && x.role === r && x.age >= 15); return l.length ? pick(S, l) : null; };
  const r = ri(S, 0, 9); let a, b;
  if (r === 0 && wd === 5 && (a = A('guard'))) log(S, 'Стражник ' + a.name + ' ' + a.sur + ' поймал на торгу карманника. Вора выставили у позорного столба.', [a.id], 'talk');
  else if (r === 1) log(S, 'У Хартвуда видели волка. Дровосеки ходят в лес по двое.', [], 'talk');
  else if (r === 2) log(S, 'Через Торнбридж прошёл странствующий монах. Принёс вести из Святой земли и ушёл на север.', [], 'road');
  else if (r === 3 && (a = A('fisher'))) log(S, cap(full(a)) + ' вытащил щуку длиной в руку. В Милфорде только об этом и говорят.', [a.id], 'talk');
  else if (r === 4 && (a = A('farmer'))) { S.hhs[a.hh].coins = Math.max(0, S.hhs[a.hh].coins - 1); S.treasury += 1; log(S, 'Корова со двора ' + a.sur + ' забрела на королевскую полосу. Сенешаль взыскал пеню.', [a.id], 'talk'); }
  else if (r === 5 && (a = A('minstrel'))) log(S, 'Менестрель ' + a.name + ' сложил новую балладу. В таверне её требуют петь по три раза.', [a.id], 'talk');
  else if (r === 6 && (a = A('knight')) && (b = A('knight')) && a !== b) log(S, 'Сэр ' + a.name + ' и сэр ' + b.name + ' бились на потеху двору. Верх взял сэр ' + a.name + '.', [a.id, b.id], 'talk');
  else if (r === 7 && (a = A('farmer')) && (b = A('farmer')) && a.hh !== b.hh) log(S, 'Король рассудил тяжбу о меже между дворами ' + a.sur + ' и ' + b.sur + '.', [a.id, b.id, S.king], 'crown');
  else if (r === 8 && (a = A('smith'))) log(S, 'Кузнец ' + a.name + ' выковал новый лемех. Говорят, режет глину как масло.', [a.id], 'work');
  else if (r === 9 && (a = A('miller'))) log(S, 'На мельнице треснул жёрнов. ' + cap(a.name) + ' ' + a.sur + ' чинил его до ночи.', [a.id], 'work');
}

function dailyTick(S) {
  const day = dayOf(S), doy = day % YEARD, wd = day % 7, season = (doy / 7) | 0, year = Y0 + ((day / YEARD) | 0);
  S.sched = S.sched.filter(e => e.day >= day);
  if (wd === 0) prune(S);
  growFounded(S); economy(S); society(S); kin(S);
  if (doy === 0 && day > 0) { S.weather = 0.62 + rng(S) * 0.66; S.weatherTold = false; for (const f of S.fields) { f.work = 0; f.left = 1; } S.fx.push({ k: 'terrain' }); }
  if (doy % 7 === 0) log(S, ['Весна ' + year + ' года. Сошёл снег, крестьяне выводят волов на пашню.', 'Лето. Хлеба поднялись, начинается покос.', 'Осень. Пора жатвы: серпы наточены, амбары ждут зерна.', 'Зима. Поля под снегом, дым над каждой крышей.'][season], [], 'season');
  if (doy === 9 && !S.weatherTold) { S.weatherTold = true; if (S.weather < 0.82) log(S, 'Засуха. Колос тощий — быть голодной зиме.', [], 'season'); else if (S.weather > 1.12) log(S, 'Дожди в меру, солнце в меру. Год обещает добрый урожай.', [], 'season'); }
  if (doy === 13) { S.sched.push({ day, h0: 19, h1: 21.5, lead: 1.5, kind: 'bonfire', who: 'all', x: 42, y: 54, r: 3, wlab: 'идёт на праздник' }); log(S, 'Иванов день. Вечером на площади Торнбриджа зажгут большой костёр.', [], 'feast'); }
  if (doy === 20) {
    S.sched.push({ day, h0: 16, h1: 19.5, lead: 1.5, kind: 'feast', who: 'all', x: 42, y: 54, r: 3, wlab: 'идёт на праздник' }); const h = S.harv;
    log(S, 'Михайлов день. Урожай собран: в королевский амбар легло ' + Math.round(h.dem + h.rent) + ' мер зерна, церкви отошла десятина — ' + Math.round(h.tithe) + ' мер. Вечером праздник урожая.', [], 'feast');
    for (const f of S.fields) f.left = 0; S.harv = { dem: 0, rent: 0, tithe: 0, own: 0 };
    if (S.granary > 2600) { const sold = S.granary - 2600; S.granary = 2600; S.treasury += sold / 6; log(S, 'Сенешаль продал купцам излишки зерна: казна пополнилась на ' + Math.round(sold / 6) + ' монет.', [S.steward], 'crown'); }
  }
  if (doy === 24) { S.sched.push({ day, h0: 15.5, h1: 19.5, lead: 1.5, kind: 'feast', who: 'town', x: 40, y: 33, r: 3, wlab: 'идёт на пир в замок' }); log(S, 'Рождество. ' + cap(title(S.agents[S.king])) + S.agents[S.king].name + ' даёт пир во дворе замка.', [S.king], 'feast'); }
  if (wd === 0) { const n = S.hhs[S.barHH].members.length; S.hhs[S.barHH].coins += n * 2; S.treasury += 14 - n * 2; for (const h of S.hhs) if (!h.inst && h.coins > 40) { const tax = (h.coins - 40) * 0.2; h.coins -= tax; S.treasury += tax; } if (S.treasury > 600) S.treasury -= (S.treasury - 600) * 0.12; }
  const list = S.agents.slice();
  for (const a of list) {
    if (!a.alive) continue; a.fl = 0;
    if (doy === a.bday && day > a.born) {
      a.age++;
      if (a.age === 15 && a.role === 'child') comeOfAge(S, a, false);
      if (a.age === 64 && (a.role === 'farmer' || a.role === 'house' || a.role === 'woodcutter' || a.role === 'fisher' || a.role === 'shepherd' || a.role === 'guard')) { if (a.role === 'guard' && a.hh === S.barHH) { /* остаётся в казарме */ } a.role = 'elder'; mem(S, a, 'Силы уже не те. Работу оставляю молодым.'); }
    }
    let hz = 0.38; for (const h of HAZ) if (a.age < h[0]) { hz = h[1]; break; }
    const p = hz / YEARD * (season === 3 ? 1.5 : 1) * (a.hp < 50 ? 3 : 1);
    if (rng(S) < p) { const cause = a.age >= 62 ? 'от старости' : a.age < 5 ? 'от детской хвори' : pick(S, a.role === 'woodcutter' ? ['под упавшим деревом', 'от лихорадки'] : a.role === 'fisher' ? ['утонув в реке', 'от грудной хвори'] : ['от лихорадки', 'от грудной хвори', 'от горячки', 'после долгой болезни']); die(S, a, cause); }
  }
  // рождения
  const pop = S.agents.reduce((n, a) => n + (a.alive ? 1 : 0), 0);
  for (const a of list) { if (!a.alive || a.sex !== 'f' || a.spouse < 0 || a.age < 18 || a.age > 42) continue; const h = S.agents[a.spouse]; if (!h.alive || h.away) continue; const kids = a.kids.filter(i => S.agents[i].alive).length; if (day - a.lastBirth > 24 && kids < 7 && rng(S) < (pop > 210 ? 0.005 : 0.012)) birth(S, a); }
  // сватовство
  for (const m of list) {
    if (!m.alive || m.sex !== 'm' || m.spouse >= 0 || m.betro >= 0 || m.age < 18 || m.away) continue;
    if (m.role === 'prince' && rng(S) < 0.05) { const br = mkA(S, { sex: 'f', age: ri(S, 18, 23), role: 'princess' }); join(S, br, S.hhs[S.royalHH]); const e = S.edges[0]; br.x = e[0] + 0.5; br.y = e[1] + 0.5; br.inside = false; br.born = day - br.age * YEARD; const kb = S.blds[S.keep]; go(S, br, kb.dx, kb.dy, 'arrive', 120, { inside: true, bld: kb.id, wlab: 'едет в замок' }); const rl = pick(S, REALMS); mem(S, br, 'Покинула дом в ' + rl + ' ради короны Элдмира.'); m.betro = br.id; br.betro = m.id; S.sched.push({ day: nextSunday(day + 1), h0: 11.4, h1: 12.5, lead: 0.7, kind: 'wedding', who: 'town', x: 46, y: 52, r: 3, data: [m.id, br.id] }); log(S, 'Принцесса ' + br.name + ' из ' + rl + ' прибыла в Элдмир: она обручена с принцем ' + nameIns(m) + '.', [br.id, m.id], 'crown'); continue; }
    let best = null, bv = 14; for (const k in m.rel) { const v = m.rel[k]; if (v >= bv) { const f = S.agents[k]; if (f && eligible(S, m, f)) { bv = v; best = f; } } }
    if (best && rng(S) < 0.5) { betroth(S, m, best, false); continue; }
    if (m.age >= 21 && rng(S) < 0.04) { const c = list.filter(f => f.sex === 'f' && eligible(S, m, f) && f.betro < 0); if (c.length) { c.sort((x, y) => (m.rel[y.id] || 0) - (m.rel[x.id] || 0)); betroth(S, m, c[Math.min(c.length - 1, ri(S, 0, 2))], true); } }
  }
  // вакансии и переселенцы
  S.vacant = S.vacant.filter(v => {
    if (day < v.day + 3) return true;
    if (v.role === 'priest') { const p = mkA(S, { sex: 'm', age: ri(S, 30, 50), role: 'priest' }); p.traits = ['pious', pick(S, ['kind', 'grumpy', 'dreamer'])]; join(S, p, S.hhs[S.rectHH]); S.priest = p.id; arriveFamily(S, { sett: 1, home: S.rectory, members: [p.id] }, pick(S, FROM)); log(S, 'Епископ прислал нового священника: отец ' + p.name + ' принял приход св. Освальда.', [p.id], 'road'); return false; }
    if (v.bld != null && S.blds[v.bld].hh !== -1) return false;
    const r = immigrate(S, v.role, 'town', 1, { bld: v.bld }); if (r) log(S, 'В Торнбридж из ' + r.from + ' пришёл новый ' + ROLE[v.role][0] + ' — ' + full(S.agents[r.hh.members[0]]) + ' с семьёй.', r.hh.members.slice(), 'road'); return false;
  });
  if (wd === 0 && day > 0) {
    const guards = S.agents.filter(a => a.alive && a.role === 'guard'); if (guards.length < 5) { const c = S.agents.filter(a => a.alive && a.sex === 'm' && a.role === 'farmer' && a.spouse < 0 && a.age >= 16 && a.age < 28 && !a.ctl); if (c.length) { const g = pick(S, c); g.role = 'guard'; g.shift = guards.length % 3; moveTo(S, g, S.hhs[S.barHH]); mem(S, g, 'Взят в королевскую стражу.'); log(S, cap(full(g)) + ' взят в королевскую стражу.', [g.id], 'work'); } }
    const empty = S.blds.filter(b => b.hh === -1 && (b.type === 'cottage' || b.type === 'hut')); if (empty.length && pop < 170 && rng(S) < 0.5) { const b = pick(S, empty); const kind = b.name.indexOf('Рыбац') >= 0 ? 'fish' : b.name.indexOf('дровосек') >= 0 ? 'wood' : b.name.indexOf('пастух') >= 0 ? 'herd' : 'farm'; const role = { fish: 'fisher', wood: 'woodcutter', herd: 'shepherd', farm: 'farmer' }[kind]; const r = immigrate(S, role, kind, b.sett, { bld: b.id }); if (r) log(S, 'Семья ' + r.hh.sur + ' пришла из ' + r.from + ' и заняла пустующий двор в ' + S.setts[b.sett].name + '.', r.hh.members.slice(), 'road'); }
  }
  relief(S, day, season);
  if (rng(S) < 0.3) happening(S, day, wd);
}
function completeEv(S, ev) {
  if (ev.kind === 'wedding') { const m = S.agents[ev.data[0]], f = S.agents[ev.data[1]]; if (m.alive && f.alive && m.betro === f.id) marry(S, m, f); }
  else if (ev.kind === 'funeral') { S.graves++; S.fx.push({ k: 'grave' }); }
}
function step(S) {
  S.t++; const m = S.t % DAY;
  if (m === 0) dailyTick(S);
  if (S.t % 10 === 0) social(S);
  if (m % 6 === 0 && S.sched.length) { const day = dayOf(S); for (const ev of S.sched) if (!ev.done && ev.day === day && m >= Math.round(ev.h1 * 60)) { ev.done = true; completeEv(S, ev); } }
  const ag = S.agents; for (let i = 0; i < ag.length; i++) { const a = ag[i]; if (a.alive) stepAgent(S, a); }
}
