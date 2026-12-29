// Public, versioned family snapshots. This never accesses live character data.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { correctSnapshotLiege } from './family-snapshot-liege-correction.mjs';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { reconcileFamilyWithProjectOrigin } from '../assets/js/modules/family-sync/project-origin-reconciliation.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { assertMirroredCrossFamilyBatch } from '../assets/js/modules/family-sync/cross-family-sync-invariant.js';
import { assertReviewedSnapshotIdentityCorrection, verifyIdentityCorrectionSources } from './family-snapshot-identity-corrections.mjs';

// Ordinary updates preserve identities and membership. Date corrections name
// exact old/new values; same-person identity corrections additionally require
// verified source bytes, mirrored spouse evidence and retained legacy IDs.
export function assertSnapshotPersonIdentity(familyId, previous, current, corrections = [], identityReview = {}) {
  const applied = [];
  for (const field of ['id', 'worldPersonId', 'birth', 'death', 'houseId']) {
    if (current[field] === previous[field]) continue;
    if (['worldPersonId', 'houseId'].includes(field) && identityReview.corrections?.length) {
      applied.push(assertReviewedSnapshotIdentityCorrection({ familyId, previous, current, field, ...identityReview }));
      continue;
    }
    const correction = corrections.find(item => item.familyId === familyId
      && item.personId === previous.id && item.worldPersonId === previous.worldPersonId
      && item.field === field && item.from === previous[field] && item.to === current[field]);
    assert(['birth', 'death'].includes(field) && correction && typeof correction.reason === 'string' && correction.reason.trim(),
      `Nicht freigegebene Personenänderung: ${familyId}/${previous.id}/${field}`);
    applied.push(correction);
  }
  return applied;
}

export async function publishFamilySnapshots(familyIds, {
  apply = false, refreshHouseProfiles = false, houseProfilesOnly = false, reviewedLiegeCorrection = null,
  personFieldCorrections = [], reviewedIdentityCorrections = []
} = {}) {
if (reviewedLiegeCorrection) {
  assert(houseProfilesOnly && !refreshHouseProfiles, 'Lehnsherrkorrektur erfordert ausschließlich houseProfilesOnly.');
  assert.deepEqual(familyIds, [reviewedLiegeCorrection.familyId], 'Genau die geprüfte Familie auswählen.');
}
assert(familyIds.length && new Set(familyIds).size === familyIds.length, 'Eindeutige Familienauswahl erforderlich.');
const root = new URL('../assets/data/published-families/', import.meta.url);
const registryUrl = new URL('registry.json', root);
const registrySource = await readFile(registryUrl, 'utf8');
const registry = JSON.parse(registrySource);
const verifiedSourceHashes = await verifyIdentityCorrectionSources(reviewedIdentityCorrections,
  file => readFile(new URL('../../' + file, import.meta.url)));
const now = new Date().toISOString();
const records = [];
const appliedPersonCorrections = [];
for (const id of familyIds) {
  const registered = FAMILY_REGISTRY.find(record => record.id === id);
  assert(registered, id);
  const previous = await readFile(new URL(`${id}.json`,root),'utf8').then(JSON.parse).catch(error => {
    if(error.code !== 'ENOENT') throw error;
    return null;
  });
  // A vassalage correction must not also reconcile unrelated lineage edits.
  const family = reviewedLiegeCorrection
    ? correctSnapshotLiege(previous, registered.family.document.houseProfile, reviewedLiegeCorrection)
    : houseProfilesOnly && previous ? structuredClone(previous.family)
    : assertValidFamily(previous ? reconcileFamilyWithProjectOrigin({family:previous.family,projectOriginFamily:registered.family}).family : registered.family).family;
  if (reviewedLiegeCorrection) {
    const matches = registry.families.filter(item => item.id === id);
    assert.equal(matches.length, 1, 'Eindeutiger Registereintrag erforderlich.');
    assert.equal(matches[0].revision, previous.revision, 'Registerrevision weicht vom Snapshot ab.');
    assert.deepEqual(matches[0].houseProfile, previous.family.document.houseProfile);
    assertValidFamily(family);
  } else if (refreshHouseProfiles || houseProfilesOnly) {
    family.document.houseProfile = structuredClone(registered.family.document.houseProfile);
    assertValidFamily(family);
  }
  records.push({registered,previous,baseFamily:previous?.family,family,
    changed:JSON.stringify(previous?.family) !== JSON.stringify(family)});
}
// A removed duplicate must retain its identity and parentage in the named house.
for (const record of records) for (const old of record.previous?.family.persons || []) {
  let current = record.family.persons.find(person => person.id === old.id);
  if (!current) {
    const transfer = record.family.extensions.registryTransferredPersons?.find(item => item.personId === old.id);
    assert(transfer && transfer.worldPersonId === old.worldPersonId, `Nicht belegte Personenentfernung: ${old.id}`);
    assert(record.family.extensions.registryTombstones.persons.includes(old.id));
    const destination = records.find(item => item.family.document.id === transfer.targetFamilyId)?.family;
    current = destination?.persons.find(person => person.worldPersonId === old.worldPersonId);
    assert(current, `Fortgeführte Person fehlt: ${old.id}`);
    for (const parentage of record.previous.family.parentages.filter(item => item.childId === old.id)) {
      assert.deepEqual(destination.parentages.find(item => item.id === parentage.id), parentage,
        `Abstammung der fortgeführten Person: ${old.id}`);
    }
  }
  appliedPersonCorrections.push(...assertSnapshotPersonIdentity(record.family.document.id, old, current, personFieldCorrections,
    { corrections: reviewedIdentityCorrections, records, verifiedSourceHashes }));
}
assertMirroredCrossFamilyBatch(records);
const changed = records.filter(record => record.changed);
if(apply) {
  if (reviewedLiegeCorrection && changed.length) {
    const { previous } = changed[0];
    const current = JSON.parse(await readFile(new URL(`${previous.familyId}.json`, root), 'utf8'));
    assert.deepEqual(current, previous, 'Snapshot wurde zwischenzeitlich geändert.');
    assert(await readFile(registryUrl, 'utf8') === registrySource, 'Familienregister wurde zwischenzeitlich geändert.');
  }
  const saveBackup = async envelope => {
    const backup = new URL(`backups/${envelope.familyId}/r${String(envelope.revision).padStart(8,'0')}-${envelope.updatedAt.replace(/[^0-9A-Z]/gi,'')}.json`,root);
    await mkdir(new URL('./',backup),{recursive:true});
    const content = JSON.stringify(envelope,null,2)+'\n';
    if (reviewedLiegeCorrection) {
      try { await writeFile(backup, content, { flag: 'wx' }); }
      catch (error) {
        if (error.code !== 'EEXIST') throw error;
        assert(await readFile(backup, 'utf8') === content, 'Bestehende Sicherung weicht ab.');
      }
    } else await writeFile(backup, content);
  };
  for(const {registered,previous,family} of changed) {
    if(previous) await saveBackup(previous);
    const envelope = {schemaVersion:1,familyId:family.document.id,revision:(previous?.revision || 0)+1,updatedAt:now,family};
    if (reviewedLiegeCorrection) await saveBackup(envelope);
    await writeFile(new URL(`${envelope.familyId}.json`,root),JSON.stringify(envelope,null,2)+'\n');
    if (!reviewedLiegeCorrection) await saveBackup(envelope);
    const item = {id:envelope.familyId,familyId:envelope.familyId,title:family.document.title,motto:family.document.motto || '',emblem:family.document.emblem,
      folderPath:registered.folderPath,houseProfile:family.document.houseProfile,personCount:family.persons.length,revision:envelope.revision,updatedAt:now,
      link:`Stammbaum.html?family=${envelope.familyId}&mode=view`,source:'github'};
    const index=registry.families.findIndex(entry=>entry.id===item.id);
    if (reviewedLiegeCorrection) {
      Object.assign(registry.families[index], { houseProfile: item.houseProfile, revision: item.revision, updatedAt: now });
    } else if(index<0) registry.families.push(item); else registry.families[index]=item;
  }
  if(changed.length) await writeFile(registryUrl,JSON.stringify(registry,null,2)+'\n');
}
return {applied:apply,changed:changed.map(record=>record.family.document.id),preservedExistingIdentities:true,
  ...(appliedPersonCorrections.length ? { personFieldCorrections: appliedPersonCorrections } : {})};
}
