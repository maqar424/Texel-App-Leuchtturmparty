import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { JOINT_STOLEN } from '../content/story';
import { colors, STAGE } from '../theme';
import { Gull, Sea, Sheep } from './Arrival';
import { Cutout, Grain, Layer, place, type SceneProps } from './sprites';
import { useClock, useOnSquall, wave, type Clock } from './wind';

const MOON = { x: 490, y: 420, r: 150 };

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 397) % 900,
  y: 20 + ((i * 211) % 680),
  r: 1.6 + (i % 3) * 0.9,
})).filter(({ x, y }) => Math.hypot(x - MOON.x, y - MOON.y) > 240);

const Sky = memo(function Sky() {
  const { x, y, r } = MOON;
  return (
    <Layer>
      <Rect width={900} height={1600} fill={colors.nightSoft} />
      <Circle cx={x} cy={y} r={620} fill="#102A38" />
      <Circle cx={x} cy={y} r={460} fill={colors.petrolDark} />
      <Circle cx={x} cy={y} r={330} fill={colors.petrol} />
      <Circle cx={x} cy={y} r={230} fill={colors.petrolLight} />
      {STARS.map((star, i) => (
        <Circle key={i} cx={star.x} cy={star.y} r={star.r} fill={colors.cream} opacity={0.75} />
      ))}
      <Circle cx={x} cy={y} r={r} fill={colors.cream} />
      <Path d={`M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r} A${r * 1.25} ${r * 1.25} 0 0 1 ${x} ${y - r} Z`} fill={colors.creamDim} />
      <G fill={colors.creamDim} opacity={0.75}>
        <Ellipse cx={x + 40} cy={y - 62} rx={34} ry={26} />
        <Ellipse cx={x + 78} cy={y + 8} rx={20} ry={17} />
        <Ellipse cx={x + 16} cy={y + 54} rx={42} ry={30} />
        <Circle cx={x - 34} cy={y - 14} r={13} />
        <Circle cx={x + 74} cy={y + 72} r={11} />
      </G>
    </Layer>
  );
});

/** Wolkenband, das langsam vor dem Mond vorbeizieht. */
function Cloud({ clock, y, d, phase, opacity }: { clock: Clock; y: number; d: string; phase: number; opacity: number }) {
  const box = { x: -300, y, width: 1500, height: 120 };
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: `${14 * Math.sin((clock.value / 5) * 2 * Math.PI + phase)}%` }],
  }));
  return (
    <Animated.View style={[place(box), style]}>
      <Cutout box={{ ...box, y: 0 }}>
        <Path d={d} fill={colors.petrolDark} opacity={opacity} />
      </Cutout>
    </Animated.View>
  );
}

/** Mondlicht auf dem Wasser. */
const GLITTER = [
  { y: 818, width: 190, phase: 0 },
  { y: 834, width: 120, phase: 2 },
  { y: 850, width: 160, phase: 4 },
  { y: 868, width: 90, phase: 1 },
  { y: 886, width: 130, phase: 3 },
];

function Glitter({ clock, y, width, phase }: { clock: Clock } & (typeof GLITTER)[number]) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.7 + 0.25 * wave(clock.value, 9, phase),
    transform: [{ scaleX: 1 + 0.25 * wave(clock.value, 7, phase) }],
  }));
  return (
    <Animated.View
      style={[place({ x: MOON.x - width / 2, y, width, height: 6 }), styles.glitter, style]}
    />
  );
}

/** Fußspuren vom Weg hierher, zur Tür hin größer. Es sind nur deine. */
const TRACKS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return {
    x: 690 - 130 * t + 34 * Math.sin(t * 5) + (i % 2 ? 1 : -1) * (5 + 6 * t),
    y: 946 + 168 * t,
    s: 0.5 + 0.7 * t,
  };
});

/** Oberkante der Düne, von links nach rechts. */
const DUNE_TOP = [
  { x: 0, y: 1150 },
  { x: 300, y: 1120 },
  { x: 470, y: 1060 },
  { x: 640, y: 1022 },
  { x: 790, y: 1016 },
  { x: 900, y: 1050 },
];
function duneTop(x: number) {
  for (let i = 1; i < DUNE_TOP.length; i++) {
    const a = DUNE_TOP[i - 1];
    const b = DUNE_TOP[i];
    if (x <= b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return DUNE_TOP[DUNE_TOP.length - 1].y;
}

/** Strandhafer über die ganze Düne, vorn größer. Feste Zufallszahlen, damit nichts springt. */
const DUNE_GRASS = (() => {
  let seed = 11;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tufts: { x: number; y: number; h: number; light: boolean }[] = [];
  for (let row = 0; row < 7; row++) {
    for (let x = -10 + row * 13; x < 910; x += 34 + row * 4) {
      const jx = x + (next() - 0.5) * 26;
      const y = duneTop(jx) + 6 + row * 40 + next() * 22;
      if (y > 1380) continue;
      tufts.push({ x: jx, y, h: 26 + row * 7 + next() * 18, light: next() > 0.55 });
    }
  }
  return tufts;
})();

const tuft = ({ x, y, h }: { x: number; y: number; h: number }) =>
  `M${x} ${y} q-6 ${-h * 0.6} -14 ${-h} M${x + 4} ${y} q2 ${-h * 0.7} 10 ${-h * 0.9} M${x + 2} ${y} v${-h * 0.8} M${x - 3} ${y} q-10 ${-h * 0.3} -20 ${-h * 0.55}`;

/** Strand im Mondlicht: Brandungssaum, nasser Sand, trockener Sand mit Rippeln. */
const Beach = memo(function Beach() {
  return (
    <Layer>
      <Path d="M0 892 Q140 866 300 900 Q470 934 640 900 Q780 872 900 892 V1600 H0 Z" fill={colors.cream} />
      <Path d="M0 900 Q140 874 300 908 Q470 942 640 908 Q780 880 900 900 V1600 H0 Z" fill="#6F6A58" />
      <Path d="M0 930 Q150 906 310 936 Q480 966 650 934 Q780 910 900 930 V1600 H0 Z" fill="#A3966F" />
      <Path d="M0 1010 Q170 1030 330 1066 Q560 1108 900 1006 V1600 H0 Z" fill="#8E8160" />
      <G stroke="#8E8160" strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M130 960 Q190 950 250 964 M420 990 Q490 1000 550 988 M720 962 Q790 948 860 960 M150 1000 Q190 994 230 1004" />
      </G>
      <G stroke="#76694E" strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M160 1086 Q220 1078 270 1094 M440 1116 Q520 1120 590 1106 M700 1074 Q770 1060 850 1066 M780 1108 Q830 1098 880 1102" />
      </G>
      {TRACKS.map(({ x, y, s }, i) => (
        <Ellipse key={i} cx={x} cy={y} rx={5 * s} ry={8 * s} fill="#5E543F" />
      ))}
      {/* Düne direkt unter dem Turm, dicht mit Strandhafer bewachsen */}
      <Path d="M0 1150 Q150 1128 300 1120 Q470 1040 640 1022 Q790 1010 900 1050 V1600 H0 Z" fill="#4C5A3B" />
      <Path d="M640 1022 Q790 1010 900 1050 V1600 H560 Q700 1300 640 1022 Z" fill="#3A4630" />
      <Path d="M300 1120 Q470 1040 640 1022 Q520 1060 420 1130 Z" fill="#6E7D52" opacity={0.6} />
      {/* Ein paar sandige Stellen schauen noch durch */}
      <G fill="#7C7052" opacity={0.55}>
        <Ellipse cx={210} cy={1196} rx={46} ry={9} />
        <Ellipse cx={560} cy={1120} rx={38} ry={7} />
      </G>
      <G stroke="#33402B" strokeWidth={4} strokeLinecap="round" fill="none">
        {DUNE_GRASS.filter((t) => !t.light).map((t, i) => (
          <Path key={i} d={tuft(t)} />
        ))}
      </G>
      <G stroke="#71834F" strokeWidth={3.5} strokeLinecap="round" fill="none">
        {DUNE_GRASS.filter((t) => t.light).map((t, i) => (
          <Path key={i} d={tuft(t)} />
        ))}
      </G>
      {/* Muscheln und Treibholz */}
      <G fill={colors.cream}>
        <Circle cx={462} cy={958} r={4} />
        <Circle cx={190} cy={1042} r={4} />
        <Circle cx={806} cy={1032} r={5} />
      </G>
      <Path d="M760 1000 L836 988 M792 995 L806 980" stroke="#4A4130" strokeWidth={7} strokeLinecap="round" />
    </Layer>
  );
});

const POSTS = [150, 262, 374, 486, 598, 710, 822];

const Railing = memo(function Railing() {
  return (
    <Layer>
      {/* Balkonboden */}
      <Path d="M0 1385 H900 V1600 H0 Z" fill="#0B1B24" />
      <Path d="M0 1385 H900 V1397 H0 Z" fill="#1D3B45" />
      <Path d="M150 1397 L60 1600 M330 1397 L280 1600 M510 1397 V1600 M690 1397 L740 1600 M860 1397 L950 1600" stroke={colors.night} strokeWidth={5} />
      {/* Geländer */}
      {POSTS.map((x) => (
        <G key={x}>
          <Rect x={x} y={1150} width={18} height={240} fill={colors.night} />
          <Rect x={x + 14} y={1150} width={4} height={240} fill={colors.petrolLight} opacity={0.7} />
        </G>
      ))}
      <Rect x={0} y={1290} width={900} height={14} fill={colors.night} />
      <Rect x={0} y={1128} width={900} height={36} fill="#33282A" />
      <Rect x={0} y={1128} width={900} height={8} fill="#8C8370" />
      {/* Kerben, die letzte frisch */}
      <G stroke={colors.night} strokeWidth={5}>
        <Path d="M606 1140 V1160 M620 1140 V1160 M634 1140 V1160 M648 1140 V1160 M662 1140 V1160 M676 1140 V1160 M690 1140 V1160 M704 1140 V1160 M718 1140 V1160" />
      </G>
      <Path d="M732 1140 V1160" stroke={colors.cream} strokeWidth={5} />

      {/* Turmwand mit offener Tür */}
      <Path d="M0 0 H92 L128 1400 H0 Z" fill={colors.redDark} />
      <Path d="M76 0 H92 L128 1400 H110 Z" fill={colors.red} />
      <G fill="#4E1619">
        <Polygon points="0,330 100,326 101,340 0,344" />
        <Polygon points="0,480 104,476 105,490 0,494" />
      </G>
      <Path d="M0 600 Q62 596 84 690 L100 1392 H0 Z" fill={colors.night} />
      <Path d="M0 622 Q50 622 68 700 L82 1386 H0 Z" fill="#35464A" />
      <Path d="M0 622 Q28 622 40 700 L50 1386 H0 Z" fill="#8C999C" opacity={0.45} />
    </Layer>
  );
});

/** Verkleinert eine ganze Zeichenfläche, hier für Bockhard weit unten. */
const FAR = 0.4;
const SHEEP_BOX = {
  x: 330 - 215 * FAR,
  y: 1072 - 1262 * FAR,
  width: STAGE.width * FAR,
  height: STAGE.height * FAR,
};
const SEA_BOX = { x: 0, y: -80, width: STAGE.width, height: STAGE.height };

/** Balkon auf Etage 2: Mond, Meer und weit unten Bockhard. */
export function Balcony({ effect, flags, onSquall }: SceneProps) {
  const clock = useClock();
  useOnSquall(clock, onSquall);
  // Solange der Raub noch läuft, ist sie vorne im Bild.
  const stolen = !!flags?.includes(JOINT_STOLEN) && effect !== 'gull';
  return (
    <Animated.View style={StyleSheet.absoluteFill}>
      <Sky />
      <Cloud
        clock={clock}
        y={430}
        phase={0.6}
        opacity={0.85}
        d="M0 70 Q160 20 330 52 Q460 10 620 44 Q790 14 900 56 Q1100 30 1300 70 Q1000 92 700 84 Q300 100 0 70 Z"
      />
      <Cloud
        clock={clock}
        y={250}
        phase={3.4}
        opacity={0.6}
        d="M200 50 Q340 18 480 44 Q600 22 760 54 Q560 72 200 50 Z"
      />
      <Animated.View style={place(SEA_BOX)}>
        <Sea clock={clock} />
      </Animated.View>
      {GLITTER.map((line) => (
        <Glitter key={line.y} clock={clock} {...line} />
      ))}
      {/* Nach dem Raub dreht die Diebin rauchend ihre Runden vor dem Mond. */}
      {stolen && (
        <Gull clock={clock} x={560} y={330} s={1} rangeX={150} rangeY={50} phase={0.2} ember />
      )}
      <Gull clock={clock} x={770} y={600} s={0.5} rangeX={-70} rangeY={22} phase={0.9} />
      <Beach />
      <Animated.View style={place(SHEEP_BOX)}>
        <Sheep clock={clock} />
      </Animated.View>
      <Railing />
      <Grain />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ glitter: { backgroundColor: colors.cream } });
