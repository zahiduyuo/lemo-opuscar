// Der Leuchtturm – Teaser. Timeline (seconds): shots, voice lines, key events. Single source of truth.
export const DUR = 41.0;
export const FPS = 30;
export const SHOTS = [
  { id: 'arrive', a: 0.0, b: 6.0 },     // extreme wide: island in fog, boat leaving
  { id: 'jetty', a: 6.0, b: 10.5 },     // low and close: you + the gull
  { id: 'hut', a: 10.5, b: 20.0 },      // hut interior: candle, photo, notebook
  { id: 'page', a: 20.0, b: 24.0 },     // insert: notebook, torn page
  { id: 'lamp', a: 24.0, b: 31.0 },     // top-down lantern room: match, flame, shadows sweep
  { id: 'note', a: 31.0, b: 35.5 },     // insert: the missing page, "Tag 31."
  { id: 'title', a: 35.5, b: 41.0 },    // night wide, beam sweeping, title
];
export const T = {
  boatGo: 0.0,
  gullLand: 6.5, gullScreech: 9.25,
  pageTurn: 20.25, tear: 21.0,
  match: 25.0, wick: 25.6, glass: 26.7, ignite: 27.9,
  hardStop: 31.0, unfold: 31.35, tag31: 32.0,
  titleIn: 36.2, subIn: 37.4,
};
// Voice lines: src = file + start/end (s) in the raw take; t = start in the film
export const VO = [
  { id: 'n1', who: 'n', t: 1.0, sub: 'Dreißig Tage. Ein Felsen. Ein Leuchtturm.' },
  { id: 'n2', who: 'n', t: 6.9, sub: 'Und du. Ganz allein.' },
  { id: 'h1', who: 'h', t: 11.3, dlg: true, name: 'HENRIK', sub: 'Moin, Nächster. Regel eins: Das Licht brennt ab Sonnenuntergang. Keine Minute später.' },
  { id: 'n3', who: 'n', t: 20.45, sub: 'Danach: eine Seite. Herausgerissen.' },
  { id: 'n4', who: 'n', t: 25.45, sub: 'Docht. Glas. Feuer.' },
  { id: 'n5', who: 'n', t: 32.9, sub: 'Das Boot kommt an Tag dreißig.' },
];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
