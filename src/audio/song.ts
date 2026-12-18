/**
 * Eigenes kleines Liebeslied im Stil der Fünfziger: Klaviertriolen, Laufbass, Besen und eine
 * summende Stimme über 16 Takte, gerendert mit dem Klang eines alten Röhrenradios.
 */

const SAMPLE_RATE = 24000;
/** Zwölf Triolenachtel je Takt. */
const EIGHTH = 0.285;
const BAR = 12 * EIGHTH;
/** Länge eines Schlags in Sekunden. */
export const SONG_BEAT = 3 * EIGHTH;

type Chord = { bass: number; notes: number[] };
const C: Chord = { bass: 36, notes: [60, 64, 67] };
const A_MINOR: Chord = { bass: 33, notes: [60, 64, 69] };
const F: Chord = { bass: 41, notes: [60, 65, 69] };
const F_MINOR: Chord = { bass: 41, notes: [60, 65, 68] };
const G7: Chord = { bass: 43, notes: [59, 62, 65] };
const A7: Chord = { bass: 33, notes: [61, 64, 67] };
const D_MINOR: Chord = { bass: 38, notes: [62, 65, 69] };

/** Zwei Akkorde je Takt. */
const CHORDS: [Chord, Chord][] = [
  [C, C],
  [A_MINOR, A_MINOR],
  [F, F],
  [G7, G7],
  [C, C],
  [A_MINOR, A_MINOR],
  [F, G7],
  [C, G7],
  [F, F],
  [F_MINOR, F_MINOR],
  [C, C],
  [A7, A7],
  [D_MINOR, D_MINOR],
  [G7, G7],
  [C, F_MINOR],
  [C, G7],
];

/** Je Takt: Beginn und Länge in Achteln, Tonhöhe als MIDI-Nummer. */
const MELODY: [number, number, number][][] = [
  [[0, 5, 76], [6, 2, 74], [8, 1, 72], [9, 3, 69]],
  [[0, 6, 72], [7, 1, 71], [8, 1, 72], [9, 3, 76]],
  [[0, 5, 77], [6, 2, 76], [8, 1, 74], [9, 3, 72]],
  [[0, 8, 74], [9, 2, 71], [11, 1, 67]],
  [[0, 5, 76], [6, 2, 79], [8, 1, 76], [9, 3, 74]],
  [[0, 5, 72], [6, 2, 76], [8, 1, 74], [9, 3, 72]],
  [[0, 5, 69], [6, 2, 71], [8, 1, 72], [9, 3, 74]],
  [[0, 8, 72]],
  [[0, 5, 81], [6, 2, 79], [8, 1, 77], [9, 3, 76]],
  [[0, 5, 80], [6, 2, 77], [8, 1, 76], [9, 3, 72]],
  [[0, 5, 79], [6, 2, 76], [8, 1, 74], [9, 3, 72]],
  [[0, 8, 73], [9, 3, 76]],
  [[0, 5, 77], [6, 2, 76], [8, 1, 74], [9, 3, 69]],
  [[0, 5, 71], [6, 2, 74], [8, 1, 77], [9, 3, 74]],
  [[0, 10, 72]],
  [[0, 5, 67], [9, 3, 67]],
];

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function renderSong(): Promise<AudioBuffer> {
  const duration = CHORDS.length * BAR;
  const context = new OfflineAudioContext(1, Math.round(duration * SAMPLE_RATE), SAMPLE_RATE);

  // Kleiner Lautsprecher: übersteuert, ohne Bass, ohne Höhen, näselnd.
  const mix = context.createGain();
  mix.gain.value = 1.1;
  const drive = context.createWaveShaper();
  drive.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.2));
  const highpass = context.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 340;
  const nasal = context.createBiquadFilter();
  nasal.type = 'peaking';
  nasal.frequency.value = 1150;
  nasal.gain.value = 6;
  const lowpass = context.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 2700;
  // Hält die Lautstärke gleichmäßig, wie die Regelung im Radio.
  const leveler = context.createDynamicsCompressor();
  leveler.threshold.value = -30;
  leveler.knee.value = 12;
  leveler.ratio.value = 6;
  leveler.attack.value = 0.01;
  leveler.release.value = 0.25;
  mix.connect(leveler).connect(drive).connect(highpass).connect(nasal).connect(lowpass).connect(context.destination);

  const pluck = (type: OscillatorType, midi: number, at: number, level: number, length: number) => {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency(midi);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + length);
    oscillator.connect(gain).connect(mix);
    oscillator.start(at);
    oscillator.stop(at + length);
  };

  const noise = context.createBuffer(1, SAMPLE_RATE, SAMPLE_RATE);
  const hiss = noise.getChannelData(0);
  for (let i = 0; i < hiss.length; i++) hiss[i] = Math.random() * 2 - 1;
  const brush = (at: number, level: number, length: number) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + length);
    source.connect(gain).connect(mix);
    source.start(at, (at * 0.37) % 0.6);
    source.stop(at + length);
  };

  CHORDS.forEach((halves, bar) => {
    const start = bar * BAR;
    for (let eighth = 0; eighth < 12; eighth++) {
      const { notes } = halves[eighth < 6 ? 0 : 1];
      const accent = eighth % 3 === 0 ? 1 : 0.65;
      for (const note of notes) {
        pluck('triangle', note, start + eighth * EIGHTH, 0.1 * accent, 0.27);
      }
      brush(start + eighth * EIGHTH, 0.012 * accent, 0.05);
    }
    halves.forEach(({ bass }, half) => {
      const at = start + half * 6 * EIGHTH;
      // Eine Oktave höher, sonst bleibt der Bass im kleinen Lautsprecher stecken.
      pluck('triangle', bass + 12, at, 0.34, 0.75);
      pluck('triangle', bass + 19, at + 3 * EIGHTH, 0.26, 0.6);
      brush(at + 3 * EIGHTH, 0.09, 0.16);
    });
  });

  // Summende Stimme: eine durchgehende Schwingung, die von Ton zu Ton gleitet.
  const voice = context.createOscillator();
  voice.type = 'sawtooth';
  const vibrato = context.createOscillator();
  vibrato.frequency.value = 5.4;
  const vibratoDepth = context.createGain();
  vibratoDepth.gain.value = 22;
  vibrato.connect(vibratoDepth).connect(voice.detune);
  const breath = context.createGain();
  breath.gain.value = 0;
  // Formanten eines „Uh“.
  for (const [center, q, level] of [
    [420, 1.1, 0.6],
    [900, 1.6, 0.4],
    [2350, 3, 0.12],
  ]) {
    const formant = context.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.value = center;
    formant.Q.value = q;
    const gain = context.createGain();
    gain.gain.value = level;
    voice.connect(formant).connect(gain).connect(breath);
  }
  breath.connect(mix);
  voice.frequency.value = frequency(MELODY[0][0][2]);
  MELODY.forEach((notes, bar) => {
    for (const [from, length, midi] of notes) {
      const at = bar * BAR + from * EIGHTH;
      voice.frequency.setTargetAtTime(frequency(midi), at, 0.035);
      breath.gain.setTargetAtTime(0.95, at, 0.06);
      breath.gain.setTargetAtTime(0, at + length * EIGHTH - 0.09, 0.05);
    }
  });
  voice.start();
  vibrato.start();

  return context.startRendering().then((buffer) => {
    // Knistern und Rauschen erst nach den Filtern, damit es obenauf liegt.
    const data = buffer.getChannelData(0);
    let peak = 0;
    for (const value of data) peak = Math.max(peak, Math.abs(value));
    let crackle = 0;
    for (let i = 0; i < data.length; i++) {
      if (Math.random() < 9 / SAMPLE_RATE) crackle = (Math.random() - 0.5) * 0.7;
      data[i] = (data[i] / peak) * 0.85 + crackle + (Math.random() - 0.5) * 0.022;
      crackle *= -0.55;
    }
    return buffer;
  });
}
