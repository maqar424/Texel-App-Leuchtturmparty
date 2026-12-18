import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { DANCE_MS, FETCH_MS, GULL_MS, JOINT_FETCHED, JOINT_LIT, JOINT_STOLEN, LIGHT_MS } from '../content/story';
import type { Effect } from '../game/types';
import { colors } from '../theme';

const WIDTH = 150;
const HEIGHT = 105;
/** Spitze des Joints in Pixeln innerhalb des Overlays. */
const TIP = { x: 20, y: 34 };
const PUFFS = [0, 1, 2];
const PUFF_DURATION = 4200;
const PALM = '#9C6A4C';
const FINGER = '#BE8A67';
const THUMB = '#D09C77';
const NAIL = '#EBC9AE';
const finger = { strokeWidth: 34, strokeLinecap: 'round', fill: 'none' } as const;

function Puff({ index }: { index: number }) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion ? 0.25 + index * 0.2 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.value = withDelay(
      (index * PUFF_DURATION) / PUFFS.length,
      withRepeat(withTiming(1, { duration: PUFF_DURATION, easing: Easing.out(Easing.quad) }), -1),
    );
  }, [index, progress, reducedMotion]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value === 0 ? 0 : 0.42 * (1 - progress.value),
    transform: [
      { translateY: -95 * progress.value },
      { translateX: 12 * Math.sin(progress.value * 5 + index) },
      { scale: 0.4 + progress.value * 1.5 },
    ],
  }));

  return <Animated.View style={[styles.puff, style]} />;
}

/** Was gerade mit dem Joint passiert. */
export type JointPhase = 'burning' | 'dancing' | 'stealing' | 'gone' | 'fetching' | 'unlit' | 'lighting';

export function jointPhase(effect: Effect | undefined, flags: string[]): JointPhase {
  if (effect === 'gull') return 'stealing';
  if (effect === 'newJoint') return 'fetching';
  if (effect === 'light') return 'lighting';
  if (effect === 'dance') return 'dancing';
  if (!flags.includes(JOINT_STOLEN) || flags.includes(JOINT_LIT)) return 'burning';
  return flags.includes(JOINT_FETCHED) ? 'unlit' : 'gone';
}

/** Haltungen der Hand beim Tanzen: x, y, Drehung. */
const MOVES: [number, number, number][] = [
  [0, 0, 0],
  [-30, -70, -18],
  [-30, -70, -18],
  [0, 0, 0],
  [24, -40, 14],
  [24, -40, 14],
  [0, 0, 0],
  [-30, -70, -18],
];

/** Moment des Zugriffs als Anteil von `GULL_MS`. */
const GRAB = 0.4;

/** Flugbahn der Möwe in Pixeln, 0/0 ist der Griff nach dem Joint. */
function gullPosition(t: number) {
  'worklet';
  if (t < GRAB) {
    const left = 1 - t / GRAB;
    return { x: -330 * left, y: -420 * left * left };
  }
  const gone = (t - GRAB) / (1 - GRAB);
  return { x: -60 * gone - 330 * gone * gone, y: -90 * gone - 560 * gone * gone };
}

function Thief({ flight }: { flight: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = flight.value;
    const { x, y } = gullPosition(t);
    return {
      opacity: t > 0 && t < 1 ? 1 : 0,
      transform: [
        { translateX: x },
        { translateY: y },
        // Kommt von links angeflogen und dreht mit der Beute wieder ab.
        { scaleX: t < GRAB + 0.06 ? 1 : -1 },
        { rotate: `${t < GRAB ? 24 : -22}deg` },
      ],
    };
  });
  const wing = useAnimatedStyle(() => ({
    transform: [{ scaleY: 0.15 + 0.95 * Math.sin(flight.value * 56) }],
  }));
  return (
    <Animated.View style={[styles.thief, style]}>
      <Svg width={170} height={120} viewBox="0 0 170 120" style={styles.fill}>
        {/* Schwanz, Rumpf, Kopf mit Schnabel */}
        <Polygon points="4,58 40,62 36,80 8,78" fill={colors.creamDim} />
        <Path d="M28 70 Q60 44 108 52 Q124 36 140 46 Q150 54 142 66 Q128 86 92 90 Q50 94 28 70 Z" fill={colors.cream} />
        <Path d="M28 70 Q60 80 104 76 Q126 74 142 66 Q128 86 92 90 Q50 94 28 70 Z" fill={colors.creamDim} />
        <Path d="M143 50 L168 59 Q166 66 158 64 L142 62 Z" fill={colors.lure} />
        <Circle cx={158} cy={61} r={2.5} fill={colors.red} />
        <Circle cx={133} cy={54} r={3.4} fill={colors.night} />
        <Path d="M126 46 L139 50" stroke={colors.night} strokeWidth={3} />
      </Svg>
      <Animated.View style={[styles.fill, styles.wing, wing]}>
        <Svg width={170} height={120} viewBox="0 0 170 120" style={styles.overflow}>
          <Path d="M54 66 Q44 8 4 -22 Q62 -14 102 62 Q78 76 54 66 Z" fill="#8D9693" />
          <Path d="M4 -22 Q28 -18 48 -4 Q36 -4 26 0 Q18 -12 4 -22 Z" fill={colors.night} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

function Picture({ children }: { children: ReactNode }) {
  return (
    <Svg width={WIDTH} height={HEIGHT} viewBox="0 0 300 210" style={styles.fill}>
      {children}
    </Svg>
  );
}

/** Die Hand mit dem Joint. In jeder Szene zu sehen, fängt keine Berührungen ab. */
export function JointOverlay({ phase }: { phase: JointPhase }) {
  const reducedMotion = useReducedMotion();
  const glow = useSharedValue(0.5);
  const flight = useSharedValue(0);
  const dip = useSharedValue(0);
  const flame = useSharedValue(0);
  const ember = useSharedValue(1);
  const dance = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    glow.value = withRepeat(withTiming(1, { duration: 1700 }), -1, true);
  }, [glow, reducedMotion]);

  useEffect(() => {
    const linear = Easing.linear;
    flight.value = 0;
    dip.value = 0;
    flame.value = 0;
    dance.value = 0;
    ember.value = phase === 'burning' || phase === 'dancing' ? 1 : 0;
    if (reducedMotion) {
      if (phase === 'stealing') flight.value = 1;
      if (phase === 'fetching') dip.value = 1;
      if (phase === 'lighting') ember.value = 1;
      return;
    }
    if (phase === 'dancing') dance.value = withTiming(1, { duration: DANCE_MS, easing: linear });
    if (phase === 'stealing') flight.value = withTiming(1, { duration: GULL_MS, easing: linear });
    if (phase === 'fetching') {
      dip.value = withTiming(1, { duration: FETCH_MS * 0.9, easing: linear });
    }
    if (phase === 'lighting') {
      // Erster Klick zündet nur kurz, der zweite hält.
      flame.value = withDelay(
        LIGHT_MS * 0.11,
        withSequence(
          withTiming(0.35, { duration: 50 }),
          withTiming(0, { duration: 90 }),
          withDelay(400, withTiming(1, { duration: 90 })),
          withDelay(850, withTiming(0, { duration: 160 })),
        ),
      );
      ember.value = withDelay(LIGHT_MS * 0.5, withTiming(1, { duration: 500 }));
    }
  }, [dance, dip, ember, flame, flight, phase, reducedMotion]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value * ember.value }));
  const handStyle = useAnimatedStyle(() => {
    // Zuckt beim Zugriff zusammen, taucht beim Griff in die Tasche nach unten weg.
    const jerk =
      flight.value > GRAB && flight.value < 1 ? Math.exp(-(flight.value - GRAB) * 9) * 14 : 0;
    const away = Math.sin(Math.PI * Math.min(1, dip.value));
    const rummage = away > 0.8 ? 5 * Math.sin(dip.value * 60) : 0;
    // Beim Tanzen ruckt sie von Haltung zu Haltung, wie beim Seemann.
    const step = dance.value > 0 && dance.value < 1 ? MOVES[Math.floor(dance.value * MOVES.length)] : MOVES[0];
    return {
      transform: [
        { translateX: 20 * away + step[0] },
        { translateY: 150 * away + jerk + rummage + step[1] },
        { rotate: `${step[2]}deg` },
      ],
    };
  });
  const jointStyle = useAnimatedStyle(() => {
    if (phase === 'gone') return { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }] };
    if (phase === 'fetching') {
      return {
        opacity: dip.value > 0.5 ? 1 : 0,
        transform: [{ translateX: 0 }, { translateY: 0 }],
      };
    }
    const t = flight.value;
    const { x, y } = gullPosition(Math.max(GRAB, t));
    return { opacity: t < 1 ? 1 : 0, transform: [{ translateX: x }, { translateY: y }] };
  });
  const flameStyle = useAnimatedStyle(() => ({
    opacity: flame.value > 0.02 ? 1 : 0,
    transform: [{ scaleY: flame.value * (1 + 0.12 * Math.sin(glow.value * 60)) }, { scaleX: 0.6 + 0.4 * flame.value }],
  }));

  const smoking = phase === 'burning' || phase === 'dancing';
  return (
    <View style={styles.root} aria-hidden testID="joint">
      {smoking && PUFFS.map((index) => <Puff key={index} index={index} />)}
      <Animated.View style={[styles.fill, handStyle]}>
        <Picture>
          {/* Zeigefinger liegt hinter dem Joint */}
          <Path d="M320 64 Q252 52 188 92" {...finger} stroke={FINGER} />
        </Picture>
      </Animated.View>
      <Animated.View style={[styles.fill, phase === 'stealing' || phase === 'gone' ? null : handStyle]}>
        <Animated.View style={[styles.fill, jointStyle]}>
          <Picture>
            <G transform="translate(40 68) rotate(14)">
              <Polygon points="0,-15 160,-8 160,8 0,15" fill={colors.cream} />
              <Polygon points="0,0 160,0 160,8 0,15" fill={colors.creamDim} />
              <Rect x={132} y={-9} width={30} height={18} fill={colors.creamDim} />
              <Polygon
                points="-8,-11 12,-15 16,0 12,15 -8,11"
                fill={phase === 'unlit' || phase === 'fetching' ? colors.creamDim : colors.red}
              />
            </G>
          </Picture>
          <Animated.View style={[styles.glow, phase === 'stealing' ? null : glowStyle]}>
            <Svg width={44} height={44} viewBox="0 0 44 44">
              <Circle cx={22} cy={22} r={18} fill={colors.lure} opacity={0.25} />
              <Circle cx={22} cy={22} r={7} fill={colors.lure} />
            </Svg>
          </Animated.View>
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.fill, handStyle]}>
        <Picture>
          {/* Handfläche, eingerollte Finger, darüber der Daumen */}
          <Path d="M320 62 Q262 62 232 92 V150 L320 180 Z" fill={PALM} />
          <Path d="M320 184 Q280 188 258 174" {...finger} stroke={PALM} />
          <Path d="M320 156 Q270 166 240 148" {...finger} stroke={FINGER} />
          <Path d="M320 112 Q250 136 194 120" {...finger} stroke={THUMB} />
          <Ellipse cx={189} cy={116} rx={11} ry={7} rotation={16} origin="189, 116" fill={NAIL} />
        </Picture>
      </Animated.View>
      {phase === 'lighting' && (
        <Animated.View style={[styles.flame, flameStyle]}>
          <Svg width={34} height={54} viewBox="0 0 34 54">
            <Path d="M17 0 Q36 30 27 46 Q17 58 7 46 Q-2 30 17 0 Z" fill={colors.lure} />
            <Path d="M17 22 Q26 38 21 48 Q17 53 13 48 Q8 38 17 22 Z" fill={colors.cream} />
          </Svg>
        </Animated.View>
      )}
      {phase === 'stealing' && <Thief flight={flight} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: WIDTH, height: HEIGHT, alignSelf: 'flex-end', pointerEvents: 'none' },
  fill: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  overflow: { overflow: 'visible' },
  glow: { position: 'absolute', left: TIP.x - 22, top: TIP.y - 22 },
  flame: {
    position: 'absolute',
    left: TIP.x - 17,
    top: TIP.y - 44,
    transformOrigin: '50% 100%',
  },
  // Schnabelspitze bei 160/61 liegt auf der Mitte des Joints.
  thief: {
    position: 'absolute',
    left: 62 - 160,
    top: 44 - 61,
    width: 170,
    height: 120,
    transformOrigin: `${(160 / 170) * 100}% ${(61 / 120) * 100}%`,
  },
  wing: { transformOrigin: `50% ${(66 / 120) * 100}%` },
  puff: {
    position: 'absolute',
    left: TIP.x - 11,
    top: TIP.y - 22,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.cream,
  },
});
