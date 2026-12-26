import { POSITION_GUARD_TEXT, POSITION_PENALTY_TEXT } from './martial-position-effects.js';

// A hit never retroactively pays for the approach to that hit. The recipient
// gains a temporary allowance, chooses the path and still risks reactions.
function paceCondition(metres, name) {
  const positive = metres > 0;
  const id = positive ? 'martial-stride' : 'martial-hobble';
  const amount = (positive ? '+' : '−') + Math.abs(metres);
  return { id, name, stanceGroup: id, active: true,
    description: amount + ' m Bewegung bis zum Ende des nächsten eigenen Beitrags. Gleichartige Effekte sind nicht kumulativ.',
    duration: 'Bis zum Ende des nächsten eigenen Beitrags',
    durationModel: { kind: 'actor-comments', remainingActorComments: 1 }, mechanics: { movement: metres } };
}

export function withoutPositionFallback(text) {
  return String(text || '').replaceAll(POSITION_GUARD_TEXT, '').replaceAll(POSITION_PENALTY_TEXT, '')
    .replace('Ein misslungener Rettungswurf stört den Stand einmalig.', '')
    .replace('Festnagelnder Schuss bei kritischem Treffer:', '')
    .replace(' und drängt das Ziel bei misslungenem Stärkerettungswurf 3 Meter zurück.', '.')
    .replace('bei Scheitern einmal −2 auf den nächsten Waffen-/Technikangriff.', '')
    .replace(/;[ \t]*(?=\n|$)/g, '.').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

function withRule(action, rule) {
  const notes = withoutPositionFallback(action.weapon?.notes);
  return { ...action, fieldRule: rule, weapon: { ...action.weapon, notes: [notes,rule].filter(Boolean).join('\n') },
    mechanicNotes: [rule, ...(action.mechanicNotes || [])] };
}

function savedMotion(action, motion) {
  const save = action.secondarySave;
  if (!save?.enabled) return action;
  if (motion.pull || motion.push) {
    const direction = motion.pull ? 'pull' : 'push';
    const metres = motion.pull || motion.push;
    const verb = motion.pull ? 'ziehst du das Ziel bis zu ' + metres + ' m heran'
      : 'stößt du das Ziel bis zu ' + metres + ' m zurück';
    const rule = 'Bei misslungener Rettung ' + verb + '. Hindernisse stoppen die Bewegung.';
    return { ...withRule(action,rule), secondarySave: { ...save, failureCondition: null,
      saveTags: [...new Set([...(save.saveTags || []), 'forced-movement'])],
      onFailureMove: { id: action.sourceId + '-' + direction, type: 'move', movementKind: direction,
        movementMeters: metres, target: 'target', on: 'hit', notes: rule } } };
  }
  const condition = paceCondition(motion.metres, save.failureCondition.name);
  return { ...withRule(action,'Bei misslungener Rettung ' + condition.description),
    secondarySave: { ...save, failureCondition: condition } };
}

export function measuredManeuver(action) {
  if (!action || action.fieldRule || !['weapon','technique','ability'].includes(action.kind)) return action;
  if (action.kind === 'weapon' && action.sourceId === 'ylva-langbogen'
    && action.weapon?.triggerRules?.some(rule => rule.id === 'wolfshorn-pinning-shot')) {
    return withRule(action, 'Festnagelnder Schuss · Bei einem kritischen Treffer erhält das Ziel −3 m Bewegung bis zum Ende seines nächsten Beitrags.');
  }
  const motion = action.fieldMotion;
  if (motion && !motion.effectId) return savedMotion(action, motion);
  const step = action.effects?.find(e => motion ? e.id === motion.effectId
    : e.type === 'move' && e.target === 'self' && e.movementKind === 'move' && !e.magical && e.movementMeters > 0);
  if (!step) return action;
  const condition = paceCondition(motion?.metres || step.movementMeters, 'Zusätzliche Schritte');
  const rule = (step.on === 'hit' ? 'Bei Treffer ' : '') + condition.description + ' Der Weg wird separat gewählt.';
  const effects = action.effects.map(e => e === step
    ? { ...e, type: 'buff', condition, movementMeters: 0, notes: rule } : e);
  return { ...withRule(action, rule), effects };
}

// Use the passive that was really earned on this save, including its limit
// per contribution. Never enqueue two pulls for a single harpoon hit.
export function failedSaveMovement(actor, outcome) {
  const displacement = actor.selectedAction?.secondarySave?.onFailureMove;
  if (!actor.fieldPosition || !displacement || outcome.save?.succeeded !== false) return null;
  const extended = displacement.movementKind === 'pull' && outcome.applications.some(rule =>
    rule.entryId === 'morwyr' && rule.ruleId === 'line-length:once' && rule.sourceActorId === actor.characterId);
  return extended ? { ...displacement, movementMeters: 3, notes: 'Leinenmeister · bis zu 3 m heranziehen.' } : displacement;
}

export function measuredTrigger(application, effect) {
  if (application.ruleId !== 'wolfshorn-pinning-shot' || application.entryId !== 'ylva-langbogen'
    || effect.condition?.stanceGroup !== 'martial-position-penalty') return effect;
  return { ...effect, condition: paceCondition(-3, 'Festnagelnder Schuss') };
}
