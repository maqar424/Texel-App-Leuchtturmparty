"""Erzeugt die Sprachdateien. Wird von scripts/stimmen.mjs aufgerufen, nicht direkt.

Argumente: zeilen.json, Ordner mit den Piper-Stimmen, Zielordner,
optional --alle (alles neu) oder --alle=narrator,captain (nur diese Sprecher neu).
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import parselmouth
import pyloudnorm
import soundfile as sf
from parselmouth.praat import call
from piper import PiperVoice, SynthesisConfig
from scipy import signal

# Wer mit welcher Stimme spricht.
#   model, config: Piper-Stimme; length_scale > 1 ist langsamer.
#   tape: Tonhöhe und Tempo gemeinsam verschoben, wie ein schneller oder langsamer laufendes Band.
#   age: Praat „Change gender“: Formanten (< 1 = größerer, älterer Mann), Grundton in Hz,
#        Tonhöhenspanne, Dauer (> 1 = langsamer, ohne die Tonhöhe zu ändern).
#   pause: Sekunden zwischen zwei Sätzen.
#   warmth, presence: Anhebung in dB um 170 Hz und 3 kHz.
# Thorsten wird mit Abstand am besten verstanden, darum spricht er Erzähler und Hauptfigur.
VOICES = {
    # Erzähler: ein älterer Mann, tief, ruhig, langsam, warm.
    'narrator': dict(
        model='de_DE-thorsten-high',
        config=SynthesisConfig(length_scale=1.2, noise_scale=0.5, noise_w_scale=0.6),
        age=(0.9, 86, 0.95, 1.3),
        pause=0.6,
        warmth=3.0,
        presence=3.0,
    ),
    # Hauptfigur: gedehnt und verpeilt, im Spiel mit Hall im Kopf.
    'thought': dict(
        model='de_DE-thorsten-high',
        config=SynthesisConfig(length_scale=1.3, noise_scale=0.6, noise_w_scale=0.8),
        presence=2.0,
    ),
    'player': dict(
        model='de_DE-thorsten-high',
        config=SynthesisConfig(length_scale=1.3, noise_scale=0.6, noise_w_scale=0.8),
        presence=2.0,
    ),
    # Kapitän: tief, langsam und bestimmt.
    'captain': dict(
        model='de_DE-karlsson-low',
        config=SynthesisConfig(length_scale=1.02, noise_scale=0.45, noise_w_scale=0.5),
        tape=0.92,
        presence=3.0,
    ),
    # Seemann mit den roten Händen: freundlich, gleichmäßig.
    'butcher': dict(
        model='de_DE-pavoque-low',
        config=SynthesisConfig(length_scale=1.08, noise_scale=0.5, noise_w_scale=0.6),
        presence=2.0,
    ),
    'sailor': dict(model='de_DE-pavoque-low', config=SynthesisConfig(length_scale=1.0)),
}
PAUSE = 0.38
# Alle Stimmen gleich laut (integrierte Lautheit). Das Spiel regelt sie von dort aus.
TARGET_LUFS = -18.0
PEAK = 0.89  # -1 dBFS


def speakable(text: str) -> str:
    """Umgangssprache so schreiben, wie Piper sie richtig ausspricht."""
    text = re.sub(r"’n\b", 'n', text)
    text = re.sub(r"’ne\b", 'ne', text)
    text = text.replace('’s', 's').replace('’', '')
    text = text.replace('…', ', ')
    return re.sub(r'\s+', ' ', text).strip(' ,')


def tape(audio, factor: float):
    """Wie ein Band, das schneller (> 1) oder langsamer läuft."""
    positions = np.arange(0, len(audio) - 1, factor)
    return np.interp(positions, np.arange(len(audio)), audio)


def age(audio, rate: int, formants: float, pitch: float, spread: float, duration: float):
    sound = parselmouth.Sound(audio, rate)
    return call(sound, 'Change gender', 60, 400, formants, pitch, spread, duration).values[0]


def peaking(rate: int, frequency: float, gain_db: float, q: float):
    """Glockenfilter nach dem Audio-EQ-Kochbuch."""
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * frequency / rate
    alpha = np.sin(w) / (2 * q)
    b = [1 + alpha * a, -2 * np.cos(w), 1 - alpha * a]
    den = [1 + alpha / a, -2 * np.cos(w), 1 - alpha / a]
    return np.array(b) / den[0], np.array(den) / den[0]


def colour(audio, rate: int, warmth: float, presence: float):
    audio = signal.sosfilt(signal.butter(2, 70, 'highpass', fs=rate, output='sos'), audio)
    if warmth:
        audio = signal.lfilter(*peaking(rate, 170, warmth, 0.8), audio)
    if presence:
        audio = signal.lfilter(*peaking(rate, 3000, presence, 1.0), audio)
    return audio


def compress(audio, rate: int, ratio=3.0):
    """Sanfte Kompression: Laute Silben etwas leiser, damit die Stimme gleichmäßig trägt."""
    smooth = np.exp(-1 / (0.03 * rate))
    level_db = 10 * np.log10(signal.lfilter([1 - smooth], [1, -smooth], audio**2) + 1e-10)
    threshold = 10 * np.log10(np.mean(audio**2) + 1e-10) + 3
    over = np.maximum(level_db - threshold, 0)
    return audio * 10 ** (-over * (1 - 1 / ratio) / 20)


def soft_clip(audio, ceiling=PEAK, knee=0.8):
    """Seltene Spitzen weich abrunden, statt die ganze Zeile leiser zu machen."""
    start = ceiling * knee
    room = ceiling - start
    over = np.abs(audio) > start
    rounded = np.sign(audio) * (start + room * np.tanh((np.abs(audio) - start) / room))
    return np.where(over, rounded, audio)


def render(voice: PiperVoice, spec: dict, text: str):
    rate = voice.config.sample_rate
    parts = []
    for chunk in voice.synthesize(speakable(text), syn_config=spec['config']):
        audio = chunk.audio_float_array.astype(np.float64)
        # Stille an den Rändern jedes Satzes kürzen, dann eine feste Pause dazwischen.
        loud = np.flatnonzero(np.abs(audio) > 0.01)
        if len(loud):
            audio = audio[max(0, loud[0] - int(0.03 * rate)) : loud[-1] + int(0.08 * rate)]
        if parts:
            parts.append(np.zeros(int(spec.get('pause', PAUSE) * rate)))
        parts.append(audio)
    audio = np.concatenate(parts)
    if 'tape' in spec:
        audio = tape(audio, spec['tape'])
    if 'age' in spec:
        audio = age(audio, rate, *spec['age'])
    audio = colour(audio, rate, spec.get('warmth', 0), spec.get('presence', 0))
    audio = compress(audio, rate)

    meter = pyloudnorm.Meter(rate)
    padded = np.concatenate([audio, np.zeros(max(0, int(0.5 * rate) - len(audio)))])
    loudness = meter.integrated_loudness(padded)
    if np.isfinite(loudness):
        audio = audio * 10 ** ((TARGET_LUFS - loudness) / 20)
    audio = soft_clip(audio)
    lead = np.zeros(int(0.05 * rate))
    return np.concatenate([lead, audio, lead]).astype(np.float32), rate


def main():
    lines = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
    models = Path(sys.argv[2])
    target = Path(sys.argv[3])
    redo = sys.argv[4] if len(sys.argv) > 4 else ''
    speakers = set(redo.partition('=')[2].split(',')) - {''}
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
        again = redo.startswith('--alle') and (not speakers or line['speaker'] in speakers)
        if path.exists() and not again:
            continue
        spec = VOICES[line['speaker']]
        if spec['model'] not in loaded:
            loaded[spec['model']] = PiperVoice.load(models / f"{spec['model']}.onnx")
        audio, rate = render(loaded[spec['model']], spec, line['text'])
        sf.write(path, audio, rate, format='MP3', subtype='MPEG_LAYER_III', compression_level=0.6)
        made += 1
        print(f"{line['speaker']:>8} {len(audio) / rate:4.1f} s  {line['text']}")
    print(f'{made} neu, {len(lines)} Zeilen insgesamt.')


main()
