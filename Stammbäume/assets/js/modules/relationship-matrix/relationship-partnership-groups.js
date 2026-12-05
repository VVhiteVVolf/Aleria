import { presentPartnership } from '../../domain/partnership-presentation.js';
import { MATRIX_KINSHIP_OPTIONS, matrixKinshipParentages, parentageEvidence } from './relationship-parentage-evidence.js';

export function buildRelationshipPartnershipGroups(graph, personId) {
  const partnerships = graph.getPartnerships(personId);
  const childrenWithParentages = graph.getChildren(personId, MATRIX_KINSHIP_OPTIONS).map(person => ({
    person,
    parentages: matrixKinshipParentages(graph, person.id).filter(parentage => parentage.parentIds.includes(personId))
  }));
  const assignedIds = new Set();
  const groups = partnerships.map(partnership => {
    const children = childrenWithParentages.flatMap(({ person, parentages }) => {
      const parentage = parentages.find(parentage => parentage.partnershipId === partnership.id)
        || parentages.find(parentage => !parentage.partnershipId
          && partnership.participantIds.every(id => parentage.parentIds.includes(id))
          && partnerships.filter(candidate => candidate.participantIds.every(id => parentage.parentIds.includes(id))).length === 1);
      if (!parentage) return [];
      assignedIds.add(person.id);
      return [{
        person,
        type: parentage.type,
        legitimacy: parentage.legitimacy,
        jointParentage: partnership.participantIds.every(id => parentage.parentIds.includes(id)),
        evidence: parentageEvidence(parentage)
      }];
    });
    return Object.freeze({
      partnership,
      presentation: presentPartnership(partnership),
      partners: Object.freeze(partnership.participantIds.filter(id => id !== personId).map(id => graph.getPerson(id)).filter(Boolean)),
      children: Object.freeze(children)
    });
  });
  return Object.freeze({
    groups: Object.freeze(groups),
    unassignedChildren: Object.freeze(childrenWithParentages.map(({ person }) => person).filter(person => !assignedIds.has(person.id)))
  });
}
