import { SELFAEN_EMBLEM, SELFAEN_FAMILY_ID, SELFAEN_NAME, SELFAEN_PEOPLE } from '../../../../shared/selfaen/selfaen-family.mjs';
import { createHouseProfileFromFolderPath } from '../domain/house-profile.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';

const personId = givenName => `${givenName}-selfaen`;
const historicalAnchor = personId('eurddan');
const familyHead = personId('maelion');
const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: SELFAEN_FAMILY_ID,
  title: SELFAEN_NAME,
  emblem: SELFAEN_EMBLEM,
  houseProfile: createHouseProfileFromFolderPath(['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'], {
    rankId: 'commoner', liegeHouseId: 'house-eneiniog', liegeHouseName: 'Haus Eneiniog'
  }),
  description: 'Bürgerliche Metallhandwerkerfamilie in Gwynthor im Dienst der Eneiniog. Sie fertigt und repariert kirchliche Geräte und stellt Waffen und Harnische für Kleriker im Waffendienst her.',
  toYear: '1640', timeJumpLabel: 'Nicht einzeln überlieferte Generationen bis Eurddan Sêlfaen'
});

const households = [
  { person: 'eurddan', start: '1669', end: '1714', children: ['gwyndren', 'maredwen', 'aelthun'] },
  { person: 'gwyndren', start: '1699', end: '1736', children: ['maelion', 'ceridwen', 'iorwerin', 'eurig'] },
  { person: 'maredwen', start: '1703', end: '1733', marriedAway: true },
  { person: 'aelthun', start: '1707', end: '1734', children: ['eirfyd', 'morys'] },
  { person: 'maelion', start: '1727', children: ['rhunella', 'gwenlir', 'cynfor'] },
  { person: 'ceridwen', start: '1730', marriedAway: true },
  { person: 'iorwerin', start: '1733', children: ['olwedd'] },
  { person: 'eirfyd', start: '1736' }
];

const couples = households.map(household => {
  const { person, start, end, children = [], marriedAway } = household;
  const spouseId = `${personId(person)}-spouse`;
  const childIds = children.map(personId);
  const spouse = createFamilyPerson({
    id: spouseId, name: marriedAway ? 'Unbekannter Ehemann' : 'Unbekannte Ehefrau',
    sex: marriedAway ? 'male' : 'female', houseId: '', familyRole: 'married',
    title: 'Eheperson · nicht namentlich überliefert',
    notes: 'Name, Herkunft und Lebensdaten sind offen.',
    extensions: { portraitIntentionallyAbsent: true }
  });
  const partnership = createMarriage(`marriage-${personId(person)}`, personId(person), spouseId, {
    start, end, status: end ? 'ended' : 'active',
    extensions: childIds.length === 1 ? { chartAlignParentPairOverChildPersonId: childIds[0] } : {}
  });
  return { spouse, partnership, childIds, marriedAway };
});

const foundingId = base.lineage.founderPartnershipId;
const [historicalGap] = base.timeJumps;

export const HOUSE_SELFAEN_FAMILY = Object.freeze({
  ...base,
  persons: [
    ...base.persons.map(founder => createFamilyPerson({
      ...founder,
      name: founder.sex === 'male' ? 'Unbekannter Gründer' : 'Unbekannte Gründerin',
      extensions: { portraitIntentionallyAbsent: true }
    })),
    ...SELFAEN_PEOPLE.map(person => createFamilyPerson({
      ...person,
      houseId: base.lineage.houseId,
      lineageRole: person.id === familyHead ? 'head' : 'branch',
      tags: person.marriedAway ? ['Wegverheiratet'] : []
    })),
    ...couples.map(couple => couple.spouse)
  ],
  partnerships: [
    { ...base.partnerships[0], status: 'ended', certainty: 'unknown', notes: 'Unbekanntes Gründerpaar ohne bekannte Lebens- und Ehejahre.' },
    ...couples.map(couple => couple.partnership)
  ],
  parentages: [
    ...createParentages([historicalAnchor], base.partnerships[0].participantIds, foundingId, {
      type: 'claimed', certainty: 'unknown', notes: 'Kontinuität der Linie über nicht überlieferte Generationen.',
      extensions: { timeJumpId: historicalGap.id }
    }),
    ...couples.flatMap(({ childIds, partnership }) => createParentages(childIds, partnership.participantIds, partnership.id))
  ],
  cadetBranches: couples.filter(couple => couple.marriedAway).map(({ partnership }) => createMarriedAwayBranch({
    id: `married-away-${partnership.participantIds[0]}`, name: 'Unbekanntes Haus',
    parentPartnershipId: partnership.id, houseId: '', targetFamilyId: 'haus-unbekannt',
    notes: 'Die wegverheiratete Linie endet im Sêlfaen-Stammbaum.', extensions: { chartAlignBelowPartnership: true }
  })),
  timeJumps: [{
    ...historicalGap, childIds: [historicalAnchor],
    notes: 'Die genealogische Überlieferung setzt mit Eurddan ein. Die dazwischenliegenden Generationen sind unbekannt.',
    extensions: { preparedPlaceholder: false }
  }],
  lineage: { ...base.lineage, crestSubtitle: 'Sakralmetallhandwerk · im Dienst der Eneiniog' },
  view: { ...base.view, focusPersonId: familyHead, limitGenerations: false },
  extensions: {
    ...base.extensions, blankFamily: false, preparedTimeJump: false, sourceRevision: 1,
    chartLayoutPolicy: 'strict-v1', authoredOn: '2026-12-02',
    chartAlignLineageOriginOverPersonId: historicalAnchor,
    sourceNote: 'Nutzerergänzung vom 2. Dezember 2026: Sêlfaen als bürgerliche Gwynthorer Handwerkerfamilie im Dienst der Eneiniog. Kirchliche Metallarbeiten und Ausrüstung für Kleriker im Waffendienst waren vor der Stammbaum-Ausarbeitung festgelegt. Namen, Lebensjahre, Werkstattverantwortung und vier bekannte Generationen sind die neue redaktionelle Ausgestaltung. Gründer, eingeheiratete Personen und die Zielhäuser der Wegverheiratungen sind nicht namentlich überliefert.'
  }
});
