import {
  SELFAEN_EMBLEM, SELFAEN_FAMILY_ID, SELFAEN_NAME, SELFAEN_PEOPLE, SELFAEN_WORKSHOP_ID, selfaenPerson
} from '../../../../../../shared/selfaen/selfaen-family.mjs';

const eneiniogImage = '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-eneiniog.png';
const workshopLink = `../AleriaAlmanach/AleriaAlmanach.html?entry=${SELFAEN_WORKSHOP_ID}`;
const maelion = selfaenPerson('maelion');

const overview = 'Die Sêlfaen sind eine bürgerliche Gwynthorer Handwerkerfamilie im Dienst der Eneiniog. Sie fertigen und reparieren Metallarbeiten für die Kirchen. Kleriker im Waffendienst bestellen bei ihnen auch Waffen und Harnische.';
const history = 'Die älteste namentlich überlieferte Generation beginnt mit dem Siegelgießer Eurddan. Unter seinen Söhnen entstanden zwei Schwerpunkte. Gwyndren arbeitete an Kelchen und Reliquienfassungen, Aelthun passte Harnische für Kleriker an. Ihre Nachkommen führen beide Arbeiten in derselben Werkstatt fort.';
const custom = 'Bei alten Stücken halten die Sêlfaen vor der Arbeit fest, was erhalten werden soll. Ist eine Fassung nur an einer Stelle beschädigt, ersetzen sie möglichst nur das beschädigte Teil. Bei Harnischen gehören Maßnehmen und Anprobe zum Auftrag.';
const holdings = 'Die Werkstatt in Gwynthor fertigt Reliquienfassungen, Kelche, Leuchter, Siegel und Weihezeichen. Die Sêlfaen nehmen alte Stücke zur Instandsetzung an. Waffen und Harnische fertigen sie für Kleriker im Waffendienst.';
const culture = 'Die kirchlichen Arbeiten folgen dem schlichten, haltbaren Stil der Eneiniog. Das Handwerk gehört zum bürgerlichen Familienbetrieb. Die Aufgaben an den Werkbänken sind keine geistlichen Ämter.';

export const HOUSE_CONTENT = {
  id: SELFAEN_FAMILY_ID,
  name: SELFAEN_NAME,
  contentVersion: '20261202-selfaen-family-v1',
  type: 'Bürgerliches Haus',
  page: 'kleinehaeuser.html',
  county: 'Celtigerns Wacht',
  liege: 'Haus Eneiniog',
  territoryId: 'celtigerns-wacht',
  territoryName: 'Celtigerns Wacht',
  territoryHref: '../Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht/Grafschaft Celtigerns Wacht.html',
  parentHouseId: '',
  registerPage: true,
  showMotto: false,
  omitMilitaryProfile: true,
  biographySourceRevision: 1,
  biographyIntroTitle: 'Werkstatt im Dienst der Eneiniog',
  biographyHistoryTitle: 'Von der Siegelbank zur Familienwerkstatt',
  biographySummary: {
    overview,
    history,
    character: 'Maelion spricht die Aufträge ab und verantwortet die Fassungen. Sein Bruder Iorwerin betreut Waffen und Harnische, Eurig bessert liturgische Geräte aus. Ihr Vetter Eirfyd führt die Auftragsbücher und organisiert die Abnahmen. Morys fertigt Siegel und Weihezeichen.',
    customs: custom,
    holdings,
    culture,
    relations: 'Der Dienst gilt Haus Eneiniog. Die Sêlfaen führen ihre Werkstatt selbst, während die Eneiniog den Stil und den Zweck ihrer kirchlichen Bestellungen vorgeben.'
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: 'Cenyr', slug: 'cenyr' },
    { type: 'Grafschaft', name: 'Celtigerns Wacht', slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: 'Llamreis Ankunft', slug: 'llamreis-ankunft' },
    { type: 'Ort', name: 'Gwynthor', slug: 'gwynthor' },
    { type: 'Familie', name: SELFAEN_NAME, slug: SELFAEN_FAMILY_ID }
  ],
  profile: {
    rank: 'Bürgerlich', highestTitle: 'Bürgerlich', houseType: 'Bürgerliche Handwerkerfamilie',
    seat: 'Gwynthor', origin: 'Gwynthor', people: 'Cenyri', founding: 'Nicht überliefert',
    liege: 'Haus Eneiniog', patron: 'Haus Eneiniog', affiliation: 'Kirchliches Metallhandwerk', wealth: 'Werkstatt und Auftragsarbeit'
  },
  sections: {
    overview,
    history,
    traditions: custom,
    knighthood: 'Maelion leitet die Werkstatt. Iorwerin verantwortet Arbeiten für Kleriker im Waffendienst. Eurig repariert liturgische Geräte. Eirfyd kümmert sich um Lieferungen, Bücher und Abnahmen. Morys fertigt Siegel und Weihezeichen.',
    succession: 'Maelion leitet den Familienbetrieb. Eine spätere Nachfolge ist offen.',
    holdings,
    cultureReligion: culture,
    conflictsAlliances: 'Die Sêlfaen stehen im Dienst der Eneiniog und arbeiten für die Kirchen. Aufträge für Kleriker im Waffendienst werden von Iorwerin betreut.',
    values: 'Die Werkstatt gibt ihre Arbeiten erst nach der Prüfung und Abnahme heraus. Bei einer Reparatur soll das alte Stück als solches erkennbar bleiben.',
    court: 'Die Aufgaben im Familienbetrieb folgen den Werkbänken und Aufträgen. Die Kinder wachsen bei ihren Eltern auf und haben keine festen Werkstattstellen.',
    familyTree: 'Nach dem unbekannten Gründerpaar setzt die Überlieferung mit Eurddan ein. Seine Söhne Gwyndren und Aelthun begründen die heute in Gwynthor weitergeführten Zweige. Maredwen und Ceridwen heiraten aus der Familie fort.'
  },
  sectionTitles: { historicalFigures: '11. Angehörige' },
  images: {
    crest: `../Stammbäume/${SELFAEN_EMBLEM}`,
    scene: `../Stammbäume/${maelion.portrait}`,
    sceneAlt: maelion.name,
    sceneHref: workshopLink,
    banner: 'Estryll/Cenyr/Celtigerns_Wacht/Haus_Draig/assets/gwynthor.png'
  },
  allies: [{ name: 'Haus Eneiniog', detail: 'Dienstherr und Auftraggeber', image: eneiniogImage, imageFormat: 'square' }],
  relatedRecords: [
    { title: 'Haus Eneiniog', text: 'Der Dienstherr der Sêlfaen in Gwynthor.', icon: eneiniogImage, link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-eneiniog' },
    { title: 'Kirchenschmiede Sêlfaen', text: 'Kirchliches Metallhandwerk und Ausrüstung für Kleriker im Waffendienst.', link: workshopLink }
  ],
  founder: null,
  heads: [],
  heirs: [],
  offices: [],
  cadets: [],
  currentHead: `${maelion.name} · Werkstattleitung`,
  firstHeir: 'Offen',
  figuresTitle: 'Angehörige der Sêlfaen',
  figuresMobileLayout: 'stacked',
  figures: SELFAEN_PEOPLE.map(person => ({
    id: person.id, familyId: SELFAEN_FAMILY_ID, name: person.name, role: person.title,
    description: `${person.death ? `${person.birth}–${person.death}.` : `${person.age} Jahre.`} ${person.notes}`,
    image: `../Stammbäume/${person.portrait}`
  })),
  trivia: []
};
