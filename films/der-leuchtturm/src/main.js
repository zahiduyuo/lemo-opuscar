// Der Leuchtturm – teaser. Page contract: window.DUR, render(t), READY, EV, TEXTS.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { DUR, SHOTS, T, VO, shotAt } from './story.js';
import { buildSets } from './island.js';
import { drawOverlay, overlayReady, texts, W, H } from './ui.js';

const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const camera = new THREE.PerspectiveCamera(36, W / H, .3, 2000);
const S = buildSets();
const post = makePost(renderer, S.scene, camera, W, H, { ssaa: SS });
const V = post.vig.uniforms;
await overlayReady();
const NO3D = new Set(['page', 'note']);
const _v = new THREE.Vector3();
window.DUR = DUR;
window.render = t => {
  const shot = shotAt(t);
  if (!NO3D.has(shot.id)) {
    V.fade.value = 1; V.contrast.value = .26; post.bloom.strength = .55; post.bloom.radius = .75; post.bloom.threshold = .85; renderer.toneMappingExposure = 1.15;
    const r = S.update(t, shot, camera, post, renderer);
    // tilt-shift band: follows the hero's screen height, or a fixed height for wides
    let tc = r.tiltC;
    if (tc == null) { camera.updateMatrixWorld(); r.hero.root.getWorldPosition(_v); _v.y += .7; _v.project(camera); tc = Math.min(.8, Math.max(.2, _v.y * .5 + .5)); }
    post.dof.tiltAmt = shot.id === 'hut' ? 8 : 16; post.dof.tiltC = tc; post.dof.tiltW = shot.id === 'arrive' || shot.id === 'title' ? .06 : .09; post.dof.tiltF = .28; post.dof.maxCoc = Math.max(post.dof.maxCoc, 22);
    V.sat.value *= 1.12;
    post.composer.render();
  } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
  drawOverlay(t, shot);
};
// sound events for the mixer
window.EV = [
  ...VO.map(v => ({ t: v.t, type: 'vo', id: v.id })),
  { t: 0, type: 'boat' }, { t: 5.6, type: 'flap' }, { t: T.gullLand, type: 'land' }, { t: T.gullScreech, type: 'screech' },
  { t: 10.5, type: 'cutHut' }, { t: T.pageTurn, type: 'pageturn' }, { t: T.tear, type: 'tear' },
  { t: 24.0, type: 'cutLamp' }, { t: T.match, type: 'match' }, { t: T.wick, type: 'wick' }, { t: T.glass, type: 'glass' }, { t: T.ignite, type: 'ignite' },
  { t: T.hardStop, type: 'stop' }, { t: T.unfold, type: 'unfold' }, { t: T.tag31, type: 'tag31' }, { t: 35.5, type: 'title' },
];
window.TEXTS = texts;
window.READY = true;
