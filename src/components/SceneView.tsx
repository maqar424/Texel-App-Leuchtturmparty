import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  playBleat,
  playDoor,
  playDoorSlam,
  playKnock,
  playLongBleat,
  playSquall,
  setAmbience,
} from '../audio/sound';
import { story } from '../content/story';
import { currentStep } from '../game/reducer';
import type { Effect, GameAction, GameState, SceneId } from '../game/types';
import { Arrival } from '../scenes/Arrival';
import { Entrance } from '../scenes/Entrance';
import { EmptyScene } from '../scenes/EmptyScene';
import { HotspotLayer } from './HotspotLayer';
import { JointOverlay } from './JointOverlay';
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
};

const ILLUSTRATIONS: Partial<Record<SceneId, typeof Arrival>> = {
  arrival: Arrival,
  floor1: Entrance,
};

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function SceneView({ state, dispatch }: Props) {
  const scene = story.scenes[state.sceneId];
  const current = currentStep(state);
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
    state.sceneId === 'arrival'
      ? 'outdoors'
      : scene.kind === 'empty'
        ? 'silent'
        : effect === 'doorOpen'
          ? 'doorway'
          : 'indoors';
  useEffect(() => {
    setAmbience(place);
  }, [place]);

  const Illustration = ILLUSTRATIONS[state.sceneId];

  const advance = () => dispatch({ type: 'advance' });

  return (
    <Stage
      footer={
        <>
          <JointOverlay />
          {current ? (
            <TextPanel
              step={current.step}
              choices={current.choices}
              onAdvance={advance}
              onChoose={(index) => dispatch({ type: 'choose', index })}
            />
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
            {Illustration && <Illustration effect={effect} onSquall={playSquall} />}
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
                hotspots={scene.hotspots}
                highlighted={highlighted}
                onPress={(hotspotId) => dispatch({ type: 'tapHotspot', hotspotId })}
              />
            )}
          </>
        )}
      </Animated.View>
    </Stage>
  );
}

const styles = StyleSheet.create({
  hud: { padding: 14, alignItems: 'flex-start' },
  backdrop: { cursor: 'auto' },
});
