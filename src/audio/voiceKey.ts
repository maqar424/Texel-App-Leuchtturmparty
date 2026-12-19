import type { Step } from '../game/types';

/**
 * Jede gesprochene Zeile liegt als `public/voices/<Schlüssel>.mp3`. Der Schlüssel hängt nur an
 * Sprecher und Text: Ändert sich eine Zeile, braucht sie eine neue Aufnahme (npm run stimmen).
 */

/** Bockhard blökt selbst, „…“ ist Stille. */
export function isSpoken(step: Pick<Step, 'speaker' | 'text'>) {
  return step.speaker !== 'sheep' && /\p{L}/u.test(step.text);
}

/** FNV-1a über Sprecher und Text, als acht Hex-Ziffern. */
export function voiceKey(step: Pick<Step, 'speaker' | 'text'>) {
  const input = `${step.speaker}|${step.text}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export const voiceUrl = (step: Pick<Step, 'speaker' | 'text'>) => `/voices/${voiceKey(step)}.mp3`;
