import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getBuiltinCreatureTemplates } from '../modules/creatures/creature-catalog.js';
import { YSGELLFOR_ANIMALS, ysgellforAnimalHierarchy, ysgellforAnimalsForScene } from '../modules/caer-ysgellfor/ysgellfor-animals.mjs';

const root = new URL('../../', import.meta.url);

test('the six distinct resident dogs have documented Rheunwaith names and the requested duties', async () => {
  const alphabet = JSON.parse(await readFile(new URL('Fonts/Rheunwaith-Font-1.000/alphabet.json', root), 'utf8'));
  const names = new Set(alphabet.map(glyph => glyph.name));
  assert.equal(YSGELLFOR_ANIMALS.length, 6);
  assert.equal(new Set(YSGELLFOR_ANIMALS.map(animal => animal.id)).size, 6);
  assert.deepEqual(YSGELLFOR_ANIMALS.map(animal => animal.duty), ['watch', 'watch', 'scent', 'hunt', 'hunt', 'yard']);
  assert.ok(YSGELLFOR_ANIMALS.every(animal => names.has(animal.name)));
});

test('each castle dog appears once in the creature register and links to an existing breed profile', async () => {
  const templates = getBuiltinCreatureTemplates();
  for (const animal of YSGELLFOR_ANIMALS) {
    const matches = templates.filter(creature => creature.id === animal.id);
    assert.equal(matches.length, 1, animal.name);
    const [creature] = matches;
    assert.equal(creature.classification.genus, 'Hunde');
    assert.equal(creature.species, animal.species);
    assert.equal(creature.portrait, animal.portrait);
    assert.equal(creature.size, animal.size);
    assert.equal(creature.itemOrigin, null);
    assert.equal(creature.bestiaryReference.id, `tiere/vieh/haustiere/hunde/${animal.bestiaryId}`);
    await access(new URL(creature.bestiaryReference.url.slice(1), root));
  }
  assert.ok(templates.some(creature => creature.id === 'companion-tirfelyn-hof-bryn'));
});

test('the hierarchy and scene assignments share the same resident dogs', () => {
  const idsFor = scene => ysgellforAnimalsForScene(scene).map(animal => animal.key);
  assert.deepEqual(idsFor('zollstation-westen'), ['rhew']);
  assert.deepEqual(idsFor('zollstation-osten'), ['llwyd']);
  assert.deepEqual(idsFor('hundezwinger'), ['rhew', 'llwyd', 'rhyd', 'helyg', 'nedd']);
  assert.deepEqual(idsFor('wachstube'), ['rhyd']);
  assert.deepEqual(idsFor('viehhof'), ['helyg', 'nedd']);
  assert.deepEqual(idsFor('burghof'), ['fira']);
  assert.deepEqual(idsFor('burgkueche'), ['fira']);
  assert.deepEqual(idsFor('hauptmannskammer'), []);

  const [group] = ysgellforAnimalHierarchy().levels;
  assert.equal(group.columns, 3);
  assert.deepEqual(group.nodes.map(node => node.id), YSGELLFOR_ANIMALS.map(animal => animal.id));
  for (const node of group.nodes) {
    assert.ok(node.text.includes(`?creature=${node.id}`));
  }
});
