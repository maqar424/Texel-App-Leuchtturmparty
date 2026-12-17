import { useEffect } from 'react';
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/** Länge der Schleife. Alle Bewegungen gehen darin ganzzahlig auf, damit sie nahtlos bleibt. */
const LOOP_SECONDS = 24;

/** Läuft endlos linear von 0 bis 1. Bleibt bei „Bewegung reduzieren“ auf 0 stehen. */
export type Clock = SharedValue<number>;

export function useClock(): Clock {
  const reducedMotion = useReducedMotion();
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    clock.value = withRepeat(
      withTiming(1, { duration: LOOP_SECONDS * 1000, easing: Easing.linear }),
      -1,
    );
  }, [clock, reducedMotion]);

  return clock;
}

/** Sinus mit `cycles` Schwingungen je Schleife. `cycles` muss ganzzahlig sein. */
export function wave(clock: number, cycles: number, phase = 0) {
  'worklet';
  return Math.sin(clock * cycles * 2 * Math.PI + phase);
}

/** Böen: Zeitpunkt und Dauer in Sekunden, Stärke von 0 bis 1. */
const GUSTS = [
  { at: 4, width: 1.5, strength: 0.75 },
  { at: 10.5, width: 2.1, strength: 1 },
  { at: 14, width: 1.1, strength: 0.5 },
  { at: 19.5, width: 1.7, strength: 0.85 },
];

/** Windstärke an der Stelle `x`. Böen ziehen in gut zwei Sekunden von links nach rechts durch. */
export function gust(clock: number, x: number) {
  'worklet';
  const now = clock * LOOP_SECONDS - x / 400;
  let sum = 0;
  for (const { at, width, strength } of GUSTS) {
    let distance = Math.abs(now - at) % LOOP_SECONDS;
    distance = Math.min(distance, LOOP_SECONDS - distance);
    sum += strength * Math.exp(-((distance / width) ** 2));
  }
  return sum;
}
