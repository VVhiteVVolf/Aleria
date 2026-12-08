import { createWorldPersonId } from '../domain/family-schema.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from './blank-house-family-factory.js';
import { createLlamreisHouseProfile } from './celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from './family-record-builders.js';
import { withHandwerksfamilienPortraits } from './gwynthor-handwerksfamilien-portraits.js';
import { HOUSE_LLETHWYN_PORTRAITS } from './house-llethwyn-portraits.js';

const familyId = 'haus-llethwyn';
const personId = givenName => `${givenName.toLowerCase()}-llethwyn`;
const anchorId = personId('Iorwerin');
const base = createFounderTimeJumpPlaceholderHouseFamily({
  id: familyId,
  title: 'Haus Llethwyn',
  emblem: 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Llethwyn/llethwyn-wappen-v1.png',
  houseProfile: createLlamreisHouseProfile('commoner', 'Gwynthor'),
  description: 'Bürgerliche Familie aus Gwynthor mit drei fortgeführten Linien. Der ausgearbeitete Stamm beginnt mit Iorwerin und reicht bis ins Jahr 1740.',
  toYear: '1657',
  timeJumpLabel: 'Nicht einzeln überlieferte Generationen bis Iorwerin Llethwyn'
});
const houseId = base.lineage.houseId;

const birthFamily = [
  // Älteste konkret dargestellte Generation und ihre Kinder.
  { givenName: 'Iorwerin', sex: 'male', birth: '1657', death: '1734', lineageRole: 'mainline' },
  { givenName: 'Anarawd', sex: 'male', birth: '1685', lineageRole: 'mainline' },
  { givenName: 'Seren', sex: 'female', birth: '1686' },
  { givenName: 'Elain', sex: 'female', birth: '1690' },
  { givenName: 'Eirian', sex: 'female', birth: '1692' },
  { givenName: 'Elidyr', sex: 'male', birth: '1698' },

  // Anarawds Hauptlinie.
  { givenName: 'Lleucu', sex: 'female', birth: '1712', lineageRole: 'mainline' },
  { givenName: 'Madryn', sex: 'male', birth: '1714' },
  { givenName: 'Ithel', sex: 'male', birth: '1718', death: '1736' },
  { givenName: 'Ioan', sex: 'male', birth: '1720' },
  { givenName: 'Delyth', sex: 'female', birth: '1726' },
  { givenName: 'Emrys', sex: 'male', birth: '1739', lineageRole: 'mainline' },

  // Serens und Elidyrs fortgeführte Nebenlinien.
  { givenName: 'Tegwen', sex: 'female', birth: '1713' },
  { givenName: 'Aled', sex: 'male', birth: '1714' },
  { givenName: 'Cynan', sex: 'male', birth: '1719' },
  { givenName: 'Nia', sex: 'female', birth: '1726' },
  { givenName: 'Teleri', sex: 'female', birth: '1730' }
].map(({ givenName, ...details }) => createFamilyPerson({
  ...details, id: personId(givenName), name: `${givenName} Llethwyn`, houseId
}));

const households = [
  { member: 'Iorwerin', start: '1683', end: '1734', spouse: { birth: '1657', death: '1738', sex: 'female' }, children: ['Anarawd', 'Seren', 'Elain', 'Eirian', 'Elidyr'] },
  { member: 'Anarawd', start: '1711', spouse: { birth: '1684', sex: 'female' }, children: ['Lleucu', 'Madryn', 'Ithel', 'Ioan', 'Delyth'] },
  { member: 'Seren', start: '1712', spouse: { birth: '1686', sex: 'male' }, children: ['Tegwen', 'Aled', 'Cynan'], alignChildGroup: true },
  { member: 'Elain', start: '1717', spouse: { birth: '1688', sex: 'male' }, marriedAway: true },
  { member: 'Eirian', start: '1720', spouse: { birth: '1691', sex: 'male' }, marriedAway: true },
  { member: 'Elidyr', start: '1725', spouse: { birth: '1697', sex: 'female' }, children: ['Nia', 'Teleri'], alignChildGroup: true },
  { member: 'Lleucu', start: '1738', spouse: { birth: '1710', sex: 'male' }, children: ['Emrys'] },
  { member: 'Tegwen', start: '1739', spouse: { birth: '1710', sex: 'male' }, marriedAway: true }
].map(({ member, start, end, spouse, children = [], marriedAway = false, alignChildGroup = false }) => {
  const memberId = personId(member);
  const spouseId = `partner-${memberId}`;
  const childIds = children.map(personId);
  const partner = createFamilyPerson({
    ...spouse, id: spouseId, name: spouse.sex === 'female' ? 'Unbekannte Partnerin' : 'Unbekannter Partner',
    worldPersonId: createWorldPersonId(familyId, spouseId), houseId: '', familyRole: 'married'
  });
  const partnership = createMarriage(`marriage-${memberId}`, memberId, spouseId, {
    start, end, status: end ? 'ended' : 'active',
    extensions: {
      minimumAgeAtMarriage: 26,
      ...(childIds.length === 1 ? { chartAlignParentPairOverChildPersonId: childIds[0] } : {}),
      ...(alignChildGroup ? { chartAlignChildGroupBelowParentPair: true } : {})
    }
  });
  return { partner, partnership, childIds, marriedAway };
});

const [historicalGap] = base.timeJumps;
const [founderMarriage] = base.partnerships;

export const HOUSE_LLETHWYN_FAMILY = withHandwerksfamilienPortraits({
  ...base,
  persons: [
    ...base.persons.map(founder => createFamilyPerson({
      ...founder,
      name: founder.sex === 'female' ? 'Unbekannte Gründerin' : 'Unbekannter Gründer',
      title: '', tags: []
    })),
    ...birthFamily,
    ...households.map(({ partner }) => partner)
  ],
  partnerships: [
    { ...founderMarriage, status: 'ended', certainty: 'unknown', notes: '' },
    ...households.map(({ partnership }) => partnership)
  ],
  parentages: [
    ...createParentages([anchorId], founderMarriage.participantIds, founderMarriage.id, {
      type: 'claimed', certainty: 'unknown', extensions: { timeJumpId: historicalGap.id }
    }),
    ...households.flatMap(({ childIds, partnership }) => createParentages(childIds, partnership.participantIds, partnership.id))
  ],
  cadetBranches: households.filter(({ marriedAway }) => marriedAway).map(({ partnership }) => createMarriedAwayBranch({
    id: `wegverheiratet-${partnership.participantIds[0]}`, name: 'Unbekanntes Haus',
    parentPartnershipId: partnership.id, houseId: '', targetFamilyId: 'haus-unbekannt',
    subtitle: 'Wegverheiratet', crestFrame: 'iron',
    extensions: { chartAlignBelowPartnership: true }
  })),
  timeJumps: [{
    ...historicalGap, childIds: [anchorId], notes: 'Zwischengenerationen sind nicht einzeln überliefert.',
    extensions: { preparedPlaceholder: false }
  }],
  lineage: { ...base.lineage, crestSubtitle: 'Bürgerliche Familie · Gwynthor' },
  view: { ...base.view, focusPersonId: anchorId, limitGenerations: false },
  extensions: {
    ...base.extensions, blankFamily: false, preparedTimeJump: false, sourceRevision: 1,
    authoredOn: '2026-12-08', chartLayoutPolicy: 'strict-v1', chartAlignLineageOriginOverPersonId: anchorId,
    sourceNote: 'Struktureller Entwurf nach dem Gwynthorer Familienbauplan. Namen, Lebensjahre und Beziehungen sind redaktionell ausgearbeitet. Die drei fortgeführten Linien gehen auf Anarawd, Seren und Elidyr zurück.'
  }
}, HOUSE_LLETHWYN_PORTRAITS);
