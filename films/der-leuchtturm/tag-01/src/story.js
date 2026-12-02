// Der Leuchtturm · Tag 1 / 30. Timeline (seconds): shots, voice lines, key events. Single source of truth.
// Line times are built from the real take lengths (voices/dur.json, copied here) and the gaps between lines.
export const FPS = 30;
export const VD = { e01: 4.96, e02: 5.44, e03: 6.88, j01: 6.64, e04: 6.16, e05: 6.32, e06: 7.92, e07: 9.28, h01: 15.16, h02: 4.08, e08: 6.08, e09: 11.12, e10: 5.36, e11: 8.88, e12: 6.64, e13: 7.28, e14: 4.4, e15: 3.14, e16: 6.8, e17: 5.6, h03: 7.04, e18: 4.4 };
const SUB = {
  e01: 'Das Boot ist dein einziger Weg nach Hause. Und jemand will nicht, dass du es nimmst.',
  e02: 'Du hast dich auf eine Anzeige gemeldet. Dreißigtausend Euro. Keine Fragen.',
  e03: 'Du hast nachgerechnet: tausend Euro pro Tag. Fürs Licht-Anmachen. Klingt fair.',
  j01: 'Dreißig Tage. Dann hol ich dich ab. Und hör zu … mach das Licht an. Jeden Abend.',
  e04: 'Er sagt das, als wäre es wichtiger als du. Dann ist er weg. Mit deinem Koffer.',
  e05: 'Die Insel hat zwei Robben, einen Ölschuppen … und eine Möwe, die dich jetzt schon hasst.',
  e06: 'Kein Netz. Kein Mensch. Du wolltest weg von allem. Das hier ist … ziemlich genau „alles weg“.',
  e07: 'Der Wärter vor dir hieß Henrik. Einundvierzig Jahre war er hier. Allein. Und er hat dir ein Notizbuch hinterlassen. Eine Anleitung.',
  h01: 'Moin, Nächster. Regel eins: Das Licht brennt ab Sonnenuntergang. Keine Minute später. Docht gerade schneiden, Zylinder putzen, dann zünden. In der Reihenfolge. Sonst rußt alles voll.',
  h02: 'Und egal was passiert: Lass das Licht nie ausgehen.',
  e08: 'Im Regal: das alte Logbuch. Seit 1897.',
  e09: 'Paulsen. Letzter Eintrag: Tag 8. Hansen: Tag 12. Brodersen: Tag 19. Petersen: Tag 23.',
  e10: 'Keiner kam bis Tag 30. Die Einträge … hören einfach auf.',
  e11: 'Nur einer hat weitergeschrieben. Tag 30. Tag 31. Einundvierzig Jahre lang. Henrik.',
  e12: 'Du schaust auf die Anzeige. Dreißigtausend Euro. Plötzlich klingt das nicht mehr ganz so fair.',
  e13: 'Sonnenuntergang. Hundertzweiunddreißig Stufen. Und die Streichhölzer … hat die Möwe!',
  e14: 'Erste Lektion auf der Insel: Die Möwe ist nicht dein Freund.',
  e15: 'Docht. Glas. Feuer.',
  e16: 'Irgendwo da draußen hat dich gerade jemand gesehen. Zum ersten Mal seit Langem … fühlst du dich nicht allein.',
  e17: 'Hinter der Linse: ein Zettel. Henriks Schrift. Und auf der Rückseite …',
  h03: 'Ich hab’s bis Tag 30 geschafft. Das Boot kam. Am Steuer saß niemand.',
  e18: 'Dreißig Tage. Würdest du aufs Boot steigen?',
};
// [line, gap before it]; 'cut:<shot>' entries start a shot at the current time (+ offset)
const SEQ = [
  ['cut:hook', 0], ['e01', .5],
  ['cut:flash', .15], ['wait', 1.85],
  ['cut:boat', 0], ['e02', .4], ['e03', .3],
  ['cut:dock', .25], ['j01', .25], ['e04', .3],
  ['cut:isle', .2], ['e05', .3], ['wait', .2],
  ['cut:sit', .5], ['e06', .25],
  ['cut:hut', .25], ['e07', .25],
  ['cut:hut2', .15], ['h01', .25],
  ['cut:rule', .2], ['h02', .3],
  ['cut:log', .3], ['e08', .3], ['e09', .3], ['e10', .4], ['e11', .4],
  ['cut:hut3', .2], ['e12', .3],
  ['cut:stairs', .25], ['e13', .25], ['e14', .4],
  ['cut:lamp', .25], ['e15', .35], ['wait', 2.6],
  ['cut:night', 0], ['wait', 1.0], ['e16', 0],
  ['cut:note', .3], ['e17', .2], ['h03', .5], ['e18', .7],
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
// speaker boxes: Jens and Henrik speak in the dialogue box; h02 and h03 are written on paper (no box)
for (const v of VO) { if (v.id === 'j01') { v.dlg = true; v.name = 'JENS'; } if (v.id === 'h01') { v.dlg = true; v.name = 'HENRIK'; } if (v.id === 'h02' || v.id === 'h03') v.paper = true; }
// key events (word times inside the takes come from voices/words.json)
export const T = {
  hookIn: .2,
  boatDock: S.dock.a + .2, jump: S.dock.a + .55, land: S.dock.a + 1.15,
  boatGo: V.e04 + 3.3, koffer: V.e04 + 4.9,
  robben: V.e05 + 1.0, schuppen: V.e05 + 2.4, moewe: V.e05 + 4.3, gullLand: V.e05 + 5.0, screech: V.e05 + 6.35,
  phone: V.e06 + .05,
  photo: V.e07 + .3, book: V.e07 + 6.0,
  logOpen: V.e08 + 1.6, rows: [0, 4.06, 6.28, 8.78].map(x => V.e09 + x), zoom: V.e10 + .2,
  hen30: V.e11 + 2.66, hen31: V.e11 + 3.92, years: V.e11 + 5.5, sign: V.e11 + 8.0,
  steps: V.e13 + 1.1, grab: V.e13 + 4.5, laugh: V.e13 + 5.4, snatch: V.e14 + .6,
  wick: V.e15 + .05, glass: V.e15 + .98, match: V.e15 + 2.15, ignite: V.e15 + 3.14 + .6,
  horn: S.night.a + .4,
  flip: V.e17 + 4.9, hardStop: V.e17 + 5.5, money: V.h03 + 7.3,
  endIn: S.end.a,
};
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
