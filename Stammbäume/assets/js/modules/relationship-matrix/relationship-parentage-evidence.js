import { isReplaceableRelationshipPlaceholder } from '../relationships/exclusive-partnership-policy.js';

const kinshipTypes = new Set(['biological', 'adoptive', 'magical', 'claimed']);
export const MATRIX_KINSHIP_OPTIONS = Object.freeze({ types: Object.freeze([...kinshipTypes]) });

export function matrixKinshipParentages(graph, childId) {
  return graph.getParentages(childId).filter(parentage => kinshipTypes.has(parentage.type));
}

export function parentageEvidence(parentage) {
  const extensions = parentage.extensions;
  if (extensions?.biologicalTruth === true) return 'biological-truth';
  if (extensions?.publicParentage === true) return 'public-attribution';
  return null;
}

export function directParentageEvidence(parentages, parentId) {
  const links = parentages.filter(parentage => parentage.parentIds.includes(parentId));
  if (links.some(link => parentageEvidence(link) === 'biological-truth')) return 'biological-truth';
  if (links.length && links.every(link => parentageEvidence(link) === 'public-attribution')) return 'public-attribution';
  return null;
}

export function isIdentifiedParent(person) {
  return Boolean(person?.name)
    && !/^(?:unbekannt|unbenannt)(?:e|er|es)?(?:\s|$)/iu.test(person.name)
    && !/^\?+$/u.test(person.name)
    && !isReplaceableRelationshipPlaceholder(person);
}

export function matrixSiblings(graph, personId) {
  const siblings = graph.getSiblings(personId, MATRIX_KINSHIP_OPTIONS);
  if (!siblings.some(entry => entry.kind === 'half')) return siblings;

  const parents = graph.getParents(personId, MATRIX_KINSHIP_OPTIONS);
  const parentIds = new Set(parents.map(parent => parent.id));
  return siblings.map(entry => {
    if (entry.kind !== 'half') return entry;
    const siblingParents = graph.getParents(entry.person.id, MATRIX_KINSHIP_OPTIONS);
    // Unknown parent slots cannot establish that the parental pairs differ.
    const distinctParents = parents.filter(parent => !siblingParents.some(other => other.id === parent.id));
    const distinctSiblingParents = siblingParents.filter(parent => !parentIds.has(parent.id));
    const knownHalfSibling = distinctParents.length === 1 && distinctSiblingParents.length === 1
      && isIdentifiedParent(distinctParents[0]) && isIdentifiedParent(distinctSiblingParents[0]);
    return knownHalfSibling ? entry : { ...entry, kind: 'undetermined' };
  });
}
