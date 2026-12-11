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

/* ================= exercises (gym) ================= */
const sameDepth = lbl => ({ n: lbl, f: (m, b) => lin(m.minA - b, 7, 20), v: (m, b) => `${m.minA - b >= 0 ? '+' : ''}${Math.round(m.minA - b)}°`,
  tip: 'Har rep me same depth tak jao, thakne par bhi.', good: 'Har rep ki depth same rahi.' });
const slowDown = s => ({ n: 'Slow lowering', f: m => lin(m.ecc, s, s / 3), v: m => `${m.ecc.toFixed(1)} s`,
  tip: `Neeche aane me poore ${s >= 1.5 ? 2 : 1.5} second lo.`, good: 'Neeche aana slow aur control me tha.' });
const noBounce = { n: 'No bounce', f: m => lin(m.dwell, .2, .03), v: m => `${m.dwell.toFixed(2)} s`, tip: 'Turn par ek pal ruko, bounce mat karo.', good: 'Turn par bounce nahi kiya.' };
const smoothC = { n: 'Smooth drive', f: m => m.stall ? 0 : (m.con > 2.5 ? lin(m.con, 2.5, 4) : 1), v: m => `${m.con.toFixed(1)} s`, tip: 'Upar ek smooth push me jao, beech me ruko mat.', good: 'Upar jaana smooth tha, koi atak nahi.' };

const EX = {
  hack: { name: 'Hack squat', prim: 'knee', ecc: 'toward', move: 'hip', checks: [
    { n: 'Depth 90-95°', f: m => lin(m.minA, 95, 120), v: m => `${Math.round(m.minA)}°`, tip: 'Thoda aur neeche jao, knee lagbhag 90° tak.', good: 'Depth achhi thi.' },
    { n: 'Stand tall at top', f: m => lin(m.maxA, 155, 130), v: m => `${Math.round(m.maxA)}°`, tip: 'Upar thoda aur seedhe khade ho, bas lock mat karo.', good: 'Upar poori range li.' },
    { n: 'Back on pad', f: m => lin(m.torso, 12, 25), v: m => `${Math.round(m.torso)}°`, tip: 'Hips aur kamar pad se chipkaye rakho.', good: 'Kamar pad par tiki rahi.' },
    { n: 'Heels flat', f: m => lin(m.heel, 3, 8), v: m => `${m.heel.toFixed(1)} cm`, tip: 'Edi zameen par rakho, zaroorat ho to pair platform par upar rakho.', good: 'Edi zameen par rahi.' },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth')], eccI: 4, smoothI: 6, postI: 2 },
  squat: { name: 'Squat', prim: 'knee', ecc: 'toward', move: 'hip', checks: [
    { n: 'Depth (parallel)', f: m => lin(m.minA, 100, 125), v: m => `${Math.round(m.minA)}°`, tip: 'Aur neeche baitho, jaangh zameen ke parallel tak.', good: 'Parallel depth tak gaye.' },
    { n: 'Stand tall at top', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°`, tip: 'Har rep ke end me poore seedhe khade ho.', good: 'Har rep seedhe khade hokar khatam ki.' },
    { n: 'Chest up', f: m => lin(m.lean, 45, 65), v: m => `${Math.round(m.lean)}° lean`, tip: 'Chhati upar rakho, aage kam jhuko.', good: 'Chhati upar rahi.' },
    { n: 'Heels flat', f: m => lin(m.heel, 2, 6), v: m => `${m.heel.toFixed(1)} cm`, tip: 'Wajan pair ke beech me rakho, edi neeche.', good: 'Edi zameen par rahi.' },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth')], eccI: 4, smoothI: 6, postI: 2 },
  press: { name: 'Leg press', prim: 'knee', ecc: 'toward', move: 'ankle', checks: [
    { n: 'Depth 90°', f: m => lin(m.minA, 90, 115), v: m => `${Math.round(m.minA)}°`, tip: 'Sled aur neeche lao, knee lagbhag 90° tak.', good: 'Depth achhi thi.' },
    { n: 'Soft knees at top', f: m => m.maxA > 175 ? lin(m.maxA, 175, 181) : lin(m.maxA, 150, 125), v: m => `${Math.round(m.maxA)}°`, tip: 'Lagbhag seedha karo, par knee kabhi lock mat karo.', good: 'Range achhi, knee lock nahi kiye.' },
    { n: 'Hips on seat', f: m => lin(m.torso, 10, 22), v: m => `${Math.round(m.torso)}°`, tip: 'Kamar aur hips seat par flat rakho.', good: 'Hips seat par tike rahe.' },
    slowDown(1.5), noBounce, smoothC, sameDepth('Same depth'),
    { n: 'Steady tempo', f: m => lin(m.tempo, .25, .6), v: m => `${Math.round(m.tempo * 100)}% off`, tip: 'Har rep ki speed same rakho.', good: 'Tempo ek jaisa raha.' }], eccI: 3, smoothI: 5, postI: 2 },
  push: { name: 'Push-up', prim: 'elbow', ecc: 'toward', move: 'sh', checks: [
    { n: 'Chest low (90°)', f: m => lin(m.minA, 90, 115), v: m => `${Math.round(m.minA)}°`, tip: 'Itna neeche jao ki elbow 90° ho jaaye.', good: 'Chhati kaafi neeche gayi.' },
    { n: 'Arms straight at top', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°`, tip: 'Upar haath poore seedhe karo.', good: 'Upar haath poore seedhe hue.' },
    { n: 'Straight body', f: m => lin(m.line, 165, 145), v: m => `${Math.round(m.line)}°`, tip: 'Pet aur glutes tight rakho, hips na latkein na uthein.', good: 'Body ek seedhi line me rahi.' },
    slowDown(1.2), noBounce, smoothC, sameDepth('Same depth')], eccI: 3, smoothI: 5, postI: 2 },
  pull: { name: 'Pull-up', prim: 'elbow', ecc: 'away', move: 'sh', checks: [
    { n: 'Chin over bar', f: m => lin(m.chin, 3, -8), v: m => `${m.chin >= 0 ? '+' : ''}${m.chin.toFixed(0)} cm`, tip: 'Itna kheencho ki thoddi bar ke upar aaye.', good: 'Thoddi bar ke upar gayi.' },
    { n: 'Full hang at bottom', f: m => lin(m.maxA, 160, 135), v: m => `${Math.round(m.maxA)}°`, tip: 'Neeche poora latko, haath seedhe.', good: 'Neeche poora hang kiya.' },
    { n: 'No swinging', f: m => lin(m.swing, 8, 25), v: m => `${m.swing.toFixed(0)} cm`, tip: 'Pair shaant rakho, jhoolo mat.', good: 'Body nahi jhooli.' },
    slowDown(1.5), smoothC, sameDepth('Same height')], eccI: 3, smoothI: 4, postI: 2 },
  curl: { name: 'Bicep curl', prim: 'elbow', ecc: 'away', move: 'wrist', checks: [
    { n: 'Full squeeze at top', f: m => lin(m.minA, 50, 75), v: m => `${Math.round(m.minA)}°`, tip: 'Poora upar laao aur squeeze karo.', good: 'Upar poora squeeze kiya.' },
    { n: 'Full stretch at bottom', f: m => lin(m.maxA, 150, 125), v: m => `${Math.round(m.maxA)}°`, tip: 'Neeche haath lagbhag seedha hone do.', good: 'Neeche poora stretch kiya.' },
    { n: 'Elbow pinned', f: m => lin(m.drift, 5, 15), v: m => `${m.drift.toFixed(0)} cm`, tip: 'Elbow body ke paas fix rakho.', good: 'Elbow apni jagah fix rahi.' },
    { n: 'No body swing', f: m => lin(m.torso, 8, 20), v: m => `${Math.round(m.torso)}°`, tip: 'Body hilakar weight mat uthao.', good: 'Body nahi hili.' },
    slowDown(1.5), smoothC, sameDepth('Same range')], eccI: 4, smoothI: 5, postI: 3 },
};

/* ================= running checks ================= */
const RUN_STEP = [
  { n: 'Shin vertical at landing', s: 'Shin vertical', f: st => lin(st.shin, 7, 16), v: st => `${st.shin.toFixed(0)}°` },
  { n: 'Foot under hips', s: 'Foot under hips', f: st => lin(st.over, 15, 35), v: st => `${st.over.toFixed(0)} cm` },
  { n: 'Soft knee at landing', s: 'Soft knee', f: st => lin(st.kneeIC, 166, 177), v: st => `${st.kneeIC.toFixed(0)}°` },
  { n: 'Short ground contact', s: 'Quick contact', f: st => st.gct == null ? 1 : lin(st.gct, 300, 400), v: st => st.gct == null ? '--' : `${st.gct.toFixed(0)} ms` }];
const RUN_TIPS = [
  'Pair knee ke theek neeche land karo, shin seedhi khadi ho, aage pair mat phenko.',
  'Pair hips ke neeche land karo: step thode chhote aur jaldi-jaldi lo.',
  'Land karte waqt knee me halka sa mod rakho, seedhe pair par land mat karo.',
  'Pair zameen se jaldi uthao, socho zameen garam hai: light aur quick feet.',
  'Cadence ~5% badhao: 170 bpm ka playlist ya metronome lagakar daudo.',
  'Upar kam uchhlo, aage badho: chhote aur jaldi steps lo.',
  'Ankles se halka sa aage jhuko, chhati upar rakho.',
  'Elbow lagbhag 90° par rakho, kandhe aur haath dheele.'];
const RUN_GOOD = ['Landing par shin seedhi rahi.', 'Pair hips ke paas land hua.', 'Landing par knee me achha mod tha.', 'Pair zameen par kam der raha.',
  'Cadence achhi hai.', 'Bounce kam hai, energy aage ja rahi hai.', 'Body ka aage jhukav sahi hai.', 'Haath relaxed aur 90° ke paas hain.'];

/* ================= state + UI ================= */
let mode = 'run', exKey = 'hack', fmt = '45', file = null, A = null, Vision = null, landmarker = null, lmMode = null;
const video = document.createElement('video');
video.playsInline = true; video.muted = true; video.preload = 'auto';
const cv = $('cv'), ctx = cv.getContext('2d');
const PANEL = 310;

if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent)) $('igbar').hidden = false;
$('byLink').href = CFG.instagram; $('byLink').textContent = `by ${CFG.handle} · Instagram par follow karo`;

$('exChips').innerHTML = Object.entries(EX).map(([k, e]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === exKey}">${esc(e.name)}</button>`).join('');
$('exChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; exKey = b.dataset.k;
  for (const c of $('exChips').children) c.setAttribute('aria-pressed', c === b); });
$('modes').addEventListener('click', e => { const b = e.target.closest('.mode'); if (!b) return; mode = b.dataset.m;
  for (const c of $('modes').children) c.setAttribute('aria-pressed', c === b);
  $('exBox').hidden = mode !== 'gym'; $('howGym').hidden = mode !== 'gym'; $('howRun').hidden = mode !== 'run'; });
$('fmtChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; fmt = b.dataset.f;
  for (const c of $('fmtChips').children) c.setAttribute('aria-pressed', c === b); setCanvas(); if (A) { layout(); draw(video.currentTime); } });
function setCanvas() { cv.width = 1080; cv.height = fmt === '916' ? 1920 : 1350; $('stage').classList.toggle('tall', fmt === '916'); }

function pickFile(f) {
  if (!f || !(f.type || '').startsWith('video')) { status('Ye video file nahi hai. Koi video chuno.'); return; }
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
async function loadTracker() {
  if (landmarker) return;
  if (!window.Vision) { try { await loadScript(CFG.cdn.bundle); } catch (e) { await loadScript(CFG.local.bundle); } }
  Vision = window.Vision;
  const tries = [];
  for (const src of [CFG.cdn, CFG.local]) for (const d of ['GPU', 'CPU']) tries.push([src, d]);
  let err;
  for (const [src, d] of tries) {
    try {
      const base = new URL(src.wasm + '/', location.href).href;
      landmarker = await Vision.PoseLandmarker.createFromOptions(
        { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' },
        { baseOptions: { modelAssetPath: new URL(src.model, location.href).href, delegate: d }, runningMode: 'VIDEO', numPoses: 2,
          minPoseDetectionConfidence: .4, minPosePresenceConfidence: .4, minTrackingConfidence: .4 });
      lmMode = 'VIDEO'; return;
    } catch (e) { err = e; console.warn('tracker load failed', src.model, d, e); }
  }
  throw new Error('Body tracker load nahi hua. Internet check karo aur page reload karo.');
}
async function setMode(m) { if (lmMode !== m) { await landmarker.setOptions({ runningMode: m }); lmMode = m; } }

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
  if (!video.videoWidth) throw new Error(HEVC_MSG);
  // some browsers open 10-bit / HEVC video but hand back black frames
  await seek(Math.min(video.duration / 2, 1));
  const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
  if (sum / (d.length / 4) / 3 < 4) throw new Error(HEVC_MSG);
}
const HEVC_MSG = 'Ye browser is video ko padh nahi pa raha (aksar 4K/HEVC/10-bit video ke saath hota hai). Camera me H.264 aur 1080p chuno, ya video ko 1080p MP4 me export karke daalo.';

/* Gym: fixed square around the lifter, VIDEO mode */
async function trackGym(FPS) {
  await setMode('VIDEO');
  const vw = video.videoWidth, vh = video.videoHeight, dur = Math.min(video.duration, 60), n = Math.max(2, Math.floor(dur * FPS));
  const side0 = Math.max(vw, vh), full = { x: (vw - side0) / 2, y: (vh - side0) / 2, side: side0 };
  const boxes = [];
  for (let k = 0; k < 8; k++) { const t = Math.min(dur - .05, (k + .5) * dur / 8); await seek(t); const ps = detectIn(full); if (ps.length) boxes.push(bboxOf(biggest(ps))); status('Video me aapko dhoondh rahe hain…', .04 + .04 * k / 8); }
  if (!boxes.length) throw new Error('Video me koi insaan nahi dikha. Side se, poori body frame me rakhkar shoot karo.');
  const cx = (median(boxes.map(b => b[0])) + median(boxes.map(b => b[2]))) / 2, cy = (median(boxes.map(b => b[1])) + median(boxes.map(b => b[3]))) / 2;
  const side = Math.min(side0, Math.max(...boxes.map(b => Math.max(b[2] - b[0], b[3] - b[1]))) * 1.45);
  const roi = { x: cx - side / 2, y: cy - side / 2, side };
  const raw = []; let prev = null, miss = 0; const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    await seek(Math.min(dur - .01, i / FPS));
    const ps = detectIn(roi); let pick = null;
    if (ps.length) { if (!prev) pick = biggest(ps); else { pick = ps.reduce((a, b) => dist(b, prev) < dist(a, prev) ? b : a); if (dist(pick, prev) > side * .2 && miss < 8) pick = null; } }
    if (pick) { prev = pick; miss = 0; } else miss++; raw.push(pick);
    if (i % 3 === 0) { status(`Body track ho rahi hai… ${i + 1}/${n}${eta(t0, i, n)}`, .08 + .84 * i / n); await sleep(0); }
  }
  return { raw, vw, vh, dur, n, FPS, t0: 0 };
}
function eta(t0, i, n) { if (i < 10) return ''; const s = (performance.now() - t0) / i * (n - i) / 1000; return ` · ~${s < 60 ? Math.ceil(s) + ' sec' : Math.ceil(s / 60) + ' min'} baaki`; }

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
    if (i % 4 === 0) { status(`Har frame check ho raha hai… ${i + 1}/${n}${eta(t0, i, n)}`, .05 + .87 * i / n); await sleep(0); }
  }
  // keep the longest stretch where the whole runner is inside the frame
  const okF = raw.map(p => { if (!p) return false; const b = bboxOf([p[0], ...KEYJ.map(j => p[j]), p[29], p[30], p[31], p[32]]);
    const vis = KEYJ.reduce((s, j) => s + p[j].v, 0) / KEYJ.length; return vis > .5 && b[0] > vw * .01 && b[2] < vw * .99 && b[1] > 0 && b[3] < vh * .995; });
  let best = [0, -1], a = -1, gap = 0;
  for (let i = 0; i <= n; i++) {
    if (i < n && okF[i]) { if (a < 0) a = i; gap = 0; }
    else if (a >= 0) { gap++; if (gap > 3 || i === n) { const e = i - gap; if (e - a > best[1] - best[0]) best = [a, e]; a = -1; gap = 0; } }
  }
  if (best[1] - best[0] < FPS * 1.2) throw new Error('Runner kam se kam 1.5 second tak poora frame me nahi dikha. Camera thoda door rakho taaki poori body dikhe.');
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
  if (raw.filter(Boolean).length < n * .4) throw new Error('Is video me ek jagah exercise karti body nahi mili. Running video hai to upar RUNNING chuno. Gym video hai to side se, poori body frame me rakhkar shoot karo.');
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
  if (rg < 20) throw new Error(`Reps nahi mile. Check karo ki sahi exercise chuni hai aur camera side se hai. Running video hai to upar RUNNING chuno.`);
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
  if (!reps.length) throw new Error('Is video me poore reps nahi mile.');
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
  if (raw.filter(Boolean).length < n * .5) throw new Error('Runner zyada frames me saaf nahi dikha. Tripod par side se shoot karo, poori body frame me ho.');
  const names = { nose: 0 }; for (const s of 'LR') for (const [k, j] of Object.entries(SIDES[s])) names[k + s] = j;
  const P = cleanTracks(T, names, 2);
  const mid = k => P[k + 'L'].map((p, i) => [(p[0] + P[k + 'R'][i][0]) / 2, (p[1] + P[k + 'R'][i][1]) / 2]);
  const HIP = mid('hip'), SH = mid('sh');
  const legs = []; for (const s of 'LR') for (let i = 0; i < n; i++) legs.push(Math.hypot(P['hip' + s][i][0] - P['knee' + s][i][0], P['hip' + s][i][1] - P['knee' + s][i][1]) + Math.hypot(P['knee' + s][i][0] - P['ankle' + s][i][0], P['knee' + s][i][1] - P['ankle' + s][i][1]));
  const leg90 = pct(legs, .9), cmpx = .491 * hcm / leg90;
  const dirx = Math.sign(HIP[n - 1][0] - HIP[0][0]) || 1;
  const hv = HIP.map((p, i) => (HIP[Math.min(n - 1, i + 1)][0] - HIP[Math.max(0, i - 1)][0]) / ((Math.min(n - 1, i + 1) - Math.max(0, i - 1)) / FPS) * cmpx / 100 * dirx);
  const speed = median(hv);
  if (!(speed > .8)) throw new Error('Runner frame me aage badhta nahi dikha. Gym video hai to upar GYM chuno. Running ke liye camera fixed rakho aur uske saamne se daudte hue nikal jao.');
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
  if (steps.length < 2) throw new Error('Kam se kam 2 poori landings chahiye. 5–10 second ka video do jisme aap camera ke saamne se daudte hue nikalo.');
  const ics = steps.map(s => s.ic), stepT = median(ics.slice(1).map((v, i) => (v - ics[i]) / FPS / 2));
  const cad = 60 / stepT, stepLen = speed * stepT;
  const vos = ics.slice(1).map((b, i) => { let mn = 1e9, mx = -1e9; for (let k = ics[i]; k <= b; k++) { mn = Math.min(mn, HIP[k][1]); mx = Math.max(mx, HIP[k][1]); } return (mx - mn) * cmpx; });
  const vo = median(vos), gcts = steps.filter(s => s.gct).map(s => s.gct), gct = gcts.length ? median(gcts) : null;
  const leanM = median(lean), elb = median([...elbow.L, ...elbow.R]);
  for (const st of steps) { st.cr = RUN_STEP.map(c => c.f(st)); st.vals = RUN_STEP.map(c => c.v(st)); st.score = Math.round(100 * st.cr.reduce((a, b) => a + b, 0) / 4); }
  const overall = [
    { n: 'Cadence 165+', c: lin(cad, 168, 148), v: `${cad.toFixed(0)} spm` },
    { n: 'Low bounce', c: lin(vo, 9, 13), v: `${vo.toFixed(1)} cm` },
    { n: 'Slight forward lean', c: leanM >= 2 && leanM <= 12 ? 1 : leanM < 2 ? lin(leanM, 2, -6) : lin(leanM, 12, 20), v: `${leanM.toFixed(0)}°` },
    { n: 'Relaxed arms', c: elb >= 70 && elb <= 110 ? 1 : elb < 70 ? lin(elb, 70, 45) : lin(elb, 110, 140), v: `${elb.toFixed(0)}°` }];
  const stepAvg = RUN_STEP.map((c, j) => steps.reduce((s, st) => s + st.cr[j], 0) / steps.length);
  const checks = [...RUN_STEP.map((c, j) => ({ n: c.s, c: stepAvg[j] })), ...overall.map(o => ({ n: o.n, c: o.c, v: o.v }))];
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
  const W = cv.width, H = cv.height, { vw, vh } = A;
  if (A.kind === 'gym') {
    const s = Math.max(W / vw, H / vh), cx = (A.box[0] + A.box[2]) / 2, cy = (A.box[1] + A.box[3]) / 2;
    L = { s, ox: Math.min(0, Math.max(W - vw * s, (W - PANEL) / 2 - cx * s)), oy: Math.min(0, Math.max(H - vh * s, H / 2 - cy * s)) };
  } else {
    const s = Math.min(3, Math.max(H / vh, .5 * H / A.bodyH));
    L = { s, oy: Math.min(0, Math.max(H - vh * s, .46 * H - A.hipY * s)) };
  }
}
const oxAt = f => A.kind === 'gym' ? L.ox : Math.min(0, Math.max(cv.width - A.vw * L.s, (cv.width - PANEL) / 2 - interp(A.camX, f) * L.s));
const tp = (p, f) => [p[0] * L.s + oxAt(f), p[1] * L.s + L.oy];
function interp(arr, f) { const i = Math.max(0, Math.min(A.n - 1, Math.floor(f))), j = Math.min(A.n - 1, i + 1), t = Math.max(0, Math.min(1, f - i)), a = arr[i], b = arr[j];
  return Array.isArray(a) ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : a + (b - a) * t; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, o = {}) { ctx.font = `${o.w || 400} ${size}px ${o.f || '"Fira Sans",sans-serif'}`; ctx.fillStyle = o.c || C.w; ctx.textAlign = o.a || 'left'; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
function pill(label, x, y, col, size = 24) { ctx.font = `600 ${size}px "Fira Sans",sans-serif`; const w = ctx.measureText(label).width + 22;
  x = Math.max(6, Math.min(cv.width - PANEL - w - 6, x)); rr(x, y - size, w, size + 10, (size + 10) / 2); ctx.fillStyle = 'rgba(12,13,16,.82)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); txt(label, x + 11, y + 1, size, { w: 600, c: col }); }
function segm(pts, col, w) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = w + 5; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
function dot(p) { ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#0c0d10'; ctx.stroke(); }
function wrap(s, maxW, size) { ctx.font = `600 ${size}px "Fira Sans",sans-serif`; const out = []; let line = '';
  for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; }
function watermark() { const H = cv.height; ctx.font = '600 22px "Fira Sans",sans-serif'; const s = `Form Check · ${CFG.handle}`, w = ctx.measureText(s).width + 28;
  rr(20, H - 70, w, 44, 12); ctx.fillStyle = 'rgba(12,13,16,.72)'; ctx.fill(); txt(s, 34, H - 41, 22, { w: 600 }); }
function tipBox(lines, label) { const W = cv.width, H = cv.height, x0 = W - PANEL + 20, pw = PANEL - 40, ty = H - 172;
  rr(x0, ty, pw, 152, 12); ctx.fillStyle = 'rgba(255,210,77,.14)'; ctx.fill(); txt(label, x0 + 14, ty + 30, 17, { w: 600, c: C.yel });
  lines.slice(0, 4).forEach((ln, j) => txt(ln, x0 + 14, ty + 60 + j * 26, 19, { w: 600 })); }
function panelBg() { ctx.fillStyle = 'rgba(14,15,20,.86)'; ctx.fillRect(cv.width - PANEL, 0, PANEL, cv.height); }
function scoreCard(label, score, x0, pw, y) { rr(x0, y, pw, 124, 12); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
  txt(label, x0 + 16, y + 30, 17, { w: 600, c: C.g });
  if (score == null) txt('--', x0 + 16, y + 110, 80, { f: 'Anton,Impact', c: C.g });
  else { const w = txt(String(score), x0 + 16, y + 110, 84, { f: 'Anton,Impact', c: scol(score) }); txt('/100', x0 + 26 + w, y + 108, 24, { w: 600, c: C.g }); } }

/* --- gym frame --- */
function drawGym(t) {
  const W = cv.width, H = cv.height, f = Math.max(0, Math.min(A.n - 1, (t - A.t0) * A.FPS)), cfg = A.cfg;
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
  txt('Speed', x0, y, 22, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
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
    txt(`Rep ${shown + 1} numbers`, x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
    [['Bend at turn', f >= r.b ? `${Math.round(r.minA)}°` : '…'], ['Open at end', fin ? `${Math.round(r.maxA)}°` : '…'],
     ['Down / Up', fin ? `${(tw ? r.ecc : r.con).toFixed(1)} s / ${(tw ? r.con : r.ecc).toFixed(1)} s` : '…'], ['Avg speed', fin ? `${r.mean.toFixed(2)} m/s` : '…']]
      .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); }); }
  y += 182;
  txt(`${cfg.checks.length} form checks${last != null ? ` · rep ${last + 1}` : ''}`, x0, y, 19, { w: 600 });
  cfg.checks.forEach((c, j) => { const yy = y + 33 + j * 29; let mk = '·', mc = C.g;
    if (last != null) { const v2 = R[last].cr[j]; [mk, mc] = v2 >= .99 ? ['✓', C.ok] : v2 >= .6 ? ['~', C.yel] : ['✗', C.bad]; }
    txt(mk, x0, yy, 21, { w: 800, c: mc }); txt(c.n, x0 + 26, yy, 18, { c: last != null ? C.w : C.g });
    if (last != null) txt(R[last].vals[j], x1, yy, 15, { c: C.g, a: 'right' }); });
  tipBox(wrap(cfg.checks[A.fixI].tip, pw - 28, 19), 'MAIN FIX');
}

/* --- running frame --- */
function drawRun(t, view) {
  const W = cv.width, H = cv.height, f = Math.max(0, Math.min(A.n - 1, (t - A.t0) * A.FPS)), ox = oxAt(f);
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
    txt(`LANDING ${view.freeze + 1}`, 44, 68, 34, { f: 'Anton,Impact', c: scol(st.score) }); txt(`${st.score}/100 · ${st.strike} strike`, 222, 66, 23, { w: 600 });
  }
  // speed tag
  rr(24, H - 132, 250, 50, 12); ctx.fillStyle = 'rgba(12,13,16,.8)'; ctx.fill();
  txt(view.phase === 'slow' ? '◀◀ SLOW-MO 0.5x' : '▶ REAL SPEED', 40, H - 96, 25, { f: 'Anton,Impact', c: view.phase === 'slow' ? C.yel : C.cy });
  watermark();
  // panel
  const x0 = W - PANEL + 20, x1 = W - 20, pw = x1 - x0; panelBg();
  txt('RUNNING FORM', x0, 60, 40, { f: 'Anton,Impact' }); txt('side view · ' + (view.phase === 'slow' ? 'slow-mo 0.5x' : 'real speed'), x0, 90, 19, { c: C.g });
  scoreCard('FORM SCORE', A.total, x0, pw, 108);
  let y = 254; txt('Landings (near foot)', x0, y, 18, { w: 600, c: C.g });
  const shownSteps = A.steps.slice(0, 6), cw = (pw - 6 * (Math.min(6, shownSteps.length) - 1)) / Math.min(6, shownSteps.length);
  shownSteps.forEach((st, i) => { const cx = x0 + i * (cw + 6), cy = y + 12; rr(cx, cy, cw, 48, 8); ctx.fillStyle = cur === i ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)'; ctx.fill();
    if (st.ic <= f) { txt(String(st.score), cx + cw / 2, cy + 33, 24, { f: 'Anton,Impact', c: scol(st.score), a: 'center' }); ctx.fillStyle = scol(st.score); ctx.fillRect(cx + 6, cy + 42, cw - 12, 3); }
    else txt(`L${i + 1}`, cx + cw / 2, cy + 31, 17, { c: '#666b75', a: 'center' }); });
  y = 346; txt('Run numbers', x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
  const pm = Math.floor(A.pace), ps = Math.round((A.pace - pm) * 60);
  [['Pace', `${pm}:${String(ps % 60).padStart(2, '0')} /km`], ['Cadence', `${A.cad.toFixed(0)} spm`], ['Step length', `${A.stepLen.toFixed(2)} m`],
   ['Ground contact', A.gct ? `${A.gct.toFixed(0)} ms` : '--'], ['Bounce', `${A.vo.toFixed(1)} cm`], ['Trunk lean', `${A.leanM.toFixed(0)}°`]]
    .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); });
  y = 582;
  if (last != null) { const st = A.steps[last];
    txt(`Landing ${last + 1}`, x0, y, 21, { w: 600 }); ctx.fillStyle = C.cy; ctx.fillRect(x0, y + 8, 40, 3);
    [['Shin angle', `${st.shin.toFixed(0)}°`], ['Foot ahead of hips', `${st.over.toFixed(0)} cm`], ['Knee at landing', `${st.kneeIC.toFixed(0)}°`],
     ['Contact time', st.gct ? `${st.gct.toFixed(0)} ms` : '--'], ['Foot strike', st.strike]]
      .forEach(([a, b], j) => { txt(a, x0, y + 40 + j * 32, 18, { c: C.g }); txt(b, x1, y + 40 + j * 32, 20, { w: 600, a: 'right' }); }); }
  else { txt('Landing details', x0, y, 21, { w: 600, c: C.g }); txt('har landing par dikhega', x0, y + 38, 18, { c: C.g }); }
  y = 790; txt('8 form checks', x0, y, 19, { w: 600 });
  A.checks.forEach((c, j) => { const yy = y + 33 + j * 29, [mk, mc] = c.c >= .9 ? ['✓', C.ok] : c.c >= .6 ? ['~', C.yel] : ['✗', C.bad];
    txt(mk, x0, yy, 21, { w: 800, c: mc }); txt(c.n, x0 + 26, yy, 18); txt(String(Math.round(c.c * 100)), x1, yy, 16, { w: 600, c: C.g, a: 'right' }); });
  tipBox(wrap(RUN_TIPS[A.fixI], pw - 28, 19), 'MAIN FIX');
}

/* --- end card --- */
function drawEnd(p) {
  const W = cv.width, H = cv.height;
  ctx.fillStyle = `rgba(12,13,16,${Math.min(1, p * 3) * .92})`; ctx.fillRect(0, 0, W, H);
  const a = Math.min(1, p * 3); ctx.globalAlpha = a;
  const sc = A.total, label = A.kind === 'run' ? 'RUNNING FORM SCORE' : `${A.cfg.name.toUpperCase()} SCORE`;
  txt(label, W / 2, H * .3, 44, { f: 'Anton,Impact', a: 'center', c: C.g });
  txt(String(sc), W / 2, H * .3 + 220, 230, { f: 'Anton,Impact', a: 'center', c: scol(sc) });
  txt('/100', W / 2, H * .3 + 290, 40, { w: 600, a: 'center', c: C.g });
  txt('Apna form check karo, free', W / 2, H * .66, 40, { w: 800, a: 'center' });
  txt(`Link: ${CFG.handle} ki bio me`, W / 2, H * .66 + 60, 34, { w: 600, a: 'center', c: C.cy });
  txt(CFG.hashtag, W / 2, H * .66 + 120, 30, { w: 600, a: 'center', c: C.g });
  ctx.globalAlpha = 1;
}

/* ================= playback / export ================= */
const view = { phase: 'idle', freeze: null, endP: 0 };
function draw(t) { if (!A) return; if (A.kind === 'gym') drawGym(t); else drawRun(t, view); if (view.phase === 'end') drawEnd(view.endP); }
let running = false, stopReq = false;
function loop() { if (!running) return; draw(video.currentTime); requestAnimationFrame(loop); }
async function playRange(rate, freezes) {
  await seek(A.t0); video.playbackRate = rate; let fi = 0;
  await video.play();
  while (true) {
    await new Promise(r => requestAnimationFrame(r));
    if (stopReq) { video.pause(); return; }
    const t = video.currentTime;
    if (freezes && fi < freezes.length && t >= freezes[fi]) {
      video.pause(); view.freeze = fi; await sleep(950); view.freeze = null; fi++; if (stopReq) return; await video.play();
    }
    if (video.ended || t >= A.t0 + A.dur - .02) { video.pause(); return; }
  }
}
async function sequence() {
  running = true; stopReq = false; requestAnimationFrame(loop);
  try {
    view.phase = 'real'; await playRange(1, null);
    if (A.kind === 'run' && !stopReq) { view.phase = 'slow'; await playRange(.5, A.steps.map(s => A.t0 + s.ic / A.FPS)); }
    if (!stopReq) { view.phase = 'end'; const t0 = performance.now(); while (performance.now() - t0 < 1800 && !stopReq) { view.endP = (performance.now() - t0) / 1800; await new Promise(r => requestAnimationFrame(r)); } }
  } finally { video.playbackRate = 1; running = false; view.phase = 'idle'; view.freeze = null; }
}
$('playBtn').addEventListener('click', async () => {
  if (exporting) return;
  if (running) { stopReq = true; return; }
  $('playBtn').textContent = '■ Roko'; await sequence(); $('playBtn').textContent = '▶ Preview chalao'; await seek(A.t0); view.phase = A.kind === 'run' ? 'real' : 'idle'; draw(A.t0);
});

let exporting = false, lastBlob = null, lastName = '';
async function exportVideo() {
  if (exporting || running) return; exporting = true; const btn = $('expBtn'), es = $('expStatus'); btn.disabled = true; let tick;
  try {
    if (!cv.captureStream || !window.MediaRecorder) throw new Error('Is browser me video record nahi hota. Chrome ya Safari me kholo.');
    const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9e6 }), chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data); const stopped = new Promise(r => rec.onstop = r);
    await seek(A.t0); draw(A.t0); rec.start(250);
    const t0 = performance.now(); tick = setInterval(() => { es.textContent = `Video ban rahi hai… ${Math.round((performance.now() - t0) / 1000)} sec (ye tab khula rakho)`; }, 400);
    await sequence(); await sleep(200); rec.stop(); await stopped; clearInterval(tick);
    const ext = (rec.mimeType || mime).includes('mp4') ? 'mp4' : 'webm';
    lastBlob = new Blob(chunks, { type: ext === 'mp4' ? 'video/mp4' : 'video/webm' });
    lastName = `form-check-${A.kind === 'run' ? 'running' : exKey}-${A.total}.${ext}`;
    es.textContent = `Ready: ${(lastBlob.size / 1e6).toFixed(1)} MB ${ext.toUpperCase()}` + (ext === 'webm' ? ' · Is browser ne WebM banaya. Instagram ke liye Chrome (naya) ya Safari me MP4 milega.' : '');
    $('shareRow').hidden = false;
    $('shareBtn').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([lastBlob], lastName, { type: lastBlob.type })] }));
  } catch (e) { es.textContent = e.message || String(e); }
  finally { clearInterval(tick); exporting = false; btn.disabled = false; await seek(A.t0); draw(A.t0); }
}
function download() { if (!lastBlob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = lastName; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
async function share() { try { await navigator.share({ files: [new File([lastBlob], lastName, { type: lastBlob.type })], text: caption() }); } catch (e) { } }
function caption() {
  const what = A.kind === 'run' ? 'running form' : `${A.cfg.name} form`;
  return `Mera ${what} score: ${A.total}/100\nCheck kiya ${CFG.handle} ke free Form Check tool se. Aap bhi try karo, link unki bio me.\n${CFG.hashtag} #fitness #gym #running`;
}

/* ================= results ================= */
function showResults() {
  let head, body;
  if (A.kind === 'gym') {
    const { cfg, reps, strong, fixI } = A, loss = reps.length > 1 && reps[0].mean ? Math.round((reps.at(-1).mean / reps[0].mean - 1) * 100) : 0;
    head = `<div class="res-top"><div class="big" style="color:${scol(A.total)}">${A.total}</div><div><h2 style="font-size:32px">${esc(cfg.name)} · ${reps.length} reps</h2>
      <div class="sub">Average score 100 me se · pehle se aakhri rep tak speed: ${loss > 0 ? '+' : ''}${loss}%</div></div></div>
      <div class="pills">${reps.map((r, i) => `<div class="pl"><b style="color:${scol(r.score)}">${r.score}</b><span>rep ${i + 1}</span></div>`).join('')}</div>`;
    body = `<div class="grid2"><div class="box"><h3>Achhi baatein</h3>${strong.length ? strong.map(j => `<p class="ok">✓ ${esc(cfg.checks[j].good)}</p>`).join('') : '<p>Basics steady hone par yahan strong points dikhenge.</p>'}</div>
      <div class="box"><h3>Sabse zaroori fix</h3><p class="bad">${esc(cfg.checks[fixI].n)}</p><p>${esc(cfg.checks[fixI].tip)}</p></div></div>
      <div class="scroll"><table><thead><tr><th>Rep</th><th>Score</th>${cfg.checks.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>
      ${reps.map((r, i) => `<tr><td>${i + 1}</td><td style="color:${scol(r.score)};font-weight:600">${r.score}</td>${r.vals.map((v, j) => `<td style="color:${r.cr[j] >= .99 ? 'var(--ok)' : r.cr[j] >= .6 ? 'var(--yel)' : 'var(--bad)'}">${esc(v)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  } else {
    const pm = Math.floor(A.pace), ps = Math.round((A.pace - pm) * 60) % 60;
    head = `<div class="res-top"><div class="big" style="color:${scol(A.total)}">${A.total}</div><div><h2 style="font-size:32px">Running form · ${A.steps.length} landings</h2>
      <div class="sub">Camera ki taraf wale pair ki landings measure hui hain</div></div></div>
      <div class="pills">${[['Pace', `${pm}:${String(ps).padStart(2, '0')}/km`], ['Cadence', `${A.cad.toFixed(0)} spm`], ['Step', `${A.stepLen.toFixed(2)} m`],
        ['Contact', A.gct ? `${A.gct.toFixed(0)} ms` : '--'], ['Bounce', `${A.vo.toFixed(1)} cm`], ['Lean', `${A.leanM.toFixed(0)}°`]]
        .map(([a, b]) => `<div class="pl"><b style="font-size:22px">${esc(b)}</b><span>${a}</span></div>`).join('')}</div>`;
    body = `<div class="grid2"><div class="box"><h3>Achhi baatein</h3>${A.strong.length ? A.strong.map(j => `<p class="ok">✓ ${esc(RUN_GOOD[j])}</p>`).join('') : '<p>Basics steady hone par yahan strong points dikhenge.</p>'}</div>
      <div class="box"><h3>Sabse zaroori fix</h3><p class="bad">${esc(A.checks[A.fixI].n)}</p><p>${esc(RUN_TIPS[A.fixI])}</p></div></div>
      <div class="scroll"><table><thead><tr><th>Landing</th><th>Score</th>${RUN_STEP.map(c => `<th>${esc(c.n)}</th>`).join('')}<th>Foot strike</th></tr></thead><tbody>
      ${A.steps.map((s, i) => `<tr><td>${i + 1}</td><td style="color:${scol(s.score)};font-weight:600">${s.score}</td>${s.vals.map((v, j) => `<td style="color:${s.cr[j] >= .99 ? 'var(--ok)' : s.cr[j] >= .6 ? 'var(--yel)' : 'var(--bad)'}">${esc(v)}</td>`).join('')}<td>${esc(s.strike)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  $('results').innerHTML = head + body + `
    <button class="go alt" id="expBtn" type="button">Coach video banao (${cv.width}×${cv.height})</button>
    <div class="status" id="expStatus" role="status"></div>
    <div id="shareRow" hidden>
      <div class="share"><button class="ghost" id="dlBtn" type="button">⬇ Download</button><button class="ghost" id="shareBtn" type="button">↗ Share karo</button><button class="ghost" id="capBtn" type="button">Caption copy karo</button></div>
      <div class="cap" id="capTxt"></div>
      <p class="note">Post karte waqt ${esc(CFG.handle)} ko tag karo, best videos story par repost honge.</p>
    </div>`;
  $('results').hidden = false;
  $('capTxt').textContent = caption();
  $('expBtn').addEventListener('click', exportVideo); $('dlBtn').addEventListener('click', download); $('shareBtn').addEventListener('click', share);
  $('capBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(caption()); $('capBtn').textContent = 'Copied ✓'; } catch (e) { $('capBtn').textContent = 'Upar se copy karo'; } });
}

/* ================= go ================= */
$('goBtn').addEventListener('click', async () => {
  if (!file) return; const btn = $('goBtn'); btn.disabled = true; $('results').hidden = true; A = null;
  try {
    const hcm = ((+$('ft').value || 5) * 12 + (+$('inch').value || 0)) * 2.54;
    status('Body tracker load ho raha hai (pehli baar ~20 MB)…', .02);
    await loadTracker(); await prepVideo();
    const T = mode === 'run' ? await trackRun(60) : await trackGym(15);
    if (location.hash === '#debug') window.__T = T;
    status('Numbers nikal rahe hain…', .95);
    A = mode === 'run' ? analyzeRun(T, hcm) : analyzeGym(T, hcm);
    if (location.hash === '#debug') window.__A = A;
    setCanvas(); layout();
    try { await document.fonts.load('40px Anton'); await document.fonts.load('600 20px "Fira Sans"'); } catch (e) { }
    await seek(A.t0); view.phase = mode === 'run' ? 'real' : 'idle'; draw(A.t0); $('empty').hidden = true; $('playRow').hidden = false;
    showResults(); status(A.kind === 'run' ? `Ho gaya: ${A.steps.length} landings mili.` : `Ho gaya: ${A.reps.length} reps mile.`, 1);
    $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { console.error(e); status(e.message || String(e)); }
  finally { btn.disabled = false; }
});
video.addEventListener('seeked', () => { if (A && !running && !exporting) draw(video.currentTime); });
}
