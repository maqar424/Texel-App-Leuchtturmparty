import { useEffect } from 'react';
import {
  Easing,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/** Periode der ruhigen Bewegungen. Sie gehen darin ganzzahlig auf, damit alles nahtlos bleibt. */
const PERIOD_SECONDS = 24;
/** So viele Perioden dauert es, bis sich auch die starken Böen wiederholen. */
const PERIODS = 5;
const LOOP_SECONDS = PERIOD_SECONDS * PERIODS;

/** Läuft endlos linear von 0 bis `PERIODS`. Bleibt bei „Bewegung reduzieren“ auf 0 stehen. */
export type Clock = SharedValue<number>;

export function useClock(): Clock {
  const reducedMotion = useReducedMotion();
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    clock.value = withRepeat(
      withTiming(PERIODS, { duration: LOOP_SECONDS * 1000, easing: Easing.linear }),
      -1,
    );
  }, [clock, reducedMotion]);

  return clock;
}

/** Sinus mit `cycles` Schwingungen je Periode. `cycles` muss ganzzahlig sein. */
export function wave(clock: number, cycles: number, phase = 0) {
  'worklet';
  return Math.sin(clock * cycles * 2 * Math.PI + phase);
}

/** Leichte Brisen: Zeitpunkt und Dauer in Sekunden, Stärke von 0 bis 1. */
const BREEZES = [
  { at: 4, width: 1.5, strength: 0.4 },
  { at: 10.5, width: 2.1, strength: 0.55 },
  { at: 14, width: 1.1, strength: 0.3 },
  { at: 19.5, width: 1.7, strength: 0.45 },
];

/** Leichter Wind an der Stelle `x`. Zieht in gut zwei Sekunden von links nach rechts durch. */
export function breeze(clock: number, x: number) {
  'worklet';
  const now = clock * PERIOD_SECONDS - x / 400;
  let sum = 0;
  for (const { at, width, strength } of BREEZES) {
    let distance = Math.abs(now - at) % PERIOD_SECONDS;
    distance = Math.min(distance, PERIOD_SECONDS - distance);
    sum += strength * Math.exp(-((distance / width) ** 2));
  }
  return sum;
}

/**
 * Starke Böen, in Sekunden ab Beginn der Schleife. Abstände unregelmäßig zwischen 12 und 26
 * Sekunden, auch über das Schleifenende hinweg.
 */
const SQUALLS = [10, 26, 52, 64, 90, 108];

/** Sekunden, seit die nächstgelegene starke Böe die Stelle `x` erreicht hat. Vorher negativ. */
export function sinceSquall(clock: number, x: number) {
  'worklet';
  const now = clock * PERIOD_SECONDS - x / 700;
  let nearest = -LOOP_SECONDS;
  for (const at of SQUALLS) {
    if (Math.abs(now - at) < Math.abs(nearest)) nearest = now - at;
  }
  return nearest;
}

/** Stärke der starken Böe an der Stelle `x`: schwillt schnell an, hält kurz, flaut ab. */
export function squall(clock: number, x: number) {
  'worklet';
  const t = sinceSquall(clock, x);
  if (t < -0.5 || t > 4) return 0;
  if (t < 0.4) return Math.sin(((t + 0.5) / 0.9) * (Math.PI / 2)) ** 2;
  if (t < 1.8) return 1;
  return Math.cos(((t - 1.8) / 2.2) * (Math.PI / 2)) ** 2;
}

/** Ruft `onSquall`, sobald eine starke Böe ins Bild zieht. */
export function useOnSquall(clock: Clock, onSquall?: () => void) {
  useAnimatedReaction(
    () => squall(clock.value, 0) > 0,
    (blowing, before) => {
      if (blowing && before === false && onSquall) scheduleOnRN(onSquall);
    },
  );
}
