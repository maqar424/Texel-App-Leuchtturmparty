/** Ein Lauf der Ratte: Wegpunkte in Szenenkoordinaten, `at` in Sekunden ab Start. */
export interface RatRun {
  points: { x: number; y: number; at: number }[];
  /** Läuft vor dem Kapitän und dem Tisch vorbei, sonst dahinter. */
  inFront: boolean;
  seconds: number;
}

/** Streifen des Bodens, auf denen die Ratte niemandem durch die Beine läuft. */
export const LANES = {
  back: { from: 1125, to: 1225 },
  front: { from: 1365, to: 1425 },
};
/** So weit neben dem Bild startet und verschwindet sie. */
export const OFFSTAGE = 110;
const WIDTH = 900;

/** Würfelt einen Weg aus: Seite, Streifen, Schlenker, Tempo, Pausen und ob sie umkehrt. */
export function createRatRun(random: () => number = Math.random): RatRun {
  const between = (from: number, to: number) => from + (to - from) * random();
  const inFront = random() < 0.5;
  const lane = inFront ? LANES.front : LANES.back;
  const fromLeft = random() < 0.5;
  const turnsBack = random() < 0.25;
  const speed = between(330, 520);

  // Erst von links nach rechts gedacht, am Ende gespiegelt.
  const xs = [-OFFSTAGE];
  const goal = turnsBack ? between(300, 650) : WIDTH + OFFSTAGE;
  while (goal - xs[xs.length - 1] > 260) xs.push(xs[xs.length - 1] + between(120, 240));
  xs.push(goal);
  if (turnsBack) xs.push(goal * between(0.4, 0.6), -OFFSTAGE);
  const pauseAfter = turnsBack
    ? xs.indexOf(goal)
    : random() < 0.6
      ? 1 + Math.floor(random() * (xs.length - 2))
      : -1;

  const points: RatRun['points'] = [];
  let at = 0;
  xs.forEach((value, i) => {
    const x = fromLeft ? value : WIDTH - value;
    const y = between(lane.from, lane.to);
    const last = points[points.length - 1];
    if (last) at += Math.hypot(x - last.x, y - last.y) / speed;
    points.push({ x, y, at });
    if (i === pauseAfter) {
      at += between(0.5, 1.6);
      points.push({ x, y, at });
    }
  });
  return { points, inFront, seconds: at };
}

/** Pause bis zum nächsten Lauf, in Sekunden. */
export const nextRatDelay = (random: () => number = Math.random) => 9 + 17 * random();
