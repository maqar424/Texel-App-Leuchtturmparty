import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { GATHERED } from '../content/story';
import { colors, STAGE } from '../theme';
import { depth, GATHER_SECONDS, GATHERERS, HATCH_EDGE, pose, type Gatherer, type Look } from './gather';
import {
  FIGURE,
  figureBox,
  FLOOR,
  FLOOR_DARK,
  LIGHT,
  SKIN,
  SKIN_DARK,
  useBreath,
  WALL,
  WOOD,
  WOOD_DARK,
} from './Entrance';
import { Cutout, Grain, Layer, place, rooted, type SceneProps } from './sprites';
import { useClock, wave, type Clock } from './wind';

const BLOOD = '#6E1F22';
const BLOOD_WET = '#8A2C2C';
const WOOL = '#A9A395';
const WOOL_DARK = '#8E897D';
const LEATHER = '#3A2A22';
const IRON = '#5A5F60';

/** Mitte des Kreuzes und seine vier Enden, an denen die Riemen sitzen. */
const CROSS = { x: 432, y: 905 };
const ENDS = [
  { x: 262, y: 590 },
  { x: 602, y: 590 },
  { x: 272, y: 1210 },
  { x: 592, y: 1210 },
];
/** Hufe sitzen auf halbem Weg zwischen Mitte und Ende. */
const HOOVES = ENDS.map(({ x, y }) => ({
  x: CROSS.x + (x - CROSS.x) * 0.62,
  y: CROSS.y + (y - CROSS.y) * 0.62,
}));

const Room = memo(function Room() {
  return (
    <Layer>
      <Rect width={900} height={1600} fill={WALL[0]} />
      <Circle cx={432} cy={760} r={520} fill={WALL[1]} />
      <Circle cx={432} cy={820} r={360} fill={WALL[2]} />
      {/* Fugen im Mauerwerk */}
      <G stroke={colors.night} strokeWidth={3} opacity={0.25} fill="none">
        <Path d="M0 420 Q450 390 900 420 M0 560 Q450 540 900 560 M0 700 Q450 690 900 700 M0 840 Q450 836 900 840 M0 980 Q450 980 900 980" />
        <Path d="M120 410 V555 M330 398 V545 M560 398 V545 M780 410 V555 M220 552 V695 M470 543 V690 M700 552 V695 M110 697 V838 M360 692 V836 M610 692 V836 M820 698 V838" />
      </G>
      {/* Spitzes Dach mit Sparren, oben die Lampe des Turms */}
      <Path d="M0 0 H900 V330 Q450 250 0 330 Z" fill={colors.night} />
      <G stroke="#141C21" strokeWidth={26}>
        <Path d="M432 0 L40 330 M432 0 L250 300 M432 0 L620 300 M432 0 L830 330" />
      </G>
      <Path d="M300 0 H564 L520 70 H344 Z" fill="#141C21" />
      <Path d="M360 0 H504 L486 40 H378 Z" fill={LIGHT} opacity={0.18} />
      {/* Rundes Fenster mit Nacht */}
      <Circle cx={770} cy={560} r={62} fill={colors.night} />
      <Circle cx={770} cy={560} r={50} fill="#1D3540" />
      <Path d="M770 510 V610 M720 560 H820" stroke={colors.night} strokeWidth={8} />
      <Circle cx={128} cy={560} r={62} fill={colors.night} />
      <Circle cx={128} cy={560} r={50} fill="#1D3540" />
      <Path d="M128 510 V610 M78 560 H178" stroke={colors.night} strokeWidth={8} />
      {/* Dielen */}
      <Path d="M0 1120 Q450 1060 900 1120 V1600 H0 Z" fill={FLOOR} />
      <Path
        d="M140 1104 L-40 1420 M270 1092 L120 1600 M380 1088 L310 1600 M480 1086 L500 1600 M590 1090 L680 1600 M700 1098 L860 1600 M810 1110 L960 1400"
        stroke={FLOOR_DARK}
        strokeWidth={5}
      />
      {/* Alte, dunkle Flecken im Holz */}
      <G fill={BLOOD} opacity={0.35}>
        <Ellipse cx={432} cy={1262} rx={150} ry={34} />
        <Ellipse cx={600} cy={1300} rx={60} ry={14} />
      </G>
      {/* Luke nach unten mit Licht und Leiter */}
      <Polygon points="70,1240 290,1232 306,1338 58,1350" fill={WOOD_DARK} />
      <Polygon points="86,1250 276,1243 290,1330 74,1340" fill={LIGHT} opacity={0.45} />
      <G stroke={WOOD} strokeWidth={12} strokeLinecap="round">
        <Path d="M138 1250 L130 1338 M226 1246 L232 1334 M134 1282 H229 M132 1318 H231" />
      </G>
      <Polygon points="86,1250 276,1243 340,1100 60,1110" fill={LIGHT} opacity={0.06} />
    </Layer>
  );
});

/** Das Kreuz, ein schräges X aus zwei Balken mit Riemen und Ringen. */
export const Cross = memo(function Cross() {
  const beam = (a: (typeof ENDS)[number], b: (typeof ENDS)[number], fill: string) => {
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const nx = Math.sin(angle) * 30;
    const ny = -Math.cos(angle) * 30;
    return (
      <Polygon
        points={`${a.x + nx},${a.y + ny} ${b.x + nx},${b.y + ny} ${b.x - nx},${b.y - ny} ${a.x - nx},${a.y - ny}`}
        fill={fill}
      />
    );
  };
  return (
    <Layer>
      <Ellipse cx={CROSS.x} cy={1252} rx={230} ry={22} fill={colors.night} opacity={0.6} />
      {beam({ x: 600, y: 560 }, { x: 250, y: 1250 }, WOOD_DARK)}
      {beam({ x: 264, y: 560 }, { x: 614, y: 1250 }, WOOD)}
      {/* Maserung und Kerben */}
      <G stroke="#3D3935" strokeWidth={3} fill="none">
        <Path d="M290 620 L420 880 M300 600 L440 870 M470 960 L590 1200" />
        <Path d="M570 620 L540 680 M300 1180 L330 1120" />
      </G>
      {/* Fuß des Kreuzes */}
      <Rect x={210} y={1236} width={444} height={30} fill={WOOD_DARK} />
      <Rect x={210} y={1236} width={444} height={7} fill="#5B5550" />
      {/* Riemen und Ringe an den Enden */}
      {ENDS.map(({ x, y }, i) => (
        <G key={i}>
          <Circle cx={x} cy={y - (i < 2 ? 22 : -22)} r={13} stroke={IRON} strokeWidth={6} fill="none" />
        </G>
      ))}
    </Layer>
  );
});

/** Das Schaf, mit dem Bauch nach vorn aufgespannt. Der Kopf hängt unten an der Wand. */
export const Body = memo(function Body() {
  const { x, y } = CROSS;
  return (
    <Layer>
      {/* Beine bis zu den Riemen */}
      <G stroke="#14181B" strokeWidth={16} strokeLinecap="round">
        {HOOVES.map((h, i) => (
          <Path key={i} d={`M${x + (h.x - x) * 0.35} ${y + (h.y - y) * 0.35} L${h.x} ${h.y}`} />
        ))}
      </G>
      {HOOVES.map((h, i) => (
        <G key={i}>
          <Circle cx={h.x} cy={h.y} r={11} fill={colors.night} />
          {/* Riemen um das Bein */}
          <Path
            d={`M${h.x - 36} ${h.y - 14} L${h.x + 36} ${h.y + 14}`}
            stroke={LEATHER}
            strokeWidth={14}
            transform={`rotate(${i % 3 === 0 ? 62 : -62} ${h.x} ${h.y})`}
          />
          <Rect x={h.x - 6} y={h.y - 6} width={12} height={12} fill={colors.creamDim} />
        </G>
      ))}
      {/* Wollbauch */}
      <G fill={WOOL_DARK}>
        <Circle cx={x - 58} cy={y - 70} r={46} />
        <Circle cx={x + 58} cy={y - 70} r={46} />
        <Circle cx={x - 70} cy={y + 10} r={50} />
        <Circle cx={x + 70} cy={y + 10} r={50} />
        <Circle cx={x - 52} cy={y + 86} r={46} />
        <Circle cx={x + 52} cy={y + 86} r={46} />
        <Circle cx={x} cy={y + 110} r={46} />
      </G>
      <Ellipse cx={x} cy={y + 8} rx={98} ry={142} fill={WOOL} />
      <G fill="#BDB7A8">
        <Circle cx={x - 30} cy={y - 40} r={30} />
        <Circle cx={x + 26} cy={y + 20} r={34} />
        <Circle cx={x - 20} cy={y + 76} r={28} />
      </G>
      {/* Breiter Gurt über der Mitte */}
      <Path d={`M${x - 150} ${y - 6} Q${x} ${y + 22} ${x + 150} ${y - 6}`} stroke={LEATHER} strokeWidth={22} fill="none" />
      <Rect x={x + 46} y={y - 3} width={22} height={22} fill="none" stroke={colors.creamDim} strokeWidth={5} />
      {/* Hals ohne Kopf */}
      <Ellipse cx={x} cy={y - 142} rx={44} ry={20} fill={WOOL_DARK} />
      <Ellipse cx={x} cy={y - 146} rx={32} ry={13} fill={BLOOD} />
      <Ellipse cx={x + 4} cy={y - 148} rx={18} ry={7} fill={BLOOD_WET} />
      <Circle cx={x - 8} cy={y - 146} r={5} fill="#D7C8B0" />
      {/* Es ist über die Wolle gelaufen */}
      <G fill={BLOOD}>
        <Path d={`M${x - 26} ${y - 136} Q${x - 30} ${y - 90} ${x - 22} ${y - 40} Q${x - 18} ${y - 30} ${x - 15} ${y - 42} Q${x - 18} ${y - 96} ${x - 10} ${y - 132} Z`} />
        <Path d={`M${x + 14} ${y - 134} Q${x + 18} ${y - 110} ${x + 14} ${y - 84} Q${x + 18} ${y - 76} ${x + 22} ${y - 86} Q${x + 26} ${y - 112} ${x + 26} ${y - 132} Z`} />
      </G>
      {/* Unten tropft es */}
      <Path d={`M${x - 4} ${y + 140} Q${x} ${y + 160} ${x + 4} ${y + 140} Z`} fill={BLOOD} />
    </Layer>
  );
});

/** Eimer unter dem Kreuz. */
const BUCKET = { x: 432, y: 1270 };
const Bucket = memo(function Bucket() {
  const { x, y } = BUCKET;
  return (
    <Layer>
      <Ellipse cx={x} cy={y} rx={66} ry={12} fill={colors.night} opacity={0.6} />
      <Path d={`M${x - 52} ${y - 96} H${x + 52} L${x + 44} ${y} H${x - 44} Z`} fill={WOOD} />
      <Path d={`M${x - 52} ${y - 96} H${x - 14} L${x - 12} ${y} H${x - 44} Z`} fill={WOOD_DARK} />
      <Path d={`M${x - 51} ${y - 70} H${x + 51} M${x - 46} ${y - 22} H${x + 46}`} stroke={IRON} strokeWidth={7} />
      <Ellipse cx={x} cy={y - 96} rx={52} ry={11} fill="#2A2422" />
      <Ellipse cx={x} cy={y - 93} rx={44} ry={8} fill={BLOOD} />
      <Path d={`M${x - 52} ${y - 96} Q${x} ${y - 170} ${x + 52} ${y - 96}`} stroke={IRON} strokeWidth={4} fill="none" />
      <Path d={`M${x + 40} ${y - 90} Q${x + 46} ${y - 60} ${x + 42} ${y - 40}`} stroke={BLOOD} strokeWidth={5} fill="none" />
    </Layer>
  );
});

/** Ein Tropfen alle drei Sekunden. */
const DRIPS = 8;
const FALL = 0.25;
const DROP = { x: CROSS.x - 6, y: CROSS.y + 150, width: 12, height: 18 };
const DROP_PATH = (BUCKET.y - 100 - DROP.y) / DROP.height;

function useDrip(clock: Clock, onDrip?: () => void) {
  useAnimatedReaction(
    () => (clock.value * DRIPS) % 1 >= FALL,
    (landed, before) => {
      if (landed && before === false && onDrip) scheduleOnRN(onDrip);
    },
  );
}

const Drop = memo(function Drop({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => {
    const t = (clock.value * DRIPS) % 1;
    const falling = t < FALL ? (t / FALL) ** 2 : 1;
    return {
      opacity: t < FALL ? 1 : 0,
      transform: [{ translateY: `${DROP_PATH * 100 * falling}%` }],
    };
  });
  const ripple = useAnimatedStyle(() => {
    const t = (clock.value * DRIPS) % 1;
    const after = t >= FALL ? (t - FALL) / 0.2 : 1;
    return { opacity: after < 1 ? 1 - after : 0, transform: [{ scale: 0.4 + after }] };
  });
  return (
    <>
      <Animated.View style={[place(DROP), style]}>
        <Cutout box={DROP}>
          <Path d={`M${CROSS.x} ${DROP.y} Q${CROSS.x + 7} ${DROP.y + 12} ${CROSS.x} ${DROP.y + 17} Q${CROSS.x - 7} ${DROP.y + 12} ${CROSS.x} ${DROP.y} Z`} fill={BLOOD_WET} />
        </Cutout>
      </Animated.View>
      <Animated.View style={[place({ x: BUCKET.x - 36, y: BUCKET.y - 102, width: 72, height: 14 }), ripple]}>
        <Cutout box={{ x: BUCKET.x - 36, y: BUCKET.y - 102, width: 72, height: 14 }}>
          <Ellipse cx={BUCKET.x} cy={BUCKET.y - 95} rx={30} ry={5} stroke="#B04A44" strokeWidth={2.5} fill="none" />
        </Cutout>
      </Animated.View>
    </>
  );
});

const CANDLES = [
  { x: 92, y: 1150, h: 70, phase: 0 },
  { x: 128, y: 1166, h: 44, phase: 2 },
  { x: 770, y: 612, h: 40, phase: 4 },
  { x: 128, y: 612, h: 52, phase: 1 },
  { x: 336, y: 1348, h: 56, phase: 3 },
];

function Candle({ clock, x, y, h, phase }: { clock: Clock } & (typeof CANDLES)[number]) {
  const box = { x: x - 60, y: y - h - 80, width: 120, height: 100 };
  const flame = useAnimatedStyle(() => ({
    transform: [
      { scaleY: 1 + 0.12 * wave(clock.value, 97, phase) + 0.08 * wave(clock.value, 61, phase * 2) },
      { rotate: `${4 * wave(clock.value, 43, phase)}deg` },
    ],
  }));
  return (
    <>
      <Layer>
        <Circle cx={x} cy={y - h - 14} r={56} fill={colors.lure} opacity={0.07} />
        <Rect x={x - 9} y={y - h} width={18} height={h} fill={colors.creamDim} />
        <Path d={`M${x - 9} ${y - h} Q${x - 12} ${y - h + 16} ${x - 8} ${y - h + 24}`} stroke={colors.cream} strokeWidth={4} fill="none" />
        <Ellipse cx={x} cy={y} rx={18} ry={5} fill={colors.creamDim} />
      </Layer>
      <Animated.View style={[place(box), styles.flame, flame]}>
        <Cutout box={box}>
          <Path d={`M${x} ${y - h - 36} Q${x + 10} ${y - h - 14} ${x} ${y - h - 4} Q${x - 10} ${y - h - 14} ${x} ${y - h - 36} Z`} fill={colors.lure} />
          <Path d={`M${x} ${y - h - 20} Q${x + 4} ${y - h - 10} ${x} ${y - h - 6} Q${x - 4} ${y - h - 10} ${x} ${y - h - 20} Z`} fill={colors.cream} />
        </Cutout>
      </Animated.View>
    </>
  );
}

/** Der Seemann mit den roten Händen. Steht still, atmet, schaut dich an. */
const Butcher = memo(function Butcher({ clock }: { clock: Clock }) {
  const breath = useBreath(clock, 4, 1.5);
  const eyes = useAnimatedStyle(() => ({ opacity: (clock.value * 24) % 9 > 8.85 ? 0 : 1 }));
  return (
    <Animated.View style={[figureBox(750, 1270, 1), rooted]}>
      <Cutout box={FIGURE}>
        <Ellipse cy={-4} rx={86} ry={13} fill={colors.night} opacity={0.6} />
        <Path d="M-44 -120 V-6 H-58 Q-60 -22 -46 -26 H-10 V-120 Z" fill={colors.night} />
        <Path d="M44 -120 V-6 H58 Q60 -22 46 -26 H10 V-120 Z" fill={colors.night} />
      </Cutout>
      <Animated.View style={[StyleSheet.absoluteFill, rooted, breath]}>
        <Cutout box={FIGURE}>
          {/* Ölmantel, darüber eine Lederschürze */}
          <Path d="M-64 -262 Q0 -288 64 -262 Q84 -180 76 -78 Q38 -62 0 -70 Q-38 -62 -76 -78 Q-84 -180 -64 -262 Z" fill="#5C5A4E" />
          <Path d="M-64 -262 Q-36 -274 -8 -276 L-6 -69 Q-40 -62 -76 -78 Q-84 -180 -64 -262 Z" fill="#454439" />
          <Path d="M-42 -236 H42 L54 -84 Q0 -72 -54 -84 Z" fill={LEATHER} />
          <Path d="M-42 -236 L-30 -276 M42 -236 L30 -276" stroke={LEATHER} strokeWidth={8} />
          {/* Abgewischt */}
          <G fill={BLOOD} opacity={0.9}>
            <Path d="M-30 -170 Q-20 -150 -34 -120 L-24 -118 Q-10 -148 -22 -172 Z" />
            <Path d="M-14 -176 Q-2 -150 -16 -112 L-6 -110 Q6 -148 -6 -178 Z" />
            <Path d="M18 -150 Q30 -126 20 -100 L30 -98 Q40 -128 26 -152 Z" />
            <Circle cx={10} cy={-200} r={5} />
            <Circle cx={-36} cy={-96} r={4} />
          </G>
          {/* Arme hängen, die Hände sind rot */}
          <Path d="M-60 -246 Q-86 -190 -76 -120" stroke="#454439" strokeWidth={30} strokeLinecap="round" fill="none" />
          <Path d="M60 -246 Q86 -190 76 -120" stroke="#5C5A4E" strokeWidth={30} strokeLinecap="round" fill="none" />
          <Path d="M-90 -128 H-62 V-112 H-90 Z M62 -128 H90 V-112 H62 Z" fill={BLOOD} />
          <Path d="M-92 -116 Q-96 -84 -80 -76 Q-62 -80 -62 -112 Z" fill={BLOOD} />
          <Path d="M92 -116 Q96 -84 80 -76 Q62 -80 62 -112 Z" fill={BLOOD_WET} />
          <Path d="M-86 -84 L-88 -70 M84 -80 L86 -64" stroke={BLOOD} strokeWidth={4} strokeLinecap="round" />
          {/* Kopf, Gesicht unter der Krempe */}
          <Path d="M-32 -340 H32 Q36 -290 16 -268 H-16 Q-36 -290 -32 -340 Z" fill={SKIN_DARK} />
          <Path d="M-32 -340 H32 Q35 -318 30 -306 Q0 -298 -30 -306 Q-35 -318 -32 -340 Z" fill="#16181A" />
          <Path d="M-14 -282 Q0 -277 14 -282" stroke={colors.night} strokeWidth={4} fill="none" />
          <Path d="M8 -296 L14 -288 M20 -290 L26 -286" stroke={BLOOD} strokeWidth={3} />
          <Path d="M-40 -336 Q-44 -396 0 -400 Q44 -396 40 -336 Z" fill="#5C5A4E" />
          <Path d="M-40 -336 Q-44 -396 0 -400 Q-18 -376 -16 -332 Z" fill="#454439" />
          <Path d="M-42 -348 Q0 -362 42 -348 Q64 -328 60 -314 Q0 -334 -60 -314 Q-64 -328 -42 -348 Z" fill="#6A675A" />
        </Cutout>
        <Animated.View style={[StyleSheet.absoluteFill, eyes]}>
          <Cutout box={FIGURE}>
            <Circle cx={-14} cy={-318} r={3.5} fill="#CFC6AE" />
            <Circle cx={14} cy={-318} r={3.5} fill="#CFC6AE" />
          </Cutout>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
});

/** Die Seefahrer von unten, so wie man sie kennt, nur stehend. Füße bei 0/0. */
function Upper({ look }: { look: Look }) {
  if (look === 'stairs') {
    // Ringelpullover, Wollmütze, starrer Blick
    return (
      <>
        <Path d="M-60 -116 Q-80 -206 -54 -250 Q0 -276 54 -250 Q80 -206 60 -116 Q0 -100 -60 -116 Z" fill="#8E897D" />
        <Path d="M-72 -206 Q0 -190 72 -206 L74 -184 Q0 -168 -74 -184 Z M-70 -160 Q0 -144 70 -160 L66 -138 Q0 -122 -66 -138 Z M-60 -238 Q0 -224 60 -238 L66 -226 Q0 -210 -66 -226 Z" fill="#4A4444" />
        <Path d="M-60 -116 Q-80 -206 -54 -250 Q-38 -258 -24 -260 Q-44 -190 -30 -106 Q-48 -109 -60 -116 Z" fill={colors.night} opacity={0.35} />
        <Path d="M-56 -232 Q-80 -180 -70 -126" stroke="#736F66" strokeWidth={26} strokeLinecap="round" fill="none" />
        <Path d="M56 -232 Q80 -180 70 -126" stroke="#8E897D" strokeWidth={26} strokeLinecap="round" fill="none" />
        <Circle cx={-70} cy={-116} r={13} fill={SKIN} />
        <Circle cx={70} cy={-116} r={13} fill={SKIN} />
        <Path d="M-34 -334 H34 Q42 -282 16 -258 H-16 Q-42 -282 -34 -334 Z" fill={SKIN} />
        <Path d="M-34 -334 H-4 V-258 H-16 Q-42 -282 -34 -334 Z" fill={SKIN_DARK} />
        <Path d="M-37 -296 Q0 -278 37 -296 Q36 -270 16 -256 H-16 Q-36 -270 -37 -296 Z" fill="#4B4742" opacity={0.75} />
        <Ellipse cx={-16} cy={-308} rx={11} ry={9} fill="#2E2B29" />
        <Ellipse cx={16} cy={-308} rx={11} ry={9} fill="#2E2B29" />
        <Ellipse cx={-16} cy={-309} rx={8} ry={6} fill="#D8D2C2" />
        <Ellipse cx={16} cy={-309} rx={8} ry={6} fill="#D8D2C2" />
        <Circle cx={-16} cy={-308} r={2.8} fill={colors.night} />
        <Circle cx={16} cy={-308} r={2.8} fill={colors.night} />
        <Path d="M-9 -275 H9" stroke={colors.night} strokeWidth={4} />
        <Path d="M-40 -326 Q-42 -380 0 -382 Q42 -380 40 -326 Z" fill="#625757" />
        <Path d="M-40 -326 Q-42 -380 0 -382 Q-18 -362 -16 -324 Z" fill="#4A4444" />
        <Path d="M-44 -340 Q0 -350 44 -340 V-320 Q0 -330 -44 -320 Z" fill="#4A4444" />
      </>
    );
  }
  if (look === 'captain') {
    // Dunkler Mantel, verfilzter Bart, Kapitänsmütze
    return (
      <>
        <Path d="M-66 -80 Q-88 -220 -58 -262 Q0 -290 58 -262 Q88 -220 66 -80 Q30 -66 0 -74 Q-30 -66 -66 -80 Z" fill="#39454C" />
        <Path d="M-66 -80 Q-88 -220 -58 -262 Q-32 -276 -6 -278 L-8 -73 Q-30 -66 -66 -80 Z" fill="#2A343A" />
        <Path d="M-4 -264 V-78" stroke={colors.night} strokeWidth={4} />
        <G fill="#8E897D">
          <Circle cx={14} cy={-220} r={5} />
          <Circle cx={14} cy={-160} r={5} />
          <Circle cx={14} cy={-104} r={5} />
        </G>
        <Path d="M-60 -246 Q-84 -190 -70 -124" stroke="#2A343A" strokeWidth={30} strokeLinecap="round" fill="none" />
        <Path d="M60 -246 Q84 -190 70 -124" stroke="#39454C" strokeWidth={30} strokeLinecap="round" fill="none" />
        <Circle cx={-70} cy={-114} r={14} fill={SKIN_DARK} />
        <Circle cx={70} cy={-114} r={14} fill={SKIN} />
        <Path d="M-40 -354 H40 Q46 -300 24 -276 H-24 Q-46 -300 -40 -354 Z" fill={SKIN} />
        <Path d="M-40 -354 H-2 V-276 H-24 Q-46 -300 -40 -354 Z" fill={SKIN_DARK} />
        <Path d="M-44 -316 Q-24 -306 -12 -312 Q0 -318 12 -312 Q24 -306 44 -316 Q50 -276 34 -246 L26 -258 L20 -226 L10 -246 L0 -216 L-10 -244 L-22 -228 L-26 -256 L-38 -244 Q-50 -280 -44 -316 Z" fill="#8E897D" />
        <Path d="M-14 -296 Q0 -291 14 -296" stroke={colors.night} strokeWidth={5} fill="none" />
        <Ellipse cx={-18} cy={-333} rx={12} ry={10} fill="#4B3A33" />
        <Ellipse cx={18} cy={-333} rx={12} ry={10} fill="#4B3A33" />
        <Ellipse cx={-18} cy={-334} rx={8} ry={6} fill="#B9B3A4" />
        <Ellipse cx={18} cy={-334} rx={8} ry={6} fill="#B9B3A4" />
        <Circle cx={-18} cy={-334} r={2.6} fill={colors.night} />
        <Circle cx={18} cy={-334} r={2.6} fill={colors.night} />
        <Path d="M-50 -366 Q-66 -398 -34 -406 Q4 -418 44 -402 Q62 -390 48 -364 Z" fill="#1A2126" />
        <Path d="M-46 -370 H46 V-354 H-46 Z" fill={colors.night} />
        <Path d="M-50 -356 Q0 -370 50 -356 Q30 -344 0 -344 Q-30 -344 -50 -356 Z" fill="#0B1820" />
      </>
    );
  }
  // Der Tänzer: Ölzeug und Südwester, das Gesicht im Schatten
  return (
    <>
      <Path d="M-62 -262 Q0 -286 62 -262 Q82 -180 74 -78 Q36 -64 0 -72 Q-36 -64 -74 -78 Q-82 -180 -62 -262 Z" fill="#5C5A4E" />
      <Path d="M-62 -262 Q-36 -274 -8 -276 L-6 -71 Q-40 -64 -74 -78 Q-82 -180 -62 -262 Z" fill="#454439" />
      <Path d="M0 -262 V-80" stroke="#2E2D27" strokeWidth={4} />
      <Path d="M-58 -246 Q-80 -190 -66 -120" stroke="#454439" strokeWidth={28} strokeLinecap="round" fill="none" />
      <Path d="M58 -246 Q80 -190 66 -120" stroke="#5C5A4E" strokeWidth={28} strokeLinecap="round" fill="none" />
      <Path d="M54 -130 H80 V-110 H54 Z M-80 -130 H-54 V-110 H-80 Z" fill="#3A3930" />
      <Path d="M-30 -338 H30 Q34 -290 14 -268 H-14 Q-34 -290 -30 -338 Z" fill={SKIN_DARK} />
      <Path d="M-30 -338 H30 Q33 -312 28 -298 Q0 -290 -28 -298 Q-33 -312 -30 -338 Z" fill="#16181A" />
      <Path d="M-12 -280 H12" stroke={colors.night} strokeWidth={4} />
      <Path d="M-38 -334 Q-42 -392 0 -396 Q42 -392 38 -334 Z" fill="#5C5A4E" />
      <Path d="M-38 -334 Q-42 -392 0 -396 Q-18 -372 -16 -330 Z" fill="#454439" />
      <Path d="M-40 -346 Q0 -360 40 -346 Q62 -326 58 -312 Q0 -332 -58 -312 Q-62 -326 -40 -346 Z" fill="#6A675A" />
    </>
  );
}

/** Kommt aus der Luke und stellt sich an seinen Platz ums Kreuz. */
function Gatherer({ g, time }: { g: Gatherer; time: SharedValue<number> }) {
  const end = g.path[g.path.length - 1];
  const scale = depth(end.y);
  const legs = g.look === 'stairs' ? '#2E2D2D' : colors.night;
  const walk = useAnimatedStyle(() => {
    const p = pose(g, time.value);
    const lift = 7 * Math.sin(Math.PI * p.stride);
    const sway = p.stride > 0 ? 2.5 * Math.sin(Math.PI * p.stride) * (p.step % 2 ? 1 : -1) : 0;
    return {
      transform: [
        { translateX: `${((p.x - end.x) / (FIGURE.width * scale)) * 100}%` },
        { translateY: `${((p.y - lift - end.y) / (FIGURE.height * scale)) * 100}%` },
        { scale: depth(Math.min(p.y, HATCH_EDGE)) / scale },
        { rotate: `${sway}deg` },
      ],
    };
  });
  // Gemeinsam neigen sie den Kopf zum Kreuz.
  const bow = useAnimatedStyle(() => {
    const p = pose(g, time.value);
    return { transform: [{ rotate: `${(end.x < 432 ? 7 : -7) * p.bow}deg` }, { scaleY: 1 - 0.04 * p.bow }] };
  });
  return (
    <Animated.View style={[figureBox(end.x, end.y, scale), rooted, walk]}>
      <Cutout box={FIGURE}>
        <Ellipse cy={-4} rx={80} ry={12} fill={colors.night} opacity={0.6} />
        <Path d="M-42 -120 V-6 H-56 Q-58 -22 -44 -26 H-10 V-120 Z" fill={legs} />
        <Path d="M42 -120 V-6 H56 Q58 -22 44 -26 H10 V-120 Z" fill={legs} />
        <Path d="M-58 -6 H-10 V-24 H-46 Q-60 -22 -58 -6 Z M58 -6 H10 V-24 H46 Q60 -22 58 -6 Z" fill="#0E1418" />
      </Cutout>
      <Animated.View style={[StyleSheet.absoluteFill, rooted, bow]}>
        <Cutout box={FIGURE}>
          <Upper look={g.look} />
        </Cutout>
      </Animated.View>
    </Animated.View>
  );
}

/** Bis zur Vorderkante der Luke. Darunter steckt, wer noch auf der Leiter steht. */
const ABOVE_HATCH = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: `${(HATCH_EDGE / STAGE.height) * 100}%`,
  overflow: 'hidden',
} as const;
const FULL_STAGE = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: `${(STAGE.height / HATCH_EDGE) * 100}%`,
} as const;

function Gatherers({ time, behind }: { time: SharedValue<number>; behind: boolean }) {
  return (
    <Animated.View style={ABOVE_HATCH} pointerEvents="none">
      <Animated.View style={FULL_STAGE}>
        {GATHERERS.map((g, i) =>
          g.behind === behind ? <Gatherer key={i} g={g} time={time} /> : null,
        )}
      </Animated.View>
    </Animated.View>
  );
}

/** Zeit seit dem ersten Knarren der Leiter, in Sekunden. Vorher steht niemand im Raum. */
function useGathering(effect: SceneProps['effect'], flags: string[] | undefined) {
  const reducedMotion = useReducedMotion();
  const here = flags?.includes(GATHERED) ?? false;
  const time = useSharedValue(here ? GATHER_SECONDS : -1);
  useEffect(() => {
    if (effect === 'gather' && !reducedMotion) {
      time.value = 0;
      time.value = withTiming(GATHER_SECONDS, {
        duration: GATHER_SECONDS * 1000,
        easing: Easing.linear,
      });
    } else if (here) {
      time.value = GATHER_SECONDS;
    }
  }, [effect, here, reducedMotion, time]);
  return { time, shown: here || effect === 'gather' };
}

const Shade = memo(function Shade() {
  return (
    <Layer>
      <Path d="M0 1440 Q450 1500 900 1430 V1600 H0 Z" fill={colors.night} opacity={0.55} />
      <Path d="M0 1510 Q450 1550 900 1500 V1600 H0 Z" fill={colors.night} />
    </Layer>
  );
});

/** Etage 3: Kerzen, das Kreuz mit dem Schaf ohne Kopf und der Seemann daneben. */
export function Attic({ effect, flags, onDrip }: SceneProps) {
  const clock = useClock();
  useDrip(clock, onDrip);
  const { time, shown } = useGathering(effect, flags);
  return (
    <Animated.View style={StyleSheet.absoluteFill}>
      <Room />
      {CANDLES.slice(2, 4).map((candle) => (
        <Candle key={candle.x + candle.y} clock={clock} {...candle} />
      ))}
      {shown && <Gatherers time={time} behind />}
      <Cross />
      <Body />
      {shown && <Gatherers time={time} behind={false} />}
      <Bucket />
      <Drop clock={clock} />
      <Butcher clock={clock} />
      {[CANDLES[0], CANDLES[1], CANDLES[4]].map((candle) => (
        <Candle key={candle.x + candle.y} clock={clock} {...candle} />
      ))}
      <Shade />
      <Grain />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ flame: { transformOrigin: '50% 80%' } });
