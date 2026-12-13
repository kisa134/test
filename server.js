'use strict';
// Элдмир: авторитетный сервер общего мира.
// Один процесс = одно королевство. Симуляция та же, что в браузерной версии (sim.js), шаг — игровая минута.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
require('./sim.js');
const Sim = globalThis.Sim, { W, H, DAY } = Sim;

const PORT = +process.env.PORT || 10000;
const PACE = Math.min(60, Math.max(0.5, +process.env.PACE || 4));      // игровых минут в реальную секунду
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const SEED = +process.env.SEED || 1247;
const MAX_CONN = +process.env.MAX_CONN || 300, MAX_PER_IP = +process.env.MAX_PER_IP || 20, MAX_HEROES = +process.env.MAX_HEROES || 80, JOIN_LIMIT = +process.env.JOIN_LIMIT || 6;
const AFK_MS = 180000, SAVE_MS = 120000;
const FILE = path.join(DATA_DIR, 'world.json');

// ---------- мир ----------
let S = null; const owners = new Map();       // хэш токена -> id героя
const heroOwner = new Map();                   // id героя -> хэш токена
function loadWorld() {
  try {
    const o = JSON.parse(fs.readFileSync(FILE, 'utf8')), s = Sim.load(o.s); if (!s) throw new Error('версия сохранения не подходит');
    for (const [h, id] of Object.entries(o.owners || {})) if (s.agents[id] && s.agents[id].alive) { owners.set(h, id); heroOwner.set(id, h); }
    for (const a of s.agents) { a.ctl = false; a.on = 0; }
    const mins = Math.min(28 * DAY, Math.floor(Math.max(0, Date.now() - (o.at || Date.now())) / 1000 * PACE));
    for (let i = 0; i < mins; i++) { Sim.step(s); s.fx.length = 0; }
    console.log('мир загружен, день', Sim.dayOf(s), 'догнали минут:', mins); return s;
  } catch (e) { if (e.code !== 'ENOENT') console.log('сохранение не прочитано:', e.message); return null; }
}
let saving = false;
function snapshot() { const o = {}; for (const [h, id] of owners) o[h] = id; return '{"at":' + Date.now() + ',"owners":' + JSON.stringify(o) + ',"s":' + Sim.save(S) + '}'; }
function saveWorld(sync) {
  try {
    if (sync) { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(FILE + '.tmp', snapshot()); fs.renameSync(FILE + '.tmp', FILE); return; }
    if (saving) return; saving = true;
    fs.mkdir(DATA_DIR, { recursive: true }, () => fs.writeFile(FILE + '.tmp', snapshot(), err => { if (err) { saving = false; return console.log('сохранение не удалось:', err.message); } fs.rename(FILE + '.tmp', FILE, () => { saving = false; }); }));
  } catch (e) { saving = false; console.log('сохранение не удалось:', e.message); }
}
S = loadWorld() || Sim.create(SEED);

// ---------- реплика: что видят клиенты ----------
const COLD = ['id', 'name', 'sur', 'sex', 'age', 'role', 'hh', 'home', 'spouse', 'father', 'mother', 'kids', 'alive', 'away', 'widow', 'traits', 'betro', 'shift', 'cause', 'diedT', 'pl', 'on', 'born', 'g', 'emp'];
const GKEYS = ['granary', 'treasury', 'churchStore', 'king', 'graves', 'royalHH', 'stats', 'sched', 'weather', 'reign', 'unrest', 'crimes', 'hrel'];
const STATIC_SKIP = new Set(['agents', 'hhs', 'blds', 'fields', 'log', 'fx', 'reach', 'tt', 'th', 'player', 'rs', 'routes', 'edges', 'vacant', 'logSeq', 'harv']);
const coldRec = a => { const o = {}; for (const k of COLD) if (a[k] !== undefined) o[k] = a[k]; return JSON.stringify(o); };
const hotRec = a => { let s = '[' + a.id + ',' + Math.round(a.x * 100) + ',' + Math.round(a.y * 100) + ',' + Math.round(a.dir * 100) + ',"' + a.act + '",' + (a.inside ? 1 : 0) + ',' + a.bld; if (a.wlab || a.task) s += ',' + JSON.stringify(a.wlab || '') + (a.task ? ',' + JSON.stringify(a.task) : ''); return s + ']'; };
const hhRec = h => JSON.stringify(Object.assign({}, h, { food: Math.round(h.food), coins: Math.round(h.coins) }));
const fRec = f => JSON.stringify(Object.assign({}, f, { left: Math.round(f.left * 50) / 50, work: 0 }));
const slimRel = r => { const o = {}; for (const k in r || {}) if (Math.abs(r[k]) >= 15) o[k] = Math.round(r[k] / 5) * 5; return o; };
const gRec = () => { const o = {}; for (const k of GKEYS) o[k] = k === 'hrel' ? slimRel(S.hrel) : typeof S[k] === 'number' ? Math.round(S[k] * 10) / 10 : S[k]; return JSON.stringify(o); };
const stRec = st => JSON.stringify({ id: st.id, name: st.name, cx: st.cx, cy: st.cy, founder: st.founder, soc: st.soc, mk: st.mk && { p: st.mk.p, q: st.mk.q } });
const rep = { a: [], h: [], hh: [], b: [], f: [], st: [], g: '', logSeq: 0, terr: '' };
function terrain() { return '{"tt":[' + Array.from(S.tt).join(',') + '],"th":[' + Array.from(S.th).join(',') + ']}'; }
function diff(list, cache, fn) { let out = null; for (let i = 0; i < list.length; i++) { const s = fn(list[i]); if (cache[i] !== s) { cache[i] = s; (out || (out = [])).push(s); } } return out; }
function primeRep() { diff(S.agents, rep.a, coldRec); diff(S.agents, rep.h, hotRec); diff(S.hhs, rep.hh, hhRec); diff(S.blds, rep.b, JSON.stringify); diff(S.fields, rep.f, fRec); diff(S.setts, rep.st, stRec); rep.g = gRec(); rep.logSeq = S.logSeq || 0; rep.terr = terrain(); }
primeRep();
function staticWorld() { const o = {}; for (const k in S) if (!STATIC_SKIP.has(k) && GKEYS.indexOf(k) < 0) o[k] = S[k]; return JSON.stringify(o).slice(0, -1) + ',' + rep.g.slice(1, -1) + ',' + rep.terr.slice(1); }
function initMsg(c, note) {
  return '{"t":"init","pace":' + PACE + ',"you":' + c.hero + ',"auto":' + (c.auto ? 'true' : 'false') + ',"n":' + online() + (note ? ',"note":' + JSON.stringify(note) : '') +
    ',"w":' + staticWorld() + ',"log":' + JSON.stringify(S.log.slice(-90)) + ',"a":[' + rep.a.join(',') + '],"h":[' + rep.h.join(',') + '],"hh":[' + rep.hh.join(',') + '],"b":[' + rep.b.join(',') + '],"f":[' + rep.f.join(',') + ']}';
}

// ---------- клиенты ----------
const clients = new Set(), perIp = new Map(), joinLog = new Map(); let pendingFx = [];
const online = () => { let n = 0; for (const c of clients) if (c.ready) n++; return n; };
const send = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const sha = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 40);
function setOnline(id, on) { const a = S.agents[id]; if (a) a.on = on ? 1 : 0; }
function cardMsg(id, own) {
  const a = S.agents[id]; if (!a) return null; const rel = {};
  if (a.alive) Object.keys(a.rel).filter(k => a.rel[k] > 4).sort((x, y) => a.rel[y] - a.rel[x]).slice(0, 8).forEach(k => { rel[k] = Math.round(a.rel[k] * 10) / 10; });
  return JSON.stringify({ t: 'card', a: { id, sat: Math.round(a.sat), rest: Math.round(a.rest), soc: Math.round(a.soc), pie: Math.round(a.pie), hp: Math.round(a.hp), thought: a.thought, rel, mem: a.mem, eyes: own && a.alive ? Sim.eyesOn(S, a) : undefined, wanted: own ? (a.wanted > S.t ? a.crime || 1 : 0) : undefined } });
}
const ROLES = new Set(['farmer', 'woodcutter', 'fisher', 'shepherd', 'minstrel']), CMDS = new Set(['move', 'work', 'eat', 'sleep', 'home', 'tavern', 'pray', 'market', 'talk', 'hit', 'alms', 'gift', 'steal', 'bribe', 'rally', 'buy', 'sell', 'lend', 'hire', 'fire']);
const cleanName = s => { s = String(s || '').replace(/[^\p{L}\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
const cleanChat = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
function myHero(c) { const a = c.hero >= 0 ? S.agents[c.hero] : null; return a && a.alive ? a : null; }
function wake(c) { const a = myHero(c); c.last = Date.now(); if (a && c.auto) { c.auto = false; Sim.control(S, a, true); send(c, { t: 'auto', on: false }); } return a; }
function onMessage(c, raw) {
  const now = Date.now(); c.tokens = Math.min(30, c.tokens + (now - c.tokT) / 70); c.tokT = now; if (c.tokens < 1) { if (++c.dropped > 80) c.ws.close(1008, 'flood'); return; } c.tokens -= 1;
  let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m !== 'object') return;
  if (m.t === 'hello') {
    if (c.ready || typeof m.tok !== 'string' || !/^[a-f0-9]{32}$/.test(m.tok)) return;
    c.key = sha(m.tok); let note = null;
    for (const o of clients) if (o !== c && o.key === c.key) { send(o, { t: 'msg', text: 'Вы вошли в мир с другой вкладки. Эта стала наблюдателем.', sec: 9 }); o.hero = -1; o.key = null; }
    if (owners.has(c.key)) { const a = S.agents[owners.get(c.key)]; if (a && a.alive) { c.hero = a.id; c.auto = true; c.watch = a.id; setOnline(a.id, true); } else { owners.delete(c.key); if (a) { heroOwner.delete(a.id); note = 'Пока вас не было, ' + Sim.full(a) + ' ' + Sim.G(a, 'умер', 'умерла') + (a.cause ? ' ' + a.cause : '') + '. Мир живёт дальше — создайте нового героя.'; } } }
    c.ready = true; c.last = now; send(c, initMsg(c, note)); return;
  }
  if (!c.ready || !c.key) return;
  if (m.t === 'join') {
    if (myHero(c)) return send(c, { t: 'msg', text: 'У вас уже есть герой.' });
    const jl = (joinLog.get(c.ip) || []).filter(t => now - t < 600000); if (jl.length >= JOIN_LIMIT) return send(c, { t: 'msg', text: 'Слишком много новых героев подряд. Попробуйте через несколько минут.' });
    if (heroOwner.size >= MAX_HEROES) return send(c, { t: 'msg', text: 'В королевстве пока нет места для новых поселенцев.' });
    const sex = m.sex === 'f' ? 'f' : 'm', role = ROLES.has(m.role) ? m.role : 'farmer', sett = [2, 3, 4].indexOf(m.sett) >= 0 ? m.sett : 2;
    const a = Sim.spawnPlayer(S, { name: cleanName(m.name) || (sex === 'm' ? 'Уилфред' : 'Эдит'), sex, role, sett });
    if (!a) return send(c, { t: 'msg', text: 'Свободной земли под дом не нашлось.' });
    jl.push(now); joinLog.set(c.ip, jl); a.on = 1; c.hero = a.id; c.auto = false; c.watch = a.id; owners.set(c.key, a.id); heroOwner.set(a.id, c.key); c.pendingYou = a.id; coldDue = true; return;
  }
  if (m.t === 'watch') { c.watch = Number.isInteger(m.id) && m.id >= 0 && m.id < S.agents.length ? m.id : -1; const s = c.watch >= 0 && cardMsg(c.watch); if (s) send(c, s); return; }
  const a = myHero(c); if (!a) return;
  if (m.t === 'cmd') {
    if (!CMDS.has(m.c)) return; let x = 0, y = 0;
    if (m.c === 'move') { x = m.x | 0; y = m.y | 0; if (!Number.isInteger(m.x) || !Number.isInteger(m.y) || x < 0 || y < 0 || x >= W || y >= H) return; }
    if (m.c === 'hit') x = Number.isInteger(m.x) ? m.x : -1; if (m.c === 'buy' || m.c === 'sell') { if (!Number.isInteger(m.x) || m.x < 0 || m.x > 6) return; x = m.x; coldDue = true; }
    wake(c); const r = Sim.command(S, a, m.c, x, y); if (r) send(c, { t: 'msg', text: r });
  } else if (m.t === 'pos') {
    if (typeof m.x !== 'number' || typeof m.y !== 'number' || typeof m.d !== 'number' || !isFinite(m.x) || !isFinite(m.y) || !isFinite(m.d)) return; const dt = Math.min(1.5, (now - (c.posT || 0)) / 1000), dist = Math.hypot(m.x - a.x, m.y - a.y);
    if (dist > 5.5 * dt + 0.9 || !Sim.place(S, a, m.x, m.y, m.d, !!m.m)) { send(c, { t: 'fix', x: a.x, y: a.y }); c.posT = now; return; } c.posT = now; wake(c);
  } else if (m.t === 'found') { wake(c); const r = Sim.found(S, a, cleanName(m.name) || 'Новый Хутор'); coldDue = true; send(c, { t: 'msg', text: r || 'Поселение основано. Двор, колодец и пашня ваши; со временем придут поселенцы.', sec: 8 }); }
  else if (m.t === 'auto') { c.auto = true; Sim.control(S, a, false); send(c, { t: 'auto', on: true }); }
  else if (m.t === 'chat') { if (now - c.chatT < 1500) return; const text = cleanChat(m.text); if (!text) return; c.chatT = now; c.last = now; pendingFx.push({ k: 'say', id: a.id, text, chat: 1 }); }
}
function drop(c) {
  if (!clients.delete(c)) return; perIp.set(c.ip, (perIp.get(c.ip) || 1) - 1); if (perIp.get(c.ip) <= 0) perIp.delete(c.ip);
  const a = myHero(c); if (a) { Sim.control(S, a, false); setOnline(a.id, false); }
}

// ---------- шаг мира ----------
let acc = 0, last = Date.now(), stepN = 0, coldDue = false, lastDay = Sim.dayOf(S), lastSave = Date.now();
function stepOnce() {
  Sim.step(S); stepN++;
  const fx = pendingFx; pendingFx = []; let terr = false;
  for (const f of S.fx) { if (f.k === 'ctlDead') continue; if (f.k === 'build' || f.k === 'terrain') terr = true; fx.push(f); } S.fx.length = 0;
  const day = Sim.dayOf(S); if (day !== lastDay) { lastDay = day; coldDue = true; }
  let msg = '{"t":"s","T":' + S.t;
  if (coldDue || terr || fx.length || stepN % 4 === 0) {
    coldDue = false;
    for (const [id, key] of heroOwner) { const a = S.agents[id]; if (a.alive) continue; heroOwner.delete(id); owners.delete(key); for (const c of clients) if (c.hero === id) { c.hero = -1; send(c, { t: 'dead', text: 'Ваш герой ' + Sim.full(a) + ' ' + Sim.G(a, 'умер', 'умерла') + (a.cause ? ' ' + a.cause : '') + '. Мир живёт дальше — можно создать нового.' }); } }
    const stD = diff(S.setts, rep.st, stRec); if (stD) msg += ',"st":[' + stD.join(',') + ']';
    const a = diff(S.agents, rep.a, coldRec), hh = diff(S.hhs, rep.hh, hhRec), b = diff(S.blds, rep.b, JSON.stringify), f = diff(S.fields, rep.f, fRec), g = gRec();
    if (a) msg += ',"a":[' + a.join(',') + ']'; if (hh) msg += ',"hh":[' + hh.join(',') + ']'; if (b) msg += ',"b":[' + b.join(',') + ']'; if (f) msg += ',"f":[' + f.join(',') + ']';
    if (g !== rep.g) { rep.g = g; msg += ',"g":' + g; }
    if (terr) { rep.terr = terrain(); msg += ',"ter":' + rep.terr; }
    msg += ',"n":' + online();
  }
  const h = diff(S.agents, rep.h, hotRec); if (h) msg += ',"h":[' + h.join(',') + ']';
  const seq = S.logSeq || 0; if (seq > rep.logSeq) { msg += ',"log":' + JSON.stringify(S.log.slice(-Math.min(S.log.length, seq - rep.logSeq))); rep.logSeq = seq; }
  if (fx.length) msg += ',"fx":' + JSON.stringify(fx);
  msg += '}';
  const now = Date.now();
  for (const c of clients) {
    if (!c.ready) continue; if (c.ws.bufferedAmount > 3e6) { c.ws.terminate(); continue; }
    send(c, msg);
    if (c.pendingYou >= 0) { send(c, { t: 'you', id: c.pendingYou }); c.pendingYou = -1; }
    if (stepN % 2 === 0) { if (c.watch >= 0 && c.watch !== c.hero) { const s = cardMsg(c.watch); if (s) send(c, s); } if (c.hero >= 0) { const s = cardMsg(c.hero, true); if (s) send(c, s); } }
    if (!c.auto && c.hero >= 0 && now - c.last > AFK_MS) { const a = myHero(c); if (a) { c.auto = true; Sim.control(S, a, false); send(c, { t: 'auto', on: true }); } }
  }
}
setInterval(() => {
  const now = Date.now(); acc += (now - last) * PACE / 1000; last = now; let n = 0;
  while (acc >= 1 && n < 6) { try { stepOnce(); } catch (e) { console.error('ошибка шага:', e); } acc -= 1; n++; } if (acc > 6) acc = 0;
  if (now - lastSave > SAVE_MS) { lastSave = now; saveWorld(false); }
}, 50);

// ---------- http + websocket ----------
const pub = f => path.join(__dirname, 'public', f);
const files = {}; for (const [url, f, type, cache] of [['/', 'index.html', 'text/html; charset=utf-8', 'no-cache'], ['/three.module.min.js', 'three.module.min.js', 'text/javascript; charset=utf-8', 'public, max-age=86400']]) { const raw = fs.readFileSync(pub(f)); files[url] = { raw, gz: zlib.gzipSync(raw, { level: 9 }), type, cache }; }
// фактуры: сервер сам забирает картинки по списку из textures.json, ужимает и отдаёт со своего адреса
const TEX = {}, TEX_SRC = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'textures.json'), 'utf8')); } catch (e) { return {}; } })();
let sharp = null; try { sharp = require('sharp'); } catch (e) { console.log('sharp недоступен — остаются процедурные фактуры'); }
async function fetchTextures(round) {
  if (!sharp) return; let missing = 0;
  for (const name of Object.keys(TEX_SRC)) {
    if (TEX[name] || !/^[a-z]{2,16}$/.test(name)) continue;
    try {
      const dir = path.join(__dirname, 'public', 'tex', name + '.webp'); let buf = null;
      if (fs.existsSync(dir)) buf = fs.readFileSync(dir);
      else { const r = await fetch(TEX_SRC[name], { signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error('HTTP ' + r.status); const raw = Buffer.from(await r.arrayBuffer()); if (raw.length > 30e6) throw new Error('слишком большой файл'); buf = await sharp(raw).resize(512, 512, { fit: 'cover' }).webp({ quality: 80 }).toBuffer(); }
      TEX[name] = buf;
    } catch (e) { missing++; console.log('фактура', name, 'не получена:', e.message); }
  }
  console.log('фактур готово:', Object.keys(TEX).length, 'из', Object.keys(TEX_SRC).length);
  if (missing && round < 6) setTimeout(() => fetchTextures(round + 1), 300000);
}
fetchTextures(0);
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' ws: wss:; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, SEC); return res.end(); }
  if (url === '/healthz') { res.writeHead(200, Object.assign({ 'Content-Type': 'text/plain' }, SEC)); return res.end('ok'); }
  if (url === '/stats') { let pop = 0; for (const a of S.agents) if (a.alive) pop++; res.writeHead(200, Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, SEC)); return res.end(JSON.stringify({ day: Sim.dayOf(S), date: Sim.dateStr(S), pop, online: online(), heroes: heroOwner.size, pace: PACE })); }
  const tm = /^\/tex\/([a-z]{2,16})\.webp$/.exec(url); if (tm) { const b = TEX[tm[1]]; if (!b) { res.writeHead(404, SEC); return res.end(); } res.writeHead(200, Object.assign({ 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=3600', 'Content-Length': b.length }, SEC)); return res.end(req.method === 'HEAD' ? undefined : b); }
  const f = files[url === '/index.html' ? '/' : url]; if (!f) { res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, SEC)); return res.end('Здесь ничего нет.'); }
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), body = gz ? f.gz : f.raw;
  res.writeHead(200, Object.assign({ 'Content-Type': f.type, 'Cache-Control': f.cache, 'Content-Length': body.length, 'Vary': 'Accept-Encoding' }, gz ? { 'Content-Encoding': 'gzip' } : {}, SEC));
  res.end(req.method === 'HEAD' ? undefined : body);
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: { threshold: 256, serverMaxWindowBits: 12, clientNoContextTakeover: true, zlibDeflateOptions: { level: 3, memLevel: 6 }, concurrencyLimit: 8 } });
server.on('upgrade', (req, socket, head) => {
  const ip = String(req.headers['x-forwarded-for'] || socket.remoteAddress || '').split(',')[0].trim();
  if ((req.url || '').split('?')[0] !== '/ws' || clients.size >= MAX_CONN || (perIp.get(ip) || 0) >= MAX_PER_IP) { socket.write('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n'); return socket.destroy(); }
  wss.handleUpgrade(req, socket, head, ws => {
    const c = { ws, ip, key: null, hero: -1, auto: false, watch: -1, ready: false, last: Date.now(), tokens: 12, tokT: Date.now(), dropped: 0, chatT: 0, pendingYou: -1, alive: true };
    clients.add(c); perIp.set(ip, (perIp.get(ip) || 0) + 1);
    ws.on('message', (data, isBinary) => { if (!isBinary) { try { onMessage(c, data.toString()); } catch (e) { console.error('ошибка сообщения:', e); } } });
    ws.on('pong', () => { c.alive = true; }); ws.on('close', () => drop(c)); ws.on('error', () => { });
  });
});
setInterval(() => { for (const c of clients) { if (!c.alive) { c.ws.terminate(); continue; } c.alive = false; try { c.ws.ping(); } catch (e) { } } }, 30000);
server.listen(PORT, '0.0.0.0', () => console.log('Элдмир слушает порт', PORT, '· темп', PACE, 'мин/с · день', Sim.dayOf(S)));
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { console.log(sig, '— сохраняю мир'); saveWorld(true); process.exit(0); });
