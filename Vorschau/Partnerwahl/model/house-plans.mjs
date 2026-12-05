const housePlanKinds = new Set(['founding', 'branch']);
const housePlanIdPattern = /^house-plan-[a-z0-9]+(?:-\d+)?$/i;
const familyIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

export const HOUSE_PLAN_LIMITS = Object.freeze({ name: 100, place: 160, note: 1200 });

export function isPlanningFamilyId(value) {
  return typeof value === 'string' && familyIdPattern.test(value);
}

function requiredText(value, limit, message) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > limit) throw new Error(message);
  return text;
}

function optionalText(value, limit, message) {
  if (typeof value !== 'string' || value.trim().length > limit) throw new Error(message);
  return value.trim();
}

export function normalizeHousePlan(entry) {
  const { id, kind, originFamilyId, name, place, founderId, successorId = '', note = '' } = entry || {};
  if (typeof id !== 'string' || !housePlanIdPattern.test(id) || !housePlanKinds.has(kind)) {
    throw new Error('Der Hausentwurf hat keine gültige Kennung oder Planart.');
  }
  if (!isPlanningFamilyId(originFamilyId)) throw new Error('Wähle die Herkunftsfamilie des Hauses.');
  const founder = requiredText(founderId, 256, 'Wähle eine Gründerfigur aus der Herkunftsfamilie.');
  const successor = optionalText(successorId, 256, 'Wähle eine gültige Person für die Hauptlinie.');
  if (successor && (kind === 'founding' || successor === founder)) {
    throw new Error('Bei einer Abspaltung kann eine andere Person die Hauptlinie fortführen.');
  }
  return {
    id, kind, originFamilyId, founderId: founder, successorId: successor,
    name: requiredText(name, HOUSE_PLAN_LIMITS.name, 'Gib dem Entwurf einen Hausnamen mit höchstens 100 Zeichen.'),
    place: requiredText(place, HOUSE_PLAN_LIMITS.place, 'Gib einen vorgesehenen Sitz mit höchstens 160 Zeichen ein.'),
    note: optionalText(note, HOUSE_PLAN_LIMITS.note, 'Die Notiz darf höchstens 1.200 Zeichen lang sein.')
  };
}

export function getHousePlanParticipants(index, { originFamilyId, founderId } = {}) {
  const founders = index?.planningPeopleForFamily?.(originFamilyId) || [];
  const successors = founderId && founders.some(person => person.id === founderId)
    ? founders.filter(person => person.id !== founderId && person.houseLineMember)
    : [];
  return { founders, successors };
}

export function validateHousePlanParticipants(plan, index) {
  const { founders, successors } = getHousePlanParticipants(index, plan);
  if (!founders.some(person => person.id === plan.founderId)) {
    throw new Error('Wähle eine Gründerfigur aus der Herkunftsfamilie.');
  }
  if (plan.successorId && !successors.some(person => person.id === plan.successorId)) {
    throw new Error('Wähle eine andere Person aus der Ursprungslinie zur Fortführung.');
  }
}
