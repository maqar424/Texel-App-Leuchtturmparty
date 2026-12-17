import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { setMuted, useMuted } from '../audio/sound';
import { colors } from '../theme';

export function SoundButton() {
  const muted = useMuted();
  return (
    <Pressable
      role="button"
      aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}
      onPress={() => setMuted(!muted)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Svg width={26} height={26} viewBox="0 0 24 24">
        <Path d="M3 9 H7 L12 4.5 V19.5 L7 15 H3 Z" fill={colors.cream} />
        <Path
          d={muted ? 'M15.5 9 L21 15 M21 9 L15.5 15' : 'M15 9 Q17.5 12 15 15 M17.8 6 Q22.5 12 17.8 18'}
          stroke={colors.cream}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Unterhalb von Titel und Kamera-Aussparung.
  button: {
    position: 'absolute',
    top: '11%',
    right: 8,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});
