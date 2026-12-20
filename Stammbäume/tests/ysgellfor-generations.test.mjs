import assert from 'node:assert/strict';
import test from 'node:test';
import { YSGELLFOR_KIN_FAMILIES as families } from '../assets/js/data/caer-ysgellfor/kin-families.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { normalizeFamily } from '../assets/js/domain/family-schema.js';

const familyFor = slug => families.find(f => f.document.id === 'haus-' + slug);
const personIn = (family, id) => family.persons.find(p => p.id === id);

test('ein Gründerpaar, ein Wappen und ein Zeitsprung bis zum ersten verstorbenen Paar', () => {
  for (const f of families) {
    const id = f.document.id;
    const founder = f.partnerships.find(p => p.id === f.lineage.founderPartnershipId);
    assert.deepEqual(founder.participantIds.map(i => personIn(f, i).name), ['Unbekannter Gründer', 'Unbekannte Gründerin'], id);
    assert.equal(f.houses.find(h => h.id === f.lineage.houseId).emblem, f.document.emblem);
    assert.equal(f.timeJumps.length, 1, id);
    const [gap] = f.timeJumps;
    assert.equal(gap.parentPartnershipId, founder.id);
    assert.equal(gap.childIds.length, 1);
    const first = personIn(f, gap.childIds[0]);
    assert.equal(first.birth, gap.toYear);
    const opening = f.partnerships.find(p => p.participantIds.includes(first.id));
    assert.ok(opening.participantIds.every(i => personIn(f, i).status === 'dead'), id);
    const gapLinks = f.parentages.filter(p => p.extensions.timeJumpId);
    assert.deepEqual(gapLinks.map(p => p.childId), gap.childIds);
    assert.equal(gapLinks[0].extensions.timeJumpId, gap.id);
    assert.equal(gapLinks[0].type, 'claimed');
    const children = f.parentages.filter(p => p.partnershipId === opening.id).map(p => personIn(f, p.childId));
    assert.ok(children.some(p => p.status === 'alive'), id);
    assert.ok(f.persons.some(p => p.status === 'alive' && Number(p.birth) > 1714), id);
  }
});

test('alle Personen sind verbunden, Kinder stammen aus datierten Ehen, unter 26 bleibt jede Figur unverheiratet', () => {
  const single = new Set();
  for (const f of families) {
    const reachable = new Set(f.timeJumps[0].childIds);
    const founder = f.partnerships.find(p => p.id === f.lineage.founderPartnershipId);
    for (const pair of f.partnerships.filter(p => p !== founder)) {
      if (!pair.start) {
        assert.equal(pair.id, 'marriage-madog-angharad-ysgellfor');
        assert.equal(f.document.id, 'haus-glanfaen');
        continue;
      }
      const parents = pair.participantIds.map(id => personIn(f, id));
      for (const parent of parents) assert.ok(Number(pair.start) - Number(parent.birth) >= 26, parent.name);
      const firstDeath = parents.map(p => p.death).filter(Boolean).sort()[0];
      assert.equal(pair.end, firstDeath || '', pair.id);
      if (firstDeath) assert.ok(pair.start < firstDeath && pair.status !== 'active', pair.id);
      for (const link of f.parentages.filter(p => p.partnershipId === pair.id)) {
        const child = personIn(f, link.childId);
        assert.equal(link.type, 'biological');
        assert.deepEqual(link.parentIds, pair.participantIds);
        assert.ok(child.birth >= pair.start && (!pair.end || child.birth <= pair.end), child.id);
      }
    }
    let previous;
    do {
      previous = reachable.size;
      for (const pair of f.partnerships.filter(p => p.participantIds.some(i => reachable.has(i)))) {
        for (const i of pair.participantIds) reachable.add(i);
        for (const link of f.parentages.filter(p => p.partnershipId === pair.id)) reachable.add(link.childId);
      }
    } while (previous !== reachable.size);
    for (const p of f.persons.filter(p => !founder.participantIds.includes(p.id))) {
      assert.ok(reachable.has(p.id), p.id);
      assert.ok(Number(p.birth) > 0 && Number(p.birth) <= 1740, p.id);
      assert.equal(p.status, p.death ? 'dead' : 'alive', p.id);
      if (p.death) assert.ok(p.birth < p.death && Number(p.death) <= 1740);
      if (p.familyRole === 'core') assert.equal(f.parentages.filter(l => l.childId === p.id).length, 1, p.id);
      const pairs = f.partnerships.filter(pair => pair.participantIds.includes(p.id));
      assert.ok(pairs.length <= 1, p.id);
      if (p.birth > '1714') assert.equal(pairs.length, 0, p.id);
      else if (!pairs.length && p.status === 'alive') single.add(p.name);
    }
  }
  assert.deepEqual([...single], ['Abaelen Llynor']);
});

test('die Llynor führen in Gwynthor die Buchbinderei und bilden den geistlichen Nachwuchs aus', () => {
  const family = familyFor('llynor');
  const profile = family.extensions.houseBiographyModule;
  const member = name => personIn(family, name + '-llynor');
  assert.equal(family.document.houseProfile.seat, 'Gwynthor');
  assert.deepEqual(family.document.houseProfile.folderPath, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor']);
  assert.equal(Object.fromEntries(profile.stats).Hauptzunft, 'Buchbinder und Schreiber');
  assert.equal(member('abaelen').worldPersonId, 'caer-ysgellfor-abaelen');
  assert.equal(member('abaelen').title, 'Burgkaplan');
  assert.equal(member('peran').title, 'Buchbindermeister');
  assert.equal(member('rhydwyn').death, '1720');
  assert.equal(member('kyran').title, 'Priester');
  assert.equal(member('helor').title, 'Schwurritter');
  assert.match(member('maelan').notes, /Haus Draig/);
  for (const id of ['gwenyn', 'oenwyn']) assert.match(member(id).notes, /Gwalchgwyn Saethwyr/);
  assert.deepEqual(family.persons.filter(p => p.title.startsWith('Akolyth')).map(p => p.name).sort(),
    ['Gwenyn Llynor', 'Maelan Llynor', 'Oenwyn Llynor']);
  assert.equal(family.persons.filter(p => p.worldPersonId.startsWith('caer-ysgellfor-')).length, 1);
  assert.equal(family.persons.length, 22);
});

test('Llynor erhält den neuen Stammsitz und die Geschwisterachse und bewahrt eigene Einträge', () => {
  const family = familyFor('llynor');
  const local = structuredClone(family);
  local.extensions.sourceRevision = 3;
  const parents = f => f.partnerships.find(p => p.id === 'marriage-peran-llynor').extensions;
  parents(local).chartAlignParentPairOverChildPersonId = 'gwaeden-llynor';
  delete parents(local).chartAlignChildGroupBelowParentPair;
  Object.assign(local.document.houseProfile, { seat: '', county: '', barony: '', folderPath: ['Cenyr'] });
  personIn(local, 'peran-llynor').title = 'Fischer';
  personIn(local, 'gwaeden-llynor').title = 'Eigener Beruf';
  local.extensions.houseBiographyModule.house.historyText = '<p>Eigene Chronik</p>';
  const updated = resolveRegisteredFamilyUpgrade(family, local);
  assert.equal(personIn(updated, 'peran-llynor').title, 'Buchbindermeister');
  assert.equal(personIn(updated, 'gwaeden-llynor').title, 'Eigener Beruf');
  assert.equal(updated.extensions.houseBiographyModule.house.historyText, '<p>Eigene Chronik</p>');
  assert.equal(parents(updated).chartAlignParentPairOverChildPersonId, undefined);
  assert.equal(parents(updated).chartAlignChildGroupBelowParentPair, true);
  assert.deepEqual(updated.document.houseProfile, family.document.houseProfile);
  local.document.houseProfile.seat = 'Eigener Wohnsitz';
  assert.equal(resolveRegisteredFamilyUpgrade(family, local).document.houseProfile.seat, 'Eigener Wohnsitz');
});

test('Bauleute erhalten ihr Porträt auch im gespeicherten Baum, eigene Bilder bleiben erhalten', () => {
  for (const id of ['brenan-cefnlas', 'cyrwyn-cefnlas', 'dyror-maenglas']) {
    const family = familyFor(id.split('-')[1]);
    const local = structuredClone(family);
    local.extensions.sourceRevision = 3;
    const updatedPortrait = () => personIn(resolveRegisteredFamilyUpgrade(family, local), id).portrait;
    personIn(local, id).portrait = '';
    assert.equal(updatedPortrait(), `/AleriaAlmanach/assets/caer-ysgellfor/portraits/${id}.webp`);
    personIn(local, id).portrait = 'eigenes-bild.webp';
    assert.equal(updatedPortrait(), 'eigenes-bild.webp');
  }
});

test('der neue Familienanfang ersetzt in älteren Ortsakten genau die bisherige Lücke', () => {
  const f = familyFor('rhosgarn');
  const earlier = structuredClone(f);
  earlier.extensions.sourceRevision = 2;
  const [gap] = earlier.timeJumps;
  const first = personIn(earlier, 'lleuan-rhosgarn');
  earlier.extensions.chartAlignLineageOriginOverPersonId = first.id;
  first.status = 'unknown';
  first.notes = 'Eigene Notiz zum Hof';
  const elders = earlier.partnerships.find(p => p.participantIds.includes(gap.childIds[0]));
  const origin = earlier.parentages.find(p => p.extensions.timeJumpId);
  earlier.persons = earlier.persons.filter(p => !elders.participantIds.includes(p.id));
  earlier.partnerships = earlier.partnerships.filter(p => p.id !== elders.id);
  earlier.parentages = earlier.parentages.filter(p => p.partnershipId !== elders.id);
  gap.childIds = [first.id];
  gap.toYear = first.birth;
  origin.childId = first.id;
  origin.id = 'parentage-' + first.id;
  const updated = resolveRegisteredFamilyUpgrade(f, earlier);
  assert.equal(personIn(updated, first.id).notes, first.notes);
  assert.equal(personIn(updated, first.id).status, 'alive');
  assert.equal(updated.extensions.chartAlignLineageOriginOverPersonId, 'cyric-rhosgarn');
  assert.equal(updated.timeJumps.length, 1);
  assert.deepEqual(updated.timeJumps[0].childIds, ['cyric-rhosgarn']);
  assert.equal(updated.parentages.find(p => p.childId === first.id).type, 'biological');
  assert.deepEqual(updated.parentages.filter(p => p.extensions.timeJumpId).map(p => p.childId), ['cyric-rhosgarn']);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(f, updated), normalizeFamily(updated));
});
