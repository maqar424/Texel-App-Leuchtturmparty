import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { story } from '../content/story';
import { currentStep } from '../game/reducer';
import type { GameAction, GameState } from '../game/types';
import { Arrival } from '../scenes/Arrival';
import { EmptyScene } from '../scenes/EmptyScene';
import { HotspotLayer } from './HotspotLayer';
import { JointOverlay } from './JointOverlay';
import { PosterButton } from './PosterButton';
import { Stage } from './Stage';
import { TextPanel } from './TextPanel';

const HIGHLIGHT_MS = 1600;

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
            {/* Bisher gibt es nur eine Illustration. Weitere Szenen hier zuordnen. */}
            <Arrival effect={current?.step.effect} />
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
