import { resolvePortraitSource } from '../../../../../../Stammbäume/assets/js/config/portrait-placeholders.js';
import { GORWEL_PERSON_IDS, HOUSE_GORWEL_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-gorwel-family.js';

const { document, persons } = HOUSE_GORWEL_FAMILY;
const { id: familyId, title: houseName, emblem, motto, houseProfile } = document;
const { seat, county, liegeHouseName: liege } = houseProfile;
const morfaenHref = '../Karten/karte.html?map=cenyr-celtigerns-wacht&pin=mmfmwdec3k5q';
const morfaenEmblem = `../Stammbäume/${houseProfile.regionEmblems.seat}`;
const saethwyrEmblem = '../Stammbäume/assets/images/houses/Llamreis Ankunft/haus-saethwyr.png';
const saethwyrHref = '../Familien%20H%C3%A4user%20und%20Clans/haus.html?haus=haus-saethwyr';
const tymestlEmblem = '../Stammbäume/assets/images/houses/Llamreis Ankunft/Haus_Tymestl/tymestl-wappen-v1.png';
const tymestlHref = '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=tymestl';

const overview = 'Haus Gorwel ist ein Ritterhaus aus der Hafensiedlung Morfaen und Vasall des Hauses Saethwyr. Seine Angehörigen betreiben dort eine Seefahrtschule und übernehmen seit Generationen Aufgaben in der Navigation, der Flottenversorgung und im Hafenwesen.';
const history = 'Die Gorwel stehen seit rund dreihundert Jahren im Dienst der Saethwyr. Ihren Stammsitz in Morfaen haben sie über diese Zeit behalten. Die Namen des Gründerpaars und das genaue Gründungsjahr sind offen. Ein Zeitsprung im Stammbaum markiert die Lücke in der älteren Überlieferung.';
const traditions = 'An der Seefahrtschule in Morfaen lehren die Gorwel Nautik, Navigation, Kartografie, Astronomie und Wetterkunde. Zum Unterricht gehört auch die Berechnung von Gezeiten und Meeresströmungen. Junge Angehörige des Hauses Saethwyr verbringen dort regelmäßig einen Teil ihrer seemännischen Ausbildung.';
const knighthood = 'Die Angehörigen der Gorwel erhalten die traditionelle ritterliche Ausbildung. Ihr Dienst erstreckt sich auf die Planung von Seereisen, die Koordination und Versorgung von Flottenverbänden sowie auf die Hafenverwaltung. Die Familie stellt Navigatoren, Hafenmeister, Lotsen, Kartografen und Flottenmeister.';
const holdings = 'Der Stammsitz und die Seefahrtschule liegen in Morfaen. Die Schule trägt den größten Teil zum Einkommen des Hauses bei. Die Familie führt außerdem ein kleines Geschäft für Perlen, seltene Muscheln und daraus gefertigten Schmuck. Die Frauen der Familie leiten traditionell den Laden und übernehmen die Auswahl und Verarbeitung der Waren.';
const culture = 'Die seemännische Erziehung verbindet die Erfahrung aus dem Hafen mit dem Studium von Sternen, Wetter und Wasser. Das Wissen wird innerhalb der Familie und an die Schülerinnen und Schüler aus der Herrschaft weitergegeben.';
const relations = 'Haus Saethwyr ist der Lehnsherr der Gorwel. Die Familie stellt traditionell den Hauptmann von Morfaen. Gelegentlich übernimmt das benachbarte Ritterhaus Tymestl dieses Amt. Beide Häuser arbeiten aufgrund ihrer räumlichen Nähe und ihrer sich ergänzenden Aufgaben eng zusammen.';
const values = 'Die Gorwel gelten als gebildet, weltoffen, wissbegierig und organisiert. Sie geben ihr Wissen an die nächste Generation weiter. Weitsicht und gewissenhafte Vorbereitung zählen für sie ebenso zu den ritterlichen Tugenden wie Mut und Waffengeschick.';
const heraldry = 'Eine helle Windrose steht über der aufgehenden Sonne und drei Wellen auf dunkelblaugrünem Grund. Ein silberner Flechtring umgibt das runde Wappen.';

const memberDetails = {
  [GORWEL_PERSON_IDS.gwyddno]: {
    name: 'Gwyddno Gorwel', description: 'Gwyddno wurde 1669 geboren. Der Stammbaum nennt ihn als Ritterherr und führt Tegid unter seinen Kindern.'
  },
  [GORWEL_PERSON_IDS.tegid]: {
    name: 'Tegid Gorwel', role: 'Mitglied des Hauses',
    description: 'Tegid wurde 1695 geboren und ist ein Kind Gwyddnos. Zu Tegids drei Kindern gehört Elidyr.'
  },
  [GORWEL_PERSON_IDS.elidyr]: {
    name: 'Elidyr Gorwel', role: 'Ritter und Navigator',
    description: 'Elidyr wurde 1720 geboren. Der Stammbaum bezeichnet ihn als Ritter und Navigator auf Arians Schiff.'
  },
  'person-0324723b': { role: 'Ritter', description: 'Dyrwyn wurde 1674 geboren. Sein mögliches Amt als Hofmeister des Hauses Saethwyr bleibt offen.' }
};

const figures = persons.filter(person => person.familyRole === 'core' && person.birth).map(person => {
  const detail = person.death ? `Geboren ${person.birth}, gestorben ${person.death}` : `Geboren ${person.birth}`;
  return {
    id: person.id, familyId, name: person.name, role: person.title, detail,
    image: `../Stammbäume/${resolvePortraitSource(person)}`, description: `${detail}.`, ...memberDetails[person.id]
  };
});
const gwyddno = figures.find(person => person.id === GORWEL_PERSON_IDS.gwyddno);
const elidyr = figures.find(person => person.id === GORWEL_PERSON_IDS.elidyr);

export const HOUSE_CONTENT = {
  id: familyId, aliases: ['gorwel', 'haus-gorwel', 'house-gorwel-1'], name: houseName, type: 'Ritterhaus', page: 'kleinehaeuser.html',
  county, liege, territoryId: 'morfaen', territoryName: seat, territoryHref: morfaenHref,
  showMotto: true, registerPage: true, omitMilitaryProfile: true, familyTreeCompact: true,
  contentVersion: '20261208-gorwel-v2', biographySourceRevision: 1,
  biographyIntroTitle: 'Die Gorwel in Morfaen', biographyHistoryTitle: 'Drei Jahrhunderte im Dienst der Saethwyr',
  biographySummary: {
    overview, history,
    character: 'Bildung, Weitsicht und gewissenhafte Vorbereitung prägen das Ansehen der Familie. Gwyddno ist als Ritterherr belegt.',
    customs: 'In ihrer Seefahrtschule unterrichten die Gorwel nautische Fächer. Auch junge Angehörige der Saethwyr werden dort ausgebildet.',
    holdings: 'Die Schule und ein Laden für Perlen, Muscheln und Schmuck sichern das Einkommen am Stammsitz in Morfaen.',
    relations: 'Haus Saethwyr ist der Lehnsherr. Die Gorwel stellen traditionell den Hauptmann von Morfaen. Gelegentlich übernimmt Haus Tymestl das Amt.',
    trivia: [heraldry]
  },
  hierarchy: [
    { type: 'Sammlung', name: 'Familien Häuser und Clans', slug: 'familien-hauser-und-clans' },
    { type: 'Kontinent', name: 'Estryll', slug: 'estryll' },
    { type: 'Königreich', name: houseProfile.kingdom, slug: 'cenyr' },
    { type: 'Grafschaft', name: county, slug: 'celtigerns-wacht' },
    { type: 'Baronie', name: houseProfile.barony, slug: 'llamreis-ankunft' },
    { type: 'Ort', name: seat, slug: 'morfaen' },
    { type: 'Haus', name: houseName, slug: familyId }
  ],
  profile: {
    highestTitle: 'Ritterherr', rank: 'Ritterherr', houseType: 'Ritterhaus',
    motto: motto.slice(1, -1), seat, affiliation: liege, liege, origin: seat,
    founding: 'Jahr unbekannt', milestoneOne: 'Seit rund dreihundert Jahren im Dienst der Saethwyr', milestoneTwo: '',
    patron: '', knightingPatron: '', people: '', wealth: '', religion: '', patronDeities: '',
    allies: 'Haus Tymestl', enemies: ''
  },
  sectionTitles: { traditions: '3. Traditionen und Ausbildung', cultureReligion: '5. Kultur und Hausleben', historicalFigures: '11. Angehörige des Hauses' },
  sections: {
    overview, history, traditions, knighthood, holdings, cultureReligion: culture, conflictsAlliances: relations, values,
    court: 'Der Stammbaum nennt Gwyddno als Ritterherr. Die derzeitige Besetzung des Hauptmannsamts von Morfaen und die Erbfolge sind offen.',
    familyTree: 'Ein undatierter Zeitsprung trennt das Gründerpaar von der später belegten Linie. Die Vorlage nennt Gwyddno, Tegid und Elidyr mit Vornamen. Ergänzte Vornamen sind im Stammbaum vermerkt.',
    historicalFigures: 'Die Porträts führen zu den zugehörigen Karten im Stammbaum.'
  },
  images: {
    crest: `../Stammbäume/${emblem}`,
    scene: elidyr.image, sceneAlt: 'Elidyr Gorwel mit Fernrohr am Hafen', banner: morfaenEmblem
  },
  relatedRecords: [
    { title: 'Morfaen', icon: morfaenEmblem, text: 'Hafensiedlung und Stammsitz der Gorwel.', link: morfaenHref },
    { title: liege, icon: saethwyrEmblem, text: 'Lehnsherr der Gorwel.', link: saethwyrHref },
    { title: 'Haus Tymestl', icon: tymestlEmblem, text: 'Benachbartes Ritterhaus in Morfaen.', link: tymestlHref }
  ],
  allies: [
    { name: liege, detail: 'Lehnsherr der Gorwel', image: saethwyrEmblem, imageFormat: 'square' },
    { name: 'Haus Tymestl', detail: 'Zusammenarbeit in Morfaen', image: tymestlEmblem, imageFormat: 'square' }
  ],
  founder: null, currentHead: '', headsTitle: 'Belegter Ritterherr', headsNote: 'Beginn und Dauer der Amtszeit sind offen.', heads: [gwyddno],
  heirs: [], offices: [], figuresTitle: 'Familienangehörige', figuresMobileLayout: 'stacked',
  figures, cadets: [], trivia: [heraldry]
};
