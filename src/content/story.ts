import type { Story } from '../game/types';
import { colors } from '../theme';

/** Gesetzt, sobald das Schaf seine Meinung gesagt hat. Schaltet die Tür frei. */
const SHEEP_DONE = 'sheepDone';

export const story: Story = {
  start: 'arrival',

  scenes: {
    arrival: {
      kind: 'illustrated',
      title: 'Ankunft am Leuchtturm',
      intro: 'arrival.intro',
      hotspots: [
        {
          id: 'sheep',
          label: 'Schaf',
          rect: { x: 50, y: 985, width: 310, height: 290 },
          dialogs: [
            { requires: SHEEP_DONE, dialog: 'arrival.sheep.after' },
            { dialog: 'arrival.sheep' },
          ],
        },
        {
          id: 'door',
          label: 'Tür des Leuchtturms',
          rect: { x: 410, y: 860, width: 140, height: 190 },
          dialogs: [
            { requires: SHEEP_DONE, dialog: 'arrival.door' },
            { dialog: 'arrival.door.locked' },
          ],
        },
        {
          id: 'window',
          label: 'Erleuchtetes Fenster',
          rect: { x: 415, y: 530, width: 130, height: 130 },
          dialogs: [{ dialog: 'arrival.window' }],
        },
        {
          id: 'invitation',
          label: 'Einladung am Zaunpfahl',
          rect: { x: 640, y: 1060, width: 150, height: 150 },
          dialogs: [{ dialog: 'arrival.invitation' }],
        },
      ],
    },
    floor1: { kind: 'empty', title: 'Etage 1', color: colors.petrolDark, next: 'floor2' },
    floor2: { kind: 'empty', title: 'Etage 2', color: colors.petrol, next: 'floor3' },
    floor3: { kind: 'empty', title: 'Etage 3', color: colors.redDark, next: 'ending' },
    ending: { kind: 'empty', title: 'Ende', color: colors.night },
  },

  dialogs: {
    'arrival.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Texel, letztes Licht. Der Weg vom Parkplatz hat zehn Minuten gedauert. Oder zwei Stunden. Du bist wirklich sehr breit.',
        },
        {
          speaker: 'narrator',
          text: 'In deiner Tasche steckte eine Einladung: Party im Leuchtturm. Kein Absender.',
        },
        { speaker: 'thought', text: 'Irgendwer wollte mich dabeihaben. Voll lieb eigentlich.' },
        { speaker: 'sheep', text: 'Määäh.', effect: 'bleat' },
      ],
    },

    'arrival.sheep': {
      steps: [
        { speaker: 'sheep', text: 'Määäh.', effect: 'bleat' },
        {
          speaker: 'narrator',
          text: 'Das Schaf schaut dich an. Du schaust das Schaf an. Das geht schon eine ganze Weile so.',
        },
      ],
      choices: [
        { label: 'Joint anbieten', dialog: 'arrival.sheep.offer' },
        { label: 'Lieber selbst ziehen', dialog: 'arrival.sheep.keep' },
      ],
    },
    'arrival.sheep.offer': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Du hältst dem Schaf den Joint hin. Es schnuppert, sieht zum Leuchtturm und geht einen Schritt zurück.',
        },
        { speaker: 'sheep', text: 'Määäääh.', effect: 'longBleat' },
        { speaker: 'thought', text: 'Ich hab kein gutes Gefühl bei der Sache.' },
      ],
      setFlags: [SHEEP_DONE],
    },
    'arrival.sheep.keep': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Du ziehst. Lange. Das Schaf sieht dir dabei zu, als würde es sich dein Gesicht merken wollen.',
        },
        { speaker: 'sheep', text: 'Määäääh.', effect: 'longBleat' },
        { speaker: 'thought', text: 'Ich hab kein gutes Gefühl bei der Sache.' },
      ],
      setFlags: [SHEEP_DONE],
    },
    'arrival.sheep.after': {
      steps: [
        { speaker: 'narrator', text: 'Das Schaf hat alles gesagt, was es sagen wollte.' },
      ],
    },

    'arrival.door.locked': {
      steps: [
        { speaker: 'thought', text: 'Gleich. Erst mal klären, was das Schaf von mir will.' },
      ],
    },
    'arrival.door': {
      steps: [
        { speaker: 'narrator', text: 'Eine schwere Tür. Keine Klingel, keine Musik, kein Lachen.' },
      ],
      choices: [
        { label: 'Anklopfen', dialog: 'arrival.knock' },
        { label: 'Noch kurz draußen bleiben' },
      ],
    },
    'arrival.knock': {
      steps: [
        { speaker: 'narrator', text: 'Klopf. Klopf. Klopf.', effect: 'knock' },
        {
          speaker: 'narrator',
          text: 'Die Tür geht sofort auf. Dahinter steht niemand.',
          effect: 'doorOpen',
        },
        { speaker: 'thought', text: 'Automatiktür. Stark.', effect: 'doorOpen' },
        { speaker: 'narrator', text: 'Du gehst trotzdem hinein.', effect: 'doorOpen' },
      ],
      goTo: 'floor1',
    },

    'arrival.window': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Ein einziges Fenster leuchtet. Kurz steht jemand darin. Dann nicht mehr.',
        },
        { speaker: 'thought', text: 'Gemütlich.' },
      ],
    },
    'arrival.invitation': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Du hast die Einladung an den Zaunpfahl gesteckt, damit du beide Hände für den Joint frei hast.',
        },
        {
          speaker: 'narrator',
          text: '„Party im Leuchtturm. Heute Nacht. Ohne dich können wir nicht beginnen.“',
        },
        { speaker: 'thought', text: 'Ohne mich geht’s nicht. Endlich sieht das mal jemand.' },
      ],
    },
  },
};
