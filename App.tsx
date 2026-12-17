import { JosefinSans_400Regular } from '@expo-google-fonts/josefin-sans/400Regular';
import { JosefinSans_400Regular_Italic } from '@expo-google-fonts/josefin-sans/400Regular_Italic';
import { JosefinSans_600SemiBold } from '@expo-google-fonts/josefin-sans/600SemiBold';
import { Limelight_400Regular } from '@expo-google-fonts/limelight/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { loadMuted, startSound } from './src/audio/sound';
import { DevMenu } from './src/components/DevMenu';
import { SceneView } from './src/components/SceneView';
import { TitleScreen } from './src/components/TitleScreen';
import { DEV_TOOLS } from './src/dev';
import { newGame, reducer } from './src/game/reducer';
import { loadGame, saveGame } from './src/game/storage';
import type { GameState } from './src/game/types';
import { colors } from './src/theme';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    JosefinSans_400Regular,
    JosefinSans_400Regular_Italic,
    JosefinSans_600SemiBold,
    Limelight_400Regular,
  });
  const [state, dispatch] = useReducer(reducer, undefined, newGame);
  /** `undefined`, solange der Spielstand noch gelesen wird. */
  const [save, setSave] = useState<GameState | null>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    Promise.all([loadGame(), loadMuted()]).then(([game]) => setSave(game));
  }, []);

  useEffect(() => {
    if (playing) saveGame(state);
  }, [playing, state]);

  const ready = (fontsLoaded || fontError) && save !== undefined;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {ready &&
        (playing ? (
          <SceneView state={state} dispatch={dispatch} />
        ) : (
          <TitleScreen
            onNewGame={() => {
              startSound();
              dispatch({ type: 'newGame' });
              setPlaying(true);
            }}
            onContinue={
              save
                ? () => {
                    startSound();
                    dispatch({ type: 'load', state: save });
                    setPlaying(true);
                  }
                : undefined
            }
          />
        ))}
      {ready && DEV_TOOLS && (
        <DevMenu
          onJump={(sceneId) => {
            startSound();
            dispatch({ type: 'jumpTo', sceneId });
            setPlaying(true);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
});
