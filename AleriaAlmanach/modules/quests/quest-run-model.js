import { normalizeQuest, normalizeQuestLinks, questId, questStamp, QUEST_SCHEMA } from './quest-model.js';

export const questMemberKey = member => `${member.kind}:${member.recordId}`;

// Project resolved participants only. The caller verifies ownership or creates
// the single virtual participant. No inventory or credentials enter the run.
export function createQuestRun({ id, quest, records, groupName, groupModuleId, scenes, stamp, uid, now }) {
  const source = normalizeQuest(quest), started = questStamp(stamp);
  const party = records.map(({ kind, recordId, name }) => ({ kind, recordId, name }));
  const guest = party.length === 1 && party[0].kind === 'guest';
  const groupId = !guest && groupModuleId ? questId(groupModuleId) : '';
  const links = normalizeQuestLinks({ ...source.links,
    modules: [...source.links.modules, ...(groupId ? [groupId] : [])],
    scenes: [...source.links.scenes, ...(scenes || [])] });
  const partyKeys = party.map(questMemberKey);
  return {
    schemaVersion: QUEST_SCHEMA, id: questId(id), questId: source.id, questRevision: source.revision,
    title: source.title, summary: source.summary, patron: source.patron, links,
    ...(source.dossier ? { dossier: source.dossier } : {}), objectives: source.objectives,
    party, partyKeys, ...(guest ? { guest: true } : {}),
    groupName: String(groupName || '').trim().slice(0, 180) || (guest ? party[0].name : 'Abenteuergruppe'),
    groupModuleId: groupId, memberUids: [...new Set(records.map(row => row.ownerUid).filter(Boolean))],
    createdBy: uid, started, ended: null, status: 'active',
    partyClocks: Object.fromEntries(partyKeys.map(key => [key, started])), locations: {}, visited: [],
    rewards: guest ? [] : source.rewards, rewardPlan: [], rewardStatus: guest ? 'none' : 'pending',
    completedObjectives: [], eventCount: 0, revision: 1, updatedAt: now, createdAt: now
  };
}
