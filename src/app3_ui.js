
// ---------- интерфейс ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
let speed = 1, lastSpeed = 1;
function setSpeed(v) { if (ONLINE) v = 1; speed = v; if (v) lastSpeed = v; document.querySelectorAll('#pace button[data-sp]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.sp === v))); }
$('#pace').addEventListener('click', e => { const b = e.target.closest('button[data-sp]'); if (b) setSpeed(+b.dataset.sp); });
let toastT = 0; function toast(msg, sec) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); toastT = sec || 4.5; }
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b))); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === b.dataset.pane)); if (b.dataset.pane === 'folk') drawFolk(); if (b.dataset.pane === 'land') drawLand(); }));
const MARK = { death: '†', birth: '✶', wed: '❦', crown: '♛', season: '☙', feast: '✦', road: '➳', build: '⌂', alms: '✚', work: '⚒', talk: '❧' };
let chronKey = '';
function drawChron() {
  const lg = S.log, last = lg[lg.length - 1], key = lg.length + ':' + (last ? last.t + last.text.length : 0); if (key === chronKey) return; chronKey = key;
  const box = $('#chron'), frag = document.createDocumentFragment(); let prevDay = -1;
  for (let i = lg.length - 1, n = 0; i >= 0 && n < 70; i--, n++) {
    const e = lg[i], p = document.createElement('p'), day = Math.floor(e.t / DAY); p.className = e.kind || '';
    if (day !== prevDay) { const d = document.createElement('span'); d.className = 'd'; d.textContent = Sim.dateStr(S, e.t); p.appendChild(d); prevDay = day; }
    const m = document.createElement('span'); m.className = 'm'; m.textContent = MARK[e.kind] || '·'; p.appendChild(m); p.appendChild(document.createTextNode(e.text));
    if (e.ids && e.ids.length) { p.dataset.id = e.ids[0]; p.title = 'Показать на карте'; } frag.appendChild(p);
  }
  box.replaceChildren(frag);
}
$('#chron').addEventListener('click', e => { const p = e.target.closest('p[data-id]'); if (p) select(+p.dataset.id, true); });
function drawFolk() {
  if (!$('#folk').classList.contains('on')) return; const q = $('#folkQ').value.trim().toLowerCase(), box = $('#folkList'), frag = document.createDocumentFragment();
  const by = S.setts.map(() => []); for (const a of S.agents) { if (!a.alive) continue; const st = S.hhs[a.hh].sett, lab = Sim.roleLabel(S, a); if (q && (Sim.full(a) + ' ' + lab + ' ' + S.setts[st].name).toLowerCase().indexOf(q) < 0) continue; by[st].push([a, lab]); }
  by.forEach((l, i) => { if (!l.length) return; const h = document.createElement('h4'); h.textContent = S.setts[i].name + ' · ' + l.length; frag.appendChild(h); l.sort((x, y) => y[0].age - x[0].age); for (const [a, lab] of l) { const b = document.createElement('button'); b.dataset.id = a.id; const s = document.createElement('span'); s.textContent = cap(Sim.full(a)); const sm = document.createElement('small'); sm.textContent = lab + ', ' + a.age; b.append(s, sm); frag.appendChild(b); } });
  if (!frag.childNodes.length) { const p = document.createElement('p'); p.textContent = 'Никого не нашлось.'; frag.appendChild(p); } box.replaceChildren(frag);
}
$('#folkQ').addEventListener('input', drawFolk);
$('#folkList').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) select(+b.dataset.id, true); });

function select(id, fly) { sel.agent = id; sel.bld = -1; cardKey = ''; if (ONLINE) netSend({ t: 'watch', id }); if (id < 0) { cam.follow = -1; $('#card').classList.remove('on'); closeInterior(); return; } const a = S.agents[id]; if (fly && a) { if (a.alive && !a.away) { cam.x = a.x; cam.z = a.y; cam.follow = id; if (cam.zoom < 1.6) cam.zoom = 1.9; } } drawCard(); }
function selectB(id) { if (ONLINE) netSend({ t: 'watch', id: -1 }); sel.bld = id; sel.agent = -1; cam.follow = -1; cardKey = ''; drawCard(); if (openInterior(id)) toast('Крыша снята. Трогайте всё: очаг, сундук, постели, кота. Пятна на полу оттираются кликом.', 6); }
const link = a => a ? '<a data-go="' + a.id + '"' + (a.alive ? '' : ' class="dead"') + '>' + esc(a.name) + (a.alive ? '' : ' †') + '</a>' : '';
const need = (name, v) => v === undefined ? '<div class="need"><span>' + name + '</span><i></i><span>…</span></div>' : '<div class="need ' + (v < 25 ? 'low' : v < 50 ? 'mid' : '') + '"><span>' + name + '</span><i><b style="width:' + Math.round(v) + '%"></b></i><span>' + Math.round(v) + '</span></div>';
let cardKey = '';
function drawCard() {
  const card = $('#card'); let h = '';
  if (sel.bld >= 0) {
    const b = S.blds[sel.bld], hh = S.hhs[b.hh]; h = '<button class="x" data-x aria-label="Закрыть">×</button><h2>' + esc(b.name) + '</h2><div class="sub">' + esc(S.setts[b.sett].name) + '</div>';
    if (b.id === S.tavern) h += '<div class="now"><b>Открыта до ночи</b><q>Эль, похлёбка и все слухи королевства.</q></div>';
    if (b.id === S.granaryB) h += '<h3>Запасы</h3><dl><dt>Зерно</dt><dd>' + Math.round(S.granary) + ' мер</dd><dt>Казна</dt><dd>' + Math.round(S.treasury) + ' монет</dd></dl>';
    if (b.id === S.churchB) h += '<h3>Десятина</h3><dl><dt>Зерно</dt><dd>' + Math.round(S.churchStore) + ' мер</dd><dt>Могил на погосте</dt><dd>' + (9 + S.graves) + '</dd></dl>';
    if (hh && hh.members.length) { h += '<h3>Здесь живут</h3><ul>' + hh.members.map(i => S.agents[i]).sort((x, y) => y.age - x.age).map(a => '<li>' + link(a) + ' — ' + esc(Sim.roleLabel(S, a)) + ', ' + a.age + '</li>').join('') + '</ul>'; if (!hh.inst) h += '<h3>Двор</h3><dl><dt>Припасы</dt><dd>' + Math.round(hh.food) + ' мер</dd><dt>Монеты</dt><dd>' + Math.round(hh.coins) + '</dd></dl>'; }
    else if (b.type === 'cottage' || b.type === 'hut' || b.type === 'townhouse') h += '<div class="now"><b>Дом пустует</b><q>Ждёт новых хозяев.</q></div>';
    const inside = S.agents.filter(a => a.alive && a.inside && a.bld === b.id && !(hh && a.hh === hh.id)); if (inside.length) h += '<h3>Сейчас внутри</h3><ul>' + inside.slice(0, 14).map(a => '<li>' + link(a) + ' — ' + esc(Sim.actLabel(S, a)) + '</li>').join('') + '</ul>';
  } else if (sel.agent >= 0) {
    const a = S.agents[sel.agent]; if (!a) return; const hh = S.hhs[a.hh], st = S.setts[hh.sett], A = i => S.agents[i], me = ONLINE ? a.id === S.player : a.ctl;
    h = '<button class="x" data-x aria-label="Закрыть">×</button><h2>' + esc(cap(Sim.full(a))) + '</h2><div class="sub">' + (a.pl ? '<b class="plr">' + (a.on ? 'игрок в сети' : 'герой игрока, живёт сам') + '</b> · ' : '') + esc(Sim.roleLabel(S, a)) + ', ' + a.age + ' ' + Sim.plural(a.age, 'год', 'года', 'лет') + ' · ' + esc(st.name) + '</div>';
    if (!a.alive) { h += '<div class="now"><b>' + Sim.G(a, 'Умер', 'Умерла') + ' ' + esc(a.cause || '') + '</b><q>' + Sim.dateStr(S, a.diedT) + '. Покоится на погосте у церкви св. Освальда.</q></div>'; }
    else {
      h += '<div class="chips">' + a.traits.map(t => '<span>' + Sim.TRAITS[t][a.sex === 'm' ? 0 : 1] + '</span>').join('') + '</div>';
      const where = a.inside && a.bld >= 0 ? ' · ' + S.blds[a.bld].name : '';
      h += '<div class="now"><b>Сейчас: ' + esc(Sim.actLabel(S, a) + where) + '</b><q>' + esc(a.thought || '…') + '</q></div>';
      if (a.g) h += '<div class="sub" style="margin-top:7px">От роду: ' + geneText(a) + '</div>';
      h += '<h3>Состояние</h3>' + need('Сытость', a.sat) + need('Бодрость', a.rest) + need('Общение', a.soc) + need('Вера', a.pie) + need('Здоровье', a.hp);
      h += '<h3>Дом и двор</h3><dl><dt>Дом</dt><dd><a data-b="' + a.home + '">' + esc(S.blds[a.home].name) + '</a></dd>' + (hh.kind === 'castle' ? '<dt>Стол</dt><dd>из королевского амбара</dd>' : '<dt>Припасы</dt><dd>' + Math.round(hh.food) + ' мер</dd>') + '<dt>Монеты</dt><dd>' + Math.round(hh.coins) + '</dd>' + (hh.cls !== undefined ? '<dt>Достаток</dt><dd>' + Sim.CLS[hh.cls] + (hh.noble ? ', жалованное дворянство' : '') + '</dd>' : '') + (hh.st ? '<dt>Запасы</dt><dd>' + ['wood', 'stone', 'iron', 'wool', 'tools', 'cloth'].map(k => [k, k === 'wood' ? hh.wood : hh.st[k]]).filter(x => x[1] >= 0.5).map(x => Sim.RESN[x[0]] + ' ' + Math.round(x[1])).join(' · ') + (hh.noTools ? ' · инструмента нет, урожай страдает' : '') + '</dd>' : '') + (S.hrel ? (() => { const fr = [], fo = []; for (const k in S.hrel) { const [x, y] = k.split(':').map(Number); if (x !== hh.id && y !== hh.id) continue; const o = S.hhs[x === hh.id ? y : x], v = S.hrel[k]; if (!o) continue; if (v >= 20) fr.push(esc(o.sur)); else if (v <= -15) fo.push(esc(o.sur) + (v <= -30 ? ' (вражда)' : '')); } return (fr.length ? '<dt>Родня</dt><dd>в ладу с дворами: ' + fr.slice(0, 5).join(', ') + '</dd>' : '') + (fo.length ? '<dt>Недруги</dt><dd>' + fo.slice(0, 5).join(', ') + '</dd>' : ''); })() : '') + (hh.debt && S.hhs[hh.debt.to] ? '<dt>Долг</dt><dd>' + hh.debt.amt + ' мер двору ' + esc(S.hhs[hh.debt.to].sur) + '</dd>' : '') + (hh.field >= 0 && S.fields[hh.field] && S.fields[hh.field].owner !== undefined && S.hhs[S.fields[hh.field].owner] ? '<dt>Земля</dt><dd>чужая: пашут за долю для двора ' + esc(S.hhs[S.fields[hh.field].owner].sur) + '</dd>' : '') + (hh.field >= 0 ? '<dt>Надел</dt><dd>три полосы: озимь, ярь, пар</dd>' : '') + '</dl>';
    }
    const fam = []; if (a.spouse >= 0) fam.push(['Супруг' + Sim.G(a, 'а', ''), [A(a.spouse)]]); if (a.betro >= 0) fam.push([Sim.G(a, 'Невеста', 'Жених'), [A(a.betro)]]); if (a.father >= 0) fam.push(['Отец', [A(a.father)]]); if (a.mother >= 0) fam.push(['Мать', [A(a.mother)]]); if (a.kids.length) fam.push(['Дети', a.kids.map(A)]);
    if (fam.length) h += '<h3>Семья</h3><dl>' + fam.map(f => '<dt>' + f[0] + '</dt><dd>' + f[1].map(link).join(', ') + '</dd>').join('') + '</dl>';
    if (a.alive) { const fr = Object.keys(a.rel).map(k => [A(+k), a.rel[k]]).filter(x => x[0] && x[0].alive && x[1] > 4 && x[0].hh !== a.hh).sort((x, y) => y[1] - x[1]).slice(0, 4); if (fr.length) h += '<h3>Близкие люди</h3><dl>' + fr.map(x => '<dt>' + link(x[0]) + '</dt><dd>' + esc(Sim.roleLabel(S, x[0])) + ' · приязнь ' + Math.round(x[1]) + '</dd>').join('') + '</dl>'; }
    if (a.mem.length) h += '<h3>Память</h3><ul>' + a.mem.slice().reverse().map(m => '<li><small>' + Sim.dateStr(S, m.t) + '</small>' + esc(m.text) + '</li>').join('') + '</ul>';
    if (a.alive) h += '<div class="btns"><button class="act ghost" data-follow>' + (cam.follow === a.id ? 'Не следить' : 'Следить') + '</button>' + (ONLINE ? '' : me ? '<button class="act red" data-release>Отпустить</button>' : a.age >= 5 ? '<button class="act" data-play>Играть за ' + Sim.G(a, 'него', 'неё') + '</button>' : '') + '</div>';
  } else { card.classList.remove('on'); return; }
  if (h !== cardKey) { const top = card.scrollTop; card.innerHTML = h; card.scrollTop = top; cardKey = h; } card.classList.add('on');
}
$('#card').addEventListener('click', e => {
  const t = e.target; if (t.closest('[data-x]')) return select(-1);
  const go = t.closest('[data-go]'); if (go) return select(+go.dataset.go, true);
  const gb = t.closest('[data-b]'); if (gb) { const b = S.blds[+gb.dataset.b]; cam.x = b.x + b.w / 2; cam.z = b.y + b.h / 2; return selectB(b.id); }
  const a = S.agents[sel.agent]; if (!a) return;
  if (t.closest('[data-follow]')) { cam.follow = cam.follow === a.id ? -1 : a.id; cardKey = ''; drawCard(); }
  if (t.closest('[data-play]')) { const prev = S.agents[S.player]; if (prev) Sim.control(S, prev, false); Sim.control(S, a, true); S.player = a.id; cam.follow = a.id; drawPlay(); cardKey = ''; drawCard(); toast('Вы — ' + Sim.full(a) + '. Клик по земле — идти туда. Внизу — что можно делать.', 6); }
  if (t.closest('[data-release]')) { Sim.control(S, a, false); S.player = -1; drawPlay(); cardKey = ''; drawCard(); toast(cap(Sim.full(a)) + ' снова живёт своим умом.'); }
});
const PLAY = [['work', 'Работать'], ['eat', 'Поесть'], ['sleep', 'Спать'], ['home', 'Домой'], ['market', 'На торг'], ['tavern', 'В таверну'], ['pray', 'В церковь'], ['talk', 'Заговорить'], ['hit', 'Ударить'], ['found', 'Основать поселение'], ['fp', 'От первого лица']];
const PLAY2 = [['alms', 'Подать милостыню', 'Две монеты тому, кто рядом'], ['gift', 'Раздать зерно', '12 мер самому бедному двору селения'], ['steal', 'Украсть', 'У двери чужого дома; лучше ночью и без свидетелей'], ['bribe', 'Подкупить стражу', 'Если вас ищут: 6 монет за драку или кражу, 30 за убийство'], ['rally', 'Поднять народ', 'Говорить с бедняками о хлебе или встать в толпу у ворот замка'], ['mkt', 'Рынок', 'Купить и продать на рынке ближайшего селения'], ['lend', 'Дать зерно в долг', '20 мер бедному двору; не вернут 26 через месяц — их надел ваш'], ['hire', 'Нанять батрака', 'Полмонеты в день ему, зерно вам; до трёх батраков'], ['fire', 'Рассчитать батрака', 'Отпустить одного из своих батраков']];
let mktOn = false;
function drawMarket() {
  let box = $('#mkt'); if (!box) { box = document.createElement('div'); box.id = 'mkt'; $('#play').appendChild(box); box.addEventListener('click', e => { const b = e.target.closest('button[data-mk]'); if (!b) return; e.stopPropagation(); const [c, i] = b.dataset.mk.split(':'), m = doCmd(c, +i); if (m) toast(m); setTimeout(drawMarket, ONLINE ? 400 : 0); }); }
  const me = S.agents[S.player]; box.style.display = mktOn && me ? 'block' : 'none'; if (!mktOn || !me) return; let st = null, bd = 24; for (const q of S.setts) { const d = Math.hypot(q.cx - me.x, q.cy - me.y); if (d < bd && q.mk) { bd = d; st = q; } }
  const hh = S.hhs[me.hh]; let h = st ? '<b>Рынок: ' + esc(st.name) + '</b> · в кошеле ' + Math.round(hh.coins * 10) / 10 + ' мон.' : '<b>Рынок далеко.</b> Подойдите к любому селению.';
  if (st) { const row = (i, name, p, q, mine) => '<div><span>' + name + '</span><span>' + p + ' мон.</span><span>на прилавке ' + q + '</span><span>у вас ' + mine + '</span><button class="act ghost" data-mk="buy:' + i + '">Купить</button><button class="act ghost" data-mk="sell:' + i + '">Продать</button></div>'; Sim.RES.forEach((k, i) => { h += row(i, Sim.RESN[k], st.mk.p[k], Math.round(st.mk.q[k]), Math.floor(k === 'wood' ? (hh.wood || 0) : hh.st ? hh.st[k] : 0)); }); h += row(6, 'зерно', '¼', '—', Math.round(hh.food)); }
  if (box._h !== h) { box.innerHTML = h; box._h = h; }
}
function drawPlay() { const el = $('#play'), a = S.agents[S.player]; if (!a || !a.alive) { el.classList.remove('on'); $('#hint').style.display = ''; return; } $('#hint').style.display = 'none'; el.classList.add('on'); if (!el.firstChild) { const b = document.createElement('b'); el.appendChild(b); for (const [k, l] of PLAY) { const bt = document.createElement('button'); bt.className = 'act ghost'; bt.dataset.cmd = k; bt.textContent = l; el.appendChild(bt); } const mb = document.createElement('button'); mb.className = 'act ghost'; mb.dataset.cmd = 'more'; mb.textContent = 'Дела ▾'; el.appendChild(mb); for (const [k, l, tip] of PLAY2) { const bt = document.createElement('button'); bt.className = 'act ghost x2'; bt.dataset.cmd = k; bt.textContent = l; bt.title = tip; el.appendChild(bt); } const r = document.createElement('button'); r.className = 'act red'; r.dataset.cmd = 'release'; r.textContent = ONLINE ? 'Жить самому' : 'Отпустить'; r.title = ONLINE ? 'Герой живёт своим умом, пока вы не дадите новую команду' : ''; el.appendChild(r); if (ONLINE) el.appendChild(chatBox()); } const hh = S.hhs[a.hh]; el.firstChild.textContent = 'Вы — ' + Sim.full(a) + (ONLINE && netAuto ? ' (живёт сам)' : '') + ' · ' + Sim.actLabel(S, a) + (ONLINE && a.sat !== undefined ? ' · сытость ' + Math.round(a.sat) + ' · бодрость ' + Math.round(a.rest) + (a.eyes !== undefined ? (a.eyes ? ' · на виду у ' + a.eyes : ' · вас никто не видит') : '') + (a.wanted ? (a.wanted >= 2 ? ' · РАЗЫСКИВАЕТЕСЬ ЗА УБИЙСТВО' : ' · вас ищет стража') : '') : '') + ' · монет ' + Math.round(hh.coins) + ' · припасов ' + Math.round(hh.food); }
$('#play').addEventListener('click', e => { const b = e.target.closest('button[data-cmd]'), a = S.agents[S.player]; if (!b || !a) return; if (b.dataset.cmd === 'release') { if (ONLINE) { netSend({ t: 'auto' }); return; } Sim.control(S, a, false); S.player = -1; drawPlay(); cardKey = ''; drawCard(); return; } if (b.dataset.cmd === 'more') { $('#play').classList.toggle('more'); return; }
  if (b.dataset.cmd === 'mkt') { mktOn = !mktOn; drawMarket(); return; }
  if (b.dataset.cmd === 'fp') { setFP(!fp); b.textContent = fp ? 'Вид сверху' : 'От первого лица'; if (fp) toast('Мышь — смотреть, WASD — идти, Shift — бежать, клик или F — ударить того, на кого смотришь, E — заговорить, V — вид сверху.', 9); return; }
  if (b.dataset.cmd === 'found') { const nm = (TEST ? 'Бадриково' : window.prompt('Как назвать поселение? Встаньте в диких землях, подальше от чужих селений, на ровной земле.', 'Новый Хутор')); if (!nm) return; if (ONLINE) netSend({ t: 'found', name: nm }); else { const r = Sim.found(S, a, cap(nm.replace(/[^\p{L}\- ]/gu, '').slice(0, 14)) || 'Новый Хутор'); toast(r || 'Поселение основано.'); buildPlaces(); } return; }
  const m = doCmd(b.dataset.cmd); if (m) toast(m); drawPlay(); });
function doCmd(cmd, x, y) { if (ONLINE) { netSend({ t: 'cmd', c: cmd, x, y }); return ''; } return Sim.command(S, S.agents[S.player], cmd, x, y); }
$('#makeForm').addEventListener('submit', e => {
  e.preventDefault(); const sex = $('#mkSex').value; let name = $('#mkName').value.trim().replace(/[^\p{L}\- ]/gu, '').slice(0, 14); if (!name) name = sex === 'm' ? 'Уилфред' : 'Эдит';
  if (ONLINE) { netSend({ t: 'join', name: cap(name), sex, role: $('#mkRole').value, sett: +$('#mkSett').value }); return; }
  const prev = S.agents[S.player]; if (prev) Sim.control(S, prev, false);
  const a = Sim.spawnPlayer(S, { name: cap(name), sex, role: $('#mkRole').value, sett: +$('#mkSett').value }); if (!a) return toast('Свободной земли под дом не нашлось.');
  S.player = a.id; paintPeople(); sel.agent = a.id; sel.bld = -1; cam.x = a.x; cam.z = a.y; cam.follow = a.id; cam.zoom = Math.max(cam.zoom, 1.7); cardKey = ''; drawCard(); drawPlay(); toast('Вы — ' + Sim.full(a) + '. Впереди новый дом. Клик по земле — идти, кнопки внизу — жить.', 7);
});
$('#btnNew').addEventListener('click', () => $('#ask').classList.add('on')); $('#askNo').addEventListener('click', () => $('#ask').classList.remove('on'));
$('#askYes').addEventListener('click', () => { $('#ask').classList.remove('on'); try { localStorage.removeItem(KEY); } catch (e) { } startWorld(Sim.create((Math.random() * 1e9) | 0)); toast('Новый мир. Год ' + Sim.Y0 + ', король Эдмунд II на троне.'); });
const CLSC = ['#b33a2a', '#c9803a', '#a9a27a', '#7aa34f', '#c9a44a', '#8fb0e6'];
function drawLand() {
  if (!$('#land').classList.contains('on')) return; const u = S.unrest || 0, mood = u < 4 ? 'В королевстве спокойно.' : u < 9 ? 'Народ ворчит, но терпит.' : u < 16 ? 'Нужда и злость растут. До бунта недалеко.' : 'Край на грани бунта.';
  let h = '<p class="big">' + mood + '</p><p>Недовольство ' + u + ' · краж с начала летописи: ' + (S.crimes || 0) + '</p><div class="leg">' + Sim.CLS.map((n, i) => '<span><i style="background:' + CLSC[i] + '"></i>' + n + '</span>').join('') + '</div>';
  for (const st of S.setts) { const so = st.soc; if (!so || !so.pop) continue; h += '<h4><span>' + esc(st.name) + '</span><small>' + so.pop + ' ' + Sim.plural(so.pop, 'житель', 'жителя', 'жителей') + '</small></h4><div class="mix">' + so.cls.map((n, i) => n ? '<i style="width:' + (n / so.pop * 100).toFixed(1) + '%;background:' + CLSC[i] + '" title="' + Sim.CLS[i] + ': ' + n + '"></i>' : '').join('') + '</div><p>' + (so.hungry ? 'впроголодь живут ' + so.hungry + ' · ' : '') + 'краж за месяц: ' + Math.round(so.crime) + ' · недовольство ' + so.unrest + '</p>' + (st.mk ? '<p>цены: ' + Object.keys(st.mk.p).map(k => { const r = st.mk.p[k] / Sim.BASEP[k]; return Sim.RESN[k] + ' ' + st.mk.p[k] + (r > 1.6 ? ' ▲' : r < 0.6 ? ' ▼' : ''); }).join(' · ') + '</p>' : ''); }
  if (!S.setts.some(st => st.soc && st.soc.pop)) h += '<p>Писец ещё считает дворы. Загляните завтра.</p>'; const el = $('#landBody'); if (el._h !== h) { el.innerHTML = h; el._h = h; }
}
let ovlOn = false, ovlMesh = null;
$('#ovlBtn').addEventListener('click', () => { ovlOn = !ovlOn; $('#ovlBtn').textContent = ovlOn ? 'Убрать метки достатка' : 'Показать достаток на карте'; drawOverlay(); });
function drawOverlay() {
  if (!ovlMesh) { ovlMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ fog: false, depthTest: false, transparent: true, opacity: 0.92 }), 400); ovlMesh.frustumCulled = false; ovlMesh.renderOrder = 6; scene.add(ovlMesh); }
  ovlMesh.visible = ovlOn; if (!ovlOn) return; let n = 0; const d = new THREE.Object3D(), c = new THREE.Color();
  for (const h of S.hhs) { if (!h.members.length || h.cls === undefined || n >= 400) continue; const b = S.blds[h.home]; if (!b) continue; d.position.set(b.x + b.w / 2, groundY(b.x + b.w / 2, b.y + b.h / 2) + 3.4, b.y + b.h / 2); d.updateMatrix(); ovlMesh.setMatrixAt(n, d.matrix); ovlMesh.setColorAt(n, c.set(CLSC[h.cls])); n++; }
  ovlMesh.count = n; ovlMesh.instanceMatrix.needsUpdate = true; if (ovlMesh.instanceColor) ovlMesh.instanceColor.needsUpdate = true;
}
function geneText(a) { const g = a.g, f = a.sex === 'f', o = []; if (g.str >= 8) o.push(f ? 'сильна' : 'силён'); else if (g.str <= 3) o.push(f ? 'слаба' : 'слаб'); if (g.wit >= 8) o.push(f ? 'смекалиста' : 'смекалист'); else if (g.wit <= 3) o.push(f ? 'простовата' : 'простоват'); if (g.cha >= 8) o.push(f ? 'обаятельна' : 'обаятелен'); else if (g.cha <= 3) o.push(f ? 'нелюдима' : 'нелюдим'); if (g.hlt >= 8) o.push('крепкого здоровья'); else if (g.hlt <= 3) o.push(f ? 'хворая' : 'хворый'); if (g.tall >= 4) o.push(f ? 'высокая' : 'высокий'); else if (g.tall <= 0) o.push(f ? 'мала ростом' : 'мал ростом'); return o.length ? o.join(', ') : 'ничем не выделяется'; }
function drawTop() {
  const m = S.t % DAY, hh = String((m / 60) | 0).padStart(2, '0'), mm = String(m % 60).padStart(2, '0'); $('#clock').textContent = hh + ':' + mm;
  const day = Sim.dayOf(S); $('#date').textContent = Sim.dateStr(S) + ' · ' + Sim.WDAYS[day % 7];
}
function drawRealm() { let pop = 0; for (const a of S.agents) if (a.alive) pop++; const k = S.agents[S.king]; $('#realm').textContent = 'Жителей ' + pop + ' · казна ' + Math.round(S.treasury) + ' мон. · амбар ' + Math.round(S.granary) + ' мер · на троне ' + (k ? Sim.title(k) + k.name : '—'); }

// ---------- сохранение ----------
function saveWorld() { if (TEST || ONLINE) return; try { localStorage.setItem(KEY, '{"at":' + Date.now() + ',"s":' + Sim.save(S) + '}'); } catch (e) { } }
function loadWorld() { try { const raw = localStorage.getItem(KEY); if (!raw) return null; const o = JSON.parse(raw), s = Sim.load(o.s); return s ? { S: s, at: o.at } : null; } catch (e) { return null; } }
addEventListener('visibilitychange', () => { if (document.hidden && S) saveWorld(); });

// ---------- цикл ----------
function startWorld(s) {
  S = s; PX.length = PY.length = RX.length = RZ.length = RY.length = 0; says.forEach(x => x.el.remove()); says.length = 0; sel.agent = sel.bld = -1; chronKey = cardKey = ''; lastTint = lastDay = -1;
  buildTerrain(); buildTrees(); buildStatics(); buildPlaces(); paintPeople(); snowRoofs(); buildMini(); storePrev(); drawChron(); drawRealm(); drawTop(); drawPlay(); $('#card').classList.remove('on'); resize();
}
let acc = 0, lastT = 0, lastTint = -1, lastDay = -1, uiT = 0, slowT = 0, saveT = 0, clock = 0;
function handleFx() {
  for (const f of S.fx) {
    if (f.k === 'say') { if (f.chat) { addChat(f.id, f.text); addSay(f.id, f.text, true); } else if (speed <= 4 && cam.zoom > 0.75) addSay(f.id, f.text); }
    else if (f.k === 'build') { const b = S.blds[f.id], old = bMeshes.get(f.id); if (old) { if (sel.bld === f.id) closeInterior(); bGroup.remove(old); } makeBuilding(b); buildTerrain(); buildTrees(); buildMini(); }
    else if (f.k === 'terrain') { buildTerrain(); buildTrees(); buildMini(); }
    else if (f.k === 'grave') updateGraves();
    else if (f.k === 'hit') goreHit(f); else if (f.k === 'kill') goreKill(f);
    else if (f.k === 'ctlDead') { if (ONLINE) continue; S.player = -1; toast('Ваш герой умер. Мир живёт дальше — выберите другого жителя или создайте нового.', 9); drawPlay(); }
  }
  S.fx.length = 0;
}
function tick(dt) {
  clock += dt;
  if (ONLINE) { acc = Math.min(1, acc + dt * netPace); netTick(dt); }
  else if (speed > 0) { acc += dt * 4 * speed; let n = 0; while (acc >= 1 && n < 320) { storePrev(); Sim.step(S); acc -= 1; n++; } if (n >= 320) acc = 0; }
  if (S.fx.length) handleFx();
  const hr = (S.t % DAY + (speed ? acc : 0)) / 60; keyCam(dt);
  const f = S.agents[cam.follow]; if (f && f.alive && !f.away) { const k = Math.min(1, dt * 4); cam.x += (f.x - cam.x) * k; cam.z += (f.y - cam.z) * k; }
  placeCamera(); setLight(hr); gothFrame(dt, clock);
  const tint = Math.floor(S.t / 180); if (tint !== lastTint) { lastTint = tint; colorTerrain(); colorTrees(); snowRoofs(); paintPeople(); buildMini(); }
  const day = Sim.dayOf(S); if (day !== lastDay) { if (lastDay >= 0) saveWorld(); lastDay = day; }
  drawPeople(speed ? acc : 1, clock, dt);
  if (wheel) wheel.rotation.z -= dt * 0.9 * Math.min(4, speed || 0); for (const fl of flags) fl.rotation.y = Math.sin(clock * 2.2) * 0.35;
  if (bonfire.visible) { const s = 1 + Math.sin(clock * 13) * 0.12; bonfire.children[0].scale.set(s, 1 + Math.sin(clock * 17) * 0.18, s); }
  for (let i = 0; i < sheepSt.length; i++) { const s = sheepSt[i]; s.w -= dt * (speed ? 1 : 0); if (s.w <= 0) { s.w = 3 + hash(i, (clock * 10) | 0, 9) * 9; s.tx = S.pasture.x + 0.6 + hash(i, (clock * 7) | 0, 11) * (S.pasture.w - 1.2); s.tz = S.pasture.y + 0.6 + hash(i, (clock * 5) | 0, 12) * (S.pasture.h - 1.2); } const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz); if (d > 0.05 && speed) { s.x += dx / d * dt * 0.35; s.z += dz / d * dt * 0.35; s.r = Math.atan2(-dz, dx); } dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.r, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); sheep.setMatrixAt(i, dummy.matrix); } sheep.instanceMatrix.needsUpdate = true;
  const sa = S.agents[sel.agent]; ring.visible = !!(sa && sa.alive && !sa.inside && !sa.away && RX[sa.id] !== undefined); if (ring.visible) { ring.position.set(RX[sa.id], RY[sa.id] + 0.04, RZ[sa.id]); const p = 1 + Math.sin(clock * 5) * 0.07; ring.scale.set(p, p, p); }
  const me = S.agents[S.player]; ring2.visible = !!(me && me.alive && !me.inside && RX[me.id] !== undefined); if (ring2.visible) ring2.position.set(RX[me.id], RY[me.id] + 0.05, RZ[me.id]);
  renderer.render(scene, camera); drawLabels(dt);
  uiT -= dt; if (uiT <= 0) { uiT = 0.25; drawTop(); updateWindows(hr); drawMini(); if (sel.agent >= 0 || sel.bld >= 0) drawCard(); drawChron(); if (S.player >= 0) drawPlay(); }
  slowT -= dt; if (slowT <= 0) { slowT = 2; drawRealm(); drawFolk(); drawLand(); drawOverlay(); if (mktOn) drawMarket(); }
  saveT += dt; if (saveT > 90) { saveT = 0; saveWorld(); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#toast').classList.remove('on'); }
}
function loop(now) { const dt = Math.min(0.1, (now - lastT) / 1000 || 0.016); lastT = now; tick(dt); requestAnimationFrame(loop); }
dummy.rotation.order = 'YXZ';

function begin(s, note) {
  startWorld(s); $('#veil').style.display = 'none'; if (note) toast(note, 9);
  setTimeout(() => { $('#hint').style.opacity = 0; }, 16000);
  try { window.claude?.hot?.snapshot(() => ({ at: Date.now(), s: JSON.parse(Sim.save(S)) })); } catch (e) { }
  if (TEST) { window.__game = { get S() { return S; }, cam, tick, select, selectB, setSpeed, Sim, click, steps(n) { for (let i = 0; i < n; i++) { storePrev(); Sim.step(S); } handleFx(); } }; tick(0.016); return; }
  requestAnimationFrame(t => { lastT = t; requestAnimationFrame(loop); });
}
function boot(hot) {
  let saved = null; if (hot && hot.s) { const s = Sim.load(hot.s); if (s) saved = { S: s, at: hot.at }; } if (!saved && !TEST) saved = loadWorld();
  if (!saved) return begin(Sim.create(1247), null);
  const s = saved.S, away = Math.max(0, (Date.now() - (saved.at || Date.now())) / 1000), mins = Math.min(28 * DAY, Math.floor(away * 4));
  if (mins < 120) return begin(s, null);
  const st0 = Object.assign({}, s.stats), total = mins; let left = mins;
  const chunk = () => { const n = Math.min(left, 480); for (let i = 0; i < n; i++) { Sim.step(s); s.fx.length = 0; } left -= n; $('#veilText').textContent = 'Пока вас не было, в Элдмире шла жизнь. Писец дописывает летопись: ' + Math.round((1 - left / total) * 100) + '%'; if (left > 0) setTimeout(chunk, 0); else { const d = Math.round(total / DAY * 10) / 10; begin(s, 'Пока вас не было, прошло ' + (d >= 1 ? Math.round(d) + ' ' + Sim.plural(Math.round(d), 'день', 'дня', 'дней') : Math.round(total / 60) + ' ч') + ': родилось ' + (s.stats.births - st0.births) + ', умерло ' + (s.stats.deaths - st0.deaths) + ', свадеб ' + (s.stats.weddings - st0.weddings) + '. Подробности — в летописи.'); } };
  chunk();
}
if (ONLINE) netStart(); else window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
