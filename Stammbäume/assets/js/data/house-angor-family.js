import source from '../../data/family-sources/cenyr/angor.json' with { type: 'json' };
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { CELTIGERNS_WACHT_REGION_EMBLEMS } from './celtigerns-wacht-house-profiles.js';
import { HOUSE_ANGOR_PORTRAITS } from './house-angor-portraits.js';
import { replaceSourceManagedFieldValues } from './source-family-field-upgrade.js';

const importRevision = 1;
const houseNameRevision = 2;
const sourceRevision = 3;
const title = 'Haus Angor';
const description = 'Bürgerliches Haus aus Gwynthor im Dienst der Saethwyr. Sein Oberhaupt ist Lehenswart von Caer Gwaunhir auf Lebenszeit.';
const emblem = 'assets/images/houses/Llamreis Ankunft/Haus_Angor/angor-wappen-v1.png';
const folderPath = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Caer Gwaunhir'];
const sourceNote = 'Geburtsjahre, Verwandtschaft und Kennungen folgen dem Stammbaumexport und seiner gleichlautenden veröffentlichten Revision 1. Die ausgearbeitete Hausbeschreibung belegt den heutigen Wohnsitz, Kynwrigs Amt auf Lebenszeit und den Tod seiner drei Söhne im Krieg gegen Ceitheach. Ihre Todesjahre bleiben offen. Maelgons Stammbaumtitel und die Anrede als Sir im Hausartikel sind verschieden überliefert.';

const houseProfile = createHouseProfileFromFolderPath(folderPath, {
  rankId: source.document.houseProfile.rankId,
  liegeHouseId: 'haus-saethwyr',
  liegeHouseName: 'Haus Saethwyr',
  regionEmblems: {
    seat: 'assets/images/regions/Cenyr/Celtigerns Wacht/Llamreis Ankunft/Tŵr Gwaunhir.png',
    barony: CELTIGERNS_WACHT_REGION_EMBLEMS.baronies['Llamreis Ankunft'],
    county: CELTIGERNS_WACHT_REGION_EMBLEMS.county,
    kingdom: CELTIGERNS_WACHT_REGION_EMBLEMS.kingdom
  }
});

const documentChanges = { title, description, emblem };
const profileFields = ['seat', 'barony', 'county', 'kingdom', 'liegeHouseId', 'liegeHouseName', 'regionEmblems'];
const fallenInWar = { status: 'dead', notes: 'Im Krieg gegen Ceitheach gefallen. Das Todesjahr ist offen.' };
const fullNames = {
  'person-14a9a7cd': 'Kynwrig Angor',
  'person-8ddf06d0': 'Kynan Angor',
  'person-a5fe0e74': 'Maelgon Angor',
  'person-dc9580ae': 'Keredig Angor',
  'person-0b23a242': 'Kreirwy Angor'
};
const personCorrections = {
  'person-14a9a7cd': {
    title: 'Lehenswart von Caer Gwaunhir',
    notes: 'Huw Saethwyr ernannte Kynwrig zunächst zum Hauptmann von Caer Gwaunhir und später zum Lehenswart auf Lebenszeit.'
  },
  'person-8ddf06d0': fallenInWar,
  'person-a5fe0e74': {
    ...fallenInWar,
    notes: `${fallenInWar.notes} Der Stammbaum nennt Maelgon als Waffenknecht und Steuermann. Die Hausbeschreibung führt die Anrede Sir.`
  },
  'person-dc9580ae': fallenInWar
};

function enrichPerson(person) {
  const portrait = HOUSE_ANGOR_PORTRAITS[person.id];
  const namesUnknownSpouse = person.familyRole === 'married' && person.name === '??';
  const fields = {
    ...personCorrections[person.id],
    ...(namesUnknownSpouse ? { name: 'unbekannter Ehepartner' } : {}),
    ...(portrait ? { portrait: portrait.path } : {})
  };
  const enriched = Object.keys(fields).length ? replaceSourceManagedFieldValues(person, fields, importRevision) : person;
  const name = fullNames[person.id];
  return name ? replaceSourceManagedFieldValues(enriched, { name }, sourceRevision) : enriched;
}

export const HOUSE_ANGOR_FAMILY = Object.freeze({
  ...source,
  document: { ...source.document, ...documentChanges, houseProfile },
  persons: source.persons.map(enrichPerson),
  houses: source.houses.map(house => house.id === source.lineage.houseId
    ? replaceSourceManagedFieldValues(
      replaceSourceManagedFieldValues(house, { emblem }, importRevision), { name: title }, houseNameRevision
    )
    : house),
  extensions: {
    ...source.extensions,
    sourceRevision,
    registryManagedEntitySourceRevision: 0,
    sourceInventory: 'assets/data/family-sources/cenyr/angor.json',
    sourceNote,
    registry: { ...source.extensions.registry, folderPath, unclassified: false },
    generatorProfile: { ...source.extensions.generatorProfile, origin: 'Gwynthor' },
    registryManagedDocumentFields: Object.keys(documentChanges),
    registryManagedDocumentFieldRevisions: { title: importRevision, description: importRevision, emblem: importRevision },
    registryManagedDocumentFieldPreviousValues: {
      title: [source.document.title],
      description: [source.document.description],
      emblem: [source.document.emblem, 'https://i.imgur.com/U42WxhD.png', '']
    },
    registryManagedHouseProfileFields: profileFields,
    registryManagedHouseProfileFieldRevisions: Object.fromEntries(profileFields.map(field => [field, importRevision])),
    registryManagedExtensionFields: ['registry', 'sourceInventory', 'sourceNote'],
    registryManagedExtensionFieldRevisions: { registry: importRevision, sourceInventory: importRevision, sourceNote: importRevision },
    registryManagedRecordFields: ['title', 'folderPath']
  }
});
