import { questId } from './quest-model.js';
import { createQuestRun } from './quest-run-model.js';

export function createGuestRun({ id, guestName, groupName, quest, scenes, stamp, uid, now = new Date().toISOString() }) {
  const name = typeof guestName === 'string' ? guestName.trim() : '';
  if (!name || name.length > 180) throw Error('Bitte einen Gastnamen mit höchstens 180 Zeichen angeben.');
  const records = [{ kind: 'guest', recordId: questId(id), name, ownerUid: uid }];
  return createQuestRun({ id, quest, records, groupName, scenes, stamp, uid, now });
}
