import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { story } from '../content/story';
import type { SceneId } from '../game/types';
import { colors, fonts } from '../theme';
import { useStageSize } from './Stage';

const SCENES = Object.keys(story.scenes) as SceneId[];

/** Der Balkon gehört noch zur dritten Szene. */
function number(id: SceneId, index: number) {
  if (id === 'balcony') return `${index}b`;
  return index > SCENES.indexOf('balcony') ? index : index + 1;
}

/** Sprungmenü für die Entwicklung, siehe `src/dev.ts`. */
export function DevMenu({ onJump }: { onJump: (sceneId: SceneId) => void }) {
  const [open, setOpen] = useState(false);
  const { width, height } = useStageSize();
  return (
    <View style={[styles.root, { width, top: height * 0.11 }]}>
      <Pressable
        role="button"
        aria-label="Entwicklermenü"
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        style={styles.toggle}
      >
        <Text style={styles.toggleLabel}>DEV</Text>
      </Pressable>
      {open && (
        <View style={styles.menu}>
          {SCENES.map((id, index) => (
            <Pressable
              key={id}
              role="button"
              onPress={() => {
                setOpen(false);
                onJump(id);
              }}
              style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
            >
              <Text style={styles.label}>{`${number(id, index)} · ${story.scenes[id].title}`}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'flex-start',
    paddingLeft: 8,
    pointerEvents: 'box-none',
  },
  toggle: { minWidth: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  toggleLabel: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.creamDim,
    color: colors.creamDim,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  menu: { backgroundColor: colors.night, borderWidth: 2, borderColor: colors.creamDim },
  entry: { minHeight: 46, paddingHorizontal: 16, justifyContent: 'center' },
  pressed: { backgroundColor: colors.petrol },
  label: { color: colors.cream, fontFamily: fonts.body, fontSize: 17 },
});
