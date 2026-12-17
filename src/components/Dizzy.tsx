import { useEffect, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useClock, wave } from '../scenes/wind';

const ONSET_MS = 5000;

interface Props {
  /** 0 ist nüchtern, 1 volle Wirkung. */
  strength: number;
  children: ReactNode;
}

/** Lässt die Szene schwanken und in Wellen verschwimmen. Textfeld und Knöpfe bleiben scharf. */
export function Dizzy({ strength, children }: Props) {
  const reducedMotion = useReducedMotion();
  const clock = useClock();
  const level = useSharedValue(0);

  useEffect(() => {
    // Setzt langsam ein, ein Neustart macht sofort nüchtern.
    level.value =
      strength === 0 || reducedMotion ? strength : withTiming(strength, { duration: ONSET_MS });
  }, [level, reducedMotion, strength]);

  const style = useAnimatedStyle(() => {
    const s = level.value;
    if (s === 0) return { filter: 'none', transform: [{ rotate: '0deg' }, { scaleX: 1 }, { scaleY: 1 }] };
    const t = clock.value;
    // Auf halbe Pixel gerundet, damit der Browser nicht in jedem Bild neu weichzeichnet.
    const blur = reducedMotion ? 1 : Math.round(2 * s * (0.8 + 1.4 * wave(t, 3) * wave(t, 5, 1))) / 2;
    return {
      filter: blur > 0 ? `blur(${blur}px)` : 'none',
      transform: [
        { rotate: `${1.8 * s * wave(t, 3)}deg` },
        // Etwas vergrößert, damit beim Schwanken kein Rand sichtbar wird.
        { scaleX: 1 + s * (0.085 + 0.02 * wave(t, 4)) },
        { scaleY: 1 + s * (0.04 + 0.02 * wave(t, 5, 2)) },
      ],
    };
  });

  return (
    <Animated.View
      testID={strength > 0 ? 'dizzy' : undefined}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </Animated.View>
  );
}
