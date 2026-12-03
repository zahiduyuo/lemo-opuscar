// 2D overlay (1080×1920) for Der Leuchtturm · Tag 2 „03:12": series tag + money counter, @kaeptn.moewe, subtitles, dialogue box,
// the coast-radio captions, the radio dial (hook + the call), Henrik's rule page, the breath on the glass with the handprints,
// the step counter, the tin and the polaroid, the end card, fades.
import { VO, SHOTS, S, T, V, DUR, VD } from './story.js';
import { PX, ramp, h2, fbm, mulberry, hex } from './px.js';
import { drawGull, drawHero, HERO, GW, GH, FW, FH } from './hero.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
export const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const GOLD = '#e2c989', INKC = '#26243a';
const HANDLE = '@kaeptn.moewe';
// Shorts safe area: keep text above ~1500 px and left of ~960 px
const SUB_Y = 1420, DLG_Y = 1120;

export async function overlayReady() {
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"', '600 40px Caveat', '700 40px Caveat'].map(f => document.fonts.load(f)));
  buildInserts();
}
export const durOf = id => VD[id] || 3;

function spaced(text, x, y, sp) { const ws = [...text].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; [...text].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; }); return tot; }
function ornament(cx, y, w, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = GOLD; g.lineWidth = 1.5;
  for (const s of [-1, 1]) { const gr = g.createLinearGradient(cx, 0, cx + s * w, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)'); g.strokeStyle = gr; g.beginPath(); g.moveTo(cx + s * 16, y); g.lineTo(cx + s * w, y); g.stroke(); g.beginPath(); g.arc(cx + s * 26, y, 2.5, 0, 7); g.fill(); }
  g.strokeStyle = GOLD; g.beginPath(); g.moveTo(cx, y - 8); g.lineTo(cx + 8, y); g.lineTo(cx, y + 8); g.lineTo(cx - 8, y); g.closePath(); g.stroke();
  g.restore();
}
function wrap(text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }
const fmtEuro = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';

// —— series tag + money counter (top), the channel handle under it ——
function seriesTag(t) {
  const a = ss(seg(t, S.flash.a + .2, S.flash.a + .8)) * (1 - ss(seg(t, S.end.a - .3, S.end.a + .2)));
  if (a <= 0) return;
  const pop = t > T.money ? Math.exp(-(t - T.money) / .35) : 0, money = t >= T.money ? 2000 : 1000;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  const label = 'DER LEUCHTTURM', l2 = 'TAG 2 / 30';
  g.font = '700 25px Cinzel'; const w1 = g.measureText(label).width + 13 * 4; g.font = '500 23px Cinzel'; const w2 = g.measureText(l2).width + 9 * 3; const w3 = g.measureText(fmtEuro(money)).width + 30;
  const bw = w1 + w2 + w3 + 120, x = W / 2 - bw / 2, y = 132;
  g.fillStyle = 'rgba(8,10,20,.62)'; g.fillRect(x, y - 28, bw, 56); g.strokeStyle = 'rgba(214,190,130,.75)'; g.lineWidth = 1.5; g.strokeRect(x + .5, y - 27.5, bw - 1, 55);
  g.font = '700 25px Cinzel'; g.fillStyle = GOLD; spaced(label, x + 26 + w1 / 2, y + 1, 4);
  g.fillStyle = 'rgba(214,190,130,.7)'; g.fillRect(x + 44 + w1, y - 12, 1.5, 24); g.fillRect(x + 84 + w1 + w2, y - 12, 1.5, 24);
  g.font = '500 23px Cinzel'; g.fillStyle = '#f2ead8'; spaced(l2, x + 64 + w1 + w2 / 2, y + 1, 3);
  g.save(); const mx = x + 100 + w1 + w2 + w3 / 2; g.translate(mx, y + 1); g.scale(1 + pop * .35, 1 + pop * .35);
  g.fillStyle = pop > .02 ? `rgb(255,${Math.round(236 - pop * 20)},${Math.round(160 + pop * 40)})` : '#f2ead8'; if (pop > .02) { g.shadowColor = 'rgba(255,210,120,.9)'; g.shadowBlur = 24 * pop; } g.fillText(fmtEuro(money), 0, 0); g.restore();
  g.font = '500 24px Cinzel'; g.fillStyle = 'rgba(242,234,216,.62)'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 6; spaced(HANDLE, W / 2, y + 58, 2);
  g.restore();
}

// —— subtitles (narration) and the coast radio (a small gold label above, upright type) ——
function subtitle(t, v) {
  const d = durOf(v.id), a = ss(seg(t, v.t - .3, v.t)) * (1 - ss(seg(t, v.t + d + .25, v.t + d + .55)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = v.radio ? '600 54px "Cormorant Garamond"' : 'italic 500 58px "Cormorant Garamond"';
  const lines = wrap(v.sub, 840), y0 = SUB_Y - (lines.length - 1) * 64;
  const sh = g.createLinearGradient(0, y0 - 130, 0, y0 + (lines.length - 1) * 64 + 60); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(0, y0 - 130, W, (lines.length - 1) * 64 + 190);
  if (v.radio) { g.font = '700 26px Cinzel'; g.fillStyle = '#ffb060'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8; spaced('KÜSTENFUNK', W / 2, y0 - 66, 6); g.font = '600 54px "Cormorant Garamond"'; }
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 12; g.shadowOffsetY = 2; g.fillStyle = v.radio ? '#ffe8cc' : '#f6f0e2';
  lines.forEach((L, i) => g.fillText(L, W / 2, y0 + i * 64));
  g.restore();
}

// —— dialogue box (Henrik): words typed with the voice ——
function dialog(t, v) {
  const d = durOf(v.id), t0 = v.t - .4, t1 = v.t + d + .7, a = ss(seg(t, t0, t0 + .3)) * (1 - ss(seg(t, t1 - .3, t1)));
  if (a <= 0) return;
  g.save(); g.font = '600 54px Caveat'; const lines = wrap(v.sub, 820); g.restore();
  const bw = 940, bh = 110 + lines.length * 62, x = (W - bw) / 2, y = DLG_Y + 300 - bh + (1 - a) * 16;
  g.save(); g.globalAlpha = a;
  const bgr = g.createLinearGradient(0, y, 0, y + bh); bgr.addColorStop(0, 'rgba(14,16,30,.88)'); bgr.addColorStop(1, 'rgba(6,8,16,.92)');
  g.fillStyle = bgr; g.fillRect(x, y, bw, bh);
  g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
  g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, bw - 17, bh - 17);
  for (const [cx, cy] of [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 8, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 8, cy); g.fill(); }
  g.font = '700 30px Cinzel'; const nw = g.measureText(v.name).width + 4 * v.name.length + 64;
  g.fillStyle = 'rgba(10,12,24,.96)'; g.fillRect(x + 40, y - 30, nw, 58); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 1.5; g.strokeRect(x + 40.5, y - 29.5, nw - 1, 57);
  g.fillStyle = '#e8d5a4'; g.textAlign = 'center'; g.textBaseline = 'middle'; spaced(v.name, x + 40 + nw / 2, y, 4);
  g.font = '600 54px Caveat'; g.fillStyle = '#f4efe4'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const n = v.sub.length, shown = Math.floor(n * clamp((t - v.t + .05) / (d * .9)));
  let k = shown; lines.forEach((L, i) => { const s = L.slice(0, Math.max(0, k)); k -= L.length + 1; g.fillText(s, x + 60, y + 92 + i * 62); });
  if (shown >= n && Math.floor(t * 2.5) % 2 === 0) { g.fillStyle = GOLD; const tx = x + bw - 50, ty = y + bh - 34; g.beginPath(); g.moveTo(tx - 10, ty - 6); g.lineTo(tx + 10, ty - 6); g.lineTo(tx, ty + 7); g.fill(); }
  g.restore();
}

// —— pixel art, drawn once, scaled up with no smoothing ——
let DESK, PAGE_L, PAGE_R, GULLCAP, STONE, POLA, POLA_B, GLASS;
const PS = 12;
function paperPX(w, h, seed, o = {}) {
  const P = new PX(w, h), R = ramp(o.cols ?? ['#8c7a56', '#bba984', '#dccca4', '#efe3c2', '#f8f0da'], .35);
  P.fill((x, y) => { if (o.mask && !o.mask(x, y)) return null; let v = .62 + (fbm(x * .12, y * .12, seed) - .5) * .35 - (o.shade ? o.shade(x, y) : 0); if (h2(x, y, seed) > .97) v -= .2; return R(v, x, y); });
  if (o.lines) for (let y = 6; y < h - 3; y += o.lines) for (let x = 3; x < w - 3; x++) if (!o.mask || o.mask(x, y)) { const c = P.get(x, y); if (c) P.set(x, y, [c[0] - 26, c[1] - 22, c[2] - 8]); }
  return P.done();
}
// the polaroid's picture: the hut at night through the window, you asleep in the bunk, someone in a yellow oilskin in the doorway
function polaroidPicture() {
  const w = 64, h = 60, P = new PX(w, h);
  const Wall = ramp(['#0a0c14', '#121624', '#1c2236', '#28304a']), Wood = ramp(['#0e0a08', '#1e140e', '#2e2016']), Blu = ramp(['#1a2030', '#2a3448', '#3e4c66']);
  P.fill((x, y) => { if (y > 44) return Wood(.4 + (h2(x >> 2, y, 3) - .5) * .3 - (y % 4 === 0 ? .2 : 0), x, y); return Wall(.35 + (fbm(x * .15, y * .15, 4) - .5) * .3 + (x > 40 ? -.1 : 0), x, y); });
  // the doorway (right), faint grey night light outside, the figure in it
  P.fill((x, y) => (x > 45 && x < 59 && y > 8 && y < 46) ? Blu(.3 + (y - 8) / 80 + (h2(x, y, 9) - .5) * .1, x, y) : null);
  const Y = ramp(['#4a3a08', '#8a6c10', '#c49a1c', '#e8c03a']);
  P.ellipse(52, 17, 4, 4.2, (x, y, dx, dy) => Y(.45 - dx * .2 - dy * .2, x, y));                  // hood
  P.ellipse(52, 18, 2.2, 2.6, () => hex('#06070a'));                                                // no face, only dark
  P.poly([[47, 21], [57, 21], [59, 45], [45, 45]], (x, y) => Y(.55 - (x - 45) / 30 + (h2(x, y >> 1, 3) > .85 ? .3 : 0), x, y));   // coat
  for (let y = 24; y < 44; y += 5) P.set(52, y, hex('#3a2c08'));
  // the bunk (left), you asleep on it: the hero sprite turned on its side, eyes closed
  P.fill((x, y) => (x > 2 && x < 44 && y > 36 && y < 45) ? Wood(.55 - (y > 41 ? .2 : 0), x, y) : null);
  P.fill((x, y) => (x > 3 && x < 43 && y > 33 && y < 38) ? hex(y < 35 ? '#5a6478' : '#4a5468') : null);
  const sp = new PX(FW, FH), se = new PX(FW, FH); drawHero(sp, se, { ...HERO.blink, arm: 'low' }); sp.outline(.3); sp.done();
  // rotate 90° (head to the left, on the pillow), scale 0.75
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = sp.get(x, y); if (!c) continue; const nx = Math.round(4 + y * .78), ny = Math.round(34 - (FW - x) * .42 + 6); if (nx > 2 && nx < 44) P.set(nx, ny - 3, [c[0] * .7 | 0, c[1] * .7 | 0, c[2] * .8 | 0]); }
  P.fill((x, y) => (x > 16 && x < 42 && y > 31 && y < 36) ? hex(y < 33 ? '#8a3028' : '#6a2420') : null);   // the red blanket over you
  P.fill((x, y) => (x > 3 && x < 12 && y > 30 && y < 34) ? hex('#b0aca0') : null);                     // pillow
  // flash falloff + film grain
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = P.get(x, y); if (!c) continue; const f = 1.25 - Math.hypot(x - 22, y - 36) / 70, n = (h2(x, y, 77) - .5) * 26; P.set(x, y, [clamp(c[0] * f + n + 6, 0, 255), clamp(c[1] * f + n + 2, 0, 255), clamp(c[2] * f + n - 4, 0, 255)]); }
  // the window frame of the shot (taken from outside): dark bars along the left and top edge
  P.rect(0, 0, w, 3, hex('#050608')); P.rect(0, 0, 3, h, hex('#050608')); P.rect(30, 0, 2, 26, hex('#050608'));
  return P.done();
}
function buildInserts() {
  const dw = Math.ceil(W / PS), dh = Math.ceil(H / PS);
  { const P = new PX(dw, dh), R = ramp(['#160e0a', '#24160e', '#341f12', '#462b18', '#5a3a20']); P.fill((x, y) => { const row = Math.floor(y / 7); let v = .45 + (h2(row, Math.floor((x + h2(row, 0, 3) * 30) / 26), 2) - .5) * .3 + (fbm(x * .3, y * .05, 4) - .5) * .4; if (y % 7 === 0) v = .08; return R(v, x, y); }); DESK = P.done(); }
  { const P = new PX(dw, dh), R = ramp(['#0e0e12', '#18181e', '#24242c', '#30303a', '#3e3e48']); P.fill((x, y) => { const bx = Math.floor((x + (Math.floor(y / 9) % 2) * 9) / 18), by = Math.floor(y / 9); let v = .5 + (h2(bx, by, 5) - .5) * .4 + (fbm(x * .2, y * .2, 6) - .5) * .3; if (y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 9) % 18 === 0) v = .1; return R(v, x, y); }); STONE = P.done(); }
  const pw = 40, ph = 56;
  PAGE_L = paperPX(pw, ph, 3, { lines: 4, shade: (x) => x > pw - 4 ? (x - (pw - 4)) * .08 : 0 });
  PAGE_R = paperPX(pw, ph, 5, { lines: 4, shade: (x) => x < 4 ? (4 - x) * .08 : 0 });
  { const P = new PX(GW, GH), E = new PX(GW, GH); drawGull(P, E, { cap: 1 }); P.outline(.3); GULLCAP = P.done(); }
  POLA = polaroidPicture();
  POLA_B = paperPX(72, 86, 29, { cols: ['#9a968a', '#c4c0b2', '#deDad0', '#eeeae2', '#f6f4ee'] });
  // the lens glass seen up close: horizontal prism bands, morning light behind
  { const P = new PX(Math.ceil(W / 6), Math.ceil(H / 6)), G = ramp(['#1c3036', '#2e4c54', '#4a7078', '#7aa0a6', '#b8d4d6', '#eef8f6']);
    P.fill((x, y) => { const b = y % 22, k = b < 2 ? .9 : b < 5 ? .62 : .38 + (b / 22) * .2; return G(k + (fbm(x * .03, y * .01, 8) - .5) * .25 + (x % 60 === 0 ? -.25 : 0) - Math.abs(x - 90) / 400, x, y); });
    GLASS = P.done(); }
}
function drawPx(cnv, x, y, s = PS, o = {}) { g.save(); g.imageSmoothingEnabled = false; if (o.alpha != null) g.globalAlpha = o.alpha; g.drawImage(cnv, Math.round(x), Math.round(y), cnv.width * s, cnv.height * (o.sy ?? s)); g.restore(); }
function desk(warmX = .5, warmY = .45) {
  g.drawImage(DESK, 0, 0, DESK.width * PS, DESK.height * PS);
  const cx = W * warmX, cy = H * warmY, gr = g.createRadialGradient(cx - 120, cy - 200, 50, cx, cy, 1100); gr.addColorStop(0, 'rgba(255,190,110,.32)'); gr.addColorStop(.6, 'rgba(60,30,10,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function typed(lines, t, t0, t1, x, y, lh) { const all = lines.join('\n'), n = all.length, shown = Math.floor(n * clamp((t - t0) / (t1 - t0))); let k = shown; lines.forEach((L, i) => { if (k <= 0) return; g.fillText(L.slice(0, k), x, y + i * lh); k -= L.length + 1; }); }
// a small offscreen canvas, drawn at 1/s and scaled up without smoothing: keeps the drawn inserts in the pixel look
const LO = document.createElement('canvas'), lg = LO.getContext('2d');
function lowres(s, draw) { LO.width = Math.ceil(W / s); LO.height = Math.ceil(H / s); lg.setTransform(1 / s, 0, 0, 1 / s, 0, 0); lg.imageSmoothingEnabled = false; lg.clearRect(0, 0, W, H); draw(lg); g.save(); g.imageSmoothingEnabled = false; g.drawImage(LO, 0, 0, W, H); g.restore(); }

// —— the radio dial in the dark (hook, then the call itself) ——
function dial(t, o) {
  const k = o.k ?? 1, flick = 1 + .05 * Math.sin(t * 31) + .04 * Math.sin(t * 13), glowA = o.glow * flick, cy = o.cy ?? 900, sc = o.sc ?? 1;
  lowres(5, x => {
    x.fillStyle = '#030406'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, cy); x.scale(sc, sc);
    // the set's green metal face, lit only by its own dial
    const fw = 900, fh = 560; const mg = x.createRadialGradient(0, 0, 40, 0, 0, 620); mg.addColorStop(0, `rgba(70,96,64,${.85 * glowA})`); mg.addColorStop(1, 'rgba(14,20,14,.9)'); x.fillStyle = mg; x.fillRect(-fw / 2, -fh / 2, fw, fh);
    x.strokeStyle = `rgba(20,26,18,1)`; x.lineWidth = 14; x.strokeRect(-fw / 2, -fh / 2, fw, fh);
    for (const [sx, sy] of [[-fw / 2 + 30, -fh / 2 + 30], [fw / 2 - 30, -fh / 2 + 30], [-fw / 2 + 30, fh / 2 - 30], [fw / 2 - 30, fh / 2 - 30]]) { x.fillStyle = '#1a2018'; x.beginPath(); x.arc(sx, sy, 10, 0, 7); x.fill(); }
    // dial window: warm amber scale with ticks and numbers, the needle trembling near channel 16
    const dw = 640, dh = 200; const dg = x.createLinearGradient(0, -dh / 2, 0, dh / 2); dg.addColorStop(0, `rgba(255,190,90,${glowA})`); dg.addColorStop(1, `rgba(220,120,40,${glowA})`);
    x.fillStyle = '#100804'; x.fillRect(-dw / 2 - 14, -dh / 2 - 14 - 60, dw + 28, dh + 28); x.fillStyle = dg; x.fillRect(-dw / 2, -dh / 2 - 60, dw, dh);
    x.fillStyle = 'rgba(40,16,4,.9)'; x.font = '700 34px Cinzel'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i <= 20; i++) { const xx = -dw / 2 + 30 + i * (dw - 60) / 20; x.fillRect(xx - 2, -dh / 2 - 60 + 14, 4, i % 5 ? 24 : 44); if (i % 5 === 0) x.fillText(String(i * 2 + 6), xx, -60 + 30); }
    x.font = '600 24px Cinzel'; x.fillText('KANAL', 0, -60 + 72);
    const nx = -dw / 2 + 30 + 5 * (dw - 60) / 20 + Math.sin(t * 23) * 4 * k + Math.sin(t * 7) * 3 * k; x.fillStyle = '#b81a10'; x.fillRect(nx - 3, -dh / 2 - 60 + 6, 6, dh - 12);
    // two knobs and the speaker grille
    for (const sx of [-260, 260]) { const kg = x.createRadialGradient(sx - 10, 160, 4, sx, 170, 60); kg.addColorStop(0, `rgba(120,110,90,${.6 + .4 * glowA})`); kg.addColorStop(1, 'rgba(10,10,8,1)'); x.fillStyle = kg; x.beginPath(); x.arc(sx, 170, 56, 0, 7); x.fill(); x.fillStyle = '#060606'; x.fillRect(sx - 3, 120, 6, 30); }
    x.fillStyle = 'rgba(0,0,0,.55)'; for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 14; gx++) x.fillRect(-150 + gx * 22, 120 + gy * 18, 10, 6);
    x.restore();
    // amber glow spilling into the dark
    x.save(); x.globalCompositeOperation = 'lighter'; const gl = x.createRadialGradient(W / 2, cy - 60 * sc, 30, W / 2, cy - 60 * sc, 700 * sc); gl.addColorStop(0, `rgba(255,150,60,${.32 * glowA})`); gl.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H); x.restore();
    // static: a sparkle of noise that grows when the line breaks
    if (o.noise > 0) { const R = mulberry(Math.floor(t * 30)); x.fillStyle = `rgba(255,240,220,${.5 * o.noise})`; for (let i = 0; i < 900 * o.noise; i++) x.fillRect(R() * W, R() * H, 6, 6); }
    const vg = x.createRadialGradient(W / 2, cy, 300, W / 2, cy, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.9)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  });
}
function hookInsert(t) { dial(t, { glow: ss(seg(t, .2, 1.4)) * (1 - .5 * ss(seg(t, V.e01, V.e01 + 1))), sc: 1 + ss(seg(t, 0, S.hook.b)) * .12, noise: .08 }); }
function dialInsert(t) { const off = ss(seg(t, T.static, T.static + 1.6)); dial(t, { glow: 1 - off * .92, sc: 1.16 + ss(seg(t, S.dial.a, S.dial.b)) * .1, noise: .06 + off * .9, k: 1 + off * 3 }); }
function flashCard(t) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const a = ss(seg(t, S.flash.a + .1, S.flash.a + .5)) * (1 - ss(seg(t, S.flash.b - .35, S.flash.b)));
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3ead6'; g.font = 'italic 500 84px "Cormorant Garamond"';
  g.fillText('Drei Stunden vorher.', W / 2, 930); ornament(W / 2, 1010, 220, a); g.restore();
}

// —— Henrik's rule page: Regel 2 (h02 typed on the left, h03 pressed hard on the right, under a little lens drawing) ——
function rulePage(t) {
  desk();
  const push = 1 + ss(seg(t, S.rule.a, S.rule.b)) * .05, bx = W / 2, by = 860;
  g.save(); g.translate(bx, by); g.scale(push, push); g.rotate(-.035);
  const pw = 40 * PS, ph = 56 * PS;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-pw - 18, -ph / 2 + 22, pw * 2 + 36, ph + 10);
  g.fillStyle = '#3a1e12'; g.fillRect(-pw - 14, -ph / 2 - 10, pw * 2 + 28, ph + 20);
  drawPx(PAGE_L, -pw, -ph / 2); drawPx(PAGE_R, 0, -ph / 2);
  g.fillStyle = INKC; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '700 62px Caveat'; g.fillText('Regel 2:', -pw + 36, -ph / 2 + 86);
  g.font = '600 50px Caveat'; ['Die Linse jeden', 'Morgen putzen.', 'Leder. Spiritus.', 'Im Kreis.'].forEach((L, i) => g.fillText(L, -pw + 36, -ph / 2 + 150 + i * 56));
  g.font = '700 54px Caveat';
  typed(['Ein Fingerabdruck …', 'und das Licht reicht', 'nur halb so weit.'], t, V.h02, V.h02 + VD.h02 * .9, -pw + 30, -ph / 2 + 430, 62);
  // the lens, sketched
  g.save(); g.translate(pw / 2, -ph / 2 + 150); g.strokeStyle = INKC; g.lineWidth = 3;
  g.strokeRect(-70, -60, 140, 120); for (let i = -50; i < 60; i += 16) { g.beginPath(); g.moveTo(-70, i); g.lineTo(70, i); g.stroke(); }
  g.beginPath(); g.ellipse(0, 72, 80, 12, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, -60, 80, 12, 0, 0, 7); g.stroke();
  for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(90 + a * 4, -30 + a * 12); g.lineTo(150 + a * 6, -40 + a * 16); g.stroke(); }
  g.restore();
  // h03: heavier, faster, pressed into the paper; the last line underlined twice
  g.save(); g.fillStyle = '#3a1a14'; g.font = '700 58px Caveat'; g.translate(24, 0); g.rotate(.03);
  const L3 = ['Abdrücke, die', 'nicht deine sind:', 'wegwischen.', 'Nicht zählen.', 'Zähl die Stufen.'];
  typed(L3, t, V.h03, V.h03 + VD.h03 * .92, 0, -ph / 2 + 330, 66);
  if (t > V.h03 + VD.h03 * .92) { const u = seg(t, V.h03 + VD.h03 * .92, V.h03 + VD.h03 * .92 + .4); g.fillRect(0, -ph / 2 + 330 + 4 * 66 + 14, 380 * u, 5); g.fillRect(0, -ph / 2 + 330 + 4 * 66 + 26, 340 * u, 4); }
  g.restore();
  g.restore();
}

// —— the breath on the glass: fog blooms, five handprints show from the inside, wet; one by one they light (the count you don't make) ——
const FOG = document.createElement('canvas'), fg = FOG.getContext('2d');
function hand(x, cx, cy, s, rot) {   // palm + four fingers + thumb
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
  x.beginPath(); x.ellipse(0, 30, 44, 52, 0, 0, 7); x.fill();
  for (const [fx, fy, fl, fr] of [[-30, -34, 44, -.12], [-10, -44, 54, -.04], [12, -42, 52, .04], [32, -30, 40, .14]]) { x.save(); x.translate(fx, fy); x.rotate(fr); x.beginPath(); x.ellipse(0, -fl / 2 + 16, 11, fl / 2 + 8, 0, 0, 7); x.fill(); x.restore(); }
  x.save(); x.translate(-50, 30); x.rotate(-.9); x.beginPath(); x.ellipse(0, -18, 12, 30, 0, 0, 7); x.fill(); x.restore();
  x.restore();
}
const PRINTS = [[330, 760, 2.0, -.25], [700, 700, 2.15, .18], [520, 1020, 2.05, .05], [290, 1220, 1.9, -.4], [760, 1180, 2.2, .3]];
function glassInsert(t) {
  const lt = t - S.glass.a, fog = ss(seg(t, T.breath, T.breath + .9)) * (1 - ss(seg(t, S.glass.b - .8, S.glass.b + .4)) * .7);
  lowres(6, x => {
    x.drawImage(GLASS, 0, 0, W, H);
    // morning sun behind the glass, slowly sliding
    x.save(); x.globalCompositeOperation = 'lighter'; const sx = 760 - lt * 18, sg = x.createRadialGradient(sx, 520, 20, sx, 520, 900); sg.addColorStop(0, 'rgba(255,236,200,.5)'); sg.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H); x.restore();
    if (fog > 0) {
      FOG.width = W; FOG.height = H; fg.clearRect(0, 0, W, H);
      const fr = fg.createRadialGradient(W / 2, 980, 60, W / 2, 980, 720 + fog * 140); fr.addColorStop(0, `rgba(236,240,242,${.88 * fog})`); fr.addColorStop(.75, `rgba(226,232,236,${.7 * fog})`); fr.addColorStop(1, 'rgba(226,232,236,0)');
      fg.fillStyle = fr; fg.fillRect(0, 0, W, H);
      // the prints clear the fog where the hands touched the inside of the glass
      const pa = ss(seg(t, T.prints - 1.6, T.prints));
      fg.globalCompositeOperation = 'destination-out'; fg.fillStyle = `rgba(0,0,0,${.82 * pa})`;
      PRINTS.forEach(([px, py, s, r]) => hand(fg, px, py, s, r));
      fg.globalCompositeOperation = 'source-over';
      x.drawImage(FOG, 0, 0);
      // wet: a bead runs down from the second print
      if (pa > .5) { const dy = Math.max(0, t - T.prints) * 70; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(708, 760 + dy, 12, 18); x.fillStyle = 'rgba(160,190,200,.5)'; x.fillRect(711, 700, 6, 60 + dy); }
      // the count you are not making: each print lights for a beat
      for (let i = 0; i < 5; i++) { const k = Math.exp(-Math.max(0, t - (T.count + i * .38)) / .18) * (t > T.count + i * .38 ? 1 : 0); if (k < .02) continue;
        x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255,236,190,${.45 * k})`; const [px, py, s, r] = PRINTS[i]; hand(x, px, py, s, r); x.restore(); }
    }
    const vg = x.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  });
}

// —— step counter on the stairs ——
function stepCounter(t) {
  if (t < T.steps || t > S.stairs.b) return;
  const n = Math.min(132, Math.max(1, Math.round(1 + 131 * ss(seg(t, T.steps, T.bottom)))));
  const a = ss(seg(t, T.steps, T.steps + .25)) * (1 - ss(seg(t, T.wobble + .6, T.wobble + 1.1)));
  if (a <= 0) return;
  const pop = n === 132 ? Math.exp(-Math.max(0, t - T.bottom) / .3) : 0;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  const x = W / 2, y = 330; g.fillStyle = 'rgba(8,10,20,.62)'; g.fillRect(x - 170, y - 50, 340, 100); g.strokeStyle = 'rgba(214,190,130,.75)'; g.lineWidth = 1.5; g.strokeRect(x - 169.5, y - 49.5, 339, 99);
  g.fillStyle = GOLD; g.font = '500 24px Cinzel'; spaced('STUFE', x, y - 24, 6);
  g.save(); g.translate(x, y + 16); g.scale(1 + pop * .3, 1 + pop * .3); g.fillStyle = pop > .05 ? '#ffd890' : '#f2ead8'; g.font = '700 52px Cinzel'; g.fillText(String(n), 0, 0); g.restore();
  g.restore();
}

// —— the tin and the polaroid: lid off, the photo lifts out, push in on the doorway, flip: „3:12" ——
function photoInsert(t) {
  g.drawImage(STONE, 0, 0, STONE.width * PS, STONE.height * PS);
  const lt = t - S.photo.a;
  // a cold grey-blue light from the slit window above
  const lg_ = g.createRadialGradient(W * .55, 600, 80, W * .5, 900, 1200); lg_.addColorStop(0, 'rgba(200,214,236,.22)'); lg_.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = lg_; g.fillRect(0, 0, W, H);
  // the tin, seen from above; the lid slides away
  const tinA = 1 - ss(seg(t, T.photoIn - .2, T.photoIn + .5));
  if (tinA > 0) { g.save(); g.globalAlpha = tinA; const cx = W / 2, cy = 960;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(cx + 16, cy + 20, 300, 0, 7); g.fill();
    const tg = g.createRadialGradient(cx - 80, cy - 90, 20, cx, cy, 300); tg.addColorStop(0, '#8a6a3a'); tg.addColorStop(1, '#3a2614'); g.fillStyle = tg; g.beginPath(); g.arc(cx, cy, 300, 0, 7); g.fill();
    g.fillStyle = '#1a1008'; g.beginPath(); g.arc(cx, cy, 270, 0, 7); g.fill();
    g.fillStyle = '#e8e4da'; g.fillRect(cx - 170, cy - 190, 340, 380);   // the photo's white back edge in the tin
    const lid = ss(seg(t, T.open2 - .4, T.open2 + .5)); g.save(); g.translate(cx + lid * 700, cy - lid * 120); g.rotate(lid * .5);
    const lgr = g.createRadialGradient(-80, -90, 20, 0, 0, 310); lgr.addColorStop(0, '#b08a4a'); lgr.addColorStop(1, '#4a3018'); g.fillStyle = lgr; g.beginPath(); g.arc(0, 0, 310, 0, 7); g.fill();
    g.strokeStyle = 'rgba(30,18,8,.8)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.stroke(); g.fillStyle = 'rgba(30,18,8,.7)'; g.font = '700 46px Cinzel'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TABAK', 0, 0);
    g.restore(); g.restore(); }
  // the polaroid
  const pin = ss(seg(t, T.photoIn - .2, T.photoIn + .6));
  if (pin > 0) {
    const flip = seg(t, T.flip, T.flip + .55), k = Math.abs(Math.cos(flip * Math.PI)), back = flip > .5;
    const zoom = 1 + ss(seg(t, T.figure, T.figure + 2.2)) * .35 * (1 - ss(seg(t, T.flip - .5, T.flip)));
    const s = 10 * (.85 + .15 * pin) * zoom, pw = 72 * s, ph = 86 * s;
    const ox = -ss(seg(t, T.figure, T.figure + 2.2)) * 120 * (1 - ss(seg(t, T.flip - .5, T.flip)));
    g.save(); g.globalAlpha = pin; g.translate(W / 2 + ox, 900 + (1 - pin) * 200); g.rotate(.03 - (1 - pin) * .2); g.scale(Math.max(.02, k), 1);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-pw / 2 + 22, -ph / 2 + 26, pw, ph);
    if (!back) {
      g.fillStyle = '#efece4'; g.fillRect(-pw / 2, -ph / 2, pw, ph);
      drawPx(POLA, -pw / 2 + 4 * s, -ph / 2 + 4 * s, s);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(-pw / 2, ph / 2 - 20 * s, pw, 2);
    } else {
      drawPx(POLA_B, -pw / 2, -ph / 2, s);
      g.fillStyle = INKC; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 260px Caveat';
      const n = '3:12', sh = Math.ceil(n.length * clamp((t - T.flip - .55) / .8)); g.fillText(n.slice(0, sh), 0, -40);
      if (t > T.flip + 1.4) { g.font = '600 64px Caveat'; g.globalAlpha = pin * ss(seg(t, T.flip + 1.4, T.flip + 1.9)); g.fillText('— H.', 180, 200); }
    }
    g.restore();
  }
  const vg = g.createRadialGradient(W / 2, 900, 250, W / 2, 900, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

// —— end card: Käpt'n Möwe (with his new cap), follow, the viewer's question ——
function endCard(t) {
  const a = ss(seg(t, S.end.a, S.end.a + .6));
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05070f'); bg.addColorStop(.6, '#0e1730'); bg.addColorStop(1, '#1a1a2a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; const ang = (t - S.end.a) * .5 - .6; g.translate(W / 2, 980); g.rotate(ang); const bm = g.createLinearGradient(0, 0, 900, 0); bm.addColorStop(0, 'rgba(255,230,170,.16)'); bm.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -150); g.lineTo(900, 150); g.closePath(); g.fill(); g.restore();
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 96px Cinzel'; const gr = g.createLinearGradient(0, 300, 0, 420); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e'); g.fillStyle = gr;
  g.shadowColor = 'rgba(255,200,120,.5)'; g.shadowBlur = 30; spaced('TAG 3', W / 2, 330, 14); g.font = '700 70px Cinzel'; spaced('FOLGT', W / 2, 430, 12); g.shadowBlur = 0;
  ornament(W / 2, 500, 240, a);
  const bob = Math.floor((t - S.end.a) * 2) % 2 ? 6 : 0, s = 26, gw = GW * s;
  drawPx(GULLCAP, W / 2 - gw / 2, 600 + bob, s);
  g.fillStyle = '#f3ead6'; g.font = '700 58px Cinzel'; spaced("KÄPT'N MÖWE", W / 2, 1080, 6);
  g.fillStyle = 'rgba(242,234,216,.8)'; g.font = '500 44px "Cormorant Garamond"'; g.fillText(HANDLE, W / 2, 1150);
  const fb = ss(seg(t, S.end.a + .7, S.end.a + 1.1)), pulse = 1 + .03 * Math.sin((t - S.end.a) * 5);
  g.save(); g.globalAlpha = a * fb; g.translate(W / 2, 1265); g.scale(pulse, pulse); g.fillStyle = '#e2c27c'; g.fillRect(-190, -50, 380, 100); g.strokeStyle = '#fff3cf'; g.lineWidth = 3; g.strokeRect(-186, -46, 372, 92);
  g.fillStyle = '#121626'; g.font = '700 50px Cinzel'; spaced('FOLGEN', 0, 3, 8); g.restore();
  const q = ss(seg(t, S.end.a + 1.2, S.end.a + 1.7)); g.globalAlpha = a * q; g.fillStyle = '#f3ead6'; g.font = 'italic 500 48px "Cormorant Garamond"';
  g.fillText('3:12 – stellst du dich schlafend?', W / 2, 1400); g.font = '500 36px "Cormorant Garamond"'; g.fillStyle = 'rgba(243,234,214,.75)'; g.fillText('Schreib’s in die Kommentare.', W / 2, 1460);
  g.restore();
}

// fades at cuts: [cut time, fade-out length, fade-in length]
const FADES = [[S.flash.a, .25, 0], [S.dawn.a, .2, .6], [S.read.a, .25, .3], [S.rule.a, .2, .25], [S.lamp.a, .25, .35], [S.radio.a, .25, .3], [S.stairs.a, .3, .35], [S.photo.a, .3, .4], [S.end.a, .35, .2]];
function blackout(t) {
  let a = 1 - ss(seg(t, 0, .5));
  for (const [c, o, i] of FADES) { if (o && t < c && t > c - o) a = Math.max(a, ss((t - (c - o)) / o)); if (i && t >= c && t < c + i) a = Math.max(a, 1 - ss((t - c) / i)); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR)));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}

export function drawOverlay(t, shot) {
  g.clearRect(0, 0, W, H);
  const id = shot.id;
  if (id === 'hook') hookInsert(t);
  if (id === 'flash') flashCard(t);
  if (id === 'rule') rulePage(t);
  if (id === 'glass') glassInsert(t);
  if (id === 'dial') dialInsert(t);
  if (id === 'photo') photoInsert(t);
  if (id === 'end') endCard(t);
  stepCounter(t);
  if (id !== 'end') for (const v of VO) { if (v.paper) continue; if (v.dlg) dialog(t, v); else subtitle(t, v); }
  seriesTag(t);
  blackout(t);
}
// every text on screen, for readcheck
export function texts(t) {
  const out = [], shot = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  if (t > S.flash.a + .8 && t < S.end.a - .3) out.push({ id: 'tag', text: 'DER LEUCHTTURM TAG 2 / 30', x0: 120, y0: 104, x1: 960, y1: 210 });
  if (shot.id === 'end' && t > S.end.a + 1.7) out.push({ id: 'end', text: 'TAG 3 FOLGT', x0: 100, y0: 260, x1: 980, y1: 480 });
  return out;
}
