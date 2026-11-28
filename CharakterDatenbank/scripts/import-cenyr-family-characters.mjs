import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { getRegisteredFamily } from '../../Stammbäume/assets/js/data/families.registry.js';
import { CENYR_FAMILY_BRANCH_IDS } from '../../Stammbäume/assets/js/data/cenyr-family-branches/expansion.js';
import { buildAuthoredCharacterImport } from '../lib/authored-character-import.mjs';
import {
  buildCenyrCharacterExport, CENYR_CHARACTER_FEATURE, collectCenyrFamilyCharacters,
  projectCenyrCharacterDefaults, resolveCenyrCharacter
} from '../lib/cenyr-family-characters.mjs';
import { mergeCharacterRecordProjections } from '../lib/character-record-projections.mjs';

const [mode = '--plan', ...extra] = process.argv.slice(2);
assert(!extra.length && ['--plan', '--write', '--check'].includes(mode), 'Erwartet wird --plan, --write oder --check.');
const root = new URL('../../', import.meta.url);
const database = 'CharakterDatenbank/';
const statePaths = ['registry.json', 'generated/characters.snapshot.json', 'generated/sync-report.json'].map(path => database + path);
const planPath = 'diagnostics/cenyr-charaktere-20261128/import-scope.json';
const file = path => new URL(path, root);
const json = data => JSON.stringify(data, null, 2) + '\n';
const hash = content => createHash('sha256').update(content).digest('hex');

async function readOptional(path) {
  return readFile(file(path), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
}

const inputs = new Map();
async function loadInput(path) {
  const text = await readFile(file(path), 'utf8');
  inputs.set(path, text);
  return JSON.parse(text);
}

async function save(path, content) {
  const target = file(path);
  await mkdir(new URL('.', target), { recursive: true });
  const temporary = file(`${path}.${process.pid}.tmp`);
  await writeFile(temporary, content, 'utf8');
  await rename(temporary, target);
}

const [registry, snapshot, report] = await Promise.all(statePaths.map(loadInput));
const familyRecords = CENYR_FAMILY_BRANCH_IDS.map(familyId => {
  const record = getRegisteredFamily(familyId);
  assert(record, familyId);
  return record;
});
const members = collectCenyrFamilyCharacters(familyRecords);
const matches = members.map(member => ({ ...member, current: resolveCenyrCharacter(member, snapshot.characters) }));
const selectedIds = new Set(matches.map(({ candidate, current }) => current?.id || candidate.worldPersonId));
assert.equal(selectedIds.size, members.length, 'Doppelte Charakter-ID im Geltungsbereich.');
const existingRows = new Map(registry.records.map(row => [row.firestoreDocumentId, row]));
const existing = new Map(await Promise.all(matches.filter(member => member.current).map(async ({ current }) => {
  const row = existingRows.get(current.id);
  assert(row && /^records\/[^.]+\/character\.json$/u.test(row.path), 'Fehlende registrierte Akte für ' + current.name);
  const record = await loadInput(database + row.path);
  assert.equal(record.character.id, current.id);
  assert.equal(record.recordId, row.recordId);
  assert.equal(record.sync.contentHash, row.contentHash);
  return [current.id, { record, path: row.path }];
})));

const exports = [], additions = [], defaults = [];
for (const { candidate, current } of matches) {
  if (!current || current.localRecord?.authoredFeature === CENYR_CHARACTER_FEATURE) {
    if (!current) additions.push(candidate.worldPersonId);
    exports.push(buildCenyrCharacterExport(candidate, current?.id));
  } else {
    const projection = projectCenyrCharacterDefaults({ candidate, snapshotCharacter: current, ...existing.get(current.id) });
    if (projection) defaults.push(projection);
  }
}

const first = buildAuthoredCharacterImport({ registry, snapshot, report, existingRecords: [...existing.values()].map(item => item.record) },
  exports, CENYR_CHARACTER_FEATURE, members.map(member => member.candidate));
const next = defaults.length ? mergeCharacterRecordProjections(first, defaults.map(item => item.projection),
  defaults.map(item => item.exported), first.snapshot.charTabs) : first;
const targetRecords = [...first.records, ...defaults.map(item => item.projection)];
const targetPaths = new Set(targetRecords.map(item => item.path));
assert.equal(targetPaths.size, targetRecords.length);
const resulting = new Map(next.snapshot.characters.map(character => [character.id, character]));
assert.equal(resulting.size, next.snapshot.characters.length);
assert.deepEqual(next.snapshot.characters.filter(profile => !selectedIds.has(profile.id)),
  snapshot.characters.filter(profile => !selectedIds.has(profile.id)));
assert.deepEqual(next.registry.records.filter(row => !selectedIds.has(row.firestoreDocumentId)),
  registry.records.filter(row => !selectedIds.has(row.firestoreDocumentId)));
for (const item of first.records) {
  const candidate = members.find(member => member.candidate.worldPersonId === item.record.identity.worldPersonId)?.candidate;
  assert(candidate && item.record.classification.familyStatus === 'linked', item.record.identity.name);
  assert.equal(item.record.classification.primary.id, candidate.familyId);
}
for (const { candidate, current } of matches) {
  const profile = resulting.get(current?.id || candidate.worldPersonId);
  assert(profile?.imageSets?.some(set => set.id === 'standard'), candidate.displayName);
}
for (const change of defaults) {
  const updated = change.projection.snapshotCharacter;
  const original = matches.find(match => match.current?.id === updated.id).current;
  const allowed = new Set([...Object.keys(change.exported.character), 'localRecord']);
  const profileFields = row => Object.fromEntries(Object.entries(row).filter(([key]) => !allowed.has(key)));
  assert.deepEqual(profileFields(updated), profileFields(original));
}

const sources = [...exports, ...defaults.map(item => item.exported)];
const authoredArchiveOwners = new Map(exports.map(source => [
  source.sourcePath, existing.get(source.character.id)?.record
]));
const outputs = new Map([
  ...sources.map(source => [source.sourcePath, json(source)]),
  ...targetRecords.map(item => [database + item.path, json(item.record)]),
  ...statePaths.map((path, index) => [path, json([next.registry, next.snapshot, next.report][index])])
]);
const observed = await Promise.all([...outputs.keys()].map(readOptional));
const edits = [...outputs].map(([path, content], index) => ({ path, content, previous: observed[index] }))
  .filter(edit => edit.content !== edit.previous);

const scope = {
  feature: CENYR_CHARACTER_FEATURE, families: familyRecords.length, characters: matches.length,
  newProfiles: additions.length, existingAdjusted: defaults.length, existingRetained: matches.length - additions.length - defaults.length,
  previousTotal: snapshot.characters.length, resultingTotal: next.snapshot.characters.length,
  untouched: snapshot.characters.filter(character => !selectedIds.has(character.id)).length,
  selected: matches.map(({ candidate, current }) => ({
    id: current?.id || candidate.worldPersonId, worldPersonId: candidate.worldPersonId, name: candidate.displayName,
    familyId: candidate.familyId, personId: candidate.personId, status: candidate.status, portraitProvided: Boolean(candidate.portrait)
  })),
  sourceHashes: sources.map(source => ({ path: source.sourcePath, sha256: hash(json(source)) }))
};

if (mode === '--check') {
  assert.equal(edits.length, 0, 'Abweichende Datendatei: ' + edits[0]?.path);
} else if (mode === '--write') {
  for (const { path, previous } of edits) {
    if (inputs.has(path) || previous === null) continue;
    const owner = authoredArchiveOwners.get(path);
    assert(owner?.local.authoredFeature === CENYR_CHARACTER_FEATURE && owner.sync.sourceArchive === path
      && registry.sourceOverlays.includes(path) && snapshot.sourceOverlays.includes(path),
    'Abweichende Datei am Ausgabeort: ' + path);
    const archived = JSON.parse(previous);
    assert.equal(archived.type, 'aleria-character', path);
    assert.equal(archived.sourcePath, path);
    assert.equal(archived.exportedAt, owner.sync.sourceExportedAt, path);
    assert(owner.sources.firestoreExports.some(character => json(character) === json(archived.character)),
      'Bestehender Export weicht von der registrierten Figurenakte ab: ' + path);
    inputs.set(path, previous);
  }
  for (const [path, text] of inputs) assert.equal(await readOptional(path), text, 'Datei während des Imports verändert: ' + path);
  for (const { path, content } of edits) await save(path, content);
  for (const [path, content] of outputs) assert.equal(await readOptional(path), content, 'Datei fehlerhaft geschrieben: ' + path);
  await save(planPath, json(scope));
}
console.log(JSON.stringify({ ...scope, selected: undefined, sourceHashes: undefined,
  mode, changedFiles: edits.length, ...(mode === '--plan' ? { changedPaths: edits.map(edit => edit.path) } : {}) }));
