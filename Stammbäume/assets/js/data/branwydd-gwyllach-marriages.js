import { createWorldPersonId } from '../domain/family-schema.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch } from './family-record-builders.js';
import { HOUSE_BRANWYDD_PORTRAITS } from './house-branwydd-portraits.js';
import { HOUSE_GWYLLACH_PORTRAITS } from './house-gwyllach-portraits.js';
import { addPersonBiography } from './family-chronicle-biography.js';
import { sourceManagedFields } from './source-family-field-upgrade.js';

export const branwyddHouse = Object.freeze({
  id: 'house-branwydd', name: 'Haus Brânwydd', status: 'active', motto: '',
  emblem: 'assets/images/houses/Llamreis Ankunft/haus-branwydd.png'
});

export const koruganHouse = Object.freeze({
  id: 'house-korugan', name: 'Haus Korugan', status: 'unknown', motto: '',
  emblem: 'assets/images/houses/Ishtaran/haus-korugan.png'
});

const formerName = 'Artemir Brânwydd';
const formerNotes = 'Als junger Lehrling und fahrender Ritter rettete Myrddin Draig den Barbier aus Ishtaran bei einem Hochwasser. Artemir zog aus Dankbarkeit mit ihm. Während der Zauberer jung blieb, alterte sein Freund. Auf Myrddins Bitte ließ er sich in Gwynthor nieder. Im Alter von 123 Jahren war er blind und stützte sich auf einen Stock. Seine Freunde erkannte er schon an ihrem Schritt.';

// Beide Bäume führen dieselbe Person, haben aber unterschiedliche Quellrevisionen.
export function withArtemirOrigin(person, revision) {
  const extensions = sourceManagedFields(person.extensions, ['name', 'notes'], revision);
  return {
    ...person,
    extensions: {
      ...extensions,
      registryManagedFieldPreviousValues: { name: [formerName], notes: [formerNotes] },
      registryManagedExtensionFields: ['biographyModule'],
      registryManagedExtensionFieldRevisions: { biographyModule: revision },
      registryManagedExtensionFieldMergeModes: { biographyModule: 'replace-known-paths' },
      registryManagedExtensionFieldCorrections: { biographyModule: [
        { path: ['stats', '0', 'value'], previousValues: [formerName], value: person.name },
        { path: ['biography', 'biographyText'], previousValues: [formerNotes], value: person.notes }
      ] }
    }
  };
}

// Eine Weltperson je Ehepartner. Die drei bereits registrierten Ehen behalten
// auch nach der Auflösung der anonymen Ehemänner alle bisherigen Kennungen.
function alliance({ wife, husband, start, end = '', founder = false, wifeChronicle }) {
  const [woman, birth, death = ''] = wife;
  const [man, born, died, title, notes] = husband;
  const key = woman.toLowerCase();
  const id = founder ? 'marriage-artemir-eirlys' : `marriage-${key}-spouse`;
  const husbandId = founder ? 'artemir-branwydd' : `unknown-${key}-spouse`;
  const wifeId = `${key}-gwyllach`;
  const bride = createFamilyPerson({
    id: wifeId, name: `${woman} Gwyllach`, sex: 'female', houseId: 'house-gwyllach',
    birth, death, portrait: HOUSE_GWYLLACH_PORTRAITS[wifeId] || '',
    extensions: ['talaneth', 'anelen'].includes(key) ? { registryManagedFields: ['birth'] } : {},
    notes: founder ? 'Mit ihrem Bruder Gethin wuchs Eirlys bei den Fuhrleuten auf. Sie brachte Artemir die Sprache ihrer Kundschaft bei und gründete mit ihm das Haus Brânwydd.' : ''
  });
  const groom = createFamilyPerson({
    id: husbandId, name: man, sex: 'male', houseId: branwyddHouse.id,
    worldPersonId: founder ? '' : createWorldPersonId('family-tree', husbandId),
    birth: born, death: died, title, notes, familyRole: 'married',
    portrait: HOUSE_BRANWYDD_PORTRAITS[husbandId]
  });
  const marriage = createMarriage(id, bride.id, groom.id, {
    start, end, status: end || death ? 'ended' : 'active',
    extensions: { crossFamilyRelationship: { linkId: id, counterpartFamilyId: 'haus-branwydd' } }
  });
  const branch = createMarriedAwayBranch({
    id: founder ? 'married-away-eirlys-branwydd' : `married-away-unbekannt-${key}`,
    parentPartnershipId: id, targetFamilyId: 'haus-branwydd', houseId: branwyddHouse.id,
    name: branwyddHouse.name, emblem: branwyddHouse.emblem, crestFrame: 'iron',
    notes: `${bride.name} heiratete ${start} ${groom.name}.`,
    extensions: { chartAlignBelowPartnership: true }
  });
  return {
    // Die vorhandenen Herkunftsakten bleiben Quellen für die Amtsbiografien.
    // Der Text über die Kinder gehört zur fortgeführten Linie in Gwynthor.
    wife: founder ? addPersonBiography(bride) : bride, wifeChronicle,
    husband: addPersonBiography(groom), marriage, branch
  };
}

export const gwyllachAlliances = Object.freeze([
  alliance({
    founder: true, wife: ['Eirlys', '1121', '1205'], start: '1148', end: '1205',
    husband: ['Artemir Korugan', '1117', '1240', 'Gründer des Hauses',
      'Artemir stammte aus dem Haus Korugan in Ishtaran. Als junger Lehrling und fahrender Ritter rettete Myrddin Draig den Barbier bei einem Hochwasser. Artemir zog aus Dankbarkeit mit ihm. Während der Zauberer jung blieb, alterte sein Freund. Auf Myrddins Bitte ließ sich Artemir in Gwynthor nieder und gründete 1148 mit Eirlys Gwyllach das Haus Brânwydd. Mit 123 Jahren war er blind und stützte sich auf einen Stock. Seine Freunde erkannte er schon an ihrem Schritt.']
  }),
  alliance({
    wife: ['Mablen', '1656', '????'], start: '1682',
    wifeChronicle: 'Tewrigs Tochter Mablen heiratete Iorath Brânwydd. Ihr Sohn Rhun führt die Barbierstube mit seinem Vater. Ihre Tochter Meinir versorgt die Familie mit Leinen.',
    husband: ['Iorath Brânwydd', '1654', '', 'Oberhaupt des Hauses',
      'Mit 86 Jahren ist Mablens Witwer der Älteste des Hauses. In der Barbierstube am Markt nimmt er noch immer selbst den ersten Stammgast des Tages in Empfang.']
  }),
  alliance({
    wife: ['Talaneth', '1691'], start: '1717',
    wifeChronicle: 'Talaneth ist Rhydderchs Tochter und Mablens Nichte. Mit ihrem Mann Emlyn Brânwydd hat sie drei Kinder. Beda und Enid helfen in den Fuhrhöfen, Eifion begleitet die Wagen.',
    husband: ['Emlyn Brânwydd', '1688', '', 'Barbier',
      'Emlyn rasiert die Kutscher vor der Abfahrt. Seine Frau Talaneth kennt die Familien, bei denen ein leer gebliebener Platz auf dem Bock Anlass zur Sorge gibt.']
  }),
  alliance({
    wife: ['Anelen', '1696'], start: '1722',
    wifeChronicle: 'Anelen ist eine Tochter Rhovan Gwyllachs. Sie heiratete Owain Brânwydd, der die Hausbesuche der Familie übernimmt. Ihr gemeinsamer Sohn Teilo geht bei seinem Vater in die Lehre.',
    husband: ['Owain Brânwydd', '1692', '', 'Barbier',
      'Owain geht wie sein Vater von Haus zu Haus. Mit Anelen hat er einen Sohn, Teilo. Dem Jungen überlässt er das Anrühren der Seife.']
  })
]);

export function inBranwyddHouse({ husband, wife, marriage, wifeChronicle }, lineageRole) {
  const spouse = { ...wife, familyRole: 'married' };
  return {
    husband: { ...husband, familyRole: 'core', lineageRole },
    wife: wifeChronicle ? addPersonBiography({ ...spouse, extensions: {} }, 'source', {}, wifeChronicle) : spouse,
    marriage: {
      ...marriage,
      extensions: { crossFamilyRelationship: { linkId: marriage.id, counterpartFamilyId: 'haus-gwyllach' } }
    }
  };
}
