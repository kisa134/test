
// ---------- сеть: общий мир на сервере ----------
let ws = null, netPace = 4, netAuto = false, netBooted = false, netOnline = 0, netRetry = 0, netUp = false, netUiT = 0;
function netSend(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function netToken() {
  let t = null; try { t = localStorage.getItem('eldmir.token'); } catch (e) { }
  if (!t || !/^[a-f0-9]{32}$/.test(t)) { const b = new Uint8Array(16); crypto.getRandomValues(b); t = Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('eldmir.token', t); } catch (e) { } }
  return t;
}
const blank = () => ({ rel: {}, mem: [], thought: '', kids: [], traits: [], x: 0, y: 0, dir: 0, act: 'idle', inside: true, bld: -1, wlab: '', task: '' });
function applyCold(s, m) {
  let rp = false;
  if (m.a) { for (const r of m.a) { const cur = s.agents[r.id]; if (cur) Object.assign(cur, r); else s.agents[r.id] = Object.assign(blank(), r); } rp = true; }
  if (m.hh) for (const r of m.hh) s.hhs[r.id] = r;
  if (m.b) for (const r of m.b) s.blds[r.id] = r;
  if (m.f) for (const r of m.f) s.fields[r.id] = r;
  if (m.st) { for (const r of m.st) s.setts[r.id] = Object.assign(s.setts[r.id] || {}, r); if (s === S && placeEls.length !== s.setts.length) buildPlaces(); }
  if (m.g) Object.assign(s, m.g);
  if (m.ter) { s.tt = Uint8Array.from(m.ter.tt); s.th = Int8Array.from(m.ter.th); }
  if (m.h) for (const r of m.h) { const a = s.agents[r[0]]; if (!a) continue; if (!(fpDirectT > 0 && r[0] === s.player)) { a.x = r[1] / 100; a.y = r[2] / 100; a.dir = r[3] / 100; } a.act = r[4]; a.inside = !!(r[5] & 1); a.bld = r[6]; a.wlab = r[7] || ''; a.task = r[8] || ''; }
  return rp;
}
function heroUI() {
  const a = S && S.agents[S.player], has = !!(a && a.alive);
  $('#makeForm').style.display = has ? 'none' : ''; $('#mkIntro').style.display = has ? 'none' : ''; $('#mine').style.display = has ? 'block' : 'none';
  if (has) $('#mineText').textContent = 'Вы — ' + Sim.full(a) + ', ' + Sim.roleLabel(S, a) + ' из селения ' + S.setts[S.hhs[a.hh].sett].name + '. Когда вы выходите из игры, герой живёт сам: работает, ест, может жениться и состариться. Мир не ждёт.';
  drawPlay();
}
function focusMe(zoom) { const a = S.agents[S.player]; if (!a) return; cam.x = a.x; cam.z = a.y; cam.follow = a.id; if (zoom) cam.zoom = Math.max(cam.zoom, 1.8); sel.agent = a.id; sel.bld = -1; cardKey = ''; netSend({ t: 'watch', id: a.id }); drawCard(); }
$('#mineGo').addEventListener('click', () => focusMe(true));
function netInit(m) {
  const s = m.w; s.tt = Uint8Array.from(s.tt); s.th = Int8Array.from(s.th); s.agents = []; s.hhs = []; s.blds = []; s.fields = []; s.fx = []; s.log = m.log || []; s.sched = s.sched || []; applyCold(s, m);
  s.player = m.you; netPace = m.pace || 4; netAuto = !!m.auto; netOnline = m.n || 0; acc = 0;
  if (!netBooted) { netBooted = true; begin(s, m.note || null); } else { startWorld(s); if (m.note) toast(m.note, 9); }
  heroUI(); if (s.player >= 0) focusMe(true);
}
function netStep(m) {
  storePrev(); S.t = m.T; const rp = applyCold(S, m); acc = 0;
  if (m.log) { for (const e of m.log) S.log.push(e); if (S.log.length > 400) S.log.splice(0, 100); }
  if (m.fx) for (const f of m.fx) S.fx.push(f);
  if (m.n !== undefined) netOnline = m.n;
  if (rp) { paintPeople(); cardKey = ''; if (S.player >= 0 && !S.agents[S.player].alive) { S.player = -1; heroUI(); } }
}
function netMsg(ev) {
  let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
  if (m.t === 's') { if (S) netStep(m); }
  else if (m.t === 'init') netInit(m);
  else if (!S) return;
  else if (m.t === 'card') { const a = S.agents[m.a.id]; if (a) Object.assign(a, m.a); }
  else if (m.t === 'you') { S.player = m.id; netAuto = false; heroUI(); focusMe(true); toast('Вы — ' + Sim.full(S.agents[m.id]) + '. Клик по земле — идти, кнопки внизу — жить. Ctrl+клик по жителю или дому — узнать о нём и заглянуть внутрь.', 9); document.querySelector('#tabs button[data-pane="chron"]').click(); }
  else if (m.t === 'msg') toast(m.text, m.sec || 5);
  else if (m.t === 'fix') { const a = S.agents[S.player]; if (a) { a.x = m.x; a.y = m.y; } }
  else if (m.t === 'auto') { netAuto = !!m.on; drawPlay(); }
  else if (m.t === 'dead') { S.player = -1; heroUI(); toast(m.text, 10); }
}
function netStatus() { const el = $('#net'); el.classList.toggle('off', !netUp); $('#netN').textContent = netUp ? 'В мире сейчас: ' + netOnline : 'Нет связи'; $('#netS').textContent = netUp ? (S && S.player >= 0 ? (netAuto ? 'герой живёт сам' : 'вы в игре') : 'вы наблюдаете') : 'переподключаюсь…'; }
function netTick(dt) { netUiT -= dt; if (netUiT <= 0) { netUiT = 1; netStatus(); } const box = $('#chatLog'), now = performance.now(); for (const p of [...box.children]) { const age = now - p._t; if (age > 22000) p.remove(); else if (age > 18000) p.style.opacity = 0; } }
function addChat(id, text) { const a = S.agents[id]; if (!a) return; const box = $('#chatLog'), p = document.createElement('p'), b = document.createElement('b'); b.textContent = a.name; p.append(b, document.createTextNode(text)); p._t = performance.now(); box.appendChild(p); while (box.children.length > 6) box.firstChild.remove(); }
function chatBox() {
  const f = document.createElement('form'); f.id = 'chatForm'; const i = document.createElement('input'); i.maxLength = 80; i.placeholder = 'Сказать вслух — услышат все'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Сообщение'); const b = document.createElement('button'); b.className = 'act'; b.type = 'submit'; b.textContent = 'Сказать'; f.append(i, b);
  f.addEventListener('submit', e => { e.preventDefault(); const v = i.value.trim(); if (v) { netSend({ t: 'chat', text: v }); i.value = ''; } }); return f;
}
function netConnect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onopen = () => { netUp = true; netRetry = 0; netSend({ t: 'hello', tok: netToken() }); netStatus(); };
  ws.onmessage = netMsg;
  ws.onclose = () => { netUp = false; netStatus(); if (!netBooted) $('#veilText').textContent = 'Нет связи с миром. Пробую ещё раз…'; setTimeout(netConnect, Math.min(8000, 700 * Math.pow(1.7, netRetry++))); };
  ws.onerror = () => { };
}
function netStart() {
  document.body.classList.add('online'); $('#pace').style.display = 'none'; $('#top').appendChild($('#net')); $('#net').style.display = ''; $('#veilText').textContent = 'Дорога в Элдмир…';
  $('#mkIntro').textContent = 'Создайте своего жителя. Он придёт в Элдмир по тракту, получит дом и станет вашим. Этот мир общий: рядом живут другие игроки и две сотни жителей со своей волей.';
  $('#hint').textContent = 'Тяните мышью — летать над миром · правая кнопка или Q/E — вращать · колесо — масштаб · вкладка «Свой герой» — войти в мир';
  setSpeed(1); netConnect();
}
