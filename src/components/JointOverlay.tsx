import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { colors } from '../theme';

const WIDTH = 150;
const HEIGHT = 105;
/** Spitze des Joints in Pixeln innerhalb des Overlays. */
const TIP = { x: 20, y: 34 };
const PUFFS = [0, 1, 2];
const PUFF_DURATION = 4200;
const THUMB = '#437F80';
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

/** Die Hand mit dem Joint. In jeder Szene zu sehen, fängt keine Berührungen ab. */
export function JointOverlay() {
  const reducedMotion = useReducedMotion();
  const glow = useSharedValue(0.5);

  useEffect(() => {
    if (reducedMotion) return;
    glow.value = withRepeat(withTiming(1, { duration: 1700 }), -1, true);
  }, [glow, reducedMotion]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View style={styles.root} aria-hidden testID="joint">
      {PUFFS.map((index) => (
        <Puff key={index} index={index} />
      ))}
      <Svg width={WIDTH} height={HEIGHT} viewBox="0 0 300 210">
        {/* Zeigefinger liegt hinter dem Joint */}
        <Path d="M320 64 Q252 52 188 92" {...finger} stroke={colors.petrolLight} />
        {/* Joint */}
        <G transform="translate(40 68) rotate(14)">
          <Polygon points="0,-15 160,-8 160,8 0,15" fill={colors.cream} />
          <Polygon points="0,0 160,0 160,8 0,15" fill={colors.creamDim} />
          <Rect x={132} y={-9} width={30} height={18} fill={colors.creamDim} />
          <Polygon points="-8,-11 12,-15 16,0 12,15 -8,11" fill={colors.red} />
        </G>
        {/* Handfläche, eingerollte Finger, darüber der Daumen */}
        <Path d="M320 62 Q262 62 232 92 V150 L320 180 Z" fill={colors.petrol} />
        <Path d="M320 184 Q280 188 258 174" {...finger} stroke={colors.petrol} />
        <Path d="M320 156 Q270 166 240 148" {...finger} stroke={colors.petrolLight} />
        <Path d="M320 112 Q250 136 194 120" {...finger} stroke={THUMB} />
        <Ellipse cx={189} cy={116} rx={11} ry={7} rotation={16} origin="189, 116" fill={colors.cream} />
      </Svg>
      <Animated.View style={[styles.glow, glowStyle]}>
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Circle cx={22} cy={22} r={18} fill={colors.lure} opacity={0.25} />
          <Circle cx={22} cy={22} r={7} fill={colors.lure} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: WIDTH, height: HEIGHT, alignSelf: 'flex-end', pointerEvents: 'none' },
  glow: { position: 'absolute', left: TIP.x - 22, top: TIP.y - 22 },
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
