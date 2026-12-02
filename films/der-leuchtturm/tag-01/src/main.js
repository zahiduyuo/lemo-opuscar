// Der Leuchtturm · Tag 1. Page contract: window.DUR, render(t), READY, EV, TEXTS.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { DUR, SHOTS, S, T, VO, shotAt } from './story.js';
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
const SETS = buildSets();
const post = makePost(renderer, SETS.scene, camera, W, H, { ssaa: SS });
const V = post.vig.uniforms;
await overlayReady();
// shots drawn entirely in 2D (paper inserts, cards)
const NO3D = new Set(['hook', 'flash', 'rule', 'log', 'note', 'end']);
const _v = new THREE.Vector3();
window.DUR = DUR;
window.render = t => {
  const shot = shotAt(t);
  if (!NO3D.has(shot.id)) {
    V.fade.value = 1; V.contrast.value = .26; post.bloom.strength = .55; post.bloom.radius = .75; post.bloom.threshold = .85; renderer.toneMappingExposure = 1.15;
    const r = SETS.update(t, shot, camera, post, renderer);
    let tc = r.tiltC;
    if (tc == null) { camera.updateMatrixWorld(); r.hero.root.getWorldPosition(_v); _v.y += .7; _v.project(camera); tc = Math.min(.8, Math.max(.2, _v.y * .5 + .5)); }
    const wide = ['boat', 'isle', 'night'].includes(shot.id);
    post.dof.tiltAmt = shot.id.startsWith('hut') ? 8 : 16; post.dof.tiltC = tc; post.dof.tiltW = wide ? .06 : .09; post.dof.tiltF = .28; post.dof.maxCoc = Math.max(post.dof.maxCoc, 22);
    V.sat.value *= 1.12;
    post.composer.render();
  } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
  drawOverlay(t, shot);
};
// sound events for the mixer
window.EV = [
  ...VO.map(v => ({ t: v.t, type: 'vo', id: v.id })),
  ...SHOTS.map(s => ({ t: s.a, type: 'cut_' + s.id })),
  ...Object.entries(T).filter(([k, v]) => typeof v === 'number').map(([k, v]) => ({ t: v, type: k })),
  ...T.rows.map((v, i) => ({ t: v, type: 'row' + i })),
];
window.TEXTS = texts;
window.READY = true;
