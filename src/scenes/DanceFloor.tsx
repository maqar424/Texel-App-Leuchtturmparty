import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { colors, STAGE } from '../theme';
import {
  FIGURE,
  figureBox,
  FLOOR,
  FLOOR_DARK,
  LIGHT,
  SKIN_DARK,
  WALL,
  WOOD,
  WOOD_DARK,
} from './Entrance';
import { CAPTAIN_HERE } from '../content/story';
import { Captain } from './Entrance';
import { Cutout, Grain, Layer, place, type SceneProps } from './sprites';
import { DANCE_BEATS } from './tempo';
import { Trophy } from './Trophy';
import { useClock, useOnSquall, wave, type Clock } from './wind';

/** Kaltes, immer gleiches Scheinwerferlicht. */
const BEAM = '#C6CFCD';
const BALL = { cx: 330, cy: 385, r: 88 };
const RUNGS = Array.from({ length: 12 }, (_, i) => i / 12 + 0.04);

const Room = memo(function Room() {
  return (
    <Layer>
      <Rect width={900} height={1600} fill={WALL[0]} />
      <Circle cx={330} cy={560} r={560} fill={WALL[1]} />
      <Circle cx={330} cy={560} r={400} fill={WALL[2]} />
      <G stroke={colors.night} strokeWidth={3} opacity={0.28} fill="none">
        <Path d="M0 330 Q450 290 900 330 M0 470 Q450 440 900 470 M0 610 Q450 590 900 610 M0 750 Q450 740 900 750 M0 890 Q450 888 900 890" />
        <Path d="M70 325 V465 M250 310 V450 M620 310 V450 M830 324 V464 M160 455 V602 M400 446 V592 M60 607 V748 M280 596 V743 M170 745 V890 M390 742 V888 M620 742 V888" />
      </G>
      {/* Decke mit Luke */}
      <Path d="M0 0 H900 V190 Q450 130 0 190 Z" fill={colors.night} />
      <G fill="#141C21">
        <Polygon points="110,0 190,0 150,172 96,177" />
        <Polygon points="710,0 790,0 804,177 750,172" />
      </G>
      <Polygon points="428,92 632,92 612,152 448,152" fill={WOOD_DARK} />
      <Polygon points="446,100 614,100 598,146 462,146" fill={LIGHT} />
      <Polygon points="446,100 614,100 604,128 456,128" fill={colors.night} />
      <Polygon points="462,146 598,146 700,620 380,620" fill={LIGHT} opacity={0.07} />

      {/* Dielenboden */}
      <Path d="M0 1030 Q450 960 900 1030 V1600 H0 Z" fill={FLOOR} />
      <Path
        d="M120 1015 L-60 1330 M240 1002 L90 1600 M350 996 L280 1600 M450 994 V1600 M550 996 L620 1600 M660 1002 L810 1600 M780 1014 L960 1330"
        stroke={FLOOR_DARK}
        strokeWidth={5}
      />

      {/* Ausgang zum Balkon: Nachthimmel, Meer, Geländer */}
      <Path d="M662 1016 V690 Q775 540 888 690 V1034 Z" fill={colors.night} />
      <Path d="M680 1012 V696 Q775 572 870 696 V1026 Z" fill="#2C4653" />
      <Path d="M680 860 H870 V1026 L680 1012 Z" fill="#1B323D" />
      <Circle cx={800} cy={735} r={34} fill={colors.cream} opacity={0.9} />
      <Path d="M782 866 H818 M776 880 H826 M786 894 H812" stroke={colors.cream} strokeWidth={4} opacity={0.5} />
      <Path d="M680 930 L870 936 M706 932 V1014 M742 933 V1016 M778 934 V1019 M814 935 V1022 M850 936 V1025" stroke={colors.night} strokeWidth={7} />
      <Polygon points="680,1012 870,1026 800,1330 480,1260" fill="#8FB0BC" opacity={0.12} />

      {/* Treppe nach unten */}
      <Polygon points="0,1082 196,1072 236,1262 0,1296" fill={colors.night} />
      <G fill={WOOD_DARK}>
        <Polygon points="0,1104 200,1092 204,1112 0,1126" />
        <Polygon points="0,1146 186,1134 190,1154 0,1168" />
        <Polygon points="0,1190 160,1178 164,1198 0,1212" opacity={0.75} />
        <Polygon points="0,1234 126,1224 130,1242 0,1254" opacity={0.5} />
      </G>
      <Polygon points="0,1180 110,1172 130,1262 0,1290" fill={LIGHT} opacity={0.12} />
      <G stroke={WOOD} strokeWidth={10} strokeLinecap="round" fill="none">
        <Path d="M198 1074 V930 M240 1262 V1096 M198 932 L240 1098 M198 932 L0 944" />
        <Path d="M100 1078 V940" strokeWidth={7} />
        <Path d="M219 1166 V1016" strokeWidth={7} />
      </G>
    </Layer>
  );
});

const Ladder = memo(function Ladder() {
  const left = (t: number) => ({ x: 474 + 14 * t, y: 1056 - 926 * t });
  const right = (t: number) => ({ x: 586 - 14 * t, y: 1056 - 926 * t });
  return (
    <Layer>
      <Ellipse cx={530} cy={1058} rx={76} ry={10} fill={colors.night} opacity={0.5} />
      <G stroke={WOOD} strokeWidth={11} strokeLinecap="round">
        {RUNGS.map((t) => (
          <Path key={t} d={`M${left(t).x} ${left(t).y} L${right(t).x} ${right(t).y}`} />
        ))}
      </G>
      <Path d={`M474 1056 L488 130`} stroke="#5B5550" strokeWidth={15} strokeLinecap="round" />
      <Path d={`M586 1056 L572 130`} stroke={WOOD_DARK} strokeWidth={15} strokeLinecap="round" />
    </Layer>
  );
});

/** Lichtflecken der Kugel. Das Muster wiederholt sich nach einer Bildbreite. */
const SPOTS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 379) % STAGE.width,
  y: 210 + ((i * 223) % 1180),
  size: 9 + ((i * 7) % 10),
}));
const SPOT_BOX = { x: 0, y: 0, width: STAGE.width * 2, height: STAGE.height };

const Spots = memo(function Spots({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => ({
    // Eine Umdrehung alle 30 Sekunden.
    transform: [{ translateX: `${-50 * ((clock.value / 1.25) % 1)}%` }],
  }));
  return (
    <Animated.View style={[place(SPOT_BOX), style]}>
      <Cutout box={SPOT_BOX}>
        <G fill={BEAM}>
          {SPOTS.flatMap(({ x, y, size }, i) =>
            [0, STAGE.width].map((shift) => (
              <Polygon
                key={`${i}-${shift}`}
                points={`${x + shift},${y} ${x + shift + size * 1.5},${y + 3} ${x + shift + size * 1.3},${y + size} ${x + shift - 2},${y + size - 3}`}
                opacity={0.1 + (i % 4) * 0.06}
              />
            )),
          )}
        </G>
      </Cutout>
    </Animated.View>
  );
});

const BALL_BOX = {
  x: BALL.cx - BALL.r,
  y: BALL.cy - BALL.r,
  width: BALL.r * 2,
  height: BALL.r * 2,
};
const MERIDIANS = 9;

/** Halber Längenkreis, der von links nach rechts über die Kugel wandert. */
function Meridian({ clock, index }: { clock: Clock; index: number }) {
  const style = useAnimatedStyle(() => {
    // Eine halbe Umdrehung zeigt alle Längenkreise.
    const turn = ((clock.value / 1.25) * 2 + index / MERIDIANS) % 1;
    return { transform: [{ scaleX: Math.sin((turn - 0.5) * Math.PI) }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Cutout box={BALL_BOX}>
        <Path
          d={`M${BALL.cx} ${BALL.cy - BALL.r} A${BALL.r} ${BALL.r} 0 0 1 ${BALL.cx} ${BALL.cy + BALL.r}`}
          stroke="#39444A"
          strokeWidth={4}
          fill="none"
        />
      </Cutout>
    </Animated.View>
  );
}

const FACETS = [
  { x: 352, y: 330, phase: 0, cycles: 5 },
  { x: 384, y: 362, phase: 2, cycles: 7 },
  { x: 340, y: 372, phase: 4, cycles: 4 },
  { x: 300, y: 344, phase: 1, cycles: 6 },
  { x: 366, y: 408, phase: 3, cycles: 5 },
  { x: 282, y: 396, phase: 5, cycles: 3 },
];

function Facet({ clock, x, y, phase, cycles }: { clock: Clock } & (typeof FACETS)[number]) {
  const box = { x, y, width: 20, height: 17 };
  const style = useAnimatedStyle(() => ({
    opacity: Math.max(0, wave(clock.value, cycles, phase)) ** 3,
  }));
  return <Animated.View style={[place(box), styles.facet, style]} />;
}

const DiscoBall = memo(function DiscoBall({ clock }: { clock: Clock }) {
  const { cx, cy, r } = BALL;
  return (
    <>
      <Layer>
        {/* Scheinwerfer und sein starrer Strahl */}
        <Polygon points={`742,262 766,300 ${cx + 30},${cy + r - 4} ${cx + 22},${cy - r + 4}`} fill={BEAM} opacity={0.2} />
        <Path d="M782 172 V246" stroke={colors.night} strokeWidth={8} />
        <Polygon points="744,256 804,228 826,272 768,304" fill="#0E1418" />
        <Polygon points="744,256 768,304 758,308 735,261" fill={BEAM} />
        <Path d={`M${cx} 150 V${cy - r}`} stroke={colors.night} strokeWidth={5} />
        <Circle cx={cx} cy={cy} r={r + 26} fill={BEAM} opacity={0.08} />
        <Circle cx={cx} cy={cy} r={r} fill="#57646A" />
        <Path d={`M${cx - 10} ${cy - r + 1} A${r} ${r} 0 0 1 ${cx + 40} ${cy + r - 10} Q${cx + 20} ${cy} ${cx - 10} ${cy - r + 1} Z`} fill="#8C999C" />
        <Circle cx={cx + 36} cy={cy - 34} r={34} fill={BEAM} opacity={0.4} />
      </Layer>
      <Animated.View style={place(BALL_BOX)}>
        {Array.from({ length: MERIDIANS }, (_, i) => (
          <Meridian key={i} clock={clock} index={i} />
        ))}
      </Animated.View>
      {FACETS.map((facet, i) => (
        <Facet key={i} clock={clock} {...facet} />
      ))}
      <Layer>
        <G stroke="#39444A" strokeWidth={4} fill="none">
          {[-60, -36, -12, 12, 36, 60].map((dy) => {
            const half = Math.sqrt(r * r - dy * dy);
            return <Path key={dy} d={`M${cx - half} ${cy + dy} Q${cx} ${cy + dy + 9} ${cx + half} ${cy + dy}`} />;
          })}
        </G>
        <Circle cx={cx} cy={cy} r={r} stroke={colors.night} strokeWidth={4} fill="none" />
        <Rect x={cx - 12} y={cy - r - 10} width={24} height={14} fill={colors.night} />
      </Layer>
    </>
  );
});

/**
 * Haltungen im Takt, Winkel in Grad. Oberarm: 0 hängt, 90 waagerecht nach außen.
 * Unterarm: relativ zum Oberarm, positiv nach oben.
 */
const POSES = [
  { la: 90, lf: 90, ra: 90, rf: -90, head: -9, x: -12 },
  { la: 90, lf: -90, ra: 90, rf: 90, head: 9, x: 12 },
  { la: 90, lf: 90, ra: 90, rf: -90, head: -9, x: -12 },
  { la: 90, lf: -90, ra: 90, rf: 90, head: 9, x: 12 },
  { la: 90, lf: 0, ra: 90, rf: 0, head: 0, x: 0 },
  { la: 90, lf: 0, ra: 90, rf: 0, head: 0, x: 0 },
  { la: 0, lf: 90, ra: 0, rf: 90, head: 0, x: 0 },
  { la: 0, lf: 90, ra: 0, rf: 90, head: 12, x: 0 },
  { la: 0, lf: 0, ra: 0, rf: 0, head: 0, x: 0 },
  { la: 0, lf: 0, ra: 0, rf: 0, head: 0, x: 0 },
];
/** Springt ruckartig von Haltung zu Haltung und friert dazwischen ein. */
function pose(clock: number, key: keyof (typeof POSES)[number]) {
  'worklet';
  const beat = clock * DANCE_BEATS;
  const index = Math.floor(beat) % POSES.length;
  const part = Math.min(1, (beat % 1) / 0.17);
  const before = POSES[(index + POSES.length - 1) % POSES.length][key];
  return before + (POSES[index][key] - before) * part;
}

const SLEEVE = '#504E43';
const UPPER = { x: -20, y: -10, width: 40, height: 84 };
const LOWER = { x: -18, y: -10, width: 36, height: 92 };

/** Arm aus zwei Gliedern, `side` -1 ist im Bild links. */
function Arm({ clock, side }: { clock: Clock; side: -1 | 1 }) {
  const upper = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-side * pose(clock.value, side < 0 ? 'la' : 'ra')}deg` }],
  }));
  const lower = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-side * pose(clock.value, side < 0 ? 'lf' : 'rf')}deg` }],
  }));
  return (
    <Animated.View
      style={[within(FIGURE, { ...UPPER, x: side * 60 + UPPER.x, y: -246 + UPPER.y }), styles.shoulder, upper]}
    >
      <Cutout box={UPPER}>
        <Path d="M0 4 V64" stroke={SLEEVE} strokeWidth={32} strokeLinecap="round" />
      </Cutout>
      <Animated.View style={[within(UPPER, { ...LOWER, y: 64 + LOWER.y }), styles.elbow, lower]}>
        <Cutout box={LOWER}>
          <Circle cy={72} r={13} fill={SKIN_DARK} />
          <Path d="M0 0 V54" stroke="#5C5A4E" strokeWidth={28} strokeLinecap="round" />
        </Cutout>
      </Animated.View>
    </Animated.View>
  );
}

/** Ausschnitt innerhalb eines anderen Ausschnitts. */
function within(parent: typeof FIGURE, box: typeof FIGURE) {
  return {
    position: 'absolute',
    left: `${((box.x - parent.x) / parent.width) * 100}%`,
    top: `${((box.y - parent.y) / parent.height) * 100}%`,
    width: `${(box.width / parent.width) * 100}%`,
    height: `${(box.height / parent.height) * 100}%`,
  } as const;
}

const Dancer = memo(function Dancer({ clock }: { clock: Clock }) {
  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: `${(pose(clock.value, 'x') / FIGURE.width) * 100}%` },
      { rotate: `${pose(clock.value, 'x') / 5}deg` },
    ],
  }));
  const head = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pose(clock.value, 'head')}deg` }],
  }));
  return (
    <Animated.View style={figureBox(330, 1190, 1)}>
      <Cutout box={FIGURE}>
        <Ellipse cy={-6} rx={130} ry={20} fill={BEAM} opacity={0.12} />
        <Ellipse cy={-4} rx={78} ry={12} fill={colors.night} opacity={0.55} />
        <Path d="M-44 -120 V-6 H-58 Q-60 -22 -46 -26 H-10 V-120 Z" fill={colors.night} />
        <Path d="M44 -120 V-6 H58 Q60 -22 46 -26 H10 V-120 Z" fill={colors.night} />
        <Path d="M-58 -6 H-10 V-26 H-46 Q-60 -22 -58 -6 Z M58 -6 H10 V-26 H46 Q60 -22 58 -6 Z" fill="#0E1418" />
      </Cutout>
      <Animated.View style={[StyleSheet.absoluteFill, styles.feet, body]}>
        <Cutout box={FIGURE}>
          {/* Ölmantel von vorn, tropfnass */}
          <Path d="M-64 -262 Q0 -288 64 -262 Q84 -180 76 -78 Q38 -62 0 -70 Q-38 -62 -76 -78 Q-84 -180 -64 -262 Z" fill="#5C5A4E" />
          <Path d="M-64 -262 Q-36 -274 -8 -276 L-6 -69 Q-40 -62 -76 -78 Q-84 -180 -64 -262 Z" fill="#454439" />
          <Path d="M0 -272 V-72" stroke="#2E2D27" strokeWidth={4} />
          <G fill="#8E897D">
            <Circle cx={12} cy={-226} r={5} />
            <Circle cx={12} cy={-178} r={5} />
            <Circle cx={12} cy={-130} r={5} />
          </G>
          <Path d="M30 -142 H58 V-120 H30 Z M-58 -142 H-30 V-120 H-58 Z" fill="#3A3930" />
        </Cutout>
        <Arm clock={clock} side={-1} />
        <Arm clock={clock} side={1} />
        <Animated.View style={[StyleSheet.absoluteFill, styles.neck, head]}>
          <Cutout box={FIGURE}>
            <Path d="M-40 -330 L-46 -254 L-32 -274 L-22 -246 L22 -246 L32 -274 L46 -254 L40 -330 Z" fill="#3C3A35" />
            <Path d="M-32 -340 H32 Q36 -290 16 -268 H-16 Q-36 -290 -32 -340 Z" fill={SKIN_DARK} />
            {/* Das Gesicht bleibt im Schatten der Krempe */}
            <Path d="M-32 -340 H32 Q35 -312 30 -298 Q0 -288 -30 -298 Q-35 -312 -32 -340 Z" fill="#16181A" />
            <Path d="M-12 -280 H12" stroke={colors.night} strokeWidth={4} />
            <Path d="M-40 -336 Q-44 -396 0 -400 Q44 -396 40 -336 Z" fill="#5C5A4E" />
            <Path d="M-40 -336 Q-44 -396 0 -400 Q-18 -376 -16 -332 Z" fill="#454439" />
            <Path d="M-42 -348 Q0 -362 42 -348 Q64 -328 60 -314 Q0 -334 -60 -314 Q-64 -328 -42 -348 Z" fill="#6A675A" />
          </Cutout>
        </Animated.View>
      </Animated.View>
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

/** Etage 2: leere Tanzfläche mit Treppe, Leiter und Ausgang zum Balkon. */
export function DanceFloor({ flags, onSquall }: SceneProps) {
  const clock = useClock();
  useOnSquall(clock, onSquall);
  return (
    <Animated.View style={StyleSheet.absoluteFill}>
      <Room />
      <Ladder />
      <Trophy clock={clock} />
      <Spots clock={clock} />
      <DiscoBall clock={clock} />
      <Dancer clock={clock} />
      {/* Hat sein Fass mit hochgebracht. */}
      {flags?.includes(CAPTAIN_HERE) && <Captain clock={clock} at={{ x: 700, y: 1250, scale: 0.95 }} />}
      <Shade />
      <Grain />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  facet: { backgroundColor: '#EEF2EE' },
  shoulder: { transformOrigin: `50% ${(10 / 84) * 100}%` },
  elbow: { transformOrigin: `50% ${(10 / 92) * 100}%` },
  feet: { transformOrigin: '50% 100%' },
  neck: { transformOrigin: `50% ${((420 - 262) / 420) * 100}%` },
});
