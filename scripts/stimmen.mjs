/**
 * Spricht alle Dialogzeilen mit KI-Stimmen ein: public/voices/<Schlüssel>.mp3.
 * Nur neue oder geänderte Zeilen werden erzeugt, verwaiste Dateien gelöscht.
 *
 * Aufruf: npm run stimmen
 * Alle neu einsprechen, etwa nach einer Änderung an den Stimmen: npm run stimmen -- --alle
 * Nur einzelne Sprecher neu: npm run stimmen -- --alle=narrator,captain
 * Nur die Liste der Zeilen als JSON schreiben: npm run stimmen -- --liste datei.json
 *
 * Braucht Piper (freie, lokale Sprachsynthese) mit deutschen Stimmen in $TTS_HOME,
 * Standard ~/.cache/leuchtturmparty-tts:
 *   python3 -m venv venv && ./venv/bin/pip install piper-tts soundfile numpy scipy pyloudnorm praat-parselmouth
 *   ./venv/bin/python -m piper.download_voices --download-dir models \
 *     de_DE-thorsten-high de_DE-karlsson-low de_DE-pavoque-low
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const home = process.env.TTS_HOME ?? join(homedir(), '.cache/leuchtturmparty-tts');

const out = mkdtempSync(join(tmpdir(), 'stimmen-'));
for (const file of ['src/content/story.ts', 'src/scenes/gather.ts', 'src/theme.ts', 'src/audio/voiceKey.ts']) {
  const { outputText } = ts.transpileModule(readFileSync(join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const target = join(out, file.replace(/\.ts$/, '.js'));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, outputText);
}
const load = createRequire(import.meta.url);
const { story } = load(join(out, 'src/content/story.js'));
const { isSpoken, voiceKey } = load(join(out, 'src/audio/voiceKey.js'));

const lines = new Map();
for (const dialog of Object.values(story.dialogs))
  for (const step of dialog.steps)
    if (isSpoken(step)) lines.set(voiceKey(step), { key: voiceKey(step), speaker: step.speaker, text: step.text });

const flag = process.argv.indexOf('--liste');
const list = flag === -1 ? join(out, 'zeilen.json') : process.argv[flag + 1];
writeFileSync(list, JSON.stringify([...lines.values()], null, 1));
if (flag !== -1) {
  rmSync(out, { recursive: true });
  process.exit(0);
}
const result = spawnSync(
  join(home, 'venv/bin/python'),
  ['-I', join(root, 'scripts/stimmen.py'), list, join(home, 'models'), join(root, 'public/voices'), ...process.argv.filter((a) => a.startsWith('--alle'))],
  { stdio: 'inherit' },
);
rmSync(out, { recursive: true });
process.exit(result.status ?? 1);
