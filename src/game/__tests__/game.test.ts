import {
  CHAIR_EMPTY,
  DANCED,
  DRANK,
  JOINT_FETCHED,
  JOINT_LIT,
  JOINT_STOLEN,
  RADIO_ON,
  story,
} from '../../content/story';
import { STAGE } from '../../theme';
import { currentStep, newGame, reducer } from '../reducer';
import { createRatRun, LANES, OFFSTAGE } from '../../scenes/ratRun';
import app from '../../../app.json';
import { version } from '../../../package.json';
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
    expect(s.sceneId).toBe('floor1');
    s = read(reducer(read(tap(s, 'stairs')), { type: 'choose', index: 0 }));
    expect(s.sceneId).toBe('floor2');

    // Ohne Balkon kein Weg nach oben, und zurück erst mit neuem Joint.
    s = tap(read(s), 'ladder');
    expect(s.dialog?.id).toBe('floor2.ladder.later');
    s = read(read(tap(read(s), 'balconyDoor')));
    expect(s.sceneId).toBe('balcony');
    s = tap(s, 'inside');
    expect(s.dialog?.id).toBe('balcony.inside.later');
    s = read(reducer(read(s), { type: 'timeUp' }));
    expect(s.flags).toEqual(expect.arrayContaining([JOINT_STOLEN, JOINT_FETCHED, JOINT_LIT]));
    expect(reducer(s, { type: 'timeUp' })).toBe(s);

    // Beim zweiten Betreten kommt die Einleitung nicht noch einmal.
    s = read(tap(s, 'inside'));
    expect(s).toMatchObject({ sceneId: 'floor2', dialog: null });

    // Zurück drinnen wartet der Kapitän, und ohne Tanz geht es nicht weiter.
    s = reducer(s, { type: 'timeUp' });
    expect(s.dialog?.id).toBe('floor2.captain');
    s = reducer(read(s), { type: 'choose', index: 1 });
    expect(s.dialog?.id).toBe('floor2.refuse');
    s = read(reducer(read(s), { type: 'choose', index: 0 }));
    expect(s.flags).toContain(DANCED);
    expect(reducer(s, { type: 'timeUp' })).toBe(s);
    s = read(reducer(read(tap(s, 'ladder')), { type: 'choose', index: 0 }));
    expect(s).toMatchObject({ sceneId: 'floor3', dialog: null });
    s = read(reducer(read(tap(s, 'butcher')), { type: 'choose', index: 0 }));
    const visited = [s.sceneId];
    for (let i = 0; i < 3; i++) {
      s = reducer(s, { type: 'nextScene' });
      visited.push(s.sceneId);
    }
    expect(visited).toEqual(['ending', 'ending', 'ending', 'ending']);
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
    const settable = new Set(
      dialogs.flatMap((d) => [...(d.setFlags ?? []), ...d.steps.flatMap((s) => s.setFlag ?? [])]),
    );
    for (const scene of Object.values(story.scenes)) {
      if (scene.kind !== 'illustrated') continue;
      refs.push(scene.intro);
      if (scene.timed) {
        refs.push(scene.timed.dialog);
        expect(settable).toContain(scene.timed.unless);
        if (scene.timed.requires) expect(settable).toContain(scene.timed.requires);
      }
      for (const h of scene.hotspots) {
        refs.push(...h.dialogs.map((d) => d.dialog));
        // Der letzte Eintrag muss immer greifen, sonst passiert beim Antippen nichts.
        expect(h.dialogs.at(-1)!.requires).toBeUndefined();
        for (const d of h.dialogs) if (d.requires) expect(settable).toContain(d.requires);
        if (h.requires) expect(settable).toContain(h.requires);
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

describe('Etage 1', () => {
  it('merkt sich Radio und leeren Stuhl, sobald es so weit ist', () => {
    let s: GameState = { sceneId: 'floor1', flags: [], dialog: { id: 'floor1.intro', step: 0 } };
    const seen: string[][] = [];
    while (s.dialog) {
      seen.push(s.flags);
      s = reducer(s, { type: 'advance' });
    }
    expect(seen[0]).toEqual([]);
    expect(s.flags).toEqual([RADIO_ON, CHAIR_EMPTY]);
  });
});

describe('Entwicklermenü', () => {
  it('behält Erlebtes beim Sprung nach vorn und beginnt rückwärts frisch', () => {
    const drunk: GameState = { sceneId: 'floor1', flags: [DRANK], dialog: null };
    expect(reducer(drunk, { type: 'jumpTo', sceneId: 'floor3' }).flags).toEqual([
      DRANK,
      'seen.floor3',
    ]);
    expect(reducer(drunk, { type: 'jumpTo', sceneId: 'floor1' })).toEqual({
      sceneId: 'floor1',
      flags: ['seen.floor1'],
      dialog: { id: 'floor1.intro', step: 0 },
    });
  });
});

describe('Ratte', () => {
  it('läuft jedes Mal anders, beginnt und endet aber außerhalb des Bildes', () => {
    const runs = Array.from({ length: 500 }, () => createRatRun());
    for (const { points, inFront, seconds } of runs) {
      for (const { x } of [points[0], points.at(-1)!]) {
        expect([-OFFSTAGE, 900 + OFFSTAGE]).toContain(Math.round(x));
      }
      const lane = inFront ? LANES.front : LANES.back;
      points.forEach(({ y, at }, i) => {
        expect(y).toBeGreaterThanOrEqual(lane.from);
        expect(y).toBeLessThanOrEqual(lane.to);
        if (i > 0) expect(at).toBeGreaterThan(points[i - 1].at);
      });
      expect(seconds).toBeLessThan(9);
    }
    expect(new Set(runs.map((run) => JSON.stringify(run))).size).toBe(500);
  });
});

it('Version in app.json und package.json stimmt überein', () => {
  expect(app.expo.version).toBe(version);
});

describe('Hotspots', () => {
  it('verdecken sich nicht gegenseitig in der Mitte', () => {
    for (const scene of Object.values(story.scenes)) {
      if (scene.kind !== 'illustrated') continue;
      for (const { id, rect } of scene.hotspots) {
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height / 2;
        // Später genannte Hotspots liegen oben.
        const hit = scene.hotspots.findLast(
          ({ rect: r }) => x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height,
        );
        expect(hit?.id).toBe(id);
      }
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
    '{"version":4}',
    '{"version":3,"state":{"sceneId":"arrival","flags":[],"dialog":null}}',
    '{"version":4,"state":{"sceneId":"keller","flags":[],"dialog":null}}',
    '{"version":4,"state":{"sceneId":"arrival","flags":[1],"dialog":null}}',
    '{"version":4,"state":{"sceneId":"arrival","flags":[],"dialog":{"id":"arrival.intro","step":99}}}',
  ])('verwirft ungültige Daten: %s', (raw) => {
    expect(parseSave(raw)).toBeNull();
  });
});

describe('Inszenierung', () => {
  it('blättert nur nach einer Wartezeit von selbst weiter', () => {
    const steps = Object.values(story.dialogs).flatMap((d) => d.steps);
    const auto = steps.filter((s) => s.auto);
    expect(auto.length).toBeGreaterThan(0);
    for (const step of auto) expect(step.hold).toBeGreaterThan(0);
  });

  it('wird vor dem Ende dunkel', () => {
    const when = story.dialogs['floor3.when'];
    expect(when.goTo).toBe('ending');
    expect(when.steps[when.steps.length - 1]).toMatchObject({ effect: 'blackout', auto: true });
  });

  it('lässt Bockhard auf dem Balkon sofort blöken', () => {
    expect(story.dialogs['balcony.sheep'].steps[0]).toMatchObject({ speaker: 'sheep', effect: 'longBleat' });
  });

  it('lässt den Tänzer nicht sprechen', () => {
    const speakers = ['floor2.captain', 'floor2.refuse', 'floor2.dance', 'floor2.ladder.dance'].flatMap(
      (id) => story.dialogs[id].steps.map((s) => s.speaker),
    );
    expect(speakers).not.toContain('sailor');
  });
});

describe('Schritte mit Bedingung', () => {
  /** Alle Texte des Endes, je nachdem, ob getrunken wurde. */
  function ending(flags: string[]) {
    let s = reducer({ sceneId: 'floor3', flags, dialog: null }, { type: 'jumpTo', sceneId: 'ending' });
    const texts: string[] = [];
    while (s.dialog) {
      texts.push(currentStep(s)!.step.text);
      s = reducer(s, { type: 'advance' });
    }
    return texts;
  }

  it('zeigt die Zeile zum Getränk nur, wenn getrunken wurde', () => {
    const sober = ending([]);
    const drunk = ending([DRANK]);
    expect(drunk.length).toBe(sober.length + 1);
    expect(drunk).toContain('Du hast das Glas ausgetrunken. Das hat es leichter gemacht.');
    expect(sober.at(-1)).toBe(drunk.at(-1));
  });

  it('beginnt keinen Dialog mit einem bedingten Schritt', () => {
    for (const dialog of Object.values(story.dialogs)) expect(dialog.steps[0].requires).toBeUndefined();
  });

  it('sagt beim zweiten Zurückkommen vom Balkon nicht wieder, dass jemand dazugekommen ist', () => {
    const s = tap({ sceneId: 'balcony', flags: [JOINT_LIT, 'captainHere'], dialog: null }, 'inside');
    expect(s.dialog?.id).toBe('balcony.inside.again');
  });
});

describe('Stimmen', () => {
  const { existsSync, readdirSync } = require('node:fs') as typeof import('node:fs');
  const { join } = require('node:path') as typeof import('node:path');
  const { isSpoken, voiceKey } = require('../../audio/voiceKey') as typeof import('../../audio/voiceKey');
  const folder = join(__dirname, '../../../public/voices');
  const spoken = Object.values(story.dialogs).flatMap((d) => d.steps.filter(isSpoken));

  it('hat für jede gesprochene Zeile eine Aufnahme (sonst: npm run stimmen)', () => {
    const missing = spoken.filter((s) => !existsSync(join(folder, `${voiceKey(s)}.mp3`)));
    expect(missing.map((s) => s.text)).toEqual([]);
  });

  it('hat keine Aufnahmen für Zeilen, die es nicht mehr gibt', () => {
    const keys = new Set(spoken.map((s) => `${voiceKey(s)}.mp3`));
    expect(readdirSync(folder).filter((f) => !keys.has(f))).toEqual([]);
  });

  it('liest Bockhard und Pausen nicht vor', () => {
    expect(isSpoken({ speaker: 'sheep', text: 'Määäh.' })).toBe(false);
    expect(isSpoken({ speaker: 'narrator', text: '…' })).toBe(false);
    expect(voiceKey({ speaker: 'narrator', text: 'a' })).toMatch(/^[0-9a-f]{8}$/);
  });
});
