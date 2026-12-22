import { Chess, $, esc, store, engine, score, winPct, pvSan, GLYPH, NAME, speak, initVoice, onReplay } from './core.js?v=15';
import { LIBRARY, LEVELS } from './library.js?v=15';

const USER = 'whereisvlad';
const START = new Chess().fen();
const key = fen => fen.split(' ').slice(0, 3).join(' '); // position without move counters, so transpositions match
const wait = ms => new Promise(r => setTimeout(r, ms));
const any = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- Current opening ---------------- */
// OP is the opening being studied and ME the side you play. pick() switches both.
let OP, ME, YOU, THEM, BOOK, LINES, P;
const NAMES = { w: 'White', b: 'Black' };
function pick(op) {
  OP = op; ME = op.color; YOU = NAMES[ME]; THEM = NAMES[ME === 'w' ? 'b' : 'w'];
  BOOK = new Map(); // position -> Map(san -> {san, from, to, txt, w, ids}); every line merged into one tree
  for (const v of op.lines) {
    const c = new Chess();
    v.steps = v.line.trim().split('\n').map(row => {
      const [san, ...rest] = row.trim().split(' ');
      const k = key(c.fen()), m = c.move(san);
      if (!BOOK.has(k)) BOOK.set(k, new Map());
      const at = BOOK.get(k);
      if (!at.has(m.san)) at.set(m.san, { san: m.san, from: m.from, to: m.to, txt: '', w: 0, ids: [] });
      const e = at.get(m.san);
      e.w += v.w; e.ids.push(v.id);
      if (!e.txt && rest.length) e.txt = rest.join(' ');
      return { san: m.san, from: m.from, to: m.to, color: m.color, fen: c.fen(), e };
    });
  }
  LINES = op.lines.filter(v => !v.mini);
  P = progress(op); store.set('op:cur', op.id);
}
const progress = op => store.get('op:' + op.id, { stars: {}, solved: {} });
const turn = fen => fen.split(' ')[1];
const bookAt = fen => BOOK.get(key(fen));
const answer = fen => { const b = bookAt(fen); return b && turn(fen) === ME ? [...b.values()][0] : null; };
const myWin = e => ME === 'w' ? winPct(score(e)) : 100 - winPct(score(e)); // winning chances from your side
const minPly = () => ME === 'b' ? 1 : 0; // as Black, White has always moved first

/* ---------------- State ---------------- */
const save = () => { store.set('op:' + OP.id, P); renderLibrary(); };
const S = { mode: store.get('op:mode', 'learn'), moves: [], sel: null, flip: false, arrows: [], busy: false, tok: 0, last: '', tip: '' };
const curFen = () => S.moves.length ? S.moves.at(-1).fen : START;
const persona = () => store.get('persona', 'hype');

const SAY = {
  hype: {
    good: ['That one goes straight on the album.', 'CLEAN. Right on the beat.', 'You know the lyrics to this one.', 'Yes. Producer approved.', 'Smooth. The crowd is nodding.', 'That is the move. No remix needed.'],
    bad: ['Wrong track. Run it back.', 'Whoa, that is a different song. Try again.', 'Nope. That note is not in this melody.', 'Hold up, wrong studio. One more take.'],
    done: ['That is a WRAP. Roll the credits.', 'Full performance, standing ovation!', 'The whole track, start to finish. Beautiful.'],
    solve: ['BOOM. Case closed.', 'Stone cold. They never saw it coming.', 'That is how you punish a mistake. Encore!', 'You heard the wrong note and made them pay for it.']
  },
  teacher: {
    good: ['Correct.', 'Well done.', 'That is the move.', 'Exactly right.'],
    bad: ['Not quite. Try again.', 'That is not the move here. Have another look.', 'Close, but there is a better fit.'],
    done: ['You finished the whole line. Nicely done.', 'That is the full variation. Good work.'],
    solve: ['Correct, well spotted.', 'Exactly. That punishes the mistake.']
  }
};
const flavor = k => any(SAY[persona()][k]);

/* ---------------- Board ---------------- */
const orient = () => S.flip ? (ME === 'w' ? 'b' : 'w') : ME;
function renderBoard() {
  const fen = curFen(), c = new Chess(fen), b = c.board(), o = orient(), last = S.moves.at(-1);
  const tg = S.sel ? c.moves({ square: S.sel, verbose: true }).map(m => m.to) : [];
  let h = '';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const rr = o === 'w' ? r : 7 - r, ff = o === 'w' ? f : 7 - f, sq = 'abcdefgh'[ff] + (8 - rr), p = b[rr][ff];
    const cls = ['sq', (rr + ff) % 2 ? 'd' : 'l'];
    if (last && (last.from === sq || last.to === sq)) cls.push('last');
    if (S.sel === sq) cls.push('sel');
    if (tg.includes(sq)) cls.push('tgt');
    h += `<div class="${cls.join(' ')}" data-sq="${sq}">${f === 0 ? `<span class="co r">${8 - rr}</span>` : ''}${r === 7 ? `<span class="co f">${'abcdefgh'[ff]}</span>` : ''}${p ? `<span class="p ${p.color}">${GLYPH[p.type]}\uFE0E</span>` : ''}</div>`;
  }
  $('board').innerHTML = h + '<svg id="arrows" viewBox="0 0 800 800"></svg>';
  drawArrows();
}
function drawArrows() {
  const xy = sq => { let f = sq.charCodeAt(0) - 97, r = 8 - +sq[1]; if (orient() === 'b') { f = 7 - f; r = 7 - r; } return [f * 100 + 50, r * 100 + 50]; };
  $('arrows').innerHTML = S.arrows.map(({ from, to, color = '#1f9d63' }) => {
    const [x1, y1] = xy(from), [x2, y2] = xy(to), a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1) - 30;
    const ex = x1 + Math.cos(a) * L, ey = y1 + Math.sin(a) * L, pt = (d, l) => [ex + Math.cos(a + d) * l, ey + Math.sin(a + d) * l];
    return `<g opacity=".82"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="20" stroke-linecap="round"/><polygon points="${pt(0, 30)} ${pt(2.3, 34)} ${pt(-2.3, 34)}" fill="${color}"/></g>`;
  }).join('');
}
function renderHist() {
  $('hist').innerHTML = S.moves.map((m, i) => `${i % 2 ? '' : `${i / 2 + 1}. `}${i === S.moves.length - 1 ? `<b>${esc(m.san)}</b>` : esc(m.san)}`).join(' ');
}
function render() { renderBoard(); renderHist(); }
function say(text, tip = '') {
  S.last = text; S.tip = tip;
  $('coachSay').textContent = text; $('coachTip').textContent = tip; $('coachTip').hidden = !tip;
  speak(text + (tip ? ' ' + tip : ''));
}
function acts(list) {
  $('acts').innerHTML = list.map(([t, , pri], i) => `<button data-i="${i}"${pri ? ' class="pri"' : ''}>${esc(t)}</button>`).join('');
  $('acts').querySelectorAll('button').forEach(b => { b.onclick = () => list[+b.dataset.i][1](); });
}
function push(san) {
  const c = new Chess(curFen()), m = c.move(san);
  S.moves.push({ san: m.san, from: m.from, to: m.to, color: m.color, fen: c.fen() });
  return m;
}
const setLine = sans => { S.moves = []; sans.forEach(push); };
// Step back to your previous turn.
function undoTurn() { const n = S.moves.length; do S.moves.pop(); while (S.moves.length > minPly() && turn(curFen()) !== ME); return S.moves.length < n; }
// Every async step checks this, so an old reply never lands in a new game.
const fresh = () => { S.busy = false; S.sel = null; S.arrows = []; return ++S.tok; };
const moveNo = () => Math.floor(S.moves.length / 2) + 1;

$('board').addEventListener('click', e => {
  const sq = e.target.closest('.sq')?.dataset.sq; if (!sq || S.busy) return;
  const c = new Chess(curFen()), p = c.get(sq);
  if (S.sel && S.sel !== sq) {
    let m = null; try { m = c.move({ from: S.sel, to: sq, promotion: 'q' }); } catch { }
    if (m) { S.sel = null; MODES[S.mode].move(m); return; }
  }
  const mine = p && p.color === c.turn() && (S.mode === 'ask' || p.color === ME);
  S.sel = mine && (S.sel !== sq || S.keep === sq) ? sq : null; S.keep = null; renderBoard();
});

/* ---------------- Learn ---------------- */
const L = { v: null, test: false, slips: 0 };
const stars = id => '★★★'.slice(0, P.stars[id] || 0) + '☆☆☆'.slice(P.stars[id] || 0);
const learn = {
  open() { this.start(LINES.includes(L.v) ? L.v : LINES[0], false); },
  start(v, test = false) {
    fresh(); L.v = v; L.test = test; L.slips = 0; S.moves = [];
    this.list(); this.title();
    let first = '';
    if (ME === 'b') { const b = v.steps[0]; push(b.san); first = ` White starts with ${b.san}. ${test ? '' : b.e.txt}`; }
    this.prompt((test ? `Test time: ${v.name}. No arrows. Play ${YOU}'s moves from memory.${first}` : `${v.name}. ${THEM}'s idea: ${v.when}. Follow the green arrow and I'll explain every move.${first}`).trim());
  },
  title() { $('title').textContent = L.v.name; $('step').textContent = L.test ? 'Test' : 'Lesson'; },
  prompt(text) {
    const n = L.v.steps[S.moves.length];
    S.arrows = n && !L.test ? [{ from: n.from, to: n.to }] : [];
    render();
    if (!n) return this.end(text);
    say(L.test ? text : `${text} ${S.moves.length > minPly() ? 'Now' : 'Start with'} ${n.san}.`);
    acts(L.test ? [['Hint', () => { L.slips++; S.arrows = [{ from: n.from, to: n.to }]; drawArrows(); }], ['Back to the lesson', () => this.start(L.v)]] : [['Play it for me', () => this.step(), 1], ['Skip to the test', () => this.start(L.v, true)]]);
  },
  async step(lead = '') {
    const n = L.v.steps[S.moves.length]; if (!n || S.busy) return;
    const tok = S.tok; push(n.san); S.arrows = []; S.sel = null; render();
    let text = `${lead}${n.e.txt || n.san + '.'}`;
    const b = L.v.steps[S.moves.length];
    if (b) {
      S.busy = true; $('coachSay').textContent = text; await wait(550); if (tok !== S.tok) return;
      push(b.san); S.busy = false; text += ` ${THEM} plays ${b.san}. ${b.e.txt}`;
    }
    this.prompt(text.trim());
  },
  move(m) {
    const n = L.v.steps[S.moves.length]; if (!n) return;
    if (m.san === n.san) return this.step(L.test ? flavor('good') + ' ' : '');
    L.slips++; S.sel = null; renderBoard();
    say(`${flavor('bad')} ${m.san} is not the move in this line.`, L.test ? '' : `Follow the arrow: ${n.san}.`);
  },
  end(text) {
    if (L.test) {
      const clean = L.slips === 0;
      if (clean) { P.stars[L.v.id] = Math.min(3, (P.stars[L.v.id] || 0) + 1); save(); this.list(); }
      say(`${flavor('done')} ${clean ? 'No mistakes, so you earn a star.' : `You needed help ${L.slips} time${L.slips > 1 ? 's' : ''}. A clean run earns a star.`}`, 'Your plan from here: ' + L.v.plan);
      acts([['Test again', () => this.start(L.v, true), !clean], ['Next variation', () => this.next(), clean]]);
    } else {
      say(text, 'Your plan from here: ' + L.v.plan);
      acts([['Now test me', () => this.start(L.v, true), 1], ['Watch again', () => this.start(L.v)], ['Next variation', () => this.next()]]);
    }
  },
  next() { this.start(LINES[(LINES.indexOf(L.v) + 1) % LINES.length]); },
  back() { if (S.moves.length <= minPly() || S.busy) return; undoTurn(); this.prompt(`Back to move ${moveNo()}.`); },
  fwd() { if (L.test) return; this.step(); },
  last() { if (L.test) return; fresh(); setLine(L.v.steps.map(s => s.san)); this.prompt(L.v.steps.at(-1).e.txt); },
  list() {
    const n = LINES.reduce((a, v) => a + (P.stars[v.id] || 0), 0);
    $('sideTitle').textContent = `What does ${THEM} play?`;
    $('sideBody').innerHTML = `<p class="small mute" style="margin:0 0 10px">${esc(OP.idea)} Pass a test without help to earn a star: ${n} of ${LINES.length * 3} so far.</p>`;
    const rowOf = v => `<button class="vrow${v === L.v ? ' on' : ''}" data-v="${v.id}"><span><b>${esc(v.name)}</b><span class="small mute">${esc(v.when)}</span></span><span class="stars" aria-label="${P.stars[v.id] || 0} of 3 stars">${stars(v.id)}</span></button>`;
    $('list').innerHTML = OP.groups ? OP.groups.map(([g, t]) => `<h4>${esc(t)}</h4>` + LINES.filter(v => v.group === g).map(rowOf).join('')).join('') : LINES.map(rowOf).join('');
  },
  pick(d) { if (d.v) { this.start(LINES.find(v => v.id === d.v)); } }
};

/* ---------------- Popular moves: real numbers from Lichess when connected ---------------- */
const CLIENT = location.host + location.pathname.replace(/[^/]*$/, '');
const HERE = location.origin + location.pathname;
let token = store.get('li:token', null), liErr = '';
const seen = new Map();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function connect() {
  const rnd = () => b64(crypto.getRandomValues(new Uint8Array(48))), ver = rnd(), state = rnd();
  sessionStorage.setItem('li:pkce', JSON.stringify({ ver, state }));
  const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ver)));
  location.href = 'https://lichess.org/oauth?' + new URLSearchParams({ response_type: 'code', client_id: CLIENT, redirect_uri: HERE, code_challenge_method: 'S256', code_challenge: ch, state });
}
async function finishConnect() {
  const q = new URLSearchParams(location.search); if (!q.has('state')) return;
  history.replaceState(null, '', HERE);
  try {
    const p = JSON.parse(sessionStorage.getItem('li:pkce') || '{}'); sessionStorage.removeItem('li:pkce');
    if (q.get('state') !== p.state) throw new Error('the sign-in did not match, please try again');
    if (!q.get('code')) throw new Error('you cancelled the sign-in');
    const r = await fetch('https://lichess.org/api/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'authorization_code', code: q.get('code'), code_verifier: p.ver, redirect_uri: HERE, client_id: CLIENT }) });
    if (!r.ok) throw new Error('Lichess answered ' + r.status);
    token = (await r.json()).access_token; store.set('li:token', token);
  } catch (e) { liErr = 'Could not connect: ' + e.message + '.'; }
}
function disconnect() {
  fetch('https://lichess.org/api/token', { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } }).catch(() => { });
  token = null; store.set('li:token', null); seen.clear(); MODES[S.mode].open();
}
const BANDS = [['1000,1200', 'Beginner, 1000 to 1400'], ['1400,1600', 'Club, 1400 to 1800'], ['1800,2000,2200', 'Strong, 1800 and up']];
const band = () => store.get('op:band', BANDS[0][0]);
// Popular replies in a position: [{san, n, pct}] and where the numbers come from.
async function popular(fen) {
  if (token) {
    const k = band() + key(fen);
    if (seen.has(k)) return seen.get(k);
    try {
      const r = await fetch('https://explorer.lichess.org/lichess?' + new URLSearchParams({ variant: 'standard', fen, speeds: 'blitz,rapid,classical', ratings: band(), moves: 12, topGames: 0, recentGames: 0 }), { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout?.(6000) });
      if (r.status === 401) { token = null; store.set('li:token', null); throw new Error('please connect again'); }
      if (!r.ok) throw new Error(r.status === 429 ? 'too many requests, wait a minute' : 'it answered ' + r.status);
      const d = await r.json(), total = d.white + d.draws + d.black;
      const c = new Chess(fen), legal = new Set(c.moves());
      const list = d.moves.map(m => ({ san: m.san, n: m.white + m.draws + m.black })).filter(m => legal.has(m.san)).map(m => ({ ...m, pct: Math.round(m.n / total * 100) }));
      liErr = '';
      const out = { src: 'lichess', total, list }; seen.set(k, out);
      if (total >= 20) return out;
    } catch (e) { liErr = 'Lichess data is not available right now (' + (e.name === 'TimeoutError' ? 'it took too long' : e.message) + '). Using my estimates.'; }
  }
  const b = bookAt(fen); if (!b) return { src: 'none', list: [] };
  const all = [...b.values()], sum = all.reduce((a, m) => a + m.w, 0);
  return { src: 'book', list: all.map(m => ({ san: m.san, n: m.w, pct: Math.round(m.w / sum * 100) })).sort((x, y) => y.n - x.n) };
}
const srcNote = () => token ? 'Percentages are real Lichess games at the level you picked.' : 'Percentages are my rough estimates. Connect Lichess for real numbers.';
function connectRow() {
  return `<div class="setrow">${token ? '<span class="okline">Lichess connected ✓</span><button id="liOff">Disconnect</button>' : '<button id="liOn" class="pri">Connect Lichess</button><span class="small mute" style="flex:1 1 200px">You sign in on lichess.org. This site never sees your password and asks for no permissions.</span>'}</div>${liErr ? `<p class="small badline">${esc(liErr)}</p>` : ''}
  <div class="setrow"><label for="band">Opponent level</label><select id="band">${BANDS.map(([v, t]) => `<option value="${v}"${v === band() ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
}
function wireConnect() {
  if ($('liOn')) $('liOn').onclick = connect;
  if ($('liOff')) $('liOff').onclick = disconnect;
  $('band').onchange = e => { store.set('op:band', e.target.value); if (S.mode === 'ask') ask.show(); };
}

/* ---------------- Play the bot ---------------- */
const lineName = (exact = false) => { // the named variation that follows the current moves furthest
  let best = null, len = 0;
  for (const v of LINES) { let i = 0; while (i < S.moves.length && v.steps[i]?.san === S.moves[i].san) i++; if (i > len) { len = i; best = v; } }
  return len >= 6 && (!exact || len === Math.min(S.moves.length, best.steps.length)) ? best : null;
};
const bot = {
  inBook: true, left: null,
  open() { this.start(); },
  start() {
    fresh(); S.moves = []; this.inBook = true; this.left = null; this.side();
    $('title').textContent = `You are ${YOU} against the bot`; $('step').textContent = OP.name;
    render(); const hi = `You are ${YOU}. Play the ${OP.name} and I will tell you when you leave the plan.`;
    if (ME === 'w') { say(hi + ' Your move.'); this.acts(); } else this.answerTo(hi);
  },
  acts(extra = []) { acts([...extra, ['Hint', () => this.hint()], ...(extra.length ? [] : [['Take back', () => this.back()]]), ['New game', () => this.start()]]); },
  side() {
    $('sideTitle').textContent = 'Your opponent';
    $('sideBody').innerHTML = `<p style="margin:0">The bot answers with the moves people really choose. Once you are past the opening, Stockfish plays on at a friendly level.</p>${connectRow()}
      <div class="setrow"><label for="style">Reply style</label><select id="style"><option value="mix">Usual mix, popular moves more often</option><option value="top">Always the most popular move</option></select></div><p class="small mute" style="margin:10px 0 0">${srcNote()}</p>`;
    $('list').innerHTML = ''; wireConnect();
    $('style').value = store.get('op:style', 'mix'); $('style').onchange = e => store.set('op:style', e.target.value);
  },
  async hint() {
    if (S.busy) return;
    const tok = S.tok, fen = curFen(), a = answer(fen); let mv = a;
    if (!a) { await engine.ready; const r = await engine.run(fen, { depth: 12 }); if (tok !== S.tok || fen !== curFen()) return; const u = r?.[0]?.pv?.[0]; if (!u) return; mv = { from: u.slice(0, 2), to: u.slice(2, 4), san: pvSan(fen, [u])[0], txt: '' }; }
    S.arrows = [{ from: mv.from, to: mv.to }]; drawArrows(); say(`Try ${mv.san}. ${mv.txt}`.trim());
  },
  async move(m) {
    const tok = S.tok, fen = curFen(), a = answer(fen), n = moveNo();
    push(m.san); S.arrows = []; S.busy = true; render();
    let text = '', tip = '', extra = [];
    if (a && a.san === m.san) text = `${flavor('good')} ${a.txt}`;
    else if (a && bookAt(curFen())) text = `${m.san} is fine. It reaches the same setup in a different order.`;
    else {
      const j = await this.judge(fen, m); if (tok !== S.tok) return;
      if (a) {
        if (!this.left) this.left = { n, played: m.san, book: a.san };
        text = j.drop >= 10 ? `Careful, ${m.san} is a mistake here. The plan was ${a.san}.` : `${m.san} is playable, but it leaves the plan. The usual move is ${a.san}.`;
        tip = `Why ${a.san}? ${a.txt || 'It keeps your setup intact.'}`; extra = [['Take it back', () => this.back(), 1]];
      } else {
        if (this.inBook) { this.inBook = false; const v = lineName(); text = this.left ? 'You are out of the opening now. From here it is a real game.' : `${flavor('done')} You got through the opening. From here it is a real game.`; if (v) tip = 'Your plan: ' + v.plan; }
        if (j.drop >= 10) { text += ` ${m.san} loses ground. Better was ${j.best}.`; extra = [['Take it back', () => this.back(), 1]]; }
        else text ||= any([`${m.san} is fine.`, `Good, ${m.san} keeps your position healthy.`]);
      }
    }
    if (this.over(text)) return;
    this.answerTo(text, tip, extra);
  },
  async answerTo(text, tip = '', extra = []) {
    const tok = S.tok; S.busy = true;
    $('coachSay').textContent = text; await wait(450); if (tok !== S.tok) return;
    const r = await this.reply(); if (tok !== S.tok) return;
    if (!r) { S.busy = false; say(text + ' The engine could not start in this browser, so the game stops here.', tip); this.acts(); return; }
    push(r.san); S.busy = false; render();
    text += ` ${THEM} plays ${r.san}${r.pct ? `, the choice of ${r.src === 'book' ? 'about ' : ''}${r.pct}% of players` : ''}. ${r.known || ''}`;
    if (this.over(text)) return;
    say(text.trim(), tip); this.acts(extra);
    const v = lineName(true); $('step').textContent = v ? v.name : OP.name;
  },
  async judge(fen, m) {
    if (!(await engine.ready)) return { drop: 0, best: '' };
    const a = (await engine.run(fen, { depth: 12 }))?.[0]; const c = new Chess(fen); c.move(m.san);
    if (c.isCheckmate()) return { drop: 0, best: m.san };
    const b = c.isGameOver() ? { cp: 0, mate: null } : (await engine.run(c.fen(), { depth: 11 }))?.[0];
    if (!a || !b) return { drop: 0, best: '' };
    const best = pvSan(fen, a.pv, 1)[0];
    return { drop: best === m.san ? 0 : myWin(a) - myWin(b), best };
  },
  async reply() {
    const fen = curFen();
    const txt = san => bookAt(fen)?.get(san)?.txt;
    // The first moves are fixed, so you always get the opening you are practicing.
    const root = OP.root.split(' '), n = S.moves.length;
    if (n < root.length && S.moves.every((m, i) => m.san === root[i])) return { san: root[n], known: txt(root[n]) };
    const p = await popular(fen);
    if (p.list.length) {
      let m = p.list[0];
      if (store.get('op:style', 'mix') === 'mix') { const pool = p.list.filter(x => x.pct >= 3); const src = pool.length ? pool : p.list; let r = Math.random() * src.reduce((s, x) => s + x.n, 0); m = src.find(x => (r -= x.n) <= 0) || src[0]; }
      return { san: m.san, pct: p.list.length > 1 || p.src === 'lichess' ? m.pct : 0, src: p.src, known: txt(m.san) };
    }
    if (!(await engine.ready)) return null;
    // Friendly strength: pick among the engine's reasonable moves, not always the best one.
    const l = await engine.run(fen, { depth: 8, multipv: 4 }); if (!l?.length) return null;
    const ok = l.filter(x => Math.abs(score(x) - score(l[0])) < 90);
    return { san: pvSan(fen, any(ok).pv, 1)[0] };
  },
  over(text) {
    const c = new Chess(curFen()); if (!c.isGameOver()) return false;
    S.busy = false; render();
    say(`${text} ${c.isCheckmate() ? (c.turn() !== ME ? 'CHECKMATE! You win.' : `Checkmate. ${THEM} wins this one.`) : 'The game is a draw.'}`.trim(), this.left ? `You left the plan on move ${this.left.n}: you played ${this.left.played}, the usual move is ${this.left.book}.` : '');
    acts([['New game', () => this.start(), 1], ['Take back', () => this.back()]]); return true;
  },
  back() {
    if (S.moves.length <= minPly()) return; fresh(); undoTurn();
    if (this.left && moveNo() <= this.left.n) this.left = null;
    if (bookAt(curFen())) this.inBook = true;
    render(); say(`Back to move ${moveNo()}. Your move.`); this.acts();
  },
  fwd() { }, last() { }
};

/* ---------------- Puzzles ---------------- */
const Z = { p: null, sol: [], i: 0, clean: true };
const puzzle = {
  open() { this.start(OP.puzzles.includes(Z.p) ? Z.p : this.nextUp()); },
  nextUp(after) { const all = OP.puzzles, k = after ? all.indexOf(after) + 1 : 0, order = [...all.slice(k), ...all.slice(0, k)].filter(p => p !== after); return order.find(p => !P.solved[p.id]) || order[0]; },
  async start(p) {
    const tok = fresh(); Z.p = p; Z.sol = p.sol.split(' '); Z.i = 0; Z.clean = true;
    const pre = p.pre.split(' '), bad = pre.pop();
    setLine(pre); this.list(); $('title').textContent = p.t; $('step').textContent = `Puzzle ${OP.puzzles.indexOf(p) + 1} of ${OP.puzzles.length}`;
    S.busy = true; render(); $('coachSay').textContent = `Watch ${THEM}'s move…`; $('coachTip').hidden = true; acts([]);
    await wait(700); if (tok !== S.tok) return;
    push(bad); S.busy = false; render();
    say(`${THEM} just played ${bad}. That is a mistake. Find your best move.`); this.acts();
  },
  acts() { acts([['Hint', () => this.hint()], ['Show the answer', () => this.show()], ['Skip', () => this.start(this.nextUp(Z.p))]]); },
  hint() { Z.clean = false; const m = new Chess(curFen()).move(Z.sol[Z.i]); S.sel = S.keep = m.from; renderBoard(); say(Z.i ? `Look at your ${NAME[m.piece].toLowerCase()}.` : Z.p.hint); },
  show() { Z.clean = false; this.play(); },
  async play() {
    const tok = S.tok; S.sel = null; const m = push(Z.sol[Z.i++]); S.arrows = [{ from: m.from, to: m.to }]; render();
    if (Z.i >= Z.sol.length) return this.done();
    S.busy = true; $('coachSay').textContent = `Yes, ${m.san}!`; await wait(650); if (tok !== S.tok) return;
    const r = push(Z.sol[Z.i++]); S.busy = false; S.arrows = []; render();
    if (Z.i >= Z.sol.length) return this.done();
    say(`Good start. ${THEM} answers ${r.san}. Now finish it.`); this.acts();
  },
  move(m) {
    if (Z.i >= Z.sol.length) return;
    if (m.san === Z.sol[Z.i] || m.san.includes('#')) { if (m.san !== Z.sol[Z.i]) Z.sol = [...Z.sol.slice(0, Z.i), m.san]; return this.play(); }
    Z.clean = false; renderBoard(); say(`${flavor('bad')} ${m.san} lets ${THEM} off the hook.`);
  },
  done() {
    if (Z.clean) { P.solved[Z.p.id] = 1; save(); this.list(); }
    say(`${Z.clean ? flavor('solve') : 'That is the answer.'} ${Z.p.why}`);
    acts([['Next puzzle', () => this.start(this.nextUp(Z.p)), 1], ['Try it again', () => this.start(Z.p)]]);
  },
  back() { this.start(Z.p); }, fwd() { }, last() { },
  list() {
    const n = OP.puzzles.filter(p => P.solved[p.id]).length;
    $('sideTitle').textContent = `Puzzles: ${n} of ${OP.puzzles.length} solved`;
    $('sideBody').innerHTML = `<p class="small mute" style="margin:0 0 10px">Real mistakes ${THEM} makes in this opening. Solve one without help to tick it off.</p>`;
    $('list').innerHTML = OP.puzzles.map(p => `<button class="vrow${p === Z.p ? ' on' : ''}" data-p="${p.id}"><b>${esc(p.t)}</b><span class="${P.solved[p.id] ? 'okline' : 'mute'}">${P.solved[p.id] ? '✓' : ''}</span></button>`).join('');
  },
  pick(d) { if (d.p) this.start(OP.puzzles.find(p => p.id === d.p)); }
};

/* ---------------- What if…? ---------------- */
const ask = {
  begin() { setLine(OP.root.split(' ')); const a = answer(curFen()); if (a) push(a.san); this.show(); },
  open() { fresh(); this.begin(); },
  at(sans) { S.mode = 'ask'; markMode(); fresh(); setLine(sans); this.show(); },
  async show() {
    const tok = fresh(), fen = curFen(), mine = turn(fen) === ME, c = new Chess(fen);
    $('title').textContent = 'What do I play against…?'; $('step').textContent = lineName(true)?.name || '';
    $('sideTitle').textContent = mine ? 'Your answer' : `${THEM}'s popular moves`; $('sideBody').innerHTML = ''; $('list').innerHTML = '';
    acts([['Start over', () => this.begin()], ['Practice from the start', () => setMode('bot')]]);
    if (c.isGameOver()) { render(); say(c.isCheckmate() ? 'Checkmate.' : 'The game is over.'); return; }
    if (mine) {
      const a = answer(fen), last = S.moves.at(-1);
      if (a) {
        S.arrows = [{ from: a.from, to: a.to }]; render();
        say(`${last ? `Against ${last.san}, play` : 'Start with'} ${a.san}. ${a.txt}`.trim());
        this.next(a.san, a.txt || 'Part of your usual setup.'); return;
      }
      render(); say('This one is not in my notes. Asking the engine…');
      if (!(await engine.ready)) { say('This one is not in my notes, and the engine could not start here. Stick to the basics: develop, castle, keep your center protected.'); return; }
      const r = (await engine.run(fen, { depth: 14 }))?.[0]; if (tok !== S.tok || !r?.pv) return;
      const san = pvSan(fen, r.pv, 1)[0], w = myWin(r);
      S.arrows = [{ from: r.pv[0].slice(0, 2), to: r.pv[0].slice(2, 4), color: '#1f6feb' }]; drawArrows();
      say(`This one is not in my notes. The engine likes ${san}. You are ${w > 62 ? 'clearly better' : w > 53 ? 'slightly better' : w > 46 ? 'about equal' : 'a bit worse'} here.`, `The line it sees: ${pvSan(fen, r.pv, 5).join(' ')}`);
      this.next(san, 'Engine suggestion.'); return;
    }
    render();
    const last = S.moves.at(-1); say(`${last ? `You played ${last.san}. ` : ''}What does ${THEM} do now? Pick a move, or move any ${THEM.toLowerCase()} piece on the board, and I will show you the answer.`);
    const p = await popular(fen); if (tok !== S.tok) return;
    $('sideBody').innerHTML = connectRow() + `<p class="small mute">${p.list.length ? srcNote() : `I have no popular moves stored here. Move a ${THEM.toLowerCase()} piece on the board and I will answer it.`}</p>`; wireConnect();
    $('list').innerHTML = p.list.slice(0, 9).map(m => `<button class="reply" data-san="${esc(m.san)}"><b>${esc(m.san)}</b><span class="bar"><i style="width:${Math.max(3, m.pct)}%"></i></span><span class="small mute">${m.pct}%</span></button>`).join('');
  },
  next(san, txt) { $('list').innerHTML = `<button class="vrow on" data-san="${esc(san)}"><span><b>Play ${esc(san)}</b><span class="small mute">${esc(txt)}</span></span><span>▶</span></button>`; this.go = san; },
  move(m) { push(m.san); this.show(); },
  pick(d) { if (d.san) { push(d.san); this.show(); } },
  back() { if (!S.moves.length) return; S.moves.pop(); this.show(); },
  fwd() { if (turn(curFen()) === ME && this.go) { const s = this.go; this.go = null; try { push(s); } catch { return; } this.show(); } }, last() { }
};

/* ---------------- Modes and controls ---------------- */
const MODES = { learn, bot, puzzle, ask };
function markMode() { document.querySelectorAll('.modes button').forEach(b => { b.classList.toggle('on', b.dataset.mode === S.mode); b.setAttribute('aria-pressed', b.dataset.mode === S.mode); }); }
function setMode(m) { S.mode = m; store.set('op:mode', m); markMode(); S.moves = []; $('list').scrollTop = 0; MODES[m].open(); }
document.querySelectorAll('.modes button').forEach(b => { b.onclick = () => setMode(b.dataset.mode); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) MODES[S.mode].pick?.(b.dataset); });
$('bPrev').onclick = () => MODES[S.mode].back();
$('bNext').onclick = () => MODES[S.mode].fwd();
$('bEnd').onclick = () => MODES[S.mode].last();
$('bStart').onclick = () => { if (S.mode === 'ask') ask.begin(); else if (S.mode === 'puzzle') puzzle.start(Z.p); else if (S.mode === 'learn') learn.start(L.v, L.test); else bot.start(); };
$('bFlip').onclick = () => { S.flip = !S.flip; renderBoard(); };
addEventListener('keydown', e => {
  if (/input|textarea|select/i.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); MODES[S.mode].back(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); MODES[S.mode].fwd(); }
});
function setPersona(p) { store.set('persona', p); $('pHype').classList.toggle('on', p === 'hype'); $('pTeach').classList.toggle('on', p === 'teacher'); }
$('pHype').onclick = () => setPersona('hype');
$('pTeach').onclick = () => setPersona('teacher');

/* ---------------- Opening library ---------------- */
function renderLibrary() {
  const lv = LEVELS.find(l => l[0] === OP.level)[1];
  $('libNow').textContent = OP.name; $('libMeta').textContent = `${lv} · you play ${YOU}`;
  $('libGrid').innerHTML = LEVELS.map(([id, name, sub]) => `<div class="lvl"><h2>${name}</h2><p class="small mute">${sub}</p>${LIBRARY.filter(o => o.level === id).map(o => {
    const pr = progress(o), n = o.lines.filter(v => !v.mini), got = n.reduce((a, v) => a + (pr.stars[v.id] || 0), 0);
    return `<button class="ocard${o === OP ? ' on' : ''}" data-op="${o.id}"><i class="side ${o.color}" title="You play ${NAMES[o.color]}"></i><span><b>${esc(o.name)}</b><span class="small mute">You play ${NAMES[o.color]} · ${n.length} variations</span></span><span class="small stars">★ ${got}/${n.length * 3}</span></button>`;
  }).join('')}</div>`).join('');
}
$('libGrid').addEventListener('click', e => {
  const id = e.target.closest('[data-op]')?.dataset.op; if (!id) return;
  pick(LIBRARY.find(o => o.id === id)); S.flip = false; $('lib').open = false;
  renderLibrary(); setMode(S.mode); renderMine(); scrollTo({ top: 0 });
});

/* ---------------- Your own games in this opening ---------------- */
let games = null, gamesErr = '';
async function loadGames() {
  try {
    const r = await fetch(`https://lichess.org/api/games/user/${USER}?max=100&clocks=false&evals=false&opening=true`, { headers: { Accept: 'application/x-chess-pgn' } });
    if (!r.ok) throw new Error('Lichess answered ' + r.status);
    games = [];
    for (const pgn of (await r.text()).replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/)) {
      if (!pgn.trim().startsWith('[')) continue;
      const c = new Chess(); try { c.loadPgn(pgn.trim()); } catch { continue; }
      const h = c.header(); if ((h.Variant && h.Variant !== 'Standard') || h.FEN) continue;
      games.push({ h, ms: c.history({ verbose: true }), color: (h.White || '').toLowerCase() === USER ? 'w' : 'b', id: (h.Site || '').split('/').pop() });
    }
  } catch (e) { gamesErr = e.message; }
  renderMine();
}
const isMine = g => g.color === ME && (OP.id === 'london'
  ? g.ms[0]?.san === 'd4' && g.ms.slice(0, 10).some(m => m.san === 'Bf4' && m.color === 'w')
  : OP.sig.split(' ').every((s, i) => g.ms[i]?.san === s));
function renderMine() {
  const box = $('mine'); $('mineTitle').textContent = `Your games: ${OP.name}`; box.className = 'mute small';
  if (gamesErr) { box.textContent = 'Could not load your games from Lichess: ' + gamesErr; return; }
  if (!games) { box.textContent = 'Checking your recent games on Lichess…'; return; }
  const known = store.get('pgns', '') || '';
  const out = games.filter(isMine).map(({ h, ms, id }) => {
    let note = 'You followed the plan all the way.', at = null;
    for (let i = 0; i < ms.length; i++) {
      const b = bookAt(ms[i].before); if (!b) break;
      if (b.has(ms[i].san) || bookAt(ms[i].after)) continue;
      const n = Math.floor(i / 2) + 1, sans = ms.map(m => m.san);
      if (ms[i].color === ME) { note = `Move ${n}: you played ${ms[i].san}. The plan is ${[...b.keys()][0]}.`; at = sans.slice(0, i); }
      else { note = `Good so far. ${THEM} surprised you on move ${n} with ${ms[i].san}.`; at = sans.slice(0, i + 1); }
      break;
    }
    const won = h.Result === (ME === 'w' ? '1-0' : '0-1'), lost = h.Result === (ME === 'w' ? '0-1' : '1-0');
    return { id, opp: ME === 'w' ? h.Black : h.White, res: won ? ['Won', 'W'] : lost ? ['Lost', 'L'] : ['Draw', 'D'], note, at, rev: known.includes(id) };
  });
  if (!out.length) { box.textContent = `None of your last ${games.length} games used this opening. Play one on Lichess and it will show up here with the exact move where you left the plan.`; return; }
  box.className = '';
  box.innerHTML = out.slice(0, 8).map((g, i) => `<div class="grow"><div><b>vs ${esc(g.opp)}</b> <span class="res ${g.res[1]}">${g.res[0]}</span><div class="small mute">${esc(g.note)}</div></div>${g.at ? `<button data-g="${i}">See the answer</button>` : ''}${g.rev ? `<a class="linkbtn" href="index.html#${esc(g.id)}">Review</a>` : ''}</div>`).join('');
  box.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { ask.at(out[+b.dataset.g].at); $('title').scrollIntoView({ block: 'start' }); }; });
}

pick(LIBRARY.find(o => o.id === store.get('op:cur', '')) || LIBRARY[0]);
$('lib').open = !store.get('op:seen', false); store.set('op:seen', true);
renderLibrary(); renderMine();
setPersona(persona());
initVoice();
onReplay(() => speak(S.last + (S.tip ? ' ' + S.tip : '')));
finishConnect().then(() => { setMode(MODES[S.mode] ? S.mode : 'learn'); });
loadGames();
