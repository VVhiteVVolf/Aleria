import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createFamilyPerson, createParentages } from './family-record-builders.js';
import { createLlamreisHouseProfile } from './celtigerns-wacht-house-profiles.js';
import { BWACH_WARRIOR, CADWGAN_FAMILY_EMBLEM, CADWGAN_ID, CADWGAN_NAME, CADWGAN_PORTRAIT, CADWGAN_WORLD_PERSON_ID } from '../../../../AleriaAlmanach/modules/schwarze-zitteraale/sumpfnattern-people.mjs';
import { buildCadwganBiography } from '../../../../AleriaAlmanach/modules/schwarze-zitteraale/sumpfnattern-biography.mjs';

const id = 'haus-bwach';
const houseId = 'house-bwach';
const placementRevision = 2;
const placementFields = ['folderPath', 'folderIcons'];
const { folderPath, folderIcons, rankId, kingdom, county } = createLlamreisHouseProfile('unknown', 'Gwaulwyn');
const description = 'Haus Bwach übte früher unter den Gafyr die Herrschaft über Gwaulwyn aus. Heute gilt das Haus als ausgestoßen. Gwaulwyn steht weiterhin unter Haus Gafyr.';
const base = createFounderTimeJumpPlaceholderHouseFamily({
  id, title: 'Haus Bwach', emblem: CADWGAN_FAMILY_EMBLEM, description,
  houseProfile: { rankId, kingdom, county, folderPath, folderIcons },
  toYear: 'unbekannt', timeJumpLabel: 'Nicht überlieferte Generationen bis Cadwgan'
});
const founderMarriage = { ...base.partnerships[0], status: 'ended', certainty: 'unknown', notes: '' };
const member = createFamilyPerson({
  id: 'cadwgan-bwach', worldPersonId: CADWGAN_WORLD_PERSON_ID, name: CADWGAN_NAME,
  houseId, sex: 'male', status: 'alive', portrait: CADWGAN_PORTRAIT, title: 'Die Grüne Natter',
  extensions: { characterId: CADWGAN_ID, biographyModule: buildCadwganBiography() }
});
const gap = { ...base.timeJumps[0], childIds: [member.id], fromYear: '', toYear: '', extensions: { preparedPlaceholder: false } };

export const HOUSE_BWACH_FAMILY = Object.freeze({
  ...base,
  houses: [{ ...base.houses[0], status: 'outcast' }],
  persons: [...base.persons.map(person => createFamilyPerson({
    ...person, name: person.sex === 'female' ? 'Unbekannte Gründerin' : 'Unbekannter Gründer',
    title: '', status: 'dead', death: '', notes: 'Name und Lebensdaten sind nicht überliefert.'
  })), member],
  partnerships: [founderMarriage],
  parentages: createParentages([member.id], founderMarriage.participantIds, founderMarriage.id, {
    type: 'claimed', certainty: 'unknown',
    notes: 'Cadwgan ist als Angehöriger des Hauses belegt. Die einzelnen Zwischengenerationen sind offen.',
    extensions: { timeJumpId: gap.id }
  }),
  timeJumps: [gap],
  lineage: { ...base.lineage, crestSubtitle: 'Ausgestoßen · ehemals über Gwaulwyn' },
  view: { ...base.view, focusPersonId: member.id, limitGenerations: false },
  extensions: {
    ...base.extensions, blankFamily: false, sourceRevision: placementRevision, chartLayoutPolicy: 'strict-v1',
    registryManagedEntitySourceRevision: 1,
    registryManagedHouseProfileFields: placementFields,
    registryManagedHouseProfileFieldRevisions: Object.fromEntries(placementFields.map(field => [field, placementRevision])),
    registryManagedRecordFields: ['folderPath'],
    historicalStatus: 'outcast',
    houseBiographyModule: {
      schema: 'aleria.house-module', schemaVersion: 1, pageTitle: 'Haus Bwach', housePage: true, description,
      image: BWACH_WARRIOR, imageWidth: 38, imageTall: true,
      stats: [['Voller Name', 'Haus Bwach'], ['Status', 'Ausgestoßen'], ['Ehemalige Herrschaft', 'Gwaulwyn']],
      house: {
        crestImage: CADWGAN_FAMILY_EMBLEM,
        biographyTitle: 'Haus Bwach aus Gwaulwyn', biographyText: description,
        historyTitle: 'Wappen und Überlieferung',
        historyText: 'Im Wappen zertritt ein heller Geißbock eine grüne Natter. Weinrot, Elfenbein und Dunkelgrün sind die überlieferten Hausfarben. Cadwgan Bwach ist als lebender Angehöriger bekannt.',
        documentsTitle: 'Hausakte und Angehörige', documents: [{
          title: 'Haus Bwach', text: 'Ehemalige Herrschaft über Gwaulwyn.',
          link: '../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-bwach'
        }, {
          title: 'Cadwgan Bwach', text: 'Die Grüne Natter · Die Sumpfnattern',
          link: '/AleriaAlmanach/AleriaAlmanach.html?entry=zitteraale-gruppe-ii'
        }]
      }
    },
    sourceNote: 'Nutzerfestlegung vom 22.11.2026 zur ehemaligen Herrschaft über Gwaulwyn und zum Status Ausgestoßen. Cadwgan, Porträt und Wappen stammen aus der bestehenden Sumpfnattern-Akte. Zeitpunkt, Anlass der Ausstoßung und weitere Familienmitglieder bleiben offen.'
  }
});
