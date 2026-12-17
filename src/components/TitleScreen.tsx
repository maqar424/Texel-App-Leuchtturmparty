import { StyleSheet, Text, View } from 'react-native';

import { Arrival } from '../scenes/Arrival';
import { colors, fonts } from '../theme';
import { VERSION } from '../version';
import { PosterButton } from './PosterButton';
import { Stage, useStageSize } from './Stage';

interface Props {
  onNewGame: () => void;
  onContinue?: () => void;
}

export function TitleScreen({ onNewGame, onContinue }: Props) {
  const { width } = useStageSize();

  return (
    <Stage
      footer={
        <View style={styles.footer}>
          {onContinue && <PosterButton label="Weiterspielen" onPress={onContinue} />}
          <PosterButton
            label="Neues Spiel"
            variant={onContinue ? 'outline' : 'solid'}
            onPress={onNewGame}
          />
          <Text style={styles.notice}>Ab 18. Enthält Horror und Drogenkonsum.</Text>
          <Text style={styles.version}>{`Version ${VERSION}`}</Text>
        </View>
      }
    >
      <Arrival />
      <View style={styles.header}>
        <Text role="heading" style={[styles.title, { fontSize: width * 0.09 }]}>
          Leuchtturmparty
        </Text>
        <Text style={styles.subtitle}>Texel erwartet dich</Text>
      </View>
    </Stage>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: '3%', left: 0, right: 0, alignItems: 'center' },
  title: { color: colors.cream, fontFamily: fonts.title },
  subtitle: { color: colors.lure, fontFamily: fonts.bodyBold, fontSize: 18 },
  footer: { padding: 20, gap: 12, backgroundColor: colors.night },
  version: {
    color: colors.creamDim,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
  },
  notice: {
    color: colors.creamDim,
    fontFamily: fonts.body,
    fontSize: 15,
    textAlign: 'center',
  },
});
