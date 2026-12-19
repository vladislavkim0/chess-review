import { Chess } from './lib/chess.js';

const $ = s => document.getElementById(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
};

/* ---------------- Engine ---------------- */
class Engine {
  constructor() { this.cur = null; this.q = null; this.kind = ''; this.ready = this.boot(); }
  async boot() {
    for (const f of ['sf/stockfish.js', 'sf/stockfish.asm.js']) {
      let w;
      try {
        w = new Worker(f);
        const ok = await new Promise(res => {
          const t = setTimeout(() => res(false), f.includes('asm') ? 25000 : 9000);
          w.onerror = () => { clearTimeout(t); res(false); };
          w.onmessage = e => { if (String(e.data).startsWith('uciok')) { clearTimeout(t); res(true); } };
          w.postMessage('uci');
        });
        if (ok) {
          this.w = w; this.kind = f.includes('asm') ? 'asm.js' : 'WASM';
          w.onmessage = e => this.onLine(String(e.data));
          w.postMessage('setoption name Hash value 32');
          w.postMessage('isready');
          return true;
        }
        w.terminate();
      } catch { try { w?.terminate(); } catch { } }
    }
    return false;
  }
  run(fen, { depth = 12, multipv = 1, onInfo } = {}) {
    return new Promise(resolve => {
      const job = { fen, depth, multipv, onInfo, resolve, lines: [] };
      if (this.cur) { if (this.q) this.q.resolve(null); this.q = job; this.w.postMessage('stop'); }
      else this.start(job);
    });
  }
  start(job) {
    this.cur = job;
    this.w.postMessage('setoption name MultiPV value ' + job.multipv);
    this.w.postMessage('position fen ' + job.fen);
    this.w.postMessage('go depth ' + job.depth);
  }
  onLine(line) {
    const j = this.cur; if (!j) return;
    if (line.startsWith('info') && line.includes(' pv ') && line.includes(' score ')) {
      const d = +(/ depth (\d+)/.exec(line)?.[1] || 0);
      const k = +(/ multipv (\d+)/.exec(line)?.[1] || 1);
      const cp = / score cp (-?\d+)/.exec(line), mt = / score mate (-?\d+)/.exec(line);
      const pv = line.split(' pv ')[1].trim().split(/\s+/);
      const stmW = j.fen.split(' ')[1] === 'w';
      let s = cp ? +cp[1] : null, m = mt ? +mt[1] : null;
      if (!stmW) { if (s !== null) s = -s; if (m !== null) m = -m; }
      j.lines[k - 1] = { depth: d, cp: s, mate: m, pv };
      if (j.onInfo && k === j.multipv) j.onInfo(j.lines);
    } else if (line.startsWith('bestmove')) {
      this.cur = null;
      j.resolve(j.lines.filter(Boolean));
      if (this.q) { const n = this.q; this.q = null; this.start(n); }
    }
  }
}
const engine = new Engine();

/* ---------------- Helpers ---------------- */
const score = e => e.mate !== null && e.mate !== undefined ? Math.sign(e.mate || 1) * (10000 - Math.abs(e.mate) * 10) : e.cp;
const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
const fmtEval = e => {
  if (!e) return '–';
  if (e.mate !== null && e.mate !== undefined) return (e.mate > 0 ? '+M' : e.mate < 0 ? '-M' : 'M') + Math.abs(e.mate);
  const v = e.cp / 100; return (v > 0 ? '+' : '') + v.toFixed(1);
};
const pvSan = (fen, pv, n = 8) => {
  const c = new Chess(fen), out = [];
  for (const u of (pv || []).slice(0, n)) { try { out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } }
  return out;
};
const lineText = (fen, sans) => {
  const p = fen.split(' '); let num = +p[5], w = p[1] === 'w', s = '';
  sans.forEach((m, i) => { if (w) s += num + '. ' + m + ' '; else { s += (i === 0 ? num + '… ' : '') + m + ' '; num++; } w = !w; });
  return s.trim();
};
const LABEL = { best: 'Best', good: 'Good', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder' };
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const NAME = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' };
function pieceList(fen) {
  const c = new Chess(fen), o = { w: [], b: [] };
  c.board().flat().filter(Boolean).forEach(p => o[p.color].push((p.type === 'p' ? '' : p.type.toUpperCase()) + p.square));
  return `White: ${o.w.join(', ')}. Black: ${o.b.join(', ')}.`;
}

/* ---------------- Games ---------------- */
const S = { games: [], g: null, ply: 0, var: null, sel: null, flip: false, retry: null, persona: store.get('persona', 'hype'), chats: {}, analyzing: false, token: 0, live: null };

function parsePGNs(text, user) {
  const chunks = text.replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/).map(s => s.trim()).filter(s => s.startsWith('['));
  const out = [];
  for (const pgn of chunks) {
    try {
      const c = new Chess(); c.loadPgn(pgn);
      const h = c.header();
      if (h.Variant && h.Variant !== 'Standard') continue;
      if (h.SetUp === '1' || h.FEN) continue;
      const moves = c.history({ verbose: true });
      if (!moves.length) continue;
      const u = (user || '').toLowerCase();
      const my = (h.Black || '').toLowerCase() === u ? 'b' : 'w';
      const id = (h.Site || '').split('/').pop() || ('g' + hash(pgn));
      out.push({ id, pgn, h, my, moves, fens: [moves[0].before, ...moves.map(m => m.after)], });
    } catch { }
  }
  return out;
}
function hash(s) { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }

function resultFor(g) {
  const r = g.h.Result;
  if (r === '1/2-1/2') return 'D';
  if (r === '1-0') return g.my === 'w' ? 'W' : 'L';
  if (r === '0-1') return g.my === 'b' ? 'W' : 'L';
  return 'D';
}
function renderGames() {
  $('gCount').textContent = S.games.length ? `${S.games.length} game${S.games.length > 1 ? 's' : ''}` : '';
  $('games').innerHTML = S.games.map((g, i) => {
    const opp = g.my === 'w' ? g.h.Black : g.h.White, r = resultFor(g);
    const an = store.get('ev:' + g.id, null) ? '✓ analyzed' : '';
    return `<button class="gcard${S.g === g ? ' on' : ''}" data-i="${i}">
      <span class="small mute">${g.my === 'w' ? '♔ White' : '♚ Black'} · ${esc((g.h.UTCDate || g.h.Date || '').replace(/\./g, '-'))}</span>
      <b>vs ${esc(opp || '?')}</b>
      <span class="small">${esc(g.h.Opening || g.h.ECO || 'Unknown opening')}</span>
      <span class="small"><span class="res ${r}">${{ W: 'Won', L: 'Lost', D: 'Draw' }[r]}</span> · ${Math.ceil(g.moves.length / 2)} moves <span class="mute">${an}</span></span>
    </button>`;
  }).join('');
}

/* ---------------- Analysis ---------------- */
async function analyze(g) {
  const cached = store.get('ev:' + g.id, null);
  if (cached && cached.length === g.fens.length) { g.ev = cached; classify(g); return; }
  const tok = ++S.token; S.analyzing = true;
  const okE = await engine.ready;
  if (!okE) { $('engStat').textContent = 'The engine could not start in this browser.'; S.analyzing = false; return; }
  const depth = engine.kind === 'WASM' ? 13 : 10;
  g.ev = [];
  for (let i = 0; i < g.fens.length; i++) {
    if (tok !== S.token) return;
    const fen = g.fens[i], c = new Chess(fen);
    let e;
    if (c.isCheckmate()) e = { cp: null, mate: 0, best: null, pv: [], term: c.turn() === 'w' ? -1 : 1 };
    else if (c.isGameOver()) e = { cp: 0, mate: null, best: null, pv: [] };
    else {
      const res = await engine.run(fen, { depth, multipv: 1 });
      if (tok !== S.token) return;
      const l = res?.[0] || { cp: 0, mate: null, pv: [] };
      e = { cp: l.cp, mate: l.mate, best: l.pv[0], pv: l.pv.slice(0, 10) };
    }
    g.ev.push(e);
    $('engStat').textContent = `Stockfish (${engine.kind}) is analyzing your game: ${Math.round((i + 1) / g.fens.length * 100)}%`;
    if (i % 6 === 0) drawGraph();
  }
  S.analyzing = false;
  store.set('ev:' + g.id, g.ev);
  classify(g);
  renderGames(); render();
}
const evScore = e => e.term ? e.term * 10000 : score(e);
function classify(g) {
  g.cls = []; const drops = { w: [], b: [] };
  g.moves.forEach((m, i) => {
    const pov = v => m.color === 'w' ? v : -v;
    const before = winPct(pov(evScore(g.ev[i]))), after = winPct(pov(evScore(g.ev[i + 1])));
    const drop = Math.max(0, before - after);
    const uci = m.from + m.to + (m.promotion || '');
    const c = uci === g.ev[i].best || drop < 1 ? 'best' : drop >= 30 ? 'blunder' : drop >= 20 ? 'mistake' : drop >= 10 ? 'inaccuracy' : 'good';
    g.cls.push({ c, drop, before, after });
    drops[m.color].push(drop);
  });
  const acc = a => a.length ? Math.round(a.reduce((s, d) => s + Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669)), 0) / a.length) : 0;
  g.acc = { w: acc(drops.w), b: acc(drops.b) };
  $('engStat').textContent = `Stockfish (${engine.kind || 'ready'}) · analysis done. Try your own moves on the board.`;
}

/* ---------------- Board ---------------- */
const curFen = () => S.var ? S.var.fens.at(-1) : S.g.fens[S.ply];
function renderBoard() {
  const fen = curFen(), c = new Chess(fen), b = c.board();
  const orient = S.flip ? (S.g.my === 'w' ? 'b' : 'w') : S.g.my;
  let last = null;
  if (S.var && S.var.moves.length) last = S.var.moves.at(-1);
  else if (!S.var && S.ply > 0) last = S.g.moves[S.ply - 1];
  const tg = S.sel ? c.moves({ square: S.sel, verbose: true }).map(m => m.to) : [];
  const cells = [];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const rr = orient === 'w' ? r : 7 - r, ff = orient === 'w' ? f : 7 - f;
    const sq = 'abcdefgh'[ff] + (8 - rr), p = b[rr][ff];
    const cls = ['sq', (rr + ff) % 2 ? 'd' : 'l'];
    if (last && (last.from === sq || last.to === sq)) cls.push('last');
    if (S.sel === sq) cls.push('sel');
    if (tg.includes(sq)) cls.push('tgt');
    cells.push(`<div class="${cls.join(' ')}" data-sq="${sq}">${f === 0 ? `<span class="co r">${8 - rr}</span>` : ''}${r === 7 ? `<span class="co f">${'abcdefgh'[ff]}</span>` : ''}${p ? `<span class="p ${p.color}">${GLYPH[p.type]}\uFE0E</span>` : ''}</div>`);
  }
  cells.push('<svg id="arrows" viewBox="0 0 800 800"></svg>');
  $('board').innerHTML = cells.join('');
  S.orient = orient;
  const top = orient === 'w' ? 'b' : 'w', nm = col => col === 'w' ? `${S.g.h.White || 'White'}${S.g.h.WhiteElo ? ' (' + S.g.h.WhiteElo + ')' : ''}` : `${S.g.h.Black || 'Black'}${S.g.h.BlackElo ? ' (' + S.g.h.BlackElo + ')' : ''}`;
  $('topName').textContent = (top === 'w' ? '♔ ' : '♚ ') + nm(top);
  $('botName').textContent = (top === 'w' ? '♚ ' : '♔ ') + nm(top === 'w' ? 'b' : 'w') + (S.g.my === (top === 'w' ? 'b' : 'w') ? ' · you' : '');
}
function sqXY(sq) {
  let f = sq.charCodeAt(0) - 97, r = 8 - +sq[1];
  if (S.orient === 'b') { f = 7 - f; r = 7 - r; }
  return [f * 100 + 50, r * 100 + 50];
}
function arrows(list) {
  const svg = document.getElementById('arrows'); if (!svg) return;
  svg.innerHTML = list.map(({ from, to, color }) => {
    const [x1, y1] = sqXY(from), [x2, y2] = sqXY(to), a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1) - 30;
    const ex = x1 + Math.cos(a) * L, ey = y1 + Math.sin(a) * L;
    const h = 34, p1 = [ex + Math.cos(a) * 30, ey + Math.sin(a) * 30], p2 = [ex + Math.cos(a + 2.3) * h, ey + Math.sin(a + 2.3) * h], p3 = [ex + Math.cos(a - 2.3) * h, ey + Math.sin(a - 2.3) * h];
    return `<g opacity=".82"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="20" stroke-linecap="round"/><polygon points="${p1} ${p2} ${p3}" fill="${color}"/></g>`;
  }).join('');
}
function setEvalBar(e) {
  if (!e) { $('evalfill').style.height = '50%'; $('evaltxt').textContent = ''; return; }
  const w = winPct(evScore(e));
  const pct = S.orient === 'b' ? 100 - w : w;
  $('evalfill').style.height = pct + '%';
  $('evaltxt').textContent = e.term ? '#' : fmtEval(e);
  $('evalbar').style.transform = S.orient === 'b' ? 'rotate(180deg)' : '';
  $('evaltxt').style.transform = S.orient === 'b' ? 'rotate(180deg)' : '';
}

/* ---------------- Rendering ---------------- */
function render() {
  if (!S.g) return;
  renderBoard();
  renderSummary();
  renderMoment();
  renderMoves();
  drawGraph();
  $('varBar').classList.toggle('on', !!S.var);
  if (S.var) $('varTxt').textContent = 'Your line: ' + (lineText(S.var.fens[0], S.var.moves.map(m => m.san)) || '(move a piece)');
  const g = S.g;
  if (!S.var && g.ev?.[S.ply]) setEvalBar(g.ev[S.ply]);
  liveLines();
  coachTalk();
}
function renderSummary() {
  const g = S.g, me = g.my, op = me === 'w' ? 'b' : 'w';
  $('sumTitle').textContent = `${g.h.White || 'White'} vs ${g.h.Black || 'Black'} · ${g.h.Result || ''}`;
  if (!g.cls) { $('accMe').textContent = '…'; $('accOpp').textContent = '…'; $('counts').innerHTML = ''; return; }
  $('accMe').textContent = g.acc[me] + '%'; $('accOpp').textContent = g.acc[op] + '%';
  const mine = g.cls.filter((c, i) => g.moves[i].color === me);
  $('counts').innerHTML = ['blunder', 'mistake', 'inaccuracy', 'best'].map(k => `<span><i class="c-${k}"></i>${mine.filter(c => c.c === k).length} ${{ blunder: 'blunders', mistake: 'mistakes', inaccuracy: 'inaccuracies', best: 'best moves' }[k]}</span>`).join('');
  const keys = g.cls.map((c, i) => ({ ...c, i })).filter(c => g.moves[c.i].color === me && (c.c === 'blunder' || c.c === 'mistake' || c.c === 'inaccuracy')).sort((a, b) => b.drop - a.drop).slice(0, 6).sort((a, b) => a.i - b.i);
  $('keys').innerHTML = keys.length ? keys.map(k => `<button data-k="${k.i}"><span class="badge c-${k.c}" style="padding:0 7px">${k.c === 'blunder' ? '??' : k.c === 'mistake' ? '?' : '?!'}</span> Move ${Math.floor(k.i / 2) + 1}: ${esc(g.moves[k.i].san)}</button>`).join('') : '<span class="small">No big mistakes in this game. Nice!</span>';
}
function moveTitle(i) { const m = S.g.moves[i]; return `${Math.floor(i / 2) + 1}${m.color === 'w' ? '.' : '…'} ${m.san}`; }
function renderMoment() {
  const g = S.g, body = $('momentBody'), btns = $('momentBtns');
  btns.innerHTML = '';
  if (S.retry) { renderRetry(); return; }
  if (S.var) { body.innerHTML = 'You are exploring a line of your own. The engine lines below update with every move. Press <b>Back to the game</b> to return.'; return; }
  if (S.ply === 0) { body.textContent = 'Starting position. Press ▶ to step through the moves, or tap a key moment.'; arrows([]); return; }
  const i = S.ply - 1, m = g.moves[i], you = m.color === g.my;
  if (!g.cls) { body.innerHTML = `<b>${esc(moveTitle(i))}</b> <span class="mute">(analysis running…)</span>`; arrows([]); return; }
  const c = g.cls[i], ev0 = g.ev[i];
  const bestSan = ev0.best ? pvSan(g.fens[i], [ev0.best])[0] : null;
  const who = you ? 'You' : 'Your opponent';
  let txt = `<p><span class="badge c-${c.c}">${LABEL[c.c]}</span> <b style="margin-left:6px">${esc(moveTitle(i))}</b> <span class="mute small">by ${who.toLowerCase()}</span></p>`;
  const chance = `${who === 'You' ? 'Your' : 'Their'} winning chances went from ${Math.round(c.before)}% to ${Math.round(c.after)}%.`;
  if (c.c === 'best') txt += `<p>${who} found the engine's top choice${c.drop < 1 && m.from + m.to !== ev0.best ? ' (or one just as good)' : ''}. ${chance}</p>`;
  else txt += `<p>${chance} The engine preferred <b>${esc(bestSan || '?')}</b>.</p>`;
  body.innerHTML = txt;
  const arr = [{ from: m.from, to: m.to, color: c.c === 'best' || c.c === 'good' ? '#1f9d63' : '#e0362c' }];
  arrows(arr);
  if (c.c !== 'best' && c.c !== 'good') {
    btns.innerHTML = `${you ? '<button class="pri" id="tryBtn">Find the better move</button>' : ''}<button id="showBest">Show the best move</button><button id="explain2">Ask Claude about it</button>`;
    $('showBest').onclick = () => showBest(i);
    if (you) $('tryBtn').onclick = () => startRetry(i);
    $('explain2').onclick = askClaudeMove;
  }
}
function renderMoves() {
  const g = S.g; let h = '';
  for (let i = 0; i < g.moves.length; i += 2) {
    h += `<span class="n">${i / 2 + 1}.</span>` + [i, i + 1].map(j => {
      if (j >= g.moves.length) return '<span></span>';
      const c = g.cls?.[j]?.c;
      return `<span class="mv${!S.var && S.ply === j + 1 ? ' on' : ''}" data-ply="${j + 1}">${c && c !== 'best' && c !== 'good' ? `<i class="dot c-${c}"></i>` : ''}${esc(g.moves[j].san)}</span>`;
    }).join('');
  }
  $('moves').innerHTML = h;
  const box = $('moves'), on = box.querySelector('.on');
  if (on) {
    const top = on.offsetTop - box.offsetTop, bot = top + on.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top - 4;
    else if (bot > box.scrollTop + box.clientHeight) box.scrollTop = bot - box.clientHeight + 4;
  }
}
function drawGraph() {
  const svg = $('graph'), g = S.g; if (!g) return;
  const W = svg.clientWidth || 500, H = 70; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!g.ev?.length) { svg.innerHTML = `<text x="10" y="40" font-size="13" fill="currentColor" opacity=".6">Evaluation graph appears as the engine works…</text>`; return; }
  const n = g.fens.length - 1 || 1, xs = i => i / n * W;
  const pts = g.ev.map((e, i) => [xs(i), H - winPct(evScore(e)) / 100 * H]);
  const area = `M0,${H} ` + pts.map(p => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ` L${pts.at(-1)[0]},${H} Z`;
  const dots = g.cls ? g.cls.map((c, i) => c.c === 'blunder' || c.c === 'mistake' ? `<circle cx="${xs(i + 1)}" cy="${pts[i + 1][1]}" r="3.5" fill="var(--${c.c === 'blunder' ? 'blun' : 'mist'})"/>` : '').join('') : '';
  svg.innerHTML = `<rect width="${W}" height="${H}" fill="#3a3a3a"/><path d="${area}" fill="#f2f2f2"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="#888" stroke-dasharray="3 3"/>${dots}<line x1="${xs(S.ply)}" x2="${xs(S.ply)}" y1="0" y2="${H}" stroke="var(--acc)" stroke-width="2"/>`;
}

/* ---------------- Live engine lines ---------------- */
let liveT;
function liveLines() {
  clearTimeout(liveT);
  liveT = setTimeout(async () => {
    if (!S.g || S.analyzing || S.retry) { if (S.analyzing) $('lines').textContent = 'Available when the game analysis finishes.'; return; }
    if (!(await engine.ready)) return;
    const fen = curFen(), c = new Chess(fen);
    if (c.isGameOver()) { $('lines').textContent = c.isCheckmate() ? 'Checkmate.' : 'Game over.'; return; }
    const depth = engine.kind === 'WASM' ? 16 : 12;
    S.live = fen;
    const draw = lines => {
      if (S.live !== fen) return;
      $('lineDepth').textContent = lines[0] ? `· depth ${lines[0].depth}` : '';
      $('lines').innerHTML = lines.filter(Boolean).map((l, k) => `<div data-u="${esc(l.pv[0])}"><b>${esc(fmtEval(l))}</b><span>${esc(lineText(fen, pvSan(fen, l.pv, 8)))}</span></div>`).join('');
      if (S.var) setEvalBar(lines[0]);
      if (S.var && lines[0]) arrows([{ from: lines[0].pv[0].slice(0, 2), to: lines[0].pv[0].slice(2, 4), color: '#1f6feb' }]);
    };
    const res = await engine.run(fen, { depth, multipv: 3, onInfo: draw });
    if (res) draw(res);
  }, 180);
}

/* ---------------- Interaction ---------------- */
function go(ply) {
  if (!S.g) return;
  S.var = null; S.sel = null; S.retry = null;
  S.ply = Math.max(0, Math.min(S.g.fens.length - 1, ply));
  render();
}
function tryMove(from, to) {
  const fen = curFen(), c = new Chess(fen);
  let m; try { m = c.move({ from, to, promotion: 'q' }); } catch { return false; }
  if (S.retry) { checkRetry(m, c.fen()); return true; }
  if (!S.var) {
    const gm = S.g.moves[S.ply];
    if (gm && gm.from === m.from && gm.to === m.to) { go(S.ply + 1); return true; }
    S.var = { base: S.ply, fens: [fen], moves: [] };
  }
  S.var.fens.push(c.fen()); S.var.moves.push(m);
  S.sel = null; render(); return true;
}
$('board').addEventListener('click', e => {
  const sq = e.target.closest('.sq')?.dataset.sq; if (!sq || !S.g) return;
  const c = new Chess(curFen()), p = c.get(sq);
  if (S.sel && S.sel !== sq && tryMove(S.sel, sq)) return;
  S.sel = p && p.color === c.turn() && S.sel !== sq ? sq : null;
  renderBoard(); if (!S.sel) renderMoment();
});
function back() {
  if (S.retry) { S.retry = null; render(); return; }
  if (S.var) { if (S.var.moves.length > 1) { S.var.moves.pop(); S.var.fens.pop(); render(); } else go(S.var.base); return; }
  go(S.ply - 1);
}
$('bStart').onclick = () => go(0);
$('bPrev').onclick = back;
$('bNext').onclick = () => { if (!S.var) go(S.ply + 1); };
$('bEnd').onclick = () => go(S.g.fens.length);
$('bFlip').onclick = () => { S.flip = !S.flip; render(); };
$('varBack').onclick = () => go(S.var ? S.var.base : S.ply);
addEventListener('keydown', e => {
  if (/input|textarea/i.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); if (!S.var) go(S.ply + 1); }
});
$('moves').addEventListener('click', e => { const p = e.target.closest('[data-ply]')?.dataset.ply; if (p) go(+p); });
$('keys').addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { go(+k + 1); } });
$('lines').addEventListener('click', e => { const u = e.target.closest('[data-u]')?.dataset.u; if (u) tryMove(u.slice(0, 2), u.slice(2, 4)); });
$('graph').addEventListener('click', e => { if (!S.g) return; const r = e.currentTarget.getBoundingClientRect(); go(Math.round((e.clientX - r.left) / r.width * (S.g.fens.length - 1))); });
$('games').addEventListener('click', e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i !== undefined) openGame(S.games[+i]); });
new ResizeObserver(() => drawGraph()).observe($('graph'));

function showBest(i) {
  const g = S.g, e = g.ev[i];
  S.retry = null; S.ply = i; S.var = { base: i, fens: [g.fens[i]], moves: [] };
  const sans = pvSan(g.fens[i], e.pv, 6);
  const c = new Chess(g.fens[i]);
  try { const m = c.move({ from: e.best.slice(0, 2), to: e.best.slice(2, 4), promotion: e.best[4] }); S.var.fens.push(c.fen()); S.var.moves.push(m); } catch { }
  render();
  $('momentBody').innerHTML = `<p>Instead of <b>${esc(g.moves[i].san)}</b>, the engine plays <b>${esc(sans[0] || '?')}</b>. Its main line: <span style="font-family:ui-monospace,monospace">${esc(lineText(g.fens[i], sans))}</span></p><p class="small mute">Keep moving pieces to test other replies, or ask the coach why this works.</p>`;
}

/* ---------------- Retry: find the better move ---------------- */
function startRetry(i) {
  S.var = null; S.sel = null; S.ply = i; S.retry = { i, tries: 0 };
  render();
}
function renderRetry() {
  const g = S.g, r = S.retry, m = g.moves[r.i];
  $('momentBody').innerHTML = `<p><b>Your turn.</b> In the game you played <b>${esc(m.san)}</b>, a ${LABEL[g.cls[r.i].c].toLowerCase()}. Find a better move for ${m.color === 'w' ? 'White' : 'Black'} on the board.</p>${r.msg ? `<p>${r.msg}</p>` : ''}`;
  $('momentBtns').innerHTML = `<button id="hintBtn">Hint</button><button id="giveUp">Show me</button><button id="rDone">Back</button>`;
  $('hintBtn').onclick = () => { const b = g.ev[r.i].best; const p = new Chess(g.fens[r.i]).get(b.slice(0, 2)); r.msg = `Hint: move your <b>${NAME[p.type].toLowerCase()}</b>. It's highlighted.`; S.sel = b.slice(0, 2); renderBoard(); renderRetry(); };
  $('giveUp').onclick = () => showBest(r.i);
  $('rDone').onclick = () => go(r.i + 1);
  $('lines').textContent = 'Hidden while you search for the move.';
  arrows([]);
}
async function checkRetry(m, fenAfter) {
  const g = S.g, r = S.retry, uci = m.from + m.to + (m.promotion || '');
  r.tries++; S.sel = null;
  if (uci === g.ev[r.i].best) { r.msg = '✅ <b>That\'s the engine\'s top move!</b> Great find.'; renderRetry(); showWin(m); return; }
  r.msg = 'Checking…'; renderRetry();
  const res = await engine.run(fenAfter, { depth: engine.kind === 'WASM' ? 12 : 10 });
  const e = res?.[0]; if (!e || !S.retry) return;
  const pov = v => m.color === 'w' ? v : -v;
  const after = winPct(pov(score(e))), best = g.cls[r.i].before;
  if (best - after < 6) { r.msg = `✅ <b>${esc(m.san)} works too!</b> Almost as good as the engine's choice.`; showWin(m); }
  else if (after > g.cls[r.i].after + 5) r.msg = `Better than the game move, but there's something stronger. Try again${r.tries >= 2 ? ', or take a hint' : ''}.`;
  else r.msg = `❌ ${esc(m.san)} isn't it. Look for what your opponent is threatening, or what you can attack. Try again.`;
  renderRetry();
}
function showWin(m) { arrows([{ from: m.from, to: m.to, color: '#1f9d63' }]); }

/* ---------------- Coach (talks after every move) ---------------- */
const USER = 'whereisvlad';
const pick = (arr, i) => arr[Math.abs(i) % arr.length];
const OPEN = {
  hype: {
    best: ['CLASSIC. That move is going platinum.', 'Now THAT is genius-level production.', 'Studio quality. No notes. Frame it.', 'Hall of fame move, and I said what I said.', 'Somebody call the museum, we have a masterpiece.', 'That move came with its own spotlight.', 'Engine nodded. I nodded. The whole building nodded.', 'Clean. Crisp. Expensive. That move costs extra.', 'You did not play that move, you RELEASED it.', 'I would put that move on a billboard in Times Square.'],
    good: ['Solid track. Not the single, but it slaps.', 'Respectable. The vibes remain intact.', 'Clean. That one stays on the album.', 'Not a hit, not a miss. A bonus track.', 'Good move. Quiet, professional, like a session drummer.', 'Smooth. Keep that energy rolling.', 'That move pays the rent. Love to see it.'],
    inaccuracy: ['Hmm. Slightly off-key.', 'That note was a little flat, my friend.', 'Close, but the mix is muddy.', 'You hummed the melody but forgot the words.', 'Not a disaster. More like a demo version.', 'Little wobble there. The crowd noticed, but they forgive you.', 'Eh. That move needs one more take.'],
    mistake: ['Whoa, whoa, WHOA. Somebody stop the recording.', 'That one is getting cut from the album.', 'The crowd went quiet. You could hear a pawn drop.', 'Record scratch. Freeze frame. How did we get here?', 'That move tripped over the mic cable.', 'I need you to look me in the eyes and explain that move.', 'The label just called. They are concerned.'],
    blunder: ['NO. We are NOT releasing this one.', 'That move just leaked to the internet and everybody hates it.', 'I need to sit down. That was a DISASTER track.', 'Somebody unplug the speakers, I cannot listen to this.', 'That move set the studio on fire. Literally on fire.', 'My producer instincts are screaming. SCREAMING.', 'Delete it. Delete the file. Delete the backup of the file.', 'That is the chess equivalent of singing the wrong song at your own concert.', 'I have seen a lot of things in this industry. Not this. Never this.'],
    oppGood: ['Your opponent is cooking too. Respect the competition.', 'They played a real move there. Stay locked in.', 'Opponent is on the beat. Our turn next.', 'Decent verse from the other side.', 'They are not here to play around, I see.', 'Okay, the rival label brought some heat.', 'Fine. They can play. So can we.'],
    oppBad: ['Your opponent just dropped a FLOP. Time to cash in!', 'They slipped! The stage is YOURS.', 'Opponent fumbled the beat. Punish it!', 'Oh, they messed up. I smell a comeback album.', 'The other side just tripped on stage. Go get that spotlight.', 'That was a gift. Unwrap it immediately.', 'They left the door wide open. Walk in like you own the place.']
  },
  teacher: {
    best: ['Excellent, that is the top engine move.', 'Very good. That is exactly what the engine wanted.', 'Great move. Textbook.', 'Lovely. A grandmaster would nod at that one.', 'Spot on. Give yourself a gold star.'],
    good: ['Good move. Nothing wrong with it.', 'A fine, solid move.', 'Reasonable choice, well done.', 'Sensible. Not flashy, but sound.'],
    inaccuracy: ['A small inaccuracy.', 'Not bad, but there was something a bit better.', 'Close! Just slightly off.', 'A little imprecise, nothing tragic.'],
    mistake: ['That is a mistake.', 'This move gives away part of your advantage.', 'Hmm, let us look at this one together.', 'Not quite. This one has a problem.'],
    blunder: ['That is a blunder: it changes the game a lot.', 'Ouch, that is a serious error.', 'Deep breath. This one is a big one, but it is very learnable.', 'That is the kind of move we all make once. Let us make sure it is only once.'],
    oppGood: ['Your opponent played well here.', 'A good move by your opponent.', 'A sensible move from your opponent.'],
    oppBad: ['Your opponent made an error here.', 'Your opponent slipped. Can you punish it?', 'Here is a chance for you. Your opponent just erred.']
  }
};
const SITU = {
  hype: {
    mate: ['CHECKMATE. Drop the mic. Leave the building. Do not look back.', 'Game over. Roll the credits. Cue the confetti.', 'That is a CHECKMATE, baby. Sold-out stadium, standing ovation.'],
    castle: ['Castling! King goes to the VIP lounge. Security on the door.', 'King tucked away like a celebrity in a private booth.', 'Castled. The king is safe and sipping lemonade.'],
    queenTake: ['You took the QUEEN. The biggest feature on the whole album!', 'Queen captured. That is a headliner leaving the tour.'],
    check: ['Check! Knock knock, your majesty.', 'Check. The king just got a very rude wake-up call.', 'Check! Make that king sweat.'],
    missedMate: ['Hold up. There was a CHECKMATE right there and we walked past it like it was a parking meter.', 'You had the knockout punch and decided to shadowbox instead.'],
    allowMate: ['Uh oh. You just handed them the keys to checkmate.', 'That move rolled out a red carpet straight to your king.'],
    queenLoss: ['You left the QUEEN out in the rain. Somebody get her an umbrella!', 'The queen is HANGING. That is your lead singer, my friend!']
  },
  teacher: {
    mate: ['Checkmate. Well played!', 'And that is checkmate. Nicely finished.'],
    castle: ['Castling is a great habit: king safe, rook active.', 'Good, your king is safe now.'],
    queenTake: ['You won the queen, the most powerful piece.'],
    check: ['A check, forcing your opponent to respond.'],
    missedMate: ['There was a checkmate available here. Let us find it.'],
    allowMate: ['Careful: this allows a forced checkmate.'],
    queenLoss: ['Your queen can be captured after this.']
  }
};
const TIP = {
  hang: 'Before every move, ask: is the piece I am moving safe there?',
  allowTake: 'Before you move, check what your opponent can capture afterwards.',
  allowMate: 'Always check your king\'s safety before attacking.',
  allowCheck: 'Watch out for checks your opponent can give after your move.',
  missWin: 'Every move, scan for checks, captures and threats, in that order.',
  missMate: 'When the enemy king is exposed, look for checks first. One might be mate!',
  queenEarly: 'In the opening, develop knights and bishops before bringing out the queen.',
  general: 'Compare two or three candidate moves before you commit.'
};
function sanWords(s) {
  return String(s).replace(/O-O-O/g, 'castles long').replace(/O-O/g, 'castles')
    .replace(/([KQRBN])([a-h]?[1-8]?)x/g, (m, p) => ({ K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' }[p]) + ' takes ')
    .replace(/\b([a-h])x/g, '$1 pawn takes ')
    .replace(/\b([KQRBN])(?=[a-h])/g, p => ({ K: 'king ', Q: 'queen ', R: 'rook ', B: 'bishop ', N: 'knight ' }[p]))
    .replace(/=([QRBN])/g, (m, p) => ' promotes to ' + ({ Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' }[p]))
    .replace(/#/g, ', checkmate').replace(/\+/g, ', check');
}
function tryApply(fen, uci) {
  if (!uci) return null;
  const c = new Chess(fen);
  try { const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); return { m, c }; } catch { return null; }
}
function explain(i) {
  const g = S.g, m = g.moves[i], you = m.color === g.my, P = OPEN[S.persona];
  const c = g.cls?.[i], e0 = g.ev?.[i], e1 = g.ev?.[i + 1];
  const opp = m.color === 'w' ? 'b' : 'w';
  const parts = []; let tip = null;
  // what the move does
  const what = [];
  if (m.flags.includes('k') || m.flags.includes('q')) what.push('castling to tuck the king away safely');
  else if (m.captured) what.push(`capturing a ${NAME[m.captured].toLowerCase()} on ${m.to}`);
  else if ((m.piece === 'n' || m.piece === 'b') && i < 20 && /[18]/.test(m.from[1])) what.push(`developing the ${NAME[m.piece].toLowerCase()} toward the center`);
  else if (m.piece === 'p' && i < 8 && /[de]/.test(m.to[0])) what.push('grabbing space in the center');
  if (m.promotion) what.push(`promoting to a ${NAME[m.promotion].toLowerCase()}`);
  if (m.san.includes('#')) what.push('delivering CHECKMATE');
  else if (m.san.includes('+')) what.push('giving check');
  const did = what.length ? `${m.san}, ${what.join(' and ')}.` : '';
  if (!c) return { text: `${moveTitle(i)}. ${did} (Analysis still running…)`, tip: null };
  const bm = tryApply(g.fens[i], e0.best), rp = tryApply(g.fens[i + 1], e1?.pv?.[0]);
  const bad = c.c === 'inaccuracy' || c.c === 'mistake' || c.c === 'blunder';
  if (!you) {
    if (m.san.includes('#')) return { text: S.persona === 'hype' ? 'They checkmated us. Every legend has a flop era. We bounce back stronger.' : 'Your opponent delivered checkmate. Let\'s learn from it.', tip: null };
    parts.push(pick(bad ? P.oppBad : P.oppGood, Math.floor(i / 2)));
    parts.push(`They played ${did || m.san + '.'}`);
    if (bad && rp) { parts.push(`Your best answer now is ${rp.m.san}. Can you see why?`); tip = TIP.missWin; }
    else if (rp?.m.captured) parts.push(`Careful: they are threatening ideas like ${rp.m.san}.`);
    return { text: parts.join(' '), tip };
  }
  const X = SITU[S.persona], k = Math.floor(i / 2);
  if (m.san.includes('#')) { parts.push(pick(X.mate, k)); return { text: parts.join(' '), tip: null }; }
  parts.push(pick(P[c.c], k));
  if (did) parts.push(did);
  if (!bad) {
    if (m.flags.includes('k') || m.flags.includes('q')) parts.push(pick(X.castle, k));
    else if (m.captured === 'q') parts.push(pick(X.queenTake, k));
    else if (m.san.includes('+')) parts.push(pick(X.check, k));
  }
  if (bad) {
    // why it is bad
    const mateAgainst = e1?.mate != null && (opp === 'w' ? e1.mate > 0 : e1.mate < 0);
    const after = new Chess(g.fens[i + 1]);
    const hanging = !m.flags.includes('k') && !m.flags.includes('q') && after.isAttacked(m.to, opp) && after.attackers(m.to, m.color).length === 0;
    if (mateAgainst) { parts.push(pick(X.allowMate, k)); parts.push(`It allows a forced checkmate in ${Math.abs(e1.mate)}${rp ? ', starting with ' + rp.m.san : ''}.`); tip = TIP.allowMate; }
    else if (rp?.m.captured === 'q') { parts.push(pick(X.queenLoss, k)); parts.push(`Your opponent can take it with ${rp.m.san}.`); tip = TIP.hang; }
    else if (rp?.m.captured) { parts.push(`The problem: your opponent can now take your ${NAME[rp.m.captured].toLowerCase()} with ${rp.m.san}.`); tip = hanging && rp.m.to === m.to ? TIP.hang : TIP.allowTake; }
    else if (hanging && m.piece !== 'p') { parts.push(`The problem: your ${NAME[m.piece].toLowerCase()} on ${m.to} is left unprotected.`); tip = TIP.hang; }
    else if (rp?.m.san.includes('+')) { parts.push(`It allows a strong check: ${rp.m.san}.`); tip = TIP.allowCheck; }
    else parts.push('It hands your opponent the easier position.');
    // what was better
    const mateFor = e0.mate != null && (m.color === 'w' ? e0.mate > 0 : e0.mate < 0);
    if (bm) {
      if (bm.m.san.includes('#')) { parts.push(pick(X.missedMate, k)); parts.push(`${bm.m.san} was CHECKMATE on the spot!`); tip = TIP.missMate; }
      else if (mateFor) { parts.push(pick(X.missedMate, k)); parts.push(`You had a forced checkmate starting with ${bm.m.san}.`); tip = TIP.missMate; }
      else if (bm.m.captured) { parts.push(`Better was ${bm.m.san}, winning a ${NAME[bm.m.captured].toLowerCase()}.`); tip = tip || TIP.missWin; }
      else if (bm.m.san.includes('+')) parts.push(`Better was ${bm.m.san}, a strong check.`);
      else parts.push(`Better was ${bm.m.san}.`);
    }
    if (!tip && m.piece === 'q' && i < 12) tip = TIP.queenEarly;
    tip = tip || TIP.general;
  } else if (rp?.m.captured && c.c === 'good' && !m.captured) {
    parts.push(`Keep an eye on ${rp.m.san}, though.`);
  }
  return { text: parts.join(' '), tip };
}
let voiceOn = store.get('voice', false), lastSaid = '';
const BAD_VOICE = /compact|eloquence|espeak|fred|albert|zarvox|bad news|bells|whisper|trinoids|jester|organ|bubbles|boing|cellos|wobble|superstar|junior|ralph|kathy|bahh|grandma|grandpa|rocko|shelley|sandy|flo|reed|eddy/i;
function rankVoice(v) {
  if (!/^en/i.test(v.lang)) return -999;
  let s = 0; const n = v.name;
  if (/natural|neural/i.test(n)) s += 60;
  if (/premium/i.test(n)) s += 50;
  if (/enhanced/i.test(n)) s += 40;
  if (/online/i.test(n)) s += 20;
  if (/google/i.test(n)) s += 15;
  if (/\b(ava|samantha|allison|evan|zoe|nathan|aria|jenny|guy|andrew|emma|brian|daniel|serena|tom)\b/i.test(n)) s += 10;
  if (/en[-_]US/i.test(v.lang)) s += 5;
  if (BAD_VOICE.test(n)) s -= 100;
  return s;
}
let voices = [];
const talkSpeed = () => +($('speed')?.value || store.get('speed', 1.25));
const AI_VOICES = [['am_michael', 'Michael · natural, clear'], ['am_fenrir', 'Fenrir · energetic'], ['am_puck', 'Puck · playful'], ['af_heart', 'Heart · warm'], ['af_bella', 'Bella · bright'], ['bm_george', 'George · British']];
let kokoro = null, kokoroLoading = null, speakTok = 0, curAudio = null;
const vlog = t => { const el = $('voiceLog'); if (el) { el.textContent = (new Date().toLocaleTimeString() + ' ' + t + '\n' + el.textContent).slice(0, 3000); } };
const setVoiceStatus = t => { const el = $('voiceStatus'); if (el) { el.textContent = t; el.hidden = !t; } };
function getKokoro() {
  if (kokoro) return Promise.resolve(kokoro);
  if (!kokoroLoading) kokoroLoading = new Promise((resolve, reject) => {
    setVoiceStatus('Loading the natural voice (one-time download, 90–330 MB)…');
    let w;
    try { w = new Worker('tts-worker.js?v=11', { type: 'module' }); } catch (e) { reject(e); return; }
    const jobs = new Map(); let nextId = 1, ready = false;
    const fail = msg => { kokoroLoading = null; setVoiceStatus('Couldn\'t load the natural voice (' + msg + '). Using this device\'s voice for now.'); jobs.forEach(j => j.reject(new Error(msg))); jobs.clear(); if (!ready) reject(new Error(msg)); };
    w.onerror = e => { e.preventDefault?.(); fail(e.message || 'the voice worker failed to start'); };
    w.onmessage = ({ data: m }) => {
      if (m.type === 'progress') {
        const p = m.p;
        if (p.status === 'progress' && /onnx/.test(p.file || '')) {
          const mb = p.total ? ` (${(p.loaded / 1e6).toFixed(0)} of ${(p.total / 1e6).toFixed(0)} MB)` : '';
          setVoiceStatus(`Downloading the natural voice: ${Math.round(p.progress || 0)}%${mb}. One time only.`);
        } else if (p.status === 'done' && /onnx/.test(p.file || '')) setVoiceStatus('Download done. Warming up the voice…');
      } else if (m.type === 'log') { vlog(m.msg);
      } else if (m.type === 'ready') {
        ready = true; vlog('voice ready on ' + (m.device === 'webgpu' ? 'GPU' : 'CPU'));
        kokoro = {
          generate: (text, opts) => new Promise((res, rej) => { const id = nextId++; jobs.set(id, { resolve: res, reject: rej }); w.postMessage({ type: 'gen', id, text, ...opts }); })
        };
        setVoiceStatus('Natural voice ready ✓');
        setTimeout(() => { if ($('voiceStatus').textContent === 'Natural voice ready ✓') setVoiceStatus(''); }, 4000);
        resolve(kokoro);
      } else if (m.type === 'audio') {
        const j = jobs.get(m.id); jobs.delete(m.id); vlog(`sentence made in ${(m.ms / 1000).toFixed(1)}s on ${m.device === 'webgpu' ? 'GPU' : 'CPU'}`); j?.resolve({ audio: m.data, sampling_rate: m.sr });
      } else if (m.type === 'error') {
        const j = m.id && jobs.get(m.id);
        if (j) { jobs.delete(m.id); j.reject(new Error(m.msg)); } else fail(m.msg);
      }
    };
    w.postMessage({ type: 'load' });
  });
  return kokoroLoading;
}
function stopAudio() { try { speechSynthesis.cancel(); } catch { } if (curAudio) { curAudio.pause(); curAudio = null; } }
let actx = null;
function unlockAudio() {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') actx.resume();
    const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource(); src.buffer = b; src.connect(actx.destination); src.start(0);
  } catch { }
}
let pendingPlay = null;
for (const ev of ['pointerdown', 'mousedown', 'click', 'touchend', 'keydown']) addEventListener(ev, () => { unlockAudio(); if (pendingPlay && actx?.state === 'running') { const f = pendingPlay; pendingPlay = null; f(); } }, { capture: true });
function toWav(data, sr) {
  const n = data.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([buf], { type: 'audio/wav' });
}
const player = new Audio(); player.preload = 'auto';
let playerUnlocked = false;
function unlockPlayer() {
  if (playerUnlocked) return;
  try { player.src = URL.createObjectURL(toWav(new Float32Array(2400), 24000)); const p = player.play(); p?.then(() => { playerUnlocked = true; vlog('audio element unlocked'); }).catch(() => { }); } catch { }
}
for (const ev of ['click', 'touchend', 'keydown']) addEventListener(ev, unlockPlayer, { capture: true });
function playViaElement(audio, tok) {
  return new Promise(res => {
    if (tok !== speakTok) return res();
    const url = URL.createObjectURL(toWav(audio.audio, audio.sampling_rate));
    player.onended = () => { URL.revokeObjectURL(url); res(); };
    player.onerror = () => { vlog('audio element error'); res(); };
    player.src = url;
    curAudio = { pause: () => { try { player.pause(); } catch { } res(); } };
    player.play().then(() => vlog('playing via audio element')).catch(e => { vlog('audio element blocked: ' + e.message); setVoiceStatus('🔈 Click anywhere on the page to turn on sound.'); pendingPlay = () => { setVoiceStatus(''); playViaElement(audio, tok).then(res); }; });
  });
}
function playAudio(audio, tok) {
  return new Promise(async res => {
    if (tok !== speakTok) return res();
    if (!actx) unlockAudio();
    if (actx && actx.state !== 'running') { try { await actx.resume(); } catch { } }
    vlog('audio context: ' + (actx ? actx.state : 'none') + ', ' + audio.audio.length + ' samples @' + audio.sampling_rate);
    if (!actx || actx.state !== 'running') { playViaElement(audio, tok).then(res); return; }
    try {
      const data = audio.audio, buf = actx.createBuffer(1, data.length, audio.sampling_rate);
      buf.copyToChannel(data, 0);
      const src = actx.createBufferSource(); src.buffer = buf; src.connect(actx.destination);
      curAudio = { pause: () => { try { src.stop(); } catch { } } };
      src.onended = res; src.start(); vlog('playing via Web Audio');
    } catch { res(); }
  });
}
function loadVoices() {
  try { voices = speechSynthesis.getVoices().filter(v => rankVoice(v) > -999).sort((a, b) => rankVoice(b) - rankVoice(a)); } catch { voices = []; }
  const sel = $('voicePick'); if (!sel) return;
  const saved = store.get('voiceURI', '');
  const cur = sel.value || saved || 'ai:am_michael';
  sel.innerHTML = `<optgroup label="Natural AI voices (free, one-time download)">${AI_VOICES.map(([id, n]) => `<option value="ai:${id}">${n}</option>`).join('')}</optgroup>` +
    (voices.length ? `<optgroup label="This device's voices">${voices.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name.replace(/\s*\(.*?English.*?\)/i, ''))}</option>`).join('')}</optgroup>` : '');
  if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
}
loadVoices();
if ('speechSynthesis' in window) {
  try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch { speechSynthesis.onvoiceschanged = loadVoices; }
  let tries = 0; const poll = setInterval(() => { loadVoices(); if (voices.length || ++tries > 20) clearInterval(poll); }, 300);
  $('voicePick').addEventListener('focus', loadVoices);
}
async function speak(t) {
  if (!voiceOn) return;
  const tok = ++speakTok; stopAudio();
  const text = sanWords(t).replace(/[•\n]+/g, '. ').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').replace(/\b([A-Z]{2,})\b/g, w => w.toLowerCase());
  const parts = (text.match(/[^.!?]+[.!?]*/g) || [text]).map(p => p.trim()).filter(Boolean);
  const pickV = $('voicePick')?.value || '';
  if (pickV.startsWith('ai:')) {
    try {
      const tts = await getKokoro(); if (tok !== speakTok) return;
      if (!actx) unlockAudio();
      if (actx?.state === 'suspended') { setVoiceStatus('Tap anywhere on the page to let the coach speak.'); }
      const gen = p => tts.generate(p, { voice: pickV.slice(3), speed: talkSpeed() });
      const t0 = Date.now(); const slow = setInterval(() => { if (tok === speakTok) setVoiceStatus(`Coach is getting the words ready… ${Math.round((Date.now() - t0) / 1000)}s`); }, 1000);
      const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('the natural voice is taking too long in this browser')), ms))]);
      vlog('generating ' + parts.length + ' sentence(s)');
      let next = withTimeout(gen(parts[0]), 60000);
      next.finally(() => { clearInterval(slow); }).catch(() => { });
      for (let i = 0; i < parts.length; i++) {
        const audio = await next; if (tok !== speakTok) return;
        vlog('sentence ' + (i + 1) + ' ready');
        if (i + 1 < parts.length) next = withTimeout(gen(parts[i + 1]), 45000);
        if (!audio?.audio?.length) throw new Error('the voice returned no audio');
        setVoiceStatus(''); await playAudio(audio, tok); if (tok !== speakTok) return;
      }
      return;
    } catch (e) {
      if (tok !== speakTok) return;
      vlog('error: ' + (e?.message || e));
      setVoiceStatus('Natural voice hit a problem (' + (e?.message || e) + '). Using this device\'s voice.');
    }
  }
  if (!('speechSynthesis' in window)) return;
  try {
    const v = voices.find(x => x.voiceURI === pickV) || voices[0];
    parts.forEach(p => { const u = new SpeechSynthesisUtterance(p); if (v) { u.voice = v; u.lang = v.lang; } u.rate = talkSpeed(); speechSynthesis.speak(u); });
  } catch { }
}
function coachTalk() {
  const box = $('coachSay'), tipEl = $('coachTip');
  if (!S.g) return;
  let text, tip = null;
  if (S.retry) { text = S.persona === 'hype' ? 'Rewind the tape. Find me the HIT this time.' : 'Your turn: find a better move than the one you played.'; }
  else if (S.var) {
    const vm = S.var.moves.at(-1);
    text = vm ? `You're testing ${vm.san}. Watch the engine lines: the top line is what both sides should play next.` : 'Move a piece to test your own idea.';
  } else if (S.ply === 0) text = S.persona === 'hype' ? 'Maestro Marquee in the building. Press ▶ and let\'s listen to this game, move by move.' : 'Press ▶ and I will comment on every move.';
  else ({ text, tip } = explain(S.ply - 1));
  box.textContent = text;
  tipEl.textContent = tip ? 'Takeaway: ' + tip : '';
  tipEl.hidden = !tip;
  const key = S.g.id + ':' + (S.var ? 'v' + S.var.moves.length : S.ply) + S.persona;
  if (key !== lastSaid) { lastSaid = key; speak(text + (tip ? ' ' + tip : '')); }
}
function claudeURL(prompt) { return 'https://claude.ai/new?q=' + encodeURIComponent(prompt.slice(0, 6000)); }
const PERSONA_TXT = {
  hype: 'Answer as "Maestro Marquee", an original fictional over-the-top hip-hop producer character who talks about chess like making a classic album (not any real person). Still teach clearly.',
  teacher: 'Answer as a calm, encouraging chess teacher.'
};
const BASE_RULES = 'I am a chess beginner. Use the engine facts below as the truth; don\'t invent other evaluations. Explain in plain words, briefly, and end with one takeaway.';
function gameCtx() { const g = S.g; return `Game: ${g.h.White} (White) vs ${g.h.Black} (Black), ${g.h.Result}, opening: ${g.h.Opening || g.h.ECO || 'unknown'}. I played ${g.my === 'w' ? 'White' : 'Black'}. Moves: ${g.moves.map(m => m.san).join(' ')}`; }
function moveCtx(i) {
  const g = S.g, c = g.cls?.[i], e0 = g.ev?.[i], e1 = g.ev?.[i + 1];
  return `${gameCtx()}\nMove in question: ${moveTitle(i)} (${g.moves[i].color === g.my ? 'mine' : 'my opponent\'s'}).\nPosition before it (FEN): ${g.fens[i]}\n` +
    (c ? `Engine: ${LABEL[c.c]}; winning chance for the mover ${Math.round(c.before)}% → ${Math.round(c.after)}%. Best was ${pvSan(g.fens[i], [e0.best])[0]}; best line ${lineText(g.fens[i], pvSan(g.fens[i], e0.pv, 6))}. Engine reply to the move played: ${lineText(g.fens[i + 1], pvSan(g.fens[i + 1], e1.pv, 4))}.` : '');
}
function askClaudeMove() {
  if (!S.g) return;
  const ctx = S.var || S.ply === 0 ? `${gameCtx()}\nCurrent position (FEN): ${curFen()}` : moveCtx(S.ply - 1);
  window.open(claudeURL(`${PERSONA_TXT[S.persona]} ${BASE_RULES}\n\n${ctx}\n\nExplain this to me.`), '_blank', 'noopener');
}
$('askClaude').onclick = askClaudeMove;
$('chatForm').addEventListener('submit', e => {
  e.preventDefault(); const q = $('ask').value.trim(); if (!q || !S.g) return;
  const ctx = S.var || S.ply === 0 ? `${gameCtx()}\nCurrent position (FEN): ${curFen()}` : moveCtx(S.ply - 1);
  window.open(claudeURL(`${PERSONA_TXT[S.persona]} ${BASE_RULES}\n\n${ctx}\n\nMy question: ${q}`), '_blank', 'noopener');
  $('ask').value = '';
});
$('summaryBtn').onclick = () => {
  const g = S.g; if (!g?.cls) { $('coachSay').textContent = 'Let the analysis finish first.'; return; }
  const bad = g.cls.map((c, i) => ({ ...c, i })).filter(c => g.moves[c.i].color === g.my && ['blunder', 'mistake', 'inaccuracy'].includes(c.c)).sort((a, b) => b.drop - a.drop).slice(0, 3);
  const tips = [...new Set(bad.map(b => explain(b.i).tip).filter(Boolean))];
  const r = resultFor(g);
  const open = S.persona === 'hype'
    ? (r === 'W' ? `A WIN. ${g.acc[g.my]}% accuracy. The people demand a deluxe edition.` : r === 'L' ? `We took an L, ${g.acc[g.my]}% accuracy. Every legend has a flop era. Here's how we bounce back.` : `A draw at ${g.acc[g.my]}% accuracy. Mixed reviews, but the potential is OBVIOUS.`)
    : `You ${r === 'W' ? 'won' : r === 'L' ? 'lost' : 'drew'} with ${g.acc[g.my]}% accuracy.`;
  const lines = bad.map(b => `• Move ${Math.floor(b.i / 2) + 1}, ${g.moves[b.i].san} (${LABEL[b.c].toLowerCase()}): better was ${pvSan(g.fens[b.i], [g.ev[b.i].best])[0]}.`);
  $('coachSay').textContent = [open, ...(lines.length ? lines : ['No big mistakes. Clean game!'])].join('\n');
  $('coachTip').textContent = tips.length ? 'Practice next: ' + tips.join(' ') : '';
  $('coachTip').hidden = !tips.length;
  speak(open + ' ' + (tips[0] || ''));
};
function setPersona(p) {
  S.persona = p; store.set('persona', p);
  $('pHype').classList.toggle('on', p === 'hype'); $('pTeach').classList.toggle('on', p === 'teacher');
  lastSaid = ''; coachTalk();
}
$('pHype').onclick = () => setPersona('hype');
$('pTeach').onclick = () => setPersona('teacher');
function setVoice(v) {
  voiceOn = v; store.set('voice', v);
  $('voiceBtn').textContent = v ? '🔊 Voice on' : '🔇 Voice off';
  $('voiceBtn').setAttribute('aria-pressed', v);
  if (!v) { speakTok++; stopAudio(); } else { unlockAudio(); if (($('voicePick')?.value || '').startsWith('ai:')) getKokoro().catch(() => { }); lastSaid = ''; coachTalk(); }
}
$('voiceBtn').onclick = () => setVoice(!voiceOn);
$('speed').value = store.get('speed', 1.25); $('speedVal').textContent = (+$('speed').value).toFixed(2) + '×';
$('speed').addEventListener('input', e => { $('speedVal').textContent = (+e.target.value).toFixed(2) + '×'; store.set('speed', +e.target.value); });
$('voicePick').addEventListener('change', e => { store.set('voiceURI', e.target.value); if (voiceOn && e.target.value.startsWith('ai:')) getKokoro().catch(() => { }); lastSaid = ''; coachTalk(); });
$('voiceTest').onclick = () => { vlog('Test pressed, voice ' + ($('voicePick').value || 'default')); unlockAudio(); unlockPlayer(); if (!voiceOn) setVoice(true); speak(S.persona === 'hype' ? 'Maestro Marquee on the mic. Can you hear me? This is how I sound.' : 'Hello! This is how I sound. Can you hear me clearly?'); };

/* ---------------- Load games from Lichess ---------------- */
async function fetchGames() {
  $('refresh').disabled = true;
  $('gCount').textContent = 'Pulling your latest games from Lichess…';
  try {
    const r = await fetch(`https://lichess.org/api/games/user/${USER}?max=20&clocks=false&evals=false&opening=true`, { headers: { Accept: 'application/x-chess-pgn' } });
    if (!r.ok) throw new Error(r.status === 429 ? 'Lichess is rate-limiting, try again in a minute.' : 'Lichess answered ' + r.status);
    const text = await r.text();
    const gs = parsePGNs(text, USER);
    store.set('pgns', text);
    const curId = S.g?.id;
    S.games = gs;
    renderGames();
    if (!curId || !gs.find(g => g.id === curId)) { if (gs[0]) openGame(gs[0]); else $('gCount').textContent = 'No standard games found yet. Play one on Lichess!'; }
    else S.g = gs.find(g => g.id === curId), S.g.ev = store.get('ev:' + curId, null), S.g.ev && classify(S.g), render();
    $('gCount').textContent = `${gs.length} latest games · updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  } catch (err) {
    $('gCount').textContent = (S.games.length ? 'Showing saved games. ' : '') + 'Couldn\'t reach Lichess: ' + err.message;
  }
  $('refresh').disabled = false;
}
$('refresh').onclick = fetchGames;

/* ---------------- Open game ---------------- */
function openGame(g) {
  S.token++; S.analyzing = false;
  S.g = g; S.var = null; S.retry = null; S.sel = null; S.flip = false; S.ply = 0;
  lastSaid = '';
  renderGames(); render();
  analyze(g).then(() => { if (S.g === g) render(); });
}

setPersona(S.persona);
setVoice(voiceOn);
const cachedPgn = store.get('pgns', null);
if (cachedPgn) { S.games = parsePGNs(cachedPgn, USER); renderGames(); if (S.games[0]) openGame(S.games[0]); }
fetchGames();
engine.ready.then(ok => { if (!S.analyzing) $('engStat').textContent = ok ? `Stockfish (${engine.kind}) ready.` : 'The engine could not start in this browser.'; });
