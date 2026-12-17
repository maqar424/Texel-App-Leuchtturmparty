import { StyleSheet, Text, View } from 'react-native';

import { PosterButton } from '../components/PosterButton';
import type { EmptyScene as EmptySceneData } from '../game/types';
import { colors, fonts } from '../theme';

interface Props {
  scene: EmptySceneData;
  onNext: () => void;
  onRestart: () => void;
}

/** Platzhalter, bis die Szene einen Inhalt bekommt. */
export function EmptyScene({ scene, onNext, onRestart }: Props) {
  return (
    <View style={[styles.root, { backgroundColor: scene.color }]}>
      <Text role="heading" style={styles.title}>
        {scene.title}
      </Text>
      {scene.next ? (
        <PosterButton label="Weiter" onPress={onNext} />
      ) : (
        <PosterButton label="Neu starten" onPress={onRestart} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  title: { color: colors.cream, fontFamily: fonts.title, fontSize: 44 },
});
