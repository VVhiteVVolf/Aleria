import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { resolvePortraitSource } from '../assets/js/config/portrait-placeholders.js';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import { isReplaceableRelationshipPlaceholder } from '../assets/js/modules/relationships/exclusive-partnership-policy.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';

const current = assertValidFamily(FAMILY_REGISTRY.find(record => record.id === 'haus-gwyllach').family).family;
const prior = JSON.parse(await readFile(new URL('fixtures/gwyllach-revision-4.json', import.meta.url), 'utf8'));
const person = (family, id) => family.persons.find(entry => entry.id === id);

test('Die Gwyllach-Akte übernimmt die Generation vor dem Zeitsprung und die vier Ehen nur einmal', () => {
  const upgraded = assertValidFamily(resolveRegisteredFamilyUpgrade(current, prior)).family;
  assert.equal(prior.extensions.sourceRevision, 4);
  assert.equal(upgraded.extensions.sourceRevision, 6);
  for (const previous of prior.persons) {
    assert.equal(person(upgraded, previous.id).worldPersonId, previous.worldPersonId);
  }
  for (const key of ['persons', 'partnerships', 'parentages', 'cadetBranches', 'houses', 'timeJumps']) {
    const content = entries => entries.map(({ extensions, ...data }) => data);
    assert.deepEqual(content(upgraded[key]), content(current[key]), key);
    assert.equal(new Set(upgraded[key].map(entry => entry.id)).size, upgraded[key].length, key);
  }
  assert.deepEqual(upgraded.lineage, current.lineage);
  assert.deepEqual(auditFamilyChartLayoutPolicy(upgraded), { strict: true, issues: [] });
  assert.deepEqual(resolveRegisteredFamilyUpgrade(current, upgraded), upgraded);
  assert.equal(new Set(upgraded.persons.map(entry => entry.worldPersonId)).size, upgraded.persons.length);
  assert.equal(upgraded.timeJumps.length, 1);
  const [gap] = upgraded.timeJumps;
  const chart = toFamilyChartData(upgraded);
  assert.deepEqual(chart.diagnostics.filter(entry => entry.severity === 'error'), []);
  const jump = chart.data.find(node => node.data.nodeKind === 'time-jump');
  const gethinMarriage = upgraded.partnerships.find(entry => entry.id === gap.parentPartnershipId);
  const stage = chart.data.find(node => node.data.nodeKind === 'time-jump-stage');
  assert.deepEqual(jump.rels.parents, [stage.id]);
  assert.deepEqual(new Set(stage.rels.parents), new Set(gethinMarriage.participantIds));
  assert.deepEqual(new Set(jump.rels.children), new Set(gap.childIds));
  for (const id of gap.childIds) {
    const parentage = upgraded.parentages.find(entry => entry.childId === id);
    assert.equal(parentage.type, 'claimed');
    assert.equal(parentage.extensions.timeJumpId, gap.id);
    assert.deepEqual(parentage.parentIds, gethinMarriage.participantIds);
  }
  assert.doesNotMatch(person(upgraded, 'unbekannte-tochter-gwyllach').name, /Maelgoran/u);
});

test('Übernahme der Brânwydd-Ehen lässt eigene Ergänzungen und nicht betroffene frühere Korrekturen stehen', () => {
  const local = structuredClone(prior);
  local.document.motto = 'Eigener Wahlspruch';
  local.extensions.houseBiographyModule = null;
  local.view.focusPersonId = 'rhovan-gwyllach';
  local.persons.push({ ...person(local, 'rhovan-gwyllach'), id: 'gast', worldPersonId: 'gast', name: 'Lokaler Gast' });
  const spouse = person(local, 'unknown-talaneth-spouse');
  spouse.notes = 'Eigene Recherche';
  spouse.portrait = 'lokaler-entwurf.png';
  spouse.extensions.marker = 'Anmerkung';
  person(local, 'talaneth-gwyllach').birth = '1692';
  person(local, 'talyfer-gwyllach').portrait = 'eigenes-portrait.webp';
  local.cadetBranches.find(branch => branch.parentPartnershipId === 'marriage-mablen-spouse').notes = 'Familienchronik';
  const upgraded = resolveRegisteredFamilyUpgrade(current, local);
  assert.equal(upgraded.document.motto, local.document.motto);
  assert.equal(upgraded.extensions.houseBiographyModule, null);
  assert.equal(upgraded.view.focusPersonId, local.view.focusPersonId);
  assert.equal(person(upgraded, 'gast').name, 'Lokaler Gast');
  const husband = person(upgraded, spouse.id);
  assert.equal(husband.name, person(current, spouse.id).name);
  assert.equal(husband.houseId, 'house-branwydd');
  assert.equal(husband.notes, spouse.notes);
  assert.equal(husband.portrait, spouse.portrait);
  assert.equal(husband.extensions.marker, spouse.extensions.marker);
  assert.equal(person(upgraded, 'talaneth-gwyllach').birth, '1692');
  assert.equal(person(upgraded, 'talyfer-gwyllach').portrait, 'eigenes-portrait.webp');
  const mablen = upgraded.cadetBranches.find(branch => branch.parentPartnershipId === 'marriage-mablen-spouse');
  assert.equal(mablen.notes, 'Familienchronik');
  assert.equal(mablen.targetFamilyId, 'haus-branwydd');
});

test('Alle vier Ehen verbinden dieselben Weltpersonen und Porträts im Herkunfts- und Zielhaus', () => {
  const record = FAMILY_REGISTRY.find(entry => entry.id === 'haus-branwydd');
  assert.ok(record, 'Brânwydd ist im Familienregister erreichbar');
  const branwydd = assertValidFamily(record.family).family;
  const upgraded = resolveRegisteredFamilyUpgrade(current, prior);
  for (const wifeId of ['eirlys-gwyllach', 'mablen-gwyllach', 'talaneth-gwyllach', 'anelen-gwyllach']) {
    const marriages = upgraded.partnerships.filter(entry => entry.participantIds.includes(wifeId));
    assert.equal(marriages.length, 1);
    const [marriage] = marriages;
    const counterpart = branwydd.partnerships.find(entry => entry.id === marriage.id);
    assert.deepEqual(new Set(counterpart.participantIds), new Set(marriage.participantIds));
    assert.equal(marriage.extensions.crossFamilyRelationship.counterpartFamilyId, 'haus-branwydd');
    assert.equal(counterpart.extensions.crossFamilyRelationship.counterpartFamilyId, 'haus-gwyllach');
    assert.equal(marriage.extensions.crossFamilyRelationship.linkId, counterpart.extensions.crossFamilyRelationship.linkId);
    assert.equal(marriage.start, counterpart.start);
    assert.equal(marriage.end, counterpart.end);
    const branches = upgraded.cadetBranches.filter(entry => entry.parentPartnershipId === marriage.id);
    assert.equal(branches.length, 1);
    assert.equal(branches[0].targetFamilyId, 'haus-branwydd');
    assert.equal(branches[0].linkType, 'married-away');
    assert.equal(branwydd.cadetBranches.some(entry => entry.parentPartnershipId === marriage.id), false);
    assert.equal(upgraded.parentages.some(entry => entry.partnershipId === marriage.id), false);
    for (const participantId of marriage.participantIds) {
      const first = person(upgraded, participantId);
      const second = person(branwydd, participantId);
      for (const field of ['name', 'birth', 'death', 'sex', 'worldPersonId', 'houseId', 'portrait', 'status']) {
        assert.equal(first[field], second[field], `${participantId} / ${field}`);
      }
      assert.equal(first.familyRole, participantId === wifeId ? 'core' : 'married');
      assert.equal(second.familyRole, participantId === wifeId ? 'married' : 'core');
      assert.equal(isReplaceableRelationshipPlaceholder(first), false);
      assert.doesNotMatch(first.name, /Unbekannt/iu);
      if (first.portrait) assert.equal(resolvePortraitSource(first), first.portrait);
    }
  }
});
