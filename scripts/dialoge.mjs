/**
 * Schreibt alle Dialoge des Spiels als Textdatei zum Kommentieren: docs/dialoge.txt.
 * Aufruf: npm run dialoge
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));

// story.ts und das, was es braucht, als CommonJS übersetzen und laden.
const out = mkdtempSync(join(tmpdir(), 'dialoge-'));
for (const file of ['src/content/story.ts', 'src/scenes/gather.ts', 'src/theme.ts']) {
  const { outputText } = ts.transpileModule(readFileSync(join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const target = join(out, file.replace(/\.ts$/, '.js'));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, outputText);
}
const { story } = createRequire(import.meta.url)(join(out, 'src/content/story.js'));
rmSync(out, { recursive: true });

const SCENES = {
  arrival: { code: 'A', name: 'Szene 1 · Ankunft am Leuchtturm' },
  floor1: { code: 'E1', name: 'Szene 2 · Etage 1: Eingangsbereich' },
  floor2: { code: 'E2', name: 'Szene 3 · Etage 2: Tanzfläche' },
  balcony: { code: 'B', name: 'Szene 3b · Etage 2: Balkon' },
  floor3: { code: 'E3', name: 'Szene 4 · Etage 3: Die bessere Party' },
  ending: { code: 'S', name: 'Szene 5 · Ende' },
};

const SPEAKERS = {
  narrator: 'Erzähler',
  thought: 'Du denkst',
  player: 'Du',
  sheep: 'Bockhard',
  captain: 'Kapitän',
  sailor: 'Tänzer',
  butcher: 'Seemann',
};

const FLAGS = {
  sheepDone: 'nachdem Bockhard geantwortet hat',
  drank: 'wenn du getrunken hast',
  radioOn: 'wenn das Radio läuft',
  jointLit: 'wenn der neue Joint brennt',
  captainHere: 'wenn der Kapitän da ist',
  danced: 'nach dem Tanz',
};

const EFFECTS = {
  bleat: 'Bockhard blökt',
  longBleat: 'Bockhard blökt lang',
  knock: 'Klopfen',
  doorOpen: 'Tür geht auf',
  doorSlam: 'Tür fällt zu',
  drink: 'Trinken',
  radio: 'Radio geht an',
  climb: 'Seefahrer geht die Treppe hoch',
  gull: 'Möwe klaut den Joint',
  newJoint: 'neuer Joint aus der Tasche',
  light: 'Feuerzeug',
  dance: 'Tanz',
  gather: 'Seefahrer kommen durch die Luke',
  blackout: 'Schwarzbild',
};

const seconds = (ms) => `${String(Math.round(ms / 100) / 10).replace('.', ',')} s`;
/** Was im Bild passiert, wenn ein Schritt einen Merker setzt. */
const SHOWS = { revealed: 'Kamera zoomt langsam heraus' };

const when = (flag) => (flag ? FLAGS[flag] ?? `wenn „${flag}“` : null);

/** Wo jeder Dialog herkommt. */
const sources = {};
const add = (id, text) => (sources[id] ??= []).push(text);
for (const [sceneId, scene] of Object.entries(story.scenes)) {
  if (scene.kind !== 'illustrated') continue;
  add(scene.intro, 'beim ersten Betreten der Szene');
  if (scene.timed) {
    const parts = [`kommt von selbst nach ${seconds(scene.timed.after)}`, when(scene.timed.requires)];
    add(scene.timed.dialog, parts.filter(Boolean).join(', '));
  }
  for (const hotspot of scene.hotspots) {
    const others = hotspot.dialogs.length > 1;
    for (const { requires, dialog } of hotspot.dialogs) {
      const condition = when(requires) ?? (others ? 'sonst' : null);
      add(dialog, `Antippen: „${hotspot.label}“${condition ? ` (${condition})` : ''}`);
    }
  }
}

// Dialoge nach Szene ordnen: erst Einleitung, dann in der Reihenfolge der Datei.
const order = Object.keys(story.dialogs);
const byScene = {};
for (const id of order) {
  const sceneId = id.split('.')[0];
  (byScene[sceneId] ??= []).push(id);
}
const codes = {};
for (const [sceneId, ids] of Object.entries(byScene)) {
  const intro = story.scenes[sceneId]?.intro;
  ids.sort((a, b) => (a === intro ? -1 : b === intro ? 1 : 0));
  ids.forEach((id, i) => (codes[id] = `${SCENES[sceneId].code}-${String(i + 1).padStart(2, '0')}`));
}
for (const id of order) {
  for (const [i, choice] of (story.dialogs[id].choices ?? []).entries()) {
    if (choice.dialog) add(choice.dialog, `Auswahl „${choice.label}“ in [${codes[id]}.W${i + 1}]`);
  }
}

const NOTE = '    ✎ ';
const lines = [];
const push = (...l) => lines.push(...l);

push(
  'LEUCHTTURMPARTY · ALLE DIALOGE',
  `Stand: Version ${app.expo.version}`,
  '',
  'SO MACHST DU ANMERKUNGEN',
  '',
  '  Jede Zeile hat eine feste Nummer in eckigen Klammern, zum Beispiel [E2-03.2]:',
  '    E2     = Szene (A, E1, E2, B, E3, S)',
  '    03     = Dialog in dieser Szene',
  '    .2     = zweiter Text in diesem Dialog',
  '    .W1    = erste Auswahlmöglichkeit',
  '',
  '  Unter jeder Zeile steht „✎“. Schreib deine Anmerkung direkt dahinter.',
  '  Leer lassen heißt: passt so.',
  '',
  '  Kurzformen, wenn du magst:',
  '    NEU: …              neuer Text (ersetzt diese Zeile)',
  '    STREICHEN           Zeile fällt weg',
  '    DANACH: …           zusätzliche Zeile hinter dieser einfügen',
  '    SPRECHER: …         jemand anderes sagt es',
  '',
  '  Zu einem ganzen Dialog gibt es oben das Feld „✎ Dialog:“, zu einer Szene „✎ Szene:“.',
  '  Bitte die Nummern in den Klammern nicht ändern, daran finde ich die Stelle.',
  '',
  '  Was nicht zum Text gehört, steht in runden Klammern: (Inszenierung …), (wartet … s).',
  '  „Du denkst“ erscheint im Spiel kursiv und in Anführungszeichen.',
  '',
);

for (const [sceneId, { name }] of Object.entries(SCENES)) {
  const ids = byScene[sceneId] ?? [];
  push('', '='.repeat(72), name, '='.repeat(72), '✎ Szene: ', '');
  for (const id of ids) {
    const dialog = story.dialogs[id];
    const code = codes[id];
    push('-'.repeat(72), `[${code}]  ${id}`);
    for (const source of sources[id] ?? ['(wird nirgends ausgelöst)']) push(`  Auslöser: ${source}`);
    push('✎ Dialog: ', '');
    dialog.steps.forEach((step, i) => {
      const extras = [
        step.requires && `nur ${when(step.requires)}`,
        step.effect && `Inszenierung: ${EFFECTS[step.effect] ?? step.effect}`,
        SHOWS[step.setFlag] && `Inszenierung: ${SHOWS[step.setFlag]}`,
        step.hold && `wartet ${seconds(step.hold)}`,
        step.auto && 'blättert von selbst weiter',
      ].filter(Boolean);
      push(`[${code}.${i + 1}] ${SPEAKERS[step.speaker] ?? step.speaker}: ${step.text}`);
      if (extras.length) push(`        (${extras.join(', ')})`);
      push(NOTE, '');
    });
    if (dialog.choices) {
      push('  Auswahl:');
      dialog.choices.forEach((choice, i) => {
        const next = choice.dialog ? `weiter mit [${codes[choice.dialog]}]` : 'Textfeld schließt sich';
        push(`[${code}.W${i + 1}] » ${choice.label}   → ${next}`, NOTE, '');
      });
    }
    if (dialog.goTo) push(`  Danach: weiter in ${SCENES[dialog.goTo].name}`, '');
  }
}

mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs/dialoge.txt'), lines.join('\n') + '\n');
console.log(`docs/dialoge.txt: ${Object.keys(story.dialogs).length} Dialoge`);
