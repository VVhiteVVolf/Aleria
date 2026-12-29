// The speaker can be a named scene block, a character, or a particular
// creature instance. Only the source owns a sheet, the instance owns its turn.
export function speakerRequest(trigger, api = globalThis) {
  const { speakerName, speakerCharacterId, speakerActorId, speakerTitle, speakerPortrait } = trigger.dataset;
  const entry = api.getActiveCommentEntry?.();
  const thread = api.getCurrentCommentThreadId?.() || '';
  const threadId = trigger.closest('.comments-scroll')?.dataset.commentThreadId || thread;
  const name = speakerName?.trim();
  const id = speakerCharacterId?.trim();
  return {
    name: name || 'Figur',
    current: () => entry === api.getActiveCommentEntry?.() && thread === (api.getCurrentCommentThreadId?.() || ''),
    async resolve(signal) {
      await api.loadSceneActorData?.();
      if (signal?.aborted || !this.current()) return null;
      const actor = id ? api.getAvailableCommentCharacterById?.(id) || api.getCharacterById?.(id)
        || api.AleriaCreatures?.getSceneActorById?.(id) : uniqueNamedActor(name, api);
      if (!actor?.id) return null;
      const characterId = actor.sourceCreatureId || actor.id;
      const creature = actor.entityType === 'creature' || !!actor.sourceCreatureId;
      return {
        name: actor.name || name, title: actor.title || speakerTitle,
        portrait: speakerPortrait || actor.portrait,
        context: { characterId, actorId: speakerActorId?.trim() || id || characterId, threadId },
        profileKind: creature
          ? (api.AleriaCreatures?.getById?.(characterId) ? 'creature' : '')
          : (api.getCharacterById?.(characterId) ? 'character' : '')
      };
    }
  };
}

function uniqueNamedActor(name, api) {
  const key = name && api.normalizeSearchText?.(name);
  if (!key) return null;
  const matches = (api.getAvailableCommentCharacters?.() || []).filter(actor => api.getCharacterNameKeys(actor).has(key));
  return matches.length === 1 ? matches[0] : null;
}
