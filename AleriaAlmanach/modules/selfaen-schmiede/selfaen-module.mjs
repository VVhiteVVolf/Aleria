import { SELFAEN_WORKSHOP_ID } from '../../../shared/selfaen/selfaen-family.mjs';
import { GWYNTHOR_AREA_ICONS, GWYNTHOR_CITY_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import {
  paragraphs, SELFAEN_LOCATION, SELFAEN_WORKSHOP_EMBLEM, SELFAEN_WORKSHOP_SIGN, SELFAEN_WORKSHOP_STAFF, SELFAEN_WORKSHOP_TITLE,
  selfaenFamilyDocument, selfaenHouseDocument, selfaenPersonConnection, selfaenSceneImage, selfaenStaffMember
} from './selfaen-details.mjs';
import { buildSelfaenGoods } from './selfaen-goods.mjs';
import { buildSelfaenHierarchy } from './selfaen-hierarchy.mjs';
import { buildSelfaenScenes } from './selfaen-scenes.mjs';
import { buildSelfaenServices } from './selfaen-services.mjs';

export const SELFAEN_SECTION = {
  key: 'Gwynthor-Stadt', tab: 'Völker & Kulturen', path: GWYNTHOR_CITY_PATH,
  desc: '', iconUrl: GWYNTHOR_AREA_ICONS['Gwynthor-Stadt']
};

const eneiniogCrest = '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-eneiniog.png';
const eneiniogDocument = {
  title: 'Haus Eneiniog', icon: eneiniogCrest,
  text: 'Das Ritterhaus verbindet Verwaltung, Glauben und Rittertum. Die Sêlfaen fertigen in seinem Dienst kirchliches Metallwerk und Ausrüstung für Kleriker im Waffendienst.',
  link: '../Familien Häuser und Clans/kleinehaeuser.html?haus=haus-eneiniog'
};

function workshopImage(id) {
  return { image: selfaenSceneImage(id), imageWidth: 36, imageFit: 'cover', imagePosition: 'center', imageTall: true };
}

function overviewStats() {
  return [
    ['Werkstatt', SELFAEN_WORKSHOP_TITLE], ['Ort', SELFAEN_LOCATION],
    ['Inhaber', 'Familie Sêlfaen'], ['Leitung', 'Maelion Sêlfaen'],
    ['Dienstverhältnis', 'Haus Eneiniog'], ['Handwerk', 'Kirchliches Metallwerk, Waffen, Harnische und Eisenwaren']
  ];
}

function buildWorkshopProfile() {
  return {
    crestImage: SELFAEN_WORKSHOP_EMBLEM, sideWidth: 100,
    biographyTitle: 'Von der Abnahme zurück zum Werkstück',
    biographyText: paragraphs(
      'Die Sêlfaen sind ein bürgerliches Handwerkerhaus in Gwynthor und stehen im Dienst der Eneiniog. In ihrer Werkstatt entstehen Fassungen, Kelche, Leuchter, Siegel und Weihezeichen für die Kirchen. Für Kleriker im Waffendienst arbeiten sie auch an Klingen und Harnischen.',
      'Bei älteren Arbeiten lassen sie brauchbare Teile am Stück. Deshalb liegen in der Annahme mitunter Blätter mit Maßen, Spuren und Reparaturstellen zusammen mit den Aufträgen für neue Ware. Maelion und Eirfyd besprechen mit der Kundschaft, woran die fertige Arbeit später gemessen wird.'
    ),
    abilitiesTitle: 'Die Handschrift der Werkstatt', abilities: [
      { title: 'Erhalten und pflegen', icon: SELFAEN_WORKSHOP_EMBLEM, detail: 'Ein verbogenes Scharnier oder ein lockerer Fuß kann am Stück bleiben, wenn die Verbindung danach wieder verlässlich hält.' },
      { title: 'Ein lesbares Zeichen', icon: eneiniogCrest, detail: 'Die kirchlichen Arbeiten folgen dem schlichten, haltbaren Stil der Eneiniog. Ein Siegel soll sauber lesbar bleiben und eine Gravur beim Gebrauch weder hängen noch scheuern.' },
      { title: 'Die Person trägt das Maß', icon: '../IconOrdner/Big Traits/Trait_diligent.png', detail: 'Maßaufträge beginnen mit dem vorgesehenen Unterzeug und einer Anprobe beim Werkstattmeister.' }
    ],
    historyTitle: 'Die Arbeit von Eurddans Kindern',
    historyText: paragraphs(
      'Mit dem Siegelgießer Eurddan setzt die namentliche Überlieferung ein. Sein ältester Sohn Gwyndren fertigte Kelche und Reliquienfassungen. Sein jüngerer Sohn Aelthun arbeitete an Waffen und Harnischen für Kleriker im Dienst.',
      'Heute führt Gwyndrens ältester Sohn Maelion die Werkstatt. Seine Brüder Iorwerin und Eurig arbeiten an Ausrüstung und liturgischem Gerät. Eirfyd und Morys, die Söhne Aelthuns, halten die Abnahmen und die Arbeit an kirchlichen Zeichen in der Familie.'
    ),
    worksTitle: 'Arbeiten aus der Werkstatt', works: [
      'Kirchliche Metallarbeiten nach Muster, Maß und bestätigter Vorlage.',
      'Instandsetzung von Kelchen, Leuchtern, Fassungen und Rauchfässern.',
      'Waffen und Harnische für Kleriker im Waffendienst, von der Anprobe bis zur Abnahme.',
      'Eisenwaren für Stadt und Haushalt sowie kleinere Beschlagarbeiten.'
    ],
    connectionsTitle: 'Werkstattfamilie und Auftraggeber', connections: [
      ...['maelion', 'iorwerin', 'eurig', 'eirfyd', 'morys'].map(selfaenPersonConnection),
      { name: 'Haus Eneiniog', detail: 'Die Sêlfaen stehen im Dienst des Ritterhauses.', image: eneiniogCrest, imageFormat: 'square' }
    ],
    contractsTitle: 'Auftrag und Abnahme', contracts: [
      { title: 'Kirchliches Gerät', icon: eneiniogCrest, text: 'Die Werkstatt hält Maße und Arbeiten fest. Für Siegel und Zeichen bestätigt der kirchliche Auftraggeber die Vorlage. Er verwahrt auch den Inhalt von Reliquienfassungen.' },
      { title: 'Ausrüstung im Waffendienst', icon: SELFAEN_WORKSHOP_EMBLEM, text: 'Die Arbeit wird am Träger abgenommen. Einzelheiten zur Tragweise und zur Zier werden vor der Fertigung eingetragen.' }
    ],
    documentsTitle: 'Familie und Dienst', documents: [selfaenHouseDocument, selfaenFamilyDocument, eneiniogDocument],
    footer: `${SELFAEN_WORKSHOP_TITLE} · Im Dienst der Eneiniog`
  };
}

function buildLeadProfile() {
  const maelion = selfaenStaffMember('maelion');
  const iorwerin = selfaenStaffMember('iorwerin');
  return {
    pageTitle: 'Maelion und Iorwerin Sêlfaen', commentThreadKey: 'selfaen-meister', biographyPage: true,
    ...workshopImage('meister'), imageFit: 'contain', imagePosition: 'center top',
    stats: [[maelion.name, `${maelion.age} Jahre · ${maelion.title}`], [iorwerin.name, `${iorwerin.age} Jahre · ${iorwerin.title}`]],
    biography: {
      biographyTitle: 'Zwei Brüder an unterschiedlichen Werkbänken',
      biographyText: paragraphs(`<strong>${maelion.name}.</strong> ${maelion.notes}`, `<strong>${iorwerin.name}.</strong> ${iorwerin.notes}`),
      abilitiesTitle: 'Wo ihre Arbeit ansetzt', abilities: [
        { title: 'Fassungen beurteilen', icon: SELFAEN_WORKSHOP_EMBLEM, detail: 'Maelion bringt alte und neue Maße zusammen, damit die Reparatur eines Teils nicht das nächste schwächt.' },
        { title: 'Beweglichkeit bei der Anprobe', icon: eneiniogCrest, detail: 'Iorwerin reagiert auf die Bewegung der tragenden Person. Kanten und Riemen werden dort geändert, wo sie sich im Gebrauch bemerkbar machen.' }
      ],
      worksTitle: 'Ihre Aufgaben', works: ['Maelion verantwortet Werkstatt, kirchliche Aufträge und Fassungen.', 'Iorwerin verantwortet Arbeiten an Waffen und Harnischen.'],
      connectionsTitle: 'Ihre Familie in der Werkstatt', connections: ['iorwerin', 'eurig', 'eirfyd', 'morys'].map(selfaenPersonConnection),
      documentsTitle: 'Die Familie', documents: [selfaenFamilyDocument]
    }
  };
}

export function buildSelfaenModule() {
  const pages = [
    {
      pageTitle: SELFAEN_WORKSHOP_TITLE, commentThreadKey: 'selfaen-uebersicht', ...workshopImage('aussenansicht'), stats: overviewStats(),
      description: paragraphs(
        'In den Gassen nahe dem Kathedralbezirk zeigt das Schild der Sêlfaen zur Werkstatttür. Von innen fällt Licht über den Tresen auf ein Stück blankes Metall. Hinter der Annahme tragen Stufen und eine Schwelle die Spuren vieler Lieferungen.',
        'Die Sêlfaen fertigen und reparieren Metallwerk für die Kirchen. Ein Leuchter für eine Seitenkapelle liegt hier ebenso auf der Werkbank wie ein Kelch mit lockerem Fuß. In der Esse arbeitet Iorwerin an Waffen und Harnischen für Kleriker im Waffendienst. Die Familie hält auch einfache Eisenwaren für den Alltag bereit.',
        'Die Werkstatt steht im Dienst der Eneiniog. Maelion führt die Aufträge. Wer ein älteres Stück mitbringt oder für eine Kirchenarbeit eine bestätigte Vorlage hat, kann sie mit Eirfyd bei der Annahme durchgehen.'
      ), commentSequence: []
    },
    {
      pageTitle: 'Die Werkstatt und ihr Dienst', commentThreadKey: 'selfaen-werkstattprofil', guildPage: true,
      ...workshopImage('werkstattprofil'), stats: overviewStats(), guild: buildWorkshopProfile()
    },
    buildLeadProfile(),
    {
      pageTitle: 'Werkstattleute und Aufgaben', commentThreadKey: 'selfaen-werkstattleute', hierarchyPage: true,
      ...workshopImage('hierarchie'), hierarchy: buildSelfaenHierarchy()
    },
    {
      pageTitle: 'Güterregister', commentThreadKey: 'selfaen-gueter', tradeCatalogPage: true,
      ...workshopImage('gueter'), tradeCatalog: buildSelfaenGoods()
    },
    {
      pageTitle: 'Dienstleistungen und Maßarbeit', commentThreadKey: 'selfaen-dienste', guildServicesPage: true,
      ...workshopImage('dienste'), guildServices: buildSelfaenServices()
    },
    ...buildSelfaenScenes()
  ];
  return {
    id: SELFAEN_WORKSHOP_ID, title: SELFAEN_WORKSHOP_TITLE,
    subtitle: 'Kirchliches Metallwerk und Ausrüstung · Familie Sêlfaen im Dienst der Eneiniog',
    type: 'Kirchenschmiede und Harnischwerkstatt', category: 'Gwynthor · Geschäfte',
    image: selfaenSceneImage('aussenansicht'), previewImage: selfaenSceneImage('aussenansicht'),
    symbol: SELFAEN_WORKSHOP_SIGN, icon: '✦', stamp: 'GWYNTHOR · FAMILIE SÊLFAEN',
    schemaVersion: 1, multipage: true, appendCommentsPage: true, enablePageComments: true,
    sessionCast: SELFAEN_WORKSHOP_STAFF.map(person => person.worldPersonId),
    pages: pages.map(page => ({ schemaVersion: 1, ...page }))
  };
}
