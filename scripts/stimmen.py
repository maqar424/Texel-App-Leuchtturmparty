"""Erzeugt die Sprachdateien. Wird von scripts/stimmen.mjs aufgerufen, nicht direkt.

Argumente: zeilen.json, Ordner mit den Piper-Stimmen, Zielordner.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from piper import PiperVoice, SynthesisConfig

# Wer mit welcher Stimme spricht: Stimme, Einstellungen, Tonhöhe.
# length_scale > 1 ist langsamer. Die Tonhöhe verschiebt Stimme und Tempo gemeinsam
# (wie ein schneller oder langsamer abgespieltes Band), length_scale gleicht das Tempo aus.
# Thorsten wird mit Abstand am besten verstanden, darum spricht er Erzähler und Hauptfigur,
# einmal tief und ruhig, einmal gedehnt und verpeilt (im Spiel mit Hall im Kopf).
VOICES = {
    'narrator': ('de_DE-thorsten-high', SynthesisConfig(length_scale=1.0, noise_scale=0.5, noise_w_scale=0.6), 0.9),
    'thought': ('de_DE-thorsten-high', SynthesisConfig(length_scale=1.3, noise_scale=0.6, noise_w_scale=0.8), 1.0),
    'player': ('de_DE-thorsten-high', SynthesisConfig(length_scale=1.3, noise_scale=0.6, noise_w_scale=0.8), 1.0),
    # Kapitän: tief, langsam und bestimmt.
    'captain': ('de_DE-karlsson-low', SynthesisConfig(length_scale=1.02, noise_scale=0.45, noise_w_scale=0.5), 0.92),
    # Seemann mit den roten Händen: freundlich, gleichmäßig.
    'butcher': ('de_DE-pavoque-low', SynthesisConfig(length_scale=1.08, noise_scale=0.5, noise_w_scale=0.6), 1.0),
    'sailor': ('de_DE-pavoque-low', SynthesisConfig(length_scale=1.0), 1.0),
}
PAUSE = 0.38  # Sekunden zwischen zwei Sätzen
TARGET_RMS = 0.085


def speakable(text: str) -> str:
    """Umgangssprache so schreiben, wie Piper sie richtig ausspricht."""
    text = re.sub(r"’n\b", 'n', text)
    text = re.sub(r"’ne\b", 'ne', text)
    text = text.replace('’s', 's').replace('’', '')
    text = text.replace('…', ', ')
    return re.sub(r'\s+', ' ', text).strip(' ,')


def repitch(audio, factor: float):
    """Wie ein Band, das schneller (> 1) oder langsamer läuft."""
    if factor == 1.0:
        return audio
    positions = np.arange(0, len(audio) - 1, factor)
    return np.interp(positions, np.arange(len(audio)), audio).astype(np.float32)


def render(voice: PiperVoice, config: SynthesisConfig, pitch: float, text: str):
    parts = []
    rate = voice.config.sample_rate
    for chunk in voice.synthesize(speakable(text), syn_config=config):
        audio = chunk.audio_float_array.astype(np.float32)
        # Stille an den Rändern jedes Satzes kürzen, dann eine feste Pause dazwischen.
        loud = np.flatnonzero(np.abs(audio) > 0.01)
        if len(loud):
            audio = audio[max(0, loud[0] - int(0.03 * rate)) : loud[-1] + int(0.08 * rate)]
        if parts:
            parts.append(np.zeros(int(PAUSE * rate), np.float32))
        parts.append(audio)
    audio = repitch(np.concatenate(parts), pitch)
    rms = float(np.sqrt(np.mean(audio**2))) or 1.0
    audio = audio * (TARGET_RMS / rms)
    peak = float(np.max(np.abs(audio)))
    if peak > 0.95:
        audio = audio * (0.95 / peak)
    lead = np.zeros(int(0.05 * rate), np.float32)
    return np.concatenate([lead, audio, lead]), rate


def main():
    lines = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
    models = Path(sys.argv[2])
    target = Path(sys.argv[3])
    redo = len(sys.argv) > 4 and sys.argv[4] == '--alle'
    target.mkdir(parents=True, exist_ok=True)

    wanted = {f"{line['key']}.mp3" for line in lines}
    for old in target.glob('*.mp3'):
        if old.name not in wanted:
            old.unlink()
            print('gelöscht', old.name)

    loaded = {}
    made = 0
    for line in lines:
        path = target / f"{line['key']}.mp3"
        if path.exists() and not redo:
            continue
        name, config, pitch = VOICES[line['speaker']]
        if name not in loaded:
            loaded[name] = PiperVoice.load(models / f'{name}.onnx')
        audio, rate = render(loaded[name], config, pitch, line['text'])
        sf.write(path, audio, rate, format='MP3', subtype='MPEG_LAYER_III', compression_level=0.6)
        made += 1
        print(f"{line['speaker']:>8} {len(audio) / rate:4.1f} s  {line['text']}")
    print(f'{made} neu, {len(lines)} Zeilen insgesamt.')


main()
