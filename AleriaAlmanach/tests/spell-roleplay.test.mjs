import test from 'node:test';
import assert from 'node:assert/strict';
import { getLearningChoices, filterLearningChoices } from '../modules/character-development/learning-choices.js';
import { sceneEffectDuration } from '../modules/scene-time/scene-effect-duration.js';
import { createCatalogSpell, getSpellCatalogEntry, listSpellCatalogEntries } from '../modules/spell-catalog/spell-catalog.js';
import { spellTableGuide } from '../modules/spell-catalog/spell-table-guide.js';
import { getCatalogOutcomePresentation } from '../modules/spell-catalog/spell-catalog-presentation.js';

test('Kehlenöl gibt eine eigene Stimme für zehn Szenenminuten und heilt keine TP', () => {
  const voice = createCatalogSpell('toene-kehlenoel', { revision: 1 });
  assert.equal(voice.maximumTargets, 1);
  assert.equal(voice.level, 0);
  assert.deepEqual(voice.effects.map(effect => effect.type), ['narrative']);
  assert.match(voice.description, /sprechen und singen/);
  assert.match(voice.description, /magischer Stille/);
  const clock = sceneEffectDuration(voice.duration, { sceneId: 'rat', sceneClockSeconds: 95 });
  assert.equal(clock.expiresAtSeconds, 695);
});

test('Zählvers, Silbenbrücke und Flüstermuschel unterscheiden Teilnehmer, Reichweite und Übermittlung', () => {
  const signal = createCatalogSpell('toene-zaehlvers', { revision: 1 });
  assert.equal(signal.maximumTargets, 3);
  assert.equal(signal.effects[0].target, 'selected');
  const bridge = createCatalogSpell('toene-silbenbruecke', { revision: 1 });
  const far = createCatalogSpell(bridge.id, { revision: 1, level: 4 });
  assert.equal(bridge.maximumTargets, 2);
  assert.match(bridge.range, /^30 m/);
  assert.match(far.range, /^90 m/);
  assert.equal(far.duration, bridge.duration);
  for (const level of [2, 4]) {
    const message = createCatalogSpell('verzauberung-fluestermuschel', { revision: 1, level });
    assert.match(message.description, /Losungswort/);
    assert.match(message.description, /Antwort/);
    assert.match(message.aiInstructions, /Nur du kannst die Antwort abhören/);
    assert.equal(sceneEffectDuration(message.duration, { sceneId: 'tor', sceneClockSeconds: 0 }).remainingSeconds, 28800);
  }
});

test('Beispiele sind beim Lernen durchsuchbar und lassen Regeln und Archiv unberührt', () => {
  const rows = getLearningChoices({}, { development: { schoolIds: [] }, spellIds: [], traitIds: [] }, 'spell');
  for (const [id, search] of [['elementarismus-herdhauch', 'Waschkrug'], ['toene-botschaft', 'Fallgatter']]) {
    const entry = getSpellCatalogEntry(id);
    const guide = spellTableGuide(entry);
    assert.ok(guide.example.includes(search));
    assert.ok(filterLearningChoices(rows, { search }).some(row => row.id === id));
    assert.ok(!createCatalogSpell(id).description.includes(guide.example));
    if (guide.summary) {
      const row = rows.find(row => row.id === id);
      assert.equal(row.description, getCatalogOutcomePresentation(entry).label);
    }
  }
  for (const entry of listSpellCatalogEntries({ catalog: 'elemente', revision: 1 })) {
    assert.deepEqual(spellTableGuide(entry), {});
  }
  assert.match(spellTableGuide(getSpellCatalogEntry('elemente-ladungsgriff', 2)).example, /Dielen/);
  assert.match(spellTableGuide(getSpellCatalogEntry('restitution-erwachen', 1)).example, /Ausguck/);
  assert.deepEqual(spellTableGuide(null), {});
});
