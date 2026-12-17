import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'outline';
  /** Füllt den verfügbaren Platz einer Zeile. */
  stretch?: boolean;
}

export function PosterButton({ label, onPress, variant = 'solid', stretch }: Props) {
  const outline = variant === 'outline';
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.outline,
        stretch && styles.stretch,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, outline && styles.outlineLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cream,
    borderWidth: 2,
    borderColor: colors.cream,
  },
  outline: { backgroundColor: 'transparent' },
  stretch: { flex: 1 },
  pressed: { opacity: 0.7 },
  label: { color: colors.night, fontFamily: fonts.bodyBold, fontSize: 18, textAlign: 'center' },
  outlineLabel: { color: colors.cream },
});
