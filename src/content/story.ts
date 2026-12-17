import type { Story } from '../game/types';
import { colors } from '../theme';

/** Gesetzt, sobald das Schaf seine Meinung gesagt hat. Schaltet die Tür frei. */
const SHEEP_DONE = 'sheepDone';

/** Gesetzt, wenn das Getränk auf Etage 1 getrunken ist. Ab dann verschwimmt die Sicht. */
export const DRANK = 'drank';

/** Auf Etage 1: Das Radio läuft, der Seefahrer an der Wand ist nach oben gegangen. */
export const RADIO_ON = 'radioOn';
export const CHAIR_EMPTY = 'chairEmpty';

/** So lange dauert der Weg vom Stuhl die Treppe hoch. */
export const CLIMB_MS = 12000;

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
          label: 'Bockhard das Schaf',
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
          dialogs: [
            { requires: DRANK, dialog: 'floor1.stairs.dizzy' },
            { dialog: 'floor1.stairs' },
          ],
        },
        {
          id: 'light',
          label: 'Licht am Ende der Treppe',
          rect: { x: 775, y: 365, width: 120, height: 170 },
          dialogs: [
            { requires: DRANK, dialog: 'floor1.stairs.dizzy' },
            { dialog: 'floor1.stairs' },
          ],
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
          id: 'chair',
          label: 'Leerer Stuhl',
          rect: { x: 300, y: 900, width: 150, height: 190 },
          dialogs: [{ dialog: 'floor1.chair' }],
        },
        {
          id: 'radio',
          label: 'Radio',
          rect: { x: 395, y: 752, width: 120, height: 112 },
          dialogs: [{ dialog: 'floor1.radio' }],
        },
        {
          id: 'sailorStairs',
          label: 'Seefahrer auf der Treppe',
          rect: { x: 705, y: 545, width: 150, height: 310 },
          dialogs: [{ dialog: 'floor1.sailorStairs' }],
        },
        {
          id: 'captain',
          label: 'Kapitän',
          rect: { x: 460, y: 870, width: 220, height: 420 },
          dialogs: [{ dialog: 'floor1.captain' }],
        },
        {
          id: 'drink',
          label: 'Getränk',
          rect: { x: 85, y: 1030, width: 160, height: 140 },
          dialogs: [
            { requires: DRANK, dialog: 'floor1.drink.empty' },
            { dialog: 'floor1.drink' },
          ],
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
        { speaker: 'narrator', text: 'Bockhard hat alles gesagt, was er sagen wollte.' },
      ],
    },

    'arrival.door.locked': {
      steps: [
        { speaker: 'thought', text: 'Gleich. Erst mal klären, was Bockhard von mir will.' },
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
        { speaker: 'captain', text: 'Moin. Da bist du ja.', effect: 'doorOpen' },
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
        {
          speaker: 'narrator',
          text: 'Dann hebt der an der Wand den Arm und schaltet ein Radio ein. Ein Liebeslied aus den Fünfzigern knistert los.',
          effect: 'radio',
          setFlag: RADIO_ON,
        },
        {
          speaker: 'thought',
          text: 'Krass, Oldies. Entweder ist das ironisch gemeint, oder die warten hier seit 1956 auf den Drop.',
        },
        {
          speaker: 'narrator',
          text: 'Der Seefahrer an der Wand steht auf und geht die Treppe hoch. Ganz langsam. Keiner sagt etwas.',
          effect: 'climb',
          setFlag: CHAIR_EMPTY,
          hold: CLIMB_MS,
        },
        {
          speaker: 'captain',
          text: 'Oben ist noch ’ne bessere Party. Aber trink doch erst mal was.',
        },
        {
          speaker: 'thought',
          text: 'Noch besser als hier? Stark. Aber wenn ich jetzt was trinke, merk ich ja gar nicht mehr, wie breit ich bin.',
        },
        { speaker: 'player', text: 'Ne danke, ich bleibe nüchtern.' },
      ],
    },
    'floor1.drink': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Ein volles Glas, genau auf Griffhöhe. Sonst hat hier niemand eins.',
        },
        { speaker: 'thought', text: 'Für mich? Voll aufmerksam.' },
      ],
      choices: [
        { label: 'Trinken', dialog: 'floor1.drink.take' },
        { label: 'Stehen lassen', dialog: 'floor1.drink.leave' },
      ],
    },
    'floor1.drink.take': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Du trinkst das Glas in einem Zug leer. Süß. Und darunter etwas, das nicht süß ist.',
          effect: 'drink',
        },
        {
          speaker: 'narrator',
          text: 'Der Kapitän nickt. Ganz langsam.',
          effect: 'drink',
        },
        { speaker: 'thought', text: 'Uiuiui. Das schiebt ja sanft von der Seite.', effect: 'drink' },
      ],
      setFlags: [DRANK],
    },
    'floor1.drink.leave': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Du lässt es stehen. Der Kapitän sieht auf das Glas. Dann auf dich.',
        },
        { speaker: 'thought', text: 'Nüchtern ist nüchtern.' },
      ],
    },
    'floor1.drink.empty': {
      steps: [
        { speaker: 'narrator', text: 'Das Glas ist leer. Am Boden klebt ein feiner, weißer Rest.' },
        { speaker: 'thought', text: 'Fruchtfleisch.' },
      ],
    },
    'floor1.captain': {
      steps: [
        { speaker: 'captain', text: 'Geh ruhig hoch. Die warten schon.' },
        {
          speaker: 'narrator',
          text: 'Er sieht zum Getränk. Dann zur Treppe. Dann wieder zum Getränk.',
        },
        { speaker: 'thought', text: 'Der hat seine Location echt im Griff.' },
      ],
    },
    'floor1.chair': {
      steps: [
        { speaker: 'narrator', text: 'Die Sitzfläche ist klatschnass. Draußen ist es trocken.' },
        { speaker: 'thought', text: 'Der hat einfach viel geschwitzt. Kenn ich.' },
      ],
    },
    'floor1.radio': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Das Lied endet und fängt sofort wieder von vorne an. Kein Moderator, keine Nachrichten.',
        },
        { speaker: 'thought', text: 'Endlich mal ein Sender ohne Werbung.' },
      ],
    },
    'floor1.sailorStairs': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Er sieht dich direkt an. Das macht er schon, seit du hier bist. Er blinzelt nicht.',
        },
        { speaker: 'thought', text: 'Endlich mal jemand, der richtig zuhört.' },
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
    'floor1.stairs.dizzy': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Eine Treppe führt nach oben, ins warme Licht. Die Stufen atmen ein bisschen.',
        },
      ],
      choices: [
        { label: 'Hochgehen', dialog: 'floor1.up' },
        { label: 'Noch kurz bleiben' },
      ],
    },
    'floor1.up': {
      steps: [
        { speaker: 'narrator', text: 'Du steigst an dem Seefahrer vorbei. Sein Blick geht mit. Unten steht jemand auf.' },
        { speaker: 'thought', text: 'Ah, die Stimmung lockert sich.' },
      ],
      goTo: 'floor2',
    },
  },
};
