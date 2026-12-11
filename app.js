/* Form Check: gym reps and running steps, analysed in the browser. */
{
const CFG = window.FC_CONFIG;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lin = (x, full, zero) => { if (full === zero) return 1; const t = (x - zero) / (full - zero); return Math.max(0, Math.min(1, t)); };
const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))] : 0; };
const median = a => pct(a, .5);
const medN = (a, k) => a.map((v, i) => { const w = a.slice(Math.max(0, i - k), i + k + 1).sort((x, y) => x - y); return w[w.length >> 1]; });
const avgN = (a, k) => a.map((v, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) { s += a[j]; c++; } return s / c; });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const once = (el, ev) => new Promise(r => el.addEventListener(ev, r, { once: true }));
function ang(a, b, c) { const v1x = a[0] - b[0], v1y = a[1] - b[1], v2x = c[0] - b[0], v2y = c[1] - b[1];
  const cs = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) + 1e-6); return Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI; }

/* ================= language ================= */
const I18 = window.FC_I18N;
let lang = 'hl';
try { lang = localStorage.getItem('fc_lang') || ((navigator.language || '').toLowerCase().startsWith('hi') ? 'hi' : 'hl'); } catch (e) { }
if (!I18.ui[lang]) lang = 'hl';
const LI = () => ({ en: 0, hi: 1, hl: 2 })[lang];
const t = (k, v = {}) => String(I18.ui[lang][k] ?? I18.ui.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const cName = c => (lang === 'hi' && I18.checks[c.id] && I18.checks[c.id].hi) || c.n;
const cTip = c => I18.checks[c.id].tip[LI()].replace('{s}', c.s ?? '');
const cGood = c => I18.checks[c.id].good[LI()];
const mS = c => I18.meta[c.id].s[LI()];
const mWhat = c => I18.meta[c.id].what[LI()];
const mGoal = c => I18.meta[c.id].goal[LI()].replace('{m}', c.min ?? '');
const FONT = '"Fira Sans","Noto Sans Devanagari",sans-serif';
class UErr extends Error { }
const fail = k => { throw new UErr(t(k)); };

/* ================= exercises (gym) ================= */
const sameDepth = lbl => ({ id: 'same', n: lbl, f: (m, b) => lin(m.minA - b, 7, 20), v: (m, b) => `${m.minA - b >= 0 ? '+' : ''}${Math.round(m.minA - b)}°` });
const slowDown = s => ({ id: 'slow', n: 'Slow lowering', s: s >= 1.5 ? 2 : 1.5, min: s, f: m => lin(m.ecc, s, s / 3), v: m => `${m.ecc.toFixed(1)} s` });
const noBounce = { id: 'bounce', n: 'No bounce', f: m => lin(m.dwell, .2, .03), v: m => `${m.dwell.toFixed(2)} s` };
const smoothC = { id: 'smooth', n: 'Smooth drive', f: m => m.stall ? 0 : (m.con > 2.5 ? lin(m.con, 2.5, 4) : 1), v: m => `${m.con.toFixed(1)} s` };

const EX = {
  hack: { name: 'Hack squat', prim: 'knee', ecc: 'toward', move: 'hip', checks: [
    { id: 'hack_depth', n: 'Depth 90-95°', f: m => lin(m.minA, 95, 120), v: m => `${Math.round(m.minA)}°` },
    { id: 'hack_top', n: 'Stand tall at top', f: m => lin(m.maxA, 155, 130), v: m => `${Math.round(m.maxA)}°` },
    { id: 'hack_back', n: 'Back on pad', f: m => lin(m.torso, 12, 25), v: m => `${Math.round(m.torso)}°` },
    { id: 'hack_heel', n: 'Heels flat', f: m => lin(m.heel, 3, 8), v: m => `${m.heel.toFixed(1)} cm` },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth')], eccI: 4, smoothI: 6, postI: 2 },
  squat: { name: 'Squat', prim: 'knee', ecc: 'toward', move: 'hip', checks: [
    { id: 'sq_depth', n: 'Depth (parallel)', f: m => lin(m.minA, 100, 125), v: m => `${Math.round(m.minA)}°` },
    { id: 'sq_top', n: 'Stand tall at top', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°` },
    { id: 'sq_chest', n: 'Chest up', f: m => lin(m.lean, 45, 65), v: m => `${Math.round(m.lean)}°` },
    { id: 'sq_heel', n: 'Heels flat', f: m => lin(m.heel, 2, 6), v: m => `${m.heel.toFixed(1)} cm` },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth')], eccI: 4, smoothI: 6, postI: 2 },
  press: { name: 'Leg press', prim: 'knee', ecc: 'toward', move: 'ankle', checks: [
    { id: 'lp_depth', n: 'Depth 90°', f: m => lin(m.minA, 90, 115), v: m => `${Math.round(m.minA)}°` },
    { id: 'lp_soft', n: 'Soft knees at top', f: m => m.maxA > 175 ? lin(m.maxA, 175, 181) : lin(m.maxA, 150, 125), v: m => `${Math.round(m.maxA)}°` },
    { id: 'lp_hips', n: 'Hips on seat', f: m => lin(m.torso, 10, 22), v: m => `${Math.round(m.torso)}°` },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth'),
    { id: 'lp_tempo', n: 'Steady tempo', f: m => lin(m.tempo, .25, .6), v: m => `${Math.round(m.tempo * 100)}%` }], eccI: 3, smoothI: 5, postI: 2 },
  push: { name: 'Push-up', prim: 'elbow', ecc: 'toward', move: 'sh', checks: [
    { id: 'pu_depth', n: 'Chest low (90°)', f: m => lin(m.minA, 90, 115), v: m => `${Math.round(m.minA)}°` },
    { id: 'pu_top', n: 'Arms straight at top', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°` },
    { id: 'pu_line', n: 'Straight body', f: m => lin(m.line, 165, 145), v: m => `${Math.round(m.line)}°` },
    slowDown(1.2), noBounce, smoothC, sameDepth('Same depth')], eccI: 3, smoothI: 5, postI: 2 },
  pull: { name: 'Pull-up', prim: 'elbow', ecc: 'away', move: 'sh', checks: [
    { id: 'pl_chin', n: 'Chin over bar', f: m => lin(m.chin, 3, -8), v: m => `${m.chin >= 0 ? '+' : ''}${m.chin.toFixed(0)} cm` },
    { id: 'pl_hang', n: 'Full hang at bottom', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°` },
    { id: 'pl_swing', n: 'No swinging', f: m => lin(m.swing, 8, 25), v: m => `${m.swing.toFixed(0)} cm` },
    slowDown(1.5), smoothC, sameDepth('Same height')], eccI: 3, smoothI: 4, postI: 2 },
  curl: { name: 'Bicep curl', prim: 'elbow', ecc: 'away', move: 'wrist', checks: [
    { id: 'cu_top', n: 'Full squeeze at top', f: m => lin(m.minA, 50, 75), v: m => `${Math.round(m.minA)}°` },
    { id: 'cu_bottom', n: 'Full stretch at bottom', f: m => lin(m.maxA, 150, 125), v: m => `${Math.round(m.maxA)}°` },
    { id: 'cu_elbow', n: 'Elbow pinned', f: m => lin(m.drift, 5, 15), v: m => `${m.drift.toFixed(0)} cm` },
    { id: 'cu_swing', n: 'No body swing', f: m => lin(m.torso, 8, 20), v: m => `${Math.round(m.torso)}°` },
    slowDown(1.5), smoothC, sameDepth('Same range')], eccI: 4, smoothI: 5, postI: 3 },
};

/* ================= running checks ================= */
const RUN_STEP = [
  { id: 'r_shin', n: 'Shin vertical at landing', s: 'Shin vertical', f: st => lin(st.shin, 7, 16), v: st => `${st.shin.toFixed(0)}°` },
  { id: 'r_under', n: 'Foot under hips', s: 'Foot under hips', f: st => lin(st.over, 15, 35), v: st => `${st.over.toFixed(0)} cm` },
  { id: 'r_knee', n: 'Soft knee at landing', s: 'Soft knee', f: st => lin(st.kneeIC, 166, 177), v: st => `${st.kneeIC.toFixed(0)}°` },
  { id: 'r_contact', n: 'Short ground contact', s: 'Quick contact', f: st => st.gct == null ? 1 : lin(st.gct, 300, 400), v: st => st.gct == null ? '--' : `${st.gct.toFixed(0)} ms` }];

/* ================= state + UI ================= */
let mode = 'run', exKey = 'hack', fmt = '45', file = null, A = null, Vision = null, landmarker = null, lmMode = null;
const video = document.createElement('video');
video.playsInline = true; video.muted = true; video.preload = 'auto';
const cv = $('cv'), ctx = cv.getContext('2d');
const PANEL = 310;

if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent)) $('igbar').hidden = false;

$('exChips').innerHTML = Object.entries(EX).map(([k, e]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === exKey}">${esc(e.name)}</button>`).join('');
$('exChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; exKey = b.dataset.k;
  for (const c of $('exChips').children) c.setAttribute('aria-pressed', c === b); });
$('modes').addEventListener('click', e => { const b = e.target.closest('.mode'); if (!b) return; mode = b.dataset.m;
  for (const c of $('modes').children) c.setAttribute('aria-pressed', c === b);
  $('exBox').hidden = mode !== 'gym'; $('howGym').hidden = mode !== 'gym'; $('howRun').hidden = mode !== 'run'; });
$('fmtChips').addEventListener('click', e => { const b = e.target.closest('.fmtb'); if (!b || exporting) return; fmt = b.dataset.f;
  for (const c of $('fmtChips').children) c.setAttribute('aria-pressed', c === b); setCanvas(); if (A) { layout(); draw(video.currentTime); } });
// physical size of each report shape; drawing happens on a logical canvas at least 1350 tall, scaled down when needed
const FMTS = { '45': [1080, 1350, '4/5', '4x5'], '916': [1080, 1920, '9/16', '9x16'], '11': [1080, 1080, '1/1', '1x1'], '169': [1920, 1080, '16/9', '16x9'] };
let LW = 1080, LH = 1350, KS = 1;
function setCanvas() {
  const [w, h, ar] = FMTS[fmt]; cv.width = w; cv.height = h; KS = Math.min(1, h / 1350); LW = w / KS; LH = h / KS;
  const st = $('stage'); st.style.aspectRatio = ar; st.classList.toggle('tall', fmt === '916'); st.classList.toggle('wide', fmt === '169');
  $('bigPlay').style.left = ((LW - PANEL) / 2 / LW * 100).toFixed(1) + '%';
}

function pickFile(f) {
  if (!f || !(f.type || '').startsWith('video')) { status(t('eNotVideo')); return; }
  file = f; $('fileName').textContent = f.name; $('goBtn').disabled = false; status('');
  if (video.src) URL.revokeObjectURL(video.src);
  video.src = URL.createObjectURL(f);
}
$('file').addEventListener('change', e => pickFile(e.target.files[0]));
const drop = document.querySelector('.drop');
drop.addEventListener('dragover', e => e.preventDefault());
drop.addEventListener('drop', e => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); });

function status(t, p) { $('status').textContent = t; if (p != null) { $('bar').hidden = false; $('barFill').style.width = (p * 100).toFixed(1) + '%'; } }
async function seek(t) { if (Math.abs(video.currentTime - t) < 1e-4 && video.readyState >= 2) return; const p = once(video, 'seeked'); video.currentTime = t; await p; }

/* ================= tracker loading ================= */
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }); }
let lmWorks = null;   // [src, delegate] that loaded fine, reused when the mode changes
async function makeLandmarker(src, d, m) {
  const base = new URL(src.wasm + '/', location.href).href;
  return Vision.PoseLandmarker.createFromOptions(
    { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetPath: new URL(src.model, location.href).href, delegate: d }, runningMode: m, numPoses: 2,
      minPoseDetectionConfidence: .4, minPosePresenceConfidence: .4, minTrackingConfidence: .4 });
}
async function loadTracker(m) {
  if (landmarker && lmMode === m) return;
  if (!window.Vision) { try { await loadScript(CFG.cdn.bundle); } catch (e) { await loadScript(CFG.local.bundle); } }
  Vision = window.Vision;
  // a fresh tracker for each mode: switching modes on one tracker breaks its timestamps
  if (landmarker) { try { landmarker.close(); } catch (e) { } landmarker = null; }
  const tries = lmWorks ? [lmWorks] : [];
  for (const src of [CFG.cdn, CFG.local]) for (const d of ['GPU', 'CPU']) tries.push([src, d]);
  for (const [src, d] of tries) {
    try { landmarker = await makeLandmarker(src, d, m); lmMode = m; lmWorks = [src, d]; ts = 0; return; }
    catch (e) { console.warn('tracker load failed', src.model, d, e); }
  }
  fail('eTracker');
}
async function setMode(m) { await loadTracker(m); }

const SQ = 768, sq = document.createElement('canvas'); sq.width = sq.height = SQ; const sqx = sq.getContext('2d');
let ts = 0;
function detectIn(rect) {
  sqx.fillStyle = '#000'; sqx.fillRect(0, 0, SQ, SQ);
  sqx.drawImage(video, rect.x, rect.y, rect.side, rect.side, 0, 0, SQ, SQ);
  const res = lmMode === 'VIDEO' ? landmarker.detectForVideo(sq, (++ts) * 34) : landmarker.detect(sq);
  return (res.landmarks || []).map(l => l.map(p => ({ x: rect.x + p.x * rect.side, y: rect.y + p.y * rect.side, v: p.visibility ?? 1 })));
}
const bboxOf = p => { const xs = p.map(q => q.x), ys = p.map(q => q.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const areaOf = p => { const b = bboxOf(p); return (b[2] - b[0]) * (b[3] - b[1]); };
const biggest = ps => ps.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
const KEYJ = [11, 12, 23, 24, 25, 26, 27, 28];
const dist = (p, q) => { let d = 0; for (const j of KEYJ) d += Math.hypot(p[j].x - q[j].x, p[j].y - q[j].y); return d / KEYJ.length; };

async function prepVideo() {
  if (video.readyState < 1) await once(video, 'loadedmetadata');
  try { await video.play(); video.pause(); } catch (e) { }
  if (!video.videoWidth) fail('eHevc');
  // some browsers open 10-bit / HEVC video but hand back black frames
  await seek(Math.min(video.duration / 2, 1));
  const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
  if (sum / (d.length / 4) / 3 < 4) fail('eHevc');
}

/* Gym: fixed square around the lifter, VIDEO mode */
async function trackGym(FPS) {
  await setMode('VIDEO');
  const vw = video.videoWidth, vh = video.videoHeight, dur = Math.min(video.duration, 60), n = Math.max(2, Math.floor(dur * FPS));
  const side0 = Math.max(vw, vh), full = { x: (vw - side0) / 2, y: (vh - side0) / 2, side: side0 };
  const boxes = [];
  for (let k = 0; k < 8; k++) { const tt = Math.min(dur - .05, (k + .5) * dur / 8); await seek(tt); const ps = detectIn(full); if (ps.length) boxes.push(bboxOf(biggest(ps))); status(t('finding'), .04 + .04 * k / 8); }
  if (!boxes.length) fail('eNoPerson');
  const cx = (median(boxes.map(b => b[0])) + median(boxes.map(b => b[2]))) / 2, cy = (median(boxes.map(b => b[1])) + median(boxes.map(b => b[3]))) / 2;
  const side = Math.min(side0, Math.max(...boxes.map(b => Math.max(b[2] - b[0], b[3] - b[1]))) * 1.45);
  const roi = { x: cx - side / 2, y: cy - side / 2, side };
  const raw = []; let prev = null, miss = 0; const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    await seek(Math.min(dur - .01, i / FPS));
    const ps = detectIn(roi); let pick = null;
    if (ps.length) { if (!prev) pick = biggest(ps); else { pick = ps.reduce((a, b) => dist(b, prev) < dist(a, prev) ? b : a); if (dist(pick, prev) > side * .2 && miss < 8) pick = null; } }
    if (pick) { prev = pick; miss = 0; } else miss++; raw.push(pick);
    if (i % 3 === 0) { status(t('trackGym', { i: i + 1, n, eta: eta(t0, i, n) }), .08 + .84 * i / n); await sleep(0); }
  }
  return { raw, vw, vh, dur, n, FPS, t0: 0 };
}
function eta(t0, i, n) { if (i < 10) return ''; const s = (performance.now() - t0) / i * (n - i) / 1000; return s < 60 ? t('etaS', { s: Math.ceil(s) }) : t('etaM', { m: Math.ceil(s / 60) }); }

/* Running: square follows the runner, IMAGE mode, high frame rate */
async function trackRun(FPS) {
  await setMode('IMAGE');
  const vw = video.videoWidth, vh = video.videoHeight, dur = Math.min(video.duration, 12), n = Math.max(2, Math.floor(dur * FPS));
  const side0 = Math.max(vw, vh), full = { x: (vw - side0) / 2, y: (vh - side0) / 2, side: side0 };
  const raw = []; let prev = null, roi = null; const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    await seek(Math.min(dur - .01, i / FPS));
    let ps = roi ? detectIn(roi) : [];
    let pick = null;
    const choose = list => { if (!list.length) return null; if (!prev) return biggest(list); const c = list.reduce((a, b) => dist(b, prev) < dist(a, prev) ? b : a); return c; };
    pick = choose(ps);
    if (!pick || (prev && dist(pick, prev) > (roi ? roi.side : side0) * .25)) { ps = detectIn(full); pick = choose(ps); if (pick && prev && dist(pick, prev) > side0 * .15) pick = null; }
    if (pick) { prev = pick; const b = bboxOf(pick); const s = Math.max(256, Math.max(b[2] - b[0], b[3] - b[1]) * 1.6); roi = { x: (b[0] + b[2]) / 2 - s / 2, y: (b[1] + b[3]) / 2 - s / 2, side: s }; }
    raw.push(pick);
    if (i % 4 === 0) { status(t('trackRun', { i: i + 1, n, eta: eta(t0, i, n) }), .05 + .87 * i / n); await sleep(0); }
  }
  // keep the longest stretch where the whole runner is inside the frame
  const okF = raw.map(p => { if (!p) return false; const b = bboxOf([p[0], ...KEYJ.map(j => p[j]), p[29], p[30], p[31], p[32]]);
    const vis = KEYJ.reduce((s, j) => s + p[j].v, 0) / KEYJ.length; return vis > .5 && b[0] > vw * .01 && b[2] < vw * .99 && b[1] > 0 && b[3] < vh * .995; });
  let best = [0, -1], a = -1, gap = 0;
  for (let i = 0; i <= n; i++) {
    if (i < n && okF[i]) { if (a < 0) a = i; gap = 0; }
    else if (a >= 0) { gap++; if (gap > 3 || i === n) { const e = i - gap; if (e - a > best[1] - best[0]) best = [a, e]; a = -1; gap = 0; } }
  }
  if (best[1] - best[0] < FPS * 1.2) fail('eRunFrame');
  return { raw: raw.slice(best[0], best[1] + 1), vw, vh, dur: (best[1] - best[0] + 1) / FPS, n: best[1] - best[0] + 1, FPS, t0: best[0] / FPS };
}

/* shared: fill gaps, remove spikes, smooth */
function cleanTracks(T, names, k) {
  const { raw, n } = T, P = {};
  for (const [name, j] of Object.entries(names)) {
    const ok = []; raw.forEach((p, i) => { if (p && p[j].v > .3) ok.push(i); });
    const X = new Array(n), Y = new Array(n);
    for (let i = 0, q = 0; i < n; i++) {
      if (!ok.length) { X[i] = Y[i] = 0; continue; }
      while (q < ok.length - 1 && ok[q + 1] <= i) q++;
      const a = ok[q], b = ok[Math.min(q + 1, ok.length - 1)];
      if (i <= ok[0]) { X[i] = raw[ok[0]][j].x; Y[i] = raw[ok[0]][j].y; }
      else if (i >= ok.at(-1)) { X[i] = raw[ok.at(-1)][j].x; Y[i] = raw[ok.at(-1)][j].y; }
      else { const t = (i - a) / (b - a); X[i] = raw[a][j].x + t * (raw[b][j].x - raw[a][j].x); Y[i] = raw[a][j].y + t * (raw[b][j].y - raw[a][j].y); }
    }
    const sx = avgN(medN(X, 2), k), sy = avgN(medN(Y, 2), k); P[name] = sx.map((x, i) => [x, sy[i]]);
  }
  return P;
}
const SIDES = { L: { sh: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27, heel: 29, toe: 31 }, R: { sh: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28, heel: 30, toe: 32 } };

/* ================= gym analysis ================= */
function analyzeGym(T, hcm) {
  const cfg = EX[exKey], { raw, n, FPS } = T;
  if (raw.filter(Boolean).length < n * .4) fail('eGymBody');
  let vl = 0, vr = 0; for (const p of raw) if (p) { for (const k of Object.values(SIDES.L)) vl += p[k].v; for (const k of Object.values(SIDES.R)) vr += p[k].v; }
  const I = vl >= vr ? SIDES.L : SIDES.R;
  const P = cleanTracks(T, { ...I, nose: 0 }, 1);
  const S = { knee: [], hip: [], elbow: [], torso: [], line: [] };
  for (let i = 0; i < n; i++) {
    S.knee.push(ang(P.hip[i], P.knee[i], P.ankle[i])); S.hip.push(ang(P.sh[i], P.hip[i], P.knee[i]));
    S.elbow.push(ang(P.sh[i], P.elbow[i], P.wrist[i])); S.line.push(ang(P.sh[i], P.hip[i], P.ankle[i]));
    S.torso.push(Math.abs(Math.atan2(P.sh[i][0] - P.hip[i][0], -(P.sh[i][1] - P.hip[i][1])) * 180 / Math.PI));
  }
  for (const k in S) S[k] = avgN(S[k], 1);
  const seg = (a, b) => P[a].map((p, i) => Math.hypot(p[0] - P[b][i][0], p[1] - P[b][i][1]));
  const legs = seg('hip', 'knee').map((v, i) => v + seg('knee', 'ankle')[i]);
  const ests = [.491 * hcm / pct(legs, .9), .288 * hcm / pct(seg('sh', 'hip'), .9)];
  const cmpx = cfg.prim === 'knee' ? ests[0] : Math.min(...ests.filter(isFinite));
  const M = P[cfg.move], mx = M.reduce((s, p) => s + p[0], 0) / n, my = M.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0, syy = 0, sxy = 0; for (const p of M) { const a = p[0] - mx, b = p[1] - my; sxx += a * a; syy += b * b; sxy += a * b; }
  const th = .5 * Math.atan2(2 * sxy, sxx - syy); let ux = Math.cos(th), uy = Math.sin(th); if (uy > 0) { ux = -ux; uy = -uy; }
  const pos = M.map(p => ((p[0] - mx) * ux + (p[1] - my) * uy) * cmpx);
  const vel = avgN(pos.map((v, i) => (pos[Math.min(n - 1, i + 1)] - pos[Math.max(0, i - 1)]) / ((Math.min(n - 1, i + 1) - Math.max(0, i - 1)) / FPS) / 100), 1);
  const Ang = S[cfg.prim], lo5 = pct(Ang, .05), hi95 = pct(Ang, .95), rg = hi95 - lo5;
  if (rg < 20) fail('eNoReps');
  const lo = lo5 + .4 * rg, hi = hi95 - .4 * rg, bots = []; let st = 'ext', mi = 0;
  for (let i = 0; i < n; i++) { if (st === 'ext' && Ang[i] < lo) { st = 'con'; mi = i; } if (st === 'con') { if (Ang[i] < Ang[mi]) mi = i; if (Ang[i] > hi) { bots.push(mi); st = 'ext'; } } }
  if (st === 'con' && Ang[n - 1] - Ang[mi] > .25 * rg) bots.push(mi);
  const argmax = (s, e) => { let k = s; for (let i = s; i <= e; i++) if (Ang[i] > Ang[k]) k = i; return k; };
  const reps0 = bots.map((b, k) => {
    const pt = argmax(k ? bots[k - 1] : 0, b), nt = argmax(b, k < bots.length - 1 ? bots[k + 1] : n - 1);
    let a = pt; for (let i = b; i >= pt; i--) if (Ang[i] >= Ang[pt] - 4) { a = i; break; }
    let z = nt; for (let i = b; i <= nt; i++) if (Ang[i] >= Ang[nt] - 4) { z = i; break; }
    const rng = (arr, f = x => x) => { const vs = []; for (let i = a; i <= z; i++) vs.push(f(arr[i])); return pct(vs, .9) - pct(vs, .1); };
    const toward = (b - a) / FPS, away = (z - b) / FPS, ecc = cfg.ecc === 'toward' ? toward : away, con = cfg.ecc === 'toward' ? away : toward;
    let dwell = 0; for (let i = a; i <= z; i++) if (Ang[i] < Ang[b] + 4) dwell++; dwell = Math.max(0, (dwell - 1) / FPS);
    let stall = false;
    if (cfg.ecc === 'toward') { let r = Ang[b]; for (let i = b; i <= z; i++) { r = Math.max(r, Ang[i]); if (r - Ang[i] > 6) stall = true; } }
    else { let r = Ang[a]; for (let i = a; i <= b; i++) { r = Math.min(r, Ang[i]); if (Ang[i] - r > 6) stall = true; } }
    const travel = rng(pos) / 100; let line = 999; for (let i = a; i <= z; i++) line = Math.min(line, S.line[i]);
    return { a, b, z, minA: Ang[b], maxA: Math.max(Ang[pt], Ang[nt]), ecc, con, dwell, stall, mean: con > 0 ? travel / con : 0,
      torso: rng(S.torso), heel: rng(P.heel, p => p[1]) * cmpx, swing: rng(P.hip, p => p[0]) * cmpx,
      drift: rng(P.elbow.map((p, i) => p[0] - P.sh[i][0])) * cmpx, line, lean: S.torso[b], chin: (P.wrist[b][1] - P.nose[b][1]) * cmpx,
      drop: Math.min(Ang[pt], Ang[nt]) - Ang[b] };
  });
  const reps = reps0.filter(r => r.drop >= .45 * rg && (r.b - r.a) / FPS >= .25 && (r.z - r.b) / FPS >= .25);
  if (!reps.length) fail('eNoFull');
  const best = Math.min(...reps.map(r => r.minA)), medCon = median(reps.map(r => r.con));
  for (const r of reps) { r.tempo = Math.abs(r.con - medCon) / (medCon || 1); r.cr = cfg.checks.map(c => c.f(r, best)); r.vals = cfg.checks.map(c => c.v(r, best));
    r.score = Math.round(100 * r.cr.reduce((s, v) => s + v, 0) / r.cr.length); }
  const avgCr = cfg.checks.map((c, j) => reps.reduce((s, r) => s + r.cr[j], 0) / reps.length);
  const order = avgCr.map((v, j) => j).sort((x, y) => avgCr[y] - avgCr[x]);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const nm of ['sh', 'hip', 'knee', 'ankle', 'wrist', 'toe', 'nose']) for (const p of P[nm]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const total = Math.round(reps.reduce((s, r) => s + r.score, 0) / reps.length);
  return { kind: 'gym', cfg, P, S, vel, reps, avgCr, total, strong: order.slice(0, 2).filter(j => avgCr[j] >= .8), fixI: order.at(-1), n, FPS, box: [x0, y0, x1, y1], vw: T.vw, vh: T.vh, dur: T.dur, t0: T.t0 };
}

/* ================= running analysis ================= */
function analyzeRun(T, hcm) {
  const { raw, n, FPS } = T;
  if (raw.filter(Boolean).length < n * .5) fail('eRunBody');
  const names = { nose: 0 }; for (const s of 'LR') for (const [k, j] of Object.entries(SIDES[s])) names[k + s] = j;
  const P = cleanTracks(T, names, 2);
  const mid = k => P[k + 'L'].map((p, i) => [(p[0] + P[k + 'R'][i][0]) / 2, (p[1] + P[k + 'R'][i][1]) / 2]);
  const HIP = mid('hip'), SH = mid('sh');
  const legs = []; for (const s of 'LR') for (let i = 0; i < n; i++) legs.push(Math.hypot(P['hip' + s][i][0] - P['knee' + s][i][0], P['hip' + s][i][1] - P['knee' + s][i][1]) + Math.hypot(P['knee' + s][i][0] - P['ankle' + s][i][0], P['knee' + s][i][1] - P['ankle' + s][i][1]));
  const leg90 = pct(legs, .9), cmpx = .491 * hcm / leg90;
  const dirx = Math.sign(HIP[n - 1][0] - HIP[0][0]) || 1;
  const hv = HIP.map((p, i) => (HIP[Math.min(n - 1, i + 1)][0] - HIP[Math.max(0, i - 1)][0]) / ((Math.min(n - 1, i + 1) - Math.max(0, i - 1)) / FPS) * cmpx / 100 * dirx);
  const speed = median(hv);
  if (!(speed > .8)) fail('eRunMove');
  const knee = {}, elbow = {};
  for (const s of 'LR') { knee[s] = avgN(P['hip' + s].map((_, i) => ang(P['hip' + s][i], P['knee' + s][i], P['ankle' + s][i])), 2); elbow[s] = avgN(P['sh' + s].map((_, i) => ang(P['sh' + s][i], P['elbow' + s][i], P['wrist' + s][i])), 2); }
  const lean = avgN(SH.map((p, i) => Math.atan2((p[0] - HIP[i][0]) * dirx, HIP[i][1] - p[1]) * 180 / Math.PI), 3);
  const footV = s => medN(P['heel' + s].map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const fa = (P['heel' + s][a][0] + P['toe' + s][a][0]) / 2, fb = (P['heel' + s][b][0] + P['toe' + s][b][0]) / 2; return Math.abs(fb - fa) / ((b - a) / FPS) * cmpx / 100; }), 2);
  const mess = s => { const fv = footV(s); let m = 0; for (const v of fv) if (v > .4 * speed && v < 1.4 * speed) m++;
    let lowv = 0; for (const p of raw) if (p) for (const k of ['ankle', 'heel', 'toe']) if (p[SIDES[s][k]].v < .6) lowv++; return m / n + lowv / (3 * n); };
  const NEAR = mess('L') <= mess('R') ? 'L' : 'R', FAR = NEAR === 'L' ? 'R' : 'L';
  // ground contacts of the near foot
  const fv = footV(NEAR), low = P['heel' + NEAR].map((h, i) => Math.max(h[1], P['toe' + NEAR][i][1])), ground = pct(low, .92);
  const on = fv.map((v, i) => v < .6 * speed && low[i] > ground - .12 * leg90);
  for (let i = 1; i < n - 1; i++) if (!on[i] && on[i - 1] && on[i + 1]) on[i] = true;
  const minLen = Math.max(3, Math.round(.08 * FPS)), back = Math.round(.17 * FPS), steps = [];
  for (let i = 0; i < n; i++) {
    if (!on[i]) continue; let j = i; while (j + 1 < n && on[j + 1]) j++;
    if (j - i + 1 >= minLen) {
      const sy = median(low.slice(i, j + 1)); let k = i;
      while (k > 0 && i - k < back && low[k - 1] > sy - .03 * leg90) k--;
      const full = k > 0 && j < n - 1, ic = k, s = NEAR;
      const shin = Math.atan2((P['ankle' + s][ic][0] - P['knee' + s][ic][0]) * dirx, P['ankle' + s][ic][1] - P['knee' + s][ic][1]) * 180 / Math.PI;
      const over = (P['ankle' + s][ic][0] - HIP[ic][0]) * dirx * cmpx;
      const foot = Math.atan2(P['heel' + s][ic][1] - P['toe' + s][ic][1], (P['toe' + s][ic][0] - P['heel' + s][ic][0]) * dirx) * 180 / Math.PI;
      steps.push({ ic, to: j, full, shin, over, foot, strike: foot > 8 ? 'heel' : foot < -4 ? 'forefoot' : 'midfoot', kneeIC: knee[s][ic],
        gct: full ? (j - ic + 1) / FPS * 1000 : null });
    }
    i = j;
  }
  if (steps.length < 2) fail('eRun2');
  const ics = steps.map(s => s.ic), stepT = median(ics.slice(1).map((v, i) => (v - ics[i]) / FPS / 2));
  const cad = 60 / stepT, stepLen = speed * stepT;
  const vos = ics.slice(1).map((b, i) => { let mn = 1e9, mx = -1e9; for (let k = ics[i]; k <= b; k++) { mn = Math.min(mn, HIP[k][1]); mx = Math.max(mx, HIP[k][1]); } return (mx - mn) * cmpx; });
  const vo = median(vos), gcts = steps.filter(s => s.gct).map(s => s.gct), gct = gcts.length ? median(gcts) : null;
  const leanM = median(lean), elb = median([...elbow.L, ...elbow.R]);
  for (const st of steps) { st.cr = RUN_STEP.map(c => c.f(st)); st.vals = RUN_STEP.map(c => c.v(st)); st.score = Math.round(100 * st.cr.reduce((a, b) => a + b, 0) / 4); }
  const overall = [
    { id: 'r_cad', n: 'Cadence 165+', c: lin(cad, 168, 148), v: `${cad.toFixed(0)} spm` },
    { id: 'r_bounce', n: 'Low bounce', c: lin(vo, 9, 13), v: `${vo.toFixed(1)} cm` },
    { id: 'r_lean', n: 'Slight forward lean', c: leanM >= 2 && leanM <= 12 ? 1 : leanM < 2 ? lin(leanM, 2, -6) : lin(leanM, 12, 20), v: `${leanM.toFixed(0)}°` },
    { id: 'r_arms', n: 'Relaxed arms', c: elb >= 70 && elb <= 110 ? 1 : elb < 70 ? lin(elb, 70, 45) : lin(elb, 110, 140), v: `${elb.toFixed(0)}°` }];
  const stepAvg = RUN_STEP.map((c, j) => steps.reduce((s, st) => s + st.cr[j], 0) / steps.length);
  const checks = [...RUN_STEP.map((c, j) => ({ id: c.id, n: c.s, c: stepAvg[j] })), ...overall.map(o => ({ id: o.id, n: o.n, c: o.c, v: o.v }))];
  const total = Math.round(.6 * (steps.reduce((s, st) => s + st.score, 0) / steps.length) + .4 * 100 * overall.reduce((s, o) => s + o.c, 0) / 4);
  const order = checks.map((c, j) => j).sort((a, b) => checks[b].c - checks[a].c);
  const bodyH = median(P.nose.map((p, i) => Math.max(P.ankleL[i][1], P.ankleR[i][1]) - p[1])) * 1.12;
  const segLen = (a, b) => median(P[a].map((p, i) => Math.hypot(p[0] - P[b][i][0], p[1] - P[b][i][1])));
  const fore = segLen('wrist' + NEAR, 'elbow' + NEAR), upper = segLen('elbow' + NEAR, 'sh' + NEAR);
  return { kind: 'run', P, HIP, SH, knee, lean, steps, NEAR, FAR, cmpx, speed, pace: 1000 / speed / 60, cad, stepLen, vo, gct, leanM, elb, overall, checks, total,
    strong: order.slice(0, 2).filter(j => checks[j].c >= .8), fixI: order.at(-1), n, FPS, vw: T.vw, vh: T.vh, dur: T.dur, t0: T.t0, bodyH, fore, upper,
    camX: avgN(HIP.map(p => p[0]), Math.round(.35 * FPS)), hipY: median(HIP.map(p => p[1])) };
}

/* ================= drawing ================= */
const C = { ok: '#8ef14a', bad: '#ff5a64', w: '#ffffff', cy: '#38d6ff', yel: '#ffd24d', g: '#9aa0ab', arm: '#d4d7de', far: 'rgba(200,203,210,.75)' };
const scol = s => s >= 90 ? C.ok : s >= 75 ? C.yel : C.bad;
const ccol = v => v >= .8 ? C.ok : C.bad;
let L = null;
function layout() {
  const W = LW, H = LH, { vw, vh } = A;
  if (A.kind === 'gym') {
    const s = Math.max(W / vw, H / vh), cx = (A.box[0] + A.box[2]) / 2, cy = (A.box[1] + A.box[3]) / 2;
    L = { s, ox: Math.min(0, Math.max(W - vw * s, (W - PANEL) / 2 - cx * s)), oy: Math.min(0, Math.max(H - vh * s, H / 2 - cy * s)) };
  } else {
    const s = Math.min(3, Math.max(H / vh, .5 * H / A.bodyH));
    L = { s, oy: Math.min(0, Math.max(H - vh * s, .46 * H - A.hipY * s)) };
  }
}
const oxAt = f => A.kind === 'gym' ? L.ox : Math.min(0, Math.max(LW - A.vw * L.s, (LW - PANEL) / 2 - interp(A.camX, f) * L.s));
const tp = (p, f) => [p[0] * L.s + oxAt(f), p[1] * L.s + L.oy];
function interp(arr, f) { const i = Math.max(0, Math.min(A.n - 1, Math.floor(f))), j = Math.min(A.n - 1, i + 1), t = Math.max(0, Math.min(1, f - i)), a = arr[i], b = arr[j];
  return Array.isArray(a) ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : a + (b - a) * t; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, o = {}) { ctx.font = `${o.w || 400} ${size}px ${o.f || FONT}`; ctx.fillStyle = o.c || C.w; ctx.textAlign = o.a || 'left'; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
function pill(label, x, y, col, size = 24) { ctx.font = `600 ${size}px ${FONT}`; const w = ctx.measureText(label).width + 22;
  x = Math.max(6, Math.min(LW - PANEL - w - 6, x)); rr(x, y - size, w, size + 10, (size + 10) / 2); ctx.fillStyle = 'rgba(12,13,16,.82)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); txt(label, x + 11, y + 1, size, { w: 600, c: col }); }
function segm(pts, col, w) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 5; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
function dot(p) { ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#0c0d10'; ctx.stroke(); }
function wrap(s, maxW, size) { ctx.font = `600 ${size}px ${FONT}`; const out = []; let line = '';
  for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; }
function watermark() { const H = LH; ctx.font = `600 22px ${FONT}`; const s = `Form Check · ${CFG.handle}`, w = ctx.measureText(s).width + 28;
  rr(20, H - 70, w, 44, 12); ctx.fillStyle = 'rgba(12,13,16,.72)'; ctx.fill(); txt(s, 34, H - 41, 22, { w: 600 }); }
function tipBox(lines, label) { const W = LW, H = LH, x0 = W - PANEL + 20, pw = PANEL - 40, ty = H - 172;
  rr(x0, ty, pw, 152, 12); ctx.fillStyle = 'rgba(255,210,77,.14)'; ctx.fill(); txt(label, x0 + 14, ty + 30, 17, { w: 600, c: C.yel });
  lines.slice(0, 4).forEach((ln, j) => txt(ln, x0 + 14, ty + 60 + j * 26, 19, { w: 600 })); }
function panelBg() { ctx.fillStyle = 'rgba(14,15,20,.86)'; ctx.fillRect(LW - PANEL, 0, PANEL, LH); }
function scoreCard(label, score, x0, pw, y) { rr(x0, y, pw, 124, 12); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
  txt(label, x0 + 16, y + 30, 17, { w: 600, c: C.g });
  if (score == null) txt('--', x0 + 16, y + 110, 80, { f: 'Anton,Impact', c: C.g });
  else { const w = txt(String(score), x0 + 16, y + 110, 84, { f: 'Anton,Impact', c: scol(score) }); txt('/100', x0 + 26 + w, y + 108, 24, { w: 600, c: C.g }); } }

/* --- gym frame --- */
function drawGym(tm) {
  const W = LW, H = LH, f = Math.max(0, Math.min(A.n - 1, (tm - A.t0) * A.FPS)), cfg = A.cfg;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.drawImage(video, L.ox, L.oy, A.vw * L.s, A.vh * L.s);
  let cur = null, last = null; A.reps.forEach((r, i) => { if (r.a <= f && f <= r.z) cur = i; if (r.z < f) last = i; });
  let main = C.w, post = C.w;
  if (cur != null) { const r = A.reps[cur], cr = r.cr, tI = cfg.ecc === 'toward' ? cfg.eccI : cfg.smoothI, aI = cfg.ecc === 'away' ? cfg.eccI : 1;
    main = f < r.b - .5 ? ccol(cr[tI]) : f <= r.b + 3 ? ccol(cr[0]) : ccol(cr[aI]); post = ccol(cr[cfg.postI]); }
  const J = {}; for (const nm of ['sh', 'elbow', 'wrist', 'hip', 'knee', 'ankle', 'heel', 'toe']) J[nm] = tp(interp(A.P[nm], f), f);
  for (let k = Math.max(0, Math.floor(f) - 37); k <= f; k++) { const p = tp(A.P[cfg.move][k], f); ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 7); ctx.fillStyle = `rgba(255,255,255,${.25 + .75 * (1 - (f - k) / 37)})`; ctx.fill(); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const leg = cfg.prim === 'knee';
  if (leg) { segm([J.sh, J.elbow, J.wrist], C.arm, 5); segm([J.sh, J.hip], post, 7); segm([J.hip, J.knee, J.ankle], main, 7); segm([J.heel, J.toe], C.arm, 4); }
  else { segm([J.sh, J.hip, J.knee, J.ankle], post, 6); segm([J.sh, J.elbow, J.wrist], main, 7); }
  for (const nm of ['sh', 'elbow', 'wrist', 'hip', 'knee', 'ankle']) dot(J[nm]);
  if (leg) { pill(`knee ${Math.round(interp(A.S.knee, f))}°`, J.knee[0] + 18, J.knee[1] - 22, main); pill(`hip ${Math.round(interp(A.S.hip, f))}°`, J.hip[0] - 150, J.hip[1] + 50, post); }
  else pill(`elbow ${Math.round(interp(A.S.elbow, f))}°`, J.elbow[0] + 18, J.elbow[1] - 22, main);
  watermark();
  // panel
  const R = A.reps, x0 = W - PANEL + 20, x1 = W - 20, pw = x1 - x0, shown = cur != null ? cur : last;
  panelBg();
  txt(cfg.name.toUpperCase(), x0, 62, cfg.name.length > 10 ? 38 : 46, { f: 'Anton,Impact,sans-serif' });
  txt(shown == null ? 'side view · getting set' : `side view · rep ${shown + 1} of ${R.length}`, x0, 92, 19, { c: C.g });
  scoreCard(last == null ? 'REP SCORE' : `REP ${last + 1} SCORE`, last == null ? null : R[last].score, x0, pw, 112);
  let y = 258; const cw = (pw - 30) / 6, ch = 46;
  R.slice(0, 18).forEach((r, i) => { const cx = x0 + (i % 6) * (cw + 6), cy = y + Math.floor(i / 6) * (ch + 8);
    rr(cx, cy, cw, ch, 7); ctx.fillStyle = cur === i ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'; ctx.fill();
    if (r.z < f) { txt(String(r.score), cx + cw / 2, cy + 31, 22, { f: 'Anton,Impact', c: scol(r.score), a: 'center' }); ctx.fillStyle = scol(r.score); ctx.fillRect(cx + 6, cy + ch - 6, cw - 12, 3); }
    else txt(String(i + 1), cx + cw / 2, cy + 30, 18, { c: '#666b75', a: 'center' }); });
  y = 258 + Math.ceil(Math.min(R.length, 18) / 6) * (ch + 8) + 30;
  txt(t('pSpeed'), x0, y, 22, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
  const v = interp(A.vel, f), mv = Math.abs(v) > .04 && cur != null;
  const w = txt(mv ? Math.abs(v).toFixed(2) : '0.00', x0, y + 90, 76, { f: 'Anton,Impact' }); txt('m/s', x0 + w + 8, y + 88, 20, { c: C.g });
  txt(mv ? (v > 0 ? '▲ going up' : '▼ going down') : '● still', x0 + w + 8, y + 60, 19, { w: 600, c: mv ? (v > 0 ? C.cy : '#ff7396') : C.g });
  y += 128; const gh = 96, lo = 40, hi = 180, mapY = a => y + 14 + gh - (Math.max(lo, Math.min(hi, a)) - lo) / (hi - lo) * gh;
  txt(`${cfg.prim === 'knee' ? 'Knee' : 'Elbow'} angle, last 6 s`, x0, y, 18, { w: 600, c: C.g }); rr(x0, y + 14, pw, gh, 8); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill();
  ctx.beginPath(); const span = 6 * A.FPS, k0 = Math.max(0, Math.floor(f - span));
  for (let k = k0; k <= f; k++) { const xx = x0 + (k - (f - span)) / span * pw; k === k0 ? ctx.moveTo(xx, mapY(A.S[cfg.prim][k])) : ctx.lineTo(xx, mapY(A.S[cfg.prim][k])); }
  ctx.strokeStyle = C.cy; ctx.lineWidth = 3; ctx.stroke();
  y += gh + 56;
  if (shown != null) { const r = R[shown], fin = r.z < f, tw = cfg.ecc === 'toward';
    txt(t('pRep', { n: shown + 1 }), x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
    [[t('pBend'), f >= r.b ? `${Math.round(r.minA)}°` : '…'], [t('pOpen'), fin ? `${Math.round(r.maxA)}°` : '…'],
     [t('pDownUp'), fin ? `${(tw ? r.ecc : r.con).toFixed(1)} s / ${(tw ? r.con : r.ecc).toFixed(1)} s` : '…'], [t('pAvg'), fin ? `${r.mean.toFixed(2)} m/s` : '…']]
      .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); }); }
  y += 182;
  txt(t('pChecks', { n: cfg.checks.length }) + (last != null ? ` · ${t('rep')} ${last + 1}` : ''), x0, y, 19, { w: 600 });
  cfg.checks.forEach((c, j) => { const yy = y + 33 + j * 29; let mk = '·', mc = C.g;
    if (last != null) { const v2 = R[last].cr[j]; [mk, mc] = v2 >= .99 ? ['✓', C.ok] : v2 >= .6 ? ['~', C.yel] : ['✗', C.bad]; }
    txt(mk, x0, yy, 21, { w: 800, c: mc }); txt(mS(c), x0 + 26, yy, 18, { c: last != null ? C.w : C.g });
    if (last != null) txt(R[last].vals[j], x1, yy, 15, { c: C.g, a: 'right' }); });
  tipBox(wrap(cTip(cfg.checks[A.fixI]), pw - 28, 19), t('mainFix'));
}

/* --- running frame --- */
function drawRun(tm, view) {
  const W = LW, H = LH, f = Math.max(0, Math.min(A.n - 1, (tm - A.t0) * A.FPS)), ox = oxAt(f);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.drawImage(video, ox, L.oy, A.vw * L.s, A.vh * L.s);
  const N = A.NEAR, F = A.FAR, J = {}, Q = {};
  for (const k of ['sh', 'elbow', 'wrist', 'hip', 'knee', 'ankle', 'heel', 'toe']) { J[k] = tp(interp(A.P[k + N], f), f); Q[k] = tp(interp(A.P[k + F], f), f); }
  const hip = tp(interp(A.HIP, f), f), sh = tp(interp(A.SH, f), f);
  let cur = null, last = null; A.steps.forEach((s, i) => { if (s.ic <= f && f <= s.to) cur = i; if (s.ic <= f) last = i; });
  const groundY = Math.max(J.heel[1], J.toe[1], Q.heel[1], Q.toe[1]);
  for (let k = Math.max(0, Math.floor(f) - A.FPS); k <= f; k += 2) { const p = tp(A.HIP[k], f); ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, 7); ctx.fillStyle = `rgba(56,214,255,${.2 + .8 * (1 - (f - k) / A.FPS)})`; ctx.fill(); }
  ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(hip[0], groundY + 30); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  segm([Q.hip, Q.knee, Q.ankle, Q.toe], C.far, 4); segm([Q.sh, Q.elbow, Q.wrist], C.far, 4);
  const leanC = ccol(A.overall[2].c), armC = ccol(A.overall[3].c), legC = cur != null ? (A.steps[cur].score >= 80 ? C.ok : C.bad) : C.w;
  segm([hip, sh], leanC, 7);
  const fi = Math.round(f), armOK = Math.hypot(A.P['wrist' + N][fi][0] - A.P['elbow' + N][fi][0], A.P['wrist' + N][fi][1] - A.P['elbow' + N][fi][1]) < 1.5 * A.fore
    && Math.hypot(A.P['elbow' + N][fi][0] - A.P['sh' + N][fi][0], A.P['elbow' + N][fi][1] - A.P['sh' + N][fi][1]) < 1.5 * A.upper;
  if (armOK) segm([J.sh, J.elbow, J.wrist], armC, 6); segm([J.hip, J.knee, J.ankle], legC, 7); segm([J.heel, J.toe], legC, 5);
  if (cur != null) { ctx.beginPath(); ctx.arc((J.heel[0] + J.toe[0]) / 2, (J.heel[1] + J.toe[1]) / 2 + 6, 26, 0, 7); ctx.fillStyle = legC === C.ok ? 'rgba(142,241,74,.25)' : 'rgba(255,90,100,.25)'; ctx.fill(); }
  for (const k of armOK ? ['sh', 'elbow', 'wrist', 'hip', 'knee', 'ankle'] : ['sh', 'hip', 'knee', 'ankle']) dot(J[k]);
  pill(`knee ${Math.round(interp(A.knee[N], f))}°`, J.knee[0] + 22, J.knee[1] - 10, legC);
  pill(`lean ${Math.round(interp(A.lean, f))}°`, sh[0] - 175, sh[1] - 30, leanC, 22);
  if (view.freeze != null) {
    const st = A.steps[view.freeze], c1 = ccol(st.cr[1]), c0 = ccol(st.cr[0]), y = groundY + 34, a = hip[0], b = J.ankle[0];
    ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.moveTo(a, y - 10); ctx.lineTo(a, y + 10); ctx.moveTo(b, y - 10); ctx.lineTo(b, y + 10); ctx.strokeStyle = c1; ctx.lineWidth = 4; ctx.stroke();
    pill(`foot ${st.over.toFixed(0)} cm ahead`, Math.min(a, b) - 20, y + 48, c1, 22);
    ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(J.knee[0], J.knee[1]); ctx.lineTo(J.knee[0], J.ankle[1] + 10); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
    pill(`shin ${st.shin.toFixed(0)}°`, J.knee[0] + 24, (J.knee[1] + J.ankle[1]) / 2 + 18, c0, 22);
    rr(24, 24, 470, 64, 14); ctx.fillStyle = 'rgba(12,13,16,.86)'; ctx.fill();
    txt(`LANDING ${view.freeze + 1}`, 44, 68, 34, { f: 'Anton,Impact', c: scol(st.score) }); txt(`${st.score}/100 · ${t(st.strike)}`, 222, 66, 23, { w: 600 });
  }
  // speed tag
  rr(24, H - 132, 250, 50, 12); ctx.fillStyle = 'rgba(12,13,16,.8)'; ctx.fill();
  txt(view.phase === 'slow' ? '◀◀ SLOW-MO 0.5x' : '▶ REAL SPEED', 40, H - 96, 25, { f: 'Anton,Impact', c: view.phase === 'slow' ? C.yel : C.cy });
  watermark();
  // panel
  const x0 = W - PANEL + 20, x1 = W - 20, pw = x1 - x0; panelBg();
  txt('RUNNING FORM', x0, 60, 40, { f: 'Anton,Impact' }); txt('side view · ' + (view.phase === 'slow' ? 'slow-mo 0.5x' : 'real speed'), x0, 90, 19, { c: C.g });
  scoreCard('FORM SCORE', A.total, x0, pw, 108);
  let y = 254; txt(t('pLandings'), x0, y, 18, { w: 600, c: C.g });
  const shownSteps = A.steps.slice(0, 6), cw = (pw - 6 * (Math.min(6, shownSteps.length) - 1)) / Math.min(6, shownSteps.length);
  shownSteps.forEach((st, i) => { const cx = x0 + i * (cw + 6), cy = y + 12; rr(cx, cy, cw, 48, 8); ctx.fillStyle = cur === i ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'; ctx.fill();
    if (st.ic <= f) { txt(String(st.score), cx + cw / 2, cy + 33, 24, { f: 'Anton,Impact', c: scol(st.score), a: 'center' }); ctx.fillStyle = scol(st.score); ctx.fillRect(cx + 6, cy + 42, cw - 12, 3); }
    else txt(`L${i + 1}`, cx + cw / 2, cy + 31, 17, { c: '#666b75', a: 'center' }); });
  y = 346; txt(t('pRun'), x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
  const pm = Math.floor(A.pace), ps = Math.round((A.pace - pm) * 60);
  [[t('pPace'), `${pm}:${String(ps % 60).padStart(2, '0')} /km`], [t('pCad'), `${A.cad.toFixed(0)}`], [t('pStep'), `${A.stepLen.toFixed(2)} m`],
   [t('pContact'), A.gct ? `${A.gct.toFixed(0)} ms` : '--'], [t('pBounce'), `${A.vo.toFixed(1)} cm`], [t('pLean'), `${A.leanM.toFixed(0)}°`]]
    .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); });
  y = 582;
  if (last != null) { const st = A.steps[last];
    txt(t('pLanding', { n: last + 1 }), x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
    [[t('pShin'), `${st.shin.toFixed(0)}°`], [t('pAhead'), `${st.over.toFixed(0)} cm`], [t('pKneeL'), `${st.kneeIC.toFixed(0)}°`],
     [t('pContact'), st.gct ? `${st.gct.toFixed(0)} ms` : '--'], [t('pStrike'), t(st.strike)]]
      .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); }); }
  else { txt(t('pLanding', { n: '' }).trim(), x0, y, 21, { w: 600, c: C.g }); txt(t('landNote'), x0, y + 38, 18, { c: C.g }); }
  y = 790; txt(t('pChecks', { n: A.checks.length }), x0, y, 19, { w: 600 });
  A.checks.forEach((c, j) => { const yy = y + 33 + j * 29, [mk, mc] = c.c >= .9 ? ['✓', C.ok] : c.c >= .6 ? ['~', C.yel] : ['✗', C.bad];
    txt(mk, x0, yy, 21, { w: 800, c: mc }); txt(mS(c), x0 + 26, yy, 18); txt(String(Math.round(c.c * 100)), x1, yy, 16, { w: 600, c: C.g, a: 'right' }); });
  tipBox(wrap(cTip(A.checks[A.fixI]), pw - 28, 19), t('mainFix'));
}

/* --- end card --- */
function drawEnd(p) {
  const W = LW, H = LH;
  ctx.fillStyle = `rgba(12,13,16,${Math.min(1, p * 3) * .92})`; ctx.fillRect(0, 0, W, H);
  const a = Math.min(1, p * 3); ctx.globalAlpha = a;
  const sc = A.total, label = (A.kind === 'run' ? 'RUNNING FORM' : A.cfg.name.toUpperCase()) + ' ' + t('endScore');
  txt(label, W / 2, H * .3, 44, { f: 'Anton,Impact', a: 'center', c: C.g });
  txt(String(sc), W / 2, H * .3 + 220, 230, { f: 'Anton,Impact', a: 'center', c: scol(sc) });
  txt('/100', W / 2, H * .3 + 290, 40, { w: 600, a: 'center', c: C.g });
  txt(t('endLine1'), W / 2, H * .66, 40, { w: 800, a: 'center' });
  txt(t('endLine2', { h: CFG.handle }), W / 2, H * .66 + 60, 34, { w: 600, a: 'center', c: C.cy });
  txt(CFG.hashtag, W / 2, H * .66 + 120, 30, { w: 600, a: 'center', c: C.g });
  ctx.globalAlpha = 1;
}

/* ================= playback / export ================= */
const view = { phase: 'idle', freeze: null, endP: 0 };
function draw(tm) { if (!A) return; ctx.setTransform(KS, 0, 0, KS, 0, 0); if (A.kind === 'gym') drawGym(tm); else drawRun(tm, view); if (view.phase === 'end') drawEnd(view.endP); }
let running = false, stopReq = false, paused = false, exporting = false;
function loop() { if (!running) return; draw(video.currentTime); requestAnimationFrame(loop); }
const frame = () => new Promise(r => requestAnimationFrame(r));
async function holdWhilePaused() { while (paused && !stopReq) await sleep(60); }
async function playRange(rate, freezes) {
  await seek(A.t0); video.playbackRate = rate; let fi = 0;
  await video.play();
  while (true) {
    await frame();
    if (stopReq) { video.pause(); return; }
    if (paused) { video.pause(); await holdWhilePaused(); if (stopReq) return; await video.play(); }
    const tm = video.currentTime;
    if (freezes && fi < freezes.length && tm >= freezes[fi]) {
      video.pause(); view.freeze = fi; let held = 0;
      while (held < 950 && !stopReq) { await sleep(50); if (!paused) held += 50; }
      view.freeze = null; fi++; if (stopReq) return; await video.play();
    }
    if (video.ended || tm >= A.t0 + A.dur - .02) { video.pause(); return; }
  }
}
async function sequence(onProgress) {
  running = true; stopReq = false; paused = false; setPlayUI(); requestAnimationFrame(loop);
  try {
    view.phase = 'real'; await playRange(1, null);
    if (A.kind === 'run' && !stopReq) { view.phase = 'slow'; await playRange(.5, A.steps.map(s => A.t0 + s.ic / A.FPS)); }
    if (!stopReq) { view.phase = 'end'; let el = 0; while (el < 1800 && !stopReq) { const t0 = performance.now(); await frame(); if (!paused) el += performance.now() - t0; view.endP = el / 1800; } }
  } finally { video.playbackRate = 1; running = false; paused = false; view.freeze = null; setPlayUI(); }
}
async function resetView() { view.phase = A.kind === 'run' ? 'real' : 'idle'; await seek(A.t0); draw(A.t0); }
function setPlayUI() {
  const playing = running && !paused;
  $('stage').classList.toggle('playing', playing);
  $('playBtn').textContent = playing ? `❚❚ ${t('pause')}` : `▶ ${t('play')}`;
  $('bigPlay').textContent = playing ? '❚❚' : '▶'; $('bigPlay').setAttribute('aria-label', playing ? t('pause') : t('play'));
  $('playBtn').disabled = exporting; $('bigPlay').disabled = exporting;
}
async function togglePlay() {
  if (!A || exporting) return;
  if (running) { paused = !paused; setPlayUI(); return; }
  await sequence(); if (!exporting) await resetView();
}
$('playBtn').addEventListener('click', togglePlay);
$('bigPlay').addEventListener('click', togglePlay);
$('ctrl').addEventListener('click', e => { if (e.target === $('ctrl')) togglePlay(); });

// planned length of the coach video, for the progress bar
const plannedSec = () => A.dur + (A.kind === 'run' ? A.dur * 2 + A.steps.length * .95 : 0) + 1.8;
let lastBlob = null, lastName = '', lastFmt = null;
async function makeVideo() {
  if (!cv.captureStream || !window.MediaRecorder) throw new UErr(t('noRecord'));
  if (running) { stopReq = true; while (running) await sleep(30); }
  exporting = true; setPlayUI(); $('dlBtn').disabled = true; $('rec').hidden = false;
  let tick;
  try {
    const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mime = types.find(x => MediaRecorder.isTypeSupported(x)) || '';
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9e6 }), chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data); const stopped = new Promise(r => rec.onstop = r);
    await seek(A.t0); draw(A.t0); rec.start(250);
    const t0 = performance.now(), tot = plannedSec();
    const upd = () => { const el = (performance.now() - t0) / 1000; $('recTxt').textContent = t('making', { s: Math.min(Math.round(el), Math.round(tot)), t: Math.round(tot) }); $('recFill').style.width = Math.min(100, el / tot * 100) + '%'; };
    upd(); tick = setInterval(upd, 300);
    await sequence(); await sleep(200); rec.stop(); await stopped;
    const ext = (rec.mimeType || mime).includes('mp4') ? 'mp4' : 'webm';
    lastBlob = new Blob(chunks, { type: ext === 'mp4' ? 'video/mp4' : 'video/webm' }); lastFmt = fmt;
    lastName = `form-check-${A.kind === 'run' ? 'running' : exKey}-${A.total}-${FMTS[fmt][3]}.${ext}`;
    $('recTxt').textContent = t('ready', { mb: (lastBlob.size / 1e6).toFixed(1), ext: ext.toUpperCase() }) + (ext === 'webm' ? ' · ' + t('webm') : '');
    $('recFill').style.width = '100%'; setTimeout(() => { if (!exporting) $('rec').hidden = true; }, 5000);
    $('shareBtn').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([lastBlob], lastName, { type: lastBlob.type })] }));
  } finally { clearInterval(tick); exporting = false; $('dlBtn').disabled = false; setPlayUI(); await resetView(); }
}
function saveBlob() { const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = lastName; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
$('dlBtn').addEventListener('click', async () => {
  if (!A || exporting) return;
  try { if (!lastBlob || lastFmt !== fmt) await makeVideo(); saveBlob(); }
  catch (e) { $('rec').hidden = false; $('recTxt').textContent = e.message || String(e); }
});
$('shareBtn').addEventListener('click', async () => {
  if (!lastBlob) return;
  try { await navigator.share({ files: [new File([lastBlob], lastName, { type: lastBlob.type })], text: caption() }); }
  catch (e) { if (e && e.name !== 'AbortError') { $('recTxt').textContent = t('shareFail'); } }
});
function caption() {
  const what = A.kind === 'run' ? t('whatRun') : t('whatGym', { ex: A.cfg.name });
  return t('caption', { what, s: A.total, h: CFG.handle, tag: CFG.hashtag });
}

/* ================= results ================= */
const tdCol = v => v >= .99 ? 'var(--ok)' : v >= .6 ? 'var(--yel)' : 'var(--bad)';
const verdict = sc => t(sc >= 90 ? 'vTop' : sc >= 75 ? 'vGood' : sc >= 60 ? 'vMid' : 'vLow');
const stat = v => v >= .9 ? ['ok', '✓', 'var(--ok)'] : v >= .6 ? ['mid', '~', 'var(--yel)'] : ['bad', '✗', 'var(--bad)'];
function checkRow(c, credit, yours, extra) {
  const [k, ic, col] = stat(credit);
  return `<div class="ck"><div class="ck-ic" style="color:${col};border-color:${col}">${ic}</div>
    <div class="ck-b"><div class="ck-h"><b>${esc(mS(c))}</b><span class="badge" style="color:${col};border-color:${col}">${esc(t(k))}</span></div>
    <p>${esc(mWhat(c))}</p>
    <div class="ck-n"><span>${esc(t('yours'))}: <b>${esc(yours)}</b></span><span>${esc(t('goalL'))}: <b>${esc(mGoal(c))}</b></span></div>
    ${extra ? `<div class="ck-x">${esc(extra)}</div>` : ''}</div></div>`;
}
function showResults() {
  const isRun = A.kind === 'run';
  const list = isRun ? A.checks : A.cfg.checks, fixC = list[A.fixI], items = isRun ? A.steps : A.reps;
  // one representative value per check
  const rows = list.map((c, j) => {
    if (isRun && j >= 4) return checkRow(c, c.c, c.v, '');
    const cr = items.map(it => it.cr[j]), pass = cr.filter(v => v >= .9).length;
    let wi = 0; cr.forEach((v, i) => { if (v < cr[wi]) wi = i; });
    const typical = items.map(it => it.vals[j])[Math.floor(items.length / 2)];
    const extra = t(isRun ? 'passLand' : 'passReps', { k: pass, n: items.length }) + (pass < items.length ? ' · ' + t(isRun ? 'weakLand' : 'weakRep', { i: wi + 1, v: items[wi].vals[j] }) : '');
    return checkRow(c, isRun ? c.c : A.avgCr[j], typical, extra);
  });
  const order = list.map((c, j) => j).sort((x, y) => (isRun ? list[x].c : A.avgCr[x]) - (isRun ? list[y].c : A.avgCr[y]));
  const title = isRun ? `${t('runTitle')} · ${A.steps.length} ${t('landings')}` : `${A.cfg.name} · ${A.reps.length} ${t('reps')}`;
  let nums = '';
  if (isRun) {
    const pm = Math.floor(A.pace), ps = Math.round((A.pace - pm) * 60) % 60;
    nums = `<div class="pills">${[['pace', `${pm}:${String(ps).padStart(2, '0')}/km`, 'hPace'], ['cadence', `${A.cad.toFixed(0)}`, 'hCad'], ['step', `${A.stepLen.toFixed(2)} m`, 'hStep'],
      ['contact', A.gct ? `${A.gct.toFixed(0)} ms` : '--', 'hContact'], ['bounce', `${A.vo.toFixed(1)} cm`, 'hBounce'], ['lean', `${A.leanM.toFixed(0)}°`, 'hLean']]
      .map(([k, v, h]) => `<div class="pl"><b style="font-size:22px">${esc(v)}</b><span>${esc(t(k))}</span><small>${esc(t(h))}</small></div>`).join('')}</div>`;
  } else {
    nums = `<div class="pills">${A.reps.map((r, i) => `<div class="pl"><b style="color:${scol(r.score)}">${r.score}</b><span>${esc(t('rep'))} ${i + 1}</span></div>`).join('')}</div>`;
  }
  const detailRows = isRun
    ? `<table><thead><tr><th>${esc(t('landing'))}</th><th>${esc(t('score'))}</th>${RUN_STEP.map(c => `<th>${esc(mS(c))}</th>`).join('')}<th>${esc(t('pStrike'))}</th></tr></thead><tbody>
      ${A.steps.map((s, i) => `<tr><td>${i + 1}</td><td style="color:${scol(s.score)};font-weight:600">${s.score}</td>${s.vals.map((v, j) => `<td style="color:${tdCol(s.cr[j])}">${esc(v)}</td>`).join('')}<td>${esc(t(s.strike))}</td></tr>`).join('')}</tbody></table>`
    : `<table><thead><tr><th>${esc(t('rep'))}</th><th>${esc(t('score'))}</th>${A.cfg.checks.map(c => `<th>${esc(mS(c))}</th>`).join('')}</tr></thead><tbody>
      ${A.reps.map((r, i) => `<tr><td>${i + 1}</td><td style="color:${scol(r.score)};font-weight:600">${r.score}</td>${r.vals.map((v, j) => `<td style="color:${tdCol(r.cr[j])}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const fixYours = isRun && A.fixI >= 4 ? fixC.v : (() => { const vals = items.map(it => it.vals[A.fixI]); return vals[Math.floor(vals.length / 2)]; })();
  $('results').innerHTML = `
    <div class="res-top"><div class="big" style="color:${scol(A.total)}">${A.total}</div>
      <div><div class="verdict" style="color:${scol(A.total)}">${esc(verdict(A.total))}</div><h2 style="font-size:28px">${esc(title)}</h2>
      <div class="sub">${esc(t('scoreOf'))}</div></div></div>
    <p class="summary">${esc(t('summary', { v: verdict(A.total), fix: mS(fixC) }))}</p>
    <div class="fixcard"><h3>${esc(t('fix'))}: ${esc(mS(fixC))}</h3>
      <div class="ck-n"><span>${esc(t('yours'))}: <b>${esc(fixYours)}</b></span><span>${esc(t('goalL'))}: <b>${esc(mGoal(fixC))}</b></span></div>
      <p><b>${esc(t('means'))}:</b> ${esc(mWhat(fixC))}</p><p><b>${esc(t('how'))}:</b> ${esc(cTip(fixC))}</p></div>
    <div class="box" style="margin-top:14px"><h3>${esc(t('good'))}</h3>${A.strong.length ? A.strong.map(j => `<p class="ok">✓ ${esc(cGood(list[j]))}</p>`).join('') : `<p>${esc(t('noneStrong'))}</p>`}</div>
    ${nums}
    <h3 class="h3">${esc(t('allChecks'))}</h3>
    <div class="cks">${order.map(j => rows[j]).join('')}</div>
    <details class="sec"><summary>${esc(t(isRun ? 'detailsRun' : 'details'))}</summary><div class="scroll">${detailRows}</div></details>
    <div class="sec"><p class="lbl">${esc(t('capTitle'))}</p><div class="cap" id="capTxt"></div>
    <div class="row" style="margin-top:10px"><button class="ghost" id="capBtn" type="button">${esc(t('copy'))}</button></div>
    <p class="note">${esc(t('tagNote', { h: CFG.handle }))}</p></div>`;
  $('results').hidden = false;
  $('capTxt').textContent = caption();
  $('capBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(caption()); $('capBtn').textContent = t('copied'); } catch (e) { $('capBtn').textContent = t('copyFail'); } });
}

/* ================= language switch ================= */
function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : lang === 'hi' ? 'hi' : 'hi-Latn';
  for (const el of document.querySelectorAll('[data-t]')) { if (el.id === 'fileName' && file) continue; el.textContent = t(el.dataset.t); }
  for (const el of document.querySelectorAll('[data-h]')) el.innerHTML = t(el.dataset.h);   // our own fixed strings
  $('byLink').href = CFG.instagram; $('byLink').textContent = t('by', { h: CFG.handle });
  $('footer').textContent = t('footer', { h: CFG.handle });
  $('dlBtn').textContent = `⬇ ${t('download')}`; $('shareBtn').textContent = `↗ ${t('share')}`;
  for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.l === lang);
  setPlayUI();
  if (A) { showResults(); if (!running) draw(video.currentTime); status(A.kind === 'run' ? t('doneRun', { n: A.steps.length }) : t('doneGym', { n: A.reps.length })); }
}
$('lang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.l; try { localStorage.setItem('fc_lang', lang); } catch (x) { } applyLang(); });

/* ================= go ================= */
$('goBtn').addEventListener('click', async () => {
  if (!file) return; const btn = $('goBtn'); btn.disabled = true; $('results').hidden = true;
  if (running) { stopReq = true; while (running) await sleep(30); }
  A = null; lastBlob = null; $('stage').classList.remove('ready'); $('rec').hidden = true; $('shareBtn').hidden = true;
  try {
    const hcm = ((+$('ft').value || 5) * 12 + (+$('inch').value || 0)) * 2.54;
    status(t('loading'), .02);
    await loadTracker(mode === 'run' ? 'IMAGE' : 'VIDEO'); await prepVideo();
    const T = mode === 'run' ? await trackRun(60) : await trackGym(15);
    if (location.hash === '#debug') window.__T = T;
    status(t('numbers'), .95);
    A = mode === 'run' ? analyzeRun(T, hcm) : analyzeGym(T, hcm);
    if (location.hash === '#debug') window.__A = A;
    setCanvas(); layout();
    try { await document.fonts.load('40px Anton'); await document.fonts.load(`600 20px ${FONT}`); await document.fonts.load('600 20px "Noto Sans Devanagari"'); } catch (e) { }
    await resetView(); $('empty').hidden = true; $('stage').classList.add('ready'); setPlayUI();
    showResults(); status(A.kind === 'run' ? t('doneRun', { n: A.steps.length }) : t('doneGym', { n: A.reps.length }), 1);
    $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { console.error(e); status(e instanceof UErr ? e.message : (e.message === 'tracker' ? t('eTracker') : (e.message || String(e)))); }
  finally { btn.disabled = false; }
});
video.addEventListener('seeked', () => { if (A && !running && !exporting) draw(video.currentTime); });
applyLang();
}
