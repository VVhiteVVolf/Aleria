import { createWorldPersonId } from '../../domain/family-schema.js';
import { createFounderTimeJumpPlaceholderHouseFamily } from '../blank-house-family-factory.js';
import { createFamilyPerson, createMarriage, createMarriedAwayBranch, createParentages } from '../family-record-builders.js';
import { preserveSourceEntityBoundaries, preserveSourceMetadataBoundaries, replaceSourceManagedFieldValues, sourceManagedFields } from '../source-family-field-upgrade.js';
import { courtHouses } from './court-houses.js';
import { martialHouses } from './martial-houses.js';
import { cenyrBranchPortraits, previousCenyrPortraitPaths, recoveredCenyrPortraits } from './portraits.js';
import { withMyrgathPortraitRevision } from './myrgath-portrait-revision.js';
import { tradeHouses } from './trade-houses.js';

const plans = { ...courtHouses, ...martialHouses, ...tradeHouses };
export const CENYR_FAMILY_BRANCH_IDS = Object.freeze(Object.keys(plans));
const authoredOn = '2026-11-28';
const draftSource = 'cenyr-family-branches-20261128';
export const GWLANNOR_EMBLEM = 'assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Gwlannor/gwlannor-emblem-v1.png';

export const HOUSE_GWLANNOR_BRANCH_BASE = createFounderTimeJumpPlaceholderHouseFamily({
  id: 'haus-gwlannor', title: 'Haus Gwlannor', emblem: GWLANNOR_EMBLEM,
  houseProfile: {
    rankId: 'commoner',
    folderPath: ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'],
    seat: 'Gwynthor',
    liegeHouseId: 'haus-saethwyr'
  },
  description: tradeHouses['haus-gwlannor'].description,
  toYear: '1639',
});

function makeMember(entry, home, portraits, revision) {
  const [given, sex, birth, title, death] = entry;
  const id = `${given.toLowerCase()}-${home.slug}`;
  const portrait = portraits[id];
  const extensions = { cenyrBranchDraft: draftSource, ...(death === 1720 ? { fallenInGreatWar: true } : {}) };
  return createFamilyPerson({
    id, name: `${given} ${home.surname}`, sex, birth: String(birth), death: death ? String(death) : '',
    title, houseId: home.houseId, worldPersonId: createWorldPersonId(home.id, id), portrait,
    lineageRole: id === 'saithor-gwlannor' ? 'mainline' : 'branch',
    notes: 'Name, Lebensjahre und Verwandtschaft sind redaktionelle Entwurfsdaten.',
    extensions: portrait ? sourceManagedFields({
      ...extensions, registryManagedFieldPreviousValues: { portrait: [''] }
    }, ['portrait'], revision) : extensions
  });
}

function makeHousehold(member, beginning, children, home, continuing) {
  const away = children.length === 0;
  const partner = createFamilyPerson({
    id: `partner-${member.id}`, name: member.sex === 'male' ? 'Unbekannte Partnerin' : 'Unbekannter Partner',
    sex: member.sex === 'male' ? 'female' : 'male', worldPersonId: createWorldPersonId(home.id, `partner-${member.id}`),
    houseId: '', familyRole: 'married',
    notes: 'Name, Herkunft und genaue Lebensdaten sind offen.',
    extensions: { preparedPlaceholder: true, portraitIntentionallyAbsent: true }
  });
  const marriage = createMarriage(`marriage-${member.id}`, member.id, partner.id, {
    start: String(beginning), end: member.death, status: member.death ? 'ended' : 'active', certainty: 'unknown',
    notes: 'Verbindung im redaktionellen Arbeitsstammbaum.',
    extensions: {
      minimumAgeAtMarriage: 26,
      ...(children.length === 1 ? { chartAlignParentPairOverChildPersonId: children[0] } : {}),
      ...(children.length > 1 && children.every(id => !continuing.has(id)) ? { chartAlignChildGroupBelowParentPair: true } : {})
    }
  });
  return {
    partner, marriage,
    parentages: createParentages(children, marriage.participantIds, marriage.id, { certainty: 'unknown' }),
    branch: away ? createMarriedAwayBranch({
      id: `wegverheiratet-${member.id}`, name: 'Unbekanntes Haus', subtitle: 'Wegverheiratet',
      parentPartnershipId: marriage.id, targetFamilyId: 'haus-unbekannt', crestFrame: 'iron',
      extensions: { chartAlignBelowPartnership: true }
    }) : null
  };
}

function extendGap(base, plan, personFor) {
  if (!plan.roots?.length) return { timeJumps: base.timeJumps, originLinks: [] };
  const gap = plan.gap ? base.timeJumps.find(gap => gap.id === plan.gap) : base.timeJumps[0];
  const roots = plan.roots.map(personFor);
  const rootIds = roots.map(person => person.id);
  const earlierRootIds = roots.filter(person => person.death && Number.parseInt(person.birth, 10) <= Number.parseInt(gap.toYear, 10))
    .map(person => person.id);
  const existingYear = Number.parseInt(gap.toYear, 10) || Infinity;
  const toYear = String(Math.min(existingYear, ...roots.map(person => Number.parseInt(person.birth, 10))));
  const changed = replaceSourceManagedFieldValues(gap, {
    childIds: [...earlierRootIds, ...gap.childIds, ...rootIds.filter(id => !earlierRootIds.includes(id))], toYear,
    label: 'Nicht einzeln überlieferte Generationen',
  }, plan.revision);
  const sourcePair = base.partnerships.find(pair => pair.id === gap.parentPartnershipId);
  const parents = sourcePair?.participantIds || [gap.parentPersonId].filter(Boolean);
  return {
    timeJumps: base.timeJumps.map(jump => jump.id === gap.id ? changed : jump),
    originLinks: createParentages(rootIds, parents, gap.parentPartnershipId, {
      type: 'claimed', certainty: 'unknown', notes: 'Herkunft über den Zeitsprung.',
      extensions: { timeJumpId: gap.id }
    })
  };
}

function existingPersonUpdate(person, plan, portraits, revision) {
  const sourcePortrait = portraits[person.id];
  const previousPortrait = previousCenyrPortraitPaths[person.id];
  const facts = plan.people?.[person.id];
  const edited = facts ? replaceSourceManagedFieldValues(person, facts, plan.revision) : person;
  if (!sourcePortrait || (edited.portrait && edited.portrait !== previousPortrait)) return edited;
  const previousValues = previousPortrait ? { portrait: [previousPortrait] } : {};
  return replaceSourceManagedFieldValues(edited, { portrait: sourcePortrait }, revision, previousValues);
}

function collectExistingHouseholdChildren(base, plan, personFor) {
  return Object.entries(plan.children || {}).flatMap(([id, names]) => {
    const partnership = base.partnerships.find(pair => pair.id === id);
    if (!partnership) throw new Error(`Elternpartnerschaft fehlt: ${base.document.id}/${id}.`);
    return createParentages(names.map(name => personFor(name).id), partnership.participantIds, id, {
      certainty: 'unknown'
    });
  });
}

export function withCenyrFamilyBranches(family) {
  const plan = plans[family?.document.id];
  if (!plan) return family;
  const base = preserveSourceEntityBoundaries(preserveSourceMetadataBoundaries(family), { preserveImplicitFieldOwnership: true });
  const { id, title } = base.document;
  const home = { id, slug: id.replace(/^haus-/, ''), surname: title.replace(/^Haus /, ''), houseId: base.lineage.houseId };
  const portraits = { ...cenyrBranchPortraits[id], ...recoveredCenyrPortraits[id] };
  const portraitRevision = plan.revision + (cenyrBranchPortraits[id] ? 1 : 0);
  const { existingPortraitRevisions = {} } = plan;
  const revision = Math.max(base.extensions.sourceRevision || 0, portraitRevision, ...Object.values(existingPortraitRevisions));
  const additions = plan.members.map(entry => makeMember(entry, home, portraits, portraitRevision));
  const existing = base.persons.map(person => existingPersonUpdate(person, plan, portraits,
    existingPortraitRevisions[person.id] ?? portraitRevision));
  const byId = new Map([...existing, ...additions].map(person => [person.id, person]));
  const personFor = name => {
    const person = byId.get(name) || byId.get(`${name.toLowerCase()}-${home.slug}`);
    if (!person) throw new Error(`Familienmitglied fehlt: ${id}/${name}.`);
    return person;
  };
  const continuing = new Set((plan.households || []).map(([name]) => personFor(name).id));
  const households = (plan.households || []).map(([name, start, children]) => makeHousehold(
    personFor(name), start, children.map(name => personFor(name).id), home, continuing
  ));
  const { timeJumps, originLinks } = extendGap(base, plan, personFor);
  const additionalLinks = collectExistingHouseholdChildren(base, plan, personFor);
  const previousNote = base.extensions.sourceNote || '';
  const sourceNote = plan.sourceNoteEdit ? previousNote.replace(...plan.sourceNoteEdit) : previousNote;
  return withMyrgathPortraitRevision({
    ...base,
    document: { ...base.document, description: plan.description },
    persons: [...existing, ...additions, ...households.map(household => household.partner)],
    partnerships: [...base.partnerships, ...households.map(household => household.marriage)],
    parentages: [...base.parentages, ...originLinks, ...additionalLinks, ...households.flatMap(household => household.parentages)],
    cadetBranches: [...base.cadetBranches, ...households.map(household => household.branch).filter(Boolean)],
    timeJumps,
    ...(id === 'haus-gwlannor' ? {
      view: { ...base.view, focusPersonId: 'saithor-gwlannor', limitGenerations: false },
      lineage: { ...base.lineage, crestSubtitle: 'Gwynthorer Schiffbauerhaus' }
    } : {}),
    extensions: {
      ...base.extensions, blankFamily: false, sourceRevision: revision, authoredOn,
      sourceNote: [sourceNote, plan.notes].filter(Boolean).join(' '),
      registryManagedExtensionFields: [...new Set([...(base.extensions.registryManagedExtensionFields || []), 'sourceNote'])],
      registryManagedExtensionFieldRevisions: { ...base.extensions.registryManagedExtensionFieldRevisions, sourceNote: plan.revision },
      registryManagedDocumentFields: [...new Set([...(base.extensions.registryManagedDocumentFields || []), 'description'])],
      registryManagedDocumentFieldRevisions: { ...base.extensions.registryManagedDocumentFieldRevisions, description: plan.revision }
    }
  });
}
