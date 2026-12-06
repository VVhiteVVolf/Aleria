import { cloneValue } from '../domain/family-schema.js';

export function buildImageRefKey(kind, ownerId) {
  return `${kind}::${ownerId || ''}`;
}

function visitImageFields(family, visit) {
  function field(kind, ownerId, record, key) {
    if (typeof record?.[key] === 'string') visit(kind, ownerId, record, key);
  }

  function imageArray(kind, ownerId, values) {
    if (Array.isArray(values)) values.forEach((value, index) => field(`${kind}.${index}`, ownerId, values, index));
  }

  function biographyFields(kind, ownerId, data) {
    if (!data) return;
    field(`${kind}.portrait`, ownerId, data, 'portrait');
    imageArray(`${kind}.portraitStages`, ownerId, data.portraitStages);
    for (const [collection, property] of [
      ['abilities', 'icon'], ['connections', 'image'], ['documents', 'icon'], ['knightMentors', 'image']
    ]) {
      const entries = data[collection];
      if (!Array.isArray(entries)) continue;
      entries.forEach((entry, index) => {
        const key = collection === 'documents' && !entry?.icon ? 'image' : property;
        field(`${kind}.${collection}.${index}.${key}`, ownerId, entry, key);
      });
    }
  }

  const { document, lineage } = family;
  field('document.emblem', document.id, document, 'emblem');
  for (const key of ['seat', 'barony', 'county', 'kingdom']) {
    field(`houseProfile.regionEmblems.${key}`, document.id, document.houseProfile?.regionEmblems, key);
  }
  imageArray('houseProfile.folderIcons', document.id, document.houseProfile?.folderIcons);
  for (const person of family.persons) {
    field('person.portrait', person.id, person, 'portrait');
    const module = person.extensions?.biographyModule;
    if (module && !module.disabled) biographyFields('personBiography', person.id, module.biography || module);
  }
  for (const house of family.houses) field('house.emblem', house.id, house, 'emblem');
  for (const branch of family.cadetBranches) field('cadetBranch.emblem', branch.id, branch, 'emblem');
  if (lineage.originHouse?.enabled) {
    field('lineage.originHouse.emblem', lineage.originHouse.id, lineage.originHouse, 'emblem');
  }
  const houseModule = family.extensions?.houseBiographyModule;
  if (houseModule) {
    const data = houseModule.house || houseModule.biography || houseModule;
    field('houseBiography.image', document.id, houseModule, 'image');
    field('houseBiography.crestImage', document.id, data, 'crestImage');
    biographyFields('houseBiography', document.id, data);
  }
}

export function collectFamilyImageRefs(family) {
  const refs = [];
  visitImageFields(family, (kind, ownerId, record, key) => {
    const source = record[key].trim();
    if (source) refs.push({ kind, ownerId, source });
  });
  return refs;
}

export function rewriteFamilyImageRefs(family, resolvedByKey) {
  const resolved = resolvedByKey instanceof Map ? resolvedByKey : new Map(Object.entries(resolvedByKey || {}));
  const next = cloneValue(family);
  visitImageFields(next, (kind, ownerId, record, key) => {
    const reference = buildImageRefKey(kind, ownerId);
    if (resolved.has(reference)) record[key] = resolved.get(reference);
  });
  return next;
}
