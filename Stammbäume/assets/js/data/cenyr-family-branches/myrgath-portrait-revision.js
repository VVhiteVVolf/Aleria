import { replaceSourceManagedFieldValues } from '../source-family-field-upgrade.js';
import { cenyrBranchPortraits } from './portraits.js';

export const MYRGATH_PORTRAIT_REVISION = 7;
const familyId = 'haus-myrgath';
const portraitDirectory = 'assets/images/portraits/haus-myrgath';

const previousPortraits = {
  ...cenyrBranchPortraits[familyId],
  'lleucu-myrgath': `${portraitDirectory}/lleucu-myrgath.png`
};

export const MYRGATH_PORTRAIT_UPDATES = Object.freeze(Object.fromEntries(
  Object.entries(previousPortraits).map(([id, previousPath]) => [id, Object.freeze({
    previousPath, path: `${portraitDirectory}/${id}-v2.webp`
  })])
));

export function withMyrgathPortraitRevision(family) {
  if (family.document.id !== familyId) return family;
  const revised = family.persons.map(person => {
    const update = MYRGATH_PORTRAIT_UPDATES[person.id];
    if (!update || person.portrait !== update.previousPath) return person;
    return replaceSourceManagedFieldValues(person, { portrait: update.path }, MYRGATH_PORTRAIT_REVISION);
  });
  return {
    ...family, persons: revised,
    extensions: {
      ...family.extensions,
      sourceRevision: Math.max(family.extensions.sourceRevision, MYRGATH_PORTRAIT_REVISION),
      registryManagedEntitySourceRevision: family.extensions.registryManagedEntitySourceRevision ?? family.extensions.sourceRevision
    }
  };
}
