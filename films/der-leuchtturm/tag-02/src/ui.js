// 2D overlay (1080×1920) for Der Leuchtturm · Tag 1: series tag + money counter, @kaeptn.moewe, subtitles, dialogue box,
// paper inserts (the warning note, the ad, Henrik's rule, the logbook), the phone, the step counter, the end card, fades.
import { VO, SHOTS, S, T, V, DUR, VD } from './story.js';
import { PX, ramp, h2, fbm, mulberry, hex } from './px.js';
import { drawGull, GW, GH } from './hero.js';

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
  const pop = t > T.money ? Math.exp(-(t - T.money) / .35) : 0, money = t >= T.money ? 1000 : 0;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 25px Cinzel'; const label = 'DER LEUCHTTURM', l2 = 'TAG 1 / 30';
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

// —— subtitles (narration) ——
function subtitle(t, v) {
  const d = durOf(v.id), a = ss(seg(t, v.t - .3, v.t)) * (1 - ss(seg(t, v.t + d + .25, v.t + d + .55)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = 'italic 500 58px "Cormorant Garamond"';
  const lines = wrap(v.sub, 840), y0 = SUB_Y - (lines.length - 1) * 64;
  const sh = g.createLinearGradient(0, y0 - 100, 0, y0 + (lines.length - 1) * 64 + 60); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(0, y0 - 100, W, (lines.length - 1) * 64 + 160);
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 12; g.shadowOffsetY = 2; g.fillStyle = '#f6f0e2';
  lines.forEach((L, i) => g.fillText(L, W / 2, y0 + i * 64));
  g.restore();
}

// —— dialogue box (Jens, Henrik): words typed with the voice ——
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

// —— pixel paper, drawn once, scaled up with no smoothing ——
let DESK, PAGE_L, PAGE_R, NOTE, NOTE_B, CLIP, LEDGER_L, LEDGER_R, COVER, GULLCAP, PHONE;
const PS = 12;
function paperPX(w, h, seed, o = {}) {
  const P = new PX(w, h), R = ramp(o.cols ?? ['#8c7a56', '#bba984', '#dccca4', '#efe3c2', '#f8f0da'], .35);
  P.fill((x, y) => { if (o.mask && !o.mask(x, y)) return null; let v = .62 + (fbm(x * .12, y * .12, seed) - .5) * .35 - (o.shade ? o.shade(x, y) : 0); if (h2(x, y, seed) > .97) v -= .2; return R(v, x, y); });
  if (o.lines) for (let y = 6; y < h - 3; y += o.lines) for (let x = 3; x < w - 3; x++) if (!o.mask || o.mask(x, y)) { const c = P.get(x, y); if (c) P.set(x, y, [c[0] - 26, c[1] - 22, c[2] - 8]); }
  return P.done();
}
function buildInserts() {
  const dw = Math.ceil(W / PS), dh = Math.ceil(H / PS);
  { const P = new PX(dw, dh), R = ramp(['#160e0a', '#24160e', '#341f12', '#462b18', '#5a3a20']); P.fill((x, y) => { const row = Math.floor(y / 7); let v = .45 + (h2(row, Math.floor((x + h2(row, 0, 3) * 30) / 26), 2) - .5) * .3 + (fbm(x * .3, y * .05, 4) - .5) * .4; if (y % 7 === 0) v = .08; return R(v, x, y); }); DESK = P.done(); }
  const pw = 40, ph = 56;
  PAGE_L = paperPX(pw, ph, 3, { lines: 4, shade: (x) => x > pw - 4 ? (x - (pw - 4)) * .08 : 0 });
  PAGE_R = paperPX(pw, ph, 5, { lines: 4, shade: (x) => x < 4 ? (4 - x) * .08 : 0 });
  const nmask = (x, y) => !(x + y < 2 || (x > 49 && y > 27 - (x - 49)));
  NOTE = paperPX(52, 30, 11, { cols: ['#7a6a4a', '#a8966e', '#cbb98e', '#e2d4ac', '#efe4c4'], mask: nmask });
  NOTE_B = paperPX(52, 30, 13, { cols: ['#74644a', '#a08e6a', '#c4b289', '#dccda6', '#e9ddbd'], mask: nmask });
  CLIP = paperPX(46, 34, 17, { cols: ['#8a8a80', '#b4b2a6', '#d0cec2', '#e4e2d6', '#f0eee4'], mask: (x, y) => !((x < 2 && h2(0, y, 4) > .5) || (x > 43 && h2(1, y, 4) > .45) || (y < 1 && h2(x, 0, 6) > .5) || (y > 32 && h2(x, 1, 6) > .5)) });
  LEDGER_L = paperPX(44, 64, 19, { cols: ['#7e6c4a', '#ad9a72', '#d2c098', '#e8dab4', '#f2e8cc'], lines: 6, shade: (x) => x > 40 ? (x - 40) * .08 : 0 });
  LEDGER_R = paperPX(44, 64, 23, { cols: ['#7e6c4a', '#ad9a72', '#d2c098', '#e8dab4', '#f2e8cc'], lines: 6, shade: (x) => x < 4 ? (4 - x) * .08 : 0 });
  { const P = new PX(52, 70), R = ramp(['#140c08', '#261610', '#3a2216', '#4e301e', '#623c24']); P.fill((x, y) => { let v = .5 + (fbm(x * .2, y * .2, 7) - .5) * .5; if (x < 4) v = .25 + (x % 2) * .1; if (x === 51 || y === 0 || y === 69) v = .1; return R(v, x, y); }); COVER = P.done(); }
  { const P = new PX(GW, GH), E = new PX(GW, GH); drawGull(P, E, { cap: 1 }); P.outline(.3); GULLCAP = P.done(); }
}
function drawPx(cnv, x, y, s = PS, o = {}) { g.save(); g.imageSmoothingEnabled = false; if (o.alpha != null) g.globalAlpha = o.alpha; g.drawImage(cnv, Math.round(x), Math.round(y), cnv.width * s, cnv.height * (o.sy ?? s)); g.restore(); }
function desk(warmX = .5, warmY = .45) {
  g.drawImage(DESK, 0, 0, DESK.width * PS, DESK.height * PS);
  const cx = W * warmX, cy = H * warmY, gr = g.createRadialGradient(cx - 120, cy - 200, 50, cx, cy, 1100); gr.addColorStop(0, 'rgba(255,190,110,.32)'); gr.addColorStop(.6, 'rgba(60,30,10,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
// typed handwriting: reveal the characters of `lines` across [t0, t1]
function typed(lines, t, t0, t1, x, y, lh) { const all = lines.join('\n'), n = all.length, shown = Math.floor(n * clamp((t - t0) / (t1 - t0))); let k = shown; lines.forEach((L, i) => { if (k <= 0) return; g.fillText(L.slice(0, k), x, y + i * lh); k -= L.length + 1; }); }

// —— the warning note in the dark, the lamp's beam sweeping over it (hook + cliffhanger) ——
function beamDark(t, cy) {
  const sweep = ((t + .4) % 2.2) / 2.2, bxp = -400 + sweep * (W + 800);
  const dark = g.createLinearGradient(0, 0, W, 0);
  const b0 = clamp((bxp - 420) / W), b1 = clamp(bxp / W), b2 = clamp((bxp + 420) / W);
  dark.addColorStop(0, 'rgba(5,6,12,.62)'); dark.addColorStop(b0, 'rgba(5,6,12,.62)'); dark.addColorStop(b1, 'rgba(255,230,170,0)'); dark.addColorStop(b2, 'rgba(5,6,12,.62)'); dark.addColorStop(1, 'rgba(5,6,12,.62)');
  g.fillStyle = dark; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; const bl = g.createRadialGradient(bxp, cy, 20, bxp, cy, 520); bl.addColorStop(0, 'rgba(255,225,160,.22)'); bl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = bl; g.fillRect(0, 0, W, H); g.restore();
  const vg = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function noteCard(t, back, k, push = 1) {   // k: horizontal squeeze for the flip (1 = flat)
  const s = PS * 1.3 * push, nw = 52 * s, nh = 30 * s, x = W / 2 - nw / 2, y = 860 - nh / 2;
  g.save(); g.translate(W / 2, 0); g.scale(Math.max(.02, k), 1); g.translate(-W / 2, 0); g.rotate(-.015);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 14, y + 18, nw, nh);
  drawPx(back ? NOTE_B : NOTE, x, y, s);
  g.fillStyle = 'rgba(80,60,30,.35)'; g.fillRect(x, y + nh / 3, nw, 3); g.fillRect(x, y + nh * 2 / 3, nw, 3);
  g.fillStyle = INKC; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (!back) { g.font = `700 ${Math.round(112 * push)}px Caveat`; g.fillText('Steig an Tag 30', W / 2, y + nh * .36); g.fillText('nicht aufs Boot.', W / 2, y + nh * .66); g.fillRect(W / 2 - 300 * push, y + nh * .8, 600 * push, 5); }
  g.restore();
  return { x, y, nw, nh };
}
function hookInsert(t) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
  noteCard(t, false, 1, 1 + ss(seg(t, 0, S.hook.b)) * .06);
  beamDark(t, 860);
}
function noteInsert(t) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
  const f = seg(t, T.flip, T.flip + .6), k = Math.abs(Math.cos(f * Math.PI)), back = f > .5;
  const r = noteCard(t, back, k, 1.02 + ss(seg(t, S.note.a, S.note.b)) * .05);
  if (back) {   // Henrik's line, written as he whispers it
    g.save(); g.fillStyle = INKC; g.font = '700 70px Caveat'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const L = [['Ich hab’s bis Tag 30 geschafft.', 0, 2.06], ['Das Boot kam.', 2.74, 3.5], ['Am Steuer saß niemand.', 4.78, 6.6]];
    L.forEach(([s, a, b], i) => { const n = s.length, sh = Math.floor(n * clamp((t - V.h03 - a) / (b - a))); g.fillText(s.slice(0, sh), r.x + 56, r.y + 100 + i * 115); });
    if (t > V.h03 + 6.7) { g.font = '600 56px Caveat'; g.globalAlpha = ss(seg(t, V.h03 + 6.7, V.h03 + 7.3)); g.fillText('— H.', r.x + r.nw - 230, r.y + r.nh - 60); }
    g.restore();
  }
  beamDark(t, 860);
}
function flashCard(t) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const a = ss(seg(t, S.flash.a + .1, S.flash.a + .5)) * (1 - ss(seg(t, S.flash.b - .35, S.flash.b)));
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3ead6'; g.font = 'italic 500 84px "Cormorant Garamond"';
  g.fillText('Zwölf Stunden vorher.', W / 2, 930); ornament(W / 2, 1010, 220, a); g.restore();
}

// —— the ad clipping (over the boat shot and the night hut) ——
function clipping(t) {
  const on = (t > V.e02 - .1 && t < S.boat.b) || (t > V.e12 - .2 && t < S.hut3.b);
  if (!on) return;
  const a0 = t < S.boat.b ? V.e02 - .1 : V.e12 - .2, a1 = t < S.boat.b ? S.boat.b : S.hut3.b;
  const a = ss(seg(t, a0, a0 + .45)) * (1 - ss(seg(t, a1 - .4, a1)));
  const s = 13, cw = 46 * s, ch = 34 * s, x = W / 2 - cw / 2, y = 300 + (1 - a) * 40;
  g.save(); g.globalAlpha = a; g.translate(W / 2, y + ch / 2); g.rotate(-.035 + (t < S.boat.b ? 0 : .05)); g.translate(-W / 2, -(y + ch / 2));
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 14, y + 16, cw, ch);
  drawPx(CLIP, x, y, s);
  g.fillStyle = '#1a1a1e'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '700 30px Cinzel'; spaced('STELLENANZEIGE', W / 2, y + 66, 5);
  g.fillRect(x + 50, y + 82, cw - 100, 3);
  g.font = '600 50px "Cormorant Garamond"'; g.fillText('Leuchtturmwärter gesucht.', W / 2, y + 160);
  g.font = '700 64px "Cormorant Garamond"'; g.fillText('30 Tage. 30.000 €.', W / 2, y + 250);
  g.font = 'italic 500 52px "Cormorant Garamond"'; g.fillText('Keine Fragen.', W / 2, y + 330);
  g.font = '500 24px "Cormorant Garamond"'; g.fillStyle = '#4a4a50'; g.fillText('Insel Kaltensand · Nordsee · Antritt sofort', W / 2, y + 395);
  // the red pen: "= 1.000 € / Tag"
  const pen = t < S.boat.b ? seg(t, V.e03 + 1.3, V.e03 + 2.6) : 1;
  if (pen > 0) { g.fillStyle = '#b8241c'; g.font = '700 64px Caveat'; g.textAlign = 'left'; const s2 = '= 1.000 € / Tag'; g.fillText(s2.slice(0, Math.ceil(s2.length * pen)), x + cw - 330, y + ch + 50); }
  if (t > S.hut3.a) { const q = ss(seg(t, V.e12 + 4.2, V.e12 + 4.8)); if (q > 0) { g.globalAlpha = a * q; g.fillStyle = '#b8241c'; g.font = '700 120px Caveat'; g.textAlign = 'left'; g.fillText('?', x + cw - 70, y + 260); } }
  g.restore();
}

// —— the phone: "Kein Netz" ——
function phone(t) {
  if (t < T.phone || t > V.e06 + 2.6) return;
  const a = ss(seg(t, T.phone, T.phone + .3)) * (1 - ss(seg(t, V.e06 + 2.2, V.e06 + 2.6)));
  const pw = 300, ph = 520, x = W - pw - 110, y = 520 + (1 - a) * 30;
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 12, y + 14, pw, ph);
  g.fillStyle = '#16181e'; g.fillRect(x, y, pw, ph); g.fillStyle = '#2a2e38'; g.fillRect(x + 4, y + 4, pw - 8, 4);
  const sx = x + 18, sy = y + 46, sw = pw - 36, sh = ph - 92; const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#3a5a8a'); gr.addColorStop(1, '#1a2a48'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  // signal bars, crossed
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(sx + 20 + i * 18, sy + 50 - i * 10, 12, 10 + i * 10); }
  g.strokeStyle = '#ff5a4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(sx + 14, sy + 12); g.lineTo(sx + 96, sy + 64); g.stroke();
  g.fillStyle = '#f4f4f8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px "Cormorant Garamond"'; g.fillText('Kein Netz', x + pw / 2, sy + sh / 2 + 10);
  g.font = '500 24px "Cormorant Garamond"'; g.fillStyle = 'rgba(244,244,248,.7)'; g.fillText('Nur Notrufe', x + pw / 2, sy + sh / 2 + 60);
  g.fillStyle = '#2a2e38'; g.fillRect(x + pw / 2 - 30, y + ph - 30, 60, 8);
  g.restore();
}

// —— step counter on the stairs ——
function stepCounter(t) {
  if (t < T.steps || t > S.stairs.b) return;
  const n = Math.min(132, Math.max(1, Math.round(1 + 131 * ss(seg(t, T.steps, T.steps + 1.75)))));
  const a = ss(seg(t, T.steps, T.steps + .25)) * (1 - ss(seg(t, T.steps + 3.4, T.steps + 3.9)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  const x = W / 2, y = 330; g.fillStyle = 'rgba(8,10,20,.62)'; g.fillRect(x - 170, y - 50, 340, 100); g.strokeStyle = 'rgba(214,190,130,.75)'; g.lineWidth = 1.5; g.strokeRect(x - 169.5, y - 49.5, 339, 99);
  g.fillStyle = GOLD; g.font = '500 24px Cinzel'; spaced('STUFE', x, y - 24, 6);
  g.fillStyle = '#f2ead8'; g.font = '700 52px Cinzel'; g.fillText(String(n), x, y + 16);
  g.restore();
}

// —— Henrik's rule page (h02) ——
function rulePage(t) {
  desk();
  const push = 1 + ss(seg(t, S.rule.a, S.rule.b)) * .05, bx = W / 2, by = 880;
  g.save(); g.translate(bx, by); g.scale(push, push); g.rotate(-.04);
  const pw = 40 * PS, ph = 56 * PS;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-pw - 18, -ph / 2 + 22, pw * 2 + 36, ph + 10);
  g.fillStyle = '#3a1e12'; g.fillRect(-pw - 14, -ph / 2 - 10, pw * 2 + 28, ph + 20);
  drawPx(PAGE_L, -pw, -ph / 2); drawPx(PAGE_R, 0, -ph / 2);
  g.fillStyle = INKC; g.font = '600 54px Caveat'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  ['Regel 1:', 'Das Licht brennt', 'ab Sonnen-', 'untergang.', 'Keine Minute', 'später.', '', 'Docht — Zylinder —', 'Feuer.'].forEach((L, i) => g.fillText(L, -pw + 36, -ph / 2 + 92 + i * 66));
  g.font = '700 60px Caveat';
  typed(['Und egal', 'was passiert:', '', 'Lass das', 'Licht nie', 'ausgehen.'], t, V.h02, V.h02 + 3.6, 40, -ph / 2 + 110, 74);
  if (t > V.h02 + 3.6) { const u = seg(t, V.h02 + 3.6, V.h02 + 4.1); g.fillRect(40, -ph / 2 + 110 + 5 * 74 + 16, 300 * u, 5); g.fillRect(40, -ph / 2 + 110 + 5 * 74 + 28, 260 * u, 4); }
  g.restore();
}

// —— the logbook: cover, ledger of the vanished keepers, zoom on Hansen, Henrik's forty-one years ——
const ROWS = [
  ['1897', 'Paulsen', 'Tag 8', 'Die Glocke unter Wasser läutet wieder. Ich gehe nachse—', '#2a2440', -.02, 46],
  ['1923', 'Hansen', 'Tag 12', 'Licht kurz aus. Nur eine Minute. Niemand wird es mer—', '#3a2418', .015, 50],
  ['1961', 'Brodersen', 'Tag 19', 'Es klopft. Von unten. Aber im Turm gibt es kein Un—', '#1e2c3a', -.01, 44],
  ['1984', 'Petersen', 'Tag 23', 'Der Nebel ruft meinen Namen. Ich antworte j—', '#2e2e2e', .02, 48],
];
function ledgerSpread(t, henrik) {
  const pw = 44 * PS, ph = 64 * PS;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-pw - 18, -ph / 2 + 22, pw * 2 + 36, ph + 10);
  g.fillStyle = '#241810'; g.fillRect(-pw - 14, -ph / 2 - 10, pw * 2 + 28, ph + 20);
  drawPx(LEDGER_L, -pw, -ph / 2); drawPx(LEDGER_R, 0, -ph / 2);
  g.fillStyle = 'rgba(120,40,30,.55)'; g.fillRect(-pw + 112, -ph / 2, 2, ph); g.fillRect(112, -ph / 2, 2, ph);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (!henrik) {
    g.fillStyle = '#3a2a1a'; g.font = '700 30px Cinzel'; g.fillText('LOGBUCH · KALTENSAND', -pw + 30, -ph / 2 + 58);
    ROWS.forEach(([yr, nm, tg, txt, col, rot, sz], i) => {
      const a = ss(seg(t, T.rows[i] - .15, T.rows[i] + .35)); if (a <= 0) return;
      const left = i < 2, ox = left ? -pw : 0, oy = -ph / 2 + 150 + (i % 2) * 330;
      g.save(); g.globalAlpha = a; g.translate(ox + 30, oy); g.rotate(rot);
      g.fillStyle = '#4a3420'; g.font = '700 34px Cinzel'; g.fillText(yr, 0, 0);
      g.fillStyle = col; g.font = `700 ${sz + 6}px Caveat`; g.fillText(nm, 100, 0);
      g.font = `700 ${sz}px Caveat`; g.fillStyle = '#8a1c14'; g.fillText(tg + ':', 0, 66);
      g.fillStyle = col; g.font = `600 ${sz - 4}px Caveat`; const L = (() => { g.font = `600 ${sz - 4}px Caveat`; return wrap(txt, pw - 80); })();
      L.forEach((s, j) => g.fillText(s, 0, 118 + j * 52));
      g.restore();
    });
  } else {
    // Henrik's pages: Tag 30 ✓, Tag 31, then the years run on
    g.fillStyle = '#1e2436'; g.font = '700 58px Caveat';
    const a30 = ss(seg(t, T.hen30 - .2, T.hen30 + .3)), a31 = ss(seg(t, T.hen31 - .2, T.hen31 + .3));
    g.globalAlpha = a30; g.fillText('1985 · Henrik', -pw + 30, -ph / 2 + 110); g.fillText('Tag 30 — Licht an. ✓', -pw + 30, -ph / 2 + 200);
    g.globalAlpha = a31; g.fillText('Tag 31 — Licht an.', -pw + 30, -ph / 2 + 290); g.fillText('Ich bleibe.', -pw + 30, -ph / 2 + 380);
    const yk = seg(t, T.years, T.sign - .2), yr = Math.round(1986 + 40 * ss(yk));
    g.globalAlpha = ss(seg(t, T.years - .1, T.years + .2));
    if (yk > 0) { g.font = '700 150px Caveat'; g.fillStyle = '#1e2436'; g.textAlign = 'center'; g.fillText(String(yr), pw / 2, 0); g.font = '600 50px Caveat'; g.fillText('Licht an. Licht an. Licht an.', pw / 2, 90); }
    const sa = ss(seg(t, T.sign, T.sign + .5)); if (sa > 0) { g.globalAlpha = sa; g.textAlign = 'center'; g.font = '700 110px Caveat'; g.fillText('Henrik', pw / 2, ph / 2 - 170);
      // the little anchor under his signature (a clue for later)
      const ax = pw / 2 + 150, ay = ph / 2 - 120; g.strokeStyle = '#1e2436'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay - 30); g.lineTo(ax, ay + 20); g.moveTo(ax - 14, ay - 18); g.lineTo(ax + 14, ay - 18); g.stroke(); g.beginPath(); g.arc(ax, ay + 4, 18, .2, Math.PI - .2); g.stroke(); }
    g.globalAlpha = 1; g.textAlign = 'left';
  }
}
function logInsert(t) {
  desk(.5, .4);
  if (t < T.logOpen) {   // the closed logbook, pulled from the shelf
    const k = ss(seg(t, S.log.a, T.logOpen)), s = PS * 1.15, cw = 52 * s, ch = 70 * s;
    g.save(); g.translate(W / 2, 900 + (1 - k) * 60); g.rotate(-.05 + k * .03); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-cw / 2 + 16, -ch / 2 + 20, cw, ch);
    drawPx(COVER, -cw / 2, -ch / 2, s);
    g.fillStyle = '#c8a860'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 54px Cinzel'; spaced('LOGBUCH', 0, -150, 8);
    g.font = '500 34px Cinzel'; spaced('LEUCHTTURM KALTENSAND', 0, -70, 3); g.font = '700 64px Cinzel'; g.fillText('1897 –', 0, 60); ornament(0, 150, 160, 1);
    g.restore(); return;
  }
  const open = ss(seg(t, T.logOpen, T.logOpen + .5));
  // zoom on Hansen (row 1) during "Die Einträge … hören einfach auf"
  const z = ss(seg(t, T.zoom, T.zoom + 1.2)) * (1 - ss(seg(t, V.e11 - .4, V.e11 + .1)));
  const henrik = t > V.e11 + .3;
  const flip = seg(t, V.e11 - .1, V.e11 + .45);
  g.save(); g.translate(W / 2, 860); const sc = (.93 + .03 * open) * (1 + z * 1.15); g.scale(sc, sc);
  { const cx = -44 * PS + 290, cy = -64 * PS / 2 + 150 + 330 + 90; g.translate(-cx * z, -cy * z); }   // Hansen's entry to the centre
  g.rotate(-.03); g.globalAlpha = open;
  ledgerSpread(t, henrik);
  if (flip > 0 && flip < 1) { const pw = 44 * PS, ph = 64 * PS, k = Math.cos(flip * Math.PI); g.save(); g.scale(k, 1); drawPx(k > 0 ? LEDGER_R : LEDGER_L, 0, -ph / 2); g.restore(); }
  g.restore();
  if (z > .02) { const vg = g.createRadialGradient(W / 2, 900, 200, W / 2, 900, 900); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.6 * z})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
}

// —— end card: Käpt'n Möwe, follow ——
function endCard(t) {
  const a = ss(seg(t, S.end.a, S.end.a + .6));
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05070f'); bg.addColorStop(.6, '#0e1730'); bg.addColorStop(1, '#1a1a2a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // a slow beam behind
  g.save(); g.globalCompositeOperation = 'lighter'; const ang = (t - S.end.a) * .5 - .6; g.translate(W / 2, 980); g.rotate(ang); const bm = g.createLinearGradient(0, 0, 900, 0); bm.addColorStop(0, 'rgba(255,230,170,.16)'); bm.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -150); g.lineTo(900, 150); g.closePath(); g.fill(); g.restore();
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 96px Cinzel'; const gr = g.createLinearGradient(0, 300, 0, 420); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e'); g.fillStyle = gr;
  g.shadowColor = 'rgba(255,200,120,.5)'; g.shadowBlur = 30; spaced('TAG 2', W / 2, 330, 14); g.font = '700 70px Cinzel'; spaced('FOLGT', W / 2, 430, 12); g.shadowBlur = 0;
  ornament(W / 2, 500, 240, a);
  // Käpt'n with his cap, bobbing
  const bob = Math.floor((t - S.end.a) * 2) % 2 ? 6 : 0, s = 26, gw = GW * s, gh = GH * s;
  drawPx(GULLCAP, W / 2 - gw / 2, 600 + bob, s);
  g.fillStyle = '#f3ead6'; g.font = '700 58px Cinzel'; spaced("KÄPT'N MÖWE", W / 2, 1080, 6);
  g.fillStyle = 'rgba(242,234,216,.8)'; g.font = '500 44px "Cormorant Garamond"'; g.fillText(HANDLE, W / 2, 1150);
  // follow button
  const fb = ss(seg(t, S.end.a + .7, S.end.a + 1.1)), pulse = 1 + .03 * Math.sin((t - S.end.a) * 5);
  g.save(); g.globalAlpha = a * fb; g.translate(W / 2, 1265); g.scale(pulse, pulse); g.fillStyle = '#e2c27c'; g.fillRect(-190, -50, 380, 100); g.strokeStyle = '#fff3cf'; g.lineWidth = 3; g.strokeRect(-186, -46, 372, 92);
  g.fillStyle = '#121626'; g.font = '700 50px Cinzel'; spaced('FOLGEN', 0, 3, 8); g.restore();
  const q = ss(seg(t, S.end.a + 1.2, S.end.a + 1.7)); g.globalAlpha = a * q; g.fillStyle = '#f3ead6'; g.font = 'italic 500 48px "Cormorant Garamond"';
  g.fillText('Würdest du aufs Boot steigen?', W / 2, 1400); g.font = '500 36px "Cormorant Garamond"'; g.fillStyle = 'rgba(243,234,214,.75)'; g.fillText('Schreib’s in die Kommentare.', W / 2, 1460);
  g.restore();
}

// fades at cuts: [cut time, fade-out length, fade-in length]
const FADES = [[S.flash.a, .25, 0], [S.boat.a, .25, .5], [S.isle.a, 0, .25], [S.hut.a, .3, .4], [S.rule.a, .2, .25], [S.log.a, .25, .3], [S.hut3.a, .2, .3], [S.stairs.a, .3, .4], [S.lamp.a, .2, .3], [S.night.a, .15, .35], [S.note.a, .3, .45], [S.end.a, .35, .2]];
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
  if (id === 'log') logInsert(t);
  if (id === 'note') noteInsert(t);
  if (id === 'end') endCard(t);
  clipping(t); phone(t); stepCounter(t);
  if (id !== 'end') for (const v of VO) { if (v.paper) continue; if (v.dlg) dialog(t, v); else subtitle(t, v); }
  seriesTag(t);
  blackout(t);
}
// every text on screen, for readcheck
export function texts(t) {
  const out = [], shot = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  if (t > S.flash.a + .8 && t < S.end.a - .3) out.push({ id: 'tag', text: 'DER LEUCHTTURM TAG 1 / 30', x0: 120, y0: 104, x1: 960, y1: 210 });
  if (shot.id === 'end' && t > S.end.a + 1.7) out.push({ id: 'end', text: 'TAG 2 FOLGT', x0: 100, y0: 260, x1: 980, y1: 480 });
  return out;
}
