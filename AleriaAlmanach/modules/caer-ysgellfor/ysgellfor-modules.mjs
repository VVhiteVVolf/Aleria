import { GWYNTHOR_BANNKREIS_PATH } from '../gwynthor-geography/gwynthor-section-layout.mjs';
import { YSGELLFOR_KIN_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/kin-families.js';
import { GWENITHEN_LOCALITY } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/gwenithen-family.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';
import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { buildCastellYsgellforRegistration, CASTELL_YSGELLFOR_ID } from './castell-ysgellfor.mjs';
import { ysgellforAnimalHierarchy, ysgellforAnimalsForScene } from './ysgellfor-animals.mjs';
import { YSGELLFOR_LOCATIONS } from './ysgellfor-locations.mjs';
import { ysgellforPerson, ysgellforPersonActorId } from './ysgellfor-people.mjs';
import { ysgellforHouseholdAt } from './ysgellfor-residences.mjs';
import { YSGELLFOR_ART, YSGELLFOR_MAP, YSGELLFOR_MAP_IMAGE, YSGELLFOR_SCENES, ysgellforSceneDestination, ysgellforSceneImage } from './ysgellfor-scenes.mjs';
import { buildYsgellforStoreTradePages } from './ysgellfor-store-trade.mjs';
import { workshopPages } from './ysgellfor-workshop-pages.mjs';
import { buildYsgellforHerbergeTradePages, buildYsgellforSchmiedeTradePages } from './ysgellfor-trade.mjs';

export const YSGELLFOR_SECTION_PATH = Object.freeze([...GWYNTHOR_BANNKREIS_PATH, 'Caer Ysgellfor']);

const archive = '/AleriaAlmanach/AleriaAlmanach.html';
const ysgellforIcon = key => `${YSGELLFOR_ART}/icons/${key}.webp`;
const baseModuleId = YSGELLFOR_LOCATIONS[0].id;
const familySource = id => `../Stammb%C3%A4ume/Stammbaum.html?family=${id}&mode=view`;
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const paragraphs = lines => lines.map(text => `<p>${escapeText(text)}</p>`).join('');
const link = (href, text) => `<a href="${escapeText(href)}">${escapeText(text)}</a>`;
const articleLink = location => `${archive}?entry=${location.id}`;

const additionalPages = {
  ...workshopPages,
  burg: () => [familyOverviewPage()],
  herberge: buildYsgellforHerbergeTradePages,
  schmiede: buildYsgellforSchmiedeTradePages,
  kraemerladen: buildYsgellforStoreTradePages
};

function familyTile(familyId, description) {
  const family = getRegisteredFamily(familyId)?.family.document;
  if (!family?.emblem) throw new Error(`Familienwappen für Caer Ysgellfor fehlt: ${familyId}`);
  const image = family.emblem.startsWith('/') ? family.emblem : `../Stammb%C3%A4ume/${family.emblem}`;
  return { name: family.title, description, image, href: familySource(familyId) };
}

function familyOverviewPage() {
  return {
    schemaVersion: 1, pageTitle: 'Familien von Caer Ysgellfor', commentThreadKey: 'familien',
    familyDirectoryPage: true,
    description: '<h3>Nachbarschaft und Arbeit</h3>' + paragraphs([
      'Seit der Hochzeit mit Llinos ist Ifan Gutos Schwager. Die beiden helfen einander mit den Tieren und leihen sich Futter, wenn eine Lieferung ausbleibt. In der Ährengarbe arbeiten Llinos und Aderys bei Wäsche und Gästekammern zusammen.',
      'Eifion, Rhobert, Rhunon und Stig halten sich unter den Waffenknechten zusammen. Nach der Ausgabe sitzen sie oft noch am Tisch in der Wachunterkunft.',
      'Zwei Familien teilen sich die Arbeit zwischen ihren Betrieben. Oenella und Helian gehen vom Stall der Rhoslan zur Sattlerei. Gwenia und Peren bringen aus der Windmühle der Nanthelyn das erste Mehl zur Backstube.',
      'Cyrwen trifft Brenwyn und Elen nach der Arbeit in der Ährengarbe. Avelin ist mit Guto und Nerys befreundet. Thalen Rhoslan hält sich nach der letzten Fuhre gern bei Iorwerth und Tegan auf.'
    ]),
    familyDirectory: {
      families: [
        familyTile('haus-ysgellfor', 'Die Beamtenfamilie führt Burgvogtei, Zoll und Vorratswirtschaft. Sie wohnt innerhalb der Befestigung.'),
        familyTile('haus-maesren', 'Anwen führt den Krämerladen mit ihrem Bruder Rhufan und ihrer Tochter Tegan.'),
        familyTile(GWENITHEN_LOCALITY.familyId, GWENITHEN_LOCALITY.description),
        familyTile('haus-argall', 'Hauptmann Rhydric und sein Sohn Perwyn leben auf der Burg. Der Stammsitz liegt in Llysfaen.'),
        ...YSGELLFOR_NEW_FAMILIES.map(({ locality }) => familyTile(locality.familyId, locality.description)),
        ...YSGELLFOR_KIN_FAMILIES.filter(({ document }) => document.houseProfile.seat === 'Caer Ysgellfor' || document.id === 'haus-rhoslan')
          .map(({ document }) => familyTile(document.id, document.description))
      ],
      postings: ['selydr', 'aerwych', 'gweirlun', 'talyfer', 'helygae'].map(key => {
        const person = ysgellforPerson(key);
        return { name: person.name, role: person.title, image: person.portrait,
          href: `${archive}?character=${encodeURIComponent(ysgellforPersonActorId(person))}` };
      })
    }
  };
}

function mapPage() {
  return {
    schemaVersion: 1, pageTitle: 'Karte von Caer Ysgellfor', commentThreadKey: 'ortskarte', mapTemplatePage: true, enableComments: false,
    mapTemplate: {
      sidebarDefaultCollapsed: true,
      tabs: [{ label: 'Ortskarte', image: YSGELLFOR_MAP_IMAGE, imageLink: YSGELLFOR_MAP, imageFormat: 'free',
        imageFit: 'contain', imagePosition: 'top', imageScale: 90 }],
      sections: [
        { title: 'Die Hauptstraße', text: 'Die Straße verläuft gerade zwischen den beiden Zollstationen. In Richtung Südwesten geht es nach Gwynthor, in Richtung Nordosten nach Bronhir und Bronfelen.' },
        { title: 'Burg und Wirtschaftshöfe', text: 'Südlich der Straße liegt die kleine steinerne Hauptburg. Die geknickte Holzpalisade fasst den offenen Platz, die Vorratsannahme und das Ysgellfor-Haus. Herberge, Werkstatt und Krämerladen liegen am Straßenrand. Getreidestreifen, Brachen und Viehweiden umgeben den Ort.' },
        { title: 'Orte öffnen', text: 'Auf der interaktiven Karte führen die Markierungen zu den Gebäuden und ihren Szenen.' }
      ]
    }
  };
}

function picturedScene(id) {
  return { image: ysgellforSceneImage(id), imageWidth: 34, imageTall: true, imageFit: 'cover', imagePosition: 'center' };
}

function overviewPage(location, scenes) {
  const rooms = scenes.map(scene => `<li>${link(ysgellforSceneDestination(scene.id).href, scene.title)}</li>`).join('');
  const isBurg = location.key === 'burg';
  const family = ysgellforHouseholdAt(location.key)?.locality || (location.family && {
    familyId: 'haus-' + location.family.toLowerCase(), surname: location.family
  });
  const furtherReading = (location.relatedPlaces || []).map(([id, label]) => link(`${archive}?entry=${id}`, label));
  const navigation = [link(YSGELLFOR_MAP, 'Zur interaktiven Ortskarte'),
    ...(isBurg ? [] : [link(`${archive}?entry=${baseModuleId}`, 'Zur Burg und Ortsübersicht')]),
    ...(family ? [link(familySource(family.familyId), `Zum Stammbaum der ${family.surname}`)] : []),
    ...furtherReading];
  const otherLocations = YSGELLFOR_LOCATIONS.filter(other => other.id !== location.id)
    .map(other => `<li>${link(articleLink(other), other.title)} · ${escapeText(other.summary)}</li>`);
  if (isBurg) {
    const courtyard = link(`${archive}?entry=${CASTELL_YSGELLFOR_ID}`, 'Innenhof und Anzeigetafel');
    otherLocations.push(`<li>${courtyard} · Offener Burghof am Brunnen</li>`);
  }
  return { schemaVersion: 1, pageTitle: isBurg ? 'Burg, Versorgung und Wege' : location.title, commentThreadKey: 'ueberblick',
    ...picturedScene(isBurg ? 'burghof' : scenes[0].id),
    stats: [...location.stats, ['Ort', 'Caer Ysgellfor · Bannkreis Gwynthor']],
    description: `${paragraphs(location.history)}<p>${navigation.join(' · ')}</p>`
      + `<h3>Szenen</h3><ul>${rooms}</ul>${isBurg ? `<h3>Gebäude und Höfe</h3><ul>${otherLocations.join('')}</ul>` : ''}`
  };
}

const hierarchyPersonKey = member => typeof member === 'string' ? member : member.person;

function hierarchyNode(member, location) {
  const key = hierarchyPersonKey(member);
  const portraitOverride = member.portraitKey ? `${YSGELLFOR_ART}/portraits/${member.portraitKey}.webp` : '';
  if (!key) return { id: `${location.key}-${member.id}`, title: member.title, subtitle: member.subtitle,
    portrait: portraitOverride, text: paragraphs([member.text]) };

  const person = ysgellforPerson(key);
  const profile = link(`${archive}?character=${ysgellforPersonActorId(person)}`, 'Zur Figurenakte');
  return { id: `${location.key}-${key}`, title: person.name, subtitle: person.title, portrait: portraitOverride || person.portrait,
    text: `${paragraphs([person.bio])}<p>${profile}${person.familyId ? ` · ${link(familySource(person.familyId), 'Zum Stammbaum')}` : ''}</p>` };
}

function buildHierarchyTree(tree, location) {
  const levels = tree.levels.map(([label, members, columns, startsGroup]) => ({
    label, ...(columns ? { columns } : {}), ...(startsGroup ? { startsGroup: true } : {}),
    nodes: members.map(member => hierarchyNode(member, location))
  }));
  if (tree.id === 'burgdienst') {
    levels.push(...ysgellforAnimalHierarchy().levels.map(level => ({ ...level, startsGroup: true })));
  }
  return { id: tree.id, label: tree.label, parentTreeId: tree.parentTreeId || '', levels };
}

function hierarchyPage(location, symbol, scene) {
  const title = `Hierarchie · ${location.title}`;
  return { schemaVersion: 1, pageTitle: title, commentThreadKey: 'hierarchie', hierarchyPage: true,
    hierarchy: {
      organizationTitle: title, eyebrow: 'Caer Ysgellfor', subtitle: location.summary, emblem: symbol,
      centerLabel: 'Bannkreis Gwynthor', motto: location.type, sideImage: ysgellforSceneImage(scene.id),
      description: paragraphs([location.hierarchyNote]),
      detailsTitle: 'Ort und Aufgaben', details: location.stats.map(([label, value]) => ({ label, value })),
      chartTitle: 'Zuständigkeiten', treeDisplayMode: 'tabs', levels: [],
      trees: location.hierarchy.map(tree => buildHierarchyTree(tree, location))
    }
  };
}

function buildScenePage(location, scene) {
  const occupants = scene.people.map(ysgellforPerson);
  const animals = ysgellforAnimalsForScene(scene.id);
  const animalLinks = animals.map(animal => link(`${archive}?creature=${animal.id}`, animal.name));
  return {
    schemaVersion: 1, pageTitle: scene.title, commentThreadKey: ysgellforSceneDestination(scene.id).commentThreadKey, ...picturedScene(scene.id), sessionPage: true,
    sessionCast: [...occupants.map(ysgellforPersonActorId), ...animals.map(animal => animal.id)],
    sessionIntro: `${paragraphs([scene.intro])}<p><strong>Hier anzutreffen</strong> ${escapeText(occupants.map(person => person.name).join(', '))}.</p>`
      + (animalLinks.length ? `<p><strong>Burghunde</strong> ${animalLinks.join(', ')}.</p>` : '')
      + `<p>${link(YSGELLFOR_MAP, 'Zur Ortskarte')}</p>`,
    sessionHint: `${location.type} · Caer Ysgellfor`, sessionEmptyTitle: 'Hier kann eine Begegnung beginnen',
    sessionEmptyText: 'Eine Ankunft, ein Gespräch oder eine gewöhnliche Arbeit am Ort.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

function buildLocation(location) {
  const scenes = YSGELLFOR_SCENES[location.key];
  const isBurg = location.key === 'burg';
  const picture = isBurg ? YSGELLFOR_MAP_IMAGE : ysgellforSceneImage(scenes[0].id);
  const symbol = location.symbol || ysgellforIcon(location.key);
  const roster = new Set(location.hierarchy.flatMap(tree => tree.levels.flatMap(([, members]) => members.map(hierarchyPersonKey).filter(Boolean))));
  const animals = new Set(scenes.flatMap(scene => ysgellforAnimalsForScene(scene.id).map(animal => animal.id)));
  return {
    id: location.id, title: location.title, subtitle: location.summary, type: location.type, category: 'Caer Ysgellfor · Bannkreis Gwynthor',
    image: picture, previewImage: picture, icon: '⌂', symbol, stamp: location.title,
    schemaVersion: 1, multipage: true, appendCommentsPage: false, enablePageComments: true,
    sessionCast: [...Array.from(roster, member => ysgellforPersonActorId(ysgellforPerson(member))), ...animals],
    pages: [
      ...(isBurg ? [mapPage()] : []),
      overviewPage(location, scenes), hierarchyPage(location, symbol, scenes[0]),
      ...(additionalPages[location.key]?.() || []),
      ...scenes.map(scene => buildScenePage(location, scene))
    ]
  };
}

export function buildYsgellforRegistrations() {
  return [
    ...YSGELLFOR_LOCATIONS.map(location => ({ tab: 'Völker & Kulturen', path: [...YSGELLFOR_SECTION_PATH],
      description: 'Die Straßenburg, ihre Amtsfamilie und die Arbeitshöfe von Caer Ysgellfor.', icon: ysgellforIcon('burg'), entry: buildLocation(location) })),
    buildCastellYsgellforRegistration(YSGELLFOR_SECTION_PATH)
  ];
}
