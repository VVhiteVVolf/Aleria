let _currentModuleCommenterEntryId = '';
let _currentModuleCommenterNames = new Set();
let _characterRecordReadCache = null;

function getHiddenBuiltinCharacterCacheKey() {
  return [..._hiddenBuiltinCharacterIds].map(String).sort().join('|');
}

function isCharacterRecordReadCacheCurrent(cache) {
  if (!cache || cache.source !== _characters || cache.sourceEntries.length !== _characters.length) return false;
  if (cache.hiddenBuiltinKey !== getHiddenBuiltinCharacterCacheKey()) return false;
  return cache.sourceEntries.every((entry, index) => entry === _characters[index]);
}

function cloneCharacterStructuredValue(value, fallback) {
  if (!value || typeof value !== 'object') return fallback;
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function normalizeCharacterIdentityRecord(value) {
  const normalizer = window.AleriaCharacterGenealogy?.normalizeCharacterIdentity;
  return typeof normalizer === 'function'
    ? normalizer(value)
    : cloneCharacterStructuredValue(value, { worldPersonId: '' });
}

function normalizeCharacterGenealogyRecord(value) {
  const normalizer = window.AleriaCharacterGenealogy?.normalizeCharacterGenealogy;
  return typeof normalizer === 'function'
    ? normalizer(value)
    : cloneCharacterStructuredValue(value, {
        worldPersonId: '', sex: '', status: '', birth: '', death: '', houseId: '', houseName: '', familyRole: '', portraitPlaceholder: '', tags: [], sources: [], relationships: {}
      });
}

function hasCharacterGenealogyData(value) {
  const genealogy = normalizeCharacterGenealogyRecord(value);
  return !!(
    genealogy.worldPersonId
    || genealogy.birth
    || genealogy.death
    || genealogy.houseId
    || genealogy.houseName
    || genealogy.tags?.length
    || genealogy.sources?.length
  );
}

function getCharacterNameKeys(char) {
  return new Set([
    char?.name,
    ...(Array.isArray(char?.aliases) ? char.aliases : [])
  ].map(value => normalizeSearchText(value || '')).filter(Boolean));
}

function findCharacterByNameKeys(characters, source) {
  const sourceKeys = getCharacterNameKeys(source);
  if (!sourceKeys.size) return null;
  return characters.find(char =>
    !characterWorldIdentitiesConflict(char, source)
    && Array.from(getCharacterNameKeys(char)).some(key => sourceKeys.has(key))
  ) || null;
}

function getCharacterWorldIdentity(char) {
  return String(char?.identity?.worldPersonId || char?.genealogy?.worldPersonId || '').trim();
}

function characterWorldIdentitiesConflict(first, second) {
  const firstId = getCharacterWorldIdentity(first);
  const secondId = getCharacterWorldIdentity(second);
  return !!(firstId && secondId && firstId !== secondId);
}

function resolveStoredCharacterById(id) {
  const safeId = String(id || '').trim();
  if (!safeId) return null;
  let record = _characters.find(char => String(char.id || '').trim() === safeId)
    || _characters.find(char => char.localRecord?.firestoreDocumentIds?.includes(safeId));
  if (!record) return null;
  const seen = new Set();
  while (record.mergeIdentity?.status === 'merged') {
    const canonicalId = String(record.mergeIdentity.canonicalCharacterId || '').trim();
    if (!canonicalId || seen.has(canonicalId)) return null;
    seen.add(String(record.id || '').trim());
    const canonical = _characters.find(char => String(char.id || '').trim() === canonicalId);
    const expectedIdentity = String(record.mergeIdentity.canonicalWorldPersonId || '').trim();
    if (!canonical || characterWorldIdentitiesConflict(record, canonical)
      || (expectedIdentity && getCharacterWorldIdentity(canonical)
        && expectedIdentity !== getCharacterWorldIdentity(canonical))) return null;
    record = canonical;
  }
  return record;
}

function normalizeCharacterPlayerOwner(value) {
  const normalized = normalizeSearchText(value || '');
  if (normalized === 'erdi') return 'erdi';
  if (normalized === 'patrick') return 'patrick';
  return '';
}

function getCharacterPlayerOwnerLabel(value) {
  const owner = normalizeCharacterPlayerOwner(value);
  if (owner === 'erdi') return 'Erdi';
  if (owner === 'patrick') return 'Patrick';
  return '';
}

function cloneCharacterRecord(char) {
  const imageSets = normalizeCharacterImageSets(char || {});
  const standardSet = imageSets.find(set => set.id === CHARACTER_IMAGE_SET_DEFAULT_ID) || imageSets[0];
  return {
    ...char,
    identity: normalizeCharacterIdentityRecord(char?.identity),
    genealogy: normalizeCharacterGenealogyRecord(char?.genealogy),
    combatProfile: cloneCharacterStructuredValue(char?.combatProfile, undefined),
    playerOwner: normalizeCharacterPlayerOwner(char?.playerOwner || char?.playedBy || char?.player),
    aliases: Array.isArray(char?.aliases)
      ? char.aliases.map(alias => String(alias || '').trim()).filter(Boolean)
      : String(char?.aliases || '').split(/[\n,;]+/).map(alias => alias.trim()).filter(Boolean),
    portrait: standardSet?.portrait || char?.portrait || null,
    emotes: (standardSet?.emotes || []).map(emote => ({ ...emote })),
    imageSetSchemaVersion: CHARACTER_IMAGE_SET_SCHEMA_VERSION,
    imageSets,
    activeImageSetId: imageSets.some(set => set.id === char?.activeImageSetId)
      ? char.activeImageSetId
      : CHARACTER_IMAGE_SET_DEFAULT_ID,
    imageSetsOverride: !!char?.imageSetsOverride,
    _imageSetsExplicit: Array.isArray(char?.imageSets) && char.imageSets.length > 0
  };
}

function mergeCharacterRecords(primary, fallback) {
  const first = cloneCharacterRecord(primary || {});
  const second = cloneCharacterRecord(fallback || {});
  const merged = {
    ...second,
    ...first,
    id: first.id || second.id || null,
    name: first.name || second.name || '',
    title: first.title || second.title || '',
    fraktion: first.fraktion || second.fraktion || '',
    faction: first.faction || second.faction || '',
    role: first.role || second.role || '',
    status: getCharacterStatusValue(first.status || second.status || ''),
    relevance: getCharacterRelevanceValue(first.relevance || second.relevance || ''),
    taxonomyPath: first.taxonomyPath || second.taxonomyPath || '',
    currentLocation: first.currentLocation || second.currentLocation || '',
    origin: first.origin || second.origin || '',
    plotNode: first.plotNode || second.plotNode || '',
    bio: first.bio || second.bio || '',
    portrait: first.portrait || second.portrait || null,
    profileLink: first.profileLink || second.profileLink || '',
    playerOwner: first.playerOwner || second.playerOwner || '',
    createdAt: first.createdAt || second.createdAt || '',
    updatedAt: first.updatedAt || second.updatedAt || '',
    identity: normalizeCharacterIdentityRecord(first.identity?.worldPersonId ? first.identity : second.identity),
    genealogy: normalizeCharacterGenealogyRecord(hasCharacterGenealogyData(first.genealogy) ? first.genealogy : second.genealogy),
    combatProfile: cloneCharacterStructuredValue(first.combatProfile || second.combatProfile, undefined),
    _builtin: !!(first._builtin || second._builtin),
    emotesOverride: !!first.emotesOverride,
  };

  const aliasSeen = new Set();
  merged.aliases = [...(first.aliases || []), ...(second.aliases || [])].filter(alias => {
    const key = normalizeSearchText(alias);
    if (!key || aliasSeen.has(key)) return false;
    aliasSeen.add(key);
    return true;
  });

  const seen = new Set();
  const emoteSource = first.emotesOverride
    ? (first.emotes || [])
    : [...(first.emotes || []), ...(second.emotes || [])];
  merged.emotes = emoteSource.filter(emote => {
    const key = `${emote.img}::${emote.label || ''}`;
    if (!emote.img || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const usePrimaryImageSets = first.imageSetsOverride || first._imageSetsExplicit || first.emotesOverride;
  const sourceSets = usePrimaryImageSets
    ? first.imageSets
    : [...(first.imageSets || []), ...(second.imageSets || [])];
  const setSeen = new Set();
  merged.imageSets = normalizeCharacterImageSets({
    portrait: merged.portrait,
    emotes: merged.emotes,
    imageSets: sourceSets.filter(set => {
      const key = set.id === CHARACTER_IMAGE_SET_DEFAULT_ID
        ? CHARACTER_IMAGE_SET_DEFAULT_ID
        : normalizeSearchText(set.name || set.id);
      if (!key || setSeen.has(key)) return false;
      setSeen.add(key);
      return true;
    })
  });
  const mergedStandardSet = merged.imageSets.find(set => set.id === CHARACTER_IMAGE_SET_DEFAULT_ID);
  if (mergedStandardSet) {
    mergedStandardSet.portrait = merged.portrait || null;
    mergedStandardSet.emotes = merged.emotes.map(emote => ({ ...emote }));
  }
  merged.activeImageSetId = merged.imageSets.some(set => set.id === first.activeImageSetId)
    ? first.activeImageSetId
    : CHARACTER_IMAGE_SET_DEFAULT_ID;
  merged.imageSetSchemaVersion = CHARACTER_IMAGE_SET_SCHEMA_VERSION;
  merged.imageSetsOverride = !!(first.imageSetsOverride || first.emotesOverride);
  delete merged._imageSetsExplicit;

  return merged;
}

function getBuiltinCommentCharacterById(id) {
  const safeId = String(id || '').trim();
  if (!safeId || typeof BUILTIN_COMMENT_CHARACTERS !== 'object') return null;
  const direct = BUILTIN_COMMENT_CHARACTERS[safeId];
  if (direct) return cloneCharacterRecord(direct);
  const matched = Object.values(BUILTIN_COMMENT_CHARACTERS)
    .find(char => String(char?.id || '').trim() === safeId);
  return matched ? cloneCharacterRecord(matched) : null;
}

function getBuiltinCommentCharacters() {
  if (typeof BUILTIN_COMMENT_CHARACTERS !== 'object') return [];
  return Object.values(BUILTIN_COMMENT_CHARACTERS)
    .filter(Boolean)
    .map(char => ({ ...cloneCharacterRecord(char), _builtin: true }));
}

function resolveCommentCastCharacter(castId, allCharacters, byId) {
  const safeId = String(castId || '').trim();
  if (!safeId) return null;
  const direct = byId.get(safeId);
  if (direct) return direct;

  const saved = resolveStoredCharacterById(safeId);
  if (saved) return byId.get(String(saved.id || '').trim()) || null;
  // An unavailable archived receipt must not fall through to a builtin alias.
  if (_characters.some(char => String(char.id || '').trim() === safeId)) return null;

  const builtin = getBuiltinCommentCharacterById(safeId);
  if (!builtin) return null;

  const storedMatch = findCharacterByNameKeys(_characters, builtin);
  if (storedMatch) {
    const current = resolveStoredCharacterById(storedMatch.id);
    return current ? byId.get(String(current.id || '').trim()) || null : null;
  }

  const savedMatch = findCharacterByNameKeys(allCharacters, builtin);
  return savedMatch ? mergeCharacterRecords(savedMatch, builtin) : builtin;
}

function makeBuiltinCharacterId(name) {
  const slug = String(name || 'figur')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'figur';
  return `builtin:character:${slug}`;
}

function isBuiltinCharacterId(id) {
  const safeId = String(id || '').trim();
  if (!safeId) return false;
  if (_characters.some(char => String(char.id || '').trim() === safeId)) return false;
  return safeId.startsWith('builtin:');
}

function buildLibraryCharacterFromCommentator(figure, preferredMood) {
  if (!figure?.name) return null;
  return {
    id: makeBuiltinCharacterId(figure.name),
    name: figure.name,
    title: figure.title || '',
    portrait: getPrimaryAvatar(figure, preferredMood),
    emotes: buildAvatarEmotes(figure),
    identity: normalizeCharacterIdentityRecord(figure.identity),
    genealogy: normalizeCharacterGenealogyRecord(figure.genealogy),
    _builtin: true,
  };
}

let _builtinLibraryCharactersCache = null;

function getBuiltinLibraryCharacters() {
  if (_builtinLibraryCharactersCache) {
    return _builtinLibraryCharactersCache.map(cloneCharacterRecord);
  }

  const combined = new Map();
  const addFigure = (figure, preferredMood) => {
    const built = buildLibraryCharacterFromCommentator(figure, preferredMood);
    if (!built) return;
    const key = normalizeSearchText(built.name || built.id);
    const existing = combined.get(key);
    combined.set(key, existing ? mergeCharacterRecords(existing, built) : built);
  };

  getValidSections().forEach(section => {
    (section.entries || []).forEach(entry => {
      addFigure(entry.commentator, entry.commentatorMood);
      (entry.pages || []).forEach(page => {
        if (page?.commentator) {
          addFigure(page.commentator, page.commentatorMood || entry.commentatorMood);
        }
      });
    });
  });

  _builtinLibraryCharactersCache = Array.from(combined.values()).sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', 'de', { sensitivity: 'base' })
  );
  return _builtinLibraryCharactersCache.map(cloneCharacterRecord);
}

function hasUnavailableStoredCharacterSource(builtin) {
  const builtinWorldId = getCharacterWorldIdentity(builtin);
  const builtinNames = getCharacterNameKeys(builtin);
  return _characters.some(record => {
    if (record.mergeIdentity?.status !== 'merged') return false;
    const expectedWorldId = String(record.mergeIdentity.canonicalWorldPersonId || getCharacterWorldIdentity(record)).trim();
    if (builtinWorldId && expectedWorldId && builtinWorldId !== expectedWorldId) return false;
    const samePerson = (builtinWorldId && expectedWorldId === builtinWorldId)
      || [...getCharacterNameKeys(record)].some(name => builtinNames.has(name));
    return samePerson && !resolveStoredCharacterById(record.id);
  });
}

function getCharacterById(id) {
  if (!id) return null;
  const safeId = String(id || '').trim();
  const saved = _characters.find(char => String(char.id || '').trim() === safeId);
  const canonical = resolveStoredCharacterById(safeId);
  if (canonical) return canonical;
  if (saved) return saved;
  const archivedAlias = _characters.find(char => char.localRecord?.firestoreDocumentIds?.includes(safeId));
  if (archivedAlias) return archivedAlias;

  const library = getBuiltinLibraryCharacters().find(char => String(char.id || '').trim() === safeId);
  if (library) return library;

  const builtinComment = getBuiltinCommentCharacterById(safeId);
  if (!builtinComment) return null;

  const savedMatch = findCharacterByNameKeys(_characters, builtinComment);
  return savedMatch ? mergeCharacterRecords(savedMatch, builtinComment) : builtinComment;
}

function getAllCharacterRecords() {
  if (isCharacterRecordReadCacheCurrent(_characterRecordReadCache)) {
    return [..._characterRecordReadCache.records];
  }
  const combined = new Map();
  const addCombined = char => {
    if (!char) return;
    const key = normalizeSearchText(char.name || char.id);
    if (!key) return;
    const group = combined.get(key) || [];
    // Retired source documents are separate archive receipts. Merging them by
    // name would leak their archive flag, old inventory and merge metadata into
    // the active record, with the result depending on load order.
    const retired = char.mergeIdentity?.status === 'merged';
    const index = group.findIndex(existing => retired
      ? existing.mergeIdentity?.status === 'merged' && existing.id === char.id
      : existing.mergeIdentity?.status !== 'merged' && !characterWorldIdentitiesConflict(existing, char));
    if (index >= 0) group[index] = mergeCharacterRecords(char, group[index]);
    else group.push(cloneCharacterRecord(char));
    combined.set(key, group);
  };

  getBuiltinLibraryCharacters().forEach(char => {
    if (_hiddenBuiltinCharacterIds.has(String(char.id || ''))) return;
    if (hasUnavailableStoredCharacterSource(char)) return;
    addCombined(char);
  });

  getBuiltinCommentCharacters().forEach(char => {
    if (_hiddenBuiltinCharacterIds.has(String(char.id || ''))) return;
    if (hasUnavailableStoredCharacterSource(char)) return;
    addCombined(char);
  });

  _characters.forEach(char => {
    addCombined(char);
  });

  const records = Array.from(combined.values()).flat().sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', 'de', { sensitivity: 'base' })
  );
  _characterRecordReadCache = {
    source: _characters,
    sourceEntries: [..._characters],
    hiddenBuiltinKey: getHiddenBuiltinCharacterCacheKey(),
    records
  };
  return [...records];
}

function getVisibleCharacterRecords() {
  return getAllCharacterRecords().filter(char => !char.archived && char.mergeIdentity?.status !== 'merged');
}

function replaceCharacterIdInTabs(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return;
  Object.keys(_charTabMap).forEach(tab => {
    const seen = new Set();
    _charTabMap[tab] = (_charTabMap[tab] || [])
      .map(id => id === fromId ? toId : id)
      .filter(id => {
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
  });
  Object.keys(_charSubtabMap).forEach(tab => {
    Object.keys(_charSubtabMap[tab] || {}).forEach(subtab => {
      const seen = new Set();
      _charSubtabMap[tab][subtab] = (_charSubtabMap[tab][subtab] || [])
        .map(id => id === fromId ? toId : id)
        .filter(id => {
          if (!id || seen.has(id)) return false;
          seen.add(id);
          return true;
        });
    });
  });
}

function isCharacterCommentedInCurrentModule(char) {
  const entry = currentEntry ? getRenderableEntry(currentEntry) : null;
  if (!entry?.id || _currentModuleCommenterEntryId !== entry.id) return false;
  return Array.from(getCharacterNameKeys(char)).some(key => _currentModuleCommenterNames.has(key));
}

async function refreshCurrentModuleCommenterHighlights() {
  const entry = currentEntry ? getRenderableEntry(currentEntry) : null;
  if (!entry?.id) return;
  const backend = typeof getCommentBackend === 'function'
    ? await getCommentBackend({ timeoutMs: 800 })
    : window._fb;
  if (!backend?.loadComments) return;
  const threadIds = getModuleCommentThreadIds(entry);
  if (!threadIds.length) return;

  try {
    const groups = await Promise.all(threadIds.map(threadId =>
      backend.loadComments(threadId).catch(error => {
        console.warn('commenter highlight load failed:', threadId, error);
        return [];
      })
    ));
    const names = new Set();
    groups.flat().forEach(comment => {
      if (comment?.narrator) return;
      const nameKey = normalizeSearchText(comment?.charName || '');
      if (nameKey) names.add(nameKey);
    });
    if (currentEntry?.id !== entry.id) return;
    if (_currentModuleCommenterEntryId === entry.id && names.size === _currentModuleCommenterNames.size
      && [...names].every(name => _currentModuleCommenterNames.has(name))) return;
    _currentModuleCommenterEntryId = entry.id;
    _currentModuleCommenterNames = names;
    renderCharPickerInForm();
  } catch (error) {
    console.warn('commenter highlight refresh failed:', error);
  }
}

// Scenes and group folios need actor records; the archive overview does not.
// Both repositories share in-flight work, so concurrent consumers remain cheap.
async function loadSceneActorData() {
  const results = await Promise.allSettled([
    typeof loadCharacters === 'function' ? loadCharacters() : null,
    window.AleriaCreatures?.ensureLoaded?.()
  ]);
  const failed = results.find(result => result.status === 'rejected');
  if (failed) throw failed.reason;
  const { loadInventoryItemVersions } = await import('../item-definitions/item-definition-client.js');
  await loadInventoryItemVersions(getVisibleCharacterRecords())
    .catch(error => console.warn('Itemregeln für die Szene konnten nicht geladen werden:', error));
}

// Cast ordering belongs to character records. Creature projections are appended
// only when the caller needs the full actor picker or a non-character lookup.
function getCommentCharactersInCastOrder() {
  const castIds = getCurrentCommentCastIds();
  const allCharacters = getVisibleCharacterRecords();
  const byId = new Map(allCharacters.map(char => [String(char.id || '').trim(), char]));

  if (castIds.length) {
    const prioritized = [];
    const seenIds = new Set();
    castIds.forEach(id => {
      const safeId = String(id || '').trim();
      if (!safeId || seenIds.has(safeId)) return;
      const matched = resolveCommentCastCharacter(safeId, allCharacters, byId);
      if (!matched) return;
      if (seenIds.has(String(matched.id || '').trim())) return;
      seenIds.add(safeId);
      if (matched.id) seenIds.add(String(matched.id).trim());
      prioritized.push(matched);
    });

    const remainder = allCharacters.filter(char => {
      const charId = String(char.id || '').trim();
      return !seenIds.has(charId);
    });

    return [...prioritized, ...remainder];
  }

  return allCharacters;
}

function getAvailableCommentCharacters({ includeCreatures = true } = {}) {
  const characters = getCommentCharactersInCastOrder();
  return includeCreatures ? appendAvailableCreatureActors(characters) : characters;
}

function appendAvailableCreatureActors(characters = []) {
  const creatures = window.AleriaCreatures?.getSceneActors?.() || [];
  const ids = new Set(characters.map(item => String(item?.id || '').trim()).filter(Boolean));
  return [...characters, ...creatures.filter(item => !ids.has(String(item?.id || '').trim()))];
}

function getAvailableCommentCharacterById(id) {
  const safeId = String(id || '').trim();
  if (!safeId) return null;
  const characters = getCommentCharactersInCastOrder();
  const byId = new Map(characters.map(char => [String(char.id || '').trim(), char]));
  const direct = byId.get(safeId);
  if (direct) return direct;
  const creature = window.AleriaCreatures?.getSceneActorById?.(safeId);
  if (creature) return creature;
  // Historical aliases can still resolve by name across the complete cast.
  const actors = appendAvailableCreatureActors(characters);
  return resolveCommentCastCharacter(safeId, actors, new Map(actors.map(actor => [String(actor.id || '').trim(), actor])));
}

function getAvailableCommentCharacterByName(name) {
  const needle = normalizeSearchText(name);
  return getAvailableCommentCharacters().find(char => getCharacterNameKeys(char).has(needle)) || null;
}

function buildCharacterSearchText(char) {
  const parts = [
    char.id,
    char.name,
    ...(char.aliases || []),
    char.title,
    char.fraktion,
    char.faction,
    char.profileLink,
    getCharacterPlayerOwnerLabel(char.playerOwner),
    getCharacterStatusLabel(char.status),
    getCharacterRelevanceLabel(char.relevance),
    char.role,
    char.taxonomyPath,
    char.currentLocation,
    char.origin,
    char.plotNode,
    char.bio,
    char.note,
    char.notes,
    char.identity?.worldPersonId,
    char.genealogy?.birth,
    char.genealogy?.death,
    char.genealogy?.houseName,
    ...(char.genealogy?.sources || []).flatMap(source => [source.familyId, source.personId]),
  ];

  (char.emotes || []).forEach(emote => parts.push(emote.label, emote.name));

  return normalizeSearchText(parts.filter(Boolean).join(' '));
}

document.addEventListener('aleria:creatures-changed', () => {
  if (typeof renderCharPickerInForm === 'function') renderCharPickerInForm();
  window.AleriaSceneDiceParticipants?.refresh?.();
});
