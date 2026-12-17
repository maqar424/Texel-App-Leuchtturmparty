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
    floor1: {
      kind: 'illustrated',
      title: 'Etage 1: Eingangsbereich',
      intro: 'floor1.intro',
      hotspots: [
        {
          id: 'stairs',
          label: 'Treppe nach oben',
          rect: { x: 690, y: 862, width: 200, height: 230 },
          dialogs: [{ dialog: 'floor1.stairs' }],
        },
        {
          id: 'light',
          label: 'Licht am Ende der Treppe',
          rect: { x: 775, y: 365, width: 120, height: 170 },
          dialogs: [{ dialog: 'floor1.stairs' }],
        },
        {
          id: 'door',
          label: 'Eingangstür',
          rect: { x: 70, y: 590, width: 190, height: 430 },
          dialogs: [{ dialog: 'floor1.door' }],
        },
        {
          id: 'decoration',
          label: 'Luftballons und Girlande',
          rect: { x: 275, y: 470, width: 340, height: 280 },
          dialogs: [{ dialog: 'floor1.decoration' }],
        },
        {
          id: 'sailorWall',
          label: 'Seefahrer an der Wand',
          rect: { x: 300, y: 770, width: 150, height: 315 },
          dialogs: [{ dialog: 'floor1.sailorWall' }],
        },
        {
          id: 'sailorStairs',
          label: 'Seefahrer auf der Treppe',
          rect: { x: 705, y: 545, width: 150, height: 310 },
          dialogs: [{ dialog: 'floor1.sailorStairs' }],
        },
        {
          id: 'sailorBarrel',
          label: 'Seefahrer auf dem Fass',
          rect: { x: 460, y: 790, width: 220, height: 500 },
          dialogs: [{ dialog: 'floor1.sailorBarrel' }],
        },
        {
          id: 'drink',
          label: 'Getränk',
          rect: { x: 85, y: 1030, width: 160, height: 140 },
          dialogs: [{ dialog: 'floor1.drink' }],
        },
      ],
    },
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

    'floor1.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Es riecht nach Salz und nassem Hund. Drei Seefahrer sitzen im Raum verteilt, jeder so, als wären die anderen nicht da.',
          effect: 'doorOpen',
        },
        {
          speaker: 'narrator',
          text: 'Zwei Luftballons. Eine Girlande. Keine Musik.',
          effect: 'doorOpen',
        },
        { speaker: 'sailor', text: 'Moin. Da bist du ja.', effect: 'doorOpen' },
        {
          speaker: 'thought',
          text: 'Ohje, hier kifft ja niemand … wo bin ich hier bloß gelandet?',
          effect: 'doorOpen',
        },
        {
          speaker: 'player',
          text: 'Moin. Sagt mal … ist der Turm innen auch rund? Oder bin ich das?',
          effect: 'doorOpen',
        },
        {
          speaker: 'narrator',
          text: 'RUMMS. Hinter dir fällt die Tür ins Schloss.',
          effect: 'doorSlam',
        },
        { speaker: 'narrator', text: 'Von den drei Seefahrern zuckt keiner.' },
      ],
    },
    'floor1.drink': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Ein volles Glas, genau auf Griffhöhe. Sonst hat hier niemand eins.',
        },
        { speaker: 'thought', text: 'Voll aufmerksam. Aber erst mal den hier zu Ende.' },
      ],
    },
    'floor1.sailorBarrel': {
      steps: [
        { speaker: 'sailor', text: 'Setz dich ruhig. Dauert noch.' },
        { speaker: 'narrator', text: 'Er blinzelt sehr selten. Einen freien Stuhl gibt es nicht.' },
        { speaker: 'thought', text: 'Gute Gastgeber. Kleines Möbelproblem.' },
      ],
    },
    'floor1.sailorWall': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Er sitzt mit dem Gesicht zur Wand. Sein Mantel tropft, obwohl es draußen trocken ist.',
        },
        { speaker: 'thought', text: 'Der hat einfach gerade so einen Moment. Kenn ich.' },
      ],
    },
    'floor1.sailorStairs': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Seine Augen sind zu. Die Lippen bewegen sich, als würde er leise zählen.',
        },
        { speaker: 'thought', text: 'Ich komm da auch immer raus.' },
      ],
    },
    'floor1.decoration': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Zwei Luftballons, einer davon hat aufgegeben. Die Girlande hängt nur noch an einer Seite richtig.',
        },
        { speaker: 'thought', text: 'Da hat sich jemand Mühe gegeben. Irgendwann mal.' },
      ],
    },
    'floor1.door': {
      steps: [
        { speaker: 'narrator', text: 'Auf der Innenseite hat die Tür keine Klinke.' },
        { speaker: 'thought', text: 'Modern.' },
      ],
    },
    'floor1.stairs': {
      steps: [
        { speaker: 'narrator', text: 'Eine Treppe führt nach oben. Von dort kommt warmes Licht, aber kein Laut.' },
      ],
      choices: [
        { label: 'Hochgehen', dialog: 'floor1.up' },
        { label: 'Noch kurz bleiben' },
      ],
    },
    'floor1.up': {
      steps: [
        { speaker: 'narrator', text: 'Du steigst an dem Seefahrer vorbei. Hinter dir steht jemand auf.' },
        { speaker: 'thought', text: 'Ah, die Stimmung lockert sich.' },
      ],
      goTo: 'floor2',
    },
  },
};
