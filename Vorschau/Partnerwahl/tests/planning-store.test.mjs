import assert from 'node:assert/strict';
import test from 'node:test';
import { createMatchmakerPlanningStore, MATCHMAKER_STORAGE_KEY } from '../model/planning-store.mjs';
import { getHousePlanParticipants } from '../model/house-plans.mjs';
import { createMatchmakerIndex } from '../model/matchmaker-index.mjs';
import { loadMatchmakerRecords, matchmakerPersonHref, matchmakerPortraitHref } from '../model/matchmaker-source.mjs';

function storeMemory() {
  const entries = new Map();
  let writeCount = 0;
  return {
    getItem: key => entries.get(key) ?? null,
    setItem(key, value) {
      writeCount += 1;
      entries.set(key, value);
    },
    get writeCount() { return writeCount; }
  };
}

const wolfshorn = {
  kind: 'branch', originFamilyId: 'haus-wolfshorn', founderId: 'person--haus-wolfshorn--hrolf-wolfshorn',
  successorId: 'person--haus-wolfshorn--bjorn-wolfshorn', name: ' Haus Bleiddorn ', place: ' Neuer Sitz ', note: ' Entwurf '
};

function planningFixture() {
  const people = [
    { id: 'founder', name: 'Historische Gründerin', worldPersonId: 'founder', status: 'dead', familyRole: 'core' },
    { id: 'successor', name: 'Fortführung', worldPersonId: 'successor', status: 'dead', familyRole: 'core' },
    { id: 'in-law', name: 'Angeheiratete Figur', worldPersonId: 'in-law', status: 'alive', familyRole: 'married' },
    { id: 'hidden', name: 'Vertrauliche Figur', worldPersonId: 'hidden', status: 'alive', familyRole: 'core', visibility: 'secret' },
    { id: 'placeholder', name: 'Unbekannte Person', worldPersonId: 'placeholder', status: 'alive', familyRole: 'core' }
  ];
  return createMatchmakerIndex([{ id: 'haus-alt', family: { document: { id: 'haus-alt', title: 'Haus Alt' }, persons: people } }]);
}

const branch = { kind: 'branch', originFamilyId: 'haus-alt', founderId: 'founder', successorId: 'successor', name: 'Haus Neu', place: 'Burg' };

test('trait changes and relationship proposals round trip without mixing the two kinds of drafts', () => {
  const storage = storeMemory();
  const first = createMatchmakerPlanningStore({ storage });
  assert.equal(first.setFamilyTraits('haus-clawdd', ['craft', 'craft', 'land']).persisted, true);
  first.saveProposal({ subjectId: 'rhodri', candidateId: 'other', relationshipType: 'engagement', note: ' Offene Frage ' });
  const second = createMatchmakerPlanningStore({ storage });
  const { traitsByFamily, proposals } = second.getState();
  assert.deepEqual(traitsByFamily['haus-clawdd'], ['craft', 'land']);
  assert.equal(proposals[0].note, 'Offene Frage');
  second.saveProposal({ subjectId: 'other', candidateId: 'rhodri', relationshipType: 'engagement', note: 'Gleicher Plan' });
  assert.equal(first.getState().proposals.length, 1);
  assert.equal(first.getState().proposals[0].note, 'Gleicher Plan');
  second.removeProposal(proposals[0].id);
  assert.deepEqual(first.getState().proposals, []);
  assert.deepEqual(first.getState().traitsByFamily['haus-clawdd'], ['craft', 'land']);
});

test('the two views of a guardianship update one plan and keep their chosen roles', () => {
  const store = createMatchmakerPlanningStore({ storage: storeMemory() });
  store.saveProposal({ subjectId: 'guardian', candidateId: 'ward', relationshipType: 'ward' });
  store.saveProposal({ subjectId: 'ward', candidateId: 'guardian', relationshipType: 'guardianship' });
  const { proposals } = store.getState();
  assert.equal(proposals.length, 1);
  assert.equal(proposals[0].relationshipType, 'guardianship');
  assert.equal(proposals[0].subjectId, 'ward');
  assert.equal(proposals[0].candidateId, 'guardian');
});

test('unknown or damaged storage stays intact while the current tab keeps its proposals', () => {
  const storage = storeMemory();
  const previous = '{"version":99,"future":"local edit"}';
  storage.setItem(MATCHMAKER_STORAGE_KEY, previous);
  const store = createMatchmakerPlanningStore({ storage });
  const result = store.saveProposal({ subjectId: 'one', candidateId: 'two', relationshipType: 'friendship' });
  assert.equal(result.ok, true);
  assert.equal(result.persisted, false);
  assert.equal(store.getState().proposals.length, 1);
  assert.equal(storage.getItem(MATCHMAKER_STORAGE_KEY), previous);
  assert.equal(store.saveProposal({ subjectId: 'same', candidateId: 'same', relationshipType: 'marriage' }).ok, false);
  assert.equal(store.getState().proposals.length, 1);
});

test('legacy v1 reads existing entries and adds historical house plans under stable editable identifiers', () => {
  const storage = storeMemory();
  const legacy = { version: 1, traitsByFamily: { 'haus-alt': ['craft'] }, proposals: [] };
  storage.setItem(MATCHMAKER_STORAGE_KEY, JSON.stringify(legacy));
  const store = createMatchmakerPlanningStore({ storage });
  assert.deepEqual(store.getState(), { ...legacy, housePlans: [] });
  assert.equal(storage.writeCount, 1);
  const index = planningFixture();
  const people = getHousePlanParticipants(index, branch);
  assert.deepEqual(people.founders.map(person => person.id), ['in-law', 'successor', 'founder']);
  assert.deepEqual(people.successors.map(person => person.id), ['successor']);
  assert.equal(index.people.has('founder'), false);

  assert.equal(store.saveHousePlan({ ...branch, successorId: 'in-law' }, { index }).ok, false);
  assert.equal(store.saveHousePlan({ ...branch, successorId: 'founder' }, { index }).ok, false);
  assert.equal(store.saveHousePlan({ ...branch, kind: 'founding' }, { index }).ok, false);
  assert.equal(store.saveHousePlan({ ...branch, founderId: 'hidden' }, { index }).ok, false);
  assert.equal(storage.writeCount, 1);
  const saved = store.saveHousePlan(branch, { index });
  assert.equal(saved.ok, true);
  const [created] = saved.state.housePlans;
  assert.ok(created.id);
  const edit = store.saveHousePlan({ ...branch, kind: 'founding', name: ' Neuer Name ', successorId: '', note: ' Notiz ' }, { index, previousId: created.id });
  assert.equal(edit.ok, true);
  assert.deepEqual(edit.state.housePlans, [{ ...created, kind: 'founding', name: 'Neuer Name', successorId: '', note: 'Notiz' }]);
  const reread = createMatchmakerPlanningStore({ storage });
  assert.deepEqual(reread.getState().housePlans, edit.state.housePlans);
  store.removeHousePlan(created.id);
  assert.deepEqual(reread.getState(), { ...legacy, housePlans: [] });
});

test('Wolfshorn can plan Hrolf as founder and Bjoern as continuator using their source appearances', async () => {
  const index = createMatchmakerIndex(await loadMatchmakerRecords({ storage: null }));
  assert.equal(index.people.get(wolfshorn.founderId)?.familyId, 'haus-bleiddorn');
  const people = getHousePlanParticipants(index, wolfshorn);
  const founder = people.founders.find(person => person.id === wolfshorn.founderId);
  assert.equal(founder?.familyId, 'haus-wolfshorn');
  assert.equal(founder?.personId, 'hrolf-wolfshorn');
  assert.equal(people.successors.find(person => person.id === wolfshorn.successorId)?.name, 'Bjoern Wolfshorn');
  const store = createMatchmakerPlanningStore({ storage: storeMemory() });
  const result = store.saveHousePlan(wolfshorn, { index });
  assert.equal(result.ok, true);
  const [plan] = result.state.housePlans;
  assert.equal(plan.name, 'Haus Bleiddorn');
  assert.equal(plan.place, 'Neuer Sitz');
  assert.equal(plan.note, 'Entwurf');
  assert.equal(plan.originFamilyId, wolfshorn.originFamilyId);
  assert.equal(plan.successorId, wolfshorn.successorId);
});

test('draft transfer previews without writing, preserves existing collisions, and adds distinct data exactly once', () => {
  const index = planningFixture();
  const storage = storeMemory();
  const store = createMatchmakerPlanningStore({ storage });
  store.setFamilyTraits('haus-alt', ['craft']);
  store.saveProposal({ subjectId: 'one', candidateId: 'two', relationshipType: 'friendship', note: 'Lokal' });
  store.saveHousePlan(branch, { index });
  const duplicate = store.getState();
  duplicate.proposals[0].note = 'Fremder Text';
  duplicate.housePlans[0].note = 'Fremder Text';

  const transfer = createMatchmakerPlanningStore({ storage: storeMemory() });
  transfer.saveProposal({ subjectId: 'one', candidateId: 'other', relationshipType: 'friendship' });
  transfer.saveHousePlan({ ...branch, name: 'Weitere Linie' }, { index });
  const additional = transfer.getState();
  const incoming = {
    version: 1, traitsByFamily: { 'haus-alt': ['craft', 'land'], 'haus-weit': ['coast'] },
    proposals: [...duplicate.proposals, ...additional.proposals], housePlans: [...duplicate.housePlans, ...additional.housePlans]
  };
  const counts = { proposals: 2, housePlans: 2, families: 2, traits: 3 };
  const added = { proposals: 1, housePlans: 1, families: 2, traits: 2 };
  assert.deepEqual(store.previewImport(incoming), { ok: true, message: '', counts, added });
  assert.equal(storage.writeCount, 3);
  assert.equal(store.importDraft({ ...incoming, housePlans: [...incoming.housePlans, {}] }).ok, false);
  assert.equal(storage.writeCount, 3);

  const imported = store.importDraft(incoming);
  assert.equal(imported.ok, true);
  assert.deepEqual(imported.counts, counts);
  assert.deepEqual(imported.added, added);
  assert.equal(imported.state.proposals[0].note, 'Lokal');
  assert.equal(imported.state.housePlans[0].note, '');
  assert.deepEqual(imported.state.traitsByFamily, { 'haus-alt': ['craft', 'land'], 'haus-weit': ['coast'] });
  assert.equal(storage.writeCount, 4);
  assert.deepEqual(store.importDraft(incoming).added, { proposals: 0, housePlans: 0, families: 0, traits: 0 });
  assert.equal(storage.writeCount, 4);
});

test('the source uses the real local register and inherits the current nested places', async () => {
  const records = await loadMatchmakerRecords({ storage: null });
  const afelwyn = records.find(record => record.id === 'haus-afelwyn');
  const ysgellfor = records.find(record => record.id === 'haus-ysgellfor');
  const somhairle = records.find(record => record.id === 'haus-somhairle');
  assert(records.length > 800);
  assert.deepEqual(afelwyn.folderPath.slice(-2), ['Gwynthor', 'Die Afelwyn-Obstplantage']);
  assert.deepEqual(ysgellfor.folderPath.slice(-2), ['Gwynthor', 'Caer Ysgellfor']);
  assert.equal(afelwyn.houseProfile.seat, 'Die Afelwyn-Obstplantage');
  assert.ok(somhairle.additionalPlacements.length > 0);
  assert.equal(somhairle.folderPath.at(-1), 'Broch an Clais');
  assert.equal(somhairle.houseProfile.seat, 'Broch an Clais');
  assert(records.every(record => record.listing !== 'linked-only'));

  const href = new URL(matchmakerPersonHref({ familyId: 'haus-clawdd', personId: 'person-757923a1' }));
  assert.equal(href.searchParams.get('family'), 'haus-clawdd');
  assert.equal(href.searchParams.get('person'), 'person-757923a1');
  assert.match(matchmakerPortraitHref('assets/images/reference.webp'), /\/Stammb%C3%A4ume\/assets\/images\/reference\.webp$/);
  assert.equal(matchmakerPortraitHref('javascript:alert(1)'), '');
});

test('a saved family record that appears during loading still uses the normal overlay', async () => {
  const registered = (await loadMatchmakerRecords({ storage: null })).find(({ id }) => id === 'haus-afelwyn');
  const saved = JSON.stringify([{
    id: registered.id,
    title: 'Afelwyn Ortsentwurf',
    folderPath: registered.folderPath,
    family: registered.family
  }]);
  let reads = 0;
  const storage = {
    getItem(key) {
      if (key !== 'aleria.family-tree.saved-families.v1') return null;
      return ++reads === 1 ? '[]' : saved;
    }
  };
  const draft = (await loadMatchmakerRecords({ storage })).find(({ id }) => id === registered.id);
  assert.equal(draft.title, 'Afelwyn Ortsentwurf');
  assert.equal(draft.source, 'local');
  assert.deepEqual(draft.folderPath, registered.folderPath);
});
