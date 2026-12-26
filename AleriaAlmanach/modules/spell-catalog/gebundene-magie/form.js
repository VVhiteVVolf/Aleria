// Authoring helpers only. The shared spell adapter resolves actions, saves and resources.
export function rite(slug, name, level, actions, range, duration, role, summary, effect, limits, options = {}) {
  const self = range === 'Selbst';
  return {
    slug, name, level, actions, range, duration, role, summary, effect, limits,
    section: 'basis', art: 'gebundene-magie/' + slug,
    requirements: self ? 'Du wirkst den Zauber auf dich selbst.'
      : range === 'Berührung' ? 'Du musst das Ziel berühren können.'
      : 'Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.',
    selfOnly: self, ...options
  };
}

export function strike(formula, damageType, saveAttribute = '', halfDamageOnSave = true) {
  return {
    damage: [{ formula, damageType }],
    ...(saveAttribute ? save(saveAttribute) : { resolutionType: 'spell-attack' }),
    halfDamageOnSave: Boolean(saveAttribute && halfDamageOnSave)
  };
}

export function save(saveAttribute) {
  return { resolutionType: 'saving-throw', saveAttribute };
}

export function ward(id, name, amount, turns, target = 'target') {
  return {
    type: 'temporary-hit-points', amount, target, on: 'always', magical: true,
    condition: { id, name, durationModel: { kind: 'actor-comments', remainingActorComments: turns } }
  };
}

export function condition(id, name, turns, { mechanics = {}, target = 'target', on = 'always', description, presetId } = {}) {
  return {
    type: 'apply-condition', target, on, magical: true,
    condition: { id, name, kind: on === 'save-failure' ? 'debuff' : 'buff', mechanics, description, presetId,
      durationModel: { kind: 'actor-comments', remainingActorComments: turns } }
  };
}

export function remove(conditionId, target = 'target') {
  return { type: 'remove-condition', target, on: 'always', magical: true, conditionId };
}
