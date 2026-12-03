// Tiko: model sheet (?test=model) and channel avatar (?test=avatar). Drawn with the crayon engine; no demo characters.
import { layer, clear, line, fill, dab, text, ellipse, handCircle, CAM } from './crayon.js';
import { group, clearGroup, part, tube, curve } from './rig.js';
import { PAL } from './pal.js';
const C = group(), BG = layer(), TX = layer();
const INK = PAL.crayon.ink;
const GREEN = PAL.crayon.green, YELLOW = PAL.crayon.yellow, PINK = PAL.crayon.pink;

// Local coords: origin at the feet centre, y up is negative. s = scale. col = body colour (null = outline only).
function fo(col, seed) { return col ? { col, p: 0.7, gap: 7, w: 9, seed, ang: 0.3 } : null; }
const lo = seed => ({ w: 6, col: INK, p: 0.9, seed });

function tikoFront(x, y, s, col, seed) {
  const P = pts => pts.map(([px, py]) => [x + px * s, y + py * s]);
  // legs (two tubes), body, arms, head
  part(C, tube(P([[-26, -34], [-30, -8]]), 30 * s), fo(col, seed), lo(seed + 1));
  part(C, tube(P([[26, -34], [30, -8]]), 30 * s), fo(col, seed + 2), lo(seed + 3));
  part(C, P(ellipse(0, -92, 56, 58, 40)), fo(col, seed + 4), lo(seed + 5));
  part(C, tube(P([[-50, -112], [-78, -88], [-84, -62]]), 22 * s), fo(col, seed + 6), lo(seed + 7));
  part(C, tube(P([[50, -112], [78, -88], [84, -62]]), 22 * s), fo(col, seed + 8), lo(seed + 9));
  part(C, P(ellipse(0, -180, 60, 54, 40)), fo(col, seed + 10), lo(seed + 11));
  // face: dot eyes, pink cheeks, small mouth
  dab(TX, x - 22 * s, y - 186 * s, 6 * s, { col: INK });
  dab(TX, x + 22 * s, y - 186 * s, 6 * s, { col: INK });
  dab(TX, x - 38 * s, y - 160 * s, 11 * s, { col: PINK });
  dab(TX, x + 38 * s, y - 160 * s, 11 * s, { col: PINK });
  line(TX, P([[-12, -158], [0, -150], [12, -158]]), { w: 5 * s, col: INK, p: 0.9, seed: seed + 20 });
  // belly patch (only in the coloured stage)
  if (col) part(C, P(ellipse(0, -88, 30, 36, 30)), fo(YELLOW, seed + 30), lo(seed + 31), { occ: false, kn: false });
  // hands: mitten circles
  if (col) {
    fill(C.f, handCircle(x - 84 * s, y - 58 * s, 14 * s, seed + 40), fo(col, seed + 41));
    fill(C.f, handCircle(x + 84 * s, y - 58 * s, 14 * s, seed + 42), fo(col, seed + 43));
  }
}

function tikoSide(x, y, s, col, seed) {
  const P = pts => pts.map(([px, py]) => [x + px * s, y + py * s]);
  // tail: curved tube behind the body
  part(C, tube(P(curve([[-40, -70], [-100, -62], [-132, -40]], 6)), 26 * s), fo(col, seed), lo(seed + 1));
  part(C, tube(P([[-8, -34], [-12, -8]]), 30 * s), fo(col, seed + 2), lo(seed + 3));
  part(C, tube(P([[18, -34], [22, -8]]), 30 * s), fo(col, seed + 4), lo(seed + 5));
  part(C, P(ellipse(0, -92, 74, 50, 40)), fo(col, seed + 6), lo(seed + 7));
  // back bumps: small pointed triangles along the top of the body
  for (let i = 0; i < 4; i++) {
    const bx = -50 + i * 28;
    part(C, P([[bx - 10, -134], [bx, -158], [bx + 10, -134]]), fo(col, seed + 10 + i), lo(seed + 20 + i));
  }
  part(C, tube(P([[10, -110], [34, -84], [40, -60]]), 22 * s), fo(col, seed + 30), lo(seed + 31));
  part(C, P(ellipse(52, -176, 58, 52, 40)), fo(col, seed + 32), lo(seed + 33));
  // face on the right side: one eye, cheek, mouth
  dab(TX, x + 70 * s, y - 186 * s, 6 * s, { col: INK });
  dab(TX, x + 60 * s, y - 158 * s, 11 * s, { col: PINK });
  line(TX, P([[70, -150], [84, -146]]), { w: 5 * s, col: INK, p: 0.9, seed: seed + 50 });
}

function label(s, x, y, size = 30, o = {}) { text(TX, s, x, y, { size, col: INK, p: 0.9, ...o }); }
function rule(x0, y0, x1, y1, seed) { line(BG, [[x0, y0], [x1, y1]], { w: 3, col: PAL.crayon.sky, p: 0.55, seed, wob: 1.5 }); }

export function sheet(comp, t, Q) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  label('TIKO  —  model sheet v1', 40, 58, 48, { align: 'left', font: 'Gaegu', weight: 700 });
  label('a small dinosaur from a colouring book · about 2.5 heads tall · outline first, colour when the crayon arrives', 40, 100, 26, { align: 'left', p: 0.6 });
  // turnaround, coloured
  tikoFront(260, 470, 1.0, GREEN, 100); label('FRONT', 260, 520, 28);
  tikoSide(640, 470, 1.0, GREEN, 200); label('SIDE', 640, 520, 28);
  rule(40, 560, 1000, 560, 3); rule(1010, 90, 1010, 1060, 4);
  // stage 1: outline only, colourless
  tikoFront(1120, 470, 1.0, null, 300); label('start: outline only', 1120, 520, 28);
  tikoSide(1500, 470, 1.0, null, 400); label('no grey shading', 1500, 520, 28);
  rule(40, 600, 1000, 600, 5);
  // palette box
  const cols = ['green', 'yellow', 'red', 'pink', 'sky', 'brown', 'orange', 'ink'];
  cols.forEach((k, i) => {
    const c = PAL.crayon[k]; const x = 60 + i * 110, y = 680;
    fill(BG, [[x, y], [x + 90, y], [x + 90, y + 90], [x, y + 90]], { col: c, p: 0.8, seed: 500 + i, gap: 9, w: 11 });
    label(k, x + 45, y + 130, 22);
  });
  label('the box: 8 crayons for Tiko · outlines always indigo', 60, 900, 24, { align: 'left', p: 0.7 });
  // scale check: a child's hand-height reference (rough)
  label('2.5 heads tall: head radius ≈ 56 units, body ≈ 2 heads', 60, 960, 22, { align: 'left', p: 0.6 });
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.18 });
}

// Square channel avatar: one front bust of Tiko, a yellow sun behind, cropped to 1080×1080 by the render step
export function avatar(comp, t) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  fill(BG, handCircle(1290, 330, 120, 61), { col: YELLOW, p: 0.8, seed: 62, cross: true });
  line(BG, handCircle(1290, 330, 120, 63), { w: 7, col: INK, seed: 64 });
  tikoFront(960, 900, 2.8, GREEN, 700);
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.12 });
}

// Channel banner: the title written on the page, Tiko in colour, and a colouring page with outlines still waiting
export function banner(comp, t) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  // a colouring-book page on the right: outlines only, a sun and a tree still empty
  line(BG, handCircle(1420, 380, 110, 81), { w: 7, col: INK, seed: 82 });
  line(BG, [[1300, 620], [1300, 470], [1330, 430], [1360, 470], [1360, 620]], { w: 7, col: INK, seed: 83 });
  line(BG, [[1540, 620], [1540, 500], [1600, 460], [1660, 500], [1660, 620]], { w: 7, col: INK, seed: 84 });
  // Tiko in colour on the left
  tikoFront(520, 800, 2.4, GREEN, 900);
  // title and tagline
  text(TX, "Tiko's Colouring Book", 960, 180, { size: 110, col: INK, p: 0.9, font: 'Gaegu', weight: 700 });
  text(TX, 'short colour stories for little ones', 960, 260, { size: 44, col: INK, p: 0.7 });
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.14 });
}

// Banner v2: everything the viewer must read sits in the YouTube safe area (centre 1546×423 of 2560×1440 ≈ 1160×317 here);
// the colouring-page scene around it is decoration that can be cropped on phones
export function banner2(comp, t) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  // decoration left and right, outside the safe area: an empty page, one tree already coloured
  line(BG, handCircle(180, 240, 130, 91), { w: 7, col: INK, seed: 92 });
  fill(BG, handCircle(1790, 300, 150, 93), { col: YELLOW, p: 0.8, seed: 94, cross: true });
  line(BG, handCircle(1790, 300, 150, 95), { w: 7, col: INK, seed: 96 });
  line(BG, [[1600, 1000], [1600, 820], [1640, 770], [1680, 820], [1680, 1000]], { w: 7, col: INK, seed: 97 });
  fill(BG, [[1600, 1000], [1600, 820], [1640, 770], [1680, 820], [1680, 1000]], { col: GREEN, p: 0.7, seed: 98, gap: 8, w: 10, over: 1 });
  line(BG, [[160, 1000], [160, 820], [200, 770], [240, 820], [240, 1000]], { w: 7, col: INK, seed: 99 });
  // Tiko in colour, left of the title
  tikoFront(560, 700, 1.3, GREEN, 900);
  // title and tagline, centred in the safe area on the right of Tiko
  text(TX, "Tiko's Colouring Book", 1130, 470, { size: 96, col: INK, p: 0.9, font: 'Gaegu', weight: 700, align: 'center' });
  text(TX, 'short colour stories for little ones', 1130, 560, { size: 42, col: INK, p: 0.7, align: 'center' });
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.14 });
}

// Banner v3: the phone shows only the middle band of the banner (about x 20–80 %, y 36–63 %), so the title and Tiko sit inside it
export function banner3(comp, t) {
  clearGroup(C); [BG, TX].forEach(clear);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  // decoration outside the phone band
  line(BG, handCircle(180, 240, 130, 91), { w: 7, col: INK, seed: 92 });
  fill(BG, handCircle(1790, 300, 150, 93), { col: YELLOW, p: 0.8, seed: 94, cross: true });
  line(BG, handCircle(1790, 300, 150, 95), { w: 7, col: INK, seed: 96 });
  line(BG, [[1600, 1000], [1600, 820], [1640, 770], [1680, 820], [1680, 1000]], { w: 7, col: INK, seed: 97 });
  fill(BG, [[1600, 1000], [1600, 820], [1640, 770], [1680, 820], [1680, 1000]], { col: GREEN, p: 0.7, seed: 98, gap: 8, w: 10, over: 1 });
  line(BG, [[160, 1000], [160, 820], [200, 770], [240, 820], [240, 1000]], { w: 7, col: INK, seed: 99 });
  // Tiko and the title inside x 384–1536, y 400–660
  tikoFront(560, 668, 1.0, GREEN, 900);
  text(TX, "Tiko's Colouring Book", 1090, 470, { size: 92, col: INK, p: 0.9, font: 'Gaegu', weight: 700, align: 'center' });
  text(TX, 'short colour stories for little ones', 1090, 545, { size: 40, col: INK, p: 0.7, align: 'center' });
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(BG.c);
  comp.group(C);
  comp.crayon(TX.c);
  comp.finish({ vig: 0.14 });
}
