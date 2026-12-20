import { makeTownFamily } from './family-builder.js';
import { son, daughter, wife } from './generation-records.js';
import { gwynthorRevision } from './llynor-revision.js';

const siblings = [
  'abaelen',
  daughter('Avela', 1649, 'Buchbinderin', 1728,
    'Avela übernahm die Werkstatt ihrer Eltern in Gwynthor. Für ihren blinden Bruder kennzeichnete sie die Gebete mit Knoten im Leseband.'),
  son('Rhydwyn', 1653, 'Schwurritter', 1720,
    'Der jüngste der drei Geschwister fiel im Großen Krieg. Sein Name steht in dem Totenbuch, das seine Schwester Avela gebunden hat.')
];

const workshop = [
  ['Avela', son('Unbekannter Vater Perans', 1647, 'Schreiber', 1719,
    'Er heiratete in die Buchbinderei ein. Peran trug von Geburt an den Namen Llynor.'), [
    son('Peran', 1680, 'Buchbindermeister', null,
      'Peran führt die Werkstatt seiner Mutter in Gwynthor. Bei alten Büchern bewahrt er auch die losen Blätter mit den Namen früherer Besitzer auf.')
  ], 1677],
  ['Peran', daughter('Unbekannte Mutter Gwaedens', 1683, 'Schreiberin', null,
    'Sie führt die Schreibstube neben der Werkstatt und prüft mit ihrer Tochter Gwenyn die Abschriften.'), [
    son('Gwaeden', 1711, 'Buchbinder', null,
      'Gwaeden bindet die Gebetbücher für seinen Großonkel Abaelen. Die Knoten prüft er mit geschlossenen Augen.'),
    daughter('Gwenyn', 1717, 'Akolythin', null,
      'In der Großen Kathedrale der Neun unter Patriarch Gwalchgwyn Saethwyr übt sie das Vorlesen. Für die Fürbitten fragt sie die Familien, wie die Namen ihrer Toten ausgesprochen werden.')
  ], 1710],
  ['Gwaeden', wife(1710, 'Schreiberin'), [
    daughter('Fira', 1739, 'Tochter von Gwaeden', null,
      'Fira wächst bei ihren Eltern über der Buchbinderei in Gwynthor auf. Ihre Mutter hat ihren Namen in das Familienbuch eingetragen.')
  ], 1738]
];

const spiritualBranch = [
  ['Rhydwyn', wife(1657, 'Buchbinderin', 1733), [
    son('Kyran', 1686, 'Priester', null,
      'Seit dem Tod seiner Frau zieht Kyran seinen Sohn Maelan mit Hilfe seines Bruders auf. Zum Jahrestag des Kriegsendes verliest er in Gwynthor die Namen der Gefallenen.'),
    son('Helor', 1692, 'Schwurritter', null,
      'Als geistlicher Ritter begleitet Helor Priester auf Reisen. Vor dem jährlichen Gedenken trägt er mit Kyran die Namen der Gefallenen zusammen.')
  ], 1684],
  ['Kyran', wife(1689, 'Schreiberin', 1728), [
    son('Maelan', 1716, 'Akolyth', null,
      'Maelan versieht seinen Dienst beim Haus Draig in Gwynthor. Vor den Andachten legt er die Lesungen bereit. Sein Vater Kyran übt abends mit ihm den Vortrag.')
  ], 1715],
  ['Helor', wife(1694, 'Buchbinderin'), [
    son('Oenwyn', 1721, 'Akolyth', null,
      'Oenwyn lernt unter Patriarch Gwalchgwyn Saethwyr an der Kathedrale in Gwynthor. Gwenyn übt mit ihm die Antworten auf die Gebete. Er möchte später wie sein Vater Schwurritter werden.'),
    daughter('Nerin', 1726, 'Schreiblehrling', null,
      'Nerin lernt in der Schreibstube der Familie. Sie darf bereits beschädigte Namenslisten abschreiben. Die alte Fassung legt sie zur Prüfung daneben.')
  ], 1720]
];

const family = makeTownFamily('Llynor', 'Gwynthor', [
  [son('Abaelric', 1612, 'Buchbinder', 1692), daughter('Dynwen', 1616, 'Schreiberin', 1704), siblings, 1643],
  ...workshop, ...spiritualBranch
]);

const profile = family.extensions.houseBiographyModule;
const biography = {
  ...profile,
  stats: [['Familie', 'Llynor'], ['Stand', 'Geistliche Bürgerfamilie'], ['Stammsitz', 'Gwynthor'],
    ['Hauptzunft', 'Buchbinder und Schreiber']],
  house: {
    ...profile.house,
    biographyTitle: 'Buchbinderei und Schreibstube in Gwynthor',
    historyTitle: 'Die Geschwister Abaelen, Avela und Rhydwyn',
    worksTitle: 'Handwerk und geistlicher Dienst',
    connections: [
      { name: 'Haus Draig', image: '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-draig.png', imageFormat: 'square',
        detail: 'Kyrans Sohn Maelan lernt als Akolyth beim Haus Draig in Gwynthor.' },
      { name: 'Patriarch Gwalchgwyn Saethwyr', image: '../Stammbäume/assets/images/portraits/haus-saethwyr/gwalchgwyn-saethwyr.jpg',
        detail: 'Gwenyn und Oenwyn erhalten ihre Ausbildung an der Großen Kathedrale der Neun.' },
      { name: 'Caer Ysgellfor', image: '/AleriaAlmanach/assets/caer-ysgellfor/icons/burg.webp', imageFormat: 'square',
        detail: 'Abaelen lebt als Burgkaplan in Caer Ysgellfor. Seine Familie wohnt in Gwynthor.' }
    ],
    documents: [...profile.house.documents, { title: 'Große Kathedrale der Neun', icon: '../Religionen/assets/symbols/alerische-kirche.webp',
      text: 'Der geistliche Dienst in Gwynthor unter Patriarch Gwalchgwyn Saethwyr.',
      link: '../AleriaAlmanach/AleriaAlmanach.html?entry=gwynthor-kathedrale-der-neun' }]
  }
};

export const LLYNOR = gwynthorRevision(family, biography);
