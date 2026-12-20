import { createFamilyPerson, createMarriage } from '../family-record-builders.js';
import { sourceManagedFields } from '../source-family-field-upgrade.js';

export const generationRevision = 3;
const draft = { authoredSource: 'caer-ysgellfor-generationen-20261220', authoredStatus: 'draft' };

export const son = (name, year, title, death, notes) => ({ name, sex: 'male', year, title, death, notes });
export const daughter = (name, year, title, death, notes) => ({ name, sex: 'female', year, title, death, notes });
export const wife = (year, title, death, notes) => daughter('Unbekannte Ehefrau', year, title, death, notes);
export const husband = (year, title, death, notes) => son('Unbekannter Ehemann', year, title, death, notes);

// Bei der Übernahme ersetzen wir ausschließlich die früheren redaktionellen Vorgaben.
export function updateDefaults(row, defaults) {
  const fields = Object.keys(defaults).filter(key => row[key] !== defaults[key]);
  if (!fields.length) return row;
  const previous = Object.fromEntries(fields.map(key => [key, [defaults[key]]]));
  return { ...row, extensions: sourceManagedFields({ ...row.extensions,
    registryManagedFieldPreviousValues: { ...row.extensions.registryManagedFieldPreviousValues, ...previous }
  }, fields, generationRevision) };
}

export function relative(surname, entry, spouseOf) {
  const { name, sex, year, title, death, notes, origin } = entry;
  const slug = (origin || surname).toLowerCase();
  const anonymous = name.startsWith('Unbekannt');
  const id = /^Unbekannte[r]? Ehe/.test(name) ? 'partner-' + spouseOf.id : name.toLowerCase().replaceAll(' ', '-') + '-' + slug;
  const person = createFamilyPerson({
    id, worldPersonId: `person--haus-${slug}--${id}`, name: anonymous ? name : name + ' ' + surname,
    sex, birth: String(year), death: death ? String(death) : '', title, notes,
    houseId: spouseOf && !origin ? '' : 'house-' + slug, familyRole: spouseOf ? 'married' : 'core',
    extensions: { ...draft, ...(origin ? { birthFamilyId: 'haus-' + slug } : {}) }
  });
  return updateDefaults(person, { status: 'unknown', death: '', title: '', notes: '', ...(anonymous ? { birth: '' } : {}) });
}

export function couple(first, second, childIds, start) {
  const end = [first.death, second.death].filter(Boolean).sort()[0];
  const layout = childIds.length === 1 ? { chartAlignParentPairOverChildPersonId: childIds[0] }
    : childIds.length ? { chartAlignChildGroupBelowParentPair: true } : {};
  const pair = createMarriage('marriage-' + first.id, first.id, second.id, {
    start: String(start), end, status: end ? (first.death && second.death ? 'ended' : 'widowed') : 'active',
    extensions: { ...draft, ...layout }
  });
  return updateDefaults(pair, { start: '', end: '', status: 'active', certainty: 'unknown' });
}
