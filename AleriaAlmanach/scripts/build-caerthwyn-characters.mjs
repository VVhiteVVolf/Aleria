import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildAuthoredCharacterImport } from '../../CharakterDatenbank/lib/authored-character-import.mjs';
import { normalizeCharacterDatabaseKey } from '../../CharakterDatenbank/lib/character-database-model.mjs';
import { importAuthoredCharacters } from '../../CharakterDatenbank/scripts/import-authored-characters.mjs';
import { FAMILY_REGISTRY } from '../../Stammbäume/assets/js/data/families.registry.js';
import { buildFamilyPersonViewUrl, buildImportedCharacter, createFamilyCandidates } from '../modules/character-genealogy/genealogy-mapping.js';
import { sanitizeCharacterBiographyForFirestore } from '../modules/characters/character-save-guard.js';
import { caerthwynActorId, caerthwynFamilyPerson } from '../modules/gestuet-caerthwyn/caerthwyn-identity.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const feature = 'gestuet-caerthwyn';
const authoredAt = '2026-12-05T00:00:00Z';
const estate = 'Gestüt Caerthwyn';
const place = `${estate} · Bannkreis von Castell Rhewglyn`;
const taxonomyPath = `Cenyr > Celtigerns Wacht > Gwendolyns Ufer > Bannkreis Castell Rhewglyn > ${estate}`;
const contentPath = 'AleriaAlmanach/modules/gestuet-caerthwyn/caerthwyn-content.json';
const projectionPaths = [
  'CharakterDatenbank/registry.json',
  'CharakterDatenbank/generated/characters.snapshot.json',
  'CharakterDatenbank/generated/sync-report.json'
];

const read = file => readFile(resolve(root, file), 'utf8');
const jsonText = value => `${JSON.stringify(value, null, 2)}\n`;
const optionalRead = file => read(file).catch(error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});

function paragraphsHtml(paragraphs) {
  return paragraphs.map(text => `<p>${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</p>`).join('');
}

function buildExport(person, familyCandidates) {
  const member = caerthwynFamilyPerson(person);
  const id = caerthwynActorId(person);
  const candidate = member && familyCandidates.get(member.id);
  if (member) assert.equal(candidate?.worldPersonId, id, member.id);

  assert.ok(person.portrait || person.image?.startsWith('./assets/gestuet-caerthwyn/'), `Porträt fehlt: ${person.id}`);
  const portrait = person.portrait || `/AleriaAlmanach/${person.image.slice(2)}`;
  const stats = [['Name', person.name], ['Aufgabe', person.role], ['Arbeitsort', place]];
  if (person.relationship) stats.push(['Beziehung', person.relationship]);
  if (member?.birth) stats.push(['Geburt', member.birth]);
  if (Number.isInteger(person.ageYears)) stats.push(['Alter', `${person.ageYears} Jahre`]);

  const documents = [{ title: estate, text: place, link: `../AleriaAlmanach/AleriaAlmanach.html?entry=${feature}` }];
  if (candidate) documents.push({ title: 'Stammbaum Caerthwyn', link: buildFamilyPersonViewUrl(candidate) });
  const { biography } = sanitizeCharacterBiographyForFirestore({ biography: {
    schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: person.name, stats,
    biography: { portrait, biographyTitle: person.role, biographyText: paragraphsHtml(person.paragraphs), documentsTitle: 'Gestüt und Familie', documents }
  } });
  const genealogy = candidate
    ? buildImportedCharacter(candidate, null, authoredAt).genealogy
    : { worldPersonId: id, sex: person.sex, sources: [] };

  return {
    type: 'aleria-character', version: 1, exportedAt: authoredAt, assignedTab: estate,
    mergeStrategy: 'replace-reviewed-metadata-fields', preserveWorldPersonIdentity: true,
    sourcePath: `Charakter Archiv Exporte/Gestuet Caerthwyn/${person.id}.json`,
    character: {
      id, identity: { worldPersonId: id }, genealogy, name: person.name, title: person.role, role: person.role,
      gender: person.sex === 'female' ? 'weiblich' : 'männlich', status: 'active', archived: false,
      ...(Number.isInteger(person.ageYears) ? { age: person.ageYears } : {}),
      ...(member?.birth ? { birth: member.birth } : {}),
      fraktion: estate, taxonomyPath, currentLocation: place, portrait, bio: person.paragraphs.join('\n\n'), biography,
      createdAt: authoredAt, updatedAt: authoredAt
    }
  };
}

async function digestUnrelatedRecords(registry, ids) {
  const hash = createHash('sha256');
  for (const row of registry.records) {
    if (ids.has(row.firestoreDocumentId)) continue;
    hash.update(`${row.path}\0`).update(await readFile(resolve(root, 'CharakterDatenbank', row.path))).update('\0');
  }
  return hash.digest('hex');
}

const mode = process.argv[2] || '--plan';
assert.ok(process.argv.length <= 3 && ['--plan', '--write', '--check'].includes(mode), 'Verwende --plan, --write oder --check.');
const [contentBytes, ...projectionBytes] = await Promise.all([contentPath, ...projectionPaths].map(read));
const { people } = JSON.parse(contentBytes);
assert.equal(people.length, 21, 'Unerwarteter Umfang der Hofpersonen.');
assert.equal(people.filter(person => person.familyPersonId).length, 9, 'Unerwarteter Umfang der Stammbaumverknüpfungen.');
assert.ok(people.every(person => /^[a-z0-9-]+$/.test(person.id) && ['female', 'male'].includes(person.sex)), 'Ungültige Personenkennung oder Geschlechtsangabe.');
const family = FAMILY_REGISTRY.find(record => record.id === 'haus-caerthwyn');
assert.ok(family, 'Stammbaum Caerthwyn fehlt im Register.');
const personIds = new Set(people.map(person => person.familyPersonId).filter(Boolean));
const candidates = createFamilyCandidates(family).filter(candidate => personIds.has(candidate.personId));
assert.equal(candidates.length, 9);
const candidateByPerson = new Map(candidates.map(candidate => [candidate.personId, candidate]));
const exports = people.map(person => buildExport(person, candidateByPerson));
const ids = new Set(exports.map(entry => entry.character.id));
assert.equal(ids.size, exports.length, 'Doppelte Figurenkennung am Gestüt.');
await Promise.all(exports.map(({ character }) => access(resolve(root, `.${character.portrait}`))));

const [registry, snapshot, report] = projectionBytes.map(JSON.parse);
const ownRows = registry.records.filter(row => ids.has(row.firestoreDocumentId));
const otherRows = registry.records.filter(row => !ids.has(row.firestoreDocumentId));
const otherCharacters = snapshot.characters.filter(person => !ids.has(person.id));
for (const row of otherRows) {
  assert.ok(!ids.has(row.worldPersonId) && !row.firestoreDocumentIds?.some(id => ids.has(id)), `Figurenkennung kollidiert mit ${row.path}`);
}
for (const character of otherCharacters) {
  assert.ok(!ids.has(character.identity?.worldPersonId) && !ids.has(character.genealogy?.worldPersonId), `Weltpersonenkennung kollidiert mit ${character.id}`);
}
const existingRecords = await Promise.all(ownRows.map(async row => JSON.parse(await read(`CharakterDatenbank/${row.path}`))));
assert.ok(existingRecords.every(record => record.local.authoredFeature === feature), 'Bestehende fremde Einzelakte belegt eine Zielkennung.');
const result = buildAuthoredCharacterImport({ registry, snapshot, report, existingRecords }, exports, feature, candidates);
assert.equal(result.records.length, 21);
assert.equal(result.records.filter(({ record }) => record.classification.familyStatus === 'linked').length, 9);
assert.deepEqual(result.registry.records.filter(row => !ids.has(row.firestoreDocumentId)), otherRows);
assert.deepEqual(result.snapshot.characters.filter(person => !ids.has(person.id)), otherCharacters);

const collisionNames = exports.flatMap(({ character }) => {
  const normalized = normalizeCharacterDatabaseKey(character.name);
  const others = otherCharacters.filter(other => [other.name, ...(other.aliases || [])]
    .some(name => normalizeCharacterDatabaseKey(name) === normalized));
  return others.length ? [{ id: character.id, name: character.name, distinctIds: others.map(person => person.id) }] : [];
});
const exportFiles = await Promise.all(exports.map(async ({ sourcePath, ...data }) => {
  const existing = await optionalRead(sourcePath);
  if (existing !== null) {
    const saved = JSON.parse(existing);
    assert.ok(saved.type === data.type && saved.character?.id === data.character.id, `Fremder Figurenexport am vorgesehenen Pfad ${sourcePath}`);
  }
  return { file: sourcePath, text: jsonText(data), existing };
}));
const plannedRecords = result.records.map(({ path, record }) => ({ id: record.character.id, path: `CharakterDatenbank/${path}`, family: record.classification.primary }));
for (const { path, record } of result.records) {
  const existing = await optionalRead(`CharakterDatenbank/${path}`);
  if (existing !== null && !ownRows.some(row => row.path === path)) assert.equal(existing, jsonText(record), `Fremde Datei am vorgesehenen Pfad ${path}`);
}

const preservedRecordDigest = await digestUnrelatedRecords(registry, ids);
if (mode !== '--plan') {
  const [currentContent, ...currentProjections] = await Promise.all([contentPath, ...projectionPaths].map(read));
  assert.equal(currentContent, contentBytes, 'Gestütsquelle änderte sich während der Prüfung.');
  assert.deepEqual(currentProjections, projectionBytes, 'Figurendatenbank änderte sich während der Prüfung.');
  for (const { file, text, existing } of exportFiles) {
    assert.ok(await optionalRead(file) === existing, `Figurenexport änderte sich während der Prüfung: ${file}`);
    if (mode === '--check') assert.ok(existing === text, `Veralteter Figurenexport: ${file}`);
    else if (existing !== text) {
      const target = resolve(root, file);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, text);
    }
  }
  const importSummary = await importAuthoredCharacters({
    sources: exportFiles.map(({ file }) => file), feature, familyCandidates: candidates, check: mode === '--check'
  });
  assert.equal(importSummary.existingCharactersPreserved, otherCharacters.length);
  assert.deepEqual(await Promise.all(projectionPaths.map(read)), [result.registry, result.snapshot, result.report].map(jsonText));
  assert.equal(await digestUnrelatedRecords(result.registry, ids), preservedRecordDigest, 'Fremder Einzelaktenbestand wurde verändert.');
}

console.log(JSON.stringify({ mode, characterRecords: plannedRecords, sourceFiles: exportFiles.map(({ file }) => file), projections: projectionPaths,
  unrelatedProfiles: otherCharacters.length, unrelatedRegistryRows: otherRows.length, preservedRecordDigest, namesakes: collisionNames }, null, 2));
