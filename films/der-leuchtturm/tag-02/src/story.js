// Der Leuchtturm · Tag 2 / 30 „03:12". Timeline (seconds): shots, voice lines, key events. Single source of truth.
// Line times are built from the real take lengths (voices/dur.json, copied into VD) and the gaps between lines.
export const FPS = 30;
export const VD = { k01: 4.03, e01: 6.45, e02: 4.21, e03: 4.55, e04: 6.07, e05: 3.24, e06: 5.28, h01: 8.39, h02: 4.59, h03: 7.02, e07: 5.07, e08: 6.82, e09: 2.62, e10: 5.07, k02: 3.53, k03: 4.77, e11: 1.3, e12: 4.69, e13: 6.48, e14: 6.35, e15: 5.47 };
const SUB = {
  k01: '… und Henrik hat sich heute Nacht gemeldet. Um drei Uhr zwölf.',
  e01: 'Henrik ist seit gestern weg. Einundvierzig Jahre war er hier. Und heute Nacht … hat er gefunkt.',
  e02: 'Tag zwei. Die Küchenuhr steht. Drei Uhr zwölf.',
  e03: 'Auf dem Tisch: zwei Tassen. Du hast gestern nur eine rausgestellt.',
  e04: 'Kaum ist das Fenster offen, schnappt sich die Möwe Henriks Kapitänsmütze. Steht ihr besser als ihm.',
  e05: 'Du nennst sie Käpt’n. Sie nennt dich gar nichts.',
  e06: 'Unter der Mütze hängt Henriks Ölzeug. Klatschnass. Gestern war es trocken.',
  h01: 'Moin. Regel zwei: Die Linse wird jeden Morgen geputzt. Lederlappen, ein Tropfen Spiritus, immer im Kreis.',
  h02: 'Ein einziger Fingerabdruck … und das Licht reicht nur halb so weit.',
  h03: 'Und wenn du Abdrücke findest, die nicht deine sind … wisch sie weg. Und zähl sie nicht. Zähl lieber die Stufen.',
  e07: 'Morgensonne, in hunderten Prismen. Für einen Moment ist es fast schön.',
  e08: 'Dann hauchst du aufs Glas. Handabdrücke. Von innen. Größer als deine. Und sie sind nass.',
  e09: 'Du zählst nicht. Ganz bestimmt nicht.',
  e10: 'Acht Uhr. Funkmeldung. Licht an, Wind Nordwest, alles ruhig.',
  k02: 'Verstanden, Kaltensand. Henrik war heute Nacht ja schon dran.',
  k03: 'Er sagte: Der Neue ist da. Er hält sich an die Regeln. Noch.',
  e11: 'Dann nur noch Rauschen.',
  e12: 'Du zählst die Stufen. Hundertzweiunddreißig. Die letzte wackelt.',
  e13: 'Darunter: eine Blechdose. Darin ein Foto. Du. Heute Nacht. Im Schlaf.',
  e14: 'In der Tür steht jemand im Ölzeug. Und hinten drauf, in Henriks Schrift: drei Uhr zwölf.',
  e15: 'Heute Nacht, um drei Uhr zwölf … stellst du dich schlafend? Oder machst du die Augen auf?',
};
// [line, gap before it]; 'cut:<shot>' entries start a shot at the current time (+ offset)
const SEQ = [
  ['cut:hook', 0], ['k01', .7], ['e01', .45], ['wait', .2],
  ['cut:flash', .15], ['wait', 1.85],
  ['cut:dawn', 0], ['wait', .9], ['e02', 0], ['e03', .35], ['wait', .1],
  ['cut:gull', .3], ['wait', 1.4], ['e04', 0], ['e05', .3], ['wait', .2], ['e06', .35], ['wait', .5],
  ['cut:read', .3], ['h01', .3],
  ['cut:rule', .3], ['h02', .3], ['h03', .5], ['wait', .5],
  ['cut:lamp', .3], ['e07', .4], ['wait', .5],
  ['cut:glass', .2], ['wait', 1.1], ['e08', 0], ['e09', .5], ['wait', .4],
  ['cut:radio', .3], ['e10', .3], ['k02', .3],
  ['cut:dial', .25], ['k03', .1], ['wait', .5], ['e11', 0], ['wait', .7],
  ['cut:stairs', .3], ['e12', .3], ['wait', 1.2],
  ['cut:photo', .3], ['e13', .3], ['e14', .4], ['e15', .7], ['wait', 1.2],
  ['cut:end', .4], ['wait', 4.6],
];
export const SHOTS = [], VO = [];
{ let t = 0;
  for (const [k, g] of SEQ) {
    t += g;
    if (k.startsWith('cut:')) { if (SHOTS.length) SHOTS[SHOTS.length - 1].b = t; SHOTS.push({ id: k.slice(4), a: t }); }
    else if (k !== 'wait') { VO.push({ id: k, who: k[0], t: +t.toFixed(3), sub: SUB[k] }); t += VD[k]; }
  }
  SHOTS[SHOTS.length - 1].b = t; }
export const DUR = +SHOTS[SHOTS.length - 1].b.toFixed(3);
export const V = Object.fromEntries(VO.map(v => [v.id, v.t]));
export const S = Object.fromEntries(SHOTS.map(s => [s.id, s]));
// Henrik speaks h01 in the dialogue box; h02 and h03 are written on the page (no box); the coast radio has its own caption
for (const v of VO) { if (v.id === 'h01') { v.dlg = true; v.name = 'HENRIK'; } if (v.id === 'h02' || v.id === 'h03') v.paper = true; if (v.who === 'k') v.radio = true; }
// key events
export const T = {
  clock: V.e02 + 1.2, cups: V.e03 + .2,
  tap: S.gull.a + .2, open: S.gull.a + 1.15, gullIn: V.e04 + .6, capGrab: V.e04 + 2.0, capOn: V.e04 + 3.6, sill: V.e04 + 4.6,
  pan: V.e06 + .1, drip: V.e06 + 1.6,
  breath: S.glass.a + .35, prints: V.e08 + 2.3, count: V.e09 + .2,
  mic: S.radio.a + .2, freeze: V.k02 + 1.0,
  noch: V.k03 + VD.k03 - .9, static: V.e11 - .2,
  steps: S.stairs.a + .3, bottom: V.e12 + 3.4, wobble: V.e12 + 4.4, lift: V.e12 + VD.e12 + .2, tin: V.e12 + VD.e12 + .9,
  open2: V.e13 + 1.2, photoIn: V.e13 + 3.0, figure: V.e14 + .2, flip: V.e14 + 3.2, money: V.e15 + VD.e15 + .3,
  endIn: S.end.a,
};
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
