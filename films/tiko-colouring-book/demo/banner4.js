// Channel banner v4 (1920×1080, exported at 2560×1440): a full crayon landscape, with Tiko and the title large inside the
// phone band (x 384–1536, y 385–685). The desktop shows the full width of that band; TV shows everything.
import { layer, clear, line, fill, dab, text, ellipse, handCircle, CAM } from './crayon.js';
import { group, clearGroup, erase, knock, tube } from './rig.js';
import { PAL } from './pal.js';
const SKY = layer(), BG = layer(), TX = layer(), C = group();
const K = PAL.crayon, INK = K.ink;
const wave = (x0, x1, f, step = 40) => { const p = []; for (let x = x0; x <= x1; x += step) p.push([x, f(x)]); return p; };

function tiko(x, y, s) {
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const fo = seed => ({ col: K.green, p: 0.75, gap: 7, w: 9, seed, ang: 0.3 });
  const part = (poly, seed) => { erase(C.l, poly); erase(C.f, poly); knock(C, poly); fill(C.f, poly, fo(seed)); line(C.l, [...poly, poly[0]], { w: 7, col: INK, p: 0.95, seed: seed + 1 }); };
  part(tube(P([[-26, -34], [-30, -8]]), 30 * s), 10);
  part(tube(P([[26, -34], [30, -8]]), 30 * s), 12);
  part(P(ellipse(0, -92, 56, 58, 40)), 14);
  part(tube(P([[-50, -112], [-80, -128], [-96, -158]]), 22 * s), 16);   // left arm up: waving
  part(tube(P([[50, -112], [78, -88], [84, -62]]), 22 * s), 18);
  part(P(ellipse(0, -180, 60, 54, 40)), 20);
  fill(C.f, P(ellipse(0, -88, 30, 36, 30)), { col: K.yellow, p: 0.8, gap: 6, w: 9, seed: 22, ang: 0.3 });
  line(C.l, P([...ellipse(0, -88, 30, 36, 30)]), { w: 5, col: INK, p: 0.8, seed: 23 });
  // back bumps peeking over the head
  for (let i = -1; i <= 1; i++) { const b = P([[i * 22 - 10, -230], [i * 22, -252], [i * 22 + 10, -230]]); fill(C.f, b, fo(30 + i)); line(C.l, b, { w: 6, col: INK, seed: 34 + i }); }
  dab(TX, x - 22 * s, y - 188 * s, 7 * s, { col: INK }); dab(TX, x + 22 * s, y - 188 * s, 7 * s, { col: INK });
  dab(TX, x - 18 * s, y - 192 * s, 2.2 * s, { col: K.white }); dab(TX, x + 26 * s, y - 192 * s, 2.2 * s, { col: K.white });
  dab(TX, x - 40 * s, y - 160 * s, 12 * s, { col: K.pink }); dab(TX, x + 40 * s, y - 160 * s, 12 * s, { col: K.pink });
  line(TX, P([[-16, -162], [0, -148], [16, -162]]), { w: 6 * s, col: INK, p: 0.95, seed: 40 });
}

function tree(x, yBase, r, seed) {
  const cy = yBase - 110 - r * 0.8, crown = handCircle(x, cy, r, seed, 0.05), trunk = [[x - 14, cy + r * 0.7], [x + 14, cy + r * 0.7], [x + 16, yBase], [x - 16, yBase]];
  erase(SKY, crown); erase(SKY, trunk);
  fill(BG, trunk, { col: K.brown, p: 0.8, seed: seed + 1, gap: 6, w: 8 }); line(BG, [...trunk, trunk[0]], { w: 6, col: INK, seed: seed + 2 });
  erase(BG, crown);
  fill(BG, crown, { col: K.green, p: 0.8, seed: seed + 3, gap: 8, w: 10, ang: 0.5 }); line(BG, crown, { w: 7, col: INK, seed: seed + 4 });
  for (let i = 0; i < 4; i++) dab(BG, x - r * 0.5 + i * r * 0.33, cy + ((i * 37) % 50) - 20, 9, { col: K.red });   // apples
}

function cloud(cx, cy, w, seed) {
  // the outer edge of a row of round bumps (their union), with a flat bottom
  const r = w * 0.2, bumps = [[cx - w * 0.3, cy, r * 0.85], [cx - w * 0.1, cy - r * 0.45, r * 1.1], [cx + w * 0.12, cy - r * 0.3, r], [cx + w * 0.32, cy, r * 0.8]];
  const top = [];
  for (let x = cx - w / 2; x <= cx + w / 2; x += 6) {
    let y = cy + r * 0.5;
    for (const [bx, by, br] of bumps) if (Math.abs(x - bx) < br) y = Math.min(y, by - Math.sqrt(br * br - (x - bx) ** 2));
    top.push([x, y]);
  }
  const poly = [...top, [cx + w / 2, cy + r * 0.5], [cx - w / 2, cy + r * 0.5]];
  erase(SKY, poly); line(BG, [...poly, poly[0]], { w: 6, col: INK, p: 0.8, seed });
}

function flower(x, y, col, seed) {
  line(BG, [[x, y], [x + 3, y - 40]], { w: 5, col: K.green, seed });
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; dab(BG, x + 3 + Math.cos(a) * 11, y - 44 + Math.sin(a) * 11, 9, { col }); }
  dab(BG, x + 3, y - 44, 6, { col: K.yellow });
}

export function banner4(comp) {
  [SKY, BG, TX].forEach(clear); clearGroup(C);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  // sky: light cross-hatch so the paper shows through
  fill(SKY, [[0, 0], [1920, 0], [1920, 900], [0, 900]], { col: K.sky, p: 0.38, gap: 12, w: 12, seed: 1, ang: 0.5, cross: true });
  // sun with rays (top right)
  const sun = handCircle(1790, 160, 115, 5);
  erase(SKY, sun); fill(BG, sun, { col: K.yellow, p: 0.9, seed: 6, cross: true }); line(BG, sun, { w: 7, col: INK, seed: 7 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; line(BG, [[1790 + Math.cos(a) * 140, 160 + Math.sin(a) * 140], [1790 + Math.cos(a) * 185, 160 + Math.sin(a) * 185]], { w: 8, col: K.orange, seed: 8 + i }); }
  // rainbow (top left)
  [K.red, K.orange, K.yellow, K.green, K.sky, K.violet].forEach((c, i) => line(BG, ellipse(300, 470, 330 - i * 24, 300 - i * 24, 40, Math.PI * 1.02, Math.PI * 1.98), { w: 24, col: c, p: 0.85, seed: 20 + i }));
  // clouds
  cloud(760, 150, 300, 30); cloud(1250, 260, 230, 31); cloud(140, 170, 220, 32);
  // birds
  [[1030, 120], [1090, 160], [1450, 110]].forEach(([x, y], i) => line(BG, [[x - 22, y - 8], [x, y + 6], [x + 22, y - 8]], { w: 5, col: INK, seed: 40 + i }));
  // hills: a back hill that Tiko stands on, a front hill full of flowers
  const back = [...wave(-40, 1960, x => 690 + 32 * Math.sin((x - 560) / 300 + Math.PI / 2) - 32), [1960, 1100], [-40, 1100]];
  erase(SKY, back); fill(BG, back, { col: '#8cc56a', p: 0.65, seed: 50, gap: 10, w: 11, ang: -0.2 }); line(BG, wave(-40, 1960, x => 690 + 32 * Math.sin((x - 560) / 300 + Math.PI / 2) - 32), { w: 7, col: INK, seed: 51 });
  const front = [...wave(-40, 1960, x => 860 + 28 * Math.sin(x / 210 + 1)), [1960, 1100], [-40, 1100]];
  fill(BG, front, { col: K.green, p: 0.75, seed: 52, gap: 9, w: 10, ang: 0.3 }); line(BG, wave(-40, 1960, x => 860 + 28 * Math.sin(x / 210 + 1)), { w: 7, col: INK, seed: 53 });
  const fc = [K.red, K.pink, K.yellow, K.orange, K.violet];
  for (let i = 0; i < 38; i++) { const x = 30 + i * 50 + ((i * 29) % 23), y = 940 + ((i * 53) % 110); flower(x, y, fc[i % fc.length], 60 + i); }
  // trees at the sides, inside the band height so the desktop sees them
  tree(190, 712, 105, 100); tree(1830, 700, 95, 110);
  // a big crayon lying in the grass (right) next to one flower that is still only an outline
  const cr = [[1560, 680], [1700, 650], [1708, 672], [1568, 702]];
  fill(BG, cr, { col: K.red, p: 0.95, seed: 120, gap: 5, w: 8 }); line(BG, [...cr, cr[0]], { w: 6, col: INK, seed: 121 });
  const tip = [[1700, 650], [1740, 657], [1708, 672]]; fill(BG, tip, { col: K.red, p: 0.95, seed: 122, gap: 4, w: 6 }); line(BG, [...tip, tip[0]], { w: 5, col: INK, seed: 123 });
  line(BG, [[1600, 672], [1606, 694]], { w: 5, col: K.yellow, seed: 124 }); line(BG, [[1650, 661], [1656, 683]], { w: 5, col: K.yellow, seed: 125 });
  line(BG, [[1500, 690], [1503, 650]], { w: 5, col: INK, seed: 126 });
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; line(BG, handCircle(1503 + Math.cos(a) * 13, 640 + Math.sin(a) * 13, 10, 130 + k), { w: 4, col: INK, seed: 135 + k }); }
  // the title on a ragged patch of blank paper, and Tiko waving, both inside the phone band
  const patch = [[700, 405], [1000, 395], [1300, 402], [1500, 410], [1508, 560], [1500, 676], [1200, 684], [900, 678], [706, 672], [698, 540]];
  erase(SKY, patch); erase(BG, patch);
  text(TX, "Tiko's", 1100, 520, { size: 128, col: INK, p: 0.95, font: 'Gaegu', weight: 700, align: 'center' });
  text(TX, 'Colouring Book', 1100, 640, { size: 108, col: K.red, p: 0.95, font: 'Gaegu', weight: 700, align: 'center' });
  tiko(530, 688, 1.18);
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(SKY.c); comp.crayon(BG.c); comp.group(C); comp.crayon(TX.c);
  comp.finish({ vig: 0.12 });
}

// Channel avatar v2 (1080×1080, shown as a circle): Tiko big in the middle, waving, holding a crayon, in front of a rainbow
export function avatar2(comp) {
  [SKY, BG, TX].forEach(clear); clearGroup(C);
  CAM.x = 540; CAM.y = 540; CAM.s = 1;
  fill(SKY, [[0, 0], [1080, 0], [1080, 1080], [0, 1080]], { col: K.sky, p: 0.42, gap: 12, w: 12, seed: 201, ang: 0.5, cross: true });
  [K.red, K.orange, K.yellow, K.green, K.sky, K.violet].forEach((c, i) => line(BG, ellipse(540, 700, 440 - i * 30, 420 - i * 30, 48, Math.PI * 1.03, Math.PI * 1.97), { w: 30, col: c, p: 0.9, seed: 210 + i }));
  const sun = handCircle(850, 200, 80, 220); erase(SKY, sun);
  fill(BG, sun, { col: K.yellow, p: 0.9, seed: 221, cross: true }); line(BG, sun, { w: 7, col: INK, seed: 222 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; line(BG, [[850 + Math.cos(a) * 100, 200 + Math.sin(a) * 100], [850 + Math.cos(a) * 132, 200 + Math.sin(a) * 132], ], { w: 8, col: K.orange, seed: 223 + i }); }
  cloud(240, 250, 230, 230);
  const hill = [...wave(-40, 1120, x => 880 + 26 * Math.sin(x / 170)), [1120, 1120], [-40, 1120]];
  erase(SKY, hill); fill(BG, hill, { col: K.green, p: 0.75, seed: 240, gap: 9, w: 10, ang: 0.3 }); line(BG, wave(-40, 1120, x => 880 + 26 * Math.sin(x / 170)), { w: 7, col: INK, seed: 241 });
  const fc = [K.red, K.pink, K.yellow, K.violet, K.orange];
  for (let i = 0; i < 12; i++) flower(60 + i * 88 + ((i * 31) % 20), 990 + ((i * 47) % 50), fc[i % 5], 250 + i);
  tiko(540, 935, 2.05);
  // a red crayon in Tiko's right hand
  const hx = 540 + 84 * 2.05, hy = 935 - 62 * 2.05;
  const cr = [[hx - 14, hy + 30], [hx + 14, hy + 30], [hx + 14, hy - 90], [hx - 14, hy - 90]], tip = [[hx - 14, hy - 90], [hx, hy - 125], [hx + 14, hy - 90]];
  fill(TX, cr, { col: K.red, p: 0.95, seed: 260, gap: 5, w: 8 }); line(TX, [...cr, cr[0]], { w: 6, col: INK, seed: 261 });
  fill(TX, tip, { col: K.red, p: 0.95, seed: 262, gap: 4, w: 6 }); line(TX, [...tip, tip[0]], { w: 5, col: INK, seed: 263 });
  line(TX, [[hx - 14, hy - 40], [hx + 14, hy - 40]], { w: 5, col: K.yellow, seed: 264 }); line(TX, [[hx - 14, hy - 10], [hx + 14, hy - 10]], { w: 5, col: K.yellow, seed: 265 });
  // sparkles around the crayon tip
  [[hx + 40, hy - 150], [hx - 30, hy - 165], [hx + 70, hy - 100]].forEach(([x, y], i) => { line(TX, [[x - 14, y], [x + 14, y]], { w: 5, col: K.yellow, seed: 270 + i }); line(TX, [[x, y - 14], [x, y + 14]], { w: 5, col: K.yellow, seed: 275 + i }); });
  comp.paperCam(0, 0, 1);
  comp.begin();
  comp.crayon(SKY.c); comp.crayon(BG.c); comp.group(C); comp.crayon(TX.c);
  comp.finish({ vig: 0.1 });
}
