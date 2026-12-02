// Sets for Der Leuchtturm: the island (exterior), the lantern room (top-down), the hut interior.
// Each set is a group in one scene, placed far apart; update() shows only the one the shot needs.
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, texOf, rock, ground, woodPlanks, billboard, glow, blob, mulberry } from './px.js';
import { mat, mesh, box, mats, house, crate, barrel, fire } from './kit.js';
import { sky, stars, sea, particles, beamCard, flick } from './fx.js';
import { makeHero, makeGull } from './hero.js';
import { T } from './story.js';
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

  // ═══════════════ cameras ═══════════════
  const camArrive = track([[0, [48, 38, 36]], [6, [39, 30, 29]]]), lookArrive = track([[0, [4, 0, 3]], [6, [6, 0, 4.5]]]);
  const camJetty = track([[6, [jp(7).x + 7.5, 4.6, jp(7).z + 7.0]], [10.5, [jp(7).x + 6.2, 3.7, jp(7).z + 5.9]]]);
  const camHut = track([[10.5, [1.9, 2.6, 3.4]], [20, [1.2, 2.25, 2.6]]]), lookHut = track([[10.5, [-.4, 1.2, -1.6]], [14.5, [-.4, 1.15, -1.4]], [16.5, [-.2, .9, -.5]], [20, [-.25, .9, -.5]]]);
  const camTitle = track([[35.5, [40, 16, 46]], [41, [34, 14, 40]]]), lookTitle = track([[35.5, [-2, 6, -2]], [41, [-2, 7, -2]]]);

  function update(t, shot, cam, post, renderer) {
    const V = post.vig.uniforms, id = shot.id;
    isle.visible = ['arrive', 'jetty', 'title'].includes(id); lampG.visible = id === 'lamp'; hutG.visible = id === 'hut';
    let focusTarget = null, tiltC = null;
    if (isle.visible) {
      const night = id === 'title';
      // —— look: dawn grey for arrive/jetty, night for title ——
      if (!night) {
        scene.fog.color.set('#929cab'); scene.fog.density = id === 'arrive' ? .0095 : .014;
        SK.u.top.value.set('#56607a'); SK.u.mid.value.set('#8a94a6'); SK.u.hor.value.set('#cdc8c0'); SK.u.k.value = 1; ST.visible = false;
        hemi.intensity = 1.15; hemi.color.set('#c8d0dc'); sun.intensity = 1.0; sun.color.set('#f0e6d8');
        SEA.u.deep.value.set('#26323f'); SEA.u.shallow.value.set('#3e4c5e'); SEA.u.crest.value.set('#6c7a8a'); SEA.u.bright.value = 1;
        extLens.emissiveIntensity = 0; extGlow.visible = false; extBeams.forEach(b => b.visible = false); beamL.intensity = 0;
        winL.intensity = 1.2 * flick(t, 2); hutWin.forEach(w => w.material.emissiveIntensity = 1.4);
        mistK = 1; foamK = 1; renderer.toneMappingExposure = 1.05; V.warm.value = -.18; V.sat.value = .82; V.amt.value = .5;
      } else {
        scene.fog.color.set('#141c2c'); scene.fog.density = .011;
        SK.u.top.value.set('#04060e'); SK.u.mid.value.set('#0e1628'); SK.u.hor.value.set('#22304a'); SK.u.k.value = 1; ST.visible = true; ST.material.uniforms.t.value = t;
        hemi.intensity = .55; hemi.color.set('#6a7aa0'); sun.intensity = .35; sun.color.set('#8a9ad0');
        SEA.u.deep.value.set('#050a16'); SEA.u.shallow.value.set('#0e1c30'); SEA.u.crest.value.set('#3a5478'); SEA.u.bright.value = 1;
        extLens.emissiveIntensity = 2.4; extGlow.visible = true; extGlow.material.opacity = .85;
        winL.intensity = 2.2 * flick(t, 2); hutWin.forEach(w => w.material.emissiveIntensity = 2.6);
        mistK = .5; foamK = .5; renderer.toneMappingExposure = 1.2; V.warm.value = .05; V.sat.value = 1.0; V.amt.value = .7;
      }
      // cameras
      if (id === 'arrive') { cam.position.copy(V3(camArrive(t))); cam.fov = 34; cam.lookAt(V3(lookArrive(t))); focusTarget = HP0.clone().setY(.6); tiltC = .44; }
      if (id === 'jetty') { const tt = clamp((t - 6) / 4.5); cam.position.copy(V3(camJetty(t))); cam.fov = lerp(30, 26, eio(tt)); const lk = HP0.clone().lerp(BP0, .35); lk.y = .75; cam.lookAt(lk); focusTarget = HP0.clone().setY(.7); }
      if (id === 'title') { cam.position.copy(V3(camTitle(t))); cam.fov = 38; cam.lookAt(V3(lookTitle(t))); focusTarget = new THREE.Vector3(TW.x, 8, TW.z); tiltC = .52; }
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      // boat: leaves the jetty end and heads out to sea
      const bt = clamp(t / 6), bs = jp(JL + 1.6, -2.2);
      boatDir.copy(JD).applyAxisAngle(new THREE.Vector3(0, 1, 0), .25);
      boat.position.copy(bs).addScaledVector(boatDir, 1.2 + ss(bt) * 4 + bt * 6 + Math.max(0, t - 6) * 2.5); boat.position.y = -.55 + Math.sin(t * 1.7) * .06;
      boat.rotation.y = Math.atan2(boatDir.x, boatDir.z); boat.rotation.z = Math.sin(t * 1.3) * .04; boat.visible = !night; wakeK = night ? 0 : 1; wake.userData.update(t);
      // hero on the jetty end, looking out
      const hp = HP0.clone(); hero.root.position.copy(hp); hero.root.position.y = -.06;
      let hf = 'pocket';
      if (id === 'arrive') hf = Math.floor(t * 1.5) % 2 ? 'pocket1' : 'pocket';
      if (id === 'jetty') { hf = t < 7.2 ? 'look' : t < T.gullScreech ? (Math.floor(t * 1.5) % 2 ? 'pocket1' : 'pocket') : t < T.gullScreech + .15 ? 'blink' : 'pocket'; if (t > 8.1 && t < 8.25) hf = 'blink'; }
      hero.frame(hf); hero.face(cam, false); hero.root.visible = !night;
      // Käpt'n: flies in and lands on the bollard at T.gullLand, screeches at T.gullScreech
      const bpos = BP0.clone(); bpos.y = .36;
      const fly = ss(seg(t, 5.2, T.gullLand));
      const from = bpos.clone().add(new THREE.Vector3(6, 4.5, -3));
      gull.root.position.copy(from.lerp(bpos, fly)); gull.root.position.y += Math.sin(fly * Math.PI) * .6;
      let gf = 'stand';
      if (t < T.gullLand) gf = Math.floor(t * 9) % 2 ? 'f1' : 'f2';
      else if (t < T.gullLand + .3) gf = 'f1';
      else if (t > T.gullScreech && t < T.gullScreech + .7) gf = Math.floor(t * 10) % 2 ? 'scream' : 'stand2';
      gull.frame(gf); gull.face(cam, true); gull.root.visible = id === 'jetty' || (id === 'arrive' && t > 5.2);
      gull.shadowBlob.visible = t > T.gullLand;
      // tufts in the wind
      tufts.forEach(g => { g.g.rotation.set(0, Math.atan2(cam.position.x - g.g.position.x, cam.position.z - g.g.position.z), .12 * Math.sin(t * 2.6 + g.ph) + .08); });
      mist.userData.update(t); foam.userData.update(t);
      SEA.u.t.value = t; SEA.u.camPos.value.copy(cam.position); SEA.u.fogColor.value.copy(scene.fog.color); SEA.u.fogDensity.value = scene.fog.density * .7;
      // beams at night
      if (night) {
        const ang = .9 + (t - 35.5) * .55, o = new THREE.Vector3(TW.x, 13.2, TW.z);
        extBeams.forEach((bm, i) => { const a = ang + i * Math.PI, dir = new THREE.Vector3(Math.cos(a), -.04, Math.sin(a)); const side = bm.userData.aim(o, dir, cam); bm.visible = true; bm.material.uniforms.k.value = .75 * Math.pow(side, 1.4); bm.material.uniforms.t.value = t; });
        beamL.intensity = 260; beamL.target.position.set(o.x + Math.cos(ang) * 40, 0, o.z + Math.sin(ang) * 40);
        SEA.setLights([{ p: o, c: new THREE.Color('#fff0c8'), i: 1.4 }]);
      } else SEA.setLights([]);
      fillI.intensity = id === 'jetty' ? 1.6 : 0; fillI.position.copy(hp).add(new THREE.Vector3(1.6, 1.8, 1.6));
    }
    if (id === 'lamp') {
      // dusk; the hero strikes a match, lights the wick, the lamp catches, the lens turns and its brass bars sweep shadows over the floor
      scene.fog.color.set('#3a2c44'); scene.fog.density = .004;
      const lt = t;
      const struck = lt >= T.match, wickOn = lt >= T.wick, ig = lt >= T.ignite ? 1 : 0;
      const burst = ig * Math.exp(-(lt - T.ignite) / .25);
      const pre = wickOn ? ss(seg(lt, T.wick, T.wick + .5)) * (1 - ig) : 0;
      const lvl = ig ? 1 + burst * 1.6 : pre * .12;
      lampL.intensity = (ig ? 42 : 0) * (1 + burst * 1.6) + pre * 4 * flick(lt, 3);
      lampGlow.material.opacity = Math.min(1, pre * .4 + ig * (.75 + burst * .25)); lampGlow.scale.setScalar(1 + pre * .8 + ig * (2.4 + burst * 3));
      lensM.map = ig ? lensOn : lensOff; lensM.emissiveIntensity = ig * (1.2 + burst * 2) + pre * .2; lensM.opacity = .55 + ig * .3;
      wickFire.visible = wickOn; wickFire.userData.update(lt, cam, wickOn ? (ig ? 1.6 : .7 + pre * .3) * flick(lt, 5) : 0);
      const spin = ig ? Math.pow(Math.min(lt - T.ignite, 1.4), 2) / 2.8 + Math.max(0, lt - T.ignite - 1.4) : 0;
      rot.rotation.y = .4 + spin * .9;
      moteK = ig ? .9 : pre * .4; motes.userData.update(lt);
      // hero: walks to the lamp, strikes, lights, steps back
      const P0 = new THREE.Vector3(-1.75, 0, .9), P1 = new THREE.Vector3(-1.05, 0, .55), P2 = new THREE.Vector3(-1.85, 0, 1.25);
      const walk = ss(seg(lt, 24.1, 24.9)), back = ss(seg(lt, T.ignite + .1, T.ignite + .7));
      const hp = P0.clone().lerp(P1, walk).lerp(P2, back);
      let hf = 'match0';
      if (lt < 24.9) hf = ['w0', 'w1', 'w2', 'w3'][Math.floor(lt * 7) % 4];
      else if (lt < T.match) hf = 'match0';
      else if (lt < T.match + .12) hf = 'match1';
      else if (lt < T.ignite) hf = Math.floor(lt * 3) % 2 ? 'match3' : 'match2';
      else if (lt < T.ignite + .7) hf = 'up';
      else hf = lt > 29.6 ? 'smile' : 'idle0';
      hero2.root.position.copy(hp); hero2.frame(hf);
      // camera: high, almost overhead, slowly turning; rises a little on ignition
      const ca = -.9 + (lt - 24) * .06, cr = lerp(4.6, 5.4, ss(seg(lt, T.ignite, 31))), ch = lerp(9.6, 11.2, ss(seg(lt, T.ignite, 31)));
      cam.position.set(LP.x + Math.cos(ca) * cr, ch, Math.sin(ca) * cr); cam.fov = 40; cam.lookAt(LP.x - .2, .4, .1);
      hero2.face(cam, false, .55);
      const mOn = struck && lt < T.ignite + .1 ? 1 : 0, fp = hero2.flamePos().add(LP);
      matchL.intensity = mOn * (lt < T.match + .12 ? 6 : 2.6) * flick(lt, 7); matchL.position.copy(fp).sub(LP).add(new THREE.Vector3(.3, .3, .3)); matchG.position.copy(fp).sub(LP); matchG.material.opacity = mOn * .9; matchG.scale.setScalar(.35 + mOn * .2);
      lHemi.intensity = 1.5 * (1 - ig * .5); dusk.intensity = 1.7 * (1 - ig * .5);
      SK2.u.k.value = 1; SEA2.u.t.value = lt; SEA2.u.camPos.value.copy(cam.position); SEA2.u.fogColor.value.copy(scene.fog.color); SEA2.u.fogDensity.value = .003;
      renderer.toneMappingExposure = 1.1 + burst * .4; post.bloom.strength = .55 + ig * .15 + burst * .3; post.bloom.threshold = .9;
      V.warm.value = .15 + ig * .2; V.sat.value = 1.05; V.amt.value = .66; V.fade.value = 1 + burst * .1;
      focusTarget = hp.clone().add(LP).setY(.8); tiltC = null;
    }
    if (id === 'hut') {
      scene.fog.color.set('#1a1c24'); scene.fog.density = .02;
      const lt = t;
      cL.position.set(.25, 1.25, -.3); cL.intensity = 3.0 * flick(lt, 1);
      cFire.userData.update(lt, cam, flick(lt, 1)); cG.material.opacity = .8;
      const hp = new THREE.Vector3(-.45, 0, -1.4); hero3.root.position.copy(hp);
      hero3.frame(lt > 16.4 && lt < 16.55 ? 'blink' : lt < 14.5 ? (Math.floor(lt * 1.2) % 2 ? 'down1' : 'down') : Math.floor(lt * 1.2) % 2 ? 'down1' : 'down');
      cam.position.copy(V3(camHut(lt)).add(HP)); cam.fov = 44; cam.lookAt(V3(lookHut(lt)).add(HP));
      hero3.face(cam);
      hFill.position.copy(hp).add(new THREE.Vector3(.8, 1.6, 1.4)); hFill.intensity = .9;
      dust.userData.update(lt);
      renderer.toneMappingExposure = 1.2; V.warm.value = .3; V.sat.value = 1.0; V.amt.value = .72;
      // rack focus: photo first, then the notebook
      const rk = ss(seg(lt, 14.2, 16.2));
      focusTarget = new THREE.Vector3(-.6, 1.55, -2.28).lerp(new THREE.Vector3(-.3, .9, -.45), rk).add(HP);
    }
    cam.updateProjectionMatrix();
    if (focusTarget) { const fd = cam.position.distanceTo(focusTarget); post.dof.focus = fd; post.dof.aper = id === 'hut' ? 60 : id === 'lamp' ? 170 : id === 'jetty' ? 150 : 260; post.dof.maxCoc = 20; }
    return { tiltC, hero: isle.visible ? hero : id === 'lamp' ? hero2 : hero3 };
  }
  return { scene, update };
}
