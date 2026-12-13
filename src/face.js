// On-device face landmarks and the Full Halo "harmony" heuristic.
// Everything here runs in the browser. No photo or measurement is sent anywhere.
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

const WASM = '/mediapipe';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let lm = null, loading = null, mode = 'VIDEO';

export function loadModel() {
  if (!loading) loading = (async () => {
    const fs = await FilesetResolver.forVisionTasks(WASM);
    const opts = d => ({ baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: 'VIDEO', numFaces: 2 });
    try { lm = await FaceLandmarker.createFromOptions(fs, opts('GPU')); }
    catch { lm = await FaceLandmarker.createFromOptions(fs, opts('CPU')); }
    return lm;
  })().catch(e => { loading = null; throw e; });
  return loading;
}

async function setMode(m) { if (mode !== m) { await lm.setOptions({ runningMode: m }); mode = m; } }

export async function detectVideo(video) {
  if (!lm) return null;
  await setMode('VIDEO');
  return lm.detectForVideo(video, performance.now()).faceLandmarks;
}

export async function detectImage(img) {
  await loadModel();
  await setMode('IMAGE');
  return lm.detect(img).faceLandmarks;
}

// Rough head pose from landmark positions (raw, un-mirrored camera image).
// yaw > 0: nose toward image right (the person's left). pitch: nose height within the face.
export function pose(f) {
  const n = f[1], L = f[234], R = f[454], T = f[10], C = f[152];
  const w = R.x - L.x;
  return {
    yaw: ((n.x - L.x) / w - 0.5) * 2,
    pitch: (n.y - T.y) / (C.y - T.y),
    size: Math.abs(w),
    cx: (L.x + R.x) / 2,
    cy: (T.y + C.y) / 2,
  };
}

// Average brightness 0-255 of a canvas, for the lighting check.
export function brightness(canvas) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const x = c.getContext('2d'); x.drawImage(canvas, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return s / (d.length / 4);
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fromDev = (dev, k) => clamp(10 - dev * k, 1, 10);

// Mirror pairs (person's right, person's left) used for symmetry.
const PAIRS = [[33, 263], [133, 362], [70, 300], [105, 334], [98, 327], [61, 291], [234, 454], [172, 397], [58, 288], [50, 280]];

function symmetry(P) {
  const top = P[10], chin = P[152];
  const ux = chin[0] - top[0], uy = chin[1] - top[1], len = Math.hypot(ux, uy);
  const nx = -uy / len, ny = ux / len; // unit normal to the midline
  const fw = dist(P[234], P[454]);
  let tot = 0;
  for (const [a, b] of PAIRS) {
    const side = p => (p[0] - top[0]) * nx + (p[1] - top[1]) * ny;
    const along = p => ((p[0] - top[0]) * ux + (p[1] - top[1]) * uy) / len;
    tot += (Math.abs(Math.abs(side(P[a])) - Math.abs(side(P[b]))) + Math.abs(along(P[a]) - along(P[b]))) / fw;
  }
  return tot / PAIRS.length;
}

// Turns one frontal face (landmarks + image size) into named measurements, each scored 1-10.
export function measure(f, w, h) {
  const P = f.map(p => [p.x * w, p.y * h]);
  const stomion = [(P[13][0] + P[14][0]) / 2, (P[13][1] + P[14][1]) / 2];
  const midThird = dist(P[9], P[2]), lowThird = dist(P[2], P[152]);
  const upperLip = dist(P[2], stomion), chinPart = dist(stomion, P[152]);
  const inter = dist(P[133], P[362]), eyeW = (dist(P[33], P[133]) + dist(P[362], P[263])) / 2;
  const nose = dist(P[64], P[294]);
  return {
    'Symmetry': fromDev(symmetry(P), 110),
    'Facial thirds balance': fromDev(Math.abs(Math.log(midThird / lowThird)), 12),
    'Lower face proportion': fromDev(Math.abs(Math.log(chinPart / upperLip / 2)), 10),
    'Eye spacing': fromDev(Math.abs(Math.log(inter / eyeW)), 10),
    'Nose to eye balance': fromDev(Math.abs(Math.log(nose / inter)), 9),
  };
}

const WEIGHTS = { 'Symmetry': 0.3, 'Facial thirds balance': 0.2, 'Lower face proportion': 0.2, 'Eye spacing': 0.15, 'Nose to eye balance': 0.15 };

// Combines several frontal shots. Returns { score, parts: [[name, value]...] }.
export function harmony(list) {
  const keys = Object.keys(WEIGHTS), sum = {};
  keys.forEach(k => sum[k] = 0);
  list.forEach(m => keys.forEach(k => sum[k] += m[k]));
  const parts = keys.map(k => [k, sum[k] / list.length]);
  const raw = parts.reduce((t, [k, v]) => t + v * WEIGHTS[k], 0);
  // Spread raw values (which cluster high) onto a gentler 1-10 scale.
  const score = Math.round(clamp(4 + (raw - 6) * 1.5, 1, 9.9) * 10) / 10;
  return { score, parts };
}
