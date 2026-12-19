/**
 * Die übrigen Seefahrer kommen nacheinander durch die Luke in Etage 3 und
 * stellen sich ums Kreuz. Reine Daten und Rechnung, ohne React, damit auch
 * der Text die Dauer kennt.
 */

/** Hier kommen sie aus der Luke. Die Vorderkante der Luke verdeckt die Beine. */
export const HATCH = { x: 172, y: 1300 };
export const HATCH_EDGE = 1338;

/** So lange dauert das Hochsteigen aus der Luke, in Sekunden. */
const RISE = 0.9;
/** Schrittgeschwindigkeit in Einheiten der Zeichenfläche je Sekunde. */
const SPEED = 280;
/** Abstand zwischen zwei Seefahrern, in Sekunden. */
const STAGGER = 1.6;
/** Alle verneigen sich gleichzeitig vor dem Kreuz. */
const BOW = 0.9;

interface Point {
  x: number;
  y: number;
}

export interface Gatherer {
  look: Look;
  /** Steht hinter dem Kreuz und wird deshalb vor ihm gezeichnet. */
  behind: boolean;
  /** Wege von der Luke bis zum Platz. Der letzte Punkt ist der Platz. */
  path: Point[];
  start: number;
  /** Zeitpunkte, an denen die Wegpunkte erreicht sind, ab `start`. */
  times: number[];
  arrive: number;
}

/** Die drei von unten: der Tänzer, der Starrende von der Treppe und zuletzt der Kapitän. */
export type Look = 'dancer' | 'stairs' | 'captain';

const ROUTES: { look: Look; behind: boolean; path: Point[] }[] = [
  // Wer zuerst kommt, geht am weitesten.
  {
    look: 'dancer',
    behind: true,
    path: [HATCH, { x: 196, y: 1110 }, { x: 330, y: 1070 }, { x: 665, y: 1062 }],
  },
  { look: 'stairs', behind: true, path: [HATCH, { x: 196, y: 1130 }, { x: 210, y: 1088 }] },
  { look: 'captain', behind: false, path: [HATCH, { x: 92, y: 1222 }] },
];

export const GATHERERS: Gatherer[] = ROUTES.map(({ look, behind, path }, i) => {
  const start = i * STAGGER;
  const times = [RISE];
  for (let k = 1; k < path.length; k++) {
    const length = Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y);
    times.push(times[k - 1] + length / SPEED);
  }
  return { look, behind, path, start, times, arrive: start + times[times.length - 1] };
});

const LAST = Math.max(...GATHERERS.map((g) => g.arrive));
export const BOW_AT = LAST + 0.45;
/** Gesamtdauer in Sekunden. */
export const GATHER_SECONDS = BOW_AT + BOW + 0.5;
export const GATHER_MS = Math.round(GATHER_SECONDS * 1000);

/** Weiter hinten wirken sie kleiner. */
export function depth(y: number) {
  'worklet';
  return 0.66 + ((y - 1050) * 0.3) / 250;
}

export interface Pose {
  x: number;
  y: number;
  /** Anteil an einem Schritt, 0 im Stand. */
  stride: number;
  step: number;
  /** 0 bis 1 während der gemeinsamen Verneigung. */
  bow: number;
}

/** Wo ein Seefahrer zur Zeit `t` (Sekunden ab Beginn) steht. */
export function pose(g: Gatherer, t: number): Pose {
  'worklet';
  const local = t - g.start;
  const end = g.path[g.path.length - 1];
  const bowing = (t - BOW_AT) / BOW;
  const bow = bowing > 0 && bowing < 1 ? Math.sin(Math.PI * bowing) : 0;
  if (local <= 0) return { x: HATCH.x, y: HATCH.y + 420, stride: 0, step: 0, bow };
  if (local < RISE) {
    // Sprosse für Sprosse herauf.
    const r = local / RISE;
    const rung = Math.floor(r * 3);
    const within = r * 3 - rung;
    const lifted = (rung + within * within * (3 - 2 * within)) / 3;
    return { x: HATCH.x, y: HATCH.y + 420 * (1 - lifted), stride: 0, step: 0, bow };
  }
  for (let k = 1; k < g.path.length; k++) {
    if (local < g.times[k]) {
      const part = (local - g.times[k - 1]) / (g.times[k] - g.times[k - 1]);
      const a = g.path[k - 1];
      const b = g.path[k];
      const walked = (local - RISE) / 0.42;
      return {
        x: a.x + (b.x - a.x) * part,
        y: a.y + (b.y - a.y) * part,
        stride: walked % 1,
        step: Math.floor(walked),
        bow,
      };
    }
  }
  return { x: end.x, y: end.y, stride: 0, step: 0, bow };
}

/** Zeitpunkte für den Klang: drei Sprossen, dann Schritte über die Dielen. */
export const GATHER_STEPS = GATHERERS.flatMap((g) => {
  const rungs = [0.05, 0.35, 0.65].map((s) => g.start + s);
  const steps: number[] = [];
  for (let s = g.start + RISE + 0.2; s < g.arrive; s += 0.42) steps.push(s);
  return [...rungs, ...steps];
}).sort((a, b) => a - b);
