import type { Story } from '../game/types';
import { GATHER_MS } from '../scenes/gather';
import { colors } from '../theme';

/** Gesetzt, sobald das Schaf seine Meinung gesagt hat. Schaltet die Tür frei. */
const SHEEP_DONE = 'sheepDone';

/** Gesetzt, wenn das Getränk auf Etage 1 getrunken ist. Ab dann verschwimmt die Sicht. */
export const DRANK = 'drank';

/** Auf Etage 1: Das Radio läuft, der Seefahrer an der Wand ist nach oben gegangen. */
export const RADIO_ON = 'radioOn';
export const CHAIR_EMPTY = 'chairEmpty';

/** Auf dem Balkon: Möwe hat den Joint, neuer Joint ist aus der Tasche, neuer Joint brennt. */
export const JOINT_STOLEN = 'jointStolen';
export const JOINT_FETCHED = 'jointFetched';
export const JOINT_LIT = 'jointLit';
/** Der Kapitän ist auf Etage 2 aufgetaucht, du hast mit dem Tänzer getanzt. */
export const CAPTAIN_HERE = 'captainHere';
export const DANCED = 'danced';

/** So lange dauert der Weg vom Stuhl die Treppe hoch. */
export const CLIMB_MS = 12000;
/** Dauer von Möwenraub, Griff in die Tasche und Anzünden. */
export const GULL_MS = 3600;
export const FETCH_MS = 2600;
export const LIGHT_MS = 2400;
/** So lange tanzt du mit. */
export const DANCE_MS = 4400;
/** Bockhard hat das letzte Wort. */
export const THE_END = 'theEnd';
/** Die Seefahrer stehen ums Kreuz. */
export const GATHERED = 'gathered';
/** Ab hier zieht sich das Bild im Ende langsam auf. */
export const REVEALED = 'revealed';
export const ZOOM_MS = 9000;
/** So lange bleibt es zwischen Etage 3 und dem Ende dunkel. */
export const BLACKOUT_MS = 3000;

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
    floor2: {
      kind: 'illustrated',
      title: 'Etage 2: Tanzfläche',
      intro: 'floor2.intro',
      // Zurück vom Balkon wartet schon der Kapitän.
      timed: { after: 900, requires: JOINT_LIT, unless: CAPTAIN_HERE, dialog: 'floor2.captain' },
      hotspots: [
        {
          id: 'stairsDown',
          label: 'Treppe nach unten',
          rect: { x: 5, y: 1080, width: 205, height: 220 },
          dialogs: [{ dialog: 'floor2.stairs' }],
        },
        {
          id: 'trophy',
          label: 'Schafskopf an der Wand',
          rect: { x: 35, y: 505, width: 170, height: 350 },
          dialogs: [{ dialog: 'floor2.trophy' }],
        },
        {
          id: 'discoBall',
          label: 'Diskokugel',
          rect: { x: 230, y: 285, width: 200, height: 200 },
          dialogs: [
            { requires: DRANK, dialog: 'floor2.ball.dizzy' },
            { dialog: 'floor2.ball' },
          ],
        },
        {
          id: 'dancer',
          label: 'Tanzender Seefahrer',
          rect: { x: 225, y: 770, width: 210, height: 420 },
          dialogs: [
            { requires: DANCED, dialog: 'floor2.dancer.after' },
            { dialog: 'floor2.dancer' },
          ],
        },
        {
          id: 'ladder',
          label: 'Leiter nach oben',
          rect: { x: 465, y: 190, width: 125, height: 800 },
          dialogs: [
            { requires: DANCED, dialog: 'floor2.ladder' },
            { requires: CAPTAIN_HERE, dialog: 'floor2.ladder.dance' },
            { dialog: 'floor2.ladder.later' },
          ],
        },
        {
          id: 'balconyDoor',
          label: 'Tür zum Balkon',
          rect: { x: 670, y: 590, width: 210, height: 450 },
          dialogs: [
            { requires: JOINT_LIT, dialog: 'floor2.balcony.again' },
            { dialog: 'floor2.balcony' },
          ],
        },
        {
          id: 'captain',
          label: 'Kapitän',
          requires: CAPTAIN_HERE,
          rect: { x: 595, y: 850, width: 210, height: 400 },
          dialogs: [{ dialog: 'floor2.captain.again' }],
        },
      ],
    },
    balcony: {
      kind: 'illustrated',
      title: 'Etage 2: Balkon',
      intro: 'balcony.intro',
      timed: { after: 3000, unless: JOINT_STOLEN, dialog: 'balcony.gull' },
      hotspots: [
        {
          id: 'inside',
          label: 'Zurück nach drinnen',
          rect: { x: 5, y: 560, width: 120, height: 740 },
          dialogs: [
            { requires: CAPTAIN_HERE, dialog: 'balcony.inside.again' },
            { requires: JOINT_LIT, dialog: 'balcony.inside' },
            { dialog: 'balcony.inside.later' },
          ],
        },
        {
          id: 'moon',
          label: 'Mond',
          rect: { x: 330, y: 260, width: 320, height: 320 },
          dialogs: [{ dialog: 'balcony.moon' }],
        },
        {
          id: 'sheep',
          label: 'Bockhard das Schaf',
          rect: { x: 240, y: 925, width: 180, height: 165 },
          dialogs: [{ dialog: 'balcony.sheep' }],
        },
        {
          id: 'railing',
          label: 'Kerben im Geländer',
          rect: { x: 585, y: 1115, width: 180, height: 130 },
          dialogs: [{ dialog: 'balcony.railing' }],
        },
      ],
    },
    floor3: {
      kind: 'illustrated',
      title: 'Etage 3: Die bessere Party',
      intro: 'floor3.intro',
      hotspots: [
        {
          id: 'hatch',
          label: 'Luke nach unten',
          rect: { x: 55, y: 1225, width: 250, height: 120 },
          dialogs: [{ dialog: 'floor3.hatch' }],
        },
        {
          id: 'cross',
          label: 'Holzkreuz',
          rect: { x: 215, y: 530, width: 440, height: 190 },
          dialogs: [{ dialog: 'floor3.cross' }],
        },
        {
          id: 'body',
          label: 'Schaf ohne Kopf',
          rect: { x: 320, y: 735, width: 220, height: 340 },
          dialogs: [{ dialog: 'floor3.body' }],
        },
        {
          id: 'bucket',
          label: 'Eimer',
          rect: { x: 365, y: 1150, width: 130, height: 130 },
          dialogs: [{ dialog: 'floor3.bucket' }],
        },
        {
          id: 'butcher',
          label: 'Seemann mit roten Händen',
          rect: { x: 640, y: 830, width: 220, height: 440 },
          dialogs: [{ dialog: 'floor3.butcher' }],
        },
      ],
    },
    ending: {
      kind: 'illustrated',
      title: 'Ende',
      intro: 'ending.intro',
      final: true,
      hotspots: [],
    },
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
        { speaker: 'narrator', text: 'Eine Treppe führt nach oben. Von dort kommt warmes Licht und dasselbe Lied, nur etwas schneller.' },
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
          text: 'Eine Treppe führt nach oben, ins warme Licht. Von dort kommt dasselbe Lied, nur etwas schneller. Die Stufen atmen ein bisschen.',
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

    'floor2.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Eine Diskokugel dreht sich, sehr langsam. Ein einziger Scheinwerfer strahlt sie an, immer gleich.',
        },
        {
          speaker: 'narrator',
          text: 'Darunter tanzt der Seefahrer, der vorhin hochgegangen ist. Arm hoch. Pause. Arm runter. Pause.',
        },
        { speaker: 'thought', text: 'Der hat seinen eigenen Style. Voll bei sich.' },
        { speaker: 'thought', text: 'Puh. Ich muss mal raus, ’n bisschen frische Luft schnappen.' },
      ],
    },
    'floor2.dancer': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Er tanzt genau auf der Stelle. Unter seinen Stiefeln sind die Dielen schon ganz dünn.',
        },
        { speaker: 'thought', text: 'Der übt. Respekt.' },
      ],
    },
    'floor2.captain': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Der Kapitän sitzt auf seinem Fass. Niemand hat ihn kommen hören.',
          setFlag: CAPTAIN_HERE,
        },
        { speaker: 'captain', text: 'Frische Luft geschnappt? Gut. Dann wird jetzt getanzt.' },
        { speaker: 'thought', text: 'Oh. Ich werde aufgefordert.' },
      ],
      choices: [
        { label: 'Mittanzen', dialog: 'floor2.dance' },
        { label: 'Lieber nicht', dialog: 'floor2.refuse' },
      ],
    },
    'floor2.refuse': {
      steps: [
        { speaker: 'captain', text: 'Das war keine Frage. Hier oben tanzt jeder.' },
        { speaker: 'thought', text: 'Na gut. Tradition ist Tradition.' },
      ],
      choices: [{ label: 'Mittanzen', dialog: 'floor2.dance' }],
    },
    'floor2.dance': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Arm hoch. Pause. Arm runter. Pause. Du machst es dem Tänzer nach. Der Kapitän zählt leise mit.',
          effect: 'dance',
          setFlag: DANCED,
          hold: DANCE_MS,
        },
        { speaker: 'captain', text: 'Jetzt bist du fast einer von uns. Die Leiter rauf.' },
        { speaker: 'thought', text: 'Fast einer von denen. Die mögen mich echt.' },
      ],
    },
    'floor2.captain.again': {
      steps: [
        { speaker: 'captain', text: 'Die Leiter rauf. Oben wartet man schon auf dich.' },
        { speaker: 'thought', text: 'Die warten auf mich. Wie aufmerksam.' },
      ],
    },
    'floor2.dancer.after': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Er tanzt wieder für sich. Ab und zu dreht er den Kopf und prüft, ob du noch da bist.',
        },
        { speaker: 'thought', text: 'Tanzpartner fürs Leben.' },
      ],
    },
    'floor2.trophy': {
      steps: [
        {
          speaker: 'narrator',
          text: 'An der Wand hängt ein Schafskopf. Darunter ist etwas Dunkles heruntergelaufen. Es glänzt noch.',
        },
        { speaker: 'thought', text: 'Sieht aus wie Bockhard. Bestimmt ’n Fanartikel.' },
        { speaker: 'thought', text: 'Da hat wer gekleckert. Kann passieren, ist ja ’ne Party.' },
      ],
    },
    'floor2.ball': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Hundert kleine Spiegel. In jedem stehst du, ganz allein in der Mitte.',
        },
        { speaker: 'thought', text: 'Mega viel Platz zum Tanzen.' },
      ],
    },
    'floor2.ball.dizzy': {
      steps: [
        { speaker: 'narrator', text: 'Hundert kleine Spiegel. In jedem stehst du. In einem winkst du.' },
        { speaker: 'thought', text: 'Nett von mir.' },
      ],
    },
    'floor2.stairs': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Von unten kommt leise das Lied. Es sind mehr Stufen als vorhin.',
        },
        { speaker: 'thought', text: 'Runter geht immer. Später.' },
      ],
    },
    'floor2.ladder.later': {
      steps: [
        {
          speaker: 'thought',
          text: 'Erst mal frische Luft. Leitern und Kreislauf sind keine Freunde.',
        },
      ],
    },
    'floor2.ladder.dance': {
      steps: [{ speaker: 'captain', text: 'Erst wird getanzt.' }],
    },
    'floor2.ladder': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Eine Leiter führt zu einer Luke in der Decke. Durch den Spalt fällt Licht.',
        },
      ],
      choices: [
        { label: 'Hochklettern', dialog: 'floor2.up' },
        { label: 'Noch kurz bleiben' },
      ],
    },
    'floor2.up': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Die Sprossen sind warm, als wären schon sehr viele Hände daran gewesen.',
        },
        { speaker: 'thought', text: 'Leiterheizung. Die haben hier echt an alles gedacht.' },
      ],
      goTo: 'floor3',
    },
    'floor2.balcony': {
      steps: [{ speaker: 'narrator', text: 'Die Tür klemmt kurz. Dann riecht es nach Meer.' }],
      goTo: 'balcony',
    },
    'floor2.balcony.again': {
      steps: [{ speaker: 'thought', text: 'Einmal Mond geht noch.' }],
      goTo: 'balcony',
    },

    'floor3.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Oben ist es still. Das Lied ist weg. Nur ein paar Kerzen knistern, und irgendwo tropft es.',
        },
        {
          speaker: 'narrator',
          text: 'Mitten im Raum steht ein großes Holzkreuz, schräg wie ein X. Darauf ist ein Schaf festgeschnallt. Es hat keinen Kopf.',
        },
        { speaker: 'thought', text: 'Ach! Da ist ja der Rest vom Fanartikel. Ordnung muss sein.' },
        {
          speaker: 'narrator',
          text: 'Daneben steht ein Seemann. Seine Hände sind rot bis zu den Handgelenken.',
        },
        { speaker: 'butcher', text: 'Schön, dass du hochgefunden hast.' },
        { speaker: 'thought', text: 'Der hat bestimmt gemalt. Kunstprojekt. Würd ich auch gern mal.' },
        { speaker: 'thought', text: 'Die Kerzen ziehen so schöne Schlieren.', requires: DRANK },
      ],
    },
    'floor3.cross': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Dicke Balken, an jedem Ende ein Lederriemen. Die Schnallen sind blank gerieben, als würden sie oft benutzt.',
        },
        { speaker: 'thought', text: 'Solide gebaut. Da hält auch was Großes drauf.' },
      ],
    },
    'floor3.body': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Das Fell ist sauber gekämmt. Nur am Hals hört es einfach auf.',
        },
        { speaker: 'thought', text: 'Zum Glück nicht Bockhard. Der steht ja unten und guckt.' },
      ],
    },
    'floor3.bucket': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Ein Holzeimer, fast voll. Alle paar Sekunden fällt ein Tropfen hinein.',
        },
        { speaker: 'thought', text: 'Beruhigendes Geräusch. Wie so ’n Zimmerbrunnen.' },
      ],
    },
    'floor3.hatch': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Unten dreht sich die Kugel. Von hier oben sieht der Tänzer ganz klein aus.',
        },
        { speaker: 'thought', text: 'Runter kann ich ja immer noch.' },
      ],
    },
    'floor3.butcher': {
      steps: [
        { speaker: 'butcher', text: 'Hände waschen lohnt sich noch nicht.' },
        { speaker: 'thought', text: 'Stimmt. Wasser sparen. Der denkt an die Umwelt.' },
      ],
      choices: [
        { label: 'Fragen, wann die Party anfängt', dialog: 'floor3.when' },
        { label: 'Lieber nichts sagen' },
      ],
    },
    'floor3.when': {
      steps: [
        { speaker: 'butcher', text: 'Gleich. Wir warten nur noch auf die anderen.' },
        {
          speaker: 'narrator',
          text: 'Unter dir knarrt die Leiter. Einer nach dem anderen kommen die Seefahrer herauf. Jeder weiß, wo er hin muss.',
          effect: 'gather',
          setFlag: GATHERED,
          hold: GATHER_MS,
        },
        { speaker: 'thought', text: 'Wie eingespielt die sind. Für mich steigen die extra hoch.' },
        { speaker: 'narrator', text: '…', effect: 'blackout', hold: BLACKOUT_MS, auto: true },
      ],
      goTo: 'ending',
    },
    'ending.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Von außen leuchtet die Kuppel des Leuchtturms. Dahinter steht der Mond, rund und ruhig.',
        },
        {
          speaker: 'narrator',
          text: 'Hinter den Scheiben sitzen die Seefahrer im Kreis. Glut wandert von Hand zu Hand. Jetzt kiffen sie doch.',
          setFlag: REVEALED,
          hold: ZOOM_MS,
        },
        {
          speaker: 'narrator',
          text: 'Außen am Turm hängt das Kreuz. Das Schaf darauf hat wieder einen Kopf. Deinen.',
        },
        {
          speaker: 'narrator',
          text: 'Im Mundwinkel steckt noch ein Joint und glimmt. Du siehst sehr entspannt aus.',
        },
        {
          speaker: 'narrator',
          text: 'Du hast das Glas ausgetrunken. Das hat es leichter gemacht.',
          requires: DRANK,
        },
        { speaker: 'captain', text: 'Auf ein gutes Jahr, Texel.' },
        { speaker: 'sheep', text: 'Määäääääh!', effect: 'longBleat', setFlag: THE_END },
      ],
    },
    'balcony.intro': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Über dem Meer steht groß der Mond. Für einen Moment ist alles einfach nur schön.',
        },
        { speaker: 'thought', text: 'Aaah. Frische Luft.' },
      ],
    },
    'balcony.gull': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Eine Möwe! Sie nimmt dir den Joint aus der Hand, als hättest du ihn ihr angeboten.',
          effect: 'gull',
          setFlag: JOINT_STOLEN,
          hold: GULL_MS,
        },
        { speaker: 'thought', text: 'Ey! … Na gut. Die hatte bestimmt auch ’nen langen Tag.' },
        {
          speaker: 'thought',
          text: 'Moment. Bin ich jetzt etwa wirklich nüchtern? So hatte ich das nicht gemeint.',
        },
        {
          speaker: 'narrator',
          text: 'Du greifst in die Tasche. Da ist noch einer. Da ist immer noch einer.',
          effect: 'newJoint',
          setFlag: JOINT_FETCHED,
          hold: FETCH_MS,
        },
        {
          speaker: 'narrator',
          text: 'Klick. Klick. Brennt.',
          effect: 'light',
          setFlag: JOINT_LIT,
          hold: LIGHT_MS,
        },
        { speaker: 'thought', text: 'So. Jetzt bin ich bereit, wieder reinzugehen.' },
      ],
    },
    'balcony.sheep': {
      steps: [
        { speaker: 'sheep', text: 'Määäääh!', effect: 'longBleat' },
        {
          speaker: 'narrator',
          text: 'Ganz unten am Strand steht Bockhard. Er schaut genau zu dir hoch.',
        },
        { speaker: 'thought', text: 'Ich dich auch, Bockhard.' },
      ],
    },
    'balcony.moon': {
      steps: [
        { speaker: 'narrator', text: 'Voll, rund und sehr nah. Das Meer darunter ist ungewöhnlich still.' },
        { speaker: 'thought', text: 'Der ist auch voll. Wir verstehen uns.' },
      ],
    },
    'balcony.railing': {
      steps: [
        {
          speaker: 'narrator',
          text: 'Jemand hat Kerben ins Geländer geritzt, ordentlich nebeneinander. Die letzte ist noch ganz hell.',
        },
        { speaker: 'thought', text: 'Schön, wenn Leute noch was mit den Händen machen.' },
      ],
    },
    'balcony.inside.later': {
      steps: [{ speaker: 'thought', text: 'Noch kurz. Die Luft ist hier so schön luftig.' }],
    },
    'balcony.inside': {
      steps: [{ speaker: 'narrator', text: 'Drinnen dreht sich die Kugel. Und jemand ist dazugekommen.' }],
      goTo: 'floor2',
    },
    'balcony.inside.again': {
      steps: [{ speaker: 'narrator', text: 'Drinnen dreht sich die Kugel. Der Kapitän sieht zur Leiter.' }],
      goTo: 'floor2',
    },
  },
};
