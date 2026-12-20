import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { YSGELLFOR_KIN_FAMILIES } from '../assets/js/data/caer-ysgellfor/kin-families.js';
import { FAMILY_REGISTRY, getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';

const previous = ['haelarn', 'caeonwydd', 'brynlaeth', 'porthonnen', 'ysgellfor', 'gwenithen', 'maesren'];
const families = [...previous.map(id => getRegisteredFamily('haus-' + id).family), ...YSGELLFOR_KIN_FAMILIES];
const inCenyr = FAMILY_REGISTRY.filter(row => row.folderPath?.[0] === 'Cenyr' || row.houseProfile?.kingdom === 'Cenyr'
  || row.additionalPlacements?.some(placement => (placement.folderPath || placement)[0] === 'Cenyr'));

function surname(title) {
  return title.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
    .replace(/^(?:(?:familie|haus|house|clan|sippe|geschlecht|dynastie|adelshaus)[ -]+)+/, '').replace(/[^\p{L}\d]/gu, '');
}

test('Cenyr führt jedes Haus nur einmal, auch bei zusätzlichen Registerplätzen', () => {
  const seen = new Map();
  // Ausnahmen nur für ein konkretes Häuserpaar mit nachprüfbarem Geschichtsvermerk.
  const exceptions = new Map();
  for (const { id, title } of inCenyr) {
    const key = surname(title);
    for (const other of seen.get(key) || []) {
      const pair = [other, id].sort().join('/');
      assert.ok(exceptions.get(pair)?.trim(), 'Gleicher Familienname ohne Vermerk im Register von Cenyr – ' + pair);
    }
    seen.set(key, [...(seen.get(key) || []), id]);
  }
  for (const name of ['perllan', 'pellan', 'penllan']) assert.equal(seen.get(name).length, 1);
  assert.match(getRegisteredFamily('haus-penllan').family.document.description, /Perllan.*Pellan/);
});

test('alle beteiligten Bäume haben eigenständige Wappen, gültige Verwandtschaft und die vereinbarte Herkunft', async () => {
  assert.equal(YSGELLFOR_KIN_FAMILIES.length, 22);
  assert.deepEqual(YSGELLFOR_KIN_FAMILIES.filter(f => f.document.houseProfile.kingdom === 'Aldrimar')
    .map(f => f.document.id).sort(), ['haus-birkhavn', 'haus-graufjord', 'haus-kaldvik']);
  assert.equal(new Set(families.map(f => f.document.emblem)).size, 29);
  for (const family of families) {
    const { id, title, emblem, houseProfile } = family.document;
    assert.equal(getRegisteredFamily(id).family, family);
    if (houseProfile.kingdom === 'Cenyr') {
      assert.deepEqual(inCenyr.filter(row => surname(row.title) === surname(title)).map(row => row.id), [id]);
    }
    await access(new URL(emblem.startsWith('/') ? '../..' + emblem : '../' + emblem, import.meta.url));
    assert.deepEqual(assertValidFamily(family).diagnostics, [], id);
    assert.deepEqual(auditFamilyChartLayoutPolicy(family).issues, [], id);
    for (const pair of family.partnerships.filter(p => p.start)) {
      for (const member of pair.participantIds) {
        const { birth } = family.persons.find(p => p.id === member);
        if (birth) assert.ok(Number(pair.start) - Number(birth) >= 26, member);
      }
    }
  }
});

test('dreizehn Verbindungen behalten ihre Kennungen, die Wappen beider Häuser und eine gemeinsame Kinderlinie', () => {
  const links = [];
  for (const origin of families) {
    for (const branch of origin.cadetBranches.filter(b => b.linkType === 'married-away')) {
      if (['wegverheiratet-eluned-ysgellfor', 'wegverheiratet-lleira-glynarth', 'wegverheiratet-yrsa-kaldvik'].includes(branch.id)) {
        assert.equal(branch.targetFamilyId, 'haus-unbekannt');
        continue;
      }
      const target = getRegisteredFamily(branch.targetFamilyId).family;
      const pair = target.partnerships.find(p => p.id === branch.parentPartnershipId);
      const mirror = origin.partnerships.find(p => p.id === pair.id);
      assert.deepEqual(mirror.participantIds, pair.participantIds);
      assert.equal(mirror.start, pair.start);
      assert.equal(branch.emblem, target.document.emblem);
      assert.equal(origin.parentages.some(p => p.partnershipId === pair.id), false);
      for (const id of pair.participantIds) {
        const person = target.persons.find(p => p.id === id);
        const relative = origin.persons.find(p => p.id === id);
        for (const field of ['worldPersonId', 'name', 'birth', 'portrait', 'houseId']) assert.equal(person[field], relative[field], id);
        const findHouse = f => f.houses.find(h => h.id === person.houseId);
        assert.deepEqual(findHouse(origin), findHouse(target));
        if (person.familyRole !== 'married') continue;
        assert.equal(person.extensions.birthFamilyId, origin.document.id);
        assert.equal(relative.familyRole, 'core');
        assert.ok(origin.parentages.some(p => p.childId === id));
        links.push(person.name);
      }
    }
  }
  assert.deepEqual(links.sort(), ['Angharad Ysgellfor', 'Avelena Porthonnen', 'Brenor Caeonwydd', 'Celyn Haelarn', 'Dyren Gwenithen',
    'Gwenia Nanthelyn', 'Iwrwyn Porthonnen', 'Llinos Penllan', 'Maelin Gwenithen', 'Nerys Brynlaeth', 'Oenella Rhoslan', 'Perdwen Penllan', 'Rhewyn Cefnlas']);
});

test('die vorherige Fassung erhält die neuen Namen, lokal geänderte Felder bleiben erhalten', () => {
  let renamed = 0;
  for (const family of families.slice(0, previous.length)) {
    const local = structuredClone(family);
    const nameRevision = family.document.id === 'haus-porthonnen' ? 3 : family.extensions.sourceRevision;
    local.extensions.sourceRevision = nameRevision - 1;
    const updated = local.persons.filter(p => p.extensions?.registryManagedFieldRevisions?.name === nameRevision
      && (p.houseId === family.houses[0].id || p.familyRole === 'married' && p.extensions.birthFamilyId));
    for (const p of updated) {
      const defaults = p.extensions.registryManagedFieldPreviousValues;
      p.name = defaults.name.at(-1);
      if (defaults.houseId) p.houseId = defaults.houseId.at(-1);
      p.notes = 'Eigene Ortsnotiz';
    }
    if (!updated.length) continue;
    const upgraded = resolveRegisteredFamilyUpgrade(family, local);
    for (const p of updated) {
      const target = family.persons.find(person => person.id === p.id);
      const after = upgraded.persons.find(person => person.id === p.id);
      assert.equal(after.name, target.name);
      assert.equal(after.houseId, target.houseId);
      assert.equal(after.notes, 'Eigene Ortsnotiz');
      renamed++;
    }
    updated[0].name = 'Eigenes Namensfeld';
    const preserved = resolveRegisteredFamilyUpgrade(family, local);
    assert.equal(preserved.persons.find(p => p.id === updated[0].id).name, 'Eigenes Namensfeld');
  }
  assert.equal(renamed, 16);
});
