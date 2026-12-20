import { normalizeFamily } from '../../domain/family-schema.js';
import { createLlamreisHouseProfile } from '../celtigerns-wacht-house-profiles.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from '../family-record-builders.js';

// Each reviewed Gafyr workshop export retains
// its own person, world, relationship and time jump identifiers.
function member(person, review, houseId, founders) {
  const { surname, people, portraits, headId, founder } = review;
  const changes = people[person.id] || {};
  const married = person.familyRole === 'married';
  const founding = founders.includes(person.id);
  const anonymous = /^(?:unbekannt|\?)/iu.test(person.name);
  const givenName = founding && !married ? founder : person.name.replace(/^Sir /u, '');
  const partner = person.sex === 'female' ? 'Unbekannte Ehefrau' : 'Unbekannter Ehemann';
  const name = married ? (anonymous ? partner : person.name)
    : givenName.endsWith(' ' + surname) ? givenName : givenName + ' ' + surname;
  const draftFields = Object.keys(changes).filter(field => ['birth', 'death', 'sex'].includes(field));
  if (founding && !married) draftFields.push('name');
  return createFamilyPerson({
    ...person, ...changes, name, houseId: married ? '' : houseId,
    ...(founding ? { status: 'dead' } : {}),
    ...(person.id === headId ? { lineageRole: 'head' } : {}),
    portrait: portraits[person.id] || '',
    extensions: {
      ...person.extensions,
      ...(!portraits[person.id] ? { portraitIntentionallyAbsent: true } : {}),
      ...(draftFields.length ? { editorialFields: draftFields, sourceNote: 'Redaktionell ergänzt oder berichtigt. Siehe Quelleninventar zum Haus.' } : {})
    }
  });
}

function marriage(record, people, year, isFoundingPair) {
  const [a, b] = record.participantIds;
  const end = [people.get(a).death, people.get(b).death].filter(Boolean).sort()[0] || '';
  if (!year && !isFoundingPair) throw new Error('Ungeprüfte Ehe ' + record.id);
  return createMarriage(record.id, a, b, {
    ...record, start: isFoundingPair ? '' : String(year), end,
    status: end || isFoundingPair ? 'ended' : 'active',
    extensions: { ...record.extensions, ...(!isFoundingPair ? { minimumAgeAtMarriage: 26, editorialFields: ['start'] } : {}) }
  });
}

function parentage(record, couples, reviewedPair) {
  const pair = couples.get(reviewedPair || record.partnershipId);
  const [entry] = createParentages([record.childId], pair.participantIds, pair.id, {
    ...record, ...(reviewedPair ? {
      certainty: 'probable',
      extensions: { ...record.extensions, sourceNote: 'Mutter nach der Ehe des belegten Vaters zugeordnet.' }
    } : {})
  });
  return { ...entry, id: record.id };
}

function outgoingBranches(source, outgoing, couples) {
  return outgoing.map(pairId => {
    const existing = source.cadetBranches.find(branch => branch.parentPartnershipId === pairId);
    return createMarriedAwayBranch({
      id: existing?.id || 'wegheirat-' + pairId, name: 'Unbekanntes Haus',
      parentPartnershipId: pairId, targetFamilyId: 'haus-unbekannt',
      houseId: existing?.houseId || 'unknown-house-' + pairId, crestFrame: 'iron',
      subtitle: 'Wegverheiratet', founded: couples.get(pairId).start,
      extensions: { chartAlignBelowPartnership: true }
    });
  });
}

export function createGafyrKnightFamily(source, review) {
  const { surname, seat = 'Gwynthor', secondarySeat, since, motto, description, headId, seatPinId } = review;
  const slug = surname.toLowerCase();
  const id = 'haus-' + slug;
  const title = 'Haus ' + surname;
  const houseId = 'house-' + slug;
  const emblem = `assets/images/houses/Llamreis Ankunft/Ritterliche/${surname}/${slug}-wappen-v2.png`;
  const houseProfile = createLlamreisHouseProfile('knight', seat, {
    liegeHouseId: 'house-gafyr', liegeHouseName: 'Haus Gafyr',
    secondarySeats: secondarySeat ? [secondarySeat] : []
  });
  const founderId = source.lineage.founderPartnershipId;
  const founders = source.partnerships.find(pair => pair.id === founderId).participantIds;
  const persons = source.persons.map(person => member(person, review, houseId, founders));
  const people = new Map(persons.map(person => [person.id, person]));
  const partnerships = source.partnerships.map(pair => marriage(pair, people, review.marriages[pair.id], pair.id === founderId));
  const couples = new Map(partnerships.map(pair => [pair.id, pair]));
  const cadetBranches = outgoingBranches(source, review.outgoing || [], couples);
  const [gap] = source.timeJumps;
  const until = Math.min(...gap.childIds.map(child => Number(people.get(child).birth)));

  return Object.freeze(normalizeFamily({
    ...source, document: { id, title, description, motto, emblem, houseProfile },
    houses: [{ id: houseId, name: title, motto, emblem, status: 'active' },
      ...cadetBranches.map(branch => ({ id: branch.houseId, name: branch.name, status: 'unknown' }))],
    persons, partnerships, cadetBranches,
    parentages: source.parentages.map(row => parentage(row, couples, review.parentCouples?.[row.childId])),
    timeJumps: [{
      ...gap, fromYear: String(since), toYear: String(until), years: until - since,
      label: 'Nicht einzeln überlieferte Generationen',
      notes: 'Beginn des Ritterdienstes um ' + since + ', aus der Hauschronik geschätzt.'
    }],
    lineage: { ...source.lineage, houseId, crestSubtitle: 'Ritterhaus · ' + seat, crestFrame: 'silver' },
    view: { ...source.view, focusPersonId: headId },
    extensions: {
      ...source.extensions, blankFamily: false, sourceRevision: 1, chartLayoutPolicy: 'strict-v1',
      sourceDocumentId: source.document.id,
      sourceInventory: review.sourceInventory || 'assets/data/source-inventories/gafyr-ritterhaeuser-20261219/' + slug + '/inventory.json',
      registry: { folderPath: houseProfile.folderPath, folderIcons: houseProfile.folderIcons, unclassified: false },
      seatPinId, sourceNote: 'Gründername nach dem Rheunwaith-Namensarchiv. Ehedaten und markierte Lebensjahre sind redaktionelle Ansätze zur Chronologie. ' + review.sourceNote
    }
  }));
}
