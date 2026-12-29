import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { collectMechanicsGraph } from '../../firebase/functions/scripts/mechanics-module-graph.mjs';

const client = new URL('../modules/', import.meta.url);
const server = new URL('../../firebase/functions/src/generated/', import.meta.url);
const roots = [
  'battlefield/field-state.js', 'battlefield/field-scene-templates.js', 'battlefield/field-actions.js', 'battlefield/field-turn.js',
  'battlefield/field-targets.js', 'combat/combat-profile-resolver.js', 'combat/combat-resolution-service.js',
  'combat/combat-encounter-model.js', 'scene-elements/scene-element-conditions.js', 'scene-elements/scene-element-model.js',
  'herausforderung/herausforderung-model.js', 'skill-checks/skill-check-model.js'
];

async function contents(root, path) {
  return (await readFile(new URL(path, root), 'utf8')).replaceAll('\r\n', '\n');
}

function checkImports(graph) {
  const complete = new Set();
  const path = [];
  function visit(file) {
    if (complete.has(file)) return;
    if (path.includes(file)) assert.fail('Importzyklus ' + [...path.slice(path.indexOf(file)),file].join(' → '));
    path.push(file);
    for (const dependency of graph.get(file)) visit(dependency);
    path.pop();
    complete.add(file);
  }
  for (const file of graph.keys()) visit(file);
}

test('Field and scene rules share every transitive module with the server and keep the map UI acyclic', async t => {
  const shared = await collectMechanicsGraph(fileURLToPath(client), roots);
  const stale = [];
  for (const file of shared.keys()) {
    if (await contents(client, file) !== await contents(server, file)) stale.push(file);
  }
  assert.deepEqual(stale, [], 'Abweichende Servermodule — ' + stale.join(', '));
  const map = (await readdir(new URL('battlefield/', client)))
    .filter(name => /\.m?js$/.test(name)).map(name => 'battlefield/' + name);
  const ui = await collectMechanicsGraph(fileURLToPath(client), map);
  const graph = new Map([...shared, ...ui]);
  checkImports(graph);
  t.diagnostic(`${shared.size} gemeinsame Regelmodule, ${graph.size} Module einschließlich Kartenoberfläche.`);
});
