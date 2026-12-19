import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { REVEALED, ZOOM_MS } from '../content/story';
import { colors, STAGE } from '../theme';
import { Body, Cross } from './Attic';
import { Cutout, Grain, Layer, place, type SceneProps } from './sprites';
import { useClock, wave, type Clock } from './wind';

const MOON = { x: 640, y: 370, r: 165 };
const LAMP = { x: 450, y: 590 };
const GLASS = { left: 330, right: 570, top: 446, bottom: 730 };
/** Haut wie bei der Hand, die man das ganze Spiel über sieht. */
const SKIN = '#BE8A67';
const SKIN_SHADE = '#9C6A4C';
const HAIR = '#3B2A20';
const WARM = '#D9A24A';

const STARS = Array.from({ length: 50 }, (_, i) => ({
  x: (i * 397) % 900,
  y: 20 + ((i * 211) % 900),
  r: 1.5 + (i % 3) * 0.9,
})).filter(({ x, y }) => Math.hypot(x - MOON.x, y - MOON.y) > 250 && Math.abs(x - 450) > 200);

const Sky = memo(function Sky() {
  const { x, y, r } = MOON;
  return (
    <Layer>
      <Rect width={900} height={1600} fill={colors.night} />
      <Circle cx={x} cy={y} r={700} fill={colors.nightSoft} />
      <Circle cx={x} cy={y} r={480} fill="#102A38" />
      <Circle cx={x} cy={y} r={330} fill={colors.petrolDark} />
      <Circle cx={x} cy={y} r={235} fill={colors.petrol} />
      {STARS.map((star, i) => (
        <Circle key={i} cx={star.x} cy={star.y} r={star.r} fill={colors.cream} opacity={0.7} />
      ))}
      <Circle cx={x} cy={y} r={r} fill={colors.cream} />
      <G fill={colors.creamDim} opacity={0.75}>
        <Ellipse cx={x + 50} cy={y - 60} rx={36} ry={28} />
        <Ellipse cx={x + 86} cy={y + 20} rx={22} ry={18} />
        <Ellipse cx={x + 20} cy={y + 70} rx={44} ry={30} />
        <Circle cx={x - 40} cy={y - 10} r={14} />
      </G>
    </Layer>
  );
});

/** Das Leuchtfeuer dreht sich langsam, der Strahl wird dabei breiter und schmaler. */
const BEAM_BOX = { x: 0, y: LAMP.y - 120, width: STAGE.width, height: 240 };

const Beam = memo(function Beam({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleX: Math.cos((clock.value / 5) * 2 * Math.PI * 4) }],
  }));
  return (
    <Animated.View style={[place(BEAM_BOX), styles.beam, style]}>
      <Cutout box={BEAM_BOX}>
        <Polygon points={`${LAMP.x},${LAMP.y - 18} 900,${LAMP.y - 120} 900,${LAMP.y + 60}`} fill={colors.cream} opacity={0.1} />
        <Polygon points={`${LAMP.x},${LAMP.y - 18} 0,${LAMP.y - 60} 0,${LAMP.y + 120}`} fill={colors.cream} opacity={0.07} />
      </Cutout>
    </Animated.View>
  );
});

/** Wolkenband vor dem Mond. */
const CLOUD_BOX = { x: -200, y: 470, width: 1300, height: 110 };
const Cloud = memo(function Cloud({ clock }: { clock: Clock }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: `${10 * Math.sin((clock.value / 5) * 2 * Math.PI + 1)}%` }],
  }));
  return (
    <Animated.View style={[place(CLOUD_BOX), style]}>
      <Cutout box={{ ...CLOUD_BOX, y: 0 }}>
        <Path d="M0 60 Q200 20 420 50 Q560 10 760 46 Q960 16 1300 60 Q900 90 600 82 Q260 96 0 60 Z" fill={colors.petrolDark} opacity={0.85} />
      </Cutout>
    </Animated.View>
  );
});

/** Alle vier Seefahrer hinter den Scheiben, nur als Umriss: Seemann, Kapitän, der von der Treppe, Tänzer. */
const SITTERS = [
  { x: 368, hat: 'sou' },
  { x: 424, hat: 'cap' },
  { x: 478, hat: 'wool' },
  { x: 533, hat: 'sou' },
] as const;

const Lantern = memo(function Lantern() {
  const { left, right, top, bottom } = GLASS;
  return (
    <Layer>
      {/* Warmes Licht im Glas */}
      <Rect x={left} y={top} width={right - left} height={bottom - top} fill="#8E6A34" />
      <Ellipse cx={LAMP.x} cy={LAMP.y} rx={120} ry={130} fill={WARM} />
      <Ellipse cx={LAMP.x} cy={LAMP.y - 10} rx={60} ry={60} fill="#F0C46A" />
      {/* Umrisse */}
      <G fill="#1A1410">
        {SITTERS.map(({ x, hat }) => (
          <G key={x}>
            <Path d={`M${x - 34} ${bottom} Q${x - 36} ${bottom - 90} ${x} ${bottom - 98} Q${x + 36} ${bottom - 90} ${x + 34} ${bottom} Z`} />
            <Ellipse cx={x} cy={bottom - 122} rx={18} ry={22} />
            {hat === 'sou' ? (
              <Path d={`M${x - 34} ${bottom - 128} Q${x} ${bottom - 140} ${x + 34} ${bottom - 128} Q${x + 30} ${bottom - 166} ${x} ${bottom - 168} Q${x - 30} ${bottom - 166} ${x - 34} ${bottom - 128} Z`} />
            ) : hat === 'wool' ? (
              <Path d={`M${x - 21} ${bottom - 128} Q${x - 23} ${bottom - 162} ${x} ${bottom - 164} Q${x + 23} ${bottom - 162} ${x + 21} ${bottom - 128} Z`} />
            ) : (
              <Path d={`M${x - 22} ${bottom - 134} H${x + 28} L${x + 24} ${bottom - 158} H${x - 24} Z`} />
            )}
          </G>
        ))}
      </G>
      {/* Sprossen */}
      <G stroke={colors.night} strokeWidth={9}>
        <Path d={`M${left} ${top} V${bottom} M${right} ${top} V${bottom} M390 ${top} V${bottom} M450 ${top} V${bottom} M510 ${top} V${bottom}`} />
        <Path d={`M${left} 590 H${right}`} strokeWidth={6} />
      </G>
      {/* Kuppel */}
      <Path d="M300 446 Q300 300 450 250 Q600 300 600 446 Z" fill={colors.red} />
      <Path d="M300 446 Q300 300 450 250 Q390 320 400 446 Z" fill={colors.redDark} />
      <Rect x={286} y={430} width={328} height={22} fill={colors.night} />
      <Circle cx={450} cy={244} r={16} fill={colors.redDark} />
      <Path d="M450 230 V170 M450 186 L482 196 L450 204" stroke={colors.night} strokeWidth={6} fill={colors.night} />
      {/* Umgang mit Geländer */}
      <Rect x={262} y={730} width={376} height={30} fill={colors.night} />
      <G stroke={colors.night} strokeWidth={6}>
        <Path d="M266 668 H634 M266 700 H634" />
        {Array.from({ length: 10 }, (_, i) => 270 + i * 40.4).map((x) => (
          <Path key={x} d={`M${x} 664 V730`} />
        ))}
      </G>
    </Layer>
  );
});

/** Glut, die im Kreis herumgeht, und der Rauch darüber. */
const EMBERS = SITTERS.map(({ x }, i) => ({ x: x + 16, y: GLASS.bottom - 112, phase: (i * 2 * Math.PI) / SITTERS.length }));

function Ember({ clock, x, y, phase }: { clock: Clock } & (typeof EMBERS)[number]) {
  const box = { x: x - 10, y: y - 10, width: 20, height: 20 };
  const glow = useAnimatedStyle(() => ({ opacity: Math.max(0, wave(clock.value, 6, phase)) ** 2 }));
  const smoke = useAnimatedStyle(() => {
    const t = (clock.value * 9 + phase / (2 * Math.PI)) % 1;
    return {
      opacity: 0.25 * Math.sin(Math.PI * t),
      transform: [{ translateY: -70 * t }, { translateX: 14 * Math.sin(t * 6) }, { scale: 0.6 + t }],
    };
  });
  return (
    <>
      <Animated.View style={[place({ x: x - 14, y: y - 30, width: 28, height: 28 }), styles.smoke, smoke]} />
      <Animated.View style={[place(box), glow]}>
        <Cutout box={box}>
          <Circle cx={x} cy={y} r={9} fill={colors.lure} opacity={0.4} />
          <Circle cx={x} cy={y} r={4} fill="#FFE2A0" />
        </Cutout>
      </Animated.View>
    </>
  );
}

const Tower = memo(function Tower() {
  return (
    <Layer>
      <Polygon points="330,760 570,760 630,1600 270,1600" fill={colors.red} />
      <Polygon points="330,760 410,760 400,1600 270,1600" fill={colors.redDark} />
      <Rect x={318} y={760} width={264} height={18} fill={colors.night} opacity={0.5} />
      {/* Kleines Fenster */}
      <Path d="M430 808 Q450 784 470 808 V856 H430 Z" fill={colors.night} />
      <Path d="M436 812 Q450 794 464 812 V850 H436 Z" fill="#5E4526" />
      <Path d="M0 1480 Q450 1420 900 1480 V1600 H0 Z" fill={colors.night} opacity={0.6} />
    </Layer>
  );
});

/** Kreuz und Schaf aus Etage 3, verkleinert am Turm. */
const MOUNT = 0.55;
const CROSS_AT = { x: 450, y: 1080 };
const MOUNT_BOX = {
  x: CROSS_AT.x - 432 * MOUNT,
  y: CROSS_AT.y - 905 * MOUNT,
  width: STAGE.width * MOUNT,
  height: STAGE.height * MOUNT,
};
const HEAD = { x: 450, y: 962 };

/** Dein Kopf. Augen zu, ein Lächeln, im Mundwinkel der Joint. */
const Head = memo(function Head() {
  const { x, y } = HEAD;
  return (
    <Layer>
      {/* Hals, angenäht */}
      <Rect x={x - 14} y={y + 30} width={28} height={16} fill={SKIN_SHADE} />
      <Path d={`M${x - 16} ${y + 42} H${x + 16}`} stroke={colors.redDark} strokeWidth={4} />
      <G stroke="#2A1E18" strokeWidth={2.5}>
        {[-12, -4, 4, 12].map((dx) => (
          <Path key={dx} d={`M${x + dx - 3} ${y + 37} L${x + dx + 3} ${y + 47}`} />
        ))}
      </G>
      {/* Ohren und Gesicht */}
      <Circle cx={x - 33} cy={y + 2} r={8} fill={SKIN_SHADE} />
      <Circle cx={x + 33} cy={y + 2} r={8} fill={SKIN} />
      <Ellipse cx={x} cy={y} rx={33} ry={39} fill={SKIN} />
      <Path d={`M${x} ${y - 39} Q${x - 40} ${y - 30} ${x - 33} ${y + 6} Q${x - 26} ${y + 36} ${x} ${y + 39} Q${x - 16} ${y} ${x} ${y - 39} Z`} fill={SKIN_SHADE} />
      {/* Zerzaustes Haar */}
      <Path d={`M${x - 36} ${y - 6} Q${x - 44} ${y - 44} ${x - 12} ${y - 48} Q${x - 6} ${y - 62} ${x + 10} ${y - 50} Q${x + 30} ${y - 60} ${x + 34} ${y - 34} Q${x + 44} ${y - 22} ${x + 34} ${y - 6} Q${x + 24} ${y - 30} ${x + 4} ${y - 28} Q${x - 18} ${y - 34} ${x - 36} ${y - 6} Z`} fill={HAIR} />
      {/* Augen zu, ganz friedlich */}
      <G stroke="#2A1E18" strokeWidth={3} fill="none" strokeLinecap="round">
        <Path d={`M${x - 20} ${y - 2} Q${x - 13} ${y + 4} ${x - 6} ${y - 2}`} />
        <Path d={`M${x + 6} ${y - 2} Q${x + 13} ${y + 4} ${x + 20} ${y - 2}`} />
        <Path d={`M${x - 10} ${y + 20} Q${x + 2} ${y + 27} ${x + 12} ${y + 18}`} />
      </G>
      <Path d={`M${x} ${y + 2} L${x + 4} ${y + 12} H${x - 2}`} stroke={SKIN_SHADE} strokeWidth={2.5} fill="none" />
      {/* Joint */}
      <Path d={`M${x + 10} ${y + 21} L${x + 36} ${y + 29}`} stroke={colors.cream} strokeWidth={5} strokeLinecap="round" />
    </Layer>
  );
});

const TIP = { x: HEAD.x + 39, y: HEAD.y + 30 };

const Glow = memo(function Glow({ clock }: { clock: Clock }) {
  const box = { x: TIP.x - 12, y: TIP.y - 12, width: 24, height: 24 };
  const glow = useAnimatedStyle(() => ({ opacity: 0.6 + 0.4 * wave(clock.value, 10, 0) }));
  const smoke = useAnimatedStyle(() => {
    const t = (clock.value * 7) % 1;
    return {
      opacity: 0.3 * Math.sin(Math.PI * t),
      transform: [{ translateY: -120 * t }, { translateX: 20 * Math.sin(t * 5) }, { scale: 0.5 + 1.2 * t }],
    };
  });
  return (
    <>
      <Animated.View style={[place({ x: TIP.x - 10, y: TIP.y - 28, width: 20, height: 20 }), styles.smoke, smoke]} />
      <Animated.View style={[place(box), glow]}>
        <Cutout box={box}>
          <Circle cx={TIP.x} cy={TIP.y} r={11} fill={colors.lure} opacity={0.35} />
          <Circle cx={TIP.x} cy={TIP.y} r={4.5} fill={colors.lure} />
        </Cutout>
      </Animated.View>
    </>
  );
});

/** Zu Beginn nur die Kuppel mit den Seefahrern, am Schluss der ganze Turm. */
const CLOSE = { scale: 2.3, y: 560 };
const WIDE = { scale: 1, y: STAGE.height / 2 };

function useCamera(revealed: boolean) {
  const reducedMotion = useReducedMotion();
  // Wer mitten im Ende neu lädt, sieht gleich alles.
  const open = useSharedValue(revealed ? 1 : 0);
  useEffect(() => {
    if (!revealed) return;
    open.value = reducedMotion
      ? 1
      : withTiming(1, { duration: ZOOM_MS, easing: Easing.inOut(Easing.cubic) });
  }, [open, reducedMotion, revealed]);
  return useAnimatedStyle(() => {
    const scale = CLOSE.scale + (WIDE.scale - CLOSE.scale) * open.value;
    const y = CLOSE.y + (WIDE.y - CLOSE.y) * open.value;
    return {
      transform: [
        { translateY: `${((STAGE.height / 2 - y) / STAGE.height) * scale * 100}%` },
        { scale },
      ],
    };
  });
}

/** Ende: der Leuchtturm von außen, oben die Runde, unten am Turm du. */
export function Finale({ flags }: SceneProps) {
  const clock = useClock();
  const camera = useCamera(flags?.includes(REVEALED) ?? false);
  return (
    <Animated.View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, camera]}>
        <Sky />
        <Cloud clock={clock} />
        <Beam clock={clock} />
        <Lantern />
        {EMBERS.map((ember) => (
          <Ember key={ember.x} clock={clock} {...ember} />
        ))}
        <Tower />
        <Animated.View style={place(MOUNT_BOX)}>
          <Cross />
          <Body />
        </Animated.View>
        <Head />
        <Glow clock={clock} />
      </Animated.View>
      <Grain />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  beam: { transformOrigin: `${(LAMP.x / STAGE.width) * 100}% 50%` },
  smoke: { borderRadius: 999, backgroundColor: colors.cream },
});
