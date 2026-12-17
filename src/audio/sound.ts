import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/**
 * Klang über die Web-Audio-API. Wind, Meer und Klopfen werden erzeugt, Schaf und Tür sind
 * Aufnahmen aus `public/sounds`. Ohne Web Audio bleibt alles still.
 */

const MUTED_KEY = 'leuchtturmparty.muted';

const SAMPLES = {
  bleat: '/sounds/bleat.wav',
  longBleat: '/sounds/bleat-long.wav',
  door: '/sounds/door.wav',
} as const;
type SampleName = keyof typeof SAMPLES;

interface Engine {
  context: AudioContext;
  effects: GainNode;
  ambience: GainNode;
  walls: BiquadFilterNode;
  noise: AudioBuffer;
  wind: { filter: BiquadFilterNode; gain: GainNode };
  howl: { filter: BiquadFilterNode; gain: GainNode };
  samples: Partial<Record<SampleName, Promise<AudioBuffer>>>;
}

const WIND = { gain: 0.16, frequency: 340 };
/**
 * Wind und Meer je nach Ort: Lautstärke und Grenzfrequenz, Mauern schlucken die Höhen.
 * Laut genug für Handylautsprecher, die tiefe Töne kaum wiedergeben.
 */
const PLACES = {
  outdoors: { level: 1.6, cutoff: 18000, fade: 1.2 },
  doorway: { level: 1.1, cutoff: 1800, fade: 0.5 },
  indoors: { level: 0.9, cutoff: 420, fade: 0.06 },
  silent: { level: 0, cutoff: 420, fade: 0.5 },
} as const;

let engine: Engine | null = null;
let muted = false;
const listeners = new Set<() => void>();

function createNoise(context: AudioContext) {
  const buffer = context.createBuffer(2, context.sampleRate * 5, context.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function createEngine(): Engine {
  const context = new AudioContext();
  const noise = createNoise(context);

  // Fängt Spitzen ab, wenn Böe und Geräusche zusammenfallen.
  const limiter = context.createDynamicsCompressor();
  limiter.connect(context.destination);
  const effects = context.createGain();
  effects.connect(limiter);
  const ambience = context.createGain();
  ambience.gain.value = 0;
  const walls = context.createBiquadFilter();
  walls.type = 'lowpass';
  walls.frequency.value = PLACES.outdoors.cutoff;
  ambience.connect(walls).connect(limiter);

  /** Gefiltertes Rauschen, das in der Umgebung endlos läuft. */
  const noiseBand = (type: BiquadFilterType, frequency: number, q: number, level: number) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(ambience);
    source.start(0, Math.random() * noise.duration);
    return { filter, gain };
  };
  /** Langsames Auf und Ab. */
  const sway = (target: AudioParam, frequency: number, depth: number) => {
    const oscillator = context.createOscillator();
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.value = depth;
    oscillator.connect(gain).connect(target);
    oscillator.start();
  };

  const wind = noiseBand('bandpass', WIND.frequency, 0.7, WIND.gain);
  sway(wind.filter.frequency, 0.09, 90);
  sway(wind.gain.gain, 0.13, 0.05);

  const howl = noiseBand('bandpass', 480, 14, 0);
  sway(howl.filter.frequency, 0.9, 35);

  // Brandung: dumpfes Rollen und helleres Auslaufen, zeitlich gegeneinander verschoben.
  const surf = noiseBand('lowpass', 240, 0.3, 0.2);
  sway(surf.gain.gain, 0.11, 0.1);
  const foam = noiseBand('bandpass', 1900, 0.5, 0.012);
  sway(foam.gain.gain, 0.083, 0.01);

  return { context, effects, ambience, walls, noise, wind, howl, samples: {} };
}

function audible() {
  return engine !== null && !muted && !document.hidden;
}

/** Hält den Ton an, solange er aus ist oder die App im Hintergrund liegt. */
function apply() {
  if (!engine) return;
  const change = audible() ? engine.context.resume() : engine.context.suspend();
  change.catch(() => {
    // Der Browser erlaubt Ton erst nach der nächsten Berührung, siehe `startSound`.
  });
}

function loadSample(target: Engine, name: SampleName) {
  return (target.samples[name] ??= fetch(SAMPLES[name])
    .then((response) => {
      if (!response.ok) throw new Error(`${SAMPLES[name]}: ${response.status}`);
      return response.arrayBuffer();
    })
    .then((data) => target.context.decodeAudioData(data)));
}

/** Muss aus einer Berührung heraus aufgerufen werden, sonst lässt der Browser keinen Ton zu. */
export function startSound() {
  if (engine || typeof AudioContext === 'undefined') return;
  engine = createEngine();
  apply();
  document.addEventListener('visibilitychange', apply);
  // iOS unterbricht den Ton z. B. bei Anrufen. Die nächste Berührung holt ihn zurück.
  document.addEventListener('click', () => {
    if (audible() && engine?.context.state !== 'running') apply();
  });
  for (const name of Object.keys(SAMPLES) as SampleName[]) {
    loadSample(engine, name).catch((error) => console.warn('Geräusch nicht geladen:', error));
  }
}

/** Passt Wind und Meer an den Ort an. */
export function setAmbience(place: keyof typeof PLACES) {
  if (!engine) return;
  const { ambience, walls, context } = engine;
  const { level, cutoff, fade } = PLACES[place];
  ambience.gain.setTargetAtTime(level, context.currentTime, fade);
  walls.frequency.setTargetAtTime(cutoff, context.currentTime, fade);
}

async function playSample(name: SampleName, level: number) {
  if (!engine || !audible()) return;
  const { context, effects } = engine;
  const requested = performance.now();
  try {
    const buffer = await loadSample(engine, name);
    // Wer inzwischen stumm geschaltet hat oder zu lange laden musste, hört nichts verspätet.
    if (!audible() || performance.now() - requested > 800) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    gain.gain.value = level;
    source.connect(gain).connect(effects);
    source.start();
  } catch {
    // Ohne Geräusch weiterspielen. Der Fehler ist beim Laden schon gemeldet.
  }
}

export const playBleat = () => playSample('bleat', 0.55);
export const playLongBleat = () => playSample('longBleat', 0.55);
export const playDoor = () => playSample('door', 0.6);

/** Dreimal dumpf auf schweres Holz, im Takt der Erschütterung im Bild. */
export function playKnock() {
  if (!engine || !audible()) return;
  const { context, effects, noise } = engine;
  for (let i = 0; i < 3; i++) {
    const at = context.currentTime + 0.04 + i * 0.31;

    const body = context.createOscillator();
    body.frequency.setValueAtTime(170, at);
    body.frequency.exponentialRampToValueAtTime(75, at + 0.12);
    const bodyGain = context.createGain();
    bodyGain.gain.setValueAtTime(0.9, at);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, at + 0.24);
    body.connect(bodyGain).connect(effects);
    body.start(at);
    body.stop(at + 0.25);

    const tap = context.createBufferSource();
    tap.buffer = noise;
    const wood = context.createBiquadFilter();
    wood.type = 'bandpass';
    wood.frequency.value = 620;
    wood.Q.value = 2.5;
    const tapGain = context.createGain();
    tapGain.gain.setValueAtTime(1.2, at);
    tapGain.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
    tap.connect(wood).connect(tapGain).connect(effects);
    tap.start(at, i);
    tap.stop(at + 0.08);
  }
}

/** Schwere Tür: dumpfer Schlag, Holz, danach klappert das Schloss und der Turm hallt nach. */
export function playDoorSlam() {
  if (!engine || !audible()) return;
  const { context, effects, noise } = engine;
  const start = context.currentTime + 0.02;

  const boom = context.createOscillator();
  boom.frequency.setValueAtTime(130, start);
  boom.frequency.exponentialRampToValueAtTime(42, start + 0.25);
  const boomGain = context.createGain();
  boomGain.gain.setValueAtTime(1.3, start);
  boomGain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
  boom.connect(boomGain).connect(effects);
  boom.start(start);
  boom.stop(start + 0.7);

  const burst = (
    delay: number,
    type: BiquadFilterType,
    frequency: number,
    q: number,
    level: number,
    duration: number,
  ) => {
    const at = start + delay;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
    source.connect(filter).connect(gain).connect(effects);
    source.start(at, 1 + delay);
    source.stop(at + duration);
  };
  burst(0, 'lowpass', 1400, 0.5, 1.3, 0.16);
  burst(0.01, 'bandpass', 420, 1.2, 1, 0.3);
  burst(0.03, 'lowpass', 330, 0.7, 0.5, 1.8);
  burst(0.09, 'bandpass', 2600, 9, 1, 0.07);
  burst(0.17, 'bandpass', 2100, 9, 0.6, 0.09);
}

/** Starke Böe: Das Rauschen schwillt an, darüber heult es kurz auf. */
export function playSquall() {
  if (!engine || !audible()) return;
  const { context, wind, howl } = engine;
  const now = context.currentTime;

  wind.gain.gain.setTargetAtTime(0.62, now, 0.35);
  wind.gain.gain.setTargetAtTime(WIND.gain, now + 2.4, 0.9);
  wind.filter.frequency.setTargetAtTime(760, now, 0.45);
  wind.filter.frequency.setTargetAtTime(WIND.frequency, now + 2.2, 0.9);

  howl.gain.gain.setTargetAtTime(0.75, now + 0.2, 0.4);
  howl.gain.gain.setTargetAtTime(0, now + 2, 0.6);
  howl.filter.frequency.setTargetAtTime(820, now + 0.1, 0.6);
  howl.filter.frequency.setTargetAtTime(480, now + 2, 0.8);
}

export async function loadMuted() {
  try {
    muted = (await AsyncStorage.getItem(MUTED_KEY)) === 'true';
  } catch {
    // Ohne Speicher startet das Spiel mit Ton.
  }
  listeners.forEach((listener) => listener());
}

export function setMuted(value: boolean) {
  muted = value;
  apply();
  listeners.forEach((listener) => listener());
  AsyncStorage.setItem(MUTED_KEY, String(value)).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMuted() {
  return useSyncExternalStore(subscribe, () => muted);
}
