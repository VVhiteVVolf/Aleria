import { createFamilyPerson, createParentages } from './family-record-builders.js';
import { MELYN_FAMILY_ID, MELYN_HOUSE_ID } from './hyfryd-melyn-marriage.js';
import { MELYN_PREVIOUS_ROLE_DEFAULTS } from './melyn-previous-role-defaults.js';
import { replaceSourceManagedFieldValues, sourceManagedFields } from './source-family-field-upgrade.js';

export const MELYN_PORTRAIT_REVISION = 5;
export const MELYN_ROLE_REVISION = 4;

const firstPortraitRevision = 3;
const portraitDirectory = 'assets/images/portraits/haus-melyn';
const portraitIds = new Set([
  'heddwyn-melyn', 'eleri-melyn', 'deiniol-melyn', 'sioned-melyn', 'bledri-melyn',
  'gwynfor-melyn', 'eirlys-melyn', 'unknown-spouse-iorath-melyn', 'maredudd-melyn', 'briallen-melyn',
  'trystan-melyn', 'lowri-melyn', 'aeddan-melyn', 'dyfan-melyn', 'merfyn-melyn', 'angharad-melyn',
  'emrys-melyn', 'owain-melyn', 'nia-melyn', 'pryderi-melyn', 'rhys-melyn', 'tegwen-melyn', 'gethin-melyn', 'cai-melyn'
]);
const neddwynBranchPortraitIds = new Set([
  'neddwyn-melyn', 'eirwen-melyn', 'edern-melyn', 'iestyn-melyn', 'gwenllian-melyn', 'rhodri-melyn', 'idwal-melyn'
]);

export function createMelynPerson(id, name, sex, birth, title, notes, details = {}) {
  const { hairColor = 'kupferbraun', eyeColor = 'grün', extensions = {}, ...fields } = details;
  const previous = MELYN_PREVIOUS_ROLE_DEFAULTS[id];
  const appearance = { ...extensions, appearance: { hairColor, eyeColor } };
  const managed = previous ? sourceManagedFields({
    ...appearance,
    registryManagedFieldPreviousValues: { ...extensions.registryManagedFieldPreviousValues, ...previous }
  }, Object.keys(previous), MELYN_ROLE_REVISION) : appearance;
  const person = createFamilyPerson({
    id, name, sex, birth, title, notes,
    worldPersonId: `person--${MELYN_FAMILY_ID}--${id}`,
    houseId: MELYN_HOUSE_ID,
    ...fields,
    extensions: managed
  });
  if (neddwynBranchPortraitIds.has(id)) {
    const replaced = id === 'neddwyn-melyn';
    const updatedPortrait = `${portraitDirectory}/${id}-v${replaced ? 2 : 1}.webp`;
    const previousPortraits = replaced ? { portrait: [`${portraitDirectory}/${id}-v1.webp`] } : {};
    return replaceSourceManagedFieldValues(person, { portrait: updatedPortrait }, MELYN_PORTRAIT_REVISION, previousPortraits);
  }
  return portraitIds.has(id)
    ? replaceSourceManagedFieldValues(person, { portrait: `${portraitDirectory}/${id}-v1.webp` }, firstPortraitRevision)
    : person;
}

export function createMelynParentages(partnership, children, options = {}) {
  return createParentages(children.map(child => child.id), partnership.participantIds, partnership.id, options);
}
