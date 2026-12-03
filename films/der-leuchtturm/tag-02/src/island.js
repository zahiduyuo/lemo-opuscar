// Sets for Der Leuchtturm · Tag 1: the island (day fog, night), the boat, the lantern room (top-down), the hut interior, the spiral stairs.
// Each set is a group in one scene, placed far apart; update() shows only the one the shot needs.
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, texOf, rock, ground, woodPlanks, plaster, billboard, glow, blob, mulberry } from './px.js';
import { mat, mesh, box, mats, house, crate, barrel, fire } from './kit.js';
import { sky, stars, sea, particles, beamCard, flick } from './fx.js';
import { makeHero, makeGull, makeJens, makeSeal } from './hero.js';
import { T, S, V as VT } from './story.js';
import { clamp, seg, ss, eio, eo, lerp, track } from '/core/lib.js';

const V3 = a => new THREE.Vector3(...a);

// —— textures ——
function towerCanvas() {   // white tower, one black band, little windows
  const P = new PX(72, 192), W = ramp(['#8a8884', '#b6b2aa', '#d8d4ca', '#f2eee4']), B = ramp(['#0c0c10', '#1c1c24', '#2c2c36']);
  P.fill((x, y) => { const band = y > 70 && y < 100; let v = .6 + (h2(x >> 1, y >> 1, 4) - .5) * .18 - (y % 8 === 0 ? .1 : 0) + Math.sin(x / 72 * Math.PI * 2) * .0;
    if (!band && (y > 30 && y < 40 || y > 130 && y < 140) && x % 36 > 16 && x % 36 < 22) return ramp(['#141820', '#283040'])(y % 10 < 3 ? .9 : .2, x, y);
    if (fbm(x * .1, y * .06, 9) > .68 && y > 150) v -= .2;   // grime at the foot
    return band ? B(v, x, y) : W(v, x, y); });
  return P.done();
}
function seaweedRock(w, h, s) {   // dark wet rock with a green-brown weed line
  const P = new PX(w, h), R = ramp(['#14161c', '#22252e', '#33363f', '#474a52', '#5f6168']), Wd = ramp(['#1a1e10', '#2e3418', '#454c22']);
  P.fill((x, y) => { const n = fbm(x * .07, y * .09, s, 5); const cr = Math.abs(fbm(x * .04 + 3, y * .05, s + 2, 3) - .5);
    if (y > h * .78 + (fbm(x * .1, 0, s) - .5) * 10) return Wd(.3 + n * .7, x, y);
    let v = .2 + n * .8; if (cr < .03) v *= .35; return R(v, x, y); });
  return P.done();
}
function paperCanvas(lines, o = {}) {   // open notebook pages (pixel): lines of "writing"
  const P = new PX(64, 40), Pp = ramp(['#9a8a66', '#cdbd94', '#ebe0bf', '#f6eed6']), Ink = ramp(['#1a1a2a', '#2a2a44']);
  P.fill((x, y) => { if (x === 31 || x === 32) return Pp(.2, x, y); let v = .75 - Math.abs(x - 32) / 32 * .25 + (h2(x, y, 3) - .5) * .1; return Pp(v, x, y); });
  for (let l = 0; l < lines; l++) { const y = 6 + l * 4, R = mulberry(l + 3); for (const x0 of [4, 36]) { let x = x0; const end = x0 + 22 - (l === lines - 1 ? 9 : R() * 5 | 0); while (x < end) { const wl = 2 + R() * 4 | 0; for (let i = 0; i < wl && x < end; i++, x++) P.set(x, y + (R() < .2 ? -1 : 0), Ink(.5, x, y)); x += 1; } } }
  P.rect(0, 0, 64, 1, Pp(.1, 0, 0)); P.rect(0, 39, 64, 1, Pp(.1, 0, 0));
  return P.done();
}
function photoCanvas() {   // Henrik: navy cap, grey beard, navy sweater; faded sepia, in a dark wooden frame
  const P = new PX(20, 26), Sep = ramp(['#3a2e22', '#6a5640', '#9a8466', '#c8b48e', '#e8dab8']), Fr = ramp(['#1a100a', '#3a2414', '#5a3a1e']);
  P.fill((x, y) => { if (x < 2 || y < 2 || x > 17 || y > 23) return Fr(x === 0 || y === 0 ? .9 : .4, x, y); return Sep(.62 + (h2(x, y, 5) - .5) * .1 - y * .004, x, y); });
  const s = (x, y, v) => P.set(x, y, Sep(v, x, y));
  for (let y = 5; y < 8; y++) for (let x = 6; x < 14; x++) s(x, y, .12);             // cap
  for (let x = 5; x < 15; x++) s(x, 8, .2);                                          // brim
  for (let y = 9; y < 14; y++) for (let x = 7; x < 13; x++) s(x, y, .75);            // face
  s(8, 10, .1); s(11, 10, .1);                                                       // eyes
  for (let y = 12; y < 17; y++) for (let x = 6 + (y > 14 ? 1 : 0); x < 14 - (y > 14 ? 1 : 0); x++) s(x, y, .95);   // beard
  for (let y = 17; y < 24; y++) for (let x = 3; x < 17; x++) s(x, y, .2 + ((x + y) % 3 ? 0 : .06)); // sweater
  for (let y = 17; y < 19; y++) for (let x = 7; x < 13; x++) s(x, y, .3);
  return P.done();
}
function lensCanvas(lit) {
  const P = new PX(48, 40), G = ramp(lit ? ['#7a4a14', '#d89a3a', '#ffd884', '#fff8e0'] : ['#102028', '#1e3440', '#30505c', '#4e747c', '#8cb0b2']);
  P.fill((x, y) => { const band = y % 5, mid = y > 16 && y < 24; let v = .35 + (band === 1 ? .45 : band === 0 ? -.2 : 0) + (mid ? .15 : 0) + (x % 12 === 0 ? -.3 : 0) + (h2(x >> 1, y, 3) - .5) * .12; return G(v, x, y); });
  return P.done();
}

export function buildSets() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#8e98a6', .012);
  const MM = mats();
  const isle = new THREE.Group(), lampG = new THREE.Group(), hutG = new THREE.Group();
  scene.add(isle, lampG, hutG);

  // ═══════════════ ISLAND ═══════════════
  const SK = sky({ top: '#4a5468', mid: '#7a8496', hor: '#c4c0ba', moonI: 0 }); isle.add(SK.mesh);
  const ST = stars(500, 4); isle.add(ST);
  const rockM = mat(seaweedRock(128, 128, 3)), grassM = mat(ground(128, 128, { seed: 5, grass: ['#1a2418', '#2a3a24', '#3e5232', '#56683e', '#70804c'], dirt: ['#2a241c', '#40362a', '#5a4c3a', '#76664e'], mask: (u, v) => .62 }));
  // rock mass: irregular low cylinder, top grassy plateau
  { const g = new THREE.CylinderGeometry(11, 15, 6, 28, 4); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + y * .2, 3) - .5) * .5; if (y < 2.9) { p.setX(i, x * k); p.setZ(i, z * k * .8); } else { p.setZ(i, z * .8); } }
    g.translate(0, -3.2, 0); isle.add(mesh(g, rockM)); }
  { const g = new THREE.CylinderGeometry(10.6, 10.8, .4, 28, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2, 3) - .5) * .25; p.setX(i, x * k * .97); p.setZ(i, z * k * .78); }
    g.translate(0, -.2, 0); isle.add(mesh(g, grassM)); }
  // boulders along the shore
  { const R = mulberry(11); for (let i = 0; i < 34; i++) { const a = R() * Math.PI * 2; if (Math.abs(a - .35) < .2) continue; const r = 12 + R() * 3.5, m = mesh(new THREE.DodecahedronGeometry(1, 0), rockM); const sc = .5 + R() * 1.4; m.scale.set(sc * (1 + R()), sc * (.5 + R() * .5), sc); m.rotation.set(R() * 3, R() * 3, R() * 3); m.position.set(Math.cos(a) * r, -1.1 + R() * .6, Math.sin(a) * r * .8); isle.add(m); } }
  // lighthouse
  const TW = new THREE.Vector3(-3.2, 0, -2.6);
  const tower = new THREE.Group(); tower.position.copy(TW); isle.add(tower);
  const towerM = new THREE.MeshStandardMaterial({ map: texOf(towerCanvas()), roughness: .85 });
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.9, 12, 20), towerM); t.position.y = 6; t.castShadow = t.receiveShadow = true; tower.add(t);
    const base = box(4.4, .5, 4.4, MM.wall2); base.position.y = -.1; tower.add(base);
    const gal = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.6, .25, 20), new THREE.MeshStandardMaterial({ color: '#16161c', roughness: .6 })); gal.position.y = 12.1; gal.castShadow = true; tower.add(gal);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, .05), new THREE.MeshStandardMaterial({ color: '#16161c' })); p.position.set(Math.cos(a) * 1.95, 12.55, Math.sin(a) * 1.95); tower.add(p); }
    const rr = new THREE.Mesh(new THREE.TorusGeometry(1.95, .04, 6, 40), new THREE.MeshStandardMaterial({ color: '#16161c' })); rr.rotation.x = Math.PI / 2; rr.position.y = 12.9; tower.add(rr);
    const capM = new THREE.MeshStandardMaterial({ color: '#1e3a2c', roughness: .6, metalness: .2 });
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.2, 16), capM); cap.position.y = 14.65; cap.castShadow = true; tower.add(cap);
    const vane = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), capM); vane.position.y = 15.35; tower.add(vane);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.8, .06), new THREE.MeshStandardMaterial({ color: '#141418' })); m.position.set(Math.cos(a) * 1.15, 13.15, Math.sin(a) * 1.15); tower.add(m); } }
  const extLens = new THREE.MeshStandardMaterial({ color: '#202830', emissive: new THREE.Color('#ffe2a0'), emissiveIntensity: 0, roughness: .3 });
  { const l = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.75, 16), extLens); l.position.y = 13.15; tower.add(l); }
  const extGlow = glow('#ffe6b0', 7, 1.4); extGlow.position.set(TW.x, 13.2, TW.z); isle.add(extGlow);
  const extBeams = [0, 1].map(() => { const b = beamCard(160, 1.2, 26, '#fff0c8', { k: 0, fall: 1.1 }); isle.add(b); return b; });
  const beamL = new THREE.SpotLight('#ffe8b8', 0, 90, .16, .6, 1.2); beamL.position.set(TW.x, 13.2, TW.z); isle.add(beamL, beamL.target);
  // hut (keeper's cottage) next to the tower
  const hut = house({ x: 2.6, z: -1.2, w: 4.6, d: 3.6, h: 2.6, wall: 'wall2', roof: 'roof2', door: -.9, windows: [[1.2, 1.5]], chimney: true, ry: -.25 }); isle.add(hut);
  const hutWin = hut.userData.windows;
  // jetty: from the shore toward +x/+z
  const J0 = new THREE.Vector3(6.5, 0, 6.0), JD = new THREE.Vector3(1, 0, .55).normalize(), JL = 11;
  const jetty = new THREE.Group(); isle.add(jetty);
  { const ang = Math.atan2(JD.x, JD.z); jetty.position.copy(J0); jetty.rotation.y = ang;
    const deck = box(1.6, .14, JL, MM.plank); deck.position.set(0, -.2, JL / 2); jetty.add(deck);
    for (let z = .8; z < JL; z += 1.8) for (const x of [-.75, .75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.1, .11, 2.6, 6), MM.beam); p.position.set(x, -1.35, z); p.castShadow = true; jetty.add(p); }
    const boll = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .5, 8), new THREE.MeshStandardMaterial({ color: '#1e1e24', roughness: .5, metalness: .4 })); boll.position.set(.6, .1, JL - .5); boll.castShadow = true; jetty.add(boll);
    const cr = crate(.55); cr.position.set(-.45, -.13, 1.6); jetty.add(cr); const br = barrel(.24, .6); br.position.set(-.5, -.13, 2.4); jetty.add(br);
  }
  const jp = (z, x = 0) => J0.clone().addScaledVector(JD, z).add(new THREE.Vector3(JD.z, 0, -JD.x).multiplyScalar(-x));   // point on the jetty (z along, x across)
  const HP0 = jp(JL - 1.3, .15), BP0 = jp(JL - .5, -.6);
  // boat: cutter with a cabin
  const boat = new THREE.Group(); isle.add(boat);
  { const hullM = new THREE.MeshStandardMaterial({ color: '#1c3048', roughness: .7 }), cabM = new THREE.MeshStandardMaterial({ color: '#dcd6c8', roughness: .8 }), redM = new THREE.MeshStandardMaterial({ color: '#a8281e', roughness: .7 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.8, .8, 4.6), hullM); hull.position.y = .1; hull.castShadow = true; boat.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.4, 4), hullM); bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, .55); bow.position.set(0, .1, 2.95); boat.add(bow);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.84, .14, 4.64), redM); stripe.position.y = .42; boat.add(stripe);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 1.4), cabM); cab.position.set(0, 1.0, -.6); cab.castShadow = true; boat.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.35, .1, 1.55), redM); roof.position.set(0, 1.55, -.6); boat.add(roof);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2.4, 6), MM.beam.clone()); mast.position.set(0, 2.2, .6); boat.add(mast);
    const wl = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .05), new THREE.MeshStandardMaterial({ color: '#ffd890', emissive: '#ffc060', emissiveIntensity: .8 })); wl.position.set(0, 1.1, .11); boat.add(wl); }
  const wake = particles(160, (i, t, o) => { const per = 3.2, ph = ((t / per + h2(i, 1)) % 1); const bp = boat.position, dir = boatDir; const back = ph * 7; o.x = bp.x - dir.x * (2.5 + back) + (h2(i, 3) - .5) * (.4 + ph * 2.4); o.z = bp.z - dir.z * (2.5 + back) + (h2(i, 4) - .5) * (.4 + ph * 2.4); o.y = -.55; o.a = (1 - ph) * .5 * wakeK; o.s = .14; o.r = .9; o.g = .95; o.b = 1; }, { soft: 1, blend: THREE.NormalBlending });
  let wakeK = 1, boatDir = JD.clone(); isle.add(wake);
  // sea
  const SEA = sea(1200, { ppm: 4, deep: '#1c2836', shallow: '#3a4a5a', crest: '#8a9aaa' }); SEA.mesh.position.y = -.6; isle.add(SEA.mesh);
  const foam = particles(260, (i, t, o) => { const a = h2(i, 1) * Math.PI * 2, per = 2.4 + h2(i, 2) * 1.6, ph = ((t / per + h2(i, 3)) % 1), r = 13.6 + h2(i, 4) * 2.2 + ph * .8; o.x = Math.cos(a) * r; o.z = Math.sin(a) * r * .8; o.y = -.5 + Math.sin(ph * Math.PI) * .25; o.a = Math.sin(ph * Math.PI) * .7 * foamK; o.s = .16 + h2(i, 5) * .12; o.r = .9; o.g = .95; o.b = 1; }, { soft: 1, blend: THREE.NormalBlending });
  let foamK = 1; isle.add(foam);
  // grass tufts
  const tufts = [];
  { const R = mulberry(17); const G = ramp(['#1a2416', '#2c3c22', '#44582e', '#5e7238']);
    const tx = [0, 1, 2].map(s => { const P = new PX(14, 10), r = mulberry(s + 40); for (let b = 0; b < 8; b++) { let x = 2 + r() * 10; const lean = (r() - .3) * .5, hgt = 4 + r() * 6; for (let y = 0; y < hgt; y++) { P.set(Math.round(x), 9 - y, G(.2 + y / hgt * .75, b, y)); x += lean; } } return texOf(P.done()); });
    for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 9.5, x = Math.cos(a) * r, z = Math.sin(a) * r * .78; if (Math.hypot(x - TW.x, z - TW.z) < 2.6 || Math.hypot(x - 2.6, z + 1.2) < 3.2) continue; const g = billboard(tx[i % 3], .6, .43, { shadow: false }); g.position.set(x, 0, z); isle.add(g); tufts.push({ g, ph: R() * 6 }); } }
  // flying gulls far away (two specks) — and Käpt'n
  const gull = makeGull(); isle.add(gull.root);
  const hero = makeHero(); isle.add(hero.root);
  // lights
  const hemi = new THREE.HemisphereLight('#c4ccd8', '#3a3a3a', 1.1); isle.add(hemi);
  const sun = new THREE.DirectionalLight('#e6e2da', 1.2); sun.position.set(-30, 40, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); sun.shadow.bias = -.0008; isle.add(sun, sun.target);
  const fillI = new THREE.PointLight('#d6dcff', 0, 9, 2); isle.add(fillI);
  const winL = new THREE.PointLight('#ffb460', 0, 7, 2); winL.position.set(3.6, 1.5, .9); isle.add(winL);
  const mist = particles(90, (i, t, o) => { o.x = ((h2(i, 1) * 90 + t * (.6 + h2(i, 2) * .8)) % 90) - 45; o.z = (h2(i, 3) - .5) * 70; o.y = .4 + h2(i, 4) * 5; o.a = .16 * mistK; o.s = 10 + h2(i, 5) * 8; o.r = .85; o.g = .88; o.b = .92; }, { soft: 1, blend: THREE.NormalBlending });
  let mistK = 1; isle.add(mist);


  // —— Tag 1 additions on the island: Jens + suitcase on the boat, two seals, the oil shed, a far ship at night ——
  const jens = makeJens(); boat.add(jens.root); jens.root.position.set(-.5, .5, -1.85); jens.shadowBlob.visible = false;
  const suitcase = new THREE.Group(); boat.add(suitcase); suitcase.position.set(.5, .5, -1.8);
  { const cm = new THREE.MeshStandardMaterial({ color: '#6a3e1c', roughness: .7 }), bm = new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: .6 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .42, .22).translate(0, .21, 0), cm); b.castShadow = true; suitcase.add(b);
    for (const x of [-.18, .18]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.04, .43, .23).translate(0, .21, 0), bm); s.position.x = x; suitcase.add(s); }
    const h = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 4, 10, Math.PI), bm); h.position.y = .43; suitcase.add(h); }
  const sealRockP = new THREE.Vector3(Math.cos(2.35) * 12.2, -.75, Math.sin(2.35) * 12.2 * .8);
  { const r = mesh(new THREE.DodecahedronGeometry(1, 0), rockM); r.scale.set(2.2, .45, 1.3); r.position.copy(sealRockP); isle.add(r); }
  const seals = [0, 1].map(i => { const sl = makeSeal(); isle.add(sl.root); sl.root.position.copy(sealRockP).add(new THREE.Vector3(i ? .6 : -.7, .42, i ? .35 : -.2)); return sl; });
  const shed = house({ x: -.6, z: 4.2, w: 2.2, d: 1.6, h: 1.5, wall: 'wall3', roof: 'roof3', door: .35, windows: [], chimney: false, ry: .5 }); isle.add(shed);
  { const d1 = barrel(.22, .55); d1.position.set(.9, 0, 4.9); isle.add(d1); const d2 = barrel(.22, .55); d2.position.set(1.35, 0, 4.6); isle.add(d2); }
  const shipG = glow('#fff2d0', 1.6, 1.4), shipR = glow('#ff5040', .9, 1.2);
  for (const g of [shipG, shipR]) { g.material.depthTest = false; g.renderOrder = 9; isle.add(g); }
  shipG.position.set(70, 1.2, 90); shipR.position.set(70.8, .4, 90);

  // ═══════════════ LANTERN ROOM (top-down) ═══════════════
  const LP = new THREE.Vector3(400, 0, 0); lampG.position.copy(LP);
  const floorM = mat((() => { const P = new PX(96, 96), R = ramp(['#16141a', '#24222a', '#34313a', '#46434c', '#5a5660']); P.fill((x, y) => { const r = Math.hypot(x - 48, y - 48), ring = Math.floor(r / 8), a = Math.atan2(y - 48, x - 48), sp = Math.floor((a + Math.PI) / (Math.PI * 2) * (6 + ring * 4)); let v = .45 + h2(ring, sp, 3) * .25 + (fbm(x * .2, y * .2, 4) - .5) * .2; if (r % 8 < 1) v = .1; return R(v, x, y); }); return P.done(); })());
  const lfloor = mesh(new THREE.CylinderGeometry(3.4, 3.4, .3, 40).translate(0, -.15, 0), floorM); lampG.add(lfloor);
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.6, 30, 30), towerM); t.position.y = -15.3; t.receiveShadow = true; lampG.add(t); }
  const iron = new THREE.MeshStandardMaterial({ color: '#1a1a20', roughness: .45, metalness: .6 });
  const brass = new THREE.MeshStandardMaterial({ color: '#8a6a2a', roughness: .35, metalness: .75 });
  // outer railing (gallery) + glazing mullions + low wall
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, p = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.0, .06), iron); p.position.set(Math.cos(a) * 3.3, .5, Math.sin(a) * 3.3); p.castShadow = true; lampG.add(p); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(3.3, .045, 6, 60), iron); r.rotation.x = Math.PI / 2; r.position.y = 1.0; lampG.add(r); }
  const RR = 2.1;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(.09, 2.4, .09), iron); m.position.set(Math.cos(a) * RR, 1.2, Math.sin(a) * RR); m.castShadow = true; lampG.add(m); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(RR, .06, 6, 40), iron); r.rotation.x = Math.PI / 2; r.position.y = .45; lampG.add(r); const w = new THREE.Mesh(new THREE.CylinderGeometry(RR + .05, RR + .05, .45, 40, 1, true), mat(woodPlanks(64, 64, { pw: 64, seed: 9, nails: false, cols: ['#121216', '#1e1e24', '#2a2a32'] }))); w.position.y = .22; w.material.side = THREE.DoubleSide; lampG.add(w); }
  // the lamp: pedestal + rotating lens with opaque brass frame bars (the bars throw the sweeping shadows)
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(.45, .6, .7, 16), brass); ped.position.y = .35; ped.castShadow = true; lampG.add(ped);
  const lensOff = texOf(lensCanvas(false)), lensOn = texOf(lensCanvas(true));
  const lensM = new THREE.MeshStandardMaterial({ map: lensOff, emissiveMap: lensOn, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: .5, transparent: true, opacity: .55, depthWrite: false });
  const rot = new THREE.Group(); rot.position.y = 1.3; lampG.add(rot);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.3, 24, 1, true), lensM); rot.add(lens);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.36, .16), brass); b.position.set(Math.cos(a) * .78, 0, Math.sin(a) * .78); b.castShadow = true; rot.add(b); }
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .78, .22, 20), brass); c.position.y = .76; c.castShadow = true; rot.add(c); }
  const wickFire = fire(.32, { seed: 2, i: 3.4 }); wickFire.position.set(0, .95, 0); lampG.add(wickFire);
  const lampL = new THREE.PointLight('#ffe2a8', 0, 26, 1.4); lampL.position.set(0, 1.3, 0); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.004; lampL.shadow.camera.near = .2; lampG.add(lampL);
  const lampGlow = glow('#ffe8b4', 3.2, 1.2); lampGlow.position.set(0, 1.3, 0); lampG.add(lampGlow);
  const lHemi = new THREE.HemisphereLight('#8a7ea8', '#2a1c24', .7); lampG.add(lHemi);
  const dusk = new THREE.DirectionalLight('#ff9a6a', .9); dusk.position.set(-20, 14, 10); dusk.castShadow = true; dusk.shadow.mapSize.set(1024, 1024); Object.assign(dusk.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 60 }); lampG.add(dusk, dusk.target);
  const matchL = new THREE.PointLight('#ffb050', 0, 5, 2); lampG.add(matchL);
  const matchG = glow('#ffc070', .5, 1); lampG.add(matchG);
  const SK2 = sky({ top: '#2a2a5a', mid: '#7a4a6a', hor: '#f09a6a', moonI: 0 }); lampG.add(SK2.mesh);
  const SEA2 = sea(1400, { ppm: 3, deep: '#1a1a34', shallow: '#2e2840', crest: '#6a5068' }); SEA2.mesh.position.y = -34; lampG.add(SEA2.mesh);
  const hero2 = makeHero(); lampG.add(hero2.root);
  const motes = particles(70, (i, t, o) => { o.x = (h2(i, 1) - .5) * 4; o.z = (h2(i, 2) - .5) * 4; o.y = .2 + ((h2(i, 3) * 2.2 + t * .08) % 2.2); o.a = .35 * moteK; o.s = .025; o.r = 1.4; o.g = 1.1; o.b = .7; }, { soft: 1 });
  let moteK = 0; lampG.add(motes);

  // ═══════════════ HUT INTERIOR ═══════════════
  const HP = new THREE.Vector3(-400, 0, 0); hutG.position.copy(HP);
  const hFloor = box(6, .2, 5, MM.plank); hFloor.position.y = -.2; hutG.add(hFloor);
  const wallM = MM.wall2;
  const backW = box(6, 3, .2, wallM); backW.position.set(0, 0, -2.4); hutG.add(backW);
  const leftW = box(.2, 3, 5, wallM); leftW.position.set(-2.9, 0, 0); hutG.add(leftW);
  const rightW = box(.2, 3, 5, wallM); rightW.position.set(2.9, 0, 0); hutG.add(rightW);
  const beamX = box(6, .2, .25, MM.beam); beamX.position.set(0, 2.75, -1); hutG.add(beamX);
  // window in the back wall (fog light)
  const winQ = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), new THREE.MeshBasicMaterial({ color: '#9aaabc', fog: false })); winQ.position.set(1.5, 1.65, -2.28); hutG.add(winQ);
  { for (const [w, h, x, y] of [[1.1, .08, 1.5, 2.2], [1.1, .08, 1.5, 1.1], [.08, 1.2, .97, 1.65], [.08, 1.2, 2.03, 1.65], [.06, 1.1, 1.5, 1.65], [1.0, .06, 1.5, 1.65]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), MM.beam); b.position.set(x, y, -2.25); hutG.add(b); } }
  const winLight = new THREE.SpotLight('#a8b8d0', 6, 12, .6, .7, 1.2); winLight.position.set(1.5, 1.8, -2.0); winLight.target.position.set(.4, 0, .8); winLight.castShadow = true; winLight.shadow.mapSize.set(1024, 1024); hutG.add(winLight, winLight.target);
  // table + chair + shelf + stove
  const table = new THREE.Group(); table.position.set(-.3, 0, -.6); hutG.add(table);
  { const top = box(1.8, .08, 1.0, MM.plankDark); top.position.y = .82; table.add(top); for (const [x, z] of [[-.8, -.42], [.8, -.42], [-.8, .42], [.8, .42]]) { const l = box(.08, .82, .08, MM.beam); l.position.set(x, 0, z); table.add(l); } }
  { const ch = box(.5, .45, .5, MM.plankDark); ch.position.set(-1.5, 0, -.2); hutG.add(ch); const bk = box(.5, .6, .06, MM.plankDark); bk.position.set(-1.5, .45, -.45); hutG.add(bk); }
  { const sh = box(1.4, .06, .3, MM.beam); sh.position.set(-1.4, 1.9, -2.2); hutG.add(sh); const R = mulberry(5); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.08 + R() * .06, .25 + R() * .1, .2), new THREE.MeshStandardMaterial({ color: ['#5a2a20', '#2a3a5a', '#4a4a2a', '#6a5030'][i % 4], roughness: .8 })); b.position.set(-2.0 + i * .15, 2.08, -2.2); hutG.add(b); } }
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, .9, 12), iron); st.position.set(2.2, .45, -1.7); st.castShadow = true; hutG.add(st); const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.2, 8), iron); pipe.position.set(2.2, 1.95, -1.7); hutG.add(pipe); }
  // oilskin coat on a hook, a coiled rope, a mug
  { const rope = new THREE.Mesh(new THREE.TorusGeometry(.28, .06, 6, 16), new THREE.MeshStandardMaterial({ color: '#8a7a54', roughness: 1 })); rope.rotation.x = Math.PI / 2; rope.position.set(2.2, .06, .8); hutG.add(rope); }
  { const mug = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .12, 10), new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: .6 })); mug.position.set(.35, .92, -.85); mug.castShadow = true; hutG.add(mug); }
  // notebook (open) on the table
  const book = new THREE.Group(); book.position.set(-.3, .87, -.45); book.rotation.y = .12; hutG.add(book);
  { const cov = box(.62, .03, .42, new THREE.MeshStandardMaterial({ color: '#3a2014', roughness: .7 }), { cast: false }); book.add(cov);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(.58, .38), new THREE.MeshStandardMaterial({ map: texOf(paperCanvas(8)), roughness: .9 })); pg.rotation.x = -Math.PI / 2; pg.position.y = .036; book.add(pg); }
  // candle
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(.04, .045, .22, 10), new THREE.MeshStandardMaterial({ color: '#efe6cc', roughness: .6 })); candle.position.set(.25, .97, -.6); hutG.add(candle);
  const cFire = fire(.14, { seed: 4, i: 3.2 }); cFire.position.set(.25, 1.08, -.6); hutG.add(cFire);
  const cL = new THREE.PointLight('#ffb25a', 3.2, 6, 1.8); cL.castShadow = true; cL.shadow.mapSize.set(1024, 1024); cL.shadow.bias = -.004; cL.shadow.camera.near = .05; hutG.add(cL);
  const cG = glow('#ffc070', .55, 1.1); cG.position.set(.25, 1.13, -.6); hutG.add(cG);
  // Henrik's photo on the back wall
  const photo = billboard(texOf(photoCanvas()), .4, .52, { shadow: false, receive: true }); photo.position.set(-.6, 1.55, -2.28); hutG.add(photo);
  const hHemi = new THREE.HemisphereLight('#6a7890', '#2a2018', .55); hutG.add(hHemi);
  const hFill = new THREE.PointLight('#c8d0ff', 1.0, 6, 2); hutG.add(hFill);
  const hero3 = makeHero(); hutG.add(hero3.root);
  const dust = particles(60, (i, t, o) => { const ph = (t * .05 + h2(i, 1)) % 1; o.x = .9 + (h2(i, 2) - .5) * 1.4 - ph * .9; o.y = .3 + h2(i, 3) * 1.9; o.z = -1.6 + ph * 2.2; o.a = .35; o.s = .014; o.r = .9; o.g = .95; o.b = 1.1; }, { soft: 1 });
  hutG.add(dust);


  // ═══════════════ SPIRAL STAIRS (cutaway, sunset through slit windows) ═══════════════
  const stG = new THREE.Group(); const SP = new THREE.Vector3(0, 0, 400); stG.position.copy(SP); scene.add(stG);
  const STEP_H = .19, STEP_A = Math.PI / 12, NST = 132;
  const stepM = mat(woodPlanks(32, 32, { pw: 8, seed: 21, nails: false, cols: ['#2a1a12', '#40281a', '#5a3a24', '#74502e'] }));
  const stoneM = mat(plaster(96, 96, { seed: 31, wall: ['#4a4a52', '#5e5e66', '#76767e', '#8e8e94'], beams: [] }));
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(2.05, .1, .62).translate(1.27, 0, 0), stepM, NST); steps.castShadow = steps.receiveShadow = true;
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < NST; i++) { q.setFromAxisAngle(up, -i * STEP_A); m4.compose(new THREE.Vector3(0, i * STEP_H, 0), q, new THREE.Vector3(1, 1, 1)); steps.setMatrixAt(i, m4); } }
  stG.add(steps);
  const col = mesh(new THREE.CylinderGeometry(.24, .24, NST * STEP_H + 4, 12).translate(0, NST * STEP_H / 2, 0), stoneM); stG.add(col);
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => { const a = -i * STEP_A * NST / 79; return new THREE.Vector3(Math.cos(a) * 2.25, .9 + i * STEP_H * NST / 79, -Math.sin(a) * 2.25); })), 400, .025, 4), iron); stG.add(rail);
  const wallG = new THREE.Group(); stG.add(wallG);   // the cut wall turns to stay open toward the camera (never seen moving)
  const twall = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, NST * STEP_H + 6, 32, 1, true, Math.PI * .35, Math.PI * 1.3), stoneM); twall.material = stoneM.clone(); twall.material.side = THREE.DoubleSide; twall.position.y = NST * STEP_H / 2; twall.receiveShadow = true; wallG.add(twall);
  const slitM = new THREE.MeshBasicMaterial({ color: '#ffb070', fog: false });
  const slits = []; for (let i = 0; i < 9; i++) { const a = Math.PI + (i % 3 - 1) * .4, q = new THREE.Mesh(new THREE.PlaneGeometry(.3, .9), slitM); q.position.set(Math.cos(a) * 2.42, 2.2 + i * 2.8, Math.sin(a) * 2.42); q.lookAt(0, q.position.y, 0); wallG.add(q); slits.push(q); }
  const stHemi = new THREE.HemisphereLight('#c09080', '#2a1a1a', .9); stG.add(stHemi);
  const stSun = new THREE.DirectionalLight('#ff9a5a', 2.2); stSun.castShadow = true; stSun.shadow.mapSize.set(1024, 1024); Object.assign(stSun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 }); stG.add(stSun, stSun.target);
  const stFill = new THREE.PointLight('#ffd8b0', 2.2, 7, 2); stG.add(stFill);
  const hero4 = makeHero(); stG.add(hero4.root);
  const gull4 = makeGull(); stG.add(gull4.root); gull4.shadowBlob.visible = false;
  const stDust = particles(80, (i, t, o) => { o.x = (h2(i, 1) - .5) * 4; o.z = (h2(i, 2) - .5) * 4; o.y = stY + (h2(i, 3) - .3) * 5 + Math.sin(t * .3 + i) * .2; o.a = .3; o.s = .02; o.r = 1.3; o.g = 1.0; o.b = .7; }, { soft: 1 });
  let stY = 0; stG.add(stDust);
  const helix = (st, r = 1.3) => { const a = -st * STEP_A - STEP_A * .5; return new THREE.Vector3(Math.cos(a) * r, st * STEP_H + .05, -Math.sin(a) * r); };
  // ═══════════════ boat path, places, cameras ═══════════════
  const dockP = jp(JL - 2.3, -1.95); dockP.y = -.55;
  const SIDE = jp(0, -1).sub(jp(0, 0)).normalize();          // from the jetty toward the boat's side
  const bowIn = Math.atan2(-JD.x, -JD.z);                      // bow pointing at the shore
  const LAND = jp(JL - 1.7, .3); LAND.y = -.06;                // where the hero lands on the jetty
  const SITP = jp(JL - .35, .35); SITP.y = -.5;                // sitting on the jetty end, legs over the edge
  function boatAt(t) {
    const p = dockP.clone(); let ry = bowIn;
    if (t < S.dock.a) { const k = 1 - eo(seg(t, S.boat.a - 3, S.dock.a)); p.addScaledVector(JD, k * 52).addScaledVector(SIDE, k * k * 14); ry = bowIn + k * .35; }
    else if (t > T.boatGo) { const u = t - T.boatGo, d = u < 2 ? u * u * .55 : 2.2 + (u - 2) * 2.2; p.addScaledVector(JD, d).addScaledVector(SIDE, ss(seg(u, 1, 5)) * 2); ry = bowIn + ss(seg(t, T.boatGo + 1, T.boatGo + 4.5)) * Math.PI; }
    return { p, ry };
  }
  const tk = (a, keys) => track(keys.map(([x, v]) => [a + x, v]));
  const camBoat = tk(S.boat.a, [[0, [52, 30, 58]], [S.boat.b - S.boat.a, [33, 15, 34]]]), lookBoat = tk(S.boat.a, [[0, [34, 0, 24]], [S.boat.b - S.boat.a, [15, .2, 9]]]);
  const DC = dockP.clone().addScaledVector(SIDE, 10).addScaledVector(JD, 5.5);
  const camDock = tk(S.dock.a, [[0, [DC.x, 6.6, DC.z]], [S.dock.b - S.dock.a, [DC.x + JD.x * 2.5 + SIDE.x, 6.0, DC.z + JD.z * 2.5 + SIDE.z]]]);
  const SEALP = sealRockP.clone(), SHEDP = new THREE.Vector3(-.6, .5, 4.2), BOLL = BP0.clone();
  const lookIsle = tk(S.isle.a, [[0, [SEALP.x, 0, SEALP.z]], [T.robben + .6 - S.isle.a, [SEALP.x + 1, 0, SEALP.z]], [T.schuppen + .5 - S.isle.a, [SHEDP.x, 0, SHEDP.z]], [T.moewe + .6 - S.isle.a, [BOLL.x - 1, 0, BOLL.z]], [S.isle.b - S.isle.a, [BOLL.x, 0, BOLL.z]]]);
  const camNight = tk(S.night.a, [[0, [40, 16, 46]], [S.night.b - S.night.a, [33, 14, 39]]]), lookNight = tk(S.night.a, [[0, [-2, 6, -2]], [S.night.b - S.night.a, [-2, 7, -2]]]);
  const camHut = tk(S.hut.a, [[0, [1.9, 2.6, 3.4]], [S.hut.b - S.hut.a, [1.25, 2.25, 2.6]]]);
  const lookHut = track([[S.hut.a, [-.4, 1.2, -1.6]], [T.photo + 2.5, [-.4, 1.15, -1.5]], [T.book + .6, [-.2, .9, -.5]], [S.hut.b, [-.25, .9, -.5]]]);
  const camHut2 = tk(S.hut2.a, [[0, [.6, 3.2, 1.1]], [S.hut2.b - S.hut2.a, [.4, 2.85, .7]]]);
  const camHut3 = tk(S.hut3.a, [[0, [2.3, 2.1, 1.4]], [S.hut3.b - S.hut3.a, [1.8, 1.85, 1.0]]]);
  const stStep = t => { const lt = t - S.stairs.a, ls = T.snatch - S.stairs.a; return 3 + Math.min(lt, ls) * 4.4; };

  function update(t, shot, cam, post, renderer) {
    const V = post.vig.uniforms, id = shot.id;
    const ISLE = ['boat', 'dock', 'isle', 'sit', 'night'].includes(id), HUT = ['hut', 'hut2', 'hut3'].includes(id);
    isle.visible = ISLE; lampG.visible = id === 'lamp'; hutG.visible = HUT; stG.visible = id === 'stairs';
    let focusTarget = null, tiltC = null, heroR = hero;
    if (ISLE) {
      const night = id === 'night';
      if (!night) {
        scene.fog.color.set('#929cab'); scene.fog.density = id === 'boat' || id === 'isle' ? .0095 : .014;
        SK.u.top.value.set('#56607a'); SK.u.mid.value.set('#8a94a6'); SK.u.hor.value.set('#cdc8c0'); SK.u.k.value = 1; ST.visible = false;
        hemi.intensity = 1.15; hemi.color.set('#c8d0dc'); sun.intensity = 1.0; sun.color.set('#f0e6d8');
        SEA.u.deep.value.set('#26323f'); SEA.u.shallow.value.set('#3e4c5e'); SEA.u.crest.value.set('#6c7a8a'); SEA.u.bright.value = 1;
        extLens.emissiveIntensity = 0; extGlow.visible = false; extBeams.forEach(b => b.visible = false); beamL.intensity = 0;
        winL.intensity = 0; hutWin.forEach(w => w.material.emissiveIntensity = .3);
        mistK = 1; foamK = 1; renderer.toneMappingExposure = 1.05; V.warm.value = -.18; V.sat.value = .82; V.amt.value = .5;
        shipG.visible = shipR.visible = false;
      } else {
        scene.fog.color.set('#141c2c'); scene.fog.density = .011;
        SK.u.top.value.set('#04060e'); SK.u.mid.value.set('#0e1628'); SK.u.hor.value.set('#22304a'); SK.u.k.value = 1; ST.visible = true; ST.material.uniforms.t.value = t;
        hemi.intensity = .55; hemi.color.set('#6a7aa0'); sun.intensity = .35; sun.color.set('#8a9ad0');
        SEA.u.deep.value.set('#050a16'); SEA.u.shallow.value.set('#0e1c30'); SEA.u.crest.value.set('#3a5478'); SEA.u.bright.value = 1;
        extLens.emissiveIntensity = 2.4; extGlow.visible = true; extGlow.material.opacity = .85;
        winL.intensity = 2.2 * flick(t, 2); hutWin.forEach(w => w.material.emissiveIntensity = 2.6);
        mistK = .5; foamK = .5; renderer.toneMappingExposure = 1.2; V.warm.value = .05; V.sat.value = 1.0; V.amt.value = .7;
        shipG.visible = shipR.visible = true; shipG.material.opacity = .9; shipR.material.opacity = Math.floor(t * 1.2) % 2 ? .9 : .15;
      }
      // boat
      const B = boatAt(t); boat.position.copy(B.p); boat.position.y = -.55 + Math.sin(t * 1.7) * .05; boat.rotation.y = B.ry; boat.rotation.z = Math.sin(t * 1.3) * .035;
      boat.visible = !night && id !== 'isle' && id !== 'sit'; boatDir.set(Math.sin(B.ry), 0, Math.cos(B.ry));
      const moving = id === 'boat' || (id === 'dock' && t > T.boatGo);
      wakeK = moving ? 1 : 0; wake.userData.update(t); boat.updateMatrixWorld();
      // Jens at the stern; talks during his line, points at the tower on "mach das Licht an"
      const jl = t - VT.j01, talking = jl > 0 && jl < 6.4 && !(jl > 2.5 && jl < 3.2) && !(jl > 5.2 && jl < 5.5);
      jens.frame(jl > 3.3 && jl < 5.2 ? (Math.floor(t * 7) % 2 ? 'point' : 'point0') : talking ? (Math.floor(t * 7) % 2 ? 'talk' : 'stand') : (t % 3.1 < .12 ? 'blink' : 'stand'));
      jens.face(cam, true); jens.root.rotation.y -= boat.rotation.y;   // child of the boat: undo the parent's turn
      // hero: on the bow → jumps onto the jetty → watches the boat (and the suitcase) go
      const bowW = boat.localToWorld(new THREE.Vector3(.1, .5, 1.5)); let hp, hf = 'pocket', flip = false;
      if (id === 'boat' || (id === 'dock' && t < T.jump)) { hp = bowW; hf = Math.floor(t * 1.5) % 2 ? 'pocket1' : 'pocket'; if (id === 'dock') hf = 'look'; }
      else if (id === 'dock' && t < T.land) { const k = seg(t, T.jump, T.land); hp = bowW.clone().lerp(LAND, k); hp.y += Math.sin(k * Math.PI) * .7; hf = 'jump'; }
      else if (id === 'sit') { hp = SITP.clone(); hf = Math.floor(t * 1.1) % 2 ? 'sitPhone1' : 'sitPhone'; if (t > VT.e06 + 2.5 && t < VT.e06 + 4.6) hf = Math.floor(t * 1.1) % 2 ? 'sit1' : 'sit'; }
      else { hp = LAND.clone(); hf = Math.floor(t * 1.4) % 2 ? 'pocket1' : 'pocket';
        if (id === 'dock' && t < T.land + .35) hf = 'jump';
        if (id === 'dock' && t > T.koffer - .15 && t < T.koffer + 1.3) hf = 'up';
        if (id === 'dock' && t > T.koffer + 1.3) hf = 'blink';
        if (id === 'dock' && t > T.koffer + 1.45) hf = 'pocket';
        if (id === 'isle' && t > T.screech && t < T.screech + .2) hf = 'blink'; }
      hero.root.position.copy(hp); hero.frame(hf); hero.root.visible = !night; hero.shadowBlob.visible = id !== 'sit';
      if (id === 'dock') flip = (cam.position.clone().sub(hp).cross(new THREE.Vector3(0, 1, 0)).dot(boat.position.clone().sub(hp)) > 0);
      hero.face(cam, flip);
      // seals
      seals.forEach((s, i) => { s.frame((t > T.robben - .2 + i * .3 && t < T.robben + 1.6 + i * .3) || Math.floor(t * .4 + i) % 3 === 0 ? 'up' : 'lie'); s.face(cam, i === 1); s.root.visible = !night; });
      // Käpt'n: flies in and lands on the bollard, screeches; stays there for the sit shot
      const bpos = BP0.clone(); bpos.y = .36; let gf = 'stand';
      const fly = ss(seg(t, T.gullLand - 1.6, T.gullLand)), from = bpos.clone().add(new THREE.Vector3(-5, 5, -4));
      gull.root.position.copy(id === 'isle' ? from.lerp(bpos, fly) : bpos); if (id === 'isle') gull.root.position.y += Math.sin(fly * Math.PI) * .6;
      if (id === 'isle' && t < T.gullLand) gf = Math.floor(t * 9) % 2 ? 'f1' : 'f2';
      else if (t > T.screech && t < T.screech + .7) gf = Math.floor(t * 10) % 2 ? 'scream' : 'stand2';
      else if (id === 'sit' && t > VT.e06 + 1.0 && t < VT.e06 + 1.5) gf = 'scream';
      gull.frame(gf); gull.face(cam, true); gull.root.visible = (id === 'isle' && t > T.gullLand - 1.6) || id === 'sit';
      gull.shadowBlob.visible = id === 'sit' || t > T.gullLand;
      // cameras
      if (id === 'boat') { const k = ss(seg(t, S.boat.a, S.boat.b)), lk = boat.position.clone().lerp(new THREE.Vector3(2, 0, 2), .3); lk.y = 5.5 - k * 1.5;
        cam.position.copy(lk).add(new THREE.Vector3(lerp(22, 12, k), lerp(22, 12, k), lerp(30, 18, k))); cam.fov = 34; cam.lookAt(lk); focusTarget = boat.position.clone().setY(.6); tiltC = null; heroR = hero; }
      if (id === 'dock') { cam.position.copy(V3(camDock(t))); cam.fov = 32; const lk = dockP.clone().addScaledVector(JD, -.6).lerp(LAND, .4).setY(.45); const bl = boat.position.clone().setY(.4); lk.lerp(bl, .35 * ss(seg(t, T.boatGo, T.boatGo + 3))); cam.lookAt(lk); focusTarget = (t < T.land ? jens.root.getWorldPosition(new THREE.Vector3()) : LAND.clone()).setY(.7); }
      if (id === 'isle') { const lk = V3(lookIsle(t)), push = ss(seg(t, S.isle.a, S.isle.b)); cam.position.copy(lk).add(new THREE.Vector3(7 - push * 1.5, 25 - push * 4, 29 - push * 4)); cam.fov = 32; cam.lookAt(lk); focusTarget = lk.clone().setY(.4); tiltC = .45; }
      if (id === 'sit') { const k = eio(seg(t, S.sit.a, S.sit.b)), away = SIDE.clone().negate();
        const c0 = SITP.clone().addScaledVector(away, 7.5).addScaledVector(JD, -2.6).setY(4.4), c1 = SITP.clone().addScaledVector(away, 3.6).addScaledVector(JD, -1.6).setY(1.55);
        cam.position.copy(c0.lerp(c1, k)); cam.fov = lerp(32, 28, k); const lk = SITP.clone().setY(.15).lerp(bpos, .25); cam.lookAt(lk); focusTarget = SITP.clone().setY(.2); }
      if (night) { cam.position.copy(V3(camNight(t))); cam.fov = 38; cam.lookAt(V3(lookNight(t))); focusTarget = new THREE.Vector3(TW.x, 8, TW.z); tiltC = .52; }
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      tufts.forEach(g => { g.g.rotation.set(0, Math.atan2(cam.position.x - g.g.position.x, cam.position.z - g.g.position.z), .12 * Math.sin(t * 2.6 + g.ph) + .08); });
      mist.userData.update(t); foam.userData.update(t);
      SEA.u.t.value = t; SEA.u.camPos.value.copy(cam.position); SEA.u.fogColor.value.copy(scene.fog.color); SEA.u.fogDensity.value = scene.fog.density * .7;
      if (night) {
        const ang = .9 + (t - S.night.a) * .55, o = new THREE.Vector3(TW.x, 13.2, TW.z);
        extBeams.forEach((bm, i) => { const a = ang + i * Math.PI, dir = new THREE.Vector3(Math.cos(a), -.04, Math.sin(a)); const side = bm.userData.aim(o, dir, cam); bm.visible = true; bm.material.uniforms.k.value = .75 * Math.pow(side, 1.4); bm.material.uniforms.t.value = t; });
        beamL.intensity = 260; beamL.target.position.set(o.x + Math.cos(ang) * 40, 0, o.z + Math.sin(ang) * 40);
        SEA.setLights([{ p: o, c: new THREE.Color('#fff0c8'), i: 1.4 }]);
      } else SEA.setLights([]);
      fillI.intensity = id === 'dock' || id === 'sit' ? 1.6 : 0; fillI.position.copy(hp).add(new THREE.Vector3(1.6, 1.8, 1.6));
    }
    if (id === 'lamp') {
      scene.fog.color.set('#3a2c44'); scene.fog.density = .004;
      const lt = t, a0 = S.lamp.a, wickLit = T.match + .7;
      const struck = lt >= T.match, wickOn = lt >= wickLit, ig = lt >= T.ignite ? 1 : 0;
      const burst = ig * Math.exp(-(lt - T.ignite) / .25);
      const pre = wickOn ? ss(seg(lt, wickLit, wickLit + .5)) * (1 - ig) : 0;
      lampL.intensity = (ig ? 42 : 0) * (1 + burst * 1.6) + pre * 4 * flick(lt, 3);
      lampGlow.material.opacity = Math.min(1, pre * .4 + ig * (.75 + burst * .25)); lampGlow.scale.setScalar(1 + pre * .8 + ig * (2.4 + burst * 3));
      lensM.map = ig ? lensOn : lensOff; lensM.emissiveIntensity = ig * (1.2 + burst * 2) + pre * .2; lensM.opacity = .55 + ig * .3;
      wickFire.visible = wickOn; wickFire.userData.update(lt, cam, wickOn ? (ig ? 1.6 : .7 + pre * .3) * flick(lt, 5) : 0);
      const spin = ig ? Math.pow(Math.min(lt - T.ignite, 1.4), 2) / 2.8 + Math.max(0, lt - T.ignite - 1.4) : 0;
      rot.rotation.y = .4 + spin * .9;
      moteK = ig ? .9 : pre * .4; motes.userData.update(lt);
      const P0 = new THREE.Vector3(-1.75, 0, .9), P1 = new THREE.Vector3(-1.05, 0, .55), P2 = new THREE.Vector3(-1.85, 0, 1.25);
      const walk = ss(seg(lt, a0, T.wick - .05)), backk = ss(seg(lt, T.ignite + .1, T.ignite + .7));
      const hp = P0.clone().lerp(P1, walk).lerp(P2, backk);
      let hf = 'idle0';
      if (lt < T.wick - .05) hf = ['w0', 'w1', 'w2', 'w3'][Math.floor(lt * 7) % 4];
      else if (lt < T.glass - .1) hf = Math.floor(lt * 4) % 2 ? 'up' : 'idle0';           // trim the wick
      else if (lt < T.match - .25) hf = Math.floor(lt * 6) % 2 ? 'up' : 'idle1';          // wipe the chimney glass
      else if (lt < T.match) hf = 'match0';
      else if (lt < T.match + .12) hf = 'match1';
      else if (lt < T.ignite) hf = Math.floor(lt * 3) % 2 ? 'match3' : 'match2';
      else if (lt < T.ignite + .7) hf = 'up';
      else hf = lt > T.ignite + 1.2 ? 'smile' : 'idle0';
      hero2.root.position.copy(hp); hero2.frame(hf);
      const ca = -.9 + (lt - a0) * .06, cr = lerp(4.6, 5.4, ss(seg(lt, T.ignite, S.lamp.b))), ch = lerp(9.6, 11.2, ss(seg(lt, T.ignite, S.lamp.b)));
      cam.position.set(LP.x + Math.cos(ca) * cr, ch, Math.sin(ca) * cr); cam.fov = 40; cam.lookAt(LP.x - .2, .4, .1);
      hero2.face(cam, false, .55);
      const mOn = struck && lt < T.ignite + .1 ? 1 : 0, fp = hero2.flamePos().add(LP);
      matchL.intensity = mOn * (lt < T.match + .12 ? 6 : 2.6) * flick(lt, 7); matchL.position.copy(fp).sub(LP).add(new THREE.Vector3(.3, .3, .3)); matchG.position.copy(fp).sub(LP); matchG.material.opacity = mOn * .9; matchG.scale.setScalar(.35 + mOn * .2);
      lHemi.intensity = 1.5 * (1 - ig * .5); dusk.intensity = 1.7 * (1 - ig * .5);
      SK2.u.k.value = 1; SEA2.u.t.value = lt; SEA2.u.camPos.value.copy(cam.position); SEA2.u.fogColor.value.copy(scene.fog.color); SEA2.u.fogDensity.value = .003;
      renderer.toneMappingExposure = 1.1 + burst * .4; post.bloom.strength = .55 + ig * .15 + burst * .3; post.bloom.threshold = .9;
      V.warm.value = .15 + ig * .2; V.sat.value = 1.05; V.amt.value = .66; V.fade.value = 1 + burst * .1;
      focusTarget = hp.clone().add(LP).setY(.8); heroR = hero2;
    }
    if (HUT) {
      const night = id === 'hut3';
      scene.fog.color.set('#1a1c24'); scene.fog.density = .02;
      cL.position.set(.25, 1.25, -.3); cL.intensity = (night ? 3.6 : 3.0) * flick(t, 1);
      cFire.userData.update(t, cam, flick(t, 1)); cG.material.opacity = .8;
      winQ.material.color.set(night ? '#18223a' : '#9aaabc'); winLight.intensity = night ? .8 : 6; winLight.color.set(night ? '#5a6ab0' : '#a8b8d0');
      const hp = id === 'hut2' ? new THREE.Vector3(-1.45, 0, -.55) : new THREE.Vector3(-.45, 0, -1.4); hero3.root.position.copy(hp);
      let hf = Math.floor(t * 1.2) % 2 ? 'down1' : 'down';
      if (id === 'hut2') hf = Math.floor(t * .9) % 2 ? 'read1' : 'read';
      if (t % 4.3 < .13) hf = 'blink';
      hero3.frame(hf);
      if (id === 'hut') { cam.position.copy(V3(camHut(t)).add(HP)); cam.fov = 44; cam.lookAt(V3(lookHut(t)).add(HP));
        const rk = ss(seg(t, T.book - 1.2, T.book + .6)); focusTarget = new THREE.Vector3(-.6, 1.55, -2.28).lerp(new THREE.Vector3(-.3, .9, -.45), rk).add(HP); }
      if (id === 'hut2') { cam.position.copy(V3(camHut2(t)).add(HP)); cam.fov = 40; cam.lookAt(new THREE.Vector3(-.3, 1.0, -.6).add(HP)); focusTarget = new THREE.Vector3(-.3, .9, -.45).add(HP); }
      if (id === 'hut3') { cam.position.copy(V3(camHut3(t)).add(HP)); cam.fov = 40; cam.lookAt(new THREE.Vector3(-.3, .95, -.7).add(HP)); focusTarget = new THREE.Vector3(-.35, 1.0, -.8).add(HP); }
      hero3.face(cam);
      hFill.position.copy(hp).add(new THREE.Vector3(.8, 1.6, 1.4)); hFill.intensity = night ? .45 : .9; hHemi.intensity = night ? .3 : .55;
      dust.userData.update(t);
      renderer.toneMappingExposure = 1.2; V.warm.value = night ? .2 : .3; V.sat.value = 1.0; V.amt.value = night ? .8 : .72;
      heroR = hero3;
    }
    if (id === 'stairs') {
      scene.fog.color.set('#2a1c1c'); scene.fog.density = .02;
      const st = stStep(t), hp = helix(st), lt = t - S.stairs.a;
      let hf = ['w0', 'w1', 'w2', 'w3'][Math.floor(t * 11) % 4];
      if (t > T.snatch - .35 && t < T.snatch) hf = 'jump';
      else if (t >= T.snatch && t < T.snatch + 1.6) hf = 'grabBox';
      else if (t >= T.snatch + 1.6) hf = Math.floor(t * 1.4) % 2 ? 'laugh' : 'smile';
      if (t > T.snatch - .35 && t < T.snatch + .3) hp.y += Math.sin(seg(t, T.snatch - .35, T.snatch + .3) * Math.PI) * .35;
      hero4.root.position.copy(hp); hero4.frame(hf); stY = hp.y;
      // camera: outside the cut wall, leading the hero round the column, rising with it
      const ha = Math.atan2(-hp.z, hp.x), ca = ha + .75, cy = hp.y + 3.4;
      cam.position.set(SP.x + Math.cos(ca) * 6.6, cy, SP.z - Math.sin(ca) * 6.6); cam.fov = 40;
      const lk = new THREE.Vector3(hp.x * .55, hp.y + .9, hp.z * .55).add(SP); cam.lookAt(lk);
      wallG.rotation.y = Math.atan2(cam.position.x - SP.x, cam.position.z - SP.z);
      hero4.face(cam, false);
      // Käpt'n: swoops down the well, takes the matchbox, flies ahead; loses it on the snatch, sulks one turn above
      let gp, gf = Math.floor(t * 9) % 2 ? 'f1box' : 'f2box';
      if (t < T.grab - .9) { gull4.root.visible = false; gp = new THREE.Vector3(); }
      else if (t < T.grab) { gull4.root.visible = true; const k = ss(seg(t, T.grab - .9, T.grab)); gp = new THREE.Vector3(0, hp.y + 5, 0).lerp(hp.clone().add(new THREE.Vector3(0, 1.1, 0)), k); gf = Math.floor(t * 9) % 2 ? 'f1' : 'f2'; }
      else if (t < T.snatch) { const k = ss(seg(t, T.grab, T.grab + .8)), ahead = helix(st + 6 * k, 1.0); ahead.y += 1.0 + Math.sin(t * 5) * .12; gp = hp.clone().add(new THREE.Vector3(0, 1.1, 0)).lerp(ahead, k); }
      else { const sp = helix(stStep(T.snatch) + 8, 1.5); gp = sp.clone().add(new THREE.Vector3(0, .05, 0)); const k = ss(seg(t, T.snatch, T.snatch + .7));
        gp = helix(stStep(T.snatch) + 3, 1.0).add(new THREE.Vector3(0, 1.2, 0)).lerp(gp, k); gf = k < 1 ? (Math.floor(t * 9) % 2 ? 'f1' : 'f2') : (t % 2.5 < .25 ? 'scream' : 'stand'); }
      gull4.root.position.copy(gp); gull4.frame(gf); gull4.face(cam, t > T.snatch + .7);
      stSun.position.copy(hp).add(new THREE.Vector3(-6, 6, -3)); stSun.target.position.copy(hp);
      stFill.position.copy(hp).add(cam.position.clone().sub(SP).sub(hp).normalize().multiplyScalar(1.4)).add(new THREE.Vector3(0, 1.2, 0));
      stDust.userData.update(t);
      renderer.toneMappingExposure = 1.15; V.warm.value = .35; V.sat.value = 1.05; V.amt.value = .7;
      focusTarget = hp.clone().add(SP).setY(SP.y + hp.y + .7); heroR = hero4;
    }
    cam.updateProjectionMatrix();
    if (focusTarget) { const fd = cam.position.distanceTo(focusTarget); post.dof.focus = fd; post.dof.aper = HUT ? 60 : id === 'lamp' ? 170 : id === 'dock' || id === 'sit' || id === 'stairs' ? 150 : 260; post.dof.maxCoc = 20; }
    return { tiltC, hero: heroR };
  }

  return { scene, update };
}
