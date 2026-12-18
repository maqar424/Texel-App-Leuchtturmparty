import { memo, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { Effect } from '../game/types';
import { colors, STAGE } from '../theme';

const VIEW_BOX = `0 0 ${STAGE.width} ${STAGE.height}`;

export function Layer({ children }: { children: ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox={VIEW_BOX} style={StyleSheet.absoluteFill}>
      {children}
    </Svg>
  );
}

/** Feste Pseudozufallszahlen, damit die Druckkörnung bei jedem Rendern gleich liegt. */
function grain(count: number) {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: next() * STAGE.width,
    y: next() * STAGE.height,
    r: 0.8 + next() * 1.6,
    light: next() > 0.5,
  }));
}
const GRAIN = grain(260);

/** Was jede illustrierte Szene bekommt. */
export interface SceneProps {
  effect?: Effect;
  flags?: string[];
  /** Wird gerufen, sobald eine starke Böe ins Bild zieht. */
  onSquall?: () => void;
  /** Wird gerufen, sobald eine Ratte losläuft. */
  onRat?: (seconds: number) => void;
  /** Wird gerufen, sobald ein Tropfen aufschlägt. */
  onDrip?: () => void;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Legt ein Element auf einen Ausschnitt der Zeichenfläche. */
export function place({ x, y, width, height }: Box) {
  return {
    position: 'absolute',
    left: `${(x / STAGE.width) * 100}%`,
    top: `${(y / STAGE.height) * 100}%`,
    width: `${(width / STAGE.width) * 100}%`,
    height: `${(height / STAGE.height) * 100}%`,
  } as const;
}

/** SVG-Ausschnitt, dessen Inhalt weiter in Koordinaten der Zeichenfläche gezeichnet wird. */
export function Cutout({ box, children }: { box: Box; children: ReactNode }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      style={styles.cutout}
    >
      {children}
    </Svg>
  );
}

export const Grain = memo(function Grain() {
  return (
    <Layer>
      {GRAIN.map((dot, i) => (
        <Circle
          key={i}
          cx={dot.x}
          cy={dot.y}
          r={dot.r}
          fill={dot.light ? colors.cream : colors.night}
          opacity={0.22}
        />
      ))}
    </Layer>
  );
});

const styles = StyleSheet.create({
  // Was über den Ausschnitt ragt, soll nicht abgeschnitten werden.
  // Absolut, damit mehrere Ausschnitte übereinander statt untereinander liegen.
  cutout: { position: 'absolute', top: 0, left: 0, overflow: 'visible' },
});

/** Dreht und schert um den Fußpunkt. */
export const rooted = { transformOrigin: '50% 100%' } as const;
