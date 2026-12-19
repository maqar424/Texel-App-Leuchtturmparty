import { story } from '../content/story';
import type { Dialog, GameAction, GameState, SceneId, Step } from './types';

/** Öffnet einen Dialogschritt und setzt dessen Merker. */
function openStep(state: GameState, id: string, step: number): GameState {
  const flag = story.dialogs[id].steps[step].setFlag;
  const flags = flag && !state.flags.includes(flag) ? [...state.flags, flag] : state.flags;
  return { ...state, flags, dialog: { id, step } };
}

function enterScene(sceneId: SceneId, flags: string[]): GameState {
  const scene = story.scenes[sceneId];
  const seen = `seen.${sceneId}`;
  if (scene.kind !== 'illustrated' || flags.includes(seen)) return { sceneId, flags, dialog: null };
  return openStep({ sceneId, flags: [...flags, seen], dialog: null }, scene.intro, 0);
}

/** Nächster sichtbarer Schritt nach `from`, oder -1, wenn der Dialog zu Ende ist. */
function nextStep(state: GameState, id: string, from: number): number {
  const steps = story.dialogs[id].steps;
  for (let i = from + 1; i < steps.length; i++) {
    const requires = steps[i].requires;
    if (!requires || state.flags.includes(requires)) return i;
  }
  return -1;
}

export function newGame(): GameState {
  return enterScene(story.start, []);
}

export function currentStep(
  state: GameState,
): { step: Step; choices: NonNullable<Dialog['choices']> } | null {
  if (!state.dialog) return null;
  const dialog = story.dialogs[state.dialog.id];
  const isLast = nextStep(state, state.dialog.id, state.dialog.step) === -1;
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
        .find((h) => h.id === action.hotspotId && (!h.requires || state.flags.includes(h.requires)))
        ?.dialogs.find((d) => !d.requires || state.flags.includes(d.requires));
      return match ? openStep(state, match.dialog, 0) : state;
    }

    case 'advance': {
      if (!state.dialog) return state;
      const dialog = story.dialogs[state.dialog.id];
      const next = nextStep(state, state.dialog.id, state.dialog.step);
      if (next !== -1) return openStep(state, state.dialog.id, next);
      if (dialog.choices) return state;
      const flags = [...new Set([...state.flags, ...(dialog.setFlags ?? [])])];
      return dialog.goTo ? enterScene(dialog.goTo, flags) : { ...state, flags, dialog: null };
    }

    case 'choose': {
      const choice = currentStep(state)?.choices[action.index];
      if (!choice) return state;
      return choice.dialog ? openStep(state, choice.dialog, 0) : { ...state, dialog: null };
    }

    case 'jumpTo': {
      // Vorwärts bleibt alles Erlebte erhalten, rückwärts beginnt die Szene frisch.
      const order = Object.keys(story.scenes);
      const forward = order.indexOf(action.sceneId) > order.indexOf(state.sceneId);
      return enterScene(action.sceneId, forward ? state.flags : []);
    }

    case 'timeUp': {
      const scene = story.scenes[state.sceneId];
      if (state.dialog || scene.kind !== 'illustrated' || !scene.timed) return state;
      const { requires, unless, dialog } = scene.timed;
      if (state.flags.includes(unless) || (requires && !state.flags.includes(requires))) return state;
      return openStep(state, dialog, 0);
    }

    case 'nextScene': {
      const scene = story.scenes[state.sceneId];
      return scene.kind === 'empty' && scene.next ? enterScene(scene.next, state.flags) : state;
    }
  }
}
