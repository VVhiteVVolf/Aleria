import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { auditFamilyChartLayoutPolicy } from '../assets/js/adapters/family-chart-layout-policy.js';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { CENYR_TERRITORY_COMMONER_FAMILIES } from '../assets/js/data/cenyr-territory-commoner-families.js';
import { HOUSE_BRANWYDD_PORTRAITS } from '../assets/js/data/house-branwydd-portraits.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';

const record = FAMILY_REGISTRY.find(entry => entry.id === 'haus-branwydd');
const family = assertValidFamily(record.family).family;
const people = new Map(family.persons.map(person => [person.id, person]));
const reunite = id => family.partnerships.find(entry => entry.participantIds.includes(id));
const children = id => family.parentages.filter(entry => entry.partnershipId === id)
  .map(entry => people.get(entry.childId));

test('Brânwydd ist eine eigenständige Bürgerfamilie in Gwynthor mit genau einer Lücke', () => {
  assert.equal(record.type, 'commoner');
  assert.equal(family.document.houseProfile.rankId, 'commoner');
  assert.equal(family.lineage.crestFrame, 'iron');
  assert.equal(family.extensions.sourceRevision, 4);
  assert.deepEqual([people.size, family.partnerships.length, family.parentages.length,
    family.cadetBranches.length, family.timeJumps.length], [38, 12, 25, 4, 1]);
  assert.equal(new Set(family.persons.map(person => person.worldPersonId)).size, people.size);
  const founder = people.get('artemir-branwydd');
  assert.equal(Number(founder.death) - Number(founder.birth), 123);
  const [gap] = family.timeJumps;
  assert.equal(gap.parentPartnershipId, family.lineage.founderPartnershipId);
  assert.equal(gap.parentPartnershipId, reunite(founder.id).id);
  assert.deepEqual(gap.childIds, ['cyffin-branwydd']);
  const claimed = family.parentages.filter(entry => entry.type !== 'biological');
  assert.equal(claimed.length, 1);
  assert.equal(claimed[0].type, 'claimed');
  assert.equal(claimed[0].extensions.timeJumpId, gap.id);
  const elders = reunite(gap.childIds[0]);
  assert.ok(elders.participantIds.every(id => people.get(id).status === 'dead'));
  assert.deepEqual(auditFamilyChartLayoutPolicy(family), { strict: true, issues: [] });
});

test('Nur Artemir Korugan steht unter dem Herkunftswappen aus Ishtaran', async () => {
  const origin = family.lineage.originHouse;
  assert.equal(origin.name, 'Haus Korugan');
  assert.equal(origin.subtitle, 'Ishtaran');
  assert.equal(origin.crestFrame, 'silver');
  assert.equal(origin.emblem, family.houses.find(h => h.id === origin.houseId).emblem);
  assert.notEqual(origin.emblem, family.document.emblem);
  const image = await readFile(new URL('../' + origin.emblem, import.meta.url));
  assert.equal(image.toString('ascii', 1, 4), 'PNG');
  assert.equal(image.readUInt32BE(16), image.readUInt32BE(20));
  const founder = people.get('artemir-branwydd');
  assert.equal(founder.name, 'Artemir Korugan');
  assert.equal(founder.worldPersonId, 'person--haus-branwydd--artemir-branwydd');
  const chart = toFamilyChartData(family).data;
  const nodes = kind => chart.filter(node => node.data.nodeKind === kind);
  assert.equal(nodes('house-origin').length, 1);
  const [korugan] = nodes('house-origin');
  assert.deepEqual(korugan.rels.children, [founder.id]);
  assert.deepEqual(chart.find(n => n.id === founder.id).rels.parents, [korugan.id]);
  assert.deepEqual(chart.find(n => n.id === 'eirlys-gwyllach').rels.parents, []);
  assert.equal(nodes('house-crest').length, 1);
  assert.deepEqual(new Set(nodes('house-crest')[0].rels.parents), new Set([founder.id, 'eirlys-gwyllach']));
  assert.equal(nodes('time-jump').length, 1);
});

test('Der Geburtsname aktualisiert in beiden Akten nur die früheren Vorgaben', () => {
  for (const id of ['haus-branwydd', 'haus-gwyllach']) {
    const current = FAMILY_REGISTRY.find(entry => entry.id === id).family;
    const saved = structuredClone(current);
    saved.extensions.sourceRevision = id === 'haus-branwydd' ? 1 : 5;
    if (id === 'haus-branwydd') {
      delete saved.lineage.originHouse;
      saved.houses = saved.houses.filter(h => h.id !== 'house-korugan');
    }
    const founder = source => source.persons.find(p => p.id === 'artemir-branwydd');
    const local = founder(saved);
    local.name = 'Artemir Brânwydd';
    local.notes = 'Eigene Recherche';
    local.extensions.biographyModule.stats[0].value = local.name;
    local.extensions.biographyModule.biography.biographyText = 'Eigene Chronik';
    const updated = resolveRegisteredFamilyUpgrade(current, saved);
    assert.equal(founder(updated).name, 'Artemir Korugan');
    assert.equal(founder(updated).extensions.biographyModule.stats[0].value, 'Artemir Korugan');
    assert.equal(founder(updated).notes, 'Eigene Recherche');
    assert.equal(founder(updated).extensions.biographyModule.biography.biographyText, 'Eigene Chronik');
    assert.equal(updated.lineage.originHouse.enabled, id === 'haus-branwydd');
    assert.deepEqual(resolveRegisteredFamilyUpgrade(current, updated), updated);
  }
});

test('Drei Brüder führen die Familie bis zu den Sprösslingen fort', () => {
  const branches = children(reunite('cyffin-branwydd').id);
  assert.deepEqual(branches.map(person => person.name), ['Iorath Brânwydd', 'Cynog Brânwydd', 'Merfyn Brânwydd']);
  const youngest = branches.map(branch => {
    const sons = children(reunite(branch.id).id).filter(child => child.sex === 'male');
    return sons.flatMap(son => children(reunite(son.id)?.id));
  });
  assert.deepEqual(youngest.map(line => line.length), [8, 4, 1]);
  const ages = youngest.flat().map(person => 1740 - Number(person.birth));
  assert.equal(ages.filter(age => age >= 18 && age <= 25).length, 10);
  assert.equal(ages.filter(age => age < 18).length, 2);
  const living = family.persons.filter(person => person.status === 'alive').sort((a, b) => a.birth - b.birth);
  assert.equal(living[0].id, branches[0].id);
  assert.deepEqual(living.filter(p => p.lineageRole === 'head'), [living[0]]);
  for (const person of living.filter(p => !reunite(p.id))) assert.ok(1740 - person.birth < 35, person.name);
});

test('Ehealter, Abstammung und Wegheirat passen zusammen', () => {
  for (const marriage of family.partnerships) {
    const parents = marriage.participantIds.map(id => people.get(id));
    for (const parent of parents) assert.ok(marriage.start - parent.birth >= 26, parent.name);
    const outgoing = parents.some(person => person.sex === 'female' && person.familyRole === 'core');
    const branch = family.cadetBranches.find(item => item.parentPartnershipId === marriage.id);
    assert.equal(Boolean(branch), outgoing);
    if (outgoing) {
      assert.equal(branch.targetFamilyId, parents.some(person => person.id === 'meinir-branwydd')
        ? 'haus-unbekannt' : marriage.extensions.crossFamilyRelationship.counterpartFamilyId);
      assert.equal(children(marriage.id).length, 0);
      continue;
    }
    assert.ok(children(marriage.id).length > 0);
    for (const edge of family.parentages.filter(item => item.partnershipId === marriage.id)) {
      assert.deepEqual(edge.parentIds, marriage.participantIds);
      if (edge.type !== 'biological') continue;
      const child = people.get(edge.childId);
      assert.ok(child.birth > marriage.start);
      for (const parent of parents) {
        if (Number(parent.death)) assert.ok(child.birth <= parent.death);
      }
    }
  }
});

test('Jede namentlich bekannte Person hat im Haus Brânwydd einen lesbaren Chronikeintrag', () => {
  const named = family.persons.filter(person => !person.name.startsWith('Unbekannt'));
  assert.equal(named.length, 33);
  for (const person of named) {
    const module = person.extensions.biographyModule;
    assert.ok(module?.biography?.biographyText?.trim(), person.name);
    assert.ok(module.stats.some(stat => stat.value === person.name), person.name);
  }
});

test('Drei volljährige Agentinnen gehören zur jüngsten Generation und haben ein eigenes Porträt', () => {
  const agents = family.persons.filter(person => person.title === 'Agentin');
  assert.equal(agents.length, 3);
  assert.deepEqual(agents.map(p => 1740 - p.birth).sort(), [21, 22, 24]);
  assert.equal(new Set(agents.map(p => p.portrait)).size, 3);
  for (const agent of agents) {
    assert.equal(agent.sex, 'female');
    assert.equal(agent.familyRole, 'core');
    assert.equal(agent.status, 'alive');
    assert.equal(reunite(agent.id), undefined);
    assert.match(agent.notes, /Agentin/);
    assert.ok(['rhun-branwydd', 'unknown-talaneth-spouse'].some(father =>
      children(reunite(father).id).includes(agent)));
  }
});

test('Die drei neuen Wegheiraten bewahren Ehen, Identitäten und Kinder der Llysfaener Akten', () => {
  for (const [given, husbandId, target, count] of [
    ['Tangwen', 'elisedd-talfryn', 'haus-talfryn', 3],
    ['Gwenfron', 'ilar-jernigan', 'haus-jernigan', 4],
    ['Mairwen', 'owrell-jernigan', 'haus-jernigan', 2]
  ]) {
    const destination = FAMILY_REGISTRY.find(entry => entry.id === target).family;
    const marriage = reunite(husbandId);
    const counterpart = destination.partnerships.find(entry => entry.id === marriage.id);
    assert.deepEqual(marriage.participantIds, counterpart.participantIds);
    assert.equal(marriage.start, counterpart.start);
    assert.equal(marriage.extensions.crossFamilyRelationship.linkId, counterpart.extensions.crossFamilyRelationship.linkId);
    assert.equal(counterpart.extensions.crossFamilyRelationship.counterpartFamilyId, 'haus-branwydd');
    const branch = family.cadetBranches.find(item => item.parentPartnershipId === marriage.id);
    assert.equal(branch.targetFamilyId, target);
    assert.equal(branch.emblem, destination.document.emblem);
    assert.equal(branch.linkType, 'married-away');
    assert.equal(children(marriage.id).length, 0);
    assert.equal(destination.parentages.filter(item => item.partnershipId === marriage.id).length, count);
    const wife = people.get('partner-' + husbandId);
    assert.equal(wife.name, given + ' Brânwydd');
    assert.equal(wife.familyRole, 'core');
    for (const id of marriage.participantIds) {
      const local = people.get(id);
      const other = destination.persons.find(item => item.id === id);
      for (const key of ['worldPersonId', 'name', 'houseId', 'portrait', 'birth', 'status']) {
        assert.equal(local[key], other[key], id + ' / ' + key);
      }
      assert.ok(other.portrait && !other.extensions.portraitIntentionallyAbsent);
      assert.notEqual(local.familyRole, other.familyRole);
    }
  }
});

test('Gespeicherte Llysfaener Akten übernehmen die Brânwydd-Töchter samt Bild und Rückverweis einmalig', () => {
  for (const id of ['haus-talfryn', 'haus-jernigan']) {
    const original = CENYR_TERRITORY_COMMONER_FAMILIES.find(item => item.document.id === id);
    const current = FAMILY_REGISTRY.find(entry => entry.id === id).family;
    const upgraded = resolveRegisteredFamilyUpgrade(current, structuredClone(original));
    const brides = upgraded.persons.filter(person => person.houseId === family.lineage.houseId);
    assert.equal(brides.length, id === 'haus-talfryn' ? 1 : 2);
    for (const bride of brides) {
      const previous = original.persons.find(person => person.id === bride.id);
      assert.equal(previous.name, 'Unbekannte Partnerin');
      assert.equal(bride.worldPersonId, previous.worldPersonId);
      assert.equal(bride.name, people.get(bride.id).name);
      assert.equal(bride.portrait, people.get(bride.id).portrait);
      assert.ok(!bride.extensions.portraitIntentionallyAbsent);
      const marriage = upgraded.partnerships.find(entry => entry.participantIds.includes(bride.id));
      assert.equal(marriage.extensions.crossFamilyRelationship.counterpartFamilyId, record.id);
    }
    assert.deepEqual(resolveRegisteredFamilyUpgrade(current, upgraded), upgraded);
  }
});

test('Revision 3 korrigiert die Kinderzahl und Cynogs Paarachse, ohne persönliche Texte zu überschreiben', () => {
  const saved = structuredClone(family);
  saved.extensions.sourceRevision = 2;
  const parent = saved.partnerships.find(entry => entry.id === reunite('cynog-branwydd').id);
  parent.extensions = { chartAlignParentPairOverChildPersonId: 'unknown-talaneth-spouse' };
  const rhun = saved.persons.find(entry => entry.id === 'rhun-branwydd');
  rhun.notes = rhun.extensions.registryManagedFieldPreviousValues.notes[0];
  rhun.extensions.biographyModule.biography.biographyText = 'Eigene Familienerinnerung';
  const result = resolveRegisteredFamilyUpgrade(family, saved);
  const updated = result.persons.find(entry => entry.id === rhun.id);
  assert.match(updated.notes, /acht Kinder/);
  assert.equal(updated.extensions.biographyModule.biography.biographyText, 'Eigene Familienerinnerung');
  const axis = result.partnerships.find(entry => entry.id === parent.id).extensions;
  assert.ok(axis.chartAlignChildGroupBelowParentPair);
  assert.equal(axis.chartAlignParentPairOverChildPersonId, undefined);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, result), result);
});

test('Madogs neue Fassung ersetzt nur das bisherige Standardporträt', () => {
  const original = 'assets/images/portraits/haus-branwydd/madog-branwydd-v1.webp';
  const current = people.get('madog-branwydd');
  assert.match(current.portrait, /madog-branwydd-v2\.webp$/);
  for (const portrait of [original, 'assets/images/portraits/eigenes.webp', '']) {
    const saved = structuredClone(family);
    saved.extensions.sourceRevision = 3;
    const previous = saved.persons.find(person => person.id === current.id);
    previous.portrait = portrait;
    previous.notes = 'Meine Notiz';
    const result = resolveRegisteredFamilyUpgrade(family, saved);
    const updated = result.persons.find(person => person.id === current.id);
    assert.equal(updated.portrait, portrait === original ? current.portrait : portrait);
    assert.equal(updated.notes, 'Meine Notiz');
    assert.equal(updated.birth, '1715');
    assert.deepEqual(resolveRegisteredFamilyUpgrade(family, result), result);
  }
});

test('Alle eigenen Brânwydd-Porträts entsprechen dem belegten Bildstand im Format 2:3', async () => {
  const dir = new URL('../assets/images/portraits/haus-branwydd/', import.meta.url);
  const { portraits: sources } = JSON.parse(await readFile(new URL('portrait-sources.json', dir), 'utf8'));
  const core = family.persons.filter(person => person.familyRole === 'core').map(person => person.id).sort();
  assert.deepEqual(Object.keys(sources).sort(), core);
  assert.deepEqual(Object.keys(HOUSE_BRANWYDD_PORTRAITS).sort(), core);
  for (const id of core) {
    const path = people.get(id).portrait;
    assert.equal(path, HOUSE_BRANWYDD_PORTRAITS[id]);
    const source = sources[id];
    assert.equal(new URL('../' + path, import.meta.url).href, new URL(source.file, dir).href);
    assert.match(source.originalSha256, /^[0-9a-f]{64}$/);
    const active = await readFile(new URL('../' + path, import.meta.url));
    assert.equal(createHash('sha256').update(active).digest('hex'), source.sha256);
    assert.equal(active.toString('ascii', 8, 12), 'WEBP');
    assert.equal(active.toString('ascii', 12, 16), 'VP8 ');
    const width = active.readUInt16LE(26) & 0x3fff;
    const height = active.readUInt16LE(28) & 0x3fff;
    assert.deepEqual([width, height], source.size);
    assert.equal(width * 3, height * 2);
  }
});
