import { story } from '../../content/story';
import { STAGE } from '../../theme';
import { currentStep, newGame, reducer } from '../reducer';
import { parseSave, serializeSave } from '../storage';
import type { GameState } from '../types';

/** Liest den offenen Dialog, bis er endet oder eine Auswahl verlangt. */
function read(state: GameState): GameState {
  let s = state;
  while (s.dialog && currentStep(s)!.choices.length === 0) s = reducer(s, { type: 'advance' });
  return s;
}
const tap = (s: GameState, hotspotId: string) => reducer(s, { type: 'tapHotspot', hotspotId });

describe('Szene 1', () => {
  it('bietet das Anklopfen erst nach dem Schaf an', () => {
    const s = tap(read(newGame()), 'door');
    expect(s.dialog?.id).toBe('arrival.door.locked');
    expect(read(s).sceneId).toBe('arrival');
  });

  it.each([0, 1])('führt mit Schaf-Auswahl %i bis zum Ende', (index) => {
    let s = read(tap(read(newGame()), 'sheep'));
    s = reducer(s, { type: 'choose', index });
    const texts: string[] = [];
    while (s.dialog) {
      texts.push(currentStep(s)!.step.text);
      s = reducer(s, { type: 'advance' });
    }
    expect(texts.slice(-2)).toEqual(['Määäääh.', 'Ich hab kein gutes Gefühl bei der Sache.']);

    s = read(reducer(read(tap(s, 'door')), { type: 'choose', index: 0 }));
    const visited = [s.sceneId];
    for (let i = 0; i < 5; i++) {
      s = reducer(s, { type: 'nextScene' });
      visited.push(s.sceneId);
    }
    expect(visited).toEqual(['floor1', 'floor2', 'floor3', 'ending', 'ending', 'ending']);
    expect(reducer(s, { type: 'newGame' })).toEqual(newGame());
  });

  it('lässt sich an einer Auswahl nicht vorbeiblättern', () => {
    const s = read(tap(read(newGame()), 'sheep'));
    expect(reducer(s, { type: 'advance' })).toBe(s);
  });
});

describe('story.ts', () => {
  it('verweist nur auf vorhandene Dialoge und Merker', () => {
    const dialogs = Object.values(story.dialogs);
    const refs = dialogs.flatMap((d) => (d.choices ?? []).flatMap((c) => c.dialog ?? []));
    const settable = new Set(dialogs.flatMap((d) => d.setFlags ?? []));
    for (const scene of Object.values(story.scenes)) {
      if (scene.kind !== 'illustrated') continue;
      refs.push(scene.intro);
      for (const h of scene.hotspots) {
        refs.push(...h.dialogs.map((d) => d.dialog));
        // Der letzte Eintrag muss immer greifen, sonst passiert beim Antippen nichts.
        expect(h.dialogs.at(-1)!.requires).toBeUndefined();
        for (const d of h.dialogs) if (d.requires) expect(settable).toContain(d.requires);
        expect(h.rect.x + h.rect.width).toBeLessThanOrEqual(STAGE.width);
        expect(h.rect.y + h.rect.height).toBeLessThanOrEqual(STAGE.height);
      }
    }
    expect([...new Set(refs)].sort()).toEqual(Object.keys(story.dialogs).sort());
    for (const d of dialogs) {
      expect(d.steps.length).toBeGreaterThan(0);
      if (d.choices) expect(d.setFlags ?? d.goTo).toBeUndefined();
    }
  });
});

describe('Spielstand', () => {
  it('übersteht Speichern und Laden', () => {
    const s = tap(read(newGame()), 'sheep');
    expect(parseSave(serializeSave(s))).toEqual(s);
  });

  it.each([
    null,
    '',
    'kaputt{',
    'null',
    '{"version":1}',
    '{"version":0,"state":{"sceneId":"arrival","flags":[],"dialog":null}}',
    '{"version":1,"state":{"sceneId":"keller","flags":[],"dialog":null}}',
    '{"version":1,"state":{"sceneId":"arrival","flags":[1],"dialog":null}}',
    '{"version":1,"state":{"sceneId":"arrival","flags":[],"dialog":{"id":"arrival.intro","step":99}}}',
  ])('verwirft ungültige Daten: %s', (raw) => {
    expect(parseSave(raw)).toBeNull();
  });
});
