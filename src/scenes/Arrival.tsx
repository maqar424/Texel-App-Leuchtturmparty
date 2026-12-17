import { memo, useEffect, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import type { Effect } from '../game/types';
import { colors, STAGE } from '../theme';

const VIEW_BOX = `0 0 ${STAGE.width} ${STAGE.height}`;

function Layer({ children }: { children: ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox={VIEW_BOX} style={StyleSheet.absoluteFill}>
      {children}
    </Svg>
  );
}

/** Feste Pseudozufallszahlen, damit die Druckkörnung bei jedem Rendern gleich liegt. */
function grain(count: number) {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: next() * STAGE.width,
    y: next() * STAGE.height,
    r: 0.8 + next() * 1.6,
    light: next() > 0.5,
  }));
}
const GRAIN = grain(260);

function Grass({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={fill}
      d="M-26 0 Q-34 -44 -62 -66 Q-28 -50 -16 -8 Q-24 -70 -34 -104 Q-8 -66 -4 -8 Q0 -80 12 -122 Q16 -66 8 -8 Q22 -60 48 -88 Q30 -44 20 -4 Q36 -34 66 -46 Q40 -22 30 0 Z"
    />
  );
}

function Gull({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={colors.night}
      d="M0 0 Q-18 -22 -46 -16 Q-20 -12 0 10 Q20 -12 46 -16 Q18 -22 0 0 Z"
    />
  );
}

const Background = memo(function Background() {
  return (
    <Layer>
      {/* Himmel in flachen Druckfarben */}
      <Rect width={900} height={1600} fill={colors.nightSoft} />
      <Path d="M0 250 Q450 170 900 250 V1600 H0 Z" fill={colors.petrolDark} />
      <Path d="M0 440 Q450 350 900 440 V1600 H0 Z" fill={colors.petrol} />
      <Path d="M0 660 Q450 570 900 660 V1600 H0 Z" fill={colors.petrolLight} />

      {/* Letztes Licht: bleiche Scheibe hinter dem Turm */}
      <Circle cx={480} cy={690} r={330} fill={colors.creamDim} />
      <Circle cx={480} cy={690} r={270} fill={colors.cream} />
      <G fill={colors.petrolLight}>
        <Polygon points="60,760 900,748 900,764 60,770" />
        <Polygon points="0,826 840,812 840,836 0,842" />
        <Polygon points="130,700 420,694 420,702 130,706" />
      </G>

      {/* Nordsee */}
      <Rect y={885} width={900} height={120} fill={colors.petrolDark} />
      <G fill={colors.creamDim} opacity={0.7}>
        <Rect x={250} y={899} width={460} height={5} />
        <Rect x={310} y={917} width={330} height={5} />
        <Rect x={370} y={938} width={230} height={4} />
      </G>

      <Gull x={180} y={470} s={1} />
      <Gull x={262} y={420} s={0.6} />
      <Gull x={745} y={545} s={0.75} />

      {/* Hintere Dünen */}
      <Path
        d="M0 960 Q120 900 260 965 Q360 1005 480 985 Q640 960 730 920 Q820 890 900 940 V1600 H0 Z"
        fill="#24484B"
      />
    </Layer>
  );
});

const Lighthouse = memo(function Lighthouse({ doorOpen }: { doorOpen: boolean }) {
  return (
    <Layer>
      {/* Turmschaft, links im Schatten */}
      <Polygon points="408,470 552,470 596,1040 364,1040" fill={colors.red} />
      <Polygon points="408,470 470,470 448,1040 364,1040" fill={colors.redDark} />
      <G fill={colors.redDark}>
        <Polygon points="403,540 557,540 558,549 402,549" />
        <Polygon points="390,700 570,700 571,709 389,709" />
        <Polygon points="379,840 580,840 581,849 378,849" />
      </G>

      {/* Galerie */}
      <Polygon points="386,446 574,446 556,480 404,480" fill={colors.night} />
      <Rect x={380} y={436} width={200} height={12} fill={colors.night} />
      <G stroke={colors.night} strokeWidth={5}>
        <Path d="M378 398 H582" />
        <Path d="M380 398 V440 M413 398 V440 M446 398 V440 M480 398 V440 M514 398 V440 M547 398 V440 M580 398 V440" />
      </G>

      {/* Laterne: aus */}
      <Rect x={432} y={340} width={96} height={98} fill={colors.petrolDark} />
      <Path d="M432 388 H528 M464 340 V438 M496 340 V438" stroke={colors.night} strokeWidth={6} />
      <Path d="M418 342 Q426 284 480 270 Q534 284 542 342 Z" fill={colors.redDark} />
      <Path d="M480 270 Q534 284 542 342 H480 Z" fill={colors.red} />
      <Rect x={476} y={226} width={8} height={48} fill={colors.night} />
      <Circle cx={480} cy={262} r={11} fill={colors.night} />

      {/* Dunkle Fenster und das eine warme */}
      <Path d="M466 770 V742 Q480 724 494 742 V770 Z" fill={colors.night} />
      <Circle cx={480} cy={598} r={62} fill={colors.lure} opacity={0.14} />
      <Circle cx={480} cy={598} r={42} fill={colors.lure} opacity={0.2} />
      <Path d="M461 626 V586 Q480 562 499 586 V626 Z" fill={colors.lure} />
      <Path d="M480 570 V626 M461 600 H499" stroke={colors.redDark} strokeWidth={4} />

      {/* Tür */}
      <Path d="M428 1042 V926 Q480 866 532 926 V1042 Z" fill={colors.night} />
      {doorOpen ? (
        <G>
          <Path d="M440 1042 V932 Q480 886 520 932 V1042 Z" fill={colors.lure} />
          <Polygon points="440,932 424,946 424,1056 440,1042" fill={colors.petrolDark} />
          <Polygon points="440,1042 520,1042 610,1200 380,1200" fill={colors.lure} opacity={0.45} />
        </G>
      ) : (
        <G>
          <Path d="M440 1042 V932 Q480 886 520 932 V1042 Z" fill={colors.petrolDark} />
          <Path d="M467 910 V1042 M494 910 V1042" stroke={colors.night} strokeWidth={4} />
          <Circle cx={508} cy={984} r={6} fill={colors.creamDim} />
        </G>
      )}
    </Layer>
  );
});

const Dunes = memo(function Dunes({ doorOpen }: { doorOpen: boolean }) {
  return (
    <Layer>
      <Path
        d="M0 1075 Q150 1010 330 1040 Q480 1062 620 1034 Q770 1002 900 1050 V1600 H0 Z"
        fill="#1A383E"
      />
      {/* Weg zur Tür */}
      <Path
        d="M438 1045 H524 Q548 1110 520 1180 Q480 1290 600 1400 Q680 1490 700 1600 H260 Q300 1480 380 1370 Q450 1250 436 1150 Q430 1090 438 1045 Z"
        fill={doorOpen ? '#8C7A4E' : '#58695F'}
      />
      <Grass x={120} y={1062} s={0.5} fill="#12292F" />
      <Grass x={300} y={1050} s={0.4} fill="#12292F" />
      <Grass x={660} y={1042} s={0.5} fill="#12292F" />
      <Grass x={820} y={1042} s={0.6} fill="#12292F" />

      {/* Zaun mit Einladung */}
      <G fill={colors.night}>
        <Polygon points="700,1070 728,1066 732,1330 698,1330" />
        <Polygon points="838,1110 862,1106 866,1330 836,1330" />
        <Path d="M716 1228 Q780 1262 850 1226 L850 1232 Q780 1270 716 1236 Z" />
        <Path d="M716 1290 Q780 1318 850 1284 L850 1290 Q780 1326 716 1298 Z" />
      </G>
      <G transform="translate(715 1136) rotate(-7)">
        <Rect x={-52} y={-34} width={104} height={70} fill={colors.cream} />
        <Path d="M-52 -34 L0 8 L52 -34" stroke={colors.creamDim} strokeWidth={5} fill="none" />
        <Circle cx={0} cy={6} r={10} fill={colors.red} />
      </G>
    </Layer>
  );
});

const Sheep = memo(function Sheep() {
  return (
    <Layer>
      <Ellipse cx={215} cy={1262} rx={130} ry={14} fill={colors.night} opacity={0.55} />
      <G fill={colors.night}>
        <Rect x={138} y={1190} width={17} height={72} />
        <Rect x={172} y={1196} width={17} height={68} />
        <Rect x={248} y={1196} width={17} height={68} />
        <Rect x={280} y={1190} width={17} height={72} />
      </G>
      {/* Wolle: erst Schatten, dann Licht */}
      <G fill={colors.creamDim}>
        <Circle cx={118} cy={1150} r={48} />
        <Circle cx={158} cy={1180} r={46} />
        <Circle cx={216} cy={1186} r={48} />
        <Circle cx={272} cy={1176} r={44} />
        <Circle cx={300} cy={1146} r={42} />
      </G>
      <G fill={colors.cream}>
        <Circle cx={130} cy={1126} r={44} />
        <Circle cx={172} cy={1100} r={48} />
        <Circle cx={226} cy={1096} r={50} />
        <Circle cx={276} cy={1116} r={44} />
        <Ellipse cx={204} cy={1128} rx={108} ry={42} />
      </G>
      {/* Kopf: frontal, schaut heraus */}
      <G fill={colors.night}>
        <Path d="M226 1052 Q206 1038 182 1054 Q200 1076 230 1072 Z" />
        <Path d="M308 1052 Q328 1038 352 1054 Q334 1076 304 1072 Z" />
        <Path d="M228 1040 Q267 1014 306 1040 Q314 1096 290 1138 Q267 1156 244 1138 Q220 1096 228 1040 Z" />
      </G>
      <G fill={colors.cream}>
        <Circle cx={244} cy={1032} r={19} />
        <Circle cx={268} cy={1022} r={22} />
        <Circle cx={292} cy={1032} r={19} />
      </G>
      <G fill={colors.lure}>
        <Ellipse cx={248} cy={1076} rx={11} ry={9} />
        <Ellipse cx={286} cy={1076} rx={11} ry={9} />
      </G>
      <G fill={colors.night}>
        <Rect x={240} y={1073} width={16} height={5} />
        <Rect x={278} y={1073} width={16} height={5} />
      </G>
      <Path
        d="M258 1120 L267 1128 L276 1120 M267 1128 V1136"
        stroke={colors.creamDim}
        strokeWidth={4}
        fill="none"
      />
    </Layer>
  );
});

const Fog = memo(function Fog() {
  return (
    <Svg width="100%" height="100%" viewBox={`-100 0 1100 ${STAGE.height}`}>
      <G fill={colors.creamDim} opacity={0.16}>
        <Path d="M-200 1010 Q-60 970 120 996 Q330 1026 520 990 Q740 956 1100 1000 V1040 Q800 1066 560 1044 Q300 1022 -200 1052 Z" />
        <Path d="M-200 870 Q40 846 240 866 Q420 884 640 858 Q860 840 1100 868 V886 Q800 904 560 892 Q260 880 -200 900 Z" />
      </G>
    </Svg>
  );
});

const Foreground = memo(function Foreground() {
  return (
    <Layer>
      <Path
        d="M0 1330 Q140 1268 300 1330 Q420 1386 560 1382 Q740 1372 900 1300 V1600 H0 Z"
        fill="#0F252E"
      />
      <Path d="M0 1440 Q240 1392 450 1450 Q680 1500 900 1420 V1600 H0 Z" fill={colors.night} />
      <Grass x={60} y={1330} s={1.1} fill="#0F252E" />
      <Grass x={390} y={1376} s={0.8} fill="#0F252E" />
      <Grass x={835} y={1342} s={1.2} fill="#0F252E" />
      {GRAIN.map((dot, i) => (
        <Circle
          key={i}
          cx={dot.x}
          cy={dot.y}
          r={dot.r}
          fill={dot.light ? colors.cream : colors.night}
          opacity={0.22}
        />
      ))}
    </Layer>
  );
});

export function Arrival({ effect }: { effect?: Effect }) {
  const reducedMotion = useReducedMotion();
  const drift = useSharedValue(0);
  const bleat = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    drift.value = withRepeat(
      withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [drift, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    if (effect === 'bleat') {
      bleat.value = withSequence(
        withTiming(1, { duration: 110 }),
        withTiming(0.4, { duration: 90 }),
        withTiming(1, { duration: 90 }),
        withTiming(0, { duration: 320 }),
      );
    }
    if (effect === 'knock') {
      const thud = [withTiming(1, { duration: 50 }), withTiming(0, { duration: 260 })];
      shake.value = withSequence(...thud, ...thud, ...thud);
    }
  }, [bleat, effect, reducedMotion, shake]);

  const fogStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${-8 + drift.value * 16}%` }],
  }));
  const sheepStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 * bleat.value }],
  }));
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: 5 * shake.value }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, shakeStyle]}>
      <Background />
      <Lighthouse doorOpen={effect === 'doorOpen'} />
      <Dunes doorOpen={effect === 'doorOpen'} />
      <Animated.View style={[styles.fog, fogStyle]}>
        <Fog />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, sheepStyle]}>
        <Sheep />
      </Animated.View>
      <Foreground />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Breiter als die Szene, damit beim Ziehen kein Rand sichtbar wird.
  fog: { position: 'absolute', top: 0, bottom: 0, left: `${-100 / 9}%`, width: `${1100 / 9}%` },
});
