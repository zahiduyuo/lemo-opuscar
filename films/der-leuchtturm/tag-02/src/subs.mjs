// subtitles_de.srt from story.js (the same lines and times the burned-in captions use)
import { VO, VD } from './story.js';
import { writeFileSync } from 'fs';
const f = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const cues = VO.map(v => ({ a: Math.max(0, v.t - .2), b: v.t + VD[v.id] + .4, text: (v.who === 'h' ? 'Henrik: ' : v.who === 'k' ? 'Küstenfunk: ' : v.who === 'j' ? 'Jens: ' : '') + v.sub }));
for (let i = 0; i < cues.length - 1; i++) cues[i].b = Math.min(cues[i].b, cues[i + 1].a - .04);
writeFileSync(process.argv[2], cues.map((c, i) => `${i + 1}\n${f(c.a)} --> ${f(c.b)}\n${c.text}\n`).join('\n'));
console.log(cues.length, 'cues');
