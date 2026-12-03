// Pixel characters for Der Leuchtturm: "Du" (red oilskin bib overalls, grey knit sweater, navy beanie, black boots)
// and Käpt'n the herring gull. Drawn pixel by pixel, 3/4 view facing right, one frame per pose, packed into an atlas.
import * as THREE from 'three';
import { PX, ramp, hex, h2, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;
const FW = 34, FH = 50;
const C = {
  oil: ramp(['#3a0c0c', '#6a1414', '#9c2018', '#c8321e', '#e8553a'], .22),
  knit: ramp(['#2a2a30', '#45464e', '#62646c', '#82848c', '#a4a6ac'], .22),
  skin: ramp(['#a86a52', '#d4977a', '#efbf9e', '#fcdcc2'], .22),
  hair: ramp(['#24140e', '#3e2418', '#5c3824'], .22),
  hat: ramp(['#0c1222', '#17223c', '#24345a', '#344a78'], .22),
  boot: ramp(['#0a0a0e', '#18181e', '#2a2a32', '#3e3e48'], .22),
  wood: ramp(['#3a2210', '#6a4220', '#a06a34'], .22),
  flame: ramp(['#ff6a1a', '#ffa83a', '#ffe08a', '#fffbe6'], .22),
  paper: ramp(['#8a7a5a', '#c8b88e', '#ece0bc'], .22),
};
const INK = hex('#160e12');

// p: { step: 0..3 | -1, bob, arm: 'low'|'match'|'hold'|'up'|'pocket', head: 0|1 (down)|-1 (up), blink, flame: 0..1, scarfless }
function drawHero(P, E, p) {
  if (p.sit) return drawSit(P, E, p);
  const by = (p.bob || 0) + (p.crouch ? 3 : 0), top = 18 + by, bot = 40;
  const st = p.step ?? -1;
  // legs: oilskin trousers + rubber boots
  const legs = st < 0 ? [[12, 0], [18, 0]] : [[[10, 0], [20, -1]], [[13, -1], [17, 0]], [[20, -1], [10, 0]], [[17, 0], [13, -1]]][st];
  legs.forEach(([lx, ly], i) => {
    for (let y = bot - 2; y < 44 + ly; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, C.oil((i ? .55 : .8) - (x === lx ? .25 : 0) + (x === lx + 4 ? -.15 : 0), x, y));
    for (let y = 44 + ly; y < 48 + ly; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, C.boot((y === 44 + ly ? .85 : .45) - (x === lx ? .2 : 0), x, y));
    P.rect(lx, 48 + ly, 6, 1, C.boot(.15, 0, 0));
  });
  // sweater torso
  P.poly([[10, top], [22, top], [23, bot - 6], [9, bot - 6]], (x, y) => { const s = (x - 9) / 14; let v = .7 - s * .45 + ((x + y) % 3 === 0 ? -.08 : 0); return C.knit(v, x, y); });
  // ribbed collar
  P.rect(12, top - 1, 9, 2, C.knit(.85, 0, 0)); for (let x = 12; x < 21; x += 2) P.set(x, top, C.knit(.55, 0, 0));
  // bib overalls: hip part + bib + straps
  P.poly([[9, bot - 9], [23, bot - 9], [24, bot - 1], [8, bot - 1]], (x, y) => { const s = (x - 8) / 16; return C.oil(.82 - s * .5 + (y === bot - 9 ? .1 : 0), x, y); });
  P.poly([[13, top + 5], [21, top + 5], [21, bot - 9], [13, bot - 9]], (x, y) => C.oil(.78 - (x - 13) * .05 + (y === top + 5 ? .12 : 0), x, y));
  for (let y = top; y < top + 6; y++) { P.set(14, y, C.oil(.7, 0, y)); P.set(20, y, C.oil(.45, 0, y)); }
  P.set(14, top + 5, C.knit(.95, 0, 0)); P.set(20, top + 5, C.knit(.95, 0, 0));   // buckles
  P.rect(15, top + 8, 4, 3, C.oil(.55, 0, 0)); P.rect(15, top + 8, 4, 1, C.oil(.35, 0, 0));   // bib pocket
  // head
  const head = p.head || 0, hx = 17, hy = 11 + by + (head > 0 ? 1 : 0);
  P.ellipse(hx + 1, hy + 1, 5, 5.2, (x, y, dx, dy) => C.skin(.62 - dx * .12 - dy * .25 + (dx > .6 ? -.2 : 0), x, y));
  // hair at the back + ear
  for (let y = hy - 1; y < hy + 4; y++) { P.set(hx - 4, y, C.hair(.4, 0, y)); P.set(hx - 3, y, C.hair(.6, 0, y)); }
  P.set(hx - 1, hy + 1, C.skin(.3, 0, 0)); P.set(hx - 1, hy + 2, C.skin(.35, 0, 0));
  // beanie (navy, folded brim)
  P.ellipse(hx + .5, hy - 3.2, 6, 3.6, (x, y, dx, dy) => C.hat(.62 - dy * .3 - dx * .15 + ((x % 2) ? -.07 : 0), x, y));
  P.rect(hx - 5, hy - 1, 12, 2, C.hat(.85, 0, 0)); for (let x = hx - 5; x < hx + 7; x += 2) P.set(x, hy, C.hat(.5, 0, 0));
  // face
  const ey = hy + 2 - (head < 0 ? 1 : 0) + (head > 0 ? 1 : 0), ex = hx + 3;
  if (p.blink || head > 0) { P.set(ex, ey, C.skin(.2, 0, 0)); P.set(ex - 3, ey, C.skin(.2, 0, 0)); P.set(ex + 1, ey, C.skin(.25, 0, 0)); }
  else { P.set(ex, ey, INK); P.set(ex, ey - 1, INK); P.set(ex - 3, ey, INK); P.set(ex - 3, ey - 1, INK); }
  P.set(hx + 6, ey + 1, C.skin(.45, 0, 0));                    // nose
  P.set(ex + 1, ey + 2, hex('#e0887a')); P.set(ex - 4, ey + 2, hex('#e0887a'));   // cheeks (cold)
  if (p.smile) { P.set(ex - 1, ey + 3, INK); P.set(ex, ey + 3, INK); P.set(ex + 1, ey + 2, INK); }
  else P.rect(ex - 1, ey + 3, 2, 1, C.skin(.25, 0, 0));
  // arms (sweater sleeves) + hands
  const arm = p.arm || 'low';
  const sl = pts => pts.forEach(([x, y]) => { P.set(x, y, C.knit(.62, x, y)); P.set(x, y + 1, C.knit(.4, x, y)); P.set(x - 1, y + 1, C.knit(.3, x, y)); });
  if (arm === 'low') { sl([[22, top + 2], [23, top + 4], [23, top + 6], [23, top + 8], [23, top + 10]]); P.rect(22, top + 12, 3, 2, C.skin(.55, 0, 0)); P.set(9, top + 10, C.skin(.35, 0, 0)); }
  if (arm === 'pocket') { sl([[22, top + 2], [23, top + 4], [22, top + 6], [21, top + 8]]); P.set(9, top + 10, C.skin(.35, 0, 0)); }
  if (arm === 'hold') {   // holding the notebook in front, looking down at it
    sl([[22, top + 2], [23, top + 4], [24, top + 6], [25, top + 7]]);
    P.rect(24, top + 6, 6, 4, C.paper(.8, 0, 0)); P.rect(24, top + 6, 6, 1, C.paper(.95, 0, 0)); P.set(27, top + 6, C.paper(.3, 0, 0)); P.rect(24, top + 10, 6, 1, C.wood(.3, 0, 0));
    P.rect(26, top + 9, 2, 2, C.skin(.6, 0, 0));
  }
  if (arm === 'match') {  // arm forward and up, a match between finger and thumb
    sl([[22, top + 2], [23, top + 2], [24, top + 1], [25, top], [26, top - 1]]);
    P.rect(27, top - 2, 2, 2, C.skin(.6, 0, 0));
    P.set(29, top - 3, C.wood(.8, 0, 0)); P.set(30, top - 4, C.wood(.6, 0, 0));
    const f = p.flame ?? 0;
    if (f > 0) {
      const pts = f > .7 ? [[31, -5, .99], [31, -6, .9], [30, -6, .7], [32, -6, .7], [31, -7, .75], [31, -8, .5], [32, -5, .6], [30, -5, .65]] : [[31, -5, .95], [31, -6, .7], [30, -5, .5]];
      pts.forEach(([x, dy, v]) => { const c = C.flame(v, x, dy); P.set(x, top + dy, c); E.set(x, top + dy, c); });
    }
  }
  if (arm === 'phone') {  // phone held up in front of the face, screen glowing
    sl([[22, top + 2], [23, top + 3], [24, top + 2], [25, top + 1]]);
    P.rect(25, top - 4, 3, 5, hex('#141820')); P.rect(26, top - 3, 1, 3, hex('#9ad0ff')); E.rect(26, top - 3, 1, 3, hex('#9ad0ff'));
    P.rect(25, top + 1, 2, 2, C.skin(.6, 0, 0));
  }
  if (arm === 'mic') {    // the radio handset held to the mouth, its coiled cord hanging down
    sl([[22, top + 2], [23, top + 3], [24, top + 2], [25, top + 1]]);
    P.rect(24, top - 3, 3, 5, hex('#1c1e1a')); P.set(25, top - 3, hex('#3a3e36'));
    for (let y = top + 2; y < top + 14; y++) P.set(26 + (y % 2), y, hex('#121410'));
    P.rect(24, top + 1, 2, 2, C.skin(.6, 0, 0));
  }
  if (arm === 'both') {   // both arms up (jump / grab)
    sl([[22, top + 1], [23, top - 1], [24, top - 3], [25, top - 5]]); P.rect(25, top - 7, 3, 2, C.skin(.6, 0, 0));
    sl([[10, top + 1], [9, top - 1], [9, top - 3], [10, top - 5]]); P.rect(9, top - 7, 3, 2, C.skin(.5, 0, 0));
    if (p.box) { P.rect(23, top - 10, 6, 3, hex('#c0301e')); P.rect(23, top - 10, 6, 1, hex('#e8d8a0')); }
  }
  if (arm === 'up') {     // reaching up to the lamp
    sl([[22, top + 1], [23, top - 1], [24, top - 3], [24, top - 5], [25, top - 7]]); P.rect(24, top - 9, 3, 2, C.skin(.6, 0, 0));
  }
}

function drawSit(P, E, p) {
  const top = 26 + (p.bob || 0);
  // thighs forward, shins hanging down over the edge, boots
  P.rect(10, 38, 15, 5, C.oil(.7, 0, 0)); for (let x = 10; x < 25; x++) P.set(x, 38, C.oil(.9, x, 38)); P.rect(10, 42, 15, 1, C.oil(.35, 0, 0));
  const sw = p.swing ? 1 : 0;
  for (const [lx, k] of [[20 + sw, .75], [22 - sw, .5]]) { for (let y = 43; y < 46; y++) for (let x = lx; x < lx + 4; x++) P.set(x, y, C.oil(k - (x === lx ? .2 : 0), x, y)); for (let y = 46; y < 49; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, C.boot(y === 46 ? .8 : .4, x, y)); }
  // torso (sweater + bib), slightly hunched
  P.poly([[10, top], [21, top], [22, 38], [9, 38]], (x, y) => C.knit(.7 - (x - 9) / 13 * .45 + ((x + y) % 3 === 0 ? -.08 : 0), x, y));
  P.rect(12, top - 1, 9, 2, C.knit(.85, 0, 0));
  P.poly([[13, top + 5], [20, top + 5], [21, 39], [12, 39]], (x, y) => C.oil(.78 - (x - 12) * .05, x, y));
  for (let y = top; y < top + 6; y++) { P.set(14, y, C.oil(.7, 0, y)); P.set(19, y, C.oil(.45, 0, y)); }
  // head, looking down at the phone
  const hx = 17, hy = top - 7 + (p.head > 0 ? 1 : 0);
  P.ellipse(hx + 1, hy + 1, 5, 5.2, (x, y, dx, dy) => C.skin(.62 - dx * .12 - dy * .25 + (dx > .6 ? -.2 : 0), x, y));
  for (let y = hy - 1; y < hy + 4; y++) { P.set(hx - 4, y, C.hair(.4, 0, y)); P.set(hx - 3, y, C.hair(.6, 0, y)); }
  P.ellipse(hx + .5, hy - 3.2, 6, 3.6, (x, y, dx, dy) => C.hat(.62 - dy * .3 - dx * .15 + ((x % 2) ? -.07 : 0), x, y));
  P.rect(hx - 5, hy - 1, 12, 2, C.hat(.85, 0, 0)); for (let x = hx - 5; x < hx + 7; x += 2) P.set(x, hy, C.hat(.5, 0, 0));
  const ey = hy + 3, ex = hx + 3;
  if (p.blink || p.head > 0) { P.set(ex, ey, C.skin(.2, 0, 0)); P.set(ex - 3, ey, C.skin(.2, 0, 0)); } else { P.set(ex, ey, INK); P.set(ex - 3, ey, INK); }
  P.set(hx + 6, ey, C.skin(.45, 0, 0)); P.set(ex + 1, ey + 2, hex('#e0887a'));
  P.rect(ex - 1, ey + 3, 2, 1, C.skin(.25, 0, 0));
  // arms: elbows on knees, phone in both hands
  const sl = pts => pts.forEach(([x, y]) => { P.set(x, y, C.knit(.62, x, y)); P.set(x, y + 1, C.knit(.4, x, y)); });
  sl([[21, top + 2], [22, top + 5], [23, top + 8], [24, top + 9]]);
  if (p.arm === 'phone') { P.rect(24, top + 5, 3, 5, hex('#141820')); P.rect(25, top + 6, 1, 3, hex('#9ad0ff')); E.rect(25, top + 6, 1, 3, hex('#9ad0ff')); P.rect(24, top + 9, 3, 2, C.skin(.6, 0, 0)); }
  else P.rect(24, top + 10, 3, 2, C.skin(.6, 0, 0));
}

// —— Jens, the boatman: black Elbsegler cap, yellow oilskin jacket, grey stubble, red nose, dark trousers ——
const CJ = {
  oil: ramp(['#5a4a0c', '#9a7c14', '#d0a61e', '#ecc83a', '#fae078'], .22),
  cap: ramp(['#08080c', '#14141c', '#262632'], .22),
  beard: ramp(['#5a5a5e', '#8a8a8e', '#b4b4b6', '#d6d6d8'], .22),
  trou: ramp(['#10141c', '#1c2230', '#2a3244'], .22),
};
function drawJens(P, E, p) {
  const by = p.bob || 0, top = 17 + by, bot = 40;
  for (const [lx, k] of [[11, .8], [18, .55]]) { for (let y = bot - 3; y < 45; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, CJ.trou(k - (x === lx ? .25 : 0), x, y)); for (let y = 45; y < 49; y++) for (let x = lx; x < lx + 5; x++) P.set(x, y, C.boot(y === 45 ? .8 : .4, x, y)); }
  // broad oilskin jacket (wider than the hero: he is a big man)
  P.poly([[8, top + 1], [24, top + 1], [25, bot], [7, bot]], (x, y) => CJ.oil(.82 - (x - 7) / 18 * .5 + (y % 6 === 0 ? -.1 : 0), x, y));
  for (let y = top + 3; y < bot; y += 4) P.set(17, y, CJ.oil(.15, 0, y));   // buttons
  P.rect(8, top, 16, 2, CJ.oil(.95, 0, 0));                                     // collar
  const hx = 17, hy = 10 + by;
  P.ellipse(hx + 1, hy + 1, 5.5, 5.5, (x, y, dx, dy) => C.skin(.55 - dx * .12 - dy * .2 + (dx > .6 ? -.2 : 0), x, y));
  // stubble beard (lower face)
  P.ellipse(hx + 1.5, hy + 4, 5, 3, (x, y, dx, dy) => CJ.beard(.55 - dx * .2 + ((x + y) % 2 ? .1 : 0), x, y));
  // cap: flat black Elbsegler with a short visor to the right
  P.rect(hx - 5, hy - 5, 12, 3, CJ.cap(.55, 0, 0)); P.rect(hx - 4, hy - 6, 10, 1, CJ.cap(.8, 0, 0)); P.rect(hx + 3, hy - 2, 6, 1, CJ.cap(.2, 0, 0));
  // eyes under bushy brows, red nose
  const ey = hy + 1, ex = hx + 3;
  P.rect(ex - 4, ey - 1, 3, 1, CJ.beard(.7, 0, 0)); P.rect(ex - 1, ey - 1, 3, 1, CJ.beard(.7, 0, 0));
  if (p.blink) { P.set(ex, ey, C.skin(.2, 0, 0)); P.set(ex - 3, ey, C.skin(.2, 0, 0)); } else { P.set(ex, ey, INK); P.set(ex - 3, ey, INK); }
  P.rect(hx + 5, ey + 1, 2, 2, hex('#c8584a'));
  if (p.talk) P.rect(ex - 1, ey + 4, 3, 2, hex('#3a1a1a')); else P.rect(ex - 1, ey + 4, 3, 1, hex('#5a3a30'));
  // arms
  const sl = pts => pts.forEach(([x, y]) => { P.set(x, y, CJ.oil(.65, x, y)); P.set(x, y + 1, CJ.oil(.4, x, y)); P.set(x - 1, y + 1, CJ.oil(.3, x, y)); });
  if (p.point) { sl([[23, top + 3], [25, top + 3], [27, top + 3], [29, top + 2]]); P.rect(30, top + 1, 3, 2, C.skin(.5, 0, 0)); }
  else { sl([[23, top + 3], [24, top + 6], [24, top + 9], [24, top + 12]]); P.rect(23, top + 14, 3, 2, C.skin(.5, 0, 0)); }
  P.set(8, top + 14, C.skin(.35, 0, 0));
}

// —— grey seals, lying on a rock: 30x14 ——
const SW = 30, SH = 14;
const CS = { body: ramp(['#2a2a30', '#45464e', '#62646c', '#80828a', '#9ea0a6'], .22) };
function drawSeal(P, E, p) {
  const hu = p.up ? 3 : 0;
  P.ellipse(13, 10, 11, 3.6, (x, y, dx, dy) => CS.body(.65 - dy * .35 + (h2(x, y, 4) > .8 ? -.15 : 0), x, y));
  P.poly([[1, 9], [4, 8], [4, 12], [0, 12]], (x, y) => CS.body(.4, x, y));                 // tail flippers
  P.ellipse(23, 8 - hu, 4, 3.4, (x, y, dx, dy) => CS.body(.75 - dy * .3, x, y));            // head
  P.set(25, 7 - hu, INK); P.set(27, 8 - hu, hex('#141418')); P.set(26, 9 - hu, CS.body(.3, 0, 0));
  P.rect(15, 12, 3, 2, CS.body(.35, 0, 0));                                                    // fore flipper
}

// —— Käpt'n, the herring gull: 20x16 frames ——
const GW = 20, GH = 16;
const G = {
  white: ramp(['#8a96a6', '#c4ccd6', '#eef2f6', '#ffffff'], .22),
  grey: ramp(['#4a5260', '#6e7888', '#96a0ae', '#b8c0ca'], .22),
  black: ramp(['#0e0e12', '#22222a'], .22),
  beak: ramp(['#b86a10', '#f0b028', '#ffd84a'], .22),
  leg: ramp(['#a05a3a', '#d88a6a'], .22),
};
// p: { flap: 0 (folded) | 1 (up) | 2 (down), open (beak), lean }
function drawGull(P, E, p) {
  const fl = p.flap || 0, ly = fl ? -2 : 0;
  // legs
  if (!fl) { P.rect(8, 13, 1, 3, G.leg(.6, 0, 0)); P.rect(11, 13, 1, 3, G.leg(.4, 0, 0)); P.rect(7, 15, 3, 1, G.leg(.7, 0, 0)); P.rect(10, 15, 3, 1, G.leg(.5, 0, 0)); }
  else { P.set(8, 14 + ly, G.leg(.5, 0, 0)); P.set(10, 14 + ly, G.leg(.5, 0, 0)); }
  // body (plump)
  P.ellipse(9.5, 10 + ly, 6.2, 3.6, (x, y, dx, dy) => G.white(.8 - dy * .35 - (dx < -.5 ? .2 : 0), x, y));
  // tail
  P.poly([[2, 8 + ly], [5, 9 + ly], [5, 12 + ly], [1, 10 + ly]], (x, y) => G.white(.55, x, y)); P.set(1, 9 + ly, G.black(.5, 0, 0));
  // head + neck
  P.ellipse(14.5, 6 + ly, 3.2, 3, (x, y, dx, dy) => G.white(.85 - dy * .3, x, y));
  P.rect(13, 7 + ly, 3, 3, G.white(.75, 0, 0));
  // eye + the dark smudge over it (Käpt'n's mark)
  P.set(15, 5 + ly, G.black(.2, 0, 0)); P.set(15, 4 + ly, G.grey(.2, 0, 0)); P.set(16, 4 + ly, G.grey(.3, 0, 0)); P.set(14, 4 + ly, G.grey(.35, 0, 0));
  // beak (yellow, red dot), open when screeching
  if (p.open) { P.rect(17, 5 + ly, 3, 1, G.beak(.9, 0, 0)); P.rect(17, 7 + ly, 3, 1, G.beak(.6, 0, 0)); P.set(19, 7 + ly, hex('#d83a2a')); P.set(17, 6 + ly, hex('#5a1a18')); }
  else { P.rect(17, 6 + ly, 3, 1, G.beak(.85, 0, 0)); P.rect(17, 7 + ly, 2, 1, G.beak(.5, 0, 0)); P.set(18, 7 + ly, hex('#d83a2a')); }
  if (p.box) { P.rect(17, 7 + ly, 4, 3, hex('#c0301e')); P.rect(17, 7 + ly, 4, 1, hex('#e8d8a0')); P.set(18, 8 + ly, hex('#f0e0a8')); }
  if (p.capBeak) { P.rect(15, 8 + ly, 5, 2, hex('#1a2440')); P.rect(15, 10 + ly, 5, 1, hex('#d8b450')); P.rect(16, 11 + ly, 4, 1, hex('#0c1020')); P.set(17, 8 + ly, hex('#f0d070')); }
  if (p.cap) { const cy = Math.max(0, ly + (p.tilt ? 1 : 0)); P.rect(11, 2 + cy, 7, 2, hex('#1a2440')); P.rect(12, 1 + cy, 5, 1, hex('#24305a')); P.rect(11, 3 + cy, 7, 1, hex('#d8b450')); P.rect(16, 4 + cy, 4, 1, hex('#0c1020')); P.set(14, 2 + cy, hex('#f0d070')); }
  // wing
  if (fl === 0) { P.poly([[5, 8], [13, 8], [12, 11], [4, 11]], (x, y) => G.grey(.6 - (y - 8) * .1, x, y)); P.rect(3, 9, 3, 2, G.black(.5, 0, 0)); P.set(3, 9, G.white(.9, 0, 0)); }
  if (fl === 1) { P.poly([[6, 8 + ly], [12, 8 + ly], [8, 0], [4, 1]], (x, y) => G.grey(.4 + (8 - y) * .06, x, y)); P.rect(4, 0, 3, 2, G.black(.5, 0, 0)); }
  if (fl === 2) { P.poly([[6, 9 + ly], [12, 9 + ly], [9, 15], [5, 14]], (x, y) => G.grey(.55 - (y - 9) * .05, x, y)); P.rect(5, 13, 3, 2, G.black(.5, 0, 0)); }
}

const HERO = {
  idle0: {}, idle1: { bob: 1 }, blink: { blink: 1 },
  w0: { step: 0 }, w1: { step: 1, bob: -1 }, w2: { step: 2 }, w3: { step: 3, bob: -1 },
  pocket: { arm: 'pocket' }, pocket1: { arm: 'pocket', bob: 1 }, look: { arm: 'pocket', head: -1 },
  read: { arm: 'hold', head: 1 }, read1: { arm: 'hold', head: 1, bob: 1 },
  match0: { arm: 'match', head: 0 }, match1: { arm: 'match', flame: .5 }, match2: { arm: 'match', flame: 1 }, match3: { arm: 'match', flame: 1, bob: 1 },
  up: { arm: 'up', head: -1 }, down: { arm: 'low', head: 1 }, down1: { arm: 'low', head: 1, bob: 1 }, smile: { arm: 'low', smile: 1 },
  sit: { sit: 1 }, sit1: { sit: 1, bob: 1, swing: 1 }, sitPhone: { sit: 1, arm: 'phone', head: 1 }, sitPhone1: { sit: 1, arm: 'phone', head: 1, swing: 1 },
  mic: { arm: 'mic' }, mic1: { arm: 'mic', bob: 1 }, micStill: { arm: 'mic', head: 1 },
  crouch: { crouch: 1, arm: 'low', head: 1 }, lift: { crouch: 1, arm: 'up', head: 1 },
  jump: { arm: 'both', crouch: 1 }, grab: { arm: 'both', head: -1 }, grabBox: { arm: 'both', box: 1, smile: 1 }, laugh: { arm: 'low', smile: 1, bob: 1 },
};
const GULL = { stand: {}, stand2: { open: 0, lean: 1 }, f1: { flap: 1 }, f2: { flap: 2 }, scream: { open: 1 }, f1box: { flap: 1, box: 1 }, f2box: { flap: 2, box: 1 }, standBox: { box: 1 }, cap: { cap: 1 }, capScream: { cap: 1, open: 1 }, capF1: { cap: 1, flap: 1 }, capF2: { cap: 1, flap: 2 }, f1capB: { flap: 1, capBeak: 1 }, f2capB: { flap: 2, capBeak: 1 }, tap: { open: 1 } };
const JENS = { stand: {}, talk: { talk: 1 }, talk1: { talk: 1, bob: 1 }, blink: { blink: 1 }, point: { point: 1, talk: 1 }, point0: { point: 1 } };
const SEAL = { lie: {}, up: { up: 1 } };

function atlas(table, draw, fw, fh) {
  const names = Object.keys(table), n = names.length, P = new PX(fw * n, fh), E = new PX(fw * n, fh);
  names.forEach((k, i) => {
    const p1 = new PX(fw, fh), e1 = new PX(fw, fh); draw(p1, e1, table[k]); p1.outline(.3);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const c = p1.get(x, y); if (c) P.set(i * fw + x, y, c); const e = e1.get(x, y); if (e) E.set(i * fw + x, y, e); }
  });
  const tex = texOf(P.done()), em = texOf(E.done()); for (const t of [tex, em]) t.repeat.set(1 / n, 1);
  return { tex, em, names, n, canvas: P.c };
}

const _w = new THREE.Vector3();
const KINDS = { hero: [HERO, drawHero, FW, FH, 1], gull: [GULL, drawGull, GW, GH, .9], jens: [JENS, drawJens, FW, FH, 1.08], seal: [SEAL, drawSeal, SW, SH, 1.6] };
function makeSprite(kind) {
  const [tb, dr, fw, fh, kk] = KINDS[kind], A = atlas(tb, dr, fw, fh), k = SPX * kk;
  const mesh = billboard(A.tex, fw * k, fh * k, { em: A.em, emCol: '#ffffff', emI: 2.4 });
  const root = new THREE.Group(); root.add(mesh); root.userData.char = kind;
  const sh = blob({ hero: .42, gull: .22, jens: .48, seal: .6 }[kind], .5); sh.position.y = .015; root.add(sh);
  return {
    root, mesh, shadowBlob: sh, names: A.names,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error(kind + ' frame ' + name); A.tex.offset.x = A.em.offset.x = i / A.n; },
    face(cam, flip = false, tilt = 0) { root.getWorldPosition(_w); root.rotation.y = Math.atan2(cam.position.x - _w.x, cam.position.z - _w.z); mesh.scale.x = flip ? -1 : 1; mesh.rotation.x = -tilt; },
    // world position of the match flame (hero, 'match*' frames)
    flamePos(flip = false) { const v = new THREE.Vector3((31 - FW / 2) * SPX * (flip ? -1 : 1), (FH - 13) * SPX, .06); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y); return v.add(root.position); },
  };
}
export const makeHero = () => makeSprite('hero');
export const makeGull = () => makeSprite('gull');
export const makeJens = () => makeSprite('jens');
export const makeSeal = () => makeSprite('seal');
export { atlas, HERO, GULL, JENS, SEAL, drawHero, drawGull, drawJens, drawSeal, FW, FH, GW, GH };
