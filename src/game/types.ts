export type SceneId = 'arrival' | 'floor1' | 'floor2' | 'balcony' | 'floor3' | 'ending';

export type Speaker = 'narrator' | 'thought' | 'player' | 'sheep' | 'captain' | 'sailor' | 'butcher';

/** Kleine Inszenierung, die eine Szene zu einem Textschritt zeigen kann. */
export type Effect = 'bleat' | 'longBleat' | 'knock' | 'doorOpen' | 'doorSlam' | 'drink' | 'radio' | 'climb' | 'gull' | 'newJoint' | 'light' | 'dance' | 'gather' | 'blackout';

export interface Step {
  speaker: Speaker;
  text: string;
  effect?: Effect;
  /** Wird gesetzt, sobald der Schritt erscheint. */
  setFlag?: string;
  /** So lange lässt sich nicht weiterblättern, in Millisekunden. */
  hold?: number;
  /** Nur zu sehen, wenn der Merker gesetzt ist. Nie beim ersten Schritt. */
  requires?: string;
  /** Blättert nach `hold` von selbst weiter. */
  auto?: boolean;
}

export interface Choice {
  label: string;
  /** Folgedialog. Ohne Angabe schließt sich das Textfeld. */
  dialog?: string;
}

export interface Dialog {
  steps: Step[];
  /** Erscheinen beim letzten Schritt. Schließt `setFlags` und `goTo` aus. */
  choices?: Choice[];
  /** Werden gesetzt, wenn der Dialog zu Ende gelesen ist. */
  setFlags?: string[];
  goTo?: SceneId;
}

export interface Hotspot {
  id: string;
  label: string;
  rect: { x: number; y: number; width: number; height: number };
  /** Nur da, wenn der Merker gesetzt ist. */
  requires?: string;
  /** Der erste Eintrag, dessen Bedingung erfüllt ist, gewinnt. */
  dialogs: { requires?: string; dialog: string }[];
}

export interface IllustratedScene {
  kind: 'illustrated';
  title: string;
  /** Nur beim ersten Betreten. */
  intro: string;
  /** Startet von selbst, wenn so lange kein Dialog offen war. Nur, bis der Merker gesetzt ist. */
  timed?: { after: number; requires?: string; unless: string; dialog: string };
  hotspots: Hotspot[];
  /** Letzte Szene: Nach dem Lesen gibt es nur noch den Neustart. */
  final?: boolean;
}

export interface EmptyScene {
  kind: 'empty';
  title: string;
  color: string;
  /** Ohne Nachfolger endet das Spiel hier. */
  next?: SceneId;
}

export type Scene = IllustratedScene | EmptyScene;

export interface Story {
  start: SceneId;
  scenes: Record<SceneId, Scene>;
  dialogs: Record<string, Dialog>;
}

export interface GameState {
  sceneId: SceneId;
  flags: string[];
  dialog: { id: string; step: number } | null;
}

export type GameAction =
  | { type: 'newGame' }
  | { type: 'load'; state: GameState }
  | { type: 'tapHotspot'; hotspotId: string }
  | { type: 'advance' }
  | { type: 'choose'; index: number }
  | { type: 'nextScene' }
  | { type: 'timeUp' }
  /** Nur für das Entwicklermenü. */
  | { type: 'jumpTo'; sceneId: SceneId };
