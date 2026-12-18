import { memo, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { CHAIR_EMPTY, CLIMB_MS, DRANK, RADIO_ON } from '../content/story';
import type { Effect } from '../game/types';
import { colors } from '../theme';
import { createRatRun, nextRatDelay, type RatRun } from './ratRun';
import { Cutout, Grain, Layer, place, rooted, type SceneProps } from './sprites';
import { squall, useClock, useOnSquall, wave, type Clock } from './wind';

export const SKIN = '#8F8374';
export const SKIN_DARK = '#696157';
export const FLOOR = '#2A2A2C';
export const FLOOR_DARK = '#1E1F22';
export const WOOD = '#4A4541';
export const WOOD_DARK = '#35322F';
/** Mattes Licht. Kräftige Farben haben hier nur Luftballons und Girlande. */
export const LIGHT = '#C9BC93';
export const WALL = ['#1B262B', '#202D32', '#29383C', '#35464A', '#435456'];

const STEPS = Array.from({ length: 8 }, (_, i) => ({ x: 600 + i * 40, y: 1000 - i * 62 }));
const STAIRS = `M600 1062 ${STEPS.map(({ x, y }) => `L${x} ${y + 62} V${y}`).join(' ')} H900 V1100 H600 Z`;

const Room = memo(function Room() {
  return (
    <Layer>
      <Rect width={900} height={1600} fill={WALL[0]} />
      {/* Lichtkreise der Lampe auf der runden Wand */}
      <Circle cx={450} cy={420} r={520} fill={WALL[1]} />
      <Circle cx={450} cy={420} r={390} fill={WALL[2]} />
      <Circle cx={450} cy={420} r={260} fill={WALL[3]} />
      <Circle cx={450} cy={420} r={150} fill={WALL[4]} />
      {/* Mauerfugen */}
      <G stroke={colors.night} strokeWidth={3} opacity={0.28} fill="none">
        <Path d="M0 330 Q450 290 900 330 M0 470 Q450 440 900 470 M0 610 Q450 590 900 610 M0 750 Q450 740 900 750 M0 890 Q450 888 900 890" />
        <Path d="M120 323 V462 M330 307 V447 M590 308 V448 M780 320 V460 M40 468 V608 M270 452 V598 M500 450 V594 M700 455 V600 M330 596 V743 M610 595 V743 M560 741 V888 M290 743 V889 M460 742 V888" />
      </G>
      {/* Balkendecke */}
      <Path d="M0 0 H900 V190 Q450 130 0 190 Z" fill={colors.night} />
      <G fill="#141C21">
        <Polygon points="110,0 190,0 150,172 96,177" />
        <Polygon points="400,0 500,0 486,158 414,158" />
        <Polygon points="710,0 790,0 804,177 750,172" />
      </G>

      {/* Dielenboden */}
      <Path d="M0 1030 Q450 960 900 1030 V1600 H0 Z" fill={FLOOR} />
      <G stroke={FLOOR_DARK} strokeWidth={5}>
        <Path d="M120 1015 L-60 1330 M240 1002 L90 1600 M350 996 L280 1600 M450 994 V1600 M550 996 L620 1600 M660 1002 L810 1600 M780 1014 L960 1330" />
      </G>
      <Ellipse cx={450} cy={1170} rx={330} ry={90} fill={LIGHT} opacity={0.07} />
      <Ellipse cx={450} cy={1170} rx={210} ry={56} fill={LIGHT} opacity={0.08} />

      {/* Von oben lockt warmes Licht */}
      <Circle cx={930} cy={430} r={210} fill={LIGHT} opacity={0.12} />
      <Circle cx={930} cy={430} r={130} fill={LIGHT} opacity={0.22} />
      <Circle cx={930} cy={430} r={64} fill={LIGHT} opacity={0.5} />

      {/* Treppe */}
      <Path d={STAIRS} fill={colors.night} />
      <G fill={WOOD}>
        {STEPS.map(({ x, y }) => (
          <Rect key={x} x={x - 10} y={y - 4} width={62} height={12} />
        ))}
      </G>
      <G stroke={WOOD_DARK} strokeWidth={9} strokeLinecap="round">
        <Path d="M604 996 V850 L900 392" fill="none" />
        <Path d="M684 872 V728 M844 624 V480" />
      </G>
    </Layer>
  );
});

const DOORWAY = 'M80 1022 V690 Q165 560 250 690 V1010 Z';

const Door = memo(function Door({ open }: { open: boolean }) {
  return (
    <Layer>
      <Path d="M62 1026 V684 Q165 532 268 684 V1010 Z" fill={colors.night} />
      {open ? (
        <G>
          {/* Draußen: letztes Licht über den Dünen */}
          <Path d={DOORWAY} fill="#4D5E60" />
          <Path d="M80 850 V690 Q165 560 250 690 V850 Z" fill="#9A9484" />
          <Path d="M80 850 Q150 820 250 862 V1010 L80 1022 Z" fill="#2F3D40" />
          <Path d="M80 920 Q170 890 250 930 V1010 L80 1022 Z" fill="#253134" />
          <Polygon points="80,1022 250,1010 470,1250 250,1310" fill={colors.cream} opacity={0.1} />
          {/* Türblatt, nach innen geschwenkt */}
          <Polygon points="80,684 18,640 18,1090 80,1022" fill={WOOD} />
          <Polygon points="80,740 18,712 18,736 80,760" fill={colors.night} />
          <Polygon points="80,930 18,956 18,980 80,950" fill={colors.night} />
        </G>
      ) : (
        <G>
          <Path d={DOORWAY} fill={WOOD} />
          <Path d="M80 1022 V690 Q102 656 124 640 V1019 Z" fill={WOOD_DARK} />
          <Path d="M124 640 V1019 M166 626 V1016 M208 640 V1013" stroke={colors.night} strokeWidth={4} />
          <G fill={colors.night}>
            <Path d="M80 738 H212 L224 748 L212 758 H80 Z" />
            <Path d="M80 936 H212 L224 946 L212 956 H80 Z" />
            <Circle cx={230} cy={856} r={5} />
          </G>
        </G>
      )}
    </Layer>
  );
});

const PENNANTS = [colors.red, colors.cream, colors.lure, colors.red, null, colors.lure, colors.cream];

/** Punkt auf der durchhängenden Schnur der Girlande. */
function cord(t: number) {
  const u = 1 - t;
  return {
    x: u * u * 285 + 2 * u * t * 420 + t * t * 590,
    y: u * u * 500 + 2 * u * t * 690 + t * t * 478,
  };
}

const LOOSE_END = { x: 560, y: 478, width: 60, height: 230 };

const Garland = memo(function Garland({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${2.5 * wave(clock.value, 6) + 5 * squall(clock.value, 590) * wave(clock.value, 20)}deg` },
    ],
  }));
  return (
    <>
      <Layer>
        <Path d="M285 500 Q420 690 590 478" stroke={colors.night} strokeWidth={4} fill="none" />
        {PENNANTS.map((fill, i) => {
          if (!fill) return null;
          const a = cord(0.06 + i * 0.13);
          const b = cord(0.06 + i * 0.13 + 0.1);
          const tip = { x: (a.x + b.x) / 2 - (b.y - a.y) * 0.5, y: (a.y + b.y) / 2 + 46 };
          return (
            <Polygon key={i} points={`${a.x},${a.y} ${b.x},${b.y} ${tip.x},${tip.y}`} fill={fill} />
          );
        })}
        <Circle cx={285} cy={500} r={6} fill={colors.night} />
        <Circle cx={590} cy={478} r={6} fill={colors.night} />
      </Layer>
      {/* Das lose Ende */}
      <Animated.View style={[place(LOOSE_END), styles.hanging, style]}>
        <Cutout box={LOOSE_END}>
          <Path d="M590 478 Q596 580 588 690" stroke={colors.night} strokeWidth={4} fill="none" />
          <Polygon points="593,520 593,562 552,546" fill={colors.red} />
          <Polygon points="593,585 592,627 550,612" fill={colors.cream} />
          <Polygon points="591,645 588,686 549,674" fill={colors.lure} />
        </Cutout>
      </Animated.View>
    </>
  );
});

interface MotionProps {
  clock: Clock;
  /** 1 im Moment, in dem die Tür zuschlägt, danach abklingend auf 0. */
  jolt: SharedValue<number>;
}

const BALLOON = { x: 270, y: 640, width: 110, height: 330 };

/** Der pralle Ballon, festgebunden am Stuhl des Seefahrers an der Wand. */
const Balloon = memo(function Balloon({ clock, jolt }: MotionProps) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${3 * wave(clock.value, 4) + 1.5 * wave(clock.value, 9, 1) - 12 * jolt.value}deg` },
    ],
  }));
  return (
    <Animated.View style={[place(BALLOON), rooted, style]}>
      <Cutout box={BALLOON}>
        <Path d="M318 762 Q300 830 322 890 T325 970" stroke={colors.creamDim} strokeWidth={3} fill="none" />
        <Path d="M318 752 L308 768 H328 Z" fill={colors.redDark} />
        <Path d="M318 756 C282 740 268 706 274 680 C280 652 298 642 318 642 C338 642 356 652 362 680 C368 706 354 740 318 756 Z" fill={colors.red} />
        <Path d="M318 756 C282 740 268 706 274 680 C280 652 298 642 318 642 C290 664 288 716 318 756 Z" fill={colors.redDark} />
        <Ellipse cx={340} cy={674} rx={7} ry={13} fill={colors.cream} opacity={0.6} />
      </Cutout>
    </Animated.View>
  );
});

const LIMP = { x: 245, y: 1135, width: 60, height: 120 };

/** Der schlaffe Ballon am Tisch. */
const LimpBalloon = memo(function LimpBalloon({ clock, jolt }: MotionProps) {
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${2 * wave(clock.value, 5, 2) + 16 * jolt.value}deg` }],
  }));
  return (
    <Animated.View style={[place(LIMP), styles.hanging, style]}>
      <Cutout box={LIMP}>
        <Path d="M272 1135 Q280 1160 275 1184" stroke={colors.creamDim} strokeWidth={3} fill="none" />
        <Path d="M275 1180 L266 1192 H284 Z" fill="#C9862F" />
        <Path d="M275 1188 C296 1196 304 1214 298 1234 C294 1250 284 1256 273 1255 C258 1254 248 1240 251 1222 C253 1206 260 1194 275 1188 Z" fill={colors.lure} />
        <Path d="M266 1204 Q260 1222 268 1238 M280 1202 Q288 1218 282 1236" stroke="#C9862F" strokeWidth={3} fill="none" />
      </Cutout>
    </Animated.View>
  );
});

/** Aussetzer der Lampe, in Sekunden ab Beginn der Schleife. Bewusst unregelmäßig. */
const OUTAGES = [8, 21, 46, 59, 83, 101];
/** Verlauf eines Aussetzers: Zeitpunkt und Dunkelheit. Selten genug, um nicht zu blitzen. */
const OUTAGE = [
  [0, 0],
  [0.06, 0.8],
  [0.3, 0.15],
  [0.5, 0.25],
  [0.62, 1],
  [1.25, 1],
  [1.4, 0.3],
  [1.9, 0],
];

/** Wie dunkel es gerade ist, weil die Lampe aussetzt: 0 bis 1. */
function outage(clock: number) {
  'worklet';
  const now = clock * 24;
  for (const start of OUTAGES) {
    const t = now - start;
    for (let i = 1; i < OUTAGE.length; i++) {
      const [from, before] = OUTAGE[i - 1];
      const [to, after] = OUTAGE[i];
      if (t >= from && t < to) return before + ((after - before) * (t - from)) / (to - from);
    }
  }
  return 0;
}

/** Legt sich über den Raum, während die Lampe aussetzt. */
const Darkness = memo(function Darkness({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => ({ opacity: 0.62 * outage(clock.value) }));
  return <Animated.View style={[StyleSheet.absoluteFill, styles.darkness, style]} />;
});

const LAMP = { x: 390, y: 100, width: 120, height: 270 };

const Lamp = memo(function Lamp({ clock, jolt }: MotionProps) {
  const swing = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${
          2 * wave(clock.value, 6) +
          5 * squall(clock.value, 0) * wave(clock.value, 12) +
          9 * jolt.value * wave(clock.value, 18)
        }deg`,
      },
    ],
  }));
  const flicker = useAnimatedStyle(() => ({
    opacity: 0.82 + 0.1 * wave(clock.value, 37) * wave(clock.value, 11) - 0.5 * jolt.value - 0.8 * outage(clock.value),
  }));
  return (
    <Animated.View style={[place(LAMP), styles.hanging, swing]}>
      <Animated.View style={[StyleSheet.absoluteFill, flicker]}>
        <Cutout box={LAMP}>
          <Circle cx={450} cy={318} r={120} fill={LIGHT} opacity={0.13} />
          <Circle cx={450} cy={318} r={76} fill={LIGHT} opacity={0.25} />
        </Cutout>
      </Animated.View>
      <Cutout box={LAMP}>
        <Path d="M450 100 V250" stroke={colors.night} strokeWidth={5} />
        <Path d="M418 282 Q418 246 450 246 Q482 246 482 282" stroke={colors.night} strokeWidth={5} fill="none" />
        <Path d="M424 286 H476 L484 300 H416 Z" fill={colors.night} />
        <Path d="M424 300 H476 Q492 324 474 350 H426 Q408 324 424 300 Z" fill={LIGHT} />
        <Path d="M450 310 Q464 328 456 344 H444 Q436 328 450 310 Z" fill={'#B9B3A4'} />
        <Path d="M416 350 H484 L476 372 H424 Z" fill={colors.night} />
      </Cutout>
    </Animated.View>
  );
});

/** Atmet kaum merklich. Figuren sind um ihre Füße bei 0/0 gezeichnet. */
export function useBreath(clock: Clock, cycles: number, phase: number) {
  return useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 + 0.009 * wave(clock.value, cycles, phase) }],
  }));
}

export const FIGURE = { x: -110, y: -420, width: 220, height: 420 };

export function figureBox(x: number, y: number, scale: number) {
  return place({
    x: x + FIGURE.x * scale,
    y: y + FIGURE.y * scale,
    width: FIGURE.width * scale,
    height: FIGURE.height * scale,
  });
}

/** Der Kapitän: sitzt auf dem Fass mitten im Raum, grüßt und starrt. */
export const Captain = memo(function Captain({
  clock,
  at = { x: 570, y: 1290, scale: 1.2 },
}: {
  clock: Clock;
  at?: { x: number; y: number; scale: number };
}) {
  const breath = useBreath(clock, 5, 0);
  const lids = useAnimatedStyle(() => ({ opacity: (clock.value * 24) % 8 > 7.8 ? 1 : 0 }));
  return (
    <Animated.View style={[figureBox(at.x, at.y, at.scale), rooted]}>
      <Cutout box={FIGURE}>
        <Ellipse cy={-4} rx={112} ry={16} fill={colors.night} opacity={0.5} />
        {/* Fass */}
        <Path d="M-62 -140 H62 Q84 -70 62 -2 H-62 Q-84 -70 -62 -140 Z" fill={WOOD} />
        <Path d="M-62 -140 H-20 Q-34 -70 -20 -2 H-62 Q-84 -70 -62 -140 Z" fill={WOOD_DARK} />
        <Path d="M-73 -100 H73 M-73 -36 H73" stroke={colors.night} strokeWidth={9} />
        {/* Beine und Stiefel */}
        <Path d="M-34 -138 Q-62 -96 -54 -30" stroke="#23292D" strokeWidth={42} fill="none" />
        <Path d="M34 -138 Q62 -96 54 -30" stroke="#1B2024" strokeWidth={42} fill="none" />
        <Path d="M-78 -62 H-32 V-8 H-92 Q-94 -28 -78 -34 Z" fill={colors.night} />
        <Path d="M78 -62 H32 V-8 H92 Q94 -28 78 -34 Z" fill={colors.night} />
        <Path d="M-90 -16 Q-84 -26 -74 -18 L-76 -8 H-92 Z" fill={SKIN} />
      </Cutout>
      <Animated.View style={[StyleSheet.absoluteFill, rooted, breath]}>
        <Cutout box={FIGURE}>
          {/* Mantel */}
          <Path d="M-70 -122 Q-92 -226 -58 -268 Q0 -296 58 -268 Q92 -226 70 -122 Q36 -110 0 -118 Q-36 -110 -70 -122 Z" fill="#39454C" />
          <Path d="M-70 -122 Q-92 -226 -58 -268 Q-32 -282 -6 -284 L-10 -117 Q-36 -110 -70 -122 Z" fill="#2A343A" />
          <Path d="M-4 -270 V-120" stroke={colors.night} strokeWidth={4} />
          <G fill={'#8E897D'}>
            <Circle cx={14} cy={-226} r={5} />
            <Circle cx={14} cy={-160} r={5} />
          </G>
          <Path d="M28 -176 L56 -182 L60 -152 L32 -148 Z" fill="#57534B" />
          <Path d="M28 -176 l-4 -5 M42 -179 l-1 -7 M56 -182 l4 -6 M60 -152 l6 4 M32 -148 l-5 5" stroke={'#8E897D'} strokeWidth={2} />
          {/* Arme, Hände auf den Knien */}
          <Path d="M-62 -244 Q-98 -186 -54 -138" stroke="#2A343A" strokeWidth={34} strokeLinecap="round" fill="none" />
          <Path d="M62 -244 Q98 -186 54 -138" stroke="#39454C" strokeWidth={34} strokeLinecap="round" fill="none" />
          <Path d="M-70 -138 Q-66 -118 -52 -114 Q-34 -114 -34 -134 Q-48 -150 -70 -138 Z" fill={SKIN_DARK} />
          <Path d="M70 -138 Q66 -118 52 -114 Q34 -114 34 -134 Q48 -150 70 -138 Z" fill={SKIN} />
          {/* Kopf */}
          <Path d="M-46 -352 Q-62 -300 -50 -262 L-30 -280 Z M46 -352 Q62 -300 50 -262 L30 -280 Z" fill="#5F5B53" />
          <Path d="M-40 -360 H40 Q46 -306 24 -282 H-24 Q-46 -306 -40 -360 Z" fill={SKIN} />
          <Path d="M-40 -360 H-2 V-282 H-24 Q-46 -306 -40 -360 Z" fill={SKIN_DARK} />
          {/* Bart: verfilzt */}
          <Path d="M-44 -322 Q-24 -312 -12 -318 Q0 -324 12 -318 Q24 -312 44 -322 Q50 -282 34 -252 L26 -264 L20 -232 L10 -252 L0 -222 L-10 -250 L-22 -234 L-26 -262 L-38 -250 Q-50 -286 -44 -322 Z" fill={'#8E897D'} />
          <Path d="M-44 -322 Q-24 -312 -12 -318 L0 -322 V-222 L-10 -250 L-22 -234 L-26 -262 L-38 -250 Q-50 -286 -44 -322 Z" fill="#736F66" />
          <Path d="M-14 -302 Q0 -297 14 -302" stroke={colors.night} strokeWidth={5} fill="none" />
          {/* Augen: tief, starr */}
          <Ellipse cx={-18} cy={-339} rx={12} ry={10} fill="#4B3A33" />
          <Ellipse cx={18} cy={-339} rx={12} ry={10} fill="#4B3A33" />
          <Ellipse cx={-18} cy={-340} rx={8} ry={6} fill={'#B9B3A4'} />
          <Ellipse cx={18} cy={-340} rx={8} ry={6} fill={'#B9B3A4'} />
          <Circle cx={-18} cy={-340} r={2.6} fill={colors.night} />
          <Circle cx={18} cy={-340} r={2.6} fill={colors.night} />
          <Path d="M0 -344 L11 -322 Q0 -314 -9 -322 Z" fill={'#625757'} />
          {/* Kapitänsmütze, abgewetzt */}
          <Path d="M-50 -372 Q-66 -404 -34 -412 Q4 -424 44 -408 Q62 -396 48 -370 Z" fill="#1A2126" />
          <Path d="M-46 -376 H46 V-360 H-46 Z" fill={colors.night} />
          <Path d="M-50 -362 Q0 -376 50 -362 Q30 -350 0 -350 Q-30 -350 -50 -362 Z" fill="#0B1820" />
          <Path d="M0 -398 V-380 M-7 -392 H7 M-9 -386 Q0 -376 9 -386" stroke="#8A8067" strokeWidth={3} fill="none" />
        </Cutout>
        <Animated.View style={[StyleSheet.absoluteFill, lids]}>
          <Cutout box={FIGURE}>
            <Ellipse cx={-18} cy={-340} rx={9} ry={7} fill={SKIN_DARK} />
            <Ellipse cx={18} cy={-340} rx={9} ry={7} fill={SKIN_DARK} />
          </Cutout>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
});

const CHAIR = { x: 375, y: 1085, scale: 0.78 };
const CHAIR_BOX = figureBox(CHAIR.x, CHAIR.y, CHAIR.scale);

const ChairShadow = memo(function ChairShadow() {
  return (
    <Animated.View style={CHAIR_BOX}>
      <Cutout box={FIGURE}>
        <Ellipse cy={-4} rx={104} ry={15} fill={colors.night} opacity={0.5} />
        <Ellipse cx={20} cy={-2} rx={56} ry={9} fill="#4D5E60" opacity={0.6} />
      </Cutout>
    </Animated.View>
  );
});

const Chair = memo(function Chair() {
  return (
    <Animated.View style={CHAIR_BOX}>
      <Cutout box={FIGURE}>
        {/* Lehne zu uns */}
        <G fill={WOOD_DARK}>
          <Rect x={-70} y={-206} width={13} height={204} />
          <Rect x={57} y={-206} width={13} height={204} />
          <Rect x={-70} y={-200} width={140} height={18} />
          <Rect x={-70} y={-150} width={140} height={14} />
          <Rect x={-74} y={-84} width={148} height={16} />
        </G>
      </Cutout>
    </Animated.View>
  );
});

const RADIO_BOX = { x: 400, y: 755, width: 110, height: 105 };

/** Röhrenradio auf einem Wandbrett. Die Skala leuchtet, wenn es läuft. */
const Radio = memo(function Radio({ clock, on }: { clock: Clock; on: boolean }) {
  const hum = useAnimatedStyle(() => ({
    opacity: 0.8 + 0.2 * wave(clock.value, 41) * wave(clock.value, 13),
  }));
  return (
    <Animated.View style={place(RADIO_BOX)}>
      <Cutout box={RADIO_BOX}>
        <Path d="M402 838 H508 V848 H402 Z M416 848 L428 862 V848 Z M494 848 L482 862 V848 Z" fill={WOOD_DARK} />
        <Path d="M410 838 V786 Q410 762 434 762 H476 Q500 762 500 786 V838 Z" fill="#5A544D" />
        <Path d="M410 838 V786 Q410 762 434 762 H440 V838 Z" fill="#433F3B" />
        <Path d="M420 812 V788 Q420 772 436 772 H474 Q490 772 490 788 V812 Z" fill="#2A2826" />
        <Path d="M430 776 V810 M440 773 V810 M450 773 V810 M460 773 V810 M470 773 V810 M480 776 V810" stroke="#6A655C" strokeWidth={3} />
        <Rect x={434} y={818} width={42} height={12} fill="#1E1F22" />
        <Circle cx={424} cy={824} r={5} fill="#8E897D" />
        <Circle cx={486} cy={824} r={5} fill="#8E897D" />
      </Cutout>
      {on && (
        <Animated.View style={[StyleSheet.absoluteFill, hum]}>
          <Cutout box={RADIO_BOX}>
            <Circle cx={455} cy={824} r={34} fill={LIGHT} opacity={0.14} />
            <Rect x={434} y={818} width={42} height={12} fill={LIGHT} />
            <Rect x={461} y={818} width={3} height={12} fill={colors.night} />
          </Cutout>
        </Animated.View>
      )}
    </Animated.View>
  );
});

/** Schritte als Punkte in der Szene: erst über die Dielen hinter dem Kapitän, dann Stufe für Stufe. */
const PATH = [
  { x: 375, y: 1085 },
  { x: 430, y: 1074 },
  { x: 488, y: 1062 },
  { x: 546, y: 1048 },
  { x: 596, y: 1034 },
  ...STEPS.map(({ x, y }) => ({ x: x + 26, y })),
  { x: 946, y: 504 },
  { x: 1000, y: 442 },
];
/** Anteil der Zeit, den das Aufstehen braucht. */
const RISE = 0.11;

/** Zeitpunkte der Schritte in Sekunden, für den Klang. */
export const CLIMB_STEPS = PATH.slice(1).map(
  (_, i) => (CLIMB_MS / 1000) * (RISE + ((1 - RISE) * (i + 1)) / (PATH.length - 1)),
);

const ARM = { x: 40, y: -372, width: 84, height: 136 };

/** Sitzt mit dem Gesicht zur Wand, schaltet das Radio ein und geht später nach oben. */
const SailorWall = memo(function SailorWall({ clock, effect }: { clock: Clock; effect?: Effect }) {
  const reducedMotion = useReducedMotion();
  const breath = useBreath(clock, 4, 2);
  const reach = useSharedValue(0);
  const climb = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    if (effect === 'radio') {
      reach.value = withDelay(
        350,
        withSequence(
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }),
          withDelay(900, withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) })),
        ),
      );
    }
    if (effect === 'climb') {
      climb.value = 0;
      climb.value = withTiming(1, { duration: CLIMB_MS, easing: Easing.linear });
    }
  }, [climb, effect, reach, reducedMotion]);

  /** Bruchteil innerhalb eines Schritts, 0 im Stehen. */
  const stride = useDerivedValue(
    () => Math.max(0, (climb.value - RISE) / (1 - RISE)) * (PATH.length - 1),
  );

  const walk = useAnimatedStyle(() => {
    const index = Math.min(PATH.length - 2, Math.floor(stride.value));
    const part = stride.value - index;
    // Verharrt nach jedem Schritt kurz.
    const eased = Math.min(1, part / 0.8);
    const move = eased * eased * (3 - 2 * eased);
    const from = PATH[index];
    const to = PATH[index + 1];
    const x = from.x + (to.x - from.x) * move;
    const lift = 7 * Math.sin(Math.PI * move);
    const y = from.y + (to.y - from.y) * move - lift;
    const sway = stride.value > 0 ? 2.5 * Math.sin(Math.PI * move) * (index % 2 ? 1 : -1) : 0;
    const far = Math.min(1, stride.value / (PATH.length - 1));
    return {
      transform: [
        { translateX: `${((x - CHAIR.x) / (FIGURE.width * CHAIR.scale)) * 100}%` },
        { translateY: `${((y - CHAIR.y) / (FIGURE.height * CHAIR.scale)) * 100}%` },
        { scale: 1 - 0.12 * far },
        { rotate: `${sway}deg` },
      ],
    };
  });
  // Beim Aufstehen strecken sich die Beine unter dem Mantel hervor.
  const rise = useAnimatedStyle(() => {
    const t = Math.min(1, climb.value / (RISE * 0.8));
    return { transform: [{ translateY: `${-10 * t * t * (3 - 2 * t)}%` }] };
  });
  const leg = (side: number) => {
    'worklet';
    const part = Math.min(1, (stride.value % 1) / 0.8);
    const lifts = stride.value > 0 && Math.floor(stride.value) % 2 === side;
    return { transform: [{ translateY: `${lifts ? -5 * Math.sin(Math.PI * part) : 0}%` }] };
  };
  const leftLeg = useAnimatedStyle(() => leg(0));
  const rightLeg = useAnimatedStyle(() => leg(1));
  const arm = useAnimatedStyle(() => ({
    transform: [{ rotate: `${152 * (1 - reach.value)}deg` }],
  }));

  return (
    <Animated.View style={[CHAIR_BOX, rooted, walk]}>
      <Animated.View style={[StyleSheet.absoluteFill, leftLeg]}>
        <Cutout box={FIGURE}>
          <Path d="M-40 -110 V-8 H-10 V-110 Z" fill={colors.night} />
        </Cutout>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rightLeg]}>
        <Cutout box={FIGURE}>
          <Path d="M10 -110 V-8 H40 V-110 Z" fill={colors.night} />
        </Cutout>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rise]}>
        <Animated.View style={[StyleSheet.absoluteFill, rooted, breath]}>
          <Cutout box={FIGURE}>
            {/* Ölmantel von hinten */}
            <Path d="M-66 -262 Q0 -292 66 -262 Q92 -190 80 -66 Q40 -50 0 -58 Q-40 -50 -80 -66 Q-92 -190 -66 -262 Z" fill="#5C5A4E" />
            <Path d="M-66 -262 Q-40 -276 -14 -278 Q-30 -160 -18 -55 Q-50 -54 -80 -66 Q-92 -190 -66 -262 Z" fill="#454439" />
            <Path d="M20 -120 Q30 -90 24 -62" stroke="#454439" strokeWidth={5} fill="none" />
          </Cutout>
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: `${((ARM.x - FIGURE.x) / FIGURE.width) * 100}%`,
                top: `${((ARM.y - FIGURE.y) / FIGURE.height) * 100}%`,
                width: `${(ARM.width / FIGURE.width) * 100}%`,
                height: `${(ARM.height / FIGURE.height) * 100}%`,
              },
              styles.shoulder,
              arm,
            ]}
          >
            <Cutout box={ARM}>
              <Circle cx={102} cy={-352} r={13} fill={SKIN_DARK} />
              <Path d="M56 -240 L96 -338" stroke="#504E43" strokeWidth={32} strokeLinecap="round" />
            </Cutout>
          </Animated.View>
          <Cutout box={FIGURE}>
            {/* Strähnen, dann Südwester */}
            <Path d="M-38 -316 L-44 -252 L-30 -272 L-22 -240 L-10 -268 L2 -236 L12 -268 L26 -244 L32 -272 L44 -256 L38 -316 Z" fill="#3C3A35" />
            <Path d="M-40 -330 Q-44 -392 0 -396 Q44 -392 40 -330 Z" fill="#5C5A4E" />
            <Path d="M-40 -330 Q-44 -392 0 -396 Q-18 -372 -16 -326 Z" fill="#454439" />
            <Path d="M-42 -342 Q0 -356 42 -342 Q66 -310 58 -292 Q0 -312 -58 -292 Q-66 -310 -42 -342 Z" fill="#6A675A" />
          </Cutout>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
});

/** Sitzt auf der Treppe und schaut einen direkt an. Blinzelt nie. */
const SailorStairs = memo(function SailorStairs({ clock }: { clock: Clock }) {
  const breath = useBreath(clock, 6, 4);
  return (
    <Animated.View style={[figureBox(785, 852, 0.76), rooted]}>
      <Cutout box={FIGURE}>
        <Path d="M-30 -126 Q-48 -80 -42 -30" stroke="#2E2D2D" strokeWidth={40} fill="none" />
        <Path d="M30 -126 Q40 -80 34 -24" stroke="#3A3938" strokeWidth={40} fill="none" />
        <Path d="M-64 -50 H-20 V-4 H-78 Q-80 -22 -64 -26 Z" fill="#1A2126" />
        <Path d="M56 -44 H14 V2 H70 Q72 -16 56 -20 Z" fill="#1A2126" />
      </Cutout>
      <Animated.View style={[StyleSheet.absoluteFill, rooted, breath]}>
        <Cutout box={FIGURE}>
          {/* Ringelpullover, zu weit */}
          <Path d="M-66 -112 Q-84 -206 -54 -246 Q0 -276 54 -246 Q84 -206 66 -112 Q0 -96 -66 -112 Z" fill={'#8E897D'} />
          <Path d="M-74 -206 Q0 -190 74 -206 L76 -184 Q0 -168 -76 -184 Z M-74 -160 Q0 -144 74 -160 L71 -138 Q0 -122 -71 -138 Z M-62 -236 Q0 -222 62 -236 L68 -224 Q0 -208 -68 -224 Z" fill={'#4A4444'} />
          <Path d="M-66 -112 Q-84 -206 -54 -246 Q-38 -254 -24 -257 Q-44 -190 -30 -104 Q-50 -107 -66 -112 Z" fill={colors.night} opacity={0.35} />
          {/* Arme hängen zwischen den Knien */}
          <Path d="M-56 -224 Q-84 -160 -16 -112" stroke="#736F66" strokeWidth={28} strokeLinecap="round" fill="none" />
          <Path d="M56 -224 Q84 -160 16 -112" stroke={'#8E897D'} strokeWidth={28} strokeLinecap="round" fill="none" />
          <Path d="M-22 -118 Q0 -130 22 -118 Q18 -84 4 -80 Q-18 -84 -22 -118 Z" fill={SKIN} />
          {/* Kopf, leicht gesenkt und schief, der Blick geht nach vorn */}
          <G transform="translate(0 -256) rotate(-5)">
            <Path d="M-36 -78 H36 Q44 -24 18 0 H-18 Q-44 -24 -36 -78 Z" fill={SKIN} />
            <Path d="M-36 -78 H-4 V0 H-18 Q-44 -24 -36 -78 Z" fill={SKIN_DARK} />
            {/* Stoppeln */}
            <Path d="M-39 -40 Q0 -22 39 -40 Q38 -12 18 2 H-18 Q-38 -12 -39 -40 Z" fill="#4B4742" opacity={0.75} />
            <Ellipse cx={-17} cy={-52} rx={12} ry={10} fill="#2E2B29" />
            <Ellipse cx={17} cy={-52} rx={12} ry={10} fill="#2E2B29" />
            <Ellipse cx={-17} cy={-53} rx={9} ry={7} fill="#D8D2C2" />
            <Ellipse cx={17} cy={-53} rx={9} ry={7} fill="#D8D2C2" />
            <Circle cx={-17} cy={-52} r={3} fill={colors.night} />
            <Circle cx={17} cy={-52} r={3} fill={colors.night} />
            <Path d="M-10 -18 H10" stroke={colors.night} strokeWidth={4} />
            <Path d="M0 -60 L9 -38 Q0 -32 -8 -38 Z" fill="#7D655A" />
            {/* Wollmütze */}
            <Path d="M-42 -70 Q-44 -126 0 -128 Q44 -126 42 -70 Z" fill={'#625757'} />
            <Path d="M-42 -70 Q-44 -126 0 -128 Q-18 -108 -16 -68 Z" fill={'#4A4444'} />
            <Path d="M-46 -84 Q0 -94 46 -84 V-64 Q0 -74 -46 -64 Z" fill={'#4A4444'} />
          </G>
        </Cutout>
      </Animated.View>
    </Animated.View>
  );
});

const Table = memo(function Table() {
  return (
    <Layer>
      <Ellipse cx={165} cy={1342} rx={110} ry={18} fill={colors.night} opacity={0.5} />
      <Path d="M152 1160 H178 V1310 L226 1344 H104 L152 1310 Z" fill={WOOD_DARK} />
      <Path d="M45 1148 V1162 Q165 1200 285 1162 V1148 Z" fill={WOOD_DARK} />
      <Ellipse cx={165} cy={1148} rx={120} ry={26} fill={WOOD} />
      <Ellipse cx={165} cy={1148} rx={74} ry={15} fill={LIGHT} opacity={0.28} />
    </Layer>
  );
});

const GLASS = { x: 115, y: 1030, width: 110, height: 125 };

const Drink = memo(function Drink({ clock, empty }: { clock: Clock; empty: boolean }) {
  const glow = useAnimatedStyle(() => ({ opacity: 0.65 + 0.35 * wave(clock.value, 8) }));
  return (
    <>
      {!empty && (
        <Animated.View style={[place(GLASS), glow]}>
          <Cutout box={GLASS}>
            <Circle cx={165} cy={1104} r={70} fill={LIGHT} opacity={0.14} />
            <Circle cx={165} cy={1104} r={48} fill={LIGHT} opacity={0.2} />
          </Cutout>
        </Animated.View>
      )}
      <Layer>
        {/* Cocktailschirmchen */}
        <Path d="M182 1100 L204 1034" stroke={'#8E897D'} strokeWidth={4} />
        <Path d="M166 1040 Q196 1004 238 1058 Q222 1050 212 1056 Q200 1044 190 1050 Q180 1036 166 1040 Z" fill={'#625757'} />
        <Path d="M134 1068 H196 L188 1150 Q165 1158 142 1150 Z" fill={'#B9B3A4'} opacity={0.3} />
        {empty ? (
          <Ellipse cx={165} cy={1144} rx={20} ry={4} fill={'#B9B3A4'} opacity={0.85} />
        ) : (
          <G>
            <Path d="M136 1084 H194 L188 1146 Q165 1153 142 1146 Z" fill={LIGHT} />
            <Path d="M136 1084 H156 L158 1150 Q150 1149 142 1146 Z" fill="#9C8F69" />
            <Ellipse cx={165} cy={1084} rx={29} ry={6} fill={'#B9B3A4'} />
          </G>
        )}
        <Path d="M188 1078 L183 1132" stroke={'#B9B3A4'} strokeWidth={4} opacity={0.8} />
      </Layer>
    </>
  );
});

const RAT = { x: -75, y: -55, width: 150, height: 60 };

/** Läuft einen gewürfelten Weg ab. Ist um die Pfoten bei 0/0 gezeichnet, Blick nach rechts. */
const Rat = memo(function Rat({ run, time }: { run: RatRun; time: SharedValue<number> }) {
  const { points } = run;
  const style = useAnimatedStyle(() => {
    const t = time.value;
    let i = 1;
    while (i < points.length - 1 && points[i].at < t) i++;
    const from = points[i - 1];
    const to = points[i];
    const part = Math.min(1, Math.max(0, (t - from.at) / (to.at - from.at)));
    const running = from.x !== to.x;
    // In der Pause schaut sie weiter in die Richtung, aus der sie nicht kam.
    const heading = running ? to.x - from.x : from.x - points[Math.max(0, i - 2)].x;
    const x = from.x + (to.x - from.x) * part;
    const y = from.y + (to.y - from.y) * part;
    const size = 0.95 + ((y - 1100) / 325) * 0.6;
    const hop = running ? 5 * Math.abs(Math.sin(t * 22)) : 0;
    return {
      transform: [
        { translateX: `${(x / RAT.width) * 100}%` },
        { translateY: `${((y - hop) / RAT.height) * 100}%` },
        { scaleX: heading < 0 ? -size : size },
        { scaleY: size * (running ? 1 : 1 + 0.06 * Math.sin(t * 26)) },
        { rotate: running ? `${4 * Math.sin(t * 22)}deg` : '-5deg' },
      ],
    };
  });
  const tail = useAnimatedStyle(() => ({
    transform: [{ rotate: `${9 * Math.sin(time.value * 13)}deg` }],
  }));
  const frontLegs = useAnimatedStyle(() => ({
    transform: [{ translateX: `${4 * Math.sin(time.value * 34)}%` }],
  }));
  const backLegs = useAnimatedStyle(() => ({
    transform: [{ translateX: `${-4 * Math.sin(time.value * 34)}%` }],
  }));
  return (
    <Animated.View testID="rat" style={[place(RAT), styles.rat, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.tail, tail]}>
        <Cutout box={RAT}>
          <Path d="M-30 -14 Q-50 -4 -62 -16 T-92 -14" stroke="#8F7F78" strokeWidth={4} strokeLinecap="round" fill="none" />
        </Cutout>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, backLegs]}>
        <Cutout box={RAT}>
          <Path d="M-20 -10 L-24 0 H-14 M14 -10 L10 0 H20" stroke="#8F7F78" strokeWidth={4} fill="none" />
        </Cutout>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, frontLegs]}>
        <Cutout box={RAT}>
          <Path d="M-12 -10 L-14 0 H-4 M22 -10 L20 0 H30" stroke="#8F7F78" strokeWidth={4} fill="none" />
        </Cutout>
      </Animated.View>
      <Cutout box={RAT}>
        <Path d="M-36 -12 Q-34 -38 -6 -38 Q14 -38 28 -32 Q46 -28 58 -14 Q56 -8 42 -8 H-30 Q-36 -8 -36 -12 Z" fill="#0B0F12" stroke="#57534F" strokeWidth={2} />
        <Path d="M-30 -24 Q-22 -36 -4 -36 Q12 -36 26 -30 Q6 -30 -8 -26 Q-20 -24 -30 -24 Z" fill="#6B6661" />
        <Circle cx={26} cy={-33} r={8} fill="#6B6661" />
        <Circle cx={26} cy={-33} r={4} fill="#8F7F78" />
        <Circle cx={42} cy={-21} r={2.6} fill={LIGHT} />
        <Circle cx={58} cy={-13} r={3} fill="#8F7F78" />
      </Cutout>
    </Animated.View>
  );
});

/** Schickt in unregelmäßigen Abständen eine Ratte los. */
function useRat(onRat?: (seconds: number) => void) {
  const reducedMotion = useReducedMotion();
  const [run, setRun] = useState<RatRun | null>(null);
  const time = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      timer = setTimeout(() => {
        const next = createRatRun();
        time.value = 0;
        time.value = withTiming(next.seconds, {
          duration: next.seconds * 1000,
          easing: Easing.linear,
        });
        setRun(next);
        onRat?.(next.seconds);
        timer = setTimeout(() => {
          setRun(null);
          wait();
        }, next.seconds * 1000);
      }, nextRatDelay() * 1000);
    };
    wait();
    return () => clearTimeout(timer);
  }, [onRat, reducedMotion, time]);

  return { run, time };
}

const DUST = Array.from({ length: 26 }, (_, i) => ({
  x: 60 + ((i * 277) % 780),
  y: 170 + ((i * 131) % 240),
  r: 3 + (i % 4),
}));

/** Staub, den der Türschlag von der Decke holt. */
const Dust = memo(function Dust({ fall }: { fall: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    opacity: fall.value > 0 && fall.value < 1 ? 0.7 * Math.min(1, 12 * fall.value, 2 * (1 - fall.value)) : 0,
    transform: [{ translateY: `${45 * fall.value}%` }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Layer>
        {DUST.map((dot, i) => (
          <Circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill={'#8E897D'} />
        ))}
      </Layer>
    </Animated.View>
  );
});

const Shade = memo(function Shade() {
  return (
    <Layer>
      <Path d="M0 1440 Q450 1500 900 1430 V1600 H0 Z" fill={colors.night} opacity={0.55} />
      <Path d="M0 1510 Q450 1550 900 1500 V1600 H0 Z" fill={colors.night} />
    </Layer>
  );
});

/** Etage 1: Eingangsbereich. Solange `effect` auf `doorOpen` steht, ist die Tür noch offen. */
export function Entrance({ effect, flags, onSquall, onRat }: SceneProps) {
  const reducedMotion = useReducedMotion();
  const clock = useClock();
  const jolt = useSharedValue(0);
  const dust = useSharedValue(0);

  useOnSquall(clock, onSquall);
  const { run, time } = useRat(onRat);
  const rat = run && <Rat run={run} time={time} />;

  // Der Merker steht schon, während er noch geht.
  const wallSailor = !flags?.includes(CHAIR_EMPTY) || (effect === 'climb' && !reducedMotion);

  useEffect(() => {
    if (effect !== 'doorSlam' || reducedMotion) return;
    jolt.value = withSequence(
      withTiming(1, { duration: 40 }),
      withTiming(0, { duration: 1600, easing: Easing.out(Easing.cubic) }),
    );
    dust.value = 0;
    dust.value = withTiming(1, { duration: 2800, easing: Easing.in(Easing.quad) });
  }, [dust, effect, jolt, reducedMotion]);

  const shake = useAnimatedStyle(() => {
    const strength = jolt.value ** 3;
    return {
      transform: [
        { translateX: 9 * strength * Math.sin(jolt.value * 40) },
        { translateY: 11 * strength * Math.cos(jolt.value * 33) },
      ],
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, shake]}>
      <Room />
      <Door open={effect === 'doorOpen'} />
      <Garland clock={clock} />
      <ChairShadow />
      <Radio clock={clock} on={!!flags?.includes(RADIO_ON)} />
      {wallSailor && <SailorWall clock={clock} effect={effect} />}
      <Chair />
      <Balloon clock={clock} jolt={jolt} />
      <SailorStairs clock={clock} />
      <Lamp clock={clock} jolt={jolt} />
      {run && !run.inFront && rat}
      <Captain clock={clock} />
      <Table />
      <LimpBalloon clock={clock} jolt={jolt} />
      <Drink clock={clock} empty={effect === 'drink' || !!flags?.includes(DRANK)} />
      {run?.inFront && rat}
      <Darkness clock={clock} />
      <Dust fall={dust} />
      <Shade />
      <Grain />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Schulter innerhalb von ARM
  shoulder: { transformOrigin: `${(16 / 84) * 100}% ${(132 / 136) * 100}%` },
  darkness: { backgroundColor: colors.night, pointerEvents: 'none' },
  // Pfoten als Drehpunkt; die Ausgangslage ist der Nullpunkt der Szene.
  rat: { transformOrigin: `50% ${(55 / 60) * 100}%` },
  tail: { transformOrigin: `${(45 / 150) * 100}% ${(41 / 60) * 100}%` },
  hanging: { transformOrigin: '50% 0%' },
});
