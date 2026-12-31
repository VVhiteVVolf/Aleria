import saethwyr from '../../../Stammbäume/assets/data/published-families/haus-saethwyr.json' with { type: 'json' };
import gorwel from '../../../Stammbäume/assets/data/published-families/gorwel-1.json' with { type: 'json' };
import tymestl from '../../../Stammbäume/assets/data/published-families/tymestl.json' with { type: 'json' };
import macrell from '../../../Stammbäume/assets/data/published-families/haus-macrell.json' with { type: 'json' };

import { CELTIGERNS_WACHT_SERVICE_FAMILIES } from '../../../Stammbäume/assets/js/data/celtigerns-wacht-families/family-records.js';
import { ARIAN_SHIP_NAME } from './arians-schiff.mjs';

function post(family, worldPersonId, title, text) {
  const person = family.persons.find(item => item.worldPersonId === worldPersonId);
  if (!person?.portrait || !person.name) throw Error(`Fehlender Stammbaumeintrag an Bord: ${worldPersonId}`);
  const subtitle = person.name === 'Arian' ? 'Arian Saethwyr' : person.name;
  return { title, subtitle, portrait: `../Stammbäume/${person.portrait}`, text };
}

const vacant = (title, text) => ({ portrait: '', title, subtitle: 'VAKANT', text });
const captain = post(saethwyr.family, 'person--haus-saethwyr--arian-saethwyr', 'Schiffskapitänin',
  'Arian stimmt die Fahrt mit Anaraut Draig ab. An Bord entscheidet sie über Kurs, Manöver und den Einsatz der Mannschaft.');
const mates = [
  post(macrell.family, 'person--haus-macrell--nerys-macrell', 'Erster Maat',
    'Nerys vertritt Arian, teilt die Wachen ein und gibt die Befehle der Kapitänin an die Mannschaft weiter.'),
  post(tymestl.family, 'person--tymestl--person-a0ba4c7d', 'Zweiter Maat',
    'Gethin übernimmt die Ablösung und führt die ihm anvertraute Wache. Als Ritter unterstützt er Arian auch beim Schutz des Schiffs.')
];

// Saithyr is in the extended Penwaig tree, not in the older six-person family snapshot.
const penwaig = CELTIGERNS_WACHT_SERVICE_FAMILIES.find(family => family.houses.some(house => house.id === 'house-penwaig'));
const officers = [
  post(penwaig, 'person--haus-penwaig--planung-penwaig-rhydens-aeltester-sohn', 'Quartiermeister',
    'Saithyr prüft die Ladung, führt Buch über Wasser und Proviant und teilt die Vorräte für die Überfahrt ein.'),
  post(gorwel.family, 'person--gorwel-1--person-8487aaa7', 'Navigator',
    'Elidyr ist Ritter und Navigator. Er peilt die Küste, trägt den Kurs in die Karte ein und warnt die Kapitänin vor Untiefen.')
];

// Each slot must remain independently editable, even when the roles match.
function openRow(label, count, title, text) {
  return { label, nodes: Array.from({ length: count }, () => vacant(title, text)) };
}

const command = [
  { label: 'Kommando', nodes: [captain] },
  { label: 'Stellvertretung', nodes: mates },
  { label: 'Quartier und Navigation', nodes: officers },
  { label: 'Kurs und Seelsorge', nodes: [
    vacant('Steuermann', 'Hält den befohlenen Kurs und meldet jede Abweichung an die Wache.'),
    vacant('Schiffskaplan', 'Steht der Mannschaft bei Krankheit und Verlust zur Seite und leitet die Andachten an Bord.')
  ] },
  { label: 'Deck und Waffen', nodes: [
    vacant('Bootsmann', 'Leitet die Arbeiten an Segeln und Leinen und bereitet die Mannschaft auf das nächste Manöver vor.'),
    vacant('Waffenmeister', 'Prüft die Waffen und Schilde vor der Ausgabe und nimmt beschädigte Stücke zur Reparatur zurück.')
  ] },
  { label: 'Handwerk und Versorgung', nodes: [
    vacant('Schiffszimmermann', 'Prüft Rumpf, Deck und Masten und führt notwendige Reparaturen aus.'),
    vacant('Feldscher', 'Versorgt Kranke und Verwundete und meldet Ausfälle an die Wachführung.'),
    vacant('Schiffsmeier', 'Verwaltet die Schiffskasse und rechnet die Ausgaben im Hafen ab.'),
    vacant('Schiffsbarde', 'Gibt den Takt beim gemeinsamen Hieven vor und trägt die Lieder der Mannschaft weiter.')
  ] },
  { label: 'Ausguck', nodes: [
    vacant('Ausguck im Krähennest', 'Hält nach Segeln, Riffen und Land Ausschau und ruft die Peilung an Deck.')
  ] },
  { label: 'Segel und Bordwache', nodes: [
    vacant('Segelmeister', 'Prüft Tuch, Nähte und Tauwerk und leitet das Setzen und Bergen der Segel.'),
    vacant('Wachmeister', 'Teilt die Bordwache an den Zugängen ein und meldet Vorkommnisse dem diensthabenden Maat.')
  ] }
];
const defense = [
  openRow('Ritter zur See', 4, 'Ritter zur See', 'Führt die Verteidigung eines Decks und weist die Bewaffneten auf ihre Posten.'),
  openRow('Waffenknechte', 4, 'Waffenknecht zur See', 'Sichert den Zugang zum Schiff und unterstützt die Wache, wenn sich fremde Boote nähern.'),
  openRow('Knappen zur See', 4, 'Knappe zur See', 'Hält die Ausrüstung seines Ritters bereit und lernt den Wachdienst an Bord.'),
  openRow('Pagen zur See', 4, 'Page zur See', 'Überbringt Meldungen und lernt unter Anleitung die ersten Handgriffe des Borddienstes.')
];
const crew = [
  { label: 'Verwaltung', nodes: [
    vacant('Schreiber & Adjutant', 'Hält die Befehle der Kapitänin fest und verfasst ihre Meldungen an Anaraut.')
  ] },
  { label: 'Versorgung', nodes: [
    vacant('Schiffskoch', 'Bereitet die Mahlzeiten zu und stimmt den Bedarf mit dem Quartiermeister ab.'),
    vacant('Proviantmeister', 'Prüft die Fässer, lagert den Proviant und gibt die Tagesrationen an die Kombüse aus.')
  ] },
  openRow('Handwerk', 3, 'Seiler & Handwerker', 'Spleißt gerissene Leinen und setzt Tauwerk und Beschläge instand.'),
  openRow('Gehilfen', 2, 'Gehilfe', 'Reicht bei Reparaturen Werkzeug an und hält das Material an der Werkbank bereit.'),
  openRow('Altmatrosen', 3, 'Altmatrose', 'Leitet eine Arbeitsgruppe bei den Manövern und zeigt neuen Seeleuten die Handgriffe.'),
  openRow('Matrosen', 6, 'Matrose', 'Bedient Segel und Anker, hält Deckswache und hilft beim Aussetzen der Jolle.'),
  openRow('Schiffsjungen', 5, 'Schiffsjunge', 'Lernt unter Aufsicht das Aufschießen der Leinen und erledigt Botengänge zwischen den Decks.')
];

// Both entry points clone this page and supply their own stable thread key.
export const ARIAN_SHIP_PAGE = {
  schemaVersion: 1, hierarchyPage: true, pageTitle: 'Arians Schiffskommando', image: captain.portrait,
  hierarchy: {
    layoutMode: 'vertical', treeDisplayMode: 'tabs', portraitScale: 100, chartScale: 83, cardFontScale: 92,
    eyebrow: `Anarauts Gefolge · ${ARIAN_SHIP_NAME}`, organizationTitle: 'Arians Schiffskommando',
    centerLabel: 'Schiffskommando', subtitle: `${captain.subtitle} · Kapitänin`,
    emblem: `../Stammbäume/${saethwyr.family.document.emblem}`, sideImage: captain.portrait,
    motto: 'Im Dienst von Celtigerns Wacht',
    description: `Die Mannschaft der ${ARIAN_SHIP_NAME} gehört zu Anaraut Draigs Gefolge. Zur See führt Arian Saethwyr das Kommando. Die beiden Maate vertreten sie im Wachdienst.`,
    detailsTitle: 'Dienst an Bord',
    details: [captain, ...mates, ...officers].map(({ title, subtitle }) => ({ icon: '', label: title, value: subtitle })),
    chartTitle: 'Führung, Kämpfer und Besatzung',
    chartIntro: 'Nerys Macrell und Gethin Tymestl führen die Wachen. Saithyr Penwaig verwaltet die Vorräte, Elidyr Gorwel bestimmt die Position des Schiffs.',
    levels: command,
    trees: [
      { id: 'arian-command', parentTreeId: '', label: 'Führung', levels: command },
      { id: 'arian-defense', parentTreeId: '', label: 'Kämpfer', levels: defense },
      { id: 'arian-crew', parentTreeId: '', label: 'Besatzung', levels: crew }
    ],
    quoteLabel: 'Wahrspruch', quote: '', backLabel: 'Zurück zur Übersicht', printLabel: 'Akte drucken',
    footerNote: 'Für gemeinsame Einsätze stimmen Arian und Anaraut ab, wo die Mannschaft das Landgefolge aufnimmt und wieder absetzt.'
  }
};
