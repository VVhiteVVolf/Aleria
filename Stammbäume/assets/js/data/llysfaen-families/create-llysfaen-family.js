import { createWorldPersonId } from '../../domain/family-schema.js';
import { formatAge } from '../../domain/person-presentation.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from '../blank-house-family-factory.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from '../family-record-builders.js';
import { LLYSFAEN_PORTRAITS, LLYSFAEN_PREVIOUS_PORTRAITS } from './portraits.js';
import { ORTSQUELLE_DUTY_PORTRAITS, ORTSQUELLE_ORIGINALS, ORTSQUELLE_PORTRAITS } from './ortsquelle-portraits.js';

const GENEALOGY_REVISION = 5;
const WATCH_DUTY_REVISION = 7;
const ORTSQUELLE_REVISION = 9;
const MINIMUM_MARRIAGE_AGE = 26;
const KNOWN_PEOPLE = new Set([
  'bedwyr-jernigan', 'meurig-glyn', 'anwen-crewe', 'urien-crewe', 'gareth-talfryn',
  'iestin-blevis', 'malwyn-brogar', 'marve-brogar', 'tilly-brogar', 'nadya-brogar',
  'taliesin-jernigan', 'cadoc-glyn', 'eilian-talfryn', 'garan-blevis'
]);

function biographyStats(person) {
  return [
    ['Vollständiger Name', person.name],
    ['Tätigkeit', person.title],
    ['Geboren', person.birth],
    ['Gestorben', person.death || (person.status === 'dead' ? 'Jahr unbekannt' : '')],
    ['Alter', person.status === 'dead' && !person.death ? '' : formatAge(person)]
  ].filter(([, value]) => value).map(([label, value]) => ({ label, value }));
}

function addPersonBiography(person, attestation, portraitPages) {
  if (!person.notes) return person;
  return {
    ...person,
    extensions: {
      ...person.extensions,
      biographyModule: {
        schema: 'aleria.biography-module',
        schemaVersion: 1,
        stats: biographyStats(person),
        biography: {
          ...portraitPages,
          biographyTitle: 'Aus der Familienchronik',
          biographyText: person.notes,
          footer: attestation === 'source' ? 'Lebensdaten und ergänzte Verwandtschaft im Entwurf' : 'Genealogischer Entwurf'
        }
      }
    }
  };
}

function portraitBiography(personId, watchDuty) {
  if (watchDuty) {
    const civilian = ORTSQUELLE_PORTRAITS[personId];
    return civilian ? {
      portraitStages: [civilian],
      portraitCaptions: ['Im Llysfaener Wachdienst', 'In Zivil']
    } : {};
  }
  const original = ORTSQUELLE_ORIGINALS[personId];
  return original ? {
    portraitStages: [original],
    portraitCaptions: ['Neufassung nach der Ortsquelle', 'Original aus der Ortsquelle']
  } : { portraitCaptions: ['Porträtentwurf nach Familienvorlagen'] };
}

function biographyMetadata(portraitPages, previousPortraits, previousNotes, person, sourceCorrections) {
  const corrections = [];
  if (previousNotes.length) {
    corrections.push({ path: ['biography', 'biographyText'], previousValues: previousNotes, value: person.notes });
  }
  if (sourceCorrections?.birth || sourceCorrections?.title) {
    const previousPerson = {
      ...person,
      birth: sourceCorrections.birth?.[0] ?? person.birth,
      title: sourceCorrections.title?.[0] ?? person.title
    };
    corrections.push({ path: ['stats'], previousValues: [biographyStats(previousPerson)], value: biographyStats(person) });
  }
  if (portraitPages.portraitCaptions) {
    corrections.push({ path: ['biography', 'portraitCaptions'], previousValues: [[], ['', '', '', '', '']], matchMissing: true, value: portraitPages.portraitCaptions });
  }
  if (portraitPages.portraitStages) {
    corrections.push({ path: ['biography', 'portraitStages'], previousValues: [[], ['', '', '', '']], matchMissing: true, value: portraitPages.portraitStages });
    if (previousPortraits.length) {
      corrections.push({ path: ['biography', 'portraitStages', '0'], previousValues: previousPortraits, value: portraitPages.portraitStages[0] });
    }
  }
  if (previousPortraits.length) {
    corrections.push({ path: ['biography', 'portrait'], previousValues: previousPortraits, value: '' });
  }
  if (!corrections.length) return {};
  return {
    registryManagedExtensionFields: ['biographyModule'],
    registryManagedExtensionFieldRevisions: { biographyModule: ORTSQUELLE_REVISION },
    registryManagedExtensionFieldMergeModes: { biographyModule: 'replace-known-paths' },
    registryManagedExtensionFieldCorrections: { biographyModule: corrections }
  };
}

function registerPerson(familyId, houseId, person) {
  const { appearance, watchDuty, worldFamilyId, sourceCorrections, ...details } = person;
  const attestation = KNOWN_PEOPLE.has(details.id) ? 'source' : 'draft';
  const portrait = (watchDuty && ORTSQUELLE_DUTY_PORTRAITS[details.id]) || ORTSQUELLE_PORTRAITS[details.id] || '';
  const legacyPortrait = LLYSFAEN_PORTRAITS[details.id];
  const previousPortraits = [...new Set([...(LLYSFAEN_PREVIOUS_PORTRAITS[details.id] || []), legacyPortrait].filter(Boolean))];
  const notes = watchDuty ? `${details.notes} ${watchDuty}` : details.notes;
  const correctedFields = Object.keys(sourceCorrections || {});
  const portraitPages = portrait ? portraitBiography(details.id, watchDuty) : {};
  const previousNotes = watchDuty ? [details.notes] : sourceCorrections?.notes || [];
  const record = createFamilyPerson({
    ...details,
    ...(watchDuty ? { title: 'Ortswache von Llysfaen', notes } : {}),
    birth: String(details.birth || ''),
    death: String(details.death || ''),
    portrait,
    houseId: details.familyRole === 'married' ? '' : houseId,
    worldPersonId: createWorldPersonId(worldFamilyId || familyId, details.id),
    extensions: {
      appearance,
      llysfaenSource: {
        attestation,
        dates: 'draft',
        ...(portrait ? { portrait: ORTSQUELLE_ORIGINALS[details.id] ? 'ortsquelle-adaption' : 'familienentwurf' } : {})
      },
      ...(portrait ? {
        registryManagedFields: ['portrait', ...(watchDuty ? ['title', 'notes'] : []), ...correctedFields],
        registryManagedFieldRevisions: {
          portrait: ORTSQUELLE_REVISION,
          ...(watchDuty ? { title: WATCH_DUTY_REVISION, notes: WATCH_DUTY_REVISION } : {}),
          ...Object.fromEntries(correctedFields.map(field => [field, ORTSQUELLE_REVISION]))
        },
        registryManagedFieldPreviousValues: {
          portrait: ['', ...previousPortraits],
          ...(watchDuty ? { title: [details.title || ''], notes: [details.notes] } : {}),
          ...sourceCorrections
        }
      } : {}),
      ...(watchDuty ? { llysfaenWatchDuty: true } : {})
    }
  });
  Object.assign(record.extensions, biographyMetadata(portraitPages, previousPortraits, previousNotes, record, sourceCorrections));
  return addPersonBiography(record, attestation, portraitPages);
}

function unnamedPartner(familyId, person, union) {
  const { birth, death, sex, status } = union.partner || {};
  const partnerSex = sex || (person.sex === 'female' ? 'male' : 'female');
  const id = `partner-${person.id}`;
  return createFamilyPerson({
    id,
    name: partnerSex === 'female' ? 'Unbekannte Partnerin' : 'Unbekannter Partner',
    worldPersonId: createWorldPersonId(familyId, id),
    sex: partnerSex,
    status: status || (death ? 'dead' : union.marriedAway || !birth ? 'unknown' : 'alive'),
    birth: String(birth || ''),
    death: String(death || ''),
    houseId: '',
    familyRole: 'married',
    extensions: { portraitIntentionallyAbsent: true, llysfaenSource: { attestation: 'draft', dates: 'draft' } }
  });
}

function buildHouseholds(familyId, draft, peopleById) {
  const continuingParents = new Set(draft.unions.filter(union => union.children.length).map(union => union.person));
  return draft.unions.map(union => {
    const person = peopleById.get(union.person);
    const namedPartner = typeof union.partner === 'string';
    const partner = namedPartner ? peopleById.get(union.partner) : unnamedPartner(familyId, person, union);
    const end = [person.death, partner.death].filter(Boolean).sort()[0] || '';
    const continuingChild = union.continuingChild || union.children.find(id => continuingParents.has(id));
    const participants = union.partnershipKey ? [union.partnershipKey, person.id] : [person.id, partner.id];
    const marriage = createMarriage(`marriage-${union.partnershipKey || person.id}`, ...participants, {
      start: String(union.start || ''),
      end,
      status: union.ended || person.status === 'dead' || partner.status === 'dead' ? 'ended' : 'active',
      extensions: {
        minimumAgeAtMarriage: MINIMUM_MARRIAGE_AGE,
        llysfaenSource: { attestation: namedPartner && (person.id === 'malwyn-brogar' || union.partnershipKey) ? 'source' : 'draft' },
        ...(continuingChild ? {
          chartAlignParentPairOverChildPersonId: continuingChild,
          chartPackLeafSiblingBranchesBesideAlignedChild: true
        } : union.children.length > 1 ? { chartAlignChildGroupBelowParentPair: true } : {})
      }
    });
    return { person, partner, namedPartner, marriage, children: union.children, marriedAway: union.marriedAway, targetHouse: union.targetHouse };
  });
}

function markMovedParentage(previousFatherId) {
  if (!previousFatherId) return {};
  return {
    registryManagedFields: ['parentIds', 'partnershipId'],
    registryManagedFieldRevisions: { parentIds: ORTSQUELLE_REVISION, partnershipId: ORTSQUELLE_REVISION },
    registryManagedFieldPreviousValues: {
      parentIds: [[previousFatherId, `partner-${previousFatherId}`]],
      partnershipId: [`marriage-${previousFatherId}`]
    }
  };
}

export function createLlysfaenFamily(blankFamily, draft) {
  const familyId = blankFamily.document.id;
  const roots = draft.roots.map(id => draft.people.find(person => person.id === id));
  const firstYear = Math.min(...roots.map(person => person.birth));
  const description = draft.description;
  const base = createFounderTimeJumpPlaceholderHouseFamily({
    ...blankFamily.document,
    description,
    toYear: String(firstYear),
    timeJumpLabel: 'Nicht einzeln überlieferte Generationen'
  });
  const houseId = base.lineage.houseId;
  const founders = base.persons.map(founder => ({
    ...founder,
    name: founder.sex === 'female' ? 'Unbekannte Gründerin' : 'Unbekannter Gründer',
    worldPersonId: createWorldPersonId(familyId, founder.id)
  }));
  const founderMarriage = { ...base.partnerships[0], status: 'ended', certainty: 'unknown', notes: '' };
  const firstGap = {
    ...base.timeJumps[0],
    childIds: draft.roots,
    notes: 'Die dazwischenliegenden Generationen sind nicht einzeln überliefert.',
    extensions: { preparedPlaceholder: false }
  };
  const people = draft.people.map(person => registerPerson(familyId, houseId, person));
  const peopleById = new Map(people.map(person => [person.id, person]));
  const households = buildHouseholds(familyId, draft, peopleById);
  const outgoing = households.filter(household => household.marriedAway).map(({ person, marriage, targetHouse }) => ({
    person, marriage, houseId: targetHouse?.id || `house-unbekannt-${person.id}`,
    name: targetHouse?.name || 'Unbekanntes Haus',
    emblem: targetHouse?.emblem || '',
    targetFamilyId: targetHouse?.familyId || 'haus-unbekannt'
  }));
  const previous = blankFamily.extensions;

  return Object.freeze({
    ...blankFamily,
    document: { ...blankFamily.document, description },
    houses: [
      ...blankFamily.houses,
      ...outgoing.map(entry => ({ id: entry.houseId, name: entry.name, emblem: entry.emblem, status: 'active' }))
    ],
    persons: [...founders, ...people, ...households.filter(household => !household.namedPartner).map(household => household.partner)],
    partnerships: [founderMarriage, ...households.map(household => household.marriage)],
    parentages: [
      ...createParentages(draft.roots, founderMarriage.participantIds, founderMarriage.id, {
        type: 'claimed', certainty: 'unknown',
        notes: 'Familienzusammenhang über einen Überlieferungssprung.',
        extensions: { timeJumpId: firstGap.id }
      }),
      ...Object.entries(draft.sourceFathers || {}).flatMap(([childId, fatherId]) =>
        createParentages([childId], [fatherId], '', {
          legitimacy: 'unknown',
          notes: 'Vaterschaft ist in der Ortsquelle belegt. Zur Mutter liegt hier keine Namensangabe vor.',
          extensions: { llysfaenSource: { attestation: 'father-only' } }
        })),
      ...households.flatMap(({ marriage, children }) => createParentages(children, marriage.participantIds, marriage.id).map(parentage => ({
        ...parentage,
        extensions: {
          llysfaenSource: { attestation: parentage.childId === 'anwen-crewe' ? 'parents' : 'draft' },
          ...markMovedParentage(draft.sourceMoves?.[parentage.childId])
        }
      })))
    ],
    cadetBranches: outgoing.map(({ person, marriage, houseId: targetHouse, name, emblem, targetFamilyId }) => createMarriedAwayBranch({
      id: `wegverheiratet-${person.id}`,
      name,
      parentPartnershipId: marriage.id,
      houseId: targetHouse,
      targetFamilyId,
      emblem,
      crestFrame: 'iron',
      subtitle: 'Wegverheiratet',
      extensions: { chartAlignBelowPartnership: true }
    })),
    timeJumps: [firstGap],
    lineage: { ...blankFamily.lineage, ...base.lineage, crestSubtitle: 'Bürgerliches Haus aus Llysfaen' },
    view: { ...base.view, focusPersonId: draft.head, limitGenerations: false },
    extensions: {
      ...previous,
      blankFamily: false,
      sourceRevision: ORTSQUELLE_REVISION,
      registryManagedEntitySourceRevision: GENEALOGY_REVISION,
      chartLayoutPolicy: 'strict-v1',
      chartAlignLineageOriginOverPersonId: draft.roots[0],
      llysfaenGenealogyDraft: true,
      sourceNote: 'Ausbau nach Ortsakte und Aushängen von Llysfaen. Die gekennzeichneten Personenrollen sind überliefert. Ergänzte Generationen, Lebensdaten und Verbindungen sind genealogische Entwürfe.',
      registryManagedDocumentFields: [...previous.registryManagedDocumentFields, 'description'],
      registryManagedDocumentFieldRevisions: { ...previous.registryManagedDocumentFieldRevisions, description: GENEALOGY_REVISION },
      registryManagedDocumentFieldPreviousValues: { ...previous.registryManagedDocumentFieldPreviousValues, description: [blankFamily.document.description] },
      registryManagedExtensionFields: [...previous.registryManagedExtensionFields, 'blankFamily'],
      registryManagedExtensionFieldRevisions: { ...previous.registryManagedExtensionFieldRevisions, blankFamily: GENEALOGY_REVISION },
      registryManagedLineageFields: ['founderPartnershipId', 'crestSubtitle'],
      registryManagedLineageFieldRevisions: { founderPartnershipId: GENEALOGY_REVISION, crestSubtitle: GENEALOGY_REVISION },
      registryManagedLineageFieldPreviousValues: { founderPartnershipId: [''], crestSubtitle: [''] },
      registryManagedViewFields: ['focusPersonId'],
      registryManagedViewFieldRevisions: { focusPersonId: GENEALOGY_REVISION },
      registryManagedViewFieldPreviousValues: { focusPersonId: [''] }
    }
  });
}
