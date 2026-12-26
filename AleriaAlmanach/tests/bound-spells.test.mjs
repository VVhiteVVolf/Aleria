import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { domainBooks, foundations, boundBookIds, listBoundBookEntries } from '../modules/spell-catalog/gebundene-magie/books.js';
import { createCatalogSpell, listSpellCatalogEntries, getSpellCatalogEntry } from '../modules/spell-catalog/spell-catalog.js';
import { validateSpellCatalogTarget } from '../modules/spell-catalog/spell-catalog-targets.js';
import { buildSpellCatalogArchiveEntries } from '../modules/spell-catalog/spell-catalog-archive.js';
import { resolveArchiveCatalogLink } from '../modules/character-archive/character-archive-query.js';
import { getLearningChoices, filterLearningChoices } from '../modules/character-development/learning-choices.js';
import { updateDevelopmentPlan } from '../modules/character-development/development-plan-input.js';
import { createCharacterCreationDraft, previewCharacterCreationDraft } from '../modules/combat/character-creation-model.js';
import { createCharacterLevelUpPlan, previewCharacterLevelUp } from '../modules/combat/combat-level-up-model.js';
import { sanitizeCharacterCombatProfile } from '../modules/combat/combat-profile-model.js';
import { resolveCombatProfile } from '../modules/combat/combat-profile-resolver.js';
import { CombatResolutionService } from '../modules/combat/combat-resolution-service.js';
import { SeededCombatDice } from './support/combat-seeded-dice.mjs';
import { actionGeometry } from '../modules/battlefield/field-actions.js';
import { areaPolicy, projectArea, checkAreaSelection } from '../modules/battlefield/field-targets.js';
import { trainingYard } from '../modules/battlefield/field-editor.js';
import { assignRoster } from '../modules/battlefield/field-state.js';

const entries = foundations.flatMap(({ id }) => listSpellCatalogEntries({ catalog: id }));
const ids = book => boundBookIds(book).all;
const domain = patron => domainBooks.find(book => book.patron === patron);
const profileFor = path => sanitizeCharacterCombatProfile({
  progression: { level: 1, development: { mode: 'purchase' } },
  magic: { enabled: true, ...(path === 'pact' ? { manaResourceId: 'pact-points' } : { bypassResourceId: path + '-points' }) }
});

test('Both foundations and 38 patrons have unique links for every grade, all found by the archive', () => {
  const archive = buildSpellCatalogArchiveEntries();
  const unique = new Set(archive.map(e => e.id));
  assert.equal(archive.length, unique.size);
  assert.equal(domainBooks.length, 38);
  for (const book of [...foundations, ...domainBooks]) {
    const { core, all } = boundBookIds(book);
    const link = resolveArchiveCatalogLink(book.id);
    assert.equal(new Set(all).size, all.length);
    assert.deepEqual([...link.catalogEditions.keys()], all);
    for (const [id, revision] of link.catalogEditions) assert.ok(unique.has('catalog--' + id + '--v' + revision), id);
    const spells = core.map(id => getSpellCatalogEntry(id));
    for (let grade = 0; grade <= 10; grade++) {
      const n = spells.filter(s => s.level === grade).length;
      assert.ok(book.patron ? grade ? n >= 3 && n <= 5 : n === 4 : n >= 4, book.id + ' Grad ' + grade);
    }
    if (!book.patron) {
      assert.equal(domainBooks.filter(d => d.path === book.id).length, 19);
      assert.ok(spells.length >= 80);
      continue;
    }
    const base = foundations.find(b => b.id === book.path);
    assert.ok(!all.some(id => ids(base).includes(id)), book.id);
    const exclusive = spells.filter(s => foundations.some(b => b.id === s.catalog));
    assert.ok(exclusive.length <= 4);
    assert.ok(exclusive.every(s => s.section === book.patron && s.catalog === book.path));
  }
  for (const entry of entries) {
    const book = entry.section === 'basis' ? foundations.find(b => b.id === entry.catalog) : domain(entry.section);
    assert.ok(ids(book).includes(entry.id));
    assert.equal(entry.pagePath, 'Magie/' + book.id + '/index.html');
  }
});

test('Nimue covers water, Sylvanaeth protects companions and Zatrach controls beasts', () => {
  const water = listSpellCatalogEntries().filter(e => e.section === 'W');
  assert.ok(water.length > 30 && water.every(e => ids(domain('nimue')).includes(e.id)));
  const names = id => listBoundBookEntries(domain(id)).map(e => e.name);
  assert.ok(names('nimue').includes('Nimues Quellsegen'));
  assert.ok(names('sylvana').includes('Sylvanaeths Obhut'));
  assert.ok(names('sylvana').includes('Mit Tieren sprechen'));
  assert.ok(!names('sylvana').includes('Beherrschung der Tiere'));
  assert.ok(names('zatrach').includes('Beherrschung der Tiere'));
  assert.ok(names('zatrach').includes('Zatrachs Rudelruf'));
});

test('Every new canonical entry has its own WebP, explicit action cost and usable geometry', async () => {
  const hashes = new Set();
  for (const entry of entries) {
    const bytes = await readFile(new URL('../../' + entry.iconPath, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    hashes.add(createHash('sha256').update(bytes).digest('hex'));
    const spell = createCatalogSpell(entry.id);
    assert.ok(spell.description && spell.effects.length && spell.costs.length >= 2, entry.id);
    const spec = actionGeometry({ ...spell, kind: 'spell' });
    assert.ok(Number.isFinite(spec.reach), entry.id);
    if (spec.shape === 'circle') assert.ok(spec.radius > 0, entry.id);
  }
  assert.equal(entries.length, 80);
  assert.equal(hashes.size, entries.length);
});

test('New clerics and warlocks can start with a domain cantrip and freely mix in their foundation', () => {
  for (const [classId, path, patron] of [['kleriker', 'celestial', 'nimue'], ['hexer', 'infernal', 'zatrach']]) {
    const draft = createCharacterCreationDraft({});
    draft.selections = { ancestryId: 'cenyr', backgroundId: 'ritter', classId };
    const plan = draft.developmentPlan;
    const book = domain(patron);
    const start = previewCharacterCreationDraft({}, draft);
    const rows = () => getLearningChoices(start.baseProfile, plan, 'spell');
    const baseIds = rows().map(row => row.id);
    assert.ok(baseIds.length > 0 && rows().every(row => row.level <= 1 && row.path === path));
    const first = listBoundBookEntries(book).find(spell => spell.level === 0);
    assert.ok(!baseIds.includes(first.id));
    const blocked = previewCharacterLevelUp(start.baseProfile, { ...plan, spellIds: [first.id] });
    assert.ok(!blocked.ready && blocked.errors.some(e => e.includes('Domäne')));
    updateDevelopmentPlan(plan, { dataset: { developmentDomain: path }, value: book.id });
    assert.deepEqual(plan.development.schoolIds, [book.id]);
    assert.deepEqual(rows().filter(e => e.path === path).map(row => row.id), baseIds);
    assert.equal(rows().filter(e => e.path === book.id && e.level === 0).length, 4);
    assert.ok(rows().every(row => row.level <= 1));
    updateDevelopmentPlan(plan, { dataset: { developmentSpell: first.id }, checked: true });
    const domainOnly = previewCharacterCreationDraft({}, draft);
    assert.ok(domainOnly.ready, domainOnly.errors.join(' '));
    assert.deepEqual(domainOnly.profile.magic.spells.map(e => e.catalogReference.id), [first.id]);
    const basic = rows().find(row => row.path === path && row.level === 1);
    updateDevelopmentPlan(plan, { dataset: { developmentSpell: basic.id }, checked: true });
    const result = previewCharacterCreationDraft({}, draft);
    assert.ok(result.ready, result.errors.join(' '));
    assert.equal(result.profile.progression.level, 1);
    assert.equal(result.profile.magic.spells.length, 2);
    assert.deepEqual(result.profile.progression.development.schoolIds, [book.id]);
    assert.equal(result.profile.progression.development.learningPurchases.length, 2);
    updateDevelopmentPlan(plan, { dataset: { developmentDomain: path }, value: '' });
    assert.deepEqual(plan.spellIds, [basic.id]);
    assert.deepEqual(plan.development.schoolIds, []);
  }
});

test('Level gates apply to both lists and a saved legacy foundation flag is unnecessary', () => {
  const profile = profileFor('celestial');
  const plan = createCharacterLevelUpPlan(profile);
  plan.development.schoolIds = ['celestial', 'domaene-nimue'];
  const gift = 'celestial-quellsegen';
  const base = 'celestial-geistwaffe';
  for (const id of [gift, base]) {
    const early = previewCharacterLevelUp(profile, { ...plan, targetLevel: 1, spellIds: [id] });
    assert.ok(!early.ready && early.errors.some(e => e.includes('Grad 2')));
    assert.equal(early.profile.magic.spells.length, 0);
  }
  const eligible = previewCharacterLevelUp(profile, { ...plan, targetLevel: 3, spellIds: [gift, base] });
  assert.ok(eligible.ready, eligible.errors.join(' '));
  assert.deepEqual(eligible.profile.progression.development.schoolIds, ['domaene-nimue']);
  assert.equal(eligible.profile.magic.spells.length, 2);
  const reopened = createCharacterLevelUpPlan(eligible.profile);
  const rows = getLearningChoices(eligible.profile, reopened, 'spell');
  assert.ok(rows.some(e => e.path === 'domaene-nimue') && rows.some(e => e.path === 'celestial'));
  assert.ok(!rows.some(e => [gift, base].includes(e.id)));
});

test('Shared spells cost once. A change of domain preserves other paths and acquired spells', () => {
  const profile = profileFor('celestial');
  const plan = createCharacterLevelUpPlan(profile);
  plan.targetLevel = 7;
  const choose = value => updateDevelopmentPlan(plan, { dataset: { developmentDomain: 'celestial' }, value });
  choose('domaene-nimue');
  updateDevelopmentPlan(plan, { dataset: { developmentSchool: 'elemente' }, checked: true });
  const shared = 'elemente-wasserwand', gift = 'celestial-quellsegen';
  const rows = getLearningChoices(profile, plan, 'spell');
  assert.equal(rows.filter(row => row.id === shared).length, 1);
  for (const school of ['domaene-nimue', 'elemente']) {
    assert.ok(filterLearningChoices(rows, { school }).some(row => row.id === shared));
  }
  plan.spellIds = [shared, gift, shared];
  const result = previewCharacterLevelUp(profile, plan);
  assert.ok(result.ready, result.errors.join(' '));
  assert.equal(result.profile.progression.development.learningPurchases.length, 2);
  choose('domaene-ordan');
  assert.ok(!plan.spellIds.includes(gift) && plan.spellIds.includes(shared));
  const later = previewCharacterLevelUp(result.profile, { targetLevel: 8, development: plan.development });
  assert.ok(later.ready, later.errors.join(' '));
  assert.equal(later.profile.magic.spells.length, 2);
});

test('An infernal connection or pact opens only the infernal path', () => {
  for (const path of ['infernal', 'pact']) {
    const profile = profileFor(path);
    const plan = createCharacterLevelUpPlan(profile);
    const choices = getLearningChoices(profile, { ...plan, targetLevel: 19 }, 'spell');
    assert.equal(filterLearningChoices(choices, { school: 'infernal' }).length, 86);
    assert.equal(filterLearningChoices(choices, { school: 'celestial' }).length, 0);
    const result = previewCharacterLevelUp(profile, { ...plan, targetLevel: 5,
      development: { schoolIds: ['domaene-zatrach', 'domaene-nimue'] }, spellIds: ['infernal-rudelruf'] });
    assert.ok(result.ready, result.errors.join(' '));
    assert.deepEqual(result.profile.progression.development.schoolIds, ['domaene-zatrach']);
    assert.ok(result.profile.magic.spells[0].costs.some(c => c.resourceId === profile.magic.manaResourceId));
  }
});

function caster(id) {
  const combatProfile = { progression: { level: 20 }, magic: { enabled: true, casterTier: 'full', spells: [createCatalogSpell(id)] } };
  const actor = resolveCombatProfile({ id: 'a', name: 'Alva', combatProfile }, { segmentKind: 'spell', actionId: 'spell:' + id });
  actor.resources = actor.resources.map(resource => ({ ...resource, current: resource.maximum }));
  return actor;
}

test('A rune needs an empty field, flame strike includes allies, a vampire bane requires undead', () => {
  const map = assignRoster(trainingYard('r'), []);
  map.tokens = [{ id: 'a', x: 7, y: 6, partyId: 'blue' }, { id: 'b', x: 11, y: 6, partyId: 'red' },
    { id: 'c', x: 12, y: 6, partyId: 'blue' }];
  const order = x => ({ actorId: 'a', revision: 'r', aim: { x, y: 6 }, path: [] });
  const rune = caster('infernal-feuerrune');
  assert.throws(() => checkAreaSelection(map, rune, order(11), ['a']), /freies/);
  checkAreaSelection(map, rune, order(9), ['a']);
  assert.ok(!rune.selectedAction.effects.some(e => e.type === 'damage'));
  const strike = caster('celestial-flammensaeule');
  const area = projectArea(map, map.tokens[0], areaPolicy(strike.selectedAction), order(11).aim);
  assert.deepEqual(area.ids, ['b', 'c']);
  assert.throws(() => checkAreaSelection(map, strike, order(11), ['b']), /geändert/);
  const bane = caster('celestial-vampirbann').selectedAction;
  assert.throws(() => validateSpellCatalogTarget(bane, { creatureType: 'Mensch' }), /untot/);
  validateSpellCatalogTarget(bane, { creatureType: 'Untoter' });
});

test('The combat service resolves mixed damage, Nimue’s ward and the faith shield', async () => {
  for (const [id, types] of [['celestial-flammensaeule', ['damage', 'damage']],
    ['celestial-quellsegen', ['remove-condition', 'temporary-hit-points']], ['celestial-glaubensschild', ['apply-condition']]]) {
    const actor = caster(id);
    const target = resolveCombatProfile({ id: 'b', name: 'Bela', combatProfile: { hitPoints: { current: 100, maximumOverride: 100 } } });
    const result = await new CombatResolutionService(new SeededCombatDice(22, 2)).resolveAttack({ actor, target });
    const effects = result.effectResults.filter(r => r.effect.type !== 'narrative');
    assert.deepEqual(effects.map(r => r.effect.type), types);
    if (id === 'celestial-quellsegen') assert.equal(effects[1].amount, 8);
    if (id === 'celestial-glaubensschild') assert.equal(effects[0].effect.condition.mechanics.armorClass, 2);
  }
});

test('Bürde, Rudelruf and Sonnenstrahl apply conditions only on a failed save', async () => {
  for (const [id, name] of [['infernal-last', 'Bürde'], ['infernal-rudelruf', 'Beute des Rudels'], ['celestial-sonnenstrahl', 'Blind']]) {
    for (const die of [1, 20]) {
      const actor = caster(id);
      const target = resolveCombatProfile({ id: 'b', name: 'Bela', combatProfile: { hitPoints: { current: 200, maximumOverride: 200 } } });
      const result = await new CombatResolutionService(new SeededCombatDice(22, die)).resolveAttack({ actor, target });
      const applied = result.effectResults.find(r => r.effect.type === 'apply-condition')?.effect.condition;
      assert.equal(applied?.name, die === 1 ? name : undefined, id);
      if (applied && id === 'infernal-last') assert.equal(applied.mechanics.movement, -3);
    }
  }
});
