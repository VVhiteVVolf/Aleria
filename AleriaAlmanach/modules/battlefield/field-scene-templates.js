import { arenaPlan, arenaSandThread, arenaTerrain } from '../gwynthor-arena/arena-map.js';
import { imagePosition } from './field-hex.js';
import { createField, fieldFromHistory, readField } from './field-state.js';

const templates = new Map([
  [arenaSandThread, { build: arenaTerrain, image: arenaPlan }]
]);

export function hasScenePlan(threadId) {
  return templates.has(threadId);
}

// Preview, authoring and first entry must agree even before a scene has a
// saved board. Never substitute a template for an explicitly disabled map.
export function preparedField(threadId, history, encounter) {
  const saved = fieldFromHistory(history, encounter);
  if (saved || encounter || !hasScenePlan(threadId)) return saved;
  return readField(createSceneField(threadId));
}

export function isScenePlan(threadId, map) {
  return Boolean(map.background && templates.get(threadId)?.image === map.background);
}

// Each preview and each new draft gets its own terrain. Existing fields,
// including deactivated ones, take precedence over a scene template.
export function createSceneField(threadId) {
  const map = { ...createField(), movement: 'free' };
  const template = templates.get(threadId);
  if (!template) return map;
  const { entrances, ...terrain } = template.build();
  Object.assign(map, terrain);
  map.entries = entrances.map(({ side, u, v }) => ({ side, ...imagePosition(map, u, v) }));
  return map;
}
