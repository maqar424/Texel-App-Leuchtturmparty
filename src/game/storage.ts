import AsyncStorage from '@react-native-async-storage/async-storage';

import { story } from '../content/story';
import type { GameState } from './types';

const KEY = 'leuchtturmparty.save';
/** Erhöhen, sobald alte Spielstände nicht mehr zur Geschichte passen. */
const VERSION = 3;

/** Gibt `null` zurück, wenn der Spielstand fehlt, defekt oder veraltet ist. */
export function parseSave(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const save = JSON.parse(raw);
    if (save?.version !== VERSION) return null;
    const { sceneId, flags, dialog } = save.state;
    if (!Object.hasOwn(story.scenes, sceneId)) return null;
    if (!Array.isArray(flags) || !flags.every((f) => typeof f === 'string')) return null;
    if (dialog !== null) {
      if (!Object.hasOwn(story.dialogs, dialog.id)) return null;
      if (!story.dialogs[dialog.id].steps[dialog.step]) return null;
    }
    return { sceneId, flags, dialog };
  } catch {
    return null;
  }
}

export function serializeSave(state: GameState): string {
  return JSON.stringify({ version: VERSION, state });
}

export async function loadGame(): Promise<GameState | null> {
  try {
    return parseSave(await AsyncStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export async function saveGame(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, serializeSave(state));
  } catch {
    // Ohne Speicher (z. B. privater Modus) bleibt das Spiel trotzdem spielbar.
  }
}
