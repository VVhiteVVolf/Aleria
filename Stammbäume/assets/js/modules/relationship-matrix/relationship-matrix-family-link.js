import { resolveCanonicalFamilyId } from '../family-registry/family-id-aliases.js';

export function getMirroredFamilyTarget(partnership, currentFamilyId) {
  const link = partnership?.extensions?.crossFamilyRelationship;
  const familyId = resolveCanonicalFamilyId(link?.counterpartFamilyId);
  if (partnership?.visibility !== 'public' || partnership.status === 'secret' || !link?.linkId
    || !familyId || familyId === resolveCanonicalFamilyId(currentFamilyId)) return null;
  return { familyId, linkId: link.linkId };
}

function participantWorldIds(family, partnership) {
  const ids = partnership.participantIds.map(id => family.persons.find(person => person.id === id)?.worldPersonId);
  return ids.every(Boolean) && new Set(ids).size === ids.length ? ids : [];
}

export function resolveMirroredPersonId({ family, partnership, personId, targetFamily }) {
  const target = getMirroredFamilyTarget(partnership, family.document.id);
  if (!target || targetFamily?.document?.id !== target.familyId || !partnership.participantIds.includes(personId)
    || !Array.isArray(targetFamily.partnerships) || !Array.isArray(targetFamily.persons)) return '';

  const worldPersonId = family.persons.find(person => person.id === personId)?.worldPersonId;
  const sourceIds = participantWorldIds(family, partnership);
  if (!worldPersonId || !sourceIds.length) return '';

  const matches = targetFamily.partnerships.filter(candidate => {
    const reverse = getMirroredFamilyTarget(candidate, targetFamily.document.id);
    if (reverse?.linkId !== target.linkId || reverse.familyId !== resolveCanonicalFamilyId(family.document.id)) return false;
    const targetIds = participantWorldIds(targetFamily, candidate);
    return targetIds.length === sourceIds.length && sourceIds.every(id => targetIds.includes(id));
  });
  if (matches.length !== 1) return '';

  const counterpart = targetFamily.persons.filter(person => person.worldPersonId === worldPersonId);
  return counterpart.length === 1 ? counterpart[0].id : '';
}
