import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';

import {
  playBleat,
  playDoor,
  playDoorSlam,
  playDrink,
  playDrip,
  playGull,
  playKnock,
  playLighter,
  playLongBleat,
  playRat,
  playRustle,
  playSquall,
  playSteps,
  preloadVoices,
  setAmbience,
  setRadio,
  speak,
  stopVoice,
} from '../audio/sound';
import { isSpoken, voiceUrl } from '../audio/voiceKey';
import { DRANK, RADIO_ON, story, THE_END } from '../content/story';
import { colors } from '../theme';
import { currentStep } from '../game/reducer';
import type { Effect, GameAction, GameState, SceneId } from '../game/types';
import { Arrival } from '../scenes/Arrival';
import { Attic } from '../scenes/Attic';
import { Balcony } from '../scenes/Balcony';
import { DanceFloor } from '../scenes/DanceFloor';
import { Finale } from '../scenes/Finale';
import { DANCE_BEATS } from '../scenes/tempo';
import { EmptyScene } from '../scenes/EmptyScene';
import { CLIMB_STEPS, Entrance } from '../scenes/Entrance';
import { GATHER_STEPS } from '../scenes/gather';
import type { SceneProps } from '../scenes/sprites';
import { Dizzy } from './Dizzy';
import { HotspotLayer } from './HotspotLayer';
import { JointOverlay, jointPhase } from './JointOverlay';
import { PosterButton } from './PosterButton';
import { Stage } from './Stage';
import { TextPanel } from './TextPanel';

const HIGHLIGHT_MS = 1600;

const EFFECT_SOUNDS: Record<Effect, () => void> = {
  bleat: playBleat,
  longBleat: playLongBleat,
  knock: playKnock,
  doorOpen: playDoor,
  doorSlam: playDoorSlam,
  drink: playDrink,
  radio: () => setRadio('near', true),
  climb: () => playSteps(CLIMB_STEPS),
  gull: playGull,
  newJoint: playRustle,
  light: playLighter,
  dance: () => playSteps(Array.from({ length: 6 }, (_, i) => 0.3 + (i * 24) / DANCE_BEATS)),
  gather: () => playSteps(GATHER_STEPS),
  blackout: () => {},
};

/** So lange wartet die Stimme, damit sie nicht über das Geräusch spricht, in Sekunden. */
const VOICE_DELAY: Partial<Record<Effect, number>> = {
  knock: 2.3,
  doorSlam: 0.9,
  light: 1.3,
  drink: 1.6,
};

const ILLUSTRATIONS: Partial<Record<SceneId, ComponentType<SceneProps>>> = {
  arrival: Arrival,
  floor1: Entrance,
  floor2: DanceFloor,
  floor3: Attic,
  ending: Finale,
  balcony: Balcony,
};

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function SceneView({ state, dispatch }: Props) {
  const scene = story.scenes[state.sceneId];
  const current = currentStep(state);
  const stepKey = state.dialog && `${state.dialog.id}:${state.dialog.step}`;
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (!highlighted) return;
    const timer = setTimeout(() => setHighlighted(false), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlighted]);

  // Einmal je Effekt: Die Tür bleibt über mehrere Textschritte offen, knarrt aber nur beim Öffnen.
  const effect = current?.step.effect;
  const lastEffect = useRef<Effect>(undefined);
  useEffect(() => {
    if (effect && effect !== lastEffect.current) EFFECT_SOUNDS[effect]();
    lastEffect.current = effect;
  }, [effect]);

  const place =
    state.sceneId === 'arrival' || state.sceneId === 'balcony' || state.sceneId === 'ending'
      ? 'outdoors'
      : scene.kind === 'empty' || state.flags.includes(THE_END) || effect === 'blackout'
        ? 'silent'
        : effect === 'doorOpen' || state.sceneId === 'floor2'
          ? 'doorway'
          : 'indoors';
  useEffect(() => {
    setAmbience(place);
  }, [place]);

  // Jede Textzeile wird vorgelesen. Weiterblättern bricht sie ab.
  const voice = current && isSpoken(current.step) ? current.step : null;
  useEffect(() => {
    if (!voice) return stopVoice();
    speak(voiceUrl(voice), {
      delay: 0.25 + ((voice.effect && VOICE_DELAY[voice.effect]) ?? 0),
      thought: voice.speaker === 'thought',
    });
  }, [voice, stepKey]);
  useEffect(() => stopVoice, []);
  // Die nächsten Zeilen und alles, was ein Tippen in der Szene öffnet, schon laden.
  useEffect(() => {
    const upcoming = state.dialog
      ? story.dialogs[state.dialog.id].steps.slice(state.dialog.step + 1, state.dialog.step + 3)
      : scene.kind === 'illustrated'
        ? scene.hotspots.flatMap((h) => h.dialogs.map((d) => story.dialogs[d.dialog].steps[0]))
        : [];
    preloadVoices(upcoming.filter(isSpoken).map(voiceUrl));
  }, [scene, state.dialog]);

  const Illustration = ILLUSTRATIONS[state.sceneId];

  const drunk = effect === 'drink' || state.flags.includes(DRANK);
  // Je höher es geht, desto stärker wirkt das Getränk.
  const dizziness = !drunk || state.sceneId === 'ending' ? 0 : state.sceneId === 'floor1' ? 0.6 : 1;

  // Muss nach dem Effekt oben stehen, der das Radio hörbar einschaltet.
  const radio =
    state.sceneId === 'floor2'
      ? 'party'
      : state.sceneId === 'floor1' && state.flags.includes(RADIO_ON)
        ? 'near'
        : 'off';
  useEffect(() => {
    setRadio(radio);
  }, [radio]);

  const reducedMotion = useReducedMotion();
  const hold = reducedMotion ? 0 : (current?.step.hold ?? 0);
  const [finishedHold, setFinishedHold] = useState<string | null>(null);
  useEffect(() => {
    if (!hold) return;
    const timer = setTimeout(() => setFinishedHold(stepKey), hold);
    return () => {
      clearTimeout(timer);
      setFinishedHold(null);
    };
  }, [hold, stepKey]);
  const waiting = hold > 0 && finishedHold !== stepKey;

  // Manche Schritte blättern von selbst weiter, sobald ihre Wartezeit um ist.
  const auto = current?.step.auto && !waiting;
  useEffect(() => {
    if (auto) dispatch({ type: 'advance' });
  }, [auto, dispatch, stepKey]);
  const blackout = effect === 'blackout';

  const timed = scene.kind === 'illustrated' && !state.dialog ? scene.timed : undefined;
  const timeout =
    timed &&
    !state.flags.includes(timed.unless) &&
    (!timed.requires || state.flags.includes(timed.requires))
      ? timed.after
      : null;
  useEffect(() => {
    if (timeout === null) return;
    const timer = setTimeout(() => dispatch({ type: 'timeUp' }), timeout);
    return () => clearTimeout(timer);
  }, [dispatch, timeout]);

  const advance = () => {
    if (!waiting) dispatch({ type: 'advance' });
  };

  return (
    <Stage
      footer={
        <>
          {/* Am Ende ist die Hand nicht mehr da. */}
          {state.sceneId !== 'ending' && !blackout && <JointOverlay phase={jointPhase(effect, state.flags)} />}
          {blackout ? null : current ? (
            <TextPanel
              step={current.step}
              choices={current.choices}
              waiting={waiting}
              onAdvance={advance}
              onChoose={(index) => dispatch({ type: 'choose', index })}
            />
          ) : scene.kind === 'illustrated' && scene.final ? (
            <View style={styles.hud}>
              <PosterButton label="Neu starten" onPress={() => dispatch({ type: 'newGame' })} />
            </View>
          ) : (
            scene.kind === 'illustrated' && (
              <View style={styles.hud}>
                <PosterButton
                  label="Umsehen"
                  variant="outline"
                  onPress={() => setHighlighted(true)}
                />
              </View>
            )
          )}
        </>
      }
    >
      <Dizzy strength={dizziness}>
        <Animated.View
          key={state.sceneId}
          entering={FadeIn.duration(900)}
          style={StyleSheet.absoluteFill}
        >
          {scene.kind === 'empty' ? (
            <EmptyScene
              scene={scene}
              onNext={() => dispatch({ type: 'nextScene' })}
              onRestart={() => dispatch({ type: 'newGame' })}
            />
          ) : (
            <>
              {Illustration && <Illustration effect={effect} flags={state.flags} onSquall={playSquall} onRat={playRat} onDrip={playDrip} />}
              {current ? (
                // Auch ein Tippen in die Szene blättert weiter.
                <Pressable
                  aria-hidden
                  tabIndex={-1}
                  onPress={advance}
                  style={[StyleSheet.absoluteFill, styles.backdrop]}
                />
              ) : (
                <HotspotLayer
                  hotspots={scene.hotspots.filter(
                    (h) => !h.requires || state.flags.includes(h.requires),
                  )}
                  highlighted={highlighted}
                  onPress={(hotspotId) => dispatch({ type: 'tapHotspot', hotspotId })}
                />
              )}
            </>
          )}
        </Animated.View>
      </Dizzy>
      {blackout && (
        // Dunkel, nur drei Punkte: Es passiert gerade etwas.
        <Animated.View
          entering={FadeIn.duration(700)}
          exiting={FadeOut.duration(400)}
          testID="blackout"
          style={[StyleSheet.absoluteFill, styles.blackout]}
        >
          <Text style={styles.dots} aria-live="polite">
            …
          </Text>
        </Animated.View>
      )}
    </Stage>
  );
}

const styles = StyleSheet.create({
  hud: { padding: 14, alignItems: 'flex-start' },
  backdrop: { cursor: 'auto' },
  blackout: { backgroundColor: '#050708', alignItems: 'center', justifyContent: 'center' },
  dots: { color: colors.creamDim, fontSize: 40, letterSpacing: 6 },
});
