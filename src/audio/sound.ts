import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { DANCE_BEATS } from '../scenes/tempo';
import { renderSong, SONG_BEAT } from './song';

/**
 * Klang über die Web-Audio-API. Wind, Meer und Klopfen werden erzeugt, Schaf und Tür sind
 * Aufnahmen aus `public/sounds`. Ohne Web Audio bleibt alles still.
 */

const MUTED_KEY = 'leuchtturmparty.muted';

const SAMPLES = {
  bleat: '/sounds/bleat.wav',
  longBleat: '/sounds/bleat-long.wav',
  door: '/sounds/door.wav',
  gull: '/sounds/gull.wav',
} as const;
type SampleName = keyof typeof SAMPLES;

interface Engine {
  context: AudioContext;
  /** Die vier Spuren der Mischung, siehe `MIX`. */
  effects: GainNode;
  voices: GainNode;
  music: GainNode;
  calm: GainNode;
  /** Wind und Meer je nach Ort, vor `calm`. */
  ambience: GainNode;
  walls: BiquadFilterNode;
  noise: AudioBuffer;
  wind: { filter: BiquadFilterNode; gain: GainNode };
  howl: { filter: BiquadFilterNode; gain: GainNode };
  samples: Partial<Record<SampleName, Promise<AudioBuffer>>>;
  song?: Promise<AudioBuffer>;
  /** Geladene Sprachaufnahmen nach Adresse. */
  lines: Map<string, Promise<AudioBuffer>>;
  voice?: { source: AudioBufferSourceNode; gain: GainNode };
  /** Hall für Gedanken, wird beim ersten Gedanken erzeugt. */
  head?: ConvolverNode;
  radio?: {
    where: keyof typeof RADIO;
    gain: GainNode;
    walls: BiquadFilterNode;
    source?: AudioBufferSourceNode;
  };
}

/**
 * Die Mischung: Stimmen vorn, Geräusche gleich dahinter, Wind, Meer und Radio darunter.
 * Gemessen im Bereich, den Handylautsprecher wiedergeben (300 Hz bis 5 kHz).
 * Solange jemand spricht, treten Wind, Meer und Radio zurück (`DUCK`).
 */
const MIX = { voices: 1.8, effects: 1, music: 0.9, ambience: 1.2 };
const DUCK = { music: 0.2, ambience: 0.4 };

const RADIO_LEVEL = 0.34;
/** Das Radio im selben Raum oder durch den Dielenboden gehört. */
const RADIO = {
  near: { level: RADIO_LEVEL, cutoff: 12000, speed: 1 },
  // Oben läuft das Lied schneller, lauter und satter, genau im Takt des Tänzers.
  party: { level: 0.6, cutoff: 4200, speed: SONG_BEAT * (DANCE_BEATS / 24) },
} as const;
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

  // Fängt nur Spitzen ab, wenn Böe, Stimme und Geräusch zusammenfallen. Mit den Standardwerten
  // würde der Kompressor jede Stimme mitsamt allem anderen herunterdrücken.
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -3;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.15;
  limiter.connect(context.destination);
  const track = (level: number) => {
    const gain = context.createGain();
    gain.gain.value = level;
    gain.connect(limiter);
    return gain;
  };
  const effects = track(MIX.effects);
  const voices = track(MIX.voices);
  const music = track(MIX.music);
  const calm = track(MIX.ambience);
  const ambience = context.createGain();
  ambience.gain.value = 0;
  const walls = context.createBiquadFilter();
  walls.type = 'lowpass';
  walls.frequency.value = PLACES.outdoors.cutoff;
  ambience.connect(walls).connect(calm);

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

  return {
    context,
    effects,
    voices,
    music,
    calm,
    ambience,
    walls,
    noise,
    wind,
    howl,
    samples: {},
    lines: new Map(),
  };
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
  // Vorab erzeugen, damit das Radio später ohne Verzögerung loslegt.
  const target = engine;
  setTimeout(() => {
    target.song ??= renderSong();
    target.song.catch(() => {});
  }, 1500);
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

/** Vier Schlucke, dann setzt das Glas auf dem Tisch auf. */
export function playDrink() {
  if (!engine || !audible()) return;
  const { context, effects } = engine;
  const start = context.currentTime + 0.1;

  const tone = (at: number, from: number, to: number, level: number, duration: number) => {
    const oscillator = context.createOscillator();
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
    oscillator.connect(gain).connect(effects);
    oscillator.start(at);
    oscillator.stop(at + duration);
  };
  for (let i = 0; i < 4; i++) {
    const at = start + i * 0.36;
    tone(at, 210 + i * 12, 520 + i * 25, 0.4, 0.1);
    tone(at + 0.11, 330, 170, 0.28, 0.12);
  }
  const down = start + 1.75;
  tone(down, 160, 80, 0.5, 0.12);
  tone(down, 2350, 2330, 0.16, 0.35);
  tone(down, 3870, 3850, 0.08, 0.22);
}

/**
 * Lässt das Radio hier oder von unten laufen oder schaltet es aus. `warmUp`: Knacken, Sendersuche, dann leiert sich das Lied auf
 * Tempo. Sonst läuft es einfach schon.
 */
export async function setRadio(where: keyof typeof RADIO | 'off', warmUp = false) {
  if (!engine) return;
  const { context, effects, noise } = engine;
  if (where === 'off') {
    engine.radio?.gain.gain.setTargetAtTime(0, context.currentTime, 0.4);
    engine.radio = undefined;
    return;
  }
  const { level, cutoff, speed } = RADIO[where];
  if (engine.radio) {
    // Beim Einschalten läuft noch die Rampe, sie endet ohnehin auf `near`.
    if (where === 'near') return;
    engine.radio.where = where;
    const rate = engine.radio.source?.playbackRate;
    rate?.cancelScheduledValues(context.currentTime);
    rate?.setTargetAtTime(speed, context.currentTime, 0.5);
    engine.radio.gain.gain.cancelScheduledValues(context.currentTime);
    engine.radio.gain.gain.setTargetAtTime(level, context.currentTime, 0.4);
    engine.radio.walls.frequency.setTargetAtTime(cutoff, context.currentTime, 0.4);
    return;
  }

  const gain = context.createGain();
  gain.gain.value = 0;
  const walls = context.createBiquadFilter();
  walls.type = 'lowpass';
  walls.frequency.value = cutoff;
  gain.connect(walls).connect(engine.music);
  const radio: NonNullable<Engine['radio']> = { where, gain, walls };
  engine.radio = radio;
  const requested = context.currentTime;
  try {
    const buffer = await (engine.song ??= renderSong());
    // Inzwischen kann schon jemand weitergegangen sein.
    if (engine.radio !== radio) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    radio.source = source;
    // Gleichlaufschwankungen
    for (const [frequency, depth] of [
      [0.55, 0.007],
      [5.3, 0.0018],
    ]) {
      const wow = context.createOscillator();
      wow.frequency.value = frequency;
      const amount = context.createGain();
      amount.gain.value = depth;
      wow.connect(amount).connect(source.playbackRate);
      wow.start();
    }
    source.connect(gain);

    // Auch, wenn man während des Wartens schon weitergegangen ist.
    if (!warmUp || radio.where !== where) {
      source.playbackRate.value = RADIO[radio.where].speed;
      gain.gain.setTargetAtTime(RADIO[radio.where].level, context.currentTime, 0.4);
      source.start();
      return;
    }
    // Der Arm braucht einen Moment bis zum Knopf.
    const at = Math.max(context.currentTime, requested + 1.1);
    const click = context.createBufferSource();
    click.buffer = noise;
    const clickGain = context.createGain();
    clickGain.gain.setValueAtTime(0.5, at);
    clickGain.gain.exponentialRampToValueAtTime(0.001, at + 0.03);
    click.connect(clickGain).connect(effects);
    click.start(at);
    click.stop(at + 0.03);

    const tuning = context.createBufferSource();
    tuning.buffer = noise;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 3;
    band.frequency.setValueAtTime(700, at);
    band.frequency.linearRampToValueAtTime(2400, at + 0.5);
    band.frequency.linearRampToValueAtTime(1100, at + 1.1);
    const tuningGain = context.createGain();
    tuningGain.gain.setValueAtTime(0, at);
    tuningGain.gain.linearRampToValueAtTime(0.3, at + 0.15);
    tuningGain.gain.linearRampToValueAtTime(0, at + 1.4);
    tuning.connect(band).connect(tuningGain).connect(effects);
    tuning.start(at);
    tuning.stop(at + 1.4);

    gain.gain.setValueAtTime(0, at + 0.8);
    gain.gain.linearRampToValueAtTime(RADIO_LEVEL, at + 1.8);
    source.playbackRate.setValueAtTime(0.82, at + 0.8);
    source.playbackRate.linearRampToValueAtTime(1, at + 2);
    source.start(at + 0.8);
  } catch (error) {
    console.warn('Lied nicht erzeugt:', error);
  }
}

/** Zählt mit, damit eine spät geladene Zeile nicht über die nächste spricht. */
let voiceTurn = 0;

function loadVoice(target: Engine, url: string) {
  let buffer = target.lines.get(url);
  if (!buffer) {
    buffer = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => target.context.decodeAudioData(data));
    // Fehlgeschlagenes nicht merken, beim nächsten Mal neu versuchen.
    buffer.catch(() => target.lines.delete(url));
    target.lines.set(url, buffer);
  }
  return buffer;
}

/** Lädt Zeilen vorab, die gleich gebraucht werden. */
export function preloadVoices(urls: string[]) {
  if (!engine) return;
  for (const url of urls) loadVoice(engine, url).catch(() => {});
}

/** Kurzer, dichter Raumhall aus abklingendem Rauschen: Die Stimme im eigenen Kopf. */
function headReverb(target: Engine) {
  if (target.head) return target.head;
  const { context } = target;
  const length = Math.floor(context.sampleRate * 0.7);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  target.head = context.createConvolver();
  target.head.buffer = impulse;
  const wet = context.createGain();
  wet.gain.value = 0.35;
  target.head.connect(wet).connect(target.voices);
  return target.head;
}

/** Wind, Meer und Radio treten zurück, solange jemand spricht, und kommen danach wieder. */
function duck(target: Engine, speaking: boolean, at = target.context.currentTime) {
  const { context } = target;
  for (const [track, level, ducked] of [
    [target.music, MIX.music, DUCK.music],
    [target.calm, MIX.ambience, DUCK.ambience],
  ] as const) {
    // Ein noch nicht begonnenes Zurücktreten verwerfen, falls die Zeile abgebrochen wurde.
    track.gain.cancelScheduledValues(context.currentTime);
    track.gain.setTargetAtTime(speaking ? level * ducked : level, at, speaking ? 0.12 : 0.5);
  }
}

/** Bricht die laufende Zeile mit kurzem Ausblenden ab. */
export function stopVoice() {
  voiceTurn++;
  if (!engine?.voice) return;
  const { context } = engine;
  const { source, gain } = engine.voice;
  gain.gain.setTargetAtTime(0, context.currentTime, 0.03);
  source.stop(context.currentTime + 0.15);
  duck(engine, false);
  engine.voice = undefined;
}

/**
 * Spricht eine Zeile, nach `delay` Sekunden. Eine neue Zeile beendet die vorige.
 * `thought`: leise im Kopf, mit etwas Hall.
 */
export async function speak(url: string, { delay = 0, thought = false } = {}) {
  stopVoice();
  if (!engine) return;
  const target = engine;
  const turn = voiceTurn;
  try {
    const buffer = await loadVoice(target, url);
    if (turn !== voiceTurn || !audible()) return;
    const { context } = target;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    source.connect(gain).connect(target.voices);
    if (thought) gain.connect(headReverb(target));
    const at = context.currentTime + delay;
    duck(target, true, Math.max(context.currentTime, at - 0.25));
    source.start(at);
    source.onended = () => {
      if (target.voice?.source !== source) return;
      target.voice = undefined;
      duck(target, false);
    };
    target.voice = { source, gain };
  } catch (error) {
    console.warn('Stimme nicht geladen:', error);
  }
}

/** Langsame, schwere Schritte auf Holz. Zeiten in Sekunden ab jetzt, passend zum Bild. */
export function playSteps(times: number[]) {
  if (!engine || !audible()) return;
  const { context, effects, noise } = engine;
  times.forEach((time, i) => {
    const at = context.currentTime + time;
    // Wird nach oben hin leiser.
    const level = 0.7 - (0.45 * i) / times.length;
    const thud = context.createOscillator();
    thud.frequency.setValueAtTime(115 + (i % 2) * 12, at);
    thud.frequency.exponentialRampToValueAtTime(58, at + 0.1);
    const thudGain = context.createGain();
    thudGain.gain.setValueAtTime(0.6 * level, at);
    thudGain.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    thud.connect(thudGain).connect(effects);
    thud.start(at);
    thud.stop(at + 0.2);

    const sole = context.createBufferSource();
    sole.buffer = noise;
    const wood = context.createBiquadFilter();
    wood.type = 'bandpass';
    wood.frequency.value = 520 + (i % 3) * 90;
    wood.Q.value = 1.8;
    const soleGain = context.createGain();
    soleGain.gain.setValueAtTime(0.6 * level, at);
    soleGain.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
    sole.connect(wood).connect(soleGain).connect(effects);
    sole.start(at, i * 0.2);
    sole.stop(at + 0.09);
  });
}

/** Trippelnde Krallen auf Holz, manchmal ein Fiepen. */
export function playRat(seconds: number) {
  if (!engine || !audible()) return;
  const { context, effects, noise } = engine;
  const start = context.currentTime;
  for (let time = 0.15; time < seconds - 0.15; time += 0.055 + Math.random() * 0.05) {
    const at = start + time;
    const claw = context.createBufferSource();
    claw.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600 + Math.random() * 1600;
    filter.Q.value = 3;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.16 * Math.sin((Math.PI * time) / seconds), at);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + 0.025);
    claw.connect(filter).connect(gain).connect(effects);
    claw.start(at, Math.random() * 4);
    claw.stop(at + 0.03);
  }
  if (Math.random() < 0.5) {
    const at = start + seconds * (0.3 + Math.random() * 0.4);
    const squeak = context.createOscillator();
    squeak.frequency.setValueAtTime(2900, at);
    squeak.frequency.linearRampToValueAtTime(3700, at + 0.05);
    squeak.frequency.linearRampToValueAtTime(2700, at + 0.12);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.05, at + 0.02);
    gain.gain.linearRampToValueAtTime(0, at + 0.12);
    squeak.connect(gain).connect(effects);
    squeak.start(at);
    squeak.stop(at + 0.13);
  }
}

/** Kurzes Rauschen, aus dem Flügelschläge, Stoff und Feuerzeug entstehen. */
function puffOfNoise(
  delay: number,
  duration: number,
  frequency: number,
  q: number,
  level: number,
  attack = 0.004,
) {
  if (!engine) return;
  const { context, effects, noise } = engine;
  const at = context.currentTime + delay;
  const source = context.createBufferSource();
  source.buffer = noise;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0005, at);
  gain.gain.exponentialRampToValueAtTime(level, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0005, at + duration);
  source.connect(filter).connect(gain).connect(effects);
  source.start(at, Math.random() * 3);
  source.stop(at + duration);
}

/** Möwe stößt herab: Flügelschläge, beim Zugreifen ein Ruf. */
export function playGull() {
  if (!audible()) return;
  for (let i = 0; i < 16; i++) puffOfNoise(0.2 + i * 0.2, 0.16, 520, 0.8, 0.55, 0.05);
  setTimeout(() => playSample('gull', 0.6), 1300);
}

/** Ein Tropfen fällt in einen vollen Eimer. */
export function playDrip() {
  if (!engine || !audible()) return;
  const { context, effects } = engine;
  const at = context.currentTime + 0.02;
  const plop = context.createOscillator();
  plop.frequency.setValueAtTime(520, at);
  plop.frequency.exponentialRampToValueAtTime(1300, at + 0.07);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0005, at);
  gain.gain.exponentialRampToValueAtTime(0.22, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0005, at + 0.12);
  plop.connect(gain).connect(effects);
  plop.start(at);
  plop.stop(at + 0.14);
  puffOfNoise(0.02, 0.05, 3200, 2, 0.08);
}

/** Hand wühlt in der Jackentasche. */
export function playRustle() {
  if (!audible()) return;
  for (const at of [0.3, 0.52, 0.7, 1.0, 1.16, 1.45]) {
    puffOfNoise(at, 0.2, 2400 + Math.random() * 1400, 0.7, 0.6, 0.06);
  }
}

/** Zweimal klicken, beim zweiten Mal brennt es. Danach ein tiefer Zug. */
export function playLighter() {
  if (!audible()) return;
  for (const at of [0.25, 0.8]) {
    puffOfNoise(at, 0.07, 3600, 2, 2.2);
    puffOfNoise(at + 0.06, 0.03, 1900, 4, 2.4);
  }
  puffOfNoise(0.88, 0.5, 700, 0.6, 0.9, 0.05);
  puffOfNoise(1.5, 0.8, 1500, 0.9, 0.4, 0.4);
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
