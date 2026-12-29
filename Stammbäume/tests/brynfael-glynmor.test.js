import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { getRegistryAdditionDate } from '../assets/js/data/family-registry-additions.js';
import { HOUSE_BRYNFAEL_PORTRAITS } from '../assets/js/data/house-brynfael-portraits.js';
import { HOUSE_GLYNMOR_FAMILY } from '../assets/js/data/house-glynmor-family.js';
import { withBrynfaelMarriage } from '../assets/js/data/brynfael-glynmor-marriage.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { assertMirroredCrossFamilyBatch } from '../assets/js/modules/family-sync/cross-family-sync-invariant.js';
import { reconcileFamilyWithProjectOrigin } from '../assets/js/modules/family-sync/project-origin-reconciliation.js';
import { resolveMirroredPersonId } from '../assets/js/modules/relationship-matrix/relationship-matrix-family-link.js';

const inventory = JSON.parse(await readFile(new URL('../assets/data/source-inventories/brynfael-20261228.json', import.meta.url), 'utf8'));
const records = ['haus-brynfael', 'glynmor'].map(id => FAMILY_REGISTRY.find(record => record.id === id));
const [brynfael, glynmor] = records.map(record => assertValidFamily(record.family).family);
const [edric, ffraid] = inventory.identitySources;
const person = (family, id) => family.persons.find(item => item.id === id);
const married = family => family.partnerships.find(pair => pair.participantIds.includes(edric.id));

test('Gwynthor führt das ausgearbeitete Bürgerhaus mit dem Lehnsherrn Draig', () => {
  assert.equal(getRegistryAdditionDate(inventory.familyId), inventory.reviewed);
  assert.deepEqual(records[0].folderPath, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor']);
  assert.equal(brynfael.extensions.blankFamily, false);
  assert.equal(brynfael.document.houseProfile.rankId, 'commoner');
  assert.equal(brynfael.document.houseProfile.liegeHouseId, 'haus-draig');
  assert.equal(brynfael.document.houseProfile.liegeHouseName, 'Haus Draig');
  assert.equal(brynfael.lineage.crestFrame, 'iron');
  assert.equal(brynfael.persons.length, inventory.unknownFounders.length + inventory.people.length);
  assert.equal(brynfael.partnerships.length, inventory.marriages.length + 1);
  assert.equal(brynfael.parentages.length, 9);
  assert.equal(brynfael.cadetBranches.length, 0);
  assert.equal(brynfael.timeJumps.length, 1);
  for (const row of inventory.people) {
    const member = person(brynfael, row.id);
    assert.equal(member.birth, String(row.birth));
    assert.equal(member.death, String(row.death || ''));
    assert.equal(member.status, row.death ? 'dead' : 'alive');
    if (row.title) assert.equal(member.title, row.title);
    if (row.anonymous) assert.equal(member.familyRole, 'married');
    if (member.familyRole === 'core' && member.status === 'alive') {
      assert.deepEqual(member.extensions.appearance, { hairColor: 'orange', eyeColor: 'blaugrau' });
    }
  }
  assert.deepEqual(brynfael.persons.filter(p => !p.portrait).map(p => p.id), inventory.noPortrait);
  const ownPortraits = inventory.people.filter(row => !row.anonymous && ![edric.id, ffraid.id].includes(row.id));
  assert.deepEqual(Object.keys(HOUSE_BRYNFAEL_PORTRAITS).sort(), ownPortraits.map(row => row.id).sort());
  for (const { id } of ownPortraits) {
    assert.equal(person(brynfael, id).portrait, `assets/images/portraits/haus-brynfael/${id}-v1.webp`);
  }
});

test('Alle acht neuen Porträts sind als lokale WebP-Dateien mit Originalbeleg vorhanden', async () => {
  const manifestUrl = new URL('../../' + inventory.portraitInventory, import.meta.url);
  const originals = JSON.parse(await readFile(manifestUrl, 'utf8'));
  assert.deepEqual(Object.keys(originals).sort(), Object.keys(HOUSE_BRYNFAEL_PORTRAITS).sort());
  for (const [id, file] of Object.entries(HOUSE_BRYNFAEL_PORTRAITS)) {
    const bytes = await readFile(new URL('../' + file, import.meta.url));
    assert.ok(bytes.length > 1024, id);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(originals[id].includes(id), id);
  }
});

test('Überlieferungslücke, Brüder, Eheschließungen, Witwerschaft und Kinder folgen dem Inventar', () => {
  const jump = brynfael.timeJumps[0];
  assert.deepEqual(jump.childIds, inventory.firstGenerationAfterGap);
  for (const id of jump.childIds) {
    const origin = brynfael.parentages.find(link => link.childId === id);
    assert.deepEqual(origin.parentIds, inventory.unknownFounders);
    assert.equal(origin.type, 'claimed');
    assert.equal(origin.certainty, 'unknown');
    assert.equal(origin.extensions.timeJumpId, jump.id);
  }
  assert.ok(!brynfael.partnerships.some(pair => pair.participantIds.includes('cledwyn-brynfael')));
  for (const row of inventory.marriages) {
    const pair = brynfael.partnerships.find(item => item.participantIds.includes(row.partners[0]));
    assert.deepEqual(pair.participantIds, row.partners);
    assert.equal(pair.start, String(row.start));
    assert.equal(pair.end, String(row.end || ''));
    assert.equal(pair.status, row.end ? 'widowed' : 'active');
    for (const id of row.partners) assert.ok(row.start - Number(person(brynfael, id).birth) >= 26);
    const children = brynfael.parentages.filter(link => link.partnershipId === pair.id);
    assert.deepEqual(children.map(link => link.childId), row.children);
    for (const link of children) {
      assert.equal(link.type, 'biological');
      assert.deepEqual(link.parentIds, row.partners);
      assert.ok(Number(person(brynfael, link.childId).birth) >= row.start);
    }
  }
});

test('Dieselbe Ehe verbindet die vorhandenen Weltpersonen in beiden Richtungen', () => {
  assertMirroredCrossFamilyBatch([{ family: brynfael }, { family: glynmor }]);
  assert.equal(married(glynmor).id, married(brynfael).id);
  assert.equal(married(glynmor).start, '1738');
  for (const [family, targetFamily, local, incoming] of [
    [brynfael, glynmor, edric, ffraid], [glynmor, brynfael, ffraid, edric]
  ]) {
    assert.equal(person(family, local.id).familyRole, 'core');
    assert.equal(person(family, incoming.id).familyRole, 'married');
    for (const row of [local, incoming]) {
      assert.equal(person(family, row.id).worldPersonId, row.worldPersonId);
      assert.equal(person(family, row.id).portrait, row.portrait);
    }
    assert.equal(resolveMirroredPersonId({
      family, targetFamily, partnership: married(family), personId: incoming.id
    }), incoming.id);
  }
  const parents = glynmor.parentages.find(link => link.id === ffraid.originParentage);
  assert.equal(parents.childId, ffraid.id);
  assert.ok(glynmor.parentages.some(link => link.childId === ffraid.sibling && link.partnershipId === parents.partnershipId));
  assert.equal(glynmor.cadetBranches.length, 1);
  const [branch] = glynmor.cadetBranches;
  assert.equal(branch.linkType, 'married-away');
  assert.equal(branch.parentPartnershipId, married(glynmor).id);
  assert.equal(branch.targetFamilyId, brynfael.document.id);
  assert.equal(branch.emblem, brynfael.document.emblem);
  assert.equal(branch.crestFrame, 'iron');
  assert.equal(person(glynmor, 'eira-brynfael'), undefined);
});

test('Beide Diagramme sind zusammenhängend, Wappen und Zeitsprung liegen seriell', () => {
  const [bCards, gCards] = [brynfael, glynmor].map(family => {
    const chart = toFamilyChartData(family);
    assert.deepEqual(chart.diagnostics, []);
    assert.deepEqual(auditFamilyChartLayoutPolicy(family).issues, []);
    const cards = new Map(chart.data.map(card => [card.id, card.rels]));
    assert.equal(cards.size, chart.data.length);
    assert.equal(new Set(family.persons.map(item => item.worldPersonId)).size, family.persons.length);
    const queue = [family.persons[0].id];
    const seen = new Set();
    while (queue.length) {
      const id = queue.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      const { parents, spouses, children } = cards.get(id);
      assert.ok(parents.length <= 2);
      queue.push(...parents, ...spouses, ...children);
    }
    assert.equal(seen.size, cards.size);
    return cards;
  });
  const crest = bCards.get('__lineage-crest-haus-brynfael');
  assert.deepEqual(crest.parents, inventory.unknownFounders);
  assert.deepEqual(crest.children, ['__time-jump-' + brynfael.timeJumps[0].id]);
  assert.deepEqual(bCards.get(crest.children[0]).children, inventory.firstGenerationAfterGap);
  const target = gCards.get('__cadet-' + glynmor.cadetBranches[0].id);
  assert.deepEqual(target.parents, married(glynmor).participantIds);
  assert.deepEqual(target.children, []);
  assert.deepEqual(bCards.get('eira-brynfael').parents, married(brynfael).participantIds);
});

test('Glynmor übernimmt die Ehe aus Revision 4 genau einmal und behält lokale Ergänzungen', () => {
  const source = HOUSE_GLYNMOR_FAMILY;
  assert.equal(source.extensions.sourceRevision, ffraid.originRevision);
  assert.equal(source.persons.length, 34);
  assert.equal(married(source), undefined);
  const projected = withBrynfaelMarriage(source);
  assert.equal(withBrynfaelMarriage(projected), projected);
  const original = assertValidFamily(source).family;
  const local = structuredClone(original);
  person(local, ffraid.id).notes = 'Lokale Ergänzung';
  person(local, ffraid.id).portrait = 'assets/images/portraits/local.webp';
  local.document.description = 'Lokale Familienbeschreibung';
  const reconcile = family => reconcileFamilyWithProjectOrigin({ family, projectOriginFamily: glynmor });
  const { family: updated, upgraded } = reconcile(local);
  assert.equal(upgraded, true);
  assertValidFamily(updated);
  assert.equal(updated.extensions.sourceRevision, glynmor.extensions.sourceRevision);
  assert.equal(updated.extensions.registryManagedEntitySourceRevision, original.extensions.registryManagedEntitySourceRevision);
  assert.equal(updated.document.description, local.document.description);
  for (const member of local.persons) {
    const actual = person(updated, member.id);
    for (const field of ['worldPersonId', 'name', 'birth', 'death', 'houseId', 'notes', 'portrait']) {
      assert.equal(actual[field], member[field], member.id + ' ' + field);
    }
  }
  assert.deepEqual(updated.parentages, original.parentages);
  assert.equal(updated.persons.length, original.persons.length + 1);
  assert.equal(updated.partnerships.length, original.partnerships.length + 1);
  assert.equal(updated.houses.length, original.houses.length + 1);
  assert.equal(updated.cadetBranches.length, 1);
  assertMirroredCrossFamilyBatch([{ family: brynfael }, { family: updated, baseFamily: original }]);
  assert.equal(reconcile(updated).upgraded, false);
});
