// Shared by the Game review and Openings pages: helpers, chess engine, coach voice.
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
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const NAME = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' };
function sanWords(s) {
  return String(s).replace(/O-O-O/g, 'castles long').replace(/O-O/g, 'castles')
    .replace(/([KQRBN])([a-h]?[1-8]?)x/g, (m, p) => ({ K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' }[p]) + ' takes ')
    .replace(/\b([a-h])x/g, '$1 pawn takes ')
    .replace(/\b([KQRBN])(?=[a-h])/g, p => ({ K: 'king ', Q: 'queen ', R: 'rook ', B: 'bishop ', N: 'knight ' }[p]))
    .replace(/=([QRBN])/g, (m, p) => ' promotes to ' + ({ Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' }[p]))
    .replace(/#/g, ', checkmate').replace(/\+/g, ', check');
}

/* ---------------- Voice ---------------- */
// The page sets this to say its current comment again (after voice on, or a new voice).
let replay = () => { };
const onReplay = f => { replay = f; };
let voiceOn = store.get('voice', false);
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
function setVoice(v) {
  voiceOn = v; store.set('voice', v);
  $('voiceBtn').textContent = v ? '🔊 Voice on' : '🔇 Voice off';
  $('voiceBtn').setAttribute('aria-pressed', v);
  if (!v) { speakTok++; stopAudio(); } else { unlockAudio(); if (($('voicePick')?.value || '').startsWith('ai:')) getKokoro().catch(() => { }); replay(); }
}
$('voiceBtn').onclick = () => setVoice(!voiceOn);
$('speed').value = store.get('speed', 1.25); $('speedVal').textContent = (+$('speed').value).toFixed(2) + '×';
$('speed').addEventListener('input', e => { $('speedVal').textContent = (+e.target.value).toFixed(2) + '×'; store.set('speed', +e.target.value); });
$('voicePick').addEventListener('change', e => { store.set('voiceURI', e.target.value); if (voiceOn && e.target.value.startsWith('ai:')) getKokoro().catch(() => { }); replay(); });
$('voiceTest').onclick = () => { vlog('Test pressed, voice ' + ($('voicePick').value || 'default')); unlockAudio(); unlockPlayer(); if (!voiceOn) setVoice(true); speak(store.get('persona', 'hype') === 'hype' ? 'Maestro Marquee on the mic. Can you hear me? This is how I sound.' : 'Hello! This is how I sound. Can you hear me clearly?'); };


const initVoice = () => setVoice(voiceOn);
export { Chess, $, esc, store, engine, score, winPct, fmtEval, pvSan, lineText, GLYPH, NAME, sanWords, speak, stopAudio, initVoice, onReplay };
