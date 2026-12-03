// Tiko Escapes the Colouring Book: 1080×1920, 34 s. Three pages side by side in one world (page i at x = 1080·i); the camera pans between them.
import { layer, clear, line, fill, dab, text, ellipse, CAM } from './crayon.js';
import { group, clearGroup, erase, knock, tube } from './rig.js';
import { PAL } from './pal.js';

export const DUR = 34;
export const EV = [];
export const SUBS = [];

const C = group(), BG = layer(), TX = layer();
const INK = PAL.crayon.ink, GREEN = PAL.crayon.green, YELLOW = PAL.crayon.yellow, RED = PAL.crayon.red, PINK = PAL.crayon.pink, BROWN = PAL.crayon.brown;
const GROUND = 1300;          // Tiko's feet, and the ground line of every page
const S = 1.5;                // Tiko's scale

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };

// keep the part of a polygon above the horizontal line y = yc (a crayon that colours from the top down)
function clipY(poly, yc) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ain = a[1] <= yc, bin = b[1] <= yc;
    if (ain) out.push(a);
    if (ain !== bin) { const u = (yc - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * u, yc]); }
  }
  return out;
}

// camera: a page turn is a smooth pan between page centres
const CAM_KEYS = [[0, 540], [3.6, 540], [5.2, 1620], [18.0, 1620], [19.8, 2700], [23.0, 2700], [25.0, 540], [34, 540]];
function camX(t) {
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const [t0, a] = CAM_KEYS[i], [t1, b] = CAM_KEYS[i + 1];
    if (t <= t1) return a + (b - a) * sm((t - t0) / (t1 - t0));
  }
  return 540;
}

// Tiko's position and whether it is walking (legs swing)
function tikoPos(t) {
  if (t < 3.0) return { x: 540, y: GROUND, walk: 0 };
  if (t < 4.4) { const u = (t - 3) / 1.4; return { x: 540 + 1080 * sm(u), y: GROUND - 380 * Math.sin(Math.PI * u), walk: 0 }; }
  if (t < 7.0) { const u = (t - 4.4) / 2.6; return { x: 1620 + 70 * sm(u), y: GROUND, walk: 1 }; }
  if (t < 15.5) return { x: 1690, y: GROUND, walk: 0 };
  if (t < 18.0) { const u = (t - 15.5) / 2.5; return { x: 1690 + 560 * sm(u), y: GROUND, walk: 1 }; }
  if (t < 23.0) return { x: 2250, y: GROUND, walk: 0 };
  if (t < 25.0) { const u = (t - 23) / 2; return { x: 2250 + (540 - 2250) * u, y: GROUND - 380 * Math.sin(Math.PI * u), walk: 0 }; }
  return { x: 540, y: GROUND, walk: 0 };
}

// one body part: erase what is behind it, colour it from the top down to yc (null = no colour), outline it
function part(poly, yc, seed) {
  erase(C.l, poly); erase(C.f, poly); knock(C, poly);
  if (yc !== null) {
    const cp = clipY(poly, yc);
    if (cp.length > 2) fill(C.f, cp, { col: GREEN, p: 0.7, gap: 7, w: 9, seed, ang: 0.3 });
  }
  line(C.l, [...poly, poly[0]], { w: 6, col: INK, p: 0.9, seed: seed + 1 });
}

// Tiko, front view, feet at (x, y). colP in [0,1] = how much colour is on Tiko (top down); walk = leg swing
function drawTiko(x, y, colP, walk, t) {
  const P = pts => pts.map(([px, py]) => [x + px * S, y + py * S]);
  const top = y - 240 * S, yc = colP <= 0 ? null : top + colP * 240 * S + 1;
  const sw = walk ? Math.sin(t * 14) * 10 * S : 0;
  part(tube(P([[-26 + sw / S, -34], [-30 + sw / S, -8]]), 30 * S), yc, 100);
  part(tube(P([[26 - sw / S, -34], [30 - sw / S, -8]]), 30 * S), yc, 110);
  part(P(ellipse(0, -92, 56, 58, 40)), yc, 120);
  part(tube(P([[-50, -112], [-78, -88], [-84, -62]]), 22 * S), yc, 130);
  part(tube(P([[50, -112], [78, -88], [84, -62]]), 22 * S), yc, 140);
  part(P(ellipse(0, -180, 60, 54, 40)), yc, 150);
  if (colP > 0.6) fill(C.f, P(ellipse(0, -88, 30, 36, 30)), { col: YELLOW, p: 0.7, gap: 7, w: 9, seed: 160, ang: 0.3 });
  // face
  dab(TX, x - 22 * S, y - 186 * S, 6 * S, { col: INK });
  dab(TX, x + 22 * S, y - 186 * S, 6 * S, { col: INK });
  if (colP > 0.3) { dab(TX, x - 38 * S, y - 160 * S, 11 * S, { col: PINK }); dab(TX, x + 38 * S, y - 160 * S, 11 * S, { col: PINK }); }
  line(TX, P([[-12, -158], [0, -150], [12, -158]]), { w: 5 * S, col: INK, p: 0.9, seed: 170 });
}

function drawPages(t) {
  // page frames (the book's pages, edge to edge in the world)
  for (let i = 0; i < 3; i++) {
    const x0 = i * 1080;
    line(BG, [[x0 + 50, 260], [x0 + 1030, 260], [x0 + 1030, 1700], [x0 + 50, 1700], [x0 + 50, 260]], { w: 6, col: INK, p: 0.7, seed: 10 + i });
    line(BG, [[x0 + 60, GROUND + 4], [x0 + 1020, GROUND + 4]], { w: 4, col: PAL.crayon.brown, p: 0.5, seed: 20 + i });
  }
  // page 0: the title, shown only while Tiko is still in the book
  if (t < 2.9) {
    text(TX, 'Tiko Escapes', 540, 470, { size: 84, col: INK, p: 0.9, font: 'Gaegu', weight: 700, align: 'center' });
    text(TX, 'the Colouring Book', 540, 560, { size: 66, col: INK, p: 0.85, font: 'Gaegu', weight: 700, align: 'center' });
  }
  // page 1: a tree, outline first, coloured from the top down by Tiko
  const cx = 1850, cy = 1080;
  const canopy = ellipse(cx, cy, 110, 130, 40), trunk = [[cx - 16, 1210], [cx + 16, 1210], [cx + 16, GROUND], [cx - 16, GROUND]];
  line(BG, [...canopy, canopy[0]], { w: 7, col: INK, seed: 30 });
  line(BG, [...trunk, trunk[0]], { w: 7, col: INK, seed: 31 });
  const pTree = clamp((t - 11) / 4);
  if (pTree > 0) {
    const cp = clipY(canopy, 950 + pTree * 260);
    if (cp.length > 2) fill(BG, cp, { col: GREEN, p: 0.7, gap: 8, w: 10, seed: 32, ang: 0.4 });
  }
  if (pTree > 0.8) fill(BG, trunk, { col: BROWN, p: 0.7, gap: 7, w: 9, seed: 33 });
  // the crayon stub Tiko picks up
  if (t < 10.0) line(BG, [[1700, 1288], [1744, 1278]], { w: 14, col: RED, p: 1, seed: 40 });
  // page 2: a sun, outline first, coloured by Tiko from the top down
  const sun = ellipse(2420, 900, 120, 120, 40);
  line(BG, [...sun, sun[0]], { w: 7, col: INK, seed: 50 });
  const pSun = clamp((t - 21) / 2.8);
  if (pSun > 0) {
    const cp = clipY(sun, 780 + pSun * 240);
    if (cp.length > 2) fill(BG, cp, { col: YELLOW, p: 0.8, gap: 8, w: 10, seed: 51, ang: 0.4 });
  }
}

// subtitles: the book's printed words, at the bottom of the screen, on the blank paper
const SUB = [
  [0.3, 2.9, 'Tiko lived in a colouring book.'],
  [3.2, 5.2, 'Tiko jumped out.'],
  [7.4, 9.5, 'The forest was empty.'],
  [11.0, 12.9, 'Then Tiko found a crayon.'],
  [15.4, 17.3, 'Green tree! Yellow sun!'],
  [27.6, 30.6, 'Back in the book, Tiko was colourful.'],
];
function subtitles(t) {
  for (const [a, b, s] of SUB) if (t >= a && t <= b) text(TX, s, CAM.x, 1700, { size: 58, col: INK, p: 0.85, font: 'Patrick Hand', align: 'center' });
}

export function frame(comp, t) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = camX(t); CAM.y = 960; CAM.s = 1;
  drawPages(t);
  const p = tikoPos(t);
  drawTiko(p.x, p.y, clamp((t - 27) / 3), p.walk, t);
  subtitles(t);
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.14 });
}
