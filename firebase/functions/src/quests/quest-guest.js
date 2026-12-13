import { HttpsError } from 'firebase-functions/v2/https';

const provided = value => value !== undefined && (!Array.isArray(value) || value.length > 0);

export function assertGuestInput(input) {
  if (provided(input.party) || input.groupModuleId) {
    throw new HttpsError('invalid-argument', 'Ein Gastdurchlauf kann keine Figuren oder Gruppenkonten anmelden.');
  }
  if (provided(input.rewardPlan) || provided(input.rewards)) {
    throw new HttpsError('invalid-argument', 'Für Gastdurchläufe sind keine Belohnungen vorgesehen.');
  }
}

// Use the stored identity, never a guest flag supplied on a subsequent request.
// Incomplete restored records must not fall through to ordinary payout or party reads.
export function isGuestRun(run) {
  if (!run.guest && !run.party?.some(member => member.kind === 'guest')) return false;
  const member = run.party?.[0];
  if (run.guest !== true || run.party?.length !== 1 || member?.kind !== 'guest'
    || member.recordId !== run.id || !run.createdBy || run.groupModuleId) {
    throw new HttpsError('failed-precondition', 'Die Teilnehmerdaten des Gastdurchlaufs sind unvollständig.');
  }
  return true;
}

export function assertGuestAction(input, run, uid, moderator) {
  if (run.createdBy !== uid && !moderator) {
    throw new HttpsError('permission-denied', 'Nur der Gast, der diesen Durchlauf gestartet hat, oder die Spielleitung darf ihn fortsetzen.');
  }
  if (!['log', 'finish'].includes(input.action)) {
    throw new HttpsError('failed-precondition', 'Für Gastdurchläufe sind keine Belohnungen vorgesehen.');
  }
  assertGuestInput(input);
  if (input.actors !== undefined && !Array.isArray(input.actors)) {
    throw new HttpsError('invalid-argument', 'Ungültige Teilnehmerauswahl.');
  }
  if (input.kind === 'evidence') {
    throw new HttpsError('invalid-argument', 'Ein Gast kann keinen Szenenbeleg zuordnen.');
  }
}
