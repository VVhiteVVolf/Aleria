import { PARTNERSHIP_LABELS } from '../../config/family-colors.js';
import { createFamilyGraph } from '../../domain/family-graph.js';
import { presentPartnership } from '../../domain/partnership-presentation.js';
import {
  directParentageEvidence, isIdentifiedParent, MATRIX_KINSHIP_OPTIONS, matrixKinshipParentages, matrixSiblings
} from './relationship-parentage-evidence.js';
import { buildRelationshipPartnershipGroups } from './relationship-partnership-groups.js';

const SECTION_DEFINITIONS = Object.freeze([
  Object.freeze({ id: 'ancestors', title: 'Vorfahren', eyebrow: 'Woher die Linie stammt' }),
  Object.freeze({ id: 'collateral', title: 'Seitenlinien', eyebrow: 'Geschwister, Tanten, Onkel und Vettern' }),
  Object.freeze({ id: 'bonds', title: 'Verbindungen', eyebrow: 'Partner, Schwieger- und Stieffamilie' }),
  Object.freeze({ id: 'descendants', title: 'Nachkommen', eyebrow: 'Kinder und weitere direkte Linie' })
]);

const GUARDIANSHIP_OPTIONS = Object.freeze({ types: Object.freeze(['foster']) });
const STEP_OPTIONS = Object.freeze({ types: Object.freeze(['step']) });
const HISTORICAL_PARTNERSHIPS = new Set(['ended', 'divorced', 'widowed']);

function gendered(person, male, female, unknown) {
  if (person?.sex === 'male') return male;
  if (person?.sex === 'female') return female;
  return unknown;
}

function parentLabel(person, evidence = null) {
  if (evidence === 'biological-truth') return gendered(person, 'Biologischer Vater', 'Biologische Mutter', 'Biologischer Elternteil');
  const label = gendered(person, 'Vater', 'Mutter', 'Elternteil');
  return evidence === 'public-attribution' ? `Öffentlich als ${label} geführt` : label;
}

function childLabel(person, evidence) {
  if (evidence === 'biological-truth') return gendered(person, 'Biologischer Sohn', 'Biologische Tochter', 'Biologisches Kind');
  const label = gendered(person, 'Sohn', 'Tochter', 'Kind');
  return evidence === 'public-attribution' ? `Öffentlich als ${label} geführt` : label;
}

function grandparentLabel(person) {
  return gendered(person, 'Großvater', 'Großmutter', 'Großelternteil');
}

function guardianLabel(person) {
  return gendered(person, 'Vormund', 'Vormundin', 'Vormund');
}

function siblingLabel(person, kind = 'full') {
  if (kind === 'half') return gendered(person, 'Halbbruder', 'Halbschwester', 'Halbgeschwister');
  return gendered(person, 'Bruder', 'Schwester', 'Geschwister');
}

function partnerLabel(person, type) {
  if (type === 'marriage') return gendered(person, 'Ehemann', 'Ehefrau', 'Ehepartner');
  if (type === 'engagement') return gendered(person, 'Verlobter', 'Verlobte', 'Verlobte Person');
  if (type === 'concubinage') return gendered(person, 'Konkubinatspartner', 'Konkubine', 'Person im Konkubinat');
  if (type === 'union') return gendered(person, 'Partner', 'Partnerin', 'Partnerperson');
  return PARTNERSHIP_LABELS[type] || 'Verbindung';
}

function currentPartnership(partnership) {
  return !HISTORICAL_PARTNERSHIPS.has(partnership.status);
}

function displayedPartnerLabel(partner, partnership) {
  const label = partnerLabel(partner, partnership.type);
  return currentPartnership(partnership) ? label : `${label} (${presentPartnership(partnership).status.toLocaleLowerCase('de')})`;
}

function relationEntry(person, label, kind, priority) {
  return { person, labels: new Set([label]), kinds: new Set([kind]), priority };
}

function finalizeEntry(entry) {
  return Object.freeze({
    person: entry.person,
    labels: Object.freeze([...entry.labels]),
    kinds: Object.freeze([...entry.kinds]),
    priority: entry.priority
  });
}

function familyPartnerships(graph, personId) {
  return graph.getPartnerships(personId)
    .filter(partnership => currentPartnership(partnership) && ['marriage', 'union'].includes(partnership.type));
}

function familyPartners(graph, personId) {
  const ids = new Set(familyPartnerships(graph, personId).flatMap(partnership => partnership.participantIds));
  return graph.getPartners(personId).filter(person => ids.has(person.id));
}

function canInferStepRole(graph, parentId, partnerId, parentages) {
  const links = parentages.filter(parentage => parentage.parentIds.includes(parentId));
  const unresolved = new Set(links.filter(link => link.parentIds.length === 1 && link.partnershipId)
    .map(link => link.partnershipId));
  if (!unresolved.size) return true;

  const hasOtherParent = links.some(link => link.type === 'biological' && link.certainty === 'confirmed'
    && link.parentIds.some(id => id !== parentId && id !== partnerId && isIdentifiedParent(graph.getPerson(id))));
  return hasOtherParent || familyPartnerships(graph, parentId).some(partnership => (
    partnership.participantIds.includes(partnerId) && !unresolved.has(partnership.id)
  ));
}

function matrixFamily(input, publicOnly) {
  const parentages = (Array.isArray(input?.parentages) ? input.parentages : []).flatMap(parentage => {
    if (!parentage.extensions?.timeJumpId) return [parentage];
    const previous = parentage.extensions.timeJumpPrevious;
    return Array.isArray(previous?.parentIds)
      ? [{ ...parentage, ...previous, id: parentage.id, childId: parentage.childId, extensions: previous.extensions || {} }]
      : [];
  });
  if (!publicOnly) return { ...input, parentages };
  const isPublic = relationship => !relationship.visibility || relationship.visibility === 'public';
  return {
    ...input,
    parentages: parentages.filter(isPublic),
    partnerships: (Array.isArray(input?.partnerships) ? input.partnerships : [])
      .filter(partnership => isPublic(partnership) && partnership.status !== 'secret')
  };
}

function relationshipMatrixFromGraph(graph, focusPersonId) {
  const focusPerson = graph.getPerson(focusPersonId);
  if (!focusPerson) throw new Error('Die gewählte Person wurde im Stammbaum nicht gefunden.');

  const sections = new Map(SECTION_DEFINITIONS.map(section => [section.id, new Map()]));
  const entriesByPerson = new Map();

  function add(sectionId, person, label, kind, priority) {
    if (!person || person.id === focusPersonId) return;
    const existing = entriesByPerson.get(person.id);
    if (existing) {
      if (priority < existing.entry.priority) {
        existing.entry.labels = new Set([label, ...existing.entry.labels]);
        existing.entry.priority = priority;
        if (existing.sectionId !== sectionId) {
          sections.get(existing.sectionId).delete(person.id);
          sections.get(sectionId).set(person.id, existing.entry);
          existing.sectionId = sectionId;
        }
      } else {
        existing.entry.labels.add(label);
      }
      existing.entry.kinds.add(kind);
      return;
    }
    const entry = relationEntry(person, label, kind, priority);
    sections.get(sectionId).set(person.id, entry);
    entriesByPerson.set(person.id, { sectionId, entry });
  }

  const parents = graph.getParents(focusPersonId, MATRIX_KINSHIP_OPTIONS);
  const focusParentages = matrixKinshipParentages(graph, focusPersonId);
  const siblings = matrixSiblings(graph, focusPersonId);
  const partners = graph.getPartners(focusPersonId);
  const children = graph.getChildren(focusPersonId, MATRIX_KINSHIP_OPTIONS);
  const guardians = graph.getParents(focusPersonId, GUARDIANSHIP_OPTIONS);
  const wards = graph.getChildren(focusPersonId, GUARDIANSHIP_OPTIONS);
  const explicitStepParents = graph.getParents(focusPersonId, STEP_OPTIONS);
  const explicitStepChildren = graph.getChildren(focusPersonId, STEP_OPTIONS);

  guardians.forEach(guardian => {
    add('bonds', guardian, guardianLabel(guardian), 'guardian', 15);
  });
  wards.forEach(ward => {
    add('bonds', ward, 'Mündel', 'ward', 16);
  });
  explicitStepParents.forEach(stepParent => {
    add('bonds', stepParent, gendered(stepParent, 'Stiefvater', 'Stiefmutter', 'Stiefelternteil'), 'step-parent', 45);
  });
  explicitStepChildren.forEach(stepChild => {
    add('bonds', stepChild, gendered(stepChild, 'Stiefsohn', 'Stieftochter', 'Stiefkind'), 'step-child', 50);
  });

  parents.forEach(parent => {
    add('ancestors', parent, parentLabel(parent, directParentageEvidence(focusParentages, parent.id)), 'parent', 10);
    graph.getParents(parent.id, MATRIX_KINSHIP_OPTIONS).forEach(grandparent => {
      add('ancestors', grandparent, grandparentLabel(grandparent), 'grandparent', 20);
    });

    graph.getSiblings(parent.id, MATRIX_KINSHIP_OPTIONS).forEach(({ person: relative }) => {
      add('collateral', relative, gendered(relative, 'Onkel', 'Tante', 'Elterngeschwister'), 'aunt-uncle', 40);
      graph.getChildren(relative.id, MATRIX_KINSHIP_OPTIONS).forEach(cousin => {
        add('collateral', cousin, gendered(cousin, 'Cousin', 'Cousine', 'Cousin/Cousine'), 'cousin', 50);
      });
    });

    familyPartners(graph, parent.id)
      .filter(partner => !parents.some(item => item.id === partner.id))
      .filter(partner => canInferStepRole(graph, parent.id, partner.id, focusParentages))
      .forEach(stepParent => {
        add('bonds', stepParent, gendered(stepParent, 'Stiefvater', 'Stiefmutter', 'Stiefelternteil'), 'step-parent', 45);
      });
  });

  siblings.forEach(({ person: sibling, kind }) => {
    add('collateral', sibling, siblingLabel(sibling, kind), 'sibling', 10);
    familyPartners(graph, sibling.id).forEach(inLaw => {
      add('bonds', inLaw, gendered(inLaw, 'Schwager', 'Schwägerin', 'Angeheiratete Geschwisterperson'), 'sibling-in-law', 40);
    });
    graph.getChildren(sibling.id, MATRIX_KINSHIP_OPTIONS).forEach(relative => {
      add('collateral', relative, gendered(relative, 'Neffe', 'Nichte', 'Geschwisterkind'), 'niece-nephew', 30);
    });
  });

  const partnerships = graph.getPartnerships(focusPersonId);
  const familyPartnerIds = new Set(familyPartners(graph, focusPersonId).map(person => person.id));
  partners.forEach(partner => {
    const connections = partnerships.filter(item => item.participantIds.includes(partner.id));
    connections.forEach(item => {
      add('bonds', partner, displayedPartnerLabel(partner, item), 'partner', 10);
    });
    const familyBond = familyPartnerIds.has(partner.id);
    graph.getParents(partner.id, MATRIX_KINSHIP_OPTIONS).forEach(inLaw => {
      add('bonds', inLaw, familyBond ? gendered(inLaw, 'Schwiegervater', 'Schwiegermutter', 'Schwiegerelternteil') : `${parentLabel(inLaw)} von ${partner.name}`, familyBond ? 'parent-in-law' : 'partner-parent', 20);
    });
    graph.getSiblings(partner.id, MATRIX_KINSHIP_OPTIONS).forEach(({ person: inLaw }) => {
      add('bonds', inLaw, familyBond ? gendered(inLaw, 'Schwager', 'Schwägerin', 'Schwiegergeschwister') : `${siblingLabel(inLaw)} von ${partner.name}`, familyBond ? 'sibling-in-law' : 'partner-sibling', 30);
    });
    if (!familyBond) return;
    graph.getChildren(partner.id, MATRIX_KINSHIP_OPTIONS)
      .filter(stepChild => !children.some(item => item.id === stepChild.id))
      .filter(stepChild => canInferStepRole(graph, partner.id, focusPersonId, matrixKinshipParentages(graph, stepChild.id)))
      .forEach(stepChild => {
        add('bonds', stepChild, gendered(stepChild, 'Stiefsohn', 'Stieftochter', 'Stiefkind'), 'step-child', 50);
      });
  });

  children.forEach(child => {
    const evidence = directParentageEvidence(matrixKinshipParentages(graph, child.id), focusPersonId);
    add('descendants', child, childLabel(child, evidence), 'child', 10);
    familyPartners(graph, child.id).forEach(inLaw => {
      add('descendants', inLaw, gendered(inLaw, 'Schwiegersohn', 'Schwiegertochter', 'Schwiegerkind'), 'child-in-law', 20);
    });
    graph.getChildren(child.id, MATRIX_KINSHIP_OPTIONS).forEach(grandchild => {
      add('descendants', grandchild, gendered(grandchild, 'Enkel', 'Enkelin', 'Enkelkind'), 'grandchild', 30);
    });
  });

  const finalizedSections = SECTION_DEFINITIONS.map(definition => {
    const entries = [...sections.get(definition.id).values()]
      .sort((first, second) => first.priority - second.priority
        || first.person.name.localeCompare(second.person.name, 'de'))
      .map(finalizeEntry);
    return Object.freeze({ ...definition, entries: Object.freeze(entries) });
  });

  return Object.freeze({
    family: graph.family,
    focusPerson,
    sections: Object.freeze(finalizedSections),
    partnerships: buildRelationshipPartnershipGroups(graph, focusPersonId),
    relationshipCount: entriesByPerson.size
  });
}

export function createRelationshipMatrixModel(input = {}, { publicOnly = false } = {}) {
  const graph = createFamilyGraph(matrixFamily(input, publicOnly));
  return Object.freeze({
    hasPerson: personId => Boolean(graph.getPerson(personId)),
    forPerson: personId => relationshipMatrixFromGraph(graph, personId)
  });
}

export function buildRelationshipMatrix(input, focusPersonId, options) {
  return createRelationshipMatrixModel(input, options).forPerson(focusPersonId);
}
