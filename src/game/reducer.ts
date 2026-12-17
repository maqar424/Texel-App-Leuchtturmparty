import { story } from '../content/story';
import type { Dialog, GameAction, GameState, SceneId, Step } from './types';

function enterScene(sceneId: SceneId, flags: string[]): GameState {
  const scene = story.scenes[sceneId];
  return {
    sceneId,
    flags,
    dialog: scene.kind === 'illustrated' ? { id: scene.intro, step: 0 } : null,
  };
}

export function newGame(): GameState {
  return enterScene(story.start, []);
}

export function currentStep(
  state: GameState,
): { step: Step; choices: NonNullable<Dialog['choices']> } | null {
  if (!state.dialog) return null;
  const dialog = story.dialogs[state.dialog.id];
  const isLast = state.dialog.step === dialog.steps.length - 1;
  return {
    step: dialog.steps[state.dialog.step],
    choices: isLast ? (dialog.choices ?? []) : [],
  };
}

export function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'newGame':
      return newGame();

    case 'load':
      return action.state;

    case 'tapHotspot': {
      const scene = story.scenes[state.sceneId];
      if (state.dialog || scene.kind !== 'illustrated') return state;
      const match = scene.hotspots
        .find((h) => h.id === action.hotspotId)
        ?.dialogs.find((d) => !d.requires || state.flags.includes(d.requires));
      return match ? { ...state, dialog: { id: match.dialog, step: 0 } } : state;
    }

    case 'advance': {
      if (!state.dialog) return state;
      const dialog = story.dialogs[state.dialog.id];
      if (state.dialog.step < dialog.steps.length - 1) {
        return { ...state, dialog: { ...state.dialog, step: state.dialog.step + 1 } };
      }
      if (dialog.choices) return state;
      const flags = [...new Set([...state.flags, ...(dialog.setFlags ?? [])])];
      return dialog.goTo ? enterScene(dialog.goTo, flags) : { ...state, flags, dialog: null };
    }

    case 'choose': {
      const choice = currentStep(state)?.choices[action.index];
      if (!choice) return state;
      return { ...state, dialog: choice.dialog ? { id: choice.dialog, step: 0 } : null };
    }

    case 'nextScene': {
      const scene = story.scenes[state.sceneId];
      return scene.kind === 'empty' && scene.next ? enterScene(scene.next, state.flags) : state;
    }
  }
}
