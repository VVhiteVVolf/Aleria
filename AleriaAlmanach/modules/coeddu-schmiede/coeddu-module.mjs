import { GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import { buildCoedduGuildBiography, buildMaelyrBiography } from './coeddu-biographies.mjs';
import { buildCoedduHierarchy } from './coeddu-hierarchy.mjs';
import { buildCoedduServices } from './coeddu-services.mjs';
import { COEDDU_FORGE_ID, COEDDU_FORGE_TITLE, COEDDU_SIGN, COEDDU_STAFF, coedduForgePerson, coedduSceneIllustration } from './coeddu-people.mjs';

const section = Object.freeze({ tab: 'Völker & Kulturen', path: GWYNTHOR_CITY_PATH });
const sceneDefinitions = [
  ['empfang-und-abnahme', 'Auftragsannahme und Anprobe', ['rhydian', 'perdin', 'maelyr'],
    'Auf dem Tresen liegt eine Griffelplatte. Rhydian erkundigt sich, ob jemand ein Schwert zur Prüfung bringt oder wegen einer Bestellung vorsprechen will. Hinter dem Vorhang wartet Perdin auf die nächste Anprobe.',
    'Ein Auftraggeber kann die Art der Arbeit, den vorgesehenen Träger und einen möglichen Termin besprechen.'],
  ['schmiedewerkstatt', 'An den Werkbänken', ['maelyr', 'ellwen', 'cyrban', 'saireth', 'helygeth'],
    'Maelyr lässt eine Arbeit beiseitelegen, als sich die Tür öffnet. Ellwen nimmt die nächsten Schwerter zur Abnahme heraus. Cyrban, Saireth und Helygeth warten mit den vorbereiteten Stücken für die nächste Anprobe.',
    'Ein Träger kann zur Zwischenanprobe kommen oder eine offene Frage zur Abnahme mit der Werkstatt klären.'],
  ['kontor-und-ausgabe', 'Kontor und Ausgabe', ['rhydian', 'thalor', 'perdin'],
    'Neben der Ausgabetür liegen zwei getrennte Bündel von Bestellzetteln. Thalor vergleicht den Abholvermerk mit der Liste für den regulären Draig-Dienst. Rhydian hält die gesonderte Gardequittung für eine andere Übergabe bereit.',
    'Eine bestellte Arbeit kann begutachtet, beanstandet oder gegen Quittung übergeben werden.']
];

function buildScenes() {
  return sceneDefinitions.map(([key, title, cast, intro, hint]) => ({
    pageTitle: title, commentThreadKey: `coeddu-szene-${key}`, sessionPage: true,
    ...coedduSceneIllustration(key), sessionCast: cast.map(key => coedduForgePerson(key).worldPersonId),
    sessionLocation: `${COEDDU_FORGE_TITLE} · ${title}`, sessionIntro: `<p>${intro}</p>`,
    sessionHint: hint, sessionEmptyTitle: 'Die Werkstatt erwartet ihren nächsten Auftrag',
    sessionEmptyText: 'Die Begegnung kann mit dem nächsten Besuch beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  }));
}

export function buildCoedduForge() {
  const maelyr = coedduForgePerson('maelyr');
  const exterior = coedduSceneIllustration('aussenansicht');
  const pages = [
    { pageTitle: COEDDU_FORGE_TITLE, commentThreadKey: 'coeddu-einordnung', ...exterior,
      description: '<p>Vor der Werkstatttür der Coeddu wartet ein Mann auf seine Anprobe. Unter dem offenen Fenster reicht Rhydian einem Boten eine Quittung. In der Stube dahinter stehen die Schwerter und Plattenharnische, die für diese Woche zur Übergabe bestellt sind.</p><p>Maelyr Coeddu und seine Angehörigen führen den Betrieb als bürgerliche Auftragsschmiede. Schwerter und maßgefertigte Plattenharnische entstehen für benannte Träger. Das Coeddu-Hausmuster bleibt dem Eigenbedarf der Familie vorbehalten.</p><p>Bei Aufträgen der Draig kommen der reguläre Hausdienst und die Leibgarde mit eigenen Ausführungen und Abnahmen. Beide haben Vorrang. Andere Ritterhäuser können vorher anfragen, ob die Werkstatt ihren Auftrag übernehmen kann.</p>',
      stats: [
        ['Ort', 'Gwynthor-Stadt'], ['Betrieb', 'Bürgerliche Auftragsschmiede'], ['Werkstattleitung', maelyr.name],
        ['Fachgebiet', 'Schwerter und Plattenharnische auf Maß'], ['Vorrangige Auftraggeber', 'Draig-Hausmacht und Draig-Leibgarde']
      ] },
    { pageTitle: 'Die Werkstatt und ihre Familie', commentThreadKey: 'coeddu-werkstatt-bio',
      guildPage: true, ...coedduSceneIllustration('werkstattbio'), guild: buildCoedduGuildBiography() },
    { pageTitle: maelyr.name, commentThreadKey: 'coeddu-maelyr-bio', biographyPage: true,
      image: maelyr.portrait, imageWidth: 34, imageFit: 'contain', imagePosition: 'center top', imageTall: true,
      stats: [['Leitung', maelyr.name], ['Alter 1740', `${maelyr.age} Jahre`], ['Familie', 'Dyrbans Zweig des Hauses Coeddu']],
      biography: buildMaelyrBiography() },
    { pageTitle: 'Werkstatt, Kontor und Auftraggeber', commentThreadKey: 'coeddu-hierarchie',
      hierarchyPage: true, ...coedduSceneIllustration('hierarchie'), hierarchy: buildCoedduHierarchy() },
    { pageTitle: 'Aufträge und Werkstattleistungen', commentThreadKey: 'coeddu-dienste',
      guildServicesPage: true, ...coedduSceneIllustration('dienste'), guildServices: buildCoedduServices() },
    ...buildScenes()
  ];
  return {
    id: COEDDU_FORGE_ID, title: COEDDU_FORGE_TITLE, type: 'Auftragsschmiede',
    subtitle: 'Schwerter und Plattenharnische · Haus Coeddu', category: 'Gwynthor-Stadt',
    image: exterior.image, previewImage: exterior.image, symbol: COEDDU_SIGN, icon: '✦', stamp: 'GWYNTHOR · HAUS COEDDU',
    schemaVersion: 1, multipage: true, appendCommentsPage: false, enablePageComments: true,
    sessionCast: COEDDU_STAFF.map(person => person.worldPersonId),
    pages: pages.map(page => ({ schemaVersion: 1, ...page }))
  };
}

export function buildCoedduForgeRegistration() {
  return { ...section, entry: buildCoedduForge() };
}
