// Sets for Der Leuchtturm · Tag 2 „03:12": the hut interior at dawn (bunk, stopped clock, two cups, coat hook with Henrik's cap
// and wet green oilskin, the radio), the lantern room by morning light (prism rainbows), the spiral stairs going down to step 132.
// Each set is a group in one scene, placed far apart; update() shows only the one the shot needs.
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, texOf, woodPlanks, plaster, billboard, glow, blob, mulberry } from './px.js';
import { mat, mesh, box, mats, fire } from './kit.js';
import { sky, sea, particles, flick } from './fx.js';
import { makeHero, makeGull } from './hero.js';
import { T, S, V as VT } from './story.js';
import { clamp, seg, ss, eio, eo, lerp, track } from '/core/lib.js';

const V3 = a => new THREE.Vector3(...a);
const Y = new THREE.Vector3(0, 1, 0);

// —— textures ——
function towerCanvas() {
  const P = new PX(72, 192), W = ramp(['#8a8884', '#b6b2aa', '#d8d4ca', '#f2eee4']), B = ramp(['#0c0c10', '#1c1c24', '#2c2c36']);
  P.fill((x, y) => { const band = y > 70 && y < 100; let v = .6 + (h2(x >> 1, y >> 1, 4) - .5) * .18 - (y % 8 === 0 ? .1 : 0); if (fbm(x * .1, y * .06, 9) > .68 && y > 150) v -= .2; return band ? B(v, x, y) : W(v, x, y); });
  return P.done();
}
function paperCanvas(lines) {
  const P = new PX(64, 40), Pp = ramp(['#9a8a66', '#cdbd94', '#ebe0bf', '#f6eed6']), Ink = ramp(['#1a1a2a', '#2a2a44']);
  P.fill((x, y) => { if (x === 31 || x === 32) return Pp(.2, x, y); return Pp(.75 - Math.abs(x - 32) / 32 * .25 + (h2(x, y, 3) - .5) * .1, x, y); });
  for (let l = 0; l < lines; l++) { const y = 6 + l * 4, R = mulberry(l + 3); for (const x0 of [4, 36]) { let x = x0; const end = x0 + 22 - (l === lines - 1 ? 9 : R() * 5 | 0); while (x < end) { const wl = 2 + R() * 4 | 0; for (let i = 0; i < wl && x < end; i++, x++) P.set(x, y + (R() < .2 ? -1 : 0), Ink(.5, x, y)); x += 1; } } }
  return P.done();
}
function photoCanvas() {   // Henrik: navy cap, grey beard, navy sweater; faded sepia, dark frame
  const P = new PX(20, 26), Sep = ramp(['#3a2e22', '#6a5640', '#9a8466', '#c8b48e', '#e8dab8']), Fr = ramp(['#1a100a', '#3a2414', '#5a3a1e']);
  P.fill((x, y) => { if (x < 2 || y < 2 || x > 17 || y > 23) return Fr(x === 0 || y === 0 ? .9 : .4, x, y); return Sep(.62 + (h2(x, y, 5) - .5) * .1 - y * .004, x, y); });
  const s = (x, y, v) => P.set(x, y, Sep(v, x, y));
  for (let y = 5; y < 8; y++) for (let x = 6; x < 14; x++) s(x, y, .12);
  for (let x = 5; x < 15; x++) s(x, 8, .2);
  for (let y = 9; y < 14; y++) for (let x = 7; x < 13; x++) s(x, y, .75);
  s(8, 10, .1); s(11, 10, .1);
  for (let y = 12; y < 17; y++) for (let x = 6 + (y > 14 ? 1 : 0); x < 14 - (y > 14 ? 1 : 0); x++) s(x, y, .95);
  for (let y = 17; y < 24; y++) for (let x = 3; x < 17; x++) s(x, y, .2 + ((x + y) % 3 ? 0 : .06));
  return P.done();
}
function clockCanvas() {   // round kitchen clock, stopped at 3:12
  const N = 32, P = new PX(N, N), Rim = ramp(['#2a1a10', '#4a2e18', '#6a4424']), Face = ramp(['#b8ac90', '#d8ceb2', '#eee6cc']), Ink = hex('#1a1414');
  P.fill((x, y) => { const r = Math.hypot(x + .5 - 16, y + .5 - 16); if (r > 15.5) return null; if (r > 13.3) return Rim(.5 + (h2(x, y, 2) - .5) * .4, x, y); return Face(.7 - (y - 16) * .012 + (h2(x, y, 3) - .5) * .12, x, y); });
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const r0 = k % 3 ? 11.6 : 10.4; for (let r = r0; r < 12.6; r += .5) P.set(16 + Math.sin(a) * r, 16 - Math.cos(a) * r, Ink); }
  const hand = (deg, len, w) => { const a = deg / 180 * Math.PI; for (let r = -1.5; r < len; r += .4) { const x = 16 + Math.sin(a) * r, y = 16 - Math.cos(a) * r; P.set(x, y, Ink); if (w) P.set(x + .5, y + .5, Ink); } };
  hand((3 + 12 / 60) / 12 * 360, 7, 1); hand(12 / 60 * 360, 11, 0);
  P.set(16, 16, hex('#8a2a1a')); P.set(15, 15, hex('#8a2a1a'));
  return P.done();
}
function coatCanvas() {   // Henrik's dark green oilskin on its hook, hood up, soaked: glossy streaks, darker hem
  const W = 24, H = 44, P = new PX(W, H), E = new PX(W, H), G = ramp(['#0a1410', '#12241a', '#1c3626', '#2a4a34', '#3e6448', '#7aa088'], .25);
  const shape = (x, y) => { if (y < 2) return x > 10 && x < 14; if (y < 10) return Math.hypot(x - 12, (y - 8) * 1.1) < 7; const half = 7 + (y - 10) * .16; return Math.abs(x + .5 - 12) < half && y < H - 1; };
  P.fill((x, y) => { if (!shape(x, y)) return null; if (y < 2) return hex('#2a2a2e');
    let v = .5 - (x - 12) / 24 + (y > 9 && Math.abs(x - 12) < 1 ? -.25 : 0) + (y > H - 6 ? -.2 : 0) + (fbm(x * .3, y * .15, 5) - .5) * .25;
    if (y > 9 && h2(x, y >> 2, 7) > .86) v += .45;                                       // wet streaks
    if (y < 10 && Math.hypot(x - 12, (y - 8) * 1.1) < 4.5) v = .05;                      // inside of the hood
    return G(v, x, y); });
  for (let y = 12; y < H - 3; y += 6) P.set(12, y, hex('#c0c4b8'));                        // buttons
  return P.done();
}
function capCanvas() {   // Henrik's navy captain's cap with the gold band, seen from the side
  const P = new PX(16, 8), N = ramp(['#0c1020', '#1a2440', '#24305a']);
  P.fill((x, y) => { if (y < 1 && (x < 3 || x > 12)) return null; if (y < 4) return x > 1 && x < 14 ? N(.6 - y * .1, x, y) : null; if (y === 4) return x > 1 && x < 14 ? hex('#d8b450') : null; if (y === 5) return x > 1 && x < 14 ? N(.2, x, y) : null; if (y === 6) return x > 7 ? hex('#0c1020') : null; return null; });
  P.set(7, 2, hex('#f0d070')); P.set(8, 2, hex('#f0d070'));
  return P.done();
}
function lensCanvas() {
  const P = new PX(48, 40), G = ramp(['#203038', '#3a5a64', '#6a9098', '#a8c8cc', '#e8f4f2']);
  P.fill((x, y) => { const band = y % 5, mid = y > 16 && y < 24; let v = .45 + (band === 1 ? .4 : band === 0 ? -.2 : 0) + (mid ? .15 : 0) + (x % 12 === 0 ? -.3 : 0) + (h2(x >> 1, y, 3) - .5) * .12; return G(v, x, y); });
  return P.done();
}

export function buildSets() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#8e98a6', .012);
  const MM = mats();
  const lampG = new THREE.Group(), hutG = new THREE.Group(), stG = new THREE.Group();
  scene.add(lampG, hutG, stG);
  const iron = new THREE.MeshStandardMaterial({ color: '#1a1a20', roughness: .45, metalness: .6 });
  const brass = new THREE.MeshStandardMaterial({ color: '#8a6a2a', roughness: .35, metalness: .75 });
  const towerM = new THREE.MeshStandardMaterial({ map: texOf(towerCanvas()), roughness: .85 });

  // ═══════════════ LANTERN ROOM by morning light ═══════════════
  const LP = new THREE.Vector3(400, 0, 0); lampG.position.copy(LP);
  const floorM = mat((() => { const P = new PX(96, 96), R = ramp(['#16141a', '#24222a', '#34313a', '#46434c', '#5a5660']); P.fill((x, y) => { const r = Math.hypot(x - 48, y - 48), ring = Math.floor(r / 8), a = Math.atan2(y - 48, x - 48), sp = Math.floor((a + Math.PI) / (Math.PI * 2) * (6 + ring * 4)); let v = .45 + h2(ring, sp, 3) * .25 + (fbm(x * .2, y * .2, 4) - .5) * .2; if (r % 8 < 1) v = .1; return R(v, x, y); }); return P.done(); })());
  lampG.add(mesh(new THREE.CylinderGeometry(3.4, 3.4, .3, 40).translate(0, -.15, 0), floorM));
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.6, 30, 30), towerM); t.position.y = -15.3; t.receiveShadow = true; lampG.add(t); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, p = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.0, .06), iron); p.position.set(Math.cos(a) * 3.3, .5, Math.sin(a) * 3.3); p.castShadow = true; lampG.add(p); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(3.3, .045, 6, 60), iron); r.rotation.x = Math.PI / 2; r.position.y = 1.0; lampG.add(r); }
  const RR = 2.1;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(.09, 2.4, .09), iron); m.position.set(Math.cos(a) * RR, 1.2, Math.sin(a) * RR); m.castShadow = true; lampG.add(m); }
  const lowWallM = mat(woodPlanks(64, 64, { pw: 64, seed: 9, nails: false, cols: ['#121216', '#1e1e24', '#2a2a32'] }));
  { const r = new THREE.Mesh(new THREE.TorusGeometry(RR, .06, 6, 40), iron); r.rotation.x = Math.PI / 2; r.position.y = .45; lampG.add(r); const w = new THREE.Mesh(new THREE.CylinderGeometry(RR + .05, RR + .05, .45, 40, 1, true), lowWallM); w.position.y = .22; w.material.side = THREE.DoubleSide; w.receiveShadow = true; lampG.add(w); }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(.45, .6, .7, 16), brass); ped.position.y = .35; ped.castShadow = true; lampG.add(ped);
  const lensM = new THREE.MeshStandardMaterial({ map: texOf(lensCanvas()), roughness: .25, metalness: .1, transparent: true, opacity: .8, emissive: new THREE.Color('#ffffff'), emissiveMap: null, emissiveIntensity: 0 });
  const rot = new THREE.Group(); rot.position.y = 1.3; lampG.add(rot);
  rot.add(new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.3, 24, 1, true), lensM));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.36, .16), brass); b.position.set(Math.cos(a) * .78, 0, Math.sin(a) * .78); b.castShadow = true; rot.add(b); }
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .78, .22, 20), brass); c.position.y = .76; c.castShadow = true; rot.add(c); }
  const lensSheen = glow('#fff6e0', 1.6, .9); lensSheen.position.set(.35, 1.45, .55); lampG.add(lensSheen);
  const lHemi = new THREE.HemisphereLight('#dfe6f0', '#3a3436', 1.4); lampG.add(lHemi);
  const morn = new THREE.DirectionalLight('#fff0d6', 2.6); morn.position.set(-16, 9, 12); morn.castShadow = true; morn.shadow.mapSize.set(2048, 2048); Object.assign(morn.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 60 }); morn.shadow.bias = -.0006; lampG.add(morn, morn.target);
  const SK2 = sky({ top: '#6a86ac', mid: '#a8bccf', hor: '#f2e2c4', moonI: 0 }); lampG.add(SK2.mesh);
  const SEA2 = sea(1400, { ppm: 3, deep: '#2a3e52', shallow: '#4a6478', crest: '#c8d4dc' }); SEA2.mesh.position.y = -34; lampG.add(SEA2.mesh);
  const hero2 = makeHero(); lampG.add(hero2.root);
  // the rainbows: little spectral flecks thrown by the prisms onto floor and low wall, drifting as the sun moves
  const SPEC = [[1, .25, .2], [1, .6, .15], [1, .95, .3], [.35, 1, .4], [.3, .7, 1], [.6, .35, 1]];
  const bows = particles(150, (i, t, o) => { const band = i % 6, grp = Math.floor(i / 6), ang = h2(grp, 1) * Math.PI * 2 + t * .02, r = .9 + h2(grp, 2) * 1.1;
    const onWall = h2(grp, 3) > .55, rr = onWall ? RR - .04 : r, yy = onWall ? .08 + h2(grp, 4) * .3 : .02;
    const off = (band - 2.5) * .028; o.x = Math.cos(ang + off / rr) * rr; o.z = Math.sin(ang + off / rr) * rr; o.y = yy + (onWall ? off * .4 : 0);
    o.a = bowK * (.7 + .3 * Math.sin(t * .8 + grp)); o.s = .45; const c = SPEC[band]; o.r = c[0] * 2.4; o.g = c[1] * 2.4; o.b = c[2] * 2.4; }, { soft: 1 });
  let bowK = 0; lampG.add(bows);
  const motes = particles(70, (i, t, o) => { o.x = (h2(i, 1) - .5) * 4; o.z = (h2(i, 2) - .5) * 4; o.y = .2 + ((h2(i, 3) * 2.2 + t * .06) % 2.2); o.a = .4; o.s = .022; o.r = 1.3; o.g = 1.2; o.b = 1.0; }, { soft: 1 });
  lampG.add(motes);

  // ═══════════════ HUT INTERIOR ═══════════════
  const HP = new THREE.Vector3(-400, 0, 0); hutG.position.copy(HP);
  { const fl = box(6, .2, 5, MM.plank); fl.position.y = -.2; hutG.add(fl); }
  const wallM = MM.wall2;
  { const b = box(6, 3, .2, wallM); b.position.set(0, 0, -2.4); hutG.add(b); const l = box(.2, 3, 5, wallM); l.position.set(-2.9, 0, 0); hutG.add(l); const r = box(.2, 3, 5, wallM); r.position.set(2.9, 0, 0); hutG.add(r); const bx = box(6, .2, .25, MM.beam); bx.position.set(0, 2.75, -1); hutG.add(bx); }
  // window in the back wall: dawn sky behind; it swings open for the gull
  const winQ = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshBasicMaterial({ color: '#8a9ab4', fog: false })); winQ.position.set(1.5, 1.65, -2.29); hutG.add(winQ);
  for (const [w, h, x, y] of [[1.1, .08, 1.5, 2.2], [1.1, .08, 1.5, 1.1], [.08, 1.2, .97, 1.65], [.08, 1.2, 2.03, 1.65]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), MM.beam); b.position.set(x, y, -2.25); hutG.add(b); }
  const sash = new THREE.Group(); sash.position.set(2.0, 1.65, -2.22); hutG.add(sash);   // hinged on the right
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(.98, 1.06), new THREE.MeshStandardMaterial({ color: '#b8c8dc', transparent: true, opacity: .22, roughness: .1, metalness: .3 })); gl.position.x = -.5; sash.add(gl);
    for (const [w, h, x, y] of [[.06, 1.1, -.5, 0], [1.0, .06, -.5, 0], [.06, 1.1, -.98, 0], [.06, 1.1, -.02, 0], [1.0, .06, -.5, .53], [1.0, .06, -.5, -.53]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), MM.beam); b.position.set(x, y, 0); b.castShadow = true; sash.add(b); } }
  const sill = box(1.2, .07, .3, MM.beam); sill.position.set(1.5, 1.04, -2.16); hutG.add(sill);
  const winLight = new THREE.SpotLight('#a8b8d0', 6, 12, .6, .7, 1.2); winLight.position.set(1.5, 1.8, -2.0); winLight.target.position.set(.2, 0, .8); winLight.castShadow = true; winLight.shadow.mapSize.set(1024, 1024); hutG.add(winLight, winLight.target);
  // table, chair, shelf, stove
  const table = new THREE.Group(); table.position.set(-.3, 0, -.6); hutG.add(table);
  { const top = box(1.8, .08, 1.0, MM.plankDark); top.position.y = .82; table.add(top); for (const [x, z] of [[-.8, -.42], [.8, -.42], [-.8, .42], [.8, .42]]) { const l = box(.08, .82, .08, MM.beam); l.position.set(x, 0, z); table.add(l); } }
  { const ch = box(.5, .45, .5, MM.plankDark); ch.position.set(-1.25, 0, -.1); hutG.add(ch); const bk = box(.5, .6, .06, MM.plankDark); bk.position.set(-1.25, .45, -.35); hutG.add(bk); }
  { const sh = box(1.4, .06, .3, MM.beam); sh.position.set(-1.4, 1.9, -2.2); hutG.add(sh); const R = mulberry(5); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.08 + R() * .06, .25 + R() * .1, .2), new THREE.MeshStandardMaterial({ color: ['#5a2a20', '#2a3a5a', '#4a4a2a', '#6a5030'][i % 4], roughness: .8 })); b.position.set(-2.0 + i * .15, 2.08, -2.2); hutG.add(b); } }
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, .9, 12), iron); st.position.set(2.3, .45, -1.85); st.castShadow = true; hutG.add(st); const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.2, 8), iron); pipe.position.set(2.3, 1.95, -1.85); hutG.add(pipe); }
  // two mugs: yours and one you never put out
  const mugM = new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: .6 });
  for (const [x, z] of [[.35, -.85], [-.95, -.4]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .12, 10), mugM); m.position.set(x, .92, z); m.castShadow = true; hutG.add(m); const hd = new THREE.Mesh(new THREE.TorusGeometry(.035, .01, 4, 8), mugM); hd.position.set(x + .07, .92, z); hutG.add(hd); }
  // Henrik's notebook on the table
  const book = new THREE.Group(); book.position.set(-.3, .87, -.45); book.rotation.y = .12; hutG.add(book);
  { book.add(box(.62, .03, .42, new THREE.MeshStandardMaterial({ color: '#3a2014', roughness: .7 }), { cast: false }));
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(.58, .38), new THREE.MeshStandardMaterial({ map: texOf(paperCanvas(8)), roughness: .9 })); pg.rotation.x = -Math.PI / 2; pg.position.y = .036; book.add(pg); }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(.04, .045, .22, 10), new THREE.MeshStandardMaterial({ color: '#efe6cc', roughness: .6 })); candle.position.set(.25, .97, -.6); hutG.add(candle);
  const cFire = fire(.14, { seed: 4, i: 3.2 }); cFire.position.set(.25, 1.08, -.6); hutG.add(cFire);
  const cL = new THREE.PointLight('#ffb25a', 3.2, 6, 1.8); cL.castShadow = true; cL.shadow.mapSize.set(1024, 1024); cL.shadow.bias = -.004; cL.shadow.camera.near = .05; hutG.add(cL);
  const cG = glow('#ffc070', .55, 1.1); cG.position.set(.25, 1.13, -.6); hutG.add(cG);
  // Henrik's photo and the stopped clock on the back wall
  const photo = billboard(texOf(photoCanvas()), .4, .52, { shadow: false, receive: true }); photo.position.set(-.6, 1.5, -2.28); hutG.add(photo);
  const clock = billboard(texOf(clockCanvas()), .42, .42, { shadow: false, receive: true }); clock.position.set(.35, 1.95, -2.28); hutG.add(clock);
  // the bunk along the left wall
  { const fr = box(.95, .42, 2.1, MM.plankDark); fr.position.set(-2.38, 0, .75); hutG.add(fr);
    const mat_ = box(.88, .12, 2.0, new THREE.MeshStandardMaterial({ color: '#4a5468', roughness: .95 })); mat_.position.set(-2.38, .42, .75); hutG.add(mat_);
    const blanket = box(.9, .06, 1.2, new THREE.MeshStandardMaterial({ color: '#7a2a22', roughness: .95 })); blanket.position.set(-2.37, .54, 1.2); blanket.rotation.y = .04; hutG.add(blanket);
    const pillow = box(.6, .1, .32, new THREE.MeshStandardMaterial({ color: '#d4d0c4', roughness: .95 })); pillow.position.set(-2.4, .54, -.1); hutG.add(pillow);
    const post = box(.08, .9, .08, MM.beam); post.position.set(-1.93, 0, -.28); hutG.add(post); const post2 = box(.08, .9, .08, MM.beam); post2.position.set(-1.93, 0, 1.78); hutG.add(post2);
    const note = new THREE.Mesh(new THREE.PlaneGeometry(.14, .09), new THREE.MeshStandardMaterial({ color: '#e2d6b0', roughness: .9 })); note.rotation.x = -Math.PI / 2; note.rotation.z = .4; note.position.set(-2.2, .605, .1); hutG.add(note); }
  // the coat hook on the right wall: Henrik's cap above his wet green oilskin, a puddle under it
  const HOOK = new THREE.Vector3(2.79, 2.0, .55);
  { const peg = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, .9), MM.beam); peg.position.set(2.79, 2.05, .55); hutG.add(peg); }
  const coat = billboard(texOf(coatCanvas()), .58, 1.06, { ay: 1, shadow: true, receive: true }); coat.rotation.y = -Math.PI / 2; coat.position.set(2.76, 2.06, .6); hutG.add(coat);
  const capM = new THREE.MeshStandardMaterial({ map: texOf(capCanvas()), transparent: true, alphaTest: .5, roughness: .6, side: THREE.DoubleSide });
  const capOnHook = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), capM); capOnHook.rotation.y = -Math.PI / 2; capOnHook.position.set(2.74, 2.16, .55); hutG.add(capOnHook);
  const puddle = blob(.32, .55, '#0a1218'); puddle.position.set(2.5, .005, .6); hutG.add(puddle);
  const drips = particles(24, (i, t, o) => { const per = .9 + h2(i, 1) * .7, ph = ((t / per + h2(i, 2)) % 1), x0 = 2.66 - h2(i, 3) * .12, z0 = .36 + h2(i, 4) * .46;
    o.x = x0; o.z = z0; o.y = 1.0 - ph * ph * 1.0; o.a = dripK * (ph < .95 ? .9 : 0); o.s = .02; o.r = .8; o.g = .9; o.b = 1.1; }, { soft: 1, blend: THREE.NormalBlending });
  let dripK = 0; hutG.add(drips);
  // the radio corner: a cabinet, the old green set with its orange dial, the handset on its cord
  const radio = new THREE.Group(); radio.position.set(2.45, 0, -.55); hutG.add(radio);
  const dialM = new THREE.MeshStandardMaterial({ color: '#3a2410', emissive: new THREE.Color('#ff9a3a'), emissiveIntensity: 1.6, roughness: .4 });
  { const cab = box(.6, .82, .62, MM.plankDark); radio.add(cab);
    const body = box(.52, .34, .44, new THREE.MeshStandardMaterial({ color: '#3e5a3a', roughness: .6, metalness: .2 })); body.position.y = .82; radio.add(body);
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), dialM); dial.rotation.y = -Math.PI / 2; dial.position.set(-.265, 1.02, .06); radio.add(dial);
    for (const z of [-.13, -.03]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .03, 10), iron); k.rotation.z = Math.PI / 2; k.position.set(-.27, .92, z - .06); radio.add(k); }
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .7, 4), iron); ant.position.set(.15, 1.5, -.15); ant.rotation.z = .3; radio.add(ant); }
  const dialG = glow('#ff9a3a', .35, 1.2); dialG.position.set(2.17, 1.02, -.49); hutG.add(dialG);
  const dialL = new THREE.PointLight('#ff9a3a', 0, 2.5, 2); dialL.position.set(1.95, 1.05, -.5); hutG.add(dialL);
  const hHemi = new THREE.HemisphereLight('#7a88a4', '#2a2018', .6); hutG.add(hHemi);
  const hFill = new THREE.PointLight('#c8d0ff', 1.0, 6, 2); hutG.add(hFill);
  const hero3 = makeHero(); hutG.add(hero3.root);
  const gull3 = makeGull(); hutG.add(gull3.root);
  const dust = particles(60, (i, t, o) => { const ph = (t * .05 + h2(i, 1)) % 1; o.x = .9 + (h2(i, 2) - .5) * 1.4 - ph * .9; o.y = .3 + h2(i, 3) * 1.9; o.z = -1.6 + ph * 2.2; o.a = .3; o.s = .014; o.r = .9; o.g = .95; o.b = 1.1; }, { soft: 1 });
  hutG.add(dust);

  // ═══════════════ SPIRAL STAIRS, morning, going down ═══════════════
  const SP = new THREE.Vector3(0, 0, 400); stG.position.copy(SP);
  const STEP_H = .19, STEP_A = Math.PI / 12, NST = 132;
  const stepM = mat(woodPlanks(32, 32, { pw: 8, seed: 21, nails: false, cols: ['#2a1a12', '#40281a', '#5a3a24', '#74502e'] }));
  const stoneM = mat(plaster(96, 96, { seed: 31, wall: ['#4a4a52', '#5e5e66', '#76767e', '#8e8e94'], beams: [] }));
  const stepGeo = new THREE.BoxGeometry(2.05, .1, .62).translate(1.27, 0, 0);
  const steps = new THREE.InstancedMesh(stepGeo, stepM, NST); steps.castShadow = steps.receiveShadow = true;
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < NST; i++) { q.setFromAxisAngle(Y, -i * STEP_A); m4.compose(new THREE.Vector3(0, i * STEP_H, 0), q, i === 0 ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(1, 1, 1)); steps.setMatrixAt(i, m4); } }
  stG.add(steps);
  // step 132 = the lowest one (index 0): a loose board that lifts, and the tin under it
  const boardPivot = new THREE.Group(); stG.add(boardPivot); boardPivot.position.set(.25, .05, 0);
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.05, .1, .62).translate(1.02, -.05, 0), stepM); board.castShadow = board.receiveShadow = true; boardPivot.add(board);
  const hollow = new THREE.Mesh(new THREE.BoxGeometry(1.9, .02, .5), new THREE.MeshStandardMaterial({ color: '#0a0806', roughness: 1 })); hollow.position.set(1.27, -.06, 0); stG.add(hollow);
  const tin = new THREE.Group(); tin.position.set(1.5, -.05, .02); stG.add(tin);
  { const tm = new THREE.MeshStandardMaterial({ color: '#6a4a2a', roughness: .5, metalness: .6 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .07, 16), tm); c.position.y = .035; c.castShadow = true; tin.add(c);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(.135, .135, .02, 16), new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: .4, metalness: .7 })); lid.position.y = .075; tin.add(lid); }
  const stFloor = mesh(new THREE.CylinderGeometry(2.45, 2.45, .2, 32).translate(0, -.2, 0), mat(plaster(64, 64, { seed: 41, wall: ['#2a2a30', '#3a3a42', '#4a4a52', '#5a5a62'], beams: [] }))); stG.add(stFloor);
  const col = mesh(new THREE.CylinderGeometry(.24, .24, NST * STEP_H + 4, 12).translate(0, NST * STEP_H / 2, 0), stoneM); stG.add(col);
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => { const a = -i * STEP_A * NST / 79; return new THREE.Vector3(Math.cos(a) * 2.25, .9 + i * STEP_H * NST / 79, -Math.sin(a) * 2.25); })), 400, .025, 4), iron); stG.add(rail);
  const wallG = new THREE.Group(); stG.add(wallG);
  const twall = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, NST * STEP_H + 6, 32, 1, true, Math.PI * .35, Math.PI * 1.3), stoneM.clone()); twall.material.side = THREE.DoubleSide; twall.position.y = NST * STEP_H / 2; twall.receiveShadow = true; wallG.add(twall);
  const slitM = new THREE.MeshBasicMaterial({ color: '#dfe6ee', fog: false });
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i % 3 - 1) * .4, q = new THREE.Mesh(new THREE.PlaneGeometry(.3, .9), slitM); q.position.set(Math.cos(a) * 2.42, 2.2 + i * 2.8, Math.sin(a) * 2.42); q.lookAt(0, q.position.y, 0); wallG.add(q); }
  const stHemi = new THREE.HemisphereLight('#b8c4d4', '#2a2420', 1.0); stG.add(stHemi);
  const stSun = new THREE.DirectionalLight('#f4ecdc', 1.8); stSun.castShadow = true; stSun.shadow.mapSize.set(1024, 1024); Object.assign(stSun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 }); stG.add(stSun, stSun.target);
  const stFill = new THREE.PointLight('#e8e0d0', 2.0, 7, 2); stG.add(stFill);
  const hero4 = makeHero(); stG.add(hero4.root);
  let stY = 0;
  const stDust = particles(80, (i, t, o) => { o.x = (h2(i, 1) - .5) * 4; o.z = (h2(i, 2) - .5) * 4; o.y = stY + (h2(i, 3) - .3) * 5 + Math.sin(t * .3 + i) * .2; o.a = .3; o.s = .02; o.r = 1.2; o.g = 1.15; o.b = 1.0; }, { soft: 1 });
  stG.add(stDust);
  const helix = (st, r = 1.3) => { const a = -st * STEP_A - STEP_A * .5; return new THREE.Vector3(Math.cos(a) * r, st * STEP_H + .05, -Math.sin(a) * r); };

  // ═══════════════ cameras ═══════════════
  const tk = (a, keys) => track(keys.map(([x, v]) => [a + x, v]));
  const D = S.dawn, G = S.gull, R_ = S.read, RA = S.radio;
  const camDawn = track([[D.a, [.9, 2.6, 3.4]], [T.clock - .3, [.6, 2.5, 3.1]], [T.clock + .8, [.5, 2.15, 1.0]], [T.cups - .2, [.5, 2.15, 1.0]], [T.cups + .9, [.5, 2.5, 1.5]], [D.b, [.45, 2.45, 1.4]]]);
  const lookDawn = track([[D.a, [-2.0, .6, .6]], [T.clock - .3, [-1.9, .7, .6]], [T.clock + .8, [.35, 1.95, -2.28]], [T.cups - .2, [.35, 1.9, -2.2]], [T.cups + .9, [-.35, .9, -.6]], [D.b, [-.35, .9, -.62]]]);
  const camGull = track([[G.a, [-.1, 2.5, 3.2]], [T.capGrab - 1.2, [.2, 2.6, 3.5]], [T.pan - .2, [.3, 2.5, 3.5]], [T.pan + 1.6, [.6, 2.1, 3.0]], [G.b, [.7, 2.0, 2.9]]]);
  const lookGull = track([[G.a, [1.5, 1.6, -2.2]], [T.gullIn, [1.6, 1.6, -1.6]], [T.capGrab, [2.4, 1.9, .2]], [T.capOn + .2, [1.8, 1.5, -1.4]], [T.pan - .2, [1.7, 1.4, -1.6]], [T.pan + 1.6, [2.7, 1.3, .5]], [G.b, [2.7, 1.2, .5]]]);
  const camRead = tk(R_.a, [[0, [.6, 3.2, 1.1]], [R_.b - R_.a, [.4, 2.85, .7]]]);
  const camRadio = tk(RA.a, [[0, [-.2, 2.4, 2.8]], [RA.b - RA.a, [.4, 2.1, 2.1]]]);

  function update(t, shot, cam, post, renderer) {
    const V = post.vig.uniforms, id = shot.id;
    const HUT = ['dawn', 'gull', 'read', 'radio'].includes(id);
    lampG.visible = id === 'lamp'; hutG.visible = HUT; stG.visible = id === 'stairs';
    let focusTarget = null, tiltC = null, heroR = hero3;
    if (id === 'lamp') {
      scene.fog.color.set('#c8d0dc'); scene.fog.density = .004;
      const lt = t - S.lamp.a;
      rot.rotation.y = .4;
      bowK = ss(seg(t, S.lamp.a, S.lamp.a + 1.2));
      motes.userData.update(t); bows.userData.update(t);
      // you, wiping the lens in circles
      const hp = new THREE.Vector3(.5, 0, -1.05); hero2.root.position.copy(hp);
      hero2.frame(Math.floor(t * 3.2) % 2 ? 'up' : 'idle1');
      const ca = -1.0 + lt * .07, cr = 5.4, ch = 8.8 - lt * .2;
      cam.position.set(LP.x + Math.cos(ca) * cr, ch, Math.sin(ca) * cr); cam.fov = 40; cam.lookAt(LP.x + .25, .3, -.7);
      hero2.face(cam, false, .5);
      lensSheen.material.opacity = .55 + .25 * Math.sin(t * 1.3);
      SK2.u.k.value = 1; SEA2.u.t.value = t; SEA2.u.camPos.value.copy(cam.position); SEA2.u.fogColor.value.copy(scene.fog.color); SEA2.u.fogDensity.value = .003;
      renderer.toneMappingExposure = 1.05; post.bloom.strength = .5; post.bloom.threshold = .82;
      V.warm.value = .12; V.sat.value = 1.0; V.amt.value = .55;
      focusTarget = hp.clone().add(LP).setY(.9); heroR = hero2;
    }
    if (HUT) {
      scene.fog.color.set('#1a1c24'); scene.fog.density = .02;
      const candleOn = id === 'read';
      cL.position.set(.25, 1.25, -.3); cL.intensity = candleOn ? 2.6 * flick(t, 1) : 0; cFire.visible = candleOn; cG.visible = candleOn;
      cFire.userData.update(t, cam, flick(t, 1)); cG.material.opacity = .8;
      // dawn: blue-grey light through the window, warmer by the time of the radio call
      const day = id === 'radio' ? 1 : id === 'read' ? .6 : id === 'gull' ? .35 : 0;
      winQ.material.color.set(new THREE.Color('#3a4862').lerp(new THREE.Color('#6a7a92'), day));
      winLight.intensity = 4 + day * 4; winLight.color.set(new THREE.Color('#7a8ab8').lerp(new THREE.Color('#e8e4d8'), day));
      hHemi.intensity = .75 + day * .3;
      // the window swings open on T.open (gull shot onward)
      sash.rotation.y = id === 'gull' ? -1.9 * ss(seg(t, T.open, T.open + .5)) : id === 'dawn' ? 0 : -1.9;
      // the cap: on the hook until the gull takes it
      capOnHook.visible = !(id !== 'dawn' && (id !== 'gull' || t > T.capGrab));
      dripK = id === 'gull' || id === 'radio' ? 1 : 0; drips.userData.update(t);
      dialM.emissiveIntensity = id === 'radio' ? 1.6 * (1 + .1 * Math.sin(t * 9)) : .25; dialG.visible = true; dialG.material.opacity = id === 'radio' ? .9 : .25; dialL.intensity = id === 'radio' ? 1.8 : 0;
      dust.userData.update(t);
      // you
      let hp = new THREE.Vector3(-1.45, 0, -.55), hf = Math.floor(t * .9) % 2 ? 'read1' : 'read', flip = false;
      if (id === 'dawn') { hp = new THREE.Vector3(-1.85, .08, .72); hf = (t > T.clock - .6 ? 'sit1' : 'sit'); if (t % 3.7 < .14) hf = 'sit'; }
      if (id === 'gull') { hp = new THREE.Vector3(1.05, 0, -1.55);
        hf = t < T.open - .3 ? (Math.floor(t * 1.2) % 2 ? 'look' : 'pocket') : t < T.open + .5 ? 'up' : t < T.pan ? 'look' : 'pocket';
        if (t > T.capOn && t < T.capOn + .25) hf = 'blink'; }
      if (id === 'radio') { hp = new THREE.Vector3(1.85, 0, -.35); hf = t < T.freeze ? (Math.floor(t * 4) % 2 ? 'mic' : 'mic1') : 'micStill'; }
      if (id === 'read' && t % 4.3 < .13) hf = 'blink';
      hero3.root.position.copy(hp); hero3.frame(hf); hero3.shadowBlob.visible = id !== 'dawn';
      // Käpt'n: taps on the glass, flies in to the hook, takes the cap, lands on the sill wearing it
      gull3.root.visible = id === 'gull';
      if (id === 'gull') {
        const WIN = new THREE.Vector3(1.55, 1.08, -2.12), HK = new THREE.Vector3(2.55, 2.12, .42), SILL = new THREE.Vector3(1.3, 1.08, -2.08);
        let gp = WIN.clone(), gf = Math.floor(t * 6) % 2 ? 'tap' : 'stand', flipG = false;
        if (t > T.gullIn && t < T.capGrab) { const k = ss(seg(t, T.gullIn, T.capGrab)); gp = WIN.clone().lerp(HK, k); gp.y += Math.sin(k * Math.PI) * .35; gf = Math.floor(t * 9) % 2 ? 'f1' : 'f2'; }
        else if (t >= T.capGrab && t < T.capOn) { const k = ss(seg(t, T.capGrab + .2, T.capOn)); gp = HK.clone().lerp(SILL, k); gp.y += Math.sin(k * Math.PI) * .3; gf = Math.floor(t * 9) % 2 ? 'f1capB' : 'f2capB'; flipG = true; }
        else if (t >= T.capOn) { gp = SILL.clone(); gf = t > T.sill && t < T.sill + .6 ? (Math.floor(t * 10) % 2 ? 'capScream' : 'cap') : 'cap'; flipG = t < T.sill + 1.2; }
        else if (t > T.open) gf = 'stand';
        gull3.root.position.copy(gp); gull3.frame(gf); gull3.face(cam, flipG); gull3.shadowBlob.visible = false;
      }
      // cameras
      if (id === 'dawn') { cam.position.copy(V3(camDawn(t)).add(HP)); cam.fov = 42; cam.lookAt(V3(lookDawn(t)).add(HP)); const fk = ss(seg(t, T.clock - .2, T.clock + .7)) * (1 - ss(seg(t, T.cups - .2, T.cups + .6)));
        focusTarget = new THREE.Vector3(-1.9, .9, .7).lerp(new THREE.Vector3(.35, 1.95, -2.28), fk).lerp(new THREE.Vector3(-.35, .95, -.6), ss(seg(t, T.cups - .2, T.cups + .6))).add(HP); tiltC = .5; }
      if (id === 'gull') { cam.position.copy(V3(camGull(t)).add(HP)); cam.fov = 40; const lk = V3(lookGull(t)).add(HP); cam.lookAt(lk); focusTarget = lk.clone(); tiltC = .5; }
      if (id === 'read') { cam.position.copy(V3(camRead(t)).add(HP)); cam.fov = 40; cam.lookAt(new THREE.Vector3(-.5, 1.0, -.6).add(HP)); focusTarget = new THREE.Vector3(-.4, .9, -.5).add(HP); }
      if (id === 'radio') { cam.position.copy(V3(camRadio(t)).add(HP)); cam.fov = 40; cam.lookAt(new THREE.Vector3(2.15, 1.15, -.45).add(HP)); focusTarget = new THREE.Vector3(1.9, 1.2, -.4).add(HP); tiltC = .5; }
      hero3.face(cam, flip);
      hFill.position.copy(hp).add(new THREE.Vector3(.8, 1.6, 1.4)); hFill.intensity = id === 'dawn' ? 1.8 : 1.1;
      renderer.toneMappingExposure = id === 'dawn' ? 1.35 : 1.2; V.warm.value = id === 'read' ? .25 : id === 'radio' ? .05 : -.08; V.sat.value = .95; V.amt.value = .72;
      heroR = hero3;
    }
    if (id === 'stairs') {
      scene.fog.color.set('#1c1c22'); scene.fog.density = .02;
      const st0 = 30, stp = Math.max(0, st0 * (1 - seg(t, T.steps, T.bottom)));
      const crouch = t > T.wobble - .3;
      const hp = crouch ? helix(1.6, 1.15) : helix(stp + 1, 1.3);
      let hf = ['w0', 'w1', 'w2', 'w3'][Math.floor(t * 9) % 4];
      if (t > T.bottom) hf = 'idle0';
      if (crouch) hf = t > T.lift - .2 ? 'lift' : 'crouch';
      hero4.root.position.copy(hp); hero4.frame(hf); stY = hp.y;
      // the board: a small wobble on "wackelt", then it lifts
      const wob = t > T.wobble && t < T.wobble + .8 ? Math.sin((t - T.wobble) * 30) * .04 * (1 - seg(t, T.wobble, T.wobble + .8)) : 0;
      boardPivot.rotation.set(0, 0, 0); boardPivot.rotation.x = 0;
      boardPivot.rotation.z = wob + ss(seg(t, T.lift, T.lift + .7)) * 1.15;
      tin.visible = t > T.lift;
      // camera: follows down the spiral, ends low beside the bottom step
      const ha = Math.atan2(-hp.z, hp.x), endK = ss(seg(t, T.bottom - .6, T.bottom + 1.2));
      const ca = ha + .75, cf = new THREE.Vector3(Math.cos(ca) * 6.6, hp.y + 3.4, -Math.sin(ca) * 6.6);
      cam.position.copy(cf.lerp(new THREE.Vector3(3.3, 3.1, -3.0), endK).add(SP)); cam.fov = 40;
      const lk = new THREE.Vector3(hp.x * .55, hp.y + .9, hp.z * .55).lerp(new THREE.Vector3(1.0, .35, .45), endK).add(SP); cam.lookAt(lk);
      wallG.rotation.y = Math.atan2(cam.position.x - SP.x, cam.position.z - SP.z);
      hero4.face(cam, false);
      stSun.position.copy(hp).add(new THREE.Vector3(-6, 6, -3)); stSun.target.position.copy(hp);
      stFill.position.copy(hp).add(cam.position.clone().sub(SP).sub(hp).normalize().multiplyScalar(1.4)).add(new THREE.Vector3(0, 1.2, 0));
      stDust.userData.update(t);
      renderer.toneMappingExposure = 1.1; V.warm.value = .05; V.sat.value = .95; V.amt.value = .72;
      focusTarget = hp.clone().lerp(new THREE.Vector3(1.3, 0, 0), endK).add(SP); heroR = hero4;
    }
    cam.updateProjectionMatrix();
    if (focusTarget) { const fd = cam.position.distanceTo(focusTarget); post.dof.focus = fd; post.dof.aper = HUT ? 60 : id === 'lamp' ? 170 : 150; post.dof.maxCoc = 20; }
    return { tiltC, hero: heroR };
  }
  return { scene, update };
}
