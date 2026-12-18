import { memo } from 'react';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { WOOD, WOOD_DARK } from './Entrance';
import { Cutout, Layer, place } from './sprites';
import { type Clock } from './wind';

/*
 * Kommt auf Etage 3. Hotspot „Schafskopf an der Wand“, Texte bisher:
 *   Erzähler: An der Wand hängt ein Schafskopf. Darunter ist etwas Dunkles heruntergelaufen. Es glänzt noch.
 *   Gedanke: Sieht aus wie Bockhard. Bestimmt ’n Fanartikel.
 *   Gedanke: Da hat wer gekleckert. Kann passieren, ist ja ’ne Party.
 */

const DROP = { x: 112, y: 690, width: 12, height: 16 };

/** Schafskopf an der Wand. Darunter läuft es noch. */
export const Trophy = memo(function Trophy({ clock }: { clock: Clock }) {
  const drop = useAnimatedStyle(() => {
    // Löst sich alle acht Sekunden und kriecht die Wand hinunter.
    const t = (clock.value * 3) % 1;
    return {
      opacity: t < 0.7 ? Math.min(1, t * 10, (0.7 - t) * 8) : 0,
      transform: [{ translateY: `${1150 * Math.min(1, t / 0.7) ** 1.6}%` }],
    };
  });
  return (
    <>
      <Layer>
        {/* Blut */}
        <G fill="#5A1A1D">
          <Path d="M82 660 H156 V690 Q152 704 148 690 V760 Q143 776 138 760 V700 Q134 692 130 702 V842 Q124 862 118 842 V706 Q113 694 108 706 V792 Q103 806 98 792 V694 Q92 704 88 692 Q82 684 82 660 Z" />
        </G>
        <Path d="M121 700 V836 M101 700 V786" stroke="#7E2A2A" strokeWidth={3} strokeLinecap="round" />
        {/* Holzbrett */}
        <Path d="M120 508 Q186 518 184 592 Q180 660 120 694 Q60 660 56 592 Q54 518 120 508 Z" fill={WOOD_DARK} />
        <Path d="M120 520 Q174 528 172 592 Q168 650 120 680 Q72 650 68 592 Q66 528 120 520 Z" fill={WOOD} />
        {/* Wolle am Hals */}
        <G fill="#8E897D">
          <Circle cx={88} cy={640} r={20} />
          <Circle cx={120} cy={654} r={23} />
          <Circle cx={152} cy={640} r={20} />
        </G>
        <Path d="M74 652 Q96 644 120 660 Q144 644 168 650 Q160 678 120 682 Q82 678 74 652 Z" fill="#5A1A1D" />
        {/* Kopf */}
        <G fill="#14181B">
          <Path d="M80 572 Q58 572 38 596 Q62 610 86 594 Z" />
          <Path d="M160 572 Q182 572 202 596 Q178 610 154 594 Z" />
          <Path d="M78 556 Q120 528 162 556 Q170 616 146 656 Q120 676 94 656 Q70 616 78 556 Z" />
        </G>
        <G fill="#A9A395">
          <Circle cx={94} cy={548} r={20} />
          <Circle cx={120} cy={538} r={23} />
          <Circle cx={146} cy={548} r={20} />
        </G>
        {/* Trübe, halb offene Augen */}
        <G fill="#8F8A72">
          <Ellipse cx={100} cy={594} rx={12} ry={10} />
          <Ellipse cx={140} cy={594} rx={12} ry={10} />
        </G>
        <G fill="#14181B">
          <Path d="M86 582 H114 V593 Q100 588 86 595 Z" />
          <Path d="M126 582 H154 V595 Q140 588 126 593 Z" />
          <Rect x={93} y={596} width={14} height={4} />
          <Rect x={133} y={596} width={14} height={4} />
        </G>
        <Path d="M110 640 L120 648 L130 640 M120 648 V656" stroke="#8E897D" strokeWidth={4} fill="none" />
        <Path d="M124 656 Q134 662 132 674" stroke="#7E2A2A" strokeWidth={6} strokeLinecap="round" fill="none" />
      </Layer>
      <Animated.View style={[place(DROP), drop]}>
        <Cutout box={DROP}>
          <Path d="M118 690 Q125 700 118 706 Q111 700 118 690 Z" fill="#8A2C2C" />
        </Cutout>
      </Animated.View>
    </>
  );
});

