import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createLlamreisHouseProfile } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { createWorldPersonId } from '../domain/family-schema.js';
import { withHandwerksfamilienPortraits } from './gwynthor-handwerksfamilien-portraits.js';
import { HOUSE_GLYNNAER_PORTRAITS } from './house-glynnaer-portraits.js';

const familyId = 'haus-glynnaer';
const emblem = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Glynnaer/glynnaer-wappen-v1.png';
const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: familyId,
  title: 'Haus Glynnaer',
  emblem,
  houseProfile: createLlamreisHouseProfile('commoner', 'Gwynthor'),
  description: 'Die Hauptlinie und drei Nebenlinien der Familie Glynnaer aus Gwynthor.',
  toYear: '1652',
  timeJumpLabel: 'Erste namentlich überlieferte Generation'
});
const houseId = base.lineage.houseId;

function member(givenName, sex, birth, { death = '', lineageRole = 'branch' } = {}) {
  return createFamilyPerson({
    id: `${givenName.toLowerCase()}-glynnaer`,
    name: `${givenName} Glynnaer`,
    houseId, sex, birth, death, lineageRole
  });
}

const aelwen = member('Aelwen', 'female', '1652', { death: '1734' });
const ceredan = member('Ceredan', 'male', '1655', { death: '1731', lineageRole: 'mainline' });
const cadwyn = member('Cadwyn', 'male', '1684', { lineageRole: 'mainline' });
const branoc = member('Branoc', 'male', '1687');
const neryssa = member('Neryssa', 'female', '1690');
const elgan = member('Elgan', 'male', '1693');
const rheon = member('Rheon', 'male', '1698');
const roswen = member('Roswen', 'female', '1713');

const households = [
  {
    person: ceredan, start: '1683', partnerBirth: '1657', partnerDeath: '1739',
    children: [cadwyn, branoc, neryssa, elgan, rheon]
  },
  {
    person: cadwyn, start: '1710', partnerBirth: '1683',
    children: [
      member('Eirwen', 'female', '1711'), roswen, member('Bedwyr', 'male', '1716', { lineageRole: 'mainline' }),
      member('Rhydan', 'male', '1719'), member('Mared', 'female', '1724')
    ]
  },
  {
    person: branoc, start: '1713', partnerBirth: '1687',
    children: [
      member('Goron', 'male', '1714'), member('Gwalwen', 'female', '1718', { death: '1735' }),
      member('Ynyran', 'male', '1723')
    ]
  },
  {
    person: elgan, start: '1720', partnerBirth: '1694',
    children: [
      member('Gwennan', 'female', '1722'), member('Myrwen', 'female', '1724'),
      member('Arthen', 'male', '1727'), member('Cynfrid', 'male', '1730')
    ]
  },
  {
    person: rheon, start: '1725', partnerBirth: '1698',
    children: [member('Menna', 'female', '1727')]
  },
  { person: aelwen, start: '1680', partnerBirth: '1649', partnerDeath: '1717', marriedAway: true, children: [] },
  { person: neryssa, start: '1718', partnerBirth: '1688', marriedAway: true, children: [] },
  { person: roswen, start: '1739', partnerBirth: '1710', marriedAway: true, children: [] }
];

const marriages = households.map(({ person, start, partnerBirth, partnerDeath = '', marriedAway, children }) => {
  const partnerId = `partner-${person.id}`;
  const partnerHouseId = marriedAway ? `house-unbekannt-${person.id}` : '';
  const partner = createFamilyPerson({
    id: partnerId,
    worldPersonId: createWorldPersonId(familyId, partnerId),
    name: marriedAway ? 'Unbekannter Ehepartner' : 'Unbekannte Ehepartnerin',
    sex: marriedAway ? 'male' : 'female',
    houseId: partnerHouseId,
    familyRole: 'married',
    birth: partnerBirth,
    death: partnerDeath
  });
  const end = [person.death, partnerDeath].filter(Boolean).sort()[0] || '';
  const alignment = children.length === 1
    ? { chartAlignParentPairOverChildPersonId: children[0].id }
    : children.length > 1 ? { chartAlignChildGroupBelowParentPair: true } : {};
  const marriage = createMarriage(`marriage-${person.id}`, person.id, partner.id, {
    start,
    end,
    status: end ? 'ended' : 'active',
    extensions: { minimumAgeAtMarriage: 26, ...alignment }
  });
  return { person, partner, marriage, children, marriedAway };
});

const founders = base.persons.map(person => createFamilyPerson({
  ...person,
  name: person.sex === 'female' ? 'Unbekannte Gründerin' : 'Unbekannter Gründer',
  title: '',
  tags: [],
  lineageRole: 'founder'
}));
const founderMarriage = { ...base.partnerships[0], status: 'ended', certainty: 'unknown', notes: '' };
const earlyGeneration = [aelwen, ceredan];
const gap = {
  ...base.timeJumps[0],
  childIds: earlyGeneration.map(person => person.id),
  notes: '',
  extensions: { preparedPlaceholder: false }
};
const outgoing = marriages.filter(({ marriedAway }) => marriedAway);

export const HOUSE_GLYNNAER_FAMILY = withHandwerksfamilienPortraits({
  ...base,
  houses: [
    ...base.houses,
    ...outgoing.map(({ partner }) => ({
      id: partner.houseId, name: 'Unbekanntes Haus', motto: '', emblem: '', status: 'active'
    }))
  ],
  persons: [
    ...founders,
    ...earlyGeneration,
    ...marriages.flatMap(({ partner, children }) => [partner, ...children])
  ],
  partnerships: [founderMarriage, ...marriages.map(({ marriage }) => marriage)],
  parentages: [
    ...createParentages(gap.childIds, founderMarriage.participantIds, founderMarriage.id, {
      type: 'claimed', certainty: 'unknown', extensions: { timeJumpId: gap.id }
    }),
    ...marriages.flatMap(({ marriage, children }) =>
      createParentages(children.map(child => child.id), marriage.participantIds, marriage.id)
    )
  ],
  cadetBranches: outgoing.map(({ person, partner, marriage }) => createMarriedAwayBranch({
    id: `wegverheiratet-${person.id}`,
    name: 'Unbekanntes Haus',
    subtitle: 'Wegverheiratet',
    parentPartnershipId: marriage.id,
    houseId: partner.houseId,
    targetFamilyId: 'haus-unbekannt',
    crestFrame: 'iron',
    extensions: { chartAlignBelowPartnership: true }
  })),
  timeJumps: [gap],
  view: { ...base.view, focusPersonId: ceredan.id, limitGenerations: false },
  extensions: {
    ...base.extensions,
    blankFamily: false,
    sourceRevision: 1,
    chartLayoutPolicy: 'strict-v1',
    chartAlignLineageOriginOverPersonId: ceredan.id,
    sourceNote: 'Struktureller Entwurf nach dem Bauplan der Gwynthorer Handwerksfamilien. Namen, Lebensdaten und Ehen der ergänzten Angehörigen sind Entwurfsangaben.'
  }
}, HOUSE_GLYNNAER_PORTRAITS);
