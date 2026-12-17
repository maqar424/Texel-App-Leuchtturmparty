import { Pressable, StyleSheet } from 'react-native';

import type { Hotspot } from '../game/types';
import { colors, STAGE } from '../theme';

interface Props {
  hotspots: Hotspot[];
  highlighted: boolean;
  onPress: (id: string) => void;
}

const percent = (value: number, total: number) => `${(value / total) * 100}%` as const;

export function HotspotLayer({ hotspots, highlighted, onPress }: Props) {
  return hotspots.map(({ id, label, rect }) => (
    <Pressable
      key={id}
      role="button"
      aria-label={label}
      onPress={() => onPress(id)}
      style={[
        styles.hotspot,
        {
          left: percent(rect.x, STAGE.width),
          top: percent(rect.y, STAGE.height),
          width: percent(rect.width, STAGE.width),
          height: percent(rect.height, STAGE.height),
        },
        highlighted && styles.highlighted,
      ]}
    />
  ));
}

const styles = StyleSheet.create({
  hotspot: {
    position: 'absolute',
    minWidth: 44,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  highlighted: { borderColor: colors.lure, backgroundColor: 'rgba(244, 185, 66, 0.2)' },
});
