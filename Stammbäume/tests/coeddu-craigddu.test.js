import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { assertMirroredCrossFamilyBatch } from '../assets/js/modules/family-sync/cross-family-sync-invariant.js';
import { createFamilyCandidates } from '../../AleriaAlmanach/modules/character-genealogy/genealogy-mapping.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { PORTRAIT_PLACEHOLDERS } from '../assets/js/config/portrait-placeholders.js';
import { getMirroredFamilyTarget, resolveMirroredPersonId } from '../assets/js/modules/relationship-matrix/relationship-matrix-family-link.js';

const records = ['haus-coeddu', 'craigddu'].map(id => FAMILY_REGISTRY.find(record => record.id === id));
const [coeddu, craigddu] = records.map(record => assertValidFamily(record.family).family);

test('Das Geflecht öffnet dieselbe Weltperson in der belegten Gegenakte', () => {
  const partnership = coeddu.partnerships.find(entry => entry.id === 'marriage-llywelyn-coeddu-catrin-craigddu');
  const source = { family: coeddu, partnership, personId: 'catrin-craigddu' };
  assert.equal(getMirroredFamilyTarget(partnership, coeddu.document.id).familyId, craigddu.document.id);
  assert.equal(resolveMirroredPersonId({ ...source, targetFamily: craigddu }), 'person-bc7dd4e8');
  const modified = structuredClone(craigddu);
  const counterpart = modified.partnerships.find(entry =>
    entry.extensions.crossFamilyRelationship?.linkId === partnership.extensions.crossFamilyRelationship.linkId);
  counterpart.visibility = 'secret';
  assert.equal(resolveMirroredPersonId({ ...source, targetFamily: modified }), '');
  assert.equal(getMirroredFamilyTarget({ ...partnership, status: 'secret' }, coeddu.document.id), null);
});

test('Coeddu behält Brenrics Zweig und Maelwens Verbindung zu Raves neben Dyrbans Linie', () => {
  assert.equal(coeddu.persons.length, 28);
  assert.ok(coeddu.persons.some(person => person.id === 'tiberian-raves'));
  const jump = coeddu.timeJumps[0];
  assert.deepEqual(jump.childIds, ['dyrban-coeddu', 'brenric-coeddu']);
  const ancestry = coeddu.parentages.find(link => link.childId === 'brenric-coeddu');
  assert.equal(ancestry.type, 'claimed');
  assert.equal(ancestry.extensions.timeJumpId, jump.id);
  assert.equal(coeddu.persons.find(person => person.id === 'llywelyn-coeddu').birth, '1710');
  assert.equal(coeddu.parentages.filter(link => link.parentIds.includes('brenric-coeddu')).length, 4);
  const children = coeddu.parentages.filter(link => link.parentIds.includes('llywelyn-coeddu'));
  assert.equal(children.length, 1);
  assert.equal(children[0].childId, 'ellian-coeddu');
  assert.ok(children[0].parentIds.includes('catrin-craigddu'));
  assert.ok(coeddu.persons.every(person => !person.name.includes('??')));
});

test('Die Ehe verbindet beide Akten mit denselben Weltpersonen; Craigddu behält seine IDs', async () => {
  // The additional Raves marriage is unchanged in this Coeddu–Craigddu audit.
  // The Eleganz suite separately checks both endpoints of that new connection.
  assertMirroredCrossFamilyBatch(records.map(record => ({ ...record, baseFamily: record.family })));
  const candidates = records.flatMap(createFamilyCandidates);
  for (const [name,id] of [['Llywelyn Coeddu','person--craigddu--person-d189ca4a'],['Catrin Craigddu','person--craigddu--person-bc7dd4e8']]) {
    const matches = candidates.filter(person => person.displayName === name);
    assert.equal(matches.length, 2);
    assert.deepEqual([...new Set(matches.map(person => person.worldPersonId))], [id]);
  }
  const before = JSON.parse(await readFile(new URL('../assets/data/published-families/backups/craigddu/r00000001-20260927T160517713Z.json',import.meta.url),'utf8')).family;
  for (const old of before.persons) {
    const current = craigddu.persons.find(person => person.id === old.id);
    if (old.id === 'person-0774c56b') {
      assert.equal(current.worldPersonId, 'person--gwniwr--person-cf831497');
      assert.ok(current.extensions.legacyWorldPersonIds.includes(old.worldPersonId));
    } else {
      assert.equal(current.worldPersonId, old.worldPersonId);
    }
    if (old.birth !== '??') assert.equal(current.birth, old.birth);
    assert.equal(current.death, old.death);
  }
  assert.deepEqual(craigddu.extensions.registryTombstones, before.extensions.registryTombstones);
  for (const collection of ['partnerships', 'parentages']) {
    const identityFields = collection === 'partnerships' ? ['participantIds', 'type'] : ['childId', 'parentIds', 'partnershipId', 'type'];
    for (const old of before[collection]) {
      const current = craigddu[collection].find(entry => entry.id === old.id);
      assert.ok(current, old.id);
      for (const field of identityFields) assert.deepEqual(current[field], old[field]);
    }
  }
  assert.equal(craigddu.parentages.filter(link => link.parentIds.includes('person-28b0e0a3')).length, 7);
});

test('Catrins gemeinsames Porträt ergänzt alte Coeddu-Entwürfe mit ihrem bisherigen Platzhalter', () => {
  const catrinCoeddu = family => family.persons.find(person => person.id === 'catrin-craigddu');
  const catrinCraigddu = craigddu.persons.find(person => person.id === 'person-bc7dd4e8');
  const canonical = catrinCoeddu(coeddu);
  const revision = canonical.extensions.registryManagedFieldRevisions.portrait;
  assert.equal(revision, 9);
  assert.equal(canonical.worldPersonId, catrinCraigddu.worldPersonId);
  assert.match(canonical.portrait, /\/haus-craigddu\/person-bc7dd4e8-v1\.webp$/u);
  assert.equal(canonical.portrait, catrinCraigddu.portrait);

  const customPortrait = 'assets/images/portraits/local-catrin.webp';
  for (const [savedRevision, previous, expected] of [
    [revision - 1, '', canonical.portrait],
    [revision - 1, PORTRAIT_PLACEHOLDERS.female, canonical.portrait],
    [revision - 1, customPortrait, customPortrait],
    [revision, '', '']
  ]) {
    const saved = structuredClone(coeddu);
    saved.extensions.sourceRevision = savedRevision;
    Object.assign(catrinCoeddu(saved), { portrait: previous, notes: 'Eigene Familiennotiz' });
    const upgraded = resolveRegisteredFamilyUpgrade(coeddu, saved);
    assert.equal(catrinCoeddu(upgraded).portrait, expected);
    assert.equal(catrinCoeddu(upgraded).notes, 'Eigene Familiennotiz');
    assert.deepEqual(upgraded.partnerships, saved.partnerships);
    assert.deepEqual(upgraded.parentages, saved.parentages);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(coeddu, upgraded), upgraded);
  }
});

test('Craigddu behält seine Gründer und den Zeitsprung zu den historischen Zweigen', () => {
  assert.deepEqual(auditFamilyChartLayoutPolicy(craigddu).issues, []);
  assert.equal(craigddu.persons.length, 34);
  const founders = craigddu.partnerships.find(entry => entry.id === craigddu.lineage.founderPartnershipId);
  assert.deepEqual(founders.participantIds.map(id => craigddu.persons.find(person => person.id === id).name), ['Unbekannter Gründer', 'Unbekannte Gründerin']);
  assert.ok(founders.participantIds.includes(craigddu.view.focusPersonId));
  assert.equal(craigddu.timeJumps.length, 1);
  const jump = craigddu.timeJumps[0];
  assert.equal(jump.parentPartnershipId, founders.id);
  assert.deepEqual(jump.childIds, ['lleuric-craigddu', 'brenwyn-craigddu', 'craigddu-gruender', 'cyran-craigddu']);
  for (const id of jump.childIds) {
    const ancestry = craigddu.parentages.find(link => link.childId === id);
    assert.equal(ancestry.type, 'claimed');
    assert.equal(ancestry.extensions.timeJumpId, jump.id);
  }
  const uncles = ['brenwyn-craigddu', 'cyran-craigddu'];
  const cousins = craigddu.parentages.filter(link => link.parentIds.some(id => uncles.includes(id)));
  assert.equal(cousins.length, 5);
  assert.ok(uncles.every(id => cousins.some(link => link.parentIds.includes(id))));
  const continuing = ['rhydric-craigddu', 'maelor-craigddu', 'thalwyn-craigddu'];
  const children = cousins.filter(cousin => continuing.includes(cousin.childId)).flatMap(cousin => {
    assert.equal(craigddu.persons.find(person => person.id === cousin.childId).sex, 'male');
    const descendants = craigddu.parentages.filter(link => link.parentIds.includes(cousin.childId));
    assert.ok(descendants.length > 0);
    return descendants;
  });
  assert.equal(children.length, 6);
  for (const link of [...cousins, ...children]) {
    const child = craigddu.persons.find(person => person.id === link.childId);
    assert.equal(link.parentIds.length, 2);
    for (const id of link.parentIds) {
      const parent = craigddu.persons.find(person => person.id === id);
      assert.ok(Number(child.birth) - Number(parent.birth) >= 18);
    }
  }
});

test('Die Craigddu-Töchter erhalten ihre Porträts in gespeicherten Stammbäumen', () => {
  const daughters = craigddu.parentages
    .filter(link => link.partnershipId === 'partnership-8ce5d0c5')
    .map(link => craigddu.persons.find(person => person.id === link.childId));
  assert.equal(daughters.length, 7);
  assert.equal(new Set(daughters.map(person => person.portrait)).size, 7);
  const portraitRevision = 11;
  for (const person of daughters) {
    assert.match(person.portrait, /\/haus-craigddu\/person-[a-f0-9]+-v2\.webp$/u);
    assert.equal(person.extensions.registryManagedFieldRevisions.portrait, portraitRevision);
  }

  for (const savedRevision of [8, 10]) {
    const saved = structuredClone(craigddu);
    saved.extensions.sourceRevision = savedRevision;
    for (const person of daughters) {
      saved.persons.find(entry => entry.id === person.id).portrait = savedRevision < 9
        ? '' : person.portrait.replace('-v2.webp', '-v1.webp');
    }
    const custom = saved.persons.find(person => person.id === daughters[0].id);
    custom.portrait = 'assets/images/portraits/eigenes-portraet.webp';
    const updated = resolveRegisteredFamilyUpgrade(craigddu, saved);
    for (const person of daughters) {
      const after = updated.persons.find(entry => entry.id === person.id);
      assert.equal(after.portrait, person.id === custom.id ? custom.portrait : person.portrait);
      assert.deepEqual([after.worldPersonId, after.birth], [person.worldPersonId, person.birth]);
    }
    assert.deepEqual(updated.parentages, saved.parentages);
    assert.deepEqual(updated.partnerships, saved.partnerships);
    assert.equal(updated.persons.length, saved.persons.length);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(craigddu, updated), updated);
  }
});

test('Craigddu entfernt die bisherigen Elternporträts und führt Eleris Herkunftshaus', () => {
  const [hywelId, eleriId] = ['person-28b0e0a3', 'person-0774c56b'];
  const previousPortraits = [
    ['assets/images/portraits/haus-craigddu/hywel-craigddu.png', 'assets/images/portraits/gwniwr/person-cf831497.jpg'],
    ['https://i.imgur.com/8Y1N3SA.png', 'https://i.imgur.com/dKnD2Ru.jpeg']
  ];
  for (const [hywelPortrait, eleriPortrait] of previousPortraits) {
    const saved = structuredClone(craigddu);
    saved.extensions.sourceRevision = 9;
    const hywel = saved.persons.find(person => person.id === hywelId);
    const eleri = saved.persons.find(person => person.id === eleriId);
    hywel.portrait = hywelPortrait;
    hywel.notes = 'Eigene Notiz zu Hywel';
    eleri.portrait = eleriPortrait;
    eleri.houseId = '';

    const updated = resolveRegisteredFamilyUpgrade(craigddu, saved);
    const updatedHywel = updated.persons.find(person => person.id === hywelId);
    const updatedEleri = updated.persons.find(person => person.id === eleriId);
    assert.deepEqual(assertValidFamily(updated).diagnostics, []);
    assert.equal(updatedHywel.portrait, '');
    assert.equal(updatedHywel.notes, hywel.notes);
    assert.equal(updatedEleri.portrait, '');
    assert.equal(updatedEleri.houseId, 'house-gwniwr');
    assert.equal(updatedEleri.familyRole, 'married');
    assert.equal(updatedEleri.worldPersonId, eleri.worldPersonId);
    const isOtherPerson = person => ![hywelId, eleriId].includes(person.id);
    assert.deepEqual(updated.persons.filter(isOtherPerson), saved.persons.filter(isOtherPerson));
    for (const collection of ['partnerships', 'parentages', 'houses', 'cadetBranches', 'timeJumps']) {
      assert.deepEqual(updated[collection], saved[collection]);
    }
    assert.deepEqual(resolveRegisteredFamilyUpgrade(craigddu, updated), updated);
  }
});

test('Bestehende Familienakten erhalten neue Zweige und Hausbios, behalten aber Identitäten und eigene Texte', async () => {
  for (const [family, backup] of [
    [coeddu, 'haus-coeddu/r00000002-20260927T205700056Z.json'],
    [craigddu, 'craigddu/r00000003-20260927T205700056Z.json']
  ]) {
    const old = JSON.parse(await readFile(new URL('../assets/data/published-families/backups/' + backup, import.meta.url), 'utf8')).family;
    old.document.motto = 'Eigene Randnotiz';
    const upgraded = resolveRegisteredFamilyUpgrade(family, old);
    assert.deepEqual(assertValidFamily(upgraded).diagnostics, []);
    assert.equal(upgraded.persons.length, family.persons.length);
    assert.equal(upgraded.document.motto, 'Eigene Randnotiz');
    assert.equal(upgraded.lineage.founderPartnershipId, family.lineage.founderPartnershipId);
    assert.deepEqual(upgraded.extensions.houseBiographyModule, family.extensions.houseBiographyModule);
    for (const prior of old.persons) {
      const person = upgraded.persons.find(person => person.id === prior.id);
      if (family.document.id === 'craigddu' && prior.id === 'person-0774c56b') {
        assert.equal(person.worldPersonId, 'person--gwniwr--person-cf831497');
        assert.ok(person.extensions.legacyWorldPersonIds.includes(prior.worldPersonId));
      } else {
        assert.equal(person.worldPersonId, prior.worldPersonId);
      }
    }
    if (family.document.id === 'craigddu') {
      assert.equal(upgraded.persons.find(person => person.id === 'craigddu-gruender').title, 'Vater von Hywel und Catrin');
      assert.equal(upgraded.view.focusPersonId, family.view.focusPersonId);
      assert.deepEqual(auditFamilyChartLayoutPolicy(upgraded).issues, []);
    }
    old.extensions.houseBiographyModule.description = 'Eigene Hausgeschichte';
    assert.equal(resolveRegisteredFamilyUpgrade(family, old).extensions.houseBiographyModule.description, 'Eigene Hausgeschichte');
    old.extensions.houseBiographyModule = null;
    assert.equal(resolveRegisteredFamilyUpgrade(family, old).extensions.houseBiographyModule, null);
  }
});

test('Beide Bürgerhäuser, ihre Portraits und CK2-Eigenschaften besitzen erreichbare Projektdateien', async () => {
  for (const record of records) {
    assert.deepEqual(record.folderPath, ['Cenyr','Celtigerns Wacht','Llamreis Ankunft','Gwynthor']);
    assert.equal(record.family.document.houseProfile.rankId, 'commoner');
    assert.equal(record.family.lineage.crestFrame, 'iron');
    await access(new URL('../' + record.family.document.emblem, import.meta.url));
    await access(new URL(record.family.extensions.houseBiographyModule.image, new URL('../', import.meta.url)));
    assert.equal(record.family.document.houseProfile.liegeHouseId, 'haus-draig');
    assert.match(record.family.extensions.houseBiographyModule.house.biographyText, /Draigs?/);
    for (const person of record.family.persons.filter(person => person.portrait)) {
      await access(new URL('../' + person.portrait, import.meta.url));
    }
  }
  const bio = coeddu.persons.find(person => person.id === 'llywelyn-coeddu').extensions.biographyModule;
  for (const trait of bio.biography.abilities) {
    assert.match(trait.icon, /IconOrdner\/Traits%20Icon\//);
    await access(new URL(trait.icon, new URL('../../AleriaAlmanach/',import.meta.url)));
  }
  assert.match(bio.biography.historyText, /Brenric.*Großen Krieg.*Sir Maredudd/s);
  assert.match(bio.biography.biographyText, /pflichtbewusst, aber gemütlich/);
});

test('Väterporträts und Brenrics neues Amt migrieren feldgenau und erhalten eigene Bilder und Familienwerte', () => {
  for (const [family, id] of [[craigddu, 'craigddu-gruender'], [coeddu, 'brenric-coeddu']]) {
    const source = family.persons.find(person => person.id === id);
    const prior = structuredClone(family);
    const revisionFields = id === 'brenric-coeddu' ? ['portrait', 'title', 'notes'] : ['portrait'];
    prior.extensions.sourceRevision = Math.min(...revisionFields
      .map(field => source.extensions.registryManagedFieldRevisions[field])) - 1;
    prior.document.motto = 'Eigene Familiennotiz';
    const father = prior.persons.find(person => person.id === id);
    father.portrait = '';
    if (id === 'brenric-coeddu') {
      father.title = source.extensions.registryManagedFieldPreviousValues.title[0];
      father.notes = source.extensions.registryManagedFieldPreviousValues.notes[0];
    }
    const upgraded = resolveRegisteredFamilyUpgrade(family, prior);
    const actual = upgraded.persons.find(person => person.id === id);
    assert.equal(actual.portrait, source.portrait);
    assert.equal(actual.title, source.title);
    assert.equal(actual.notes, source.notes);
    assert.equal(upgraded.document.motto, prior.document.motto);
    assert.equal(upgraded.document.houseProfile.rankId, 'commoner');
    for (const key of ['partnerships', 'parentages', 'cadetBranches', 'timeJumps']) assert.deepEqual(upgraded[key], prior[key]);
    assert.deepEqual(upgraded.persons.map(person => [person.id, person.worldPersonId, person.birth, person.death, person.houseId]),
      prior.persons.map(person => [person.id, person.worldPersonId, person.birth, person.death, person.houseId]));
    assert.deepEqual(resolveRegisteredFamilyUpgrade(family, upgraded), upgraded);
    father.portrait = 'assets/images/portraits/eigenes-portraet.png';
    assert.equal(resolveRegisteredFamilyUpgrade(family, prior).persons.find(person => person.id === id).portrait, father.portrait);
  }
});
