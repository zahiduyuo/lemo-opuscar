// 2D overlay (1080×1920): series tag, subtitles, Henrik's dialogue box, the notebook and note inserts, title, fades.
import { VO, SHOTS, T, DUR } from './story.js';
import { PX, ramp, h2, fbm, mulberry } from './px.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
export const W = 1080, H = 1920;
let DURS = {};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const GOLD = '#e2c989';

export async function overlayReady() {
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"', '600 40px Caveat'].map(f => document.fonts.load(f)));
  DURS = await (await fetch('voices/dur.json')).json();
  buildInserts();
}
export const durOf = id => DURS[id] || 3;

function spaced(text, x, y, sp) { const ws = [...text].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; [...text].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; }); return tot; }
function ornament(cx, y, w, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = GOLD; g.lineWidth = 1.5;
  for (const s of [-1, 1]) { const gr = g.createLinearGradient(cx, 0, cx + s * w, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)'); g.strokeStyle = gr; g.beginPath(); g.moveTo(cx + s * 16, y); g.lineTo(cx + s * w, y); g.stroke(); g.beginPath(); g.arc(cx + s * 26, y, 2.5, 0, 7); g.fill(); }
  g.strokeStyle = GOLD; g.beginPath(); g.moveTo(cx, y - 8); g.lineTo(cx + 8, y); g.lineTo(cx, y + 8); g.lineTo(cx - 8, y); g.closePath(); g.stroke();
  g.restore();
}
function wrap(text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }

// —— series tag (top) ——
function seriesTag(t) {
  const a = ss(seg(t, .4, 1.2)) * (1 - ss(seg(t, 35.0, 35.6)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 26px Cinzel'; const label = 'DER LEUCHTTURM', l2 = 'TAG 1 / 30';
  const w1 = g.measureText(label).width + 13 * 4.2, w2 = g.measureText(l2).width + 9 * 3, bw = w1 + w2 + 90, x = W / 2 - bw / 2, y = 132;
  g.fillStyle = 'rgba(8,10,20,.62)'; g.fillRect(x, y - 28, bw, 56); g.strokeStyle = 'rgba(214,190,130,.75)'; g.lineWidth = 1.5; g.strokeRect(x + .5, y - 27.5, bw - 1, 55);
  g.fillStyle = GOLD; spaced(label, x + 28 + w1 / 2, y + 1, 4.2);
  g.fillStyle = 'rgba(214,190,130,.7)'; g.fillRect(x + 46 + w1, y - 12, 1.5, 24);
  g.font = '500 24px Cinzel'; g.fillStyle = '#f2ead8'; spaced(l2, x + 64 + w1 + w2 / 2, y + 1, 3);
  g.restore();
}

// —— subtitles (narration) ——
function subtitle(t, v) {
  const d = durOf(v.id), a = ss(seg(t, v.t - .35, v.t)) * (1 - ss(seg(t, v.t + d + .5, v.t + d + .85)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = 'italic 500 62px "Cormorant Garamond"';
  const lines = wrap(v.sub, 900), y0 = 1560 - (lines.length - 1) * 70;
  const sh = g.createLinearGradient(0, y0 - 110, 0, y0 + (lines.length - 1) * 70 + 70); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(0, y0 - 110, W, (lines.length - 1) * 70 + 180);
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 12; g.shadowOffsetY = 2; g.fillStyle = '#f6f0e2';
  lines.forEach((L, i) => g.fillText(L, W / 2, y0 + i * 70));
  g.restore();
}

// —— Henrik's dialogue box: his notebook words, typed with his voice ——
function dialog(t, v) {
  const d = durOf(v.id), t0 = v.t - .45, t1 = v.t + d + 1.1, a = ss(seg(t, t0, t0 + .35)) * (1 - ss(seg(t, t1 - .35, t1)));
  if (a <= 0) return;
  const bw = 960, bh = 330, x = (W - bw) / 2, y = 1330 + (1 - a) * 16;
  g.save(); g.globalAlpha = a;
  const bgr = g.createLinearGradient(0, y, 0, y + bh); bgr.addColorStop(0, 'rgba(14,16,30,.88)'); bgr.addColorStop(1, 'rgba(6,8,16,.92)');
  g.fillStyle = bgr; g.fillRect(x, y, bw, bh);
  g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
  g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, bw - 17, bh - 17);
  for (const [cx, cy] of [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 8, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 8, cy); g.fill(); }
  g.font = '700 30px Cinzel'; const nw = g.measureText(v.name).width + 4 * v.name.length + 64;
  g.fillStyle = 'rgba(10,12,24,.96)'; g.fillRect(x + 40, y - 30, nw, 58); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 1.5; g.strokeRect(x + 40.5, y - 29.5, nw - 1, 57);
  g.fillStyle = '#e8d5a4'; g.textAlign = 'center'; g.textBaseline = 'middle'; spaced(v.name, x + 40 + nw / 2, y, 4);
  // his handwriting, typed over ~90% of the voice
  g.font = '600 58px Caveat'; g.fillStyle = '#f4efe4'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const n = v.sub.length, shown = Math.floor(n * clamp((t - v.t + .05) / (d * .9)));
  const lines = wrap(v.sub, bw - 130); let k = shown;
  lines.forEach((L, i) => { const s = L.slice(0, Math.max(0, k)); k -= L.length + 1; g.fillText(s, x + 64, y + 100 + i * 66); });
  if (shown >= n && Math.floor(t * 2.5) % 2 === 0) { g.fillStyle = GOLD; const tx = x + bw - 56, ty = y + bh - 40; g.beginPath(); g.moveTo(tx - 10, ty - 6); g.lineTo(tx + 10, ty - 6); g.lineTo(tx, ty + 7); g.fill(); }
  g.restore();
}

// —— Inserts: pixel-art paper drawn once into small canvases, scaled up with no smoothing ——
let DESK, PAGE_L, PAGE_R, PAGE_TORN, NOTE;
const PS = 12;   // one paper pixel = 12 screen px
function paperPX(w, h, seed, o = {}) {
  const P = new PX(w, h), R = ramp(o.cols ?? ['#8c7a56', '#bba984', '#dccca4', '#efe3c2', '#f8f0da'], .35);
  P.fill((x, y) => { if (o.mask && !o.mask(x, y)) return null; let v = .62 + (fbm(x * .12, y * .12, seed) - .5) * .35 - (o.shade ? o.shade(x, y) : 0); if (h2(x, y, seed) > .97) v -= .2; return R(v, x, y); });
  if (o.lines) for (let y = 6; y < h - 3; y += 4) for (let x = 3; x < w - 3; x++) if (!o.mask || o.mask(x, y)) { const c = P.get(x, y); if (c) P.set(x, y, [c[0] - 26, c[1] - 22, c[2] - 8]); }
  return P.done();
}
function buildInserts() {
  const dw = Math.ceil(W / PS), dh = Math.ceil(H / PS);
  { const P = new PX(dw, dh), R = ramp(['#160e0a', '#24160e', '#341f12', '#462b18', '#5a3a20']); P.fill((x, y) => { const row = Math.floor(y / 7); let v = .45 + (h2(row, Math.floor((x + h2(row, 0, 3) * 30) / 26), 2) - .5) * .3 + (fbm(x * .3, y * .05, 4) - .5) * .4; if (y % 7 === 0) v = .08; return R(v, x, y); }); DESK = P.done(); }
  const pw = 40, ph = 56;
  PAGE_L = paperPX(pw, ph, 3, { lines: 1, shade: (x) => x > pw - 4 ? (x - (pw - 4)) * .08 : 0 });
  PAGE_R = paperPX(pw, ph, 5, { lines: 1, shade: (x) => x < 4 ? (4 - x) * .08 : 0 });
  // torn: only a ragged stub left near the spine
  PAGE_TORN = paperPX(pw, ph, 7, { lines: 1, mask: (x, y) => x < 4 + Math.floor(h2(0, y, 9) * 3) + (y % 5 === 0 ? 1 : 0), shade: (x) => x < 4 ? (4 - x) * .08 : 0 });
  NOTE = paperPX(52, 30, 11, { cols: ['#7a6a4a', '#a8966e', '#cbb98e', '#e2d4ac', '#efe4c4'], mask: (x, y) => !(x + y < 2 || (x > 49 && y > 27 - (x - 49))) });
}
function drawPx(cnv, x, y, s = PS, o = {}) { g.save(); g.imageSmoothingEnabled = false; if (o.alpha != null) g.globalAlpha = o.alpha; g.drawImage(cnv, Math.round(x), Math.round(y), cnv.width * s, cnv.height * (o.sy ?? s)); g.restore(); }

function pageInsert(t) {
  const lt = t - 20;
  g.drawImage(DESK, 0, 0, DESK.width * PS, DESK.height * PS);
  // warm candle pool
  const cx = W * .5, cy = H * .5, gr = g.createRadialGradient(cx - 120, cy - 200, 50, cx, cy, 1100); gr.addColorStop(0, 'rgba(255,190,110,.32)'); gr.addColorStop(.6, 'rgba(60,30,10,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const push = 1 + ss(seg(lt, 0, 4)) * .06, bx = W / 2, by = 960;
  g.save(); g.translate(bx, by); g.scale(push, push); g.rotate(-.04);
  const pw = 40 * PS, ph = 56 * PS;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-pw - 18, -ph / 2 + 22, pw * 2 + 36, ph + 10);
  g.fillStyle = '#3a1e12'; g.fillRect(-pw - 14, -ph / 2 - 10, pw * 2 + 28, ph + 20);
  drawPx(PAGE_L, -pw, -ph / 2);
  // left page: Regel 1 in his hand
  g.fillStyle = '#26243a'; g.font = '600 58px Caveat'; g.textAlign = 'left';
  ['Regel 1:', 'Das Licht brennt', 'ab Sonnen-', 'untergang.', 'Keine Minute', 'später.', '', '— H.'].forEach((L, i) => g.fillText(L, -pw + 40, -ph / 2 + 92 + i * 72));
  // right page: turns at pageTurn, revealing the torn stub
  const turn = ss(seg(t, T.pageTurn, T.pageTurn + .6));
  drawPx(PAGE_TORN, 0, -ph / 2);
  if (turn < 1) {   // the page being turned: squeezes toward the spine
    const k = Math.cos(turn * Math.PI);
    g.save(); if (k > 0) { g.scale(k, 1); drawPx(PAGE_R, 0, -ph / 2); g.fillStyle = 'rgba(38,36,58,.85)'; g.font = '600 52px Caveat'; ['Für den', 'Nächsten.'].forEach((L, i) => g.fillText(L, 60, -ph / 2 + 300 + i * 70)); }
    else { g.scale(k, 1); drawPx(PAGE_R, 0, -ph / 2, PS, { alpha: .9 }); }
    g.restore();
  }
  // a shred of paper by the spine catches the light
  g.restore();
  const v = 1 - ss(seg(lt, 3.6, 4));
  if (v < 1) { g.fillStyle = `rgba(0,0,0,${1 - v})`; g.fillRect(0, 0, W, H); }
}

function noteInsert(t) {
  const lt = t - T.hardStop;
  g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
  // the lamp's beam sweeps over the paper every ~2.2 s
  const sweep = ((lt + .4) % 2.2) / 2.2, bxp = -400 + sweep * (W + 800);
  const un = ss(seg(t, T.unfold, T.unfold + .7));
  const nw = 52 * PS * 1.3, nh = 30 * PS * 1.3, x = W / 2 - nw / 2, y = 860 - nh / 2;
  const sy = .08 + un * .92;
  g.save(); g.translate(0, y + nh / 2); g.scale(1, sy); g.translate(0, -(y + nh / 2));
  // base: dim
  drawPx(NOTE, x, y, PS * 1.3);
  // crease lines
  g.fillStyle = 'rgba(80,60,30,.35)'; g.fillRect(x, y + nh / 3, nw, 3); g.fillRect(x, y + nh * 2 / 3, nw, 3);
  const txtA = ss(seg(t, T.tag31, T.tag31 + .6));
  g.globalAlpha = txtA; g.fillStyle = '#1e1c30'; g.font = '600 190px Caveat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tag 31.', W / 2, y + nh / 2 + 6);
  g.restore();
  // darkness + beam light
  const dark = g.createLinearGradient(0, 0, W, 0);
  const b0 = clamp((bxp - 420) / W), b1 = clamp(bxp / W), b2 = clamp((bxp + 420) / W);
  dark.addColorStop(0, 'rgba(5,6,12,.72)'); dark.addColorStop(b0, 'rgba(5,6,12,.72)'); dark.addColorStop(b1, 'rgba(255,230,170,0)'); dark.addColorStop(b2, 'rgba(5,6,12,.72)'); dark.addColorStop(1, 'rgba(5,6,12,.72)');
  g.fillStyle = dark; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; const bl = g.createRadialGradient(bxp, 860, 20, bxp, 860, 520); bl.addColorStop(0, 'rgba(255,225,160,.22)'); bl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = bl; g.fillRect(0, 0, W, H); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

function title(t) {
  const a = ss(seg(t, T.titleIn, T.titleIn + 1.2)), out = 1 - ss(seg(t, DUR - .9, DUR - .1));
  if (a <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const sh = g.createLinearGradient(0, 640, 0, 1180); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = a * out; g.fillStyle = sh; g.fillRect(0, 640, W, 540);
  g.font = '700 104px Cinzel'; const gr = g.createLinearGradient(0, 820, 0, 930); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e'); g.fillStyle = gr;
  g.save(); g.shadowColor = 'rgba(255,200,120,.55)'; g.shadowBlur = 40; spaced('DER', W / 2, 800, 18); spaced('LEUCHTTURM', W / 2, 920, 10); g.restore();
  spaced('DER', W / 2, 800, 18); spaced('LEUCHTTURM', W / 2, 920, 10);
  ornament(W / 2, 1005, 300 * (.3 + .7 * a), a * out);
  const b = ss(seg(t, T.subIn, T.subIn + .8));
  g.globalAlpha = b * out; g.font = 'italic 500 64px "Cormorant Garamond"'; g.fillStyle = '#f3ead6'; g.fillText('Tag 1 · bald', W / 2, 1085);
  g.restore();
}

// fades at cuts: [cut time, fade-out length, fade-in length]
const FADES = [[10.5, .3, .4], [20.0, .25, .3], [24.0, .3, .45], [35.5, 0, .9]];
function blackout(t) {
  let a = 1 - ss(seg(t, 0, .7));
  for (const [c, o, i] of FADES) { if (o && t < c && t > c - o) a = Math.max(a, ss((t - (c - o)) / o)); if (t >= c && t < c + i) a = Math.max(a, 1 - ss((t - c) / i)); }
  a = Math.max(a, ss(seg(t, DUR - .6, DUR)));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  if (shot.id === 'page') pageInsert(t);
  if (shot.id === 'note') noteInsert(t);
  for (const v of VO) { if (v.dlg) dialog(t, v); else subtitle(t, v); }
  if (shot.id === 'title') title(t);
  seriesTag(t);
  blackout(t);
}
// every text on screen, for readcheck
export function texts(t) {
  const out = [], shot = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  for (const v of VO) { const d = durOf(v.id); if (v.dlg) { if (t >= v.t - .1 && t <= v.t + d + .75) out.push({ id: v.id, text: v.sub, x0: 60, y0: 1330, x1: 1020, y1: 1660 }); } }
  if (t > 1.2 && t < 35.0) out.push({ id: 'tag', text: 'DER LEUCHTTURM TAG 1 / 30', x0: 200, y0: 104, x1: 880, y1: 160 });
  if (shot.id === 'page' && t > 20.0 && t < 23.6) out.push({ id: 'regel', text: 'Regel 1: Das Licht brennt ab Sonnenuntergang. Keine Minute später.', pass: true, x0: 60, y0: 600, x1: 540, y1: 1300 });
  if (shot.id === 'note' && t > T.tag31 + .6) out.push({ id: 'tag31', text: 'Tag 31.', x0: 200, y0: 700, x1: 880, y1: 1020 });
  if (shot.id === 'title' && t > T.titleIn + 1.2 && t < DUR - .9) out.push({ id: 'title', text: 'DER LEUCHTTURM', x0: 100, y0: 740, x1: 980, y1: 980 });
  if (shot.id === 'title' && t > T.subIn + .8 && t < DUR - .9) out.push({ id: 'sub', text: 'Tag 1 · bald', x0: 300, y0: 1050, x1: 780, y1: 1120 });
  return out;
}
