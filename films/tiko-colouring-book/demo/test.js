import { CAM } from './crayon.js';
import { sheet, avatar, banner, banner2, banner3 } from './sheet.js';
import { banner4, avatar2 } from './banner4.js';
export function test(comp, t, name, Q) {
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  if (name === 'model') return sheet(comp, t, Q);
  if (name === 'avatar') return avatar(comp, t);
  if (name === 'banner') return banner(comp, t);
  if (name === 'banner2') return banner2(comp, t);
  if (name === 'banner3') return banner3(comp, t);
  if (name === 'banner4') return banner4(comp, t);
  if (name === 'avatar2') return avatar2(comp, t);
  throw new Error('unknown test page: ' + name);
}
