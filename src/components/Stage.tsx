import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, STAGE } from '../theme';
import { SoundButton } from './SoundButton';

interface Props {
  children: ReactNode;
  /** Liegt am unteren Bildschirmrand über der Szene. */
  footer: ReactNode;
}

/** Größte Szene, die vollständig in das Fenster passt. */
export function useStageSize() {
  const window = useWindowDimensions();
  const scale = Math.min(window.width / STAGE.width, window.height / STAGE.height);
  return { width: STAGE.width * scale, height: STAGE.height * scale };
}

/** Zeigt die Szene immer vollständig im Hochformat, ohne sie zu beschneiden. */
export function Stage({ children, footer }: Props) {
  const { width, height } = useStageSize();

  return (
    <View style={styles.root}>
      <View style={[styles.scene, { width, height }]}>
        {children}
        <SoundButton />
      </View>
      <View style={[styles.footer, { width }]}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', backgroundColor: colors.night, overflow: 'hidden' },
  scene: { overflow: 'hidden' },
  footer: { position: 'absolute', bottom: 0, pointerEvents: 'box-none' },
});
