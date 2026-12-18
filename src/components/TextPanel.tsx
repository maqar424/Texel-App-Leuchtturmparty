import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Choice, Speaker, Step } from '../game/types';
import { colors, fonts } from '../theme';
import { PosterButton } from './PosterButton';

interface Props {
  step: Step;
  choices: Choice[];
  /** Es gibt gerade etwas zu sehen, weiterblättern geht noch nicht. */
  waiting: boolean;
  onAdvance: () => void;
  onChoose: (index: number) => void;
}

const SPEAKER_NAMES: Record<Speaker, string | null> = {
  narrator: null,
  thought: 'Du denkst',
  player: 'Du',
  sheep: 'Bockhard das Schaf',
  captain: 'Kapitän',
  sailor: 'Tänzer',
  butcher: 'Seemann',
};

export function TextPanel({ step, choices, waiting, onAdvance, onChoose }: Props) {
  const name = SPEAKER_NAMES[step.speaker];
  const content = (
    <View aria-live="polite">
      {name && <Text style={styles.speaker}>{name}</Text>}
      <Text style={[styles.text, step.speaker === 'thought' && styles.thought]}>
        {step.speaker === 'thought' ? `„${step.text}“` : step.text}
      </Text>
    </View>
  );

  if (choices.length > 0) {
    return (
      <View style={styles.panel} testID="text-panel">
        {content}
        <View style={styles.choices}>
          {choices.map((choice, index) => (
            <View key={choice.label} style={styles.choice}>
              <PosterButton
                label={choice.label}
                stretch
                variant={index === 0 ? 'solid' : 'outline'}
                onPress={() => onChoose(index)}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <Pressable
      role="button"
      disabled={waiting}
      onPress={onAdvance}
      style={styles.panel}
      testID="text-panel"
    >
      {content}
      <Text aria-hidden style={styles.more}>
        {waiting ? '…' : 'weiter ›'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    minHeight: 132,
    padding: 18,
    paddingBottom: 14,
    justifyContent: 'space-between',
    backgroundColor: colors.night,
    borderTopWidth: 3,
    borderColor: colors.red,
  },
  speaker: {
    color: colors.lure,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    marginBottom: 4,
  },
  text: { color: colors.cream, fontFamily: fonts.body, fontSize: 19, lineHeight: 26 },
  thought: { fontFamily: fonts.bodyItalic },
  more: {
    alignSelf: 'flex-end',
    marginTop: 8,
    color: colors.creamDim,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  // Nebeneinander, damit das Textfeld auf kleinen Displays die Szene nicht verdeckt.
  choices: { flexDirection: 'row', gap: 10, marginTop: 14 },
  choice: { flex: 1, flexDirection: 'row' },
});
