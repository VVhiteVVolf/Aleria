import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from '../family-record-builders.js';
import { sourceManagedFields } from '../source-family-field-upgrade.js';
import { ALERIA_CURRENT_YEAR } from '../../config/chronology.js';
import { CELTIGERNS_WACHT_PEDIGREES } from './family-pedigrees.js';

export const CELTIGERNS_WACHT_STRUCTURE_REVISION = 4;
const RELATIVE_NAMES_REVISION = 5;
const RELATIVE_CHRONOLOGY_REVISION = 6;
const RELATIVE_PORTRAITS_REVISION = 7;

function withRevisedBirth(extensions, previousBirth) {
  if (!previousBirth) return extensions;
  return sourceManagedFields({
    ...extensions,
    registryManagedFieldPreviousValues: {
      ...extensions.registryManagedFieldPreviousValues,
      birth: [...(extensions.registryManagedFieldPreviousValues.birth || []), previousBirth],
    },
  }, ['birth'], RELATIVE_CHRONOLOGY_REVISION);
}

function placePortrait(person, birth, single, previousBirth) {
  const year = String(birth);
  const estimate = person.extensions.portraitAge === ALERIA_CURRENT_YEAR - birth ? year : `${year}?`;
  return {
    ...person,
    birth: estimate,
    status: 'alive',
    extensions: withRevisedBirth(sourceManagedFields({
      ...person.extensions,
      ...(single ? { draftSingle: true } : {}),
      portraitBirthEstimate: estimate.endsWith('?'),
      registryManagedFieldPreviousValues: {
        ...person.extensions.registryManagedFieldPreviousValues,
        birth: [''],
        status: ['unknown', 'alive'],
      },
    }, ['birth', 'status'], CELTIGERNS_WACHT_STRUCTURE_REVISION), previousBirth),
  };
}

function makeRelative(source, houseId, entry, { singles, fallen, anchor, previousBirths }) {
  const [key, givenName, sex, birth, death] = entry;
  const id = `planung-${source.slug}-${key}`;
  const portrait = source.portraits[id] || '';
  const isSingle = singles.includes(key);
  const warDeath = fallen?.includes(key);
  const formerName = sex === 'female' ? 'Unbekannte Angehörige' : 'Unbekannter Angehöriger';
  const extensions = withRevisedBirth(sourceManagedFields({
    preparedPlaceholder: true,
    ...(warDeath ? { fallenInGreatWar: true } : {}),
    registryManagedFieldPreviousValues: {
      name: [formerName],
      notes: ['Namenloser Platz im Arbeitsstammbaum. Lebensjahre und Verwandtschaft sind Entwurfsdaten.'],
      ...(portrait ? { portrait: [''] } : {}),
    },
  }, ['name', 'notes'], RELATIVE_NAMES_REVISION), previousBirths?.[key]);
  return createFamilyPerson({
    id,
    name: `${givenName} ${source.name}`,
    sex,
    houseId,
    portrait,
    birth: String(birth),
    death: death ? String(death) : '',
    lineageRole: key === anchor ? 'mainline' : 'branch',
    title: warDeath ? 'Im Großen Krieg gefallen' : isSingle ? 'Ledig' : '',
    notes: 'Familienmitglied im Arbeitsstammbaum. Lebensjahre und Verwandtschaft sind Entwurfsdaten.',
    extensions: portrait ? sourceManagedFields(extensions, ['portrait'], RELATIVE_PORTRAITS_REVISION) : extensions,
  });
}

function makeFamilyGroup(spec, members, source, previousYear) {
  const { member, year, children, continuingChild } = spec;
  const person = members.get(member);
  const received = person.sex === 'male';
  const away = !received && children.length === 0;
  const partnerId = `partner-${person.id}`;
  const partner = createFamilyPerson({
    id: partnerId,
    name: received ? 'Unbekannte Partnerin' : 'Unbekannter Partner',
    worldPersonId: `person--${source.id}--${partnerId}`,
    sex: received ? 'female' : 'male',
    houseId: '',
    familyRole: 'married',
    status: person.death && year <= 1680 ? 'dead' : 'unknown',
    notes: away ? 'Die Ehe führt aus der Familie hinaus. Name und Herkunft des Partners sind offen.'
      : 'Name, Herkunft und Lebensdaten der eingeheirateten Person sind offen.',
    extensions: { preparedPlaceholder: true, portraitIntentionallyAbsent: true },
  });
  const extensions = {
    preparedPlaceholder: true,
    minimumAgeAtMarriage: 26,
    ...(continuingChild ? {
      chartAlignParentPairOverChildPersonId: members.get(continuingChild).id,
      chartPackLeafSiblingBranchesBesideAlignedChild: true,
    } : children.length > 1 ? { chartAlignChildGroupBelowParentPair: true } : {}),
  };
  const marriage = createMarriage(`heirat-${person.id}`, person.id, partner.id, {
    start: String(year),
    end: person.death,
    status: person.death ? 'ended' : 'active',
    certainty: 'unknown',
    notes: 'Heirat und Jahr sind im Arbeitsstammbaum eingeplant.',
    extensions: previousYear ? sourceManagedFields({
      ...extensions, registryManagedFieldPreviousValues: { start: [String(previousYear)] },
    }, ['start'], RELATIVE_CHRONOLOGY_REVISION) : extensions,
  });
  return { member, person, partner, marriage, children, away };
}

function appendChildEdges(group, members, plan, confirmed) {
  const { member, person, marriage, children } = group;
  return children.map(key => {
    const childId = members.get(key).id;
    const documentedParent = confirmed.get(childId);
    const inferredParent = plan.inferredParents?.[key] === member;
    if (documentedParent && documentedParent !== person.id) throw new Error(`Belegte Elternschaft fehlt am Zweig ${childId}.`);
    const [edge] = createParentages([childId], documentedParent || inferredParent ? [person.id] : marriage.participantIds, marriage.id, {
      certainty: documentedParent ? 'confirmed' : inferredParent ? 'probable' : 'unknown',
      legitimacy: 'unknown',
      notes: documentedParent ? '' : inferredParent ? 'Aus der Altersfolge der Porträts abgeleitete Elternschaft.'
        : 'Vorgesehene Verwandtschaft im Arbeitsstammbaum.',
      extensions: documentedParent ? sourceManagedFields({
        registryManagedFieldPreviousValues: { partnershipId: [''] },
      }, ['partnershipId'], CELTIGERNS_WACHT_STRUCTURE_REVISION) : { preparedPlaceholder: true },
    });
    return edge;
  });
}

export function withCeltigernsWachtStructureDraft(family, source) {
  const { slug, childrenByParent = {} } = source;
  const plan = CELTIGERNS_WACHT_PEDIGREES[slug];
  const { houseId } = family.lineage;
  const confirmed = new Map(Object.entries(childrenByParent).flatMap(([parent, children]) => children.map(child => [child, parent])));
  const known = new Map(family.persons.map(person => [person.id, person]));
  const members = new Map(plan.relatives.map(entry => [entry[0], makeRelative(source, houseId, entry, plan)]));
  for (const [key, birth] of Object.entries(plan.portraitBirths)) {
    const person = known.get(`${key}-${slug}`);
    if (!person) throw new Error(`Porträtperson fehlt im Quelleninventar: ${slug}/${key}`);
    members.set(key, placePortrait(person, birth, plan.singles.includes(key), plan.previousBirths?.[key]));
  }
  const groups = plan.marriages.map(spec => makeFamilyGroup(spec, members, source, plan.previousMarriages?.[spec.member]));
  const rootIds = plan.roots.map(key => members.get(key).id);
  const anchor = members.get(plan.anchor).id;
  const [previousGap] = family.timeJumps;
  const firstYear = Math.min(...plan.roots.map(key => Number(members.get(key).birth)));
  const gap = {
    ...previousGap,
    childIds: rootIds,
    toYear: String(firstYear),
    label: 'Nicht einzeln überlieferte Generationen',
    notes: 'Der Zeitsprung führt zu den ältesten dargestellten Angehörigen. Ihre Lebensjahre sind Arbeitsdaten.',
    extensions: sourceManagedFields({
      ...previousGap.extensions,
      preparedPlaceholder: false,
      registryManagedFieldPreviousValues: {
        toYear: [''],
        label: [previousGap.label, 'Überlieferungslücke · Anschluss der Zweige offen'],
        notes: [previousGap.notes, 'Nach der Überlieferungslücke folgen die bekannten Angehörigen und drei vorbereitete Linien. Ihre gemeinsame Anordnung belegt keine Verwandtschaft.'],
      },
    }, ['toYear', 'label', 'notes'], CELTIGERNS_WACHT_STRUCTURE_REVISION),
  };
  const [founderMarriage] = family.partnerships;
  const outgoing = groups.filter(group => group.away).map(group => ({
    houseId: `house-unbekannt-${group.person.id}`,
    group,
  }));
  return {
    ...family,
    houses: [...family.houses, ...outgoing.map(({ houseId: targetId }) => ({
      id: targetId, name: 'Unbekanntes Haus', emblem: '', status: 'active',
    }))],
    persons: [
      ...family.persons.filter(person => person.id.endsWith('-gruender') || person.id.endsWith('-gruenderin')),
      ...members.values(),
      ...groups.map(group => group.partner),
    ],
    partnerships: [founderMarriage, ...groups.map(group => group.marriage)],
    parentages: [
      ...createParentages(rootIds, founderMarriage.participantIds, founderMarriage.id, {
        type: 'claimed', certainty: 'unknown', notes: 'Herkunft über den Zeitsprung.',
        extensions: { timeJumpId: gap.id, preparedPlaceholder: true },
      }),
      ...groups.flatMap(group => appendChildEdges(group, members, plan, confirmed)),
    ],
    cadetBranches: outgoing.map(({ houseId: targetId, group }) => createMarriedAwayBranch({
      id: `wegverheiratet-${group.person.id}`,
      name: 'Unbekanntes Haus',
      parentPartnershipId: group.marriage.id,
      subtitle: 'Wegverheiratet',
      houseId: targetId,
      targetFamilyId: 'haus-unbekannt',
      crestFrame: 'iron',
      extensions: { chartAlignBelowPartnership: true, preparedPlaceholder: true },
    })),
    timeJumps: [gap],
    view: { ...family.view, focusPersonId: anchor },
    extensions: {
      ...family.extensions,
      sourceRevision: RELATIVE_PORTRAITS_REVISION,
      registryManagedEntitySourceRevision: 1,
      chartAlignLineageOriginOverPersonId: anchor,
      registryManagedExtensionFields: ['chartAlignLineageOriginOverPersonId', 'sourceNote'],
      registryManagedExtensionFieldRevisions: {
        chartAlignLineageOriginOverPersonId: CELTIGERNS_WACHT_STRUCTURE_REVISION,
        sourceNote: CELTIGERNS_WACHT_STRUCTURE_REVISION,
      },
    },
  };
}
