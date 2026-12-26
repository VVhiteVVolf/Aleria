const THRESHOLD = 4;
const CONDITION_ID = 'resource:mana-dizziness';

// Project this effect only for rules and read models. It must never enter a
// scene's editable conditions, countdowns or saved character sheet.
export function withManaDizziness(conditions, { magic, resources } = {}) {
  const entries = Array.isArray(conditions) ? conditions.filter(entry => entry?.id !== CONDITION_ID) : [];
  if (!magic?.enabled || !Array.isArray(resources)) return entries;
  const manaId = magic.manaResourceId || 'mana-focus';
  if (!['mana-focus', 'mana'].includes(manaId)) return entries;
  const mana = resources.find(resource => resource.id === manaId);
  if (!(mana?.maximum > 0) || !Number.isFinite(mana.current) || mana.current >= THRESHOLD) return entries;

  entries.push({
    id: CONDITION_ID, name: 'Manaschwindel', statusKind: 'debuff', active: true, resourceBound: true,
    duration: `Endet ab ${THRESHOLD} Mana`,
    description: 'Dir wird leicht schwindlig. Wenn du Schaden erleidest, würfelst du mit Nachteil auf Konstitution, um deine Konzentration zu halten.',
    triggerRules: [{
      id: 'mana-dizziness', name: 'Manaschwindel', phase: 'on-concentration-check',
      recipient: 'target', sourceRelation: 'self', activation: 'passive', frequency: 'always',
      condition: 'always', effects: { rollMode: 'disadvantage' }
    }]
  });
  return entries;
}
