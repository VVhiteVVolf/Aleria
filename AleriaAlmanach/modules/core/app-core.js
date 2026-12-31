let _fbReady = !!window._fbReady || !!window._fb;
window.addEventListener('fb-ready', () => { _fbReady = true; window._fbReady = true; });

let _moduleStoreSyncConflict = null;

const MODULE_STORE_KEY = 'aleria-module-store-v1';
const MODULE_STORE_SYNC_META_KEY = 'aleria-module-store-sync-v1';
const MODULE_JSON_MAX_CHARS = 50000000;
const MODULE_STORE_FIREBASE_LIMIT_BYTES = 1048576;
const MODULE_STORE_WARN_BYTES = 700 * 1024;
const MODULE_STORE_DANGER_BYTES = 900 * 1024;
const MODULE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;
const MODULE_STORE_REMOTE_SAVE_DELAY = 700;
const MODULE_STORE_SYNCED_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const FIREBASE_READY_TIMEOUT_MS = 4500;
const MODULE_STORE_SCHEMA_VERSION = 5;
const MODULE_EXPORT_SCHEMA_VERSION = 2;
const MODULE_PACKAGE_EXPORT_SCHEMA_VERSION = 1;
const MODULE_ENTRY_SCHEMA_VERSION = 1;
const MODULE_PAGE_SCHEMA_VERSION = 1;
const MODULE_CAST_SCHEMA_VERSION = 1;
const MODULE_SIZE_DEFAULT = 100;
const MODULE_SIZE_MIN = 60;
const MODULE_SIZE_MAX = 100;
const ALMANACH_BACKUP_SCHEMA_VERSION = 3;
const MODULE_COMMENT_EXPORT_SCHEMA_VERSION = 1;
let _customSections = [];
let _moduleSectionNodes = [];
let _moduleNodeAssignments = {};
let _entryOverrides = {};
let _moduleSectionMoves = {};
let _hiddenModuleIds = {};
let _archiveDashboardInsights = [];
let _moduleEditorAuthorized = false;
let _moduleStoreRemoteSaveTimer = null;
let _moduleStoreRemoteSyncStarted = false;
let _moduleStoreRemoteUnsubscribe = null;

function deepClone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function clampModuleSizeValue(value, fallback = MODULE_SIZE_DEFAULT) {
  const number = Number(value);
  const safe = Number.isFinite(number) ? number : fallback;
  return Math.max(MODULE_SIZE_MIN, Math.min(MODULE_SIZE_MAX, Math.round(safe)));
}

function getModuleDisplaySize(entry = {}) {
  return {
    width: clampModuleSizeValue(entry.moduleWidth, MODULE_SIZE_DEFAULT),
    height: clampModuleSizeValue(entry.moduleHeight, MODULE_SIZE_DEFAULT)
  };
}

function slugify(value, fallback = 'modul') {
  const normalized = String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || fallback;
}

function makeSectionSignature(section) {
  const nodeId = String(section?.nodeId || '').trim();
  if (nodeId) return `node::${nodeId}`;
  const key = normalizeSearchText(section?.key || '');
  const tab = normalizeSearchText(section?.tab || section?.key || '');
  const path = getSectionPathParts(section).map(normalizeSearchText).filter(Boolean);
  return path.length ? `${key}::${tab}::${path.join('>')}` : `${key}::${tab}`;
}

function parseSectionPathInput(value) {
  return String(value || '')
    .split(/\s*>\s*/g)
    .map(part => part.trim())
    .filter(Boolean);
}

function getSectionPathParts(section) {
  const nodeId = String(section?.nodeId || '').trim();
  if (nodeId && typeof getModuleNodePathParts === 'function') {
    const nodePath = getModuleNodePathParts(nodeId);
    if (nodePath.length) return nodePath;
  }
  if (Array.isArray(section?.path)) {
    return section.path.map(part => String(part || '').trim()).filter(Boolean);
  }
  if (typeof section?.path === 'string') {
    return parseSectionPathInput(section.path);
  }
  return [];
}

function getSectionLeafLabel(section) {
  const nodeId = String(section?.nodeId || '').trim();
  if (nodeId && typeof findModuleSectionNodeById === 'function') {
    const node = findModuleSectionNodeById(nodeId);
    if (node?.title) return node.title;
  }
  const path = getSectionPathParts(section);
  return path[path.length - 1] || section?.key || section?.tab || 'Archiv';
}

function getSectionOptionLabel(section) {
  const top = String(section?.tab || section?.key || 'Archiv').trim();
  const path = getSectionPathParts(section);
  if (path.length) return `${top} > ${path.join(' > ')}`;
  const key = String(section?.key || '').trim();
  return key && normalizeSearchText(key) !== normalizeSearchText(top) ? `${top} > ${key}` : top;
}

function getSectionPathLabel(section) {
  const path = getSectionPathParts(section);
  return path.join(' > ');
}

function shouldUsePageImageAsEntryImage(pages = []) {
  return !(Array.isArray(pages) && pages.some(page => (
    page?.castePage ||
    page?.courtPage ||
    page?.bountyFilePage ||
    page?.goodsTablePage ||
    page?.tradeCatalogPage ||
    page?.languagePage ||
    page?.nameListPage ||
    page?.scriptTablePage ||
    page?.landingPage ||
    page?.characterInventoryPage ||
    page?.tournamentPage ||
    page?.tournamentLeaguePage ||
    page?.questFilePage ||
    page?.biographyPage ||
    page?.houseWarriorsPage ||
    page?.newspaperPage ||
    page?.artifactPage ||
    page?.recipePage
  )));
}

function sanitizeStatsArray(stats) {
  if (!Array.isArray(stats)) return [];
  return stats
    .map(item => Array.isArray(item) ? [String(item[0] ?? '').trim(), String(item[1] ?? '').trim()] : null)
    .filter(item => item && (item[0] || item[1]));
}

function sanitizeSceneBlocks(blocks) {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .map(block => {
      if (!block || typeof block !== 'object') return null;
      const next = {
        type: normalizeSceneBlockType(block.type || 'speech'),
      };
      if (block.side != null) next.side = String(block.side).trim() || 'left';
      if (block.name != null) next.name = String(block.name).trim();
      if (block.avatar != null) next.avatar = String(block.avatar).trim();
      if (block.text != null) next.text = String(block.text).trim();
      return next.type ? next : null;
    })
    .filter(Boolean);
}

function sanitizeCommentSequence(blocks) {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .map(block => {
      if (!block || typeof block !== 'object') return null;
      if (block.narrator) {
        const text = String(block.text || '').trim();
        return text ? { narrator: true, text } : null;
      }

      const name = String(block.name || '').trim();
      const title = String(block.title || '').trim();
      const portrait = String(block.portrait || '').trim();
      const text = String(block.text || '').trim();
      const side = String(block.side || 'left').trim() === 'right' ? 'right' : 'left';

      if (!name && !text) return null;
      return {
        narrator: false,
        side,
        name,
        title,
        portrait,
        text
      };
    })
    .filter(Boolean);
}

function sanitizeModuleCardEntityId(value, kind = 'card', index = 0, usedIds = new Set()) {
  const fallback = `${kind}-${index + 1}`;
  const raw = String(value || '').trim().toLowerCase();
  const base = (raw || fallback)
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || fallback;
  let next = base;
  let suffix = 2;
  while (usedIds.has(next)) {
    next = `${base}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(next);
  return next;
}

function sanitizeModuleCardLayoutBlocks(blocks, validCardIds = []) {
  if (!Array.isArray(blocks)) return [];
  const validIds = new Set(validCardIds.map(id => String(id || '').trim()).filter(Boolean));
  const usedBlockIds = new Set();
  const usedCardIds = new Set();

  return blocks.map((block, index) => {
    const type = String(block?.type || '').trim();
    const id = sanitizeModuleCardEntityId(block?.id, 'layout', index, usedBlockIds);

    if (type === 'heading') {
      const title = String(block?.title || '').trim();
      const subtitle = String(block?.subtitle || '').trim();
      if (!title && !subtitle) return null;
      return { id, type, title, subtitle };
    }

    if (type === 'row') {
      const columns = Math.max(1, Math.min(4, Number(block?.columns) || 1));
      const seenCards = new Set();
      const rawCardIds = (Array.isArray(block?.cardIds) ? block.cardIds : [])
        .map(cardId => String(cardId || '').trim())
        .filter(cardId => validIds.has(cardId) && !seenCards.has(cardId) && seenCards.add(cardId))
        .slice(0, 4);
      const cardIds = rawCardIds.filter(cardId => !usedCardIds.has(cardId) && usedCardIds.add(cardId));
      if (!cardIds.length) return null;
      return { id, type, columns: Math.max(1, Math.min(columns, cardIds.length)), cardIds };
    }

    return null;
  }).filter(Boolean);
}

function sanitizeModulePage(page, fallbackTitle = '') {
  if (!page || typeof page !== 'object') return null;
  const next = {
    schemaVersion: Number(page.schemaVersion) || MODULE_PAGE_SCHEMA_VERSION
  };
  const commentThreadKey = String(page.commentThreadKey || '').trim();
  if (/^[a-z0-9-]{1,64}$/i.test(commentThreadKey)) next.commentThreadKey = commentThreadKey;

  if (Object.prototype.hasOwnProperty.call(page, 'image')) {
    next.image = String(page.image || '').trim() || null;
  }
  if (page.imageTabs || page.imageTabLabel) Object.assign(next, sanitizeModuleImageTabs(page));
  if (page.imageWidth != null) {
    const width = Number(page.imageWidth);
    const maxImageWidth = page.castePage || page.landingPage || page.characterInventoryPage ? 160 : 70;
    if (Number.isFinite(width)) next.imageWidth = Math.max(20, Math.min(maxImageWidth, width));
  }
  const imageFit = String(page.imageFit || '').trim();
  if (['cover', 'contain'].includes(imageFit)) next.imageFit = imageFit;
  const imagePosition = sanitizeModulePageImagePosition(page.imagePosition);
  if (imagePosition) next.imagePosition = imagePosition;
  if (page.pageTitle != null || fallbackTitle) next.pageTitle = String(page.pageTitle || fallbackTitle || '').trim();
  if (page.description != null) next.description = String(page.description || '').trim();
  if (page.quote != null) next.quote = String(page.quote || '').trim();
  if (page.quoteBy != null) next.quoteBy = String(page.quoteBy || '').trim();
  if (typeof page.enableComments === 'boolean') next.enableComments = page.enableComments;
  if (page.commentDivider) next.commentDivider = true;

  ['imageSquare', 'imageLandscape', 'imageSemiLandscape', 'imageTall', 'sessionPage', 'wantedPage', 'profilePage', 'houseWarriorsPage', 'bountyFilePage', 'goodsTablePage', 'tradeCatalogPage', 'mapTemplatePage', 'organizationNetworkPage', 'economyCalculationPage', 'languagePage', 'nameListPage', 'scriptTablePage', 'landingPage', 'characterInventoryPage', 'guestRegisterPage', 'tournamentPage', 'tournamentLeaguePage', 'castePage', 'courtPage', 'hierarchyPage', 'familyPage', 'familyTreePage', 'housePage', 'guildPage', 'biographyPage', 'bestiaryPage', 'questFilePage', 'artifactPage', 'recipePage']
    .forEach(flag => { if (page[flag]) next[flag] = true; });

  if (page.familyDirectoryPage) {
    next.familyDirectoryPage = true;
    next.familyDirectory = sanitizeFamilyDirectoryData(page.familyDirectory);
  }
  if (page.noticeBoardEmbedPage) {
    next.noticeBoardEmbedPage = true;
    next.noticeBoardId = sanitizeNoticeBoardEmbedId(page.noticeBoardId);
  }
  if (page.newspaperPage) {
    next.newspaperPage = true;
    next.newspaper = sanitizeArchiveNewspaperData(page.newspaper);
    next.enableComments = false;
  }

  if (Array.isArray(page.sessionCast) && page.sessionCast.length) {
    next.sessionCast = page.sessionCast.map(item => String(item || '').trim()).filter(Boolean);
  }
  const pageCastDetails = sanitizeModuleCastDetails(page.sessionCastDetails, next.sessionCast || []);
  if (pageCastDetails.length) {
    next.sessionCastDetails = pageCastDetails;
    if (!next.sessionCast?.length) next.sessionCast = pageCastDetails.map(item => item.id);
  }

  const stats = sanitizeStatsArray(page.stats);
  if (stats.length) next.stats = stats;

  const sceneBlocks = sanitizeSceneBlocks(page.sceneBlocks);
  if (sceneBlocks.length) next.sceneBlocks = sceneBlocks;

  const commentSequence = sanitizeCommentSequence(page.commentSequence);
  if (commentSequence.length) next.commentSequence = commentSequence;

  if (page.commentator && typeof page.commentator === 'object') {
    const commentator = {
      name: String(page.commentator.name || '').trim(),
      title: String(page.commentator.title || '').trim(),
      avatars: {}
    };
    Object.entries(page.commentator.avatars || {}).forEach(([mood, src]) => {
      const safeMood = String(mood || '').trim();
      const safeSrc = String(src || '').trim();
      if (safeMood && safeSrc) commentator.avatars[safeMood] = safeSrc;
    });
    if (commentator.name && Object.keys(commentator.avatars).length) {
      next.commentator = commentator;
      next.commentatorMood = String(page.commentatorMood || Object.keys(commentator.avatars)[0] || 'default').trim();
      next.commentText = String(page.commentText || '').trim();
    }
  }

  if (page.sessionPage) {
    if (page.sessionAnimatedBubbles === true) next.sessionAnimatedBubbles = true;
    if (page.sessionGuests?.length) {
      const guests = sanitizeModuleSessionGuests(page.sessionGuests);
      if (guests.length) next.sessionGuests = guests;
    }
    if (page.sessionLocation != null) next.sessionLocation = String(page.sessionLocation).trim();
    if (page.sessionPhase != null) next.sessionPhase = String(page.sessionPhase).trim();
    if (page.sessionParticipants != null) next.sessionParticipants = normalizeSessionStatusParticipants(page.sessionParticipants);
    if (['active', 'paused', 'ended'].includes(page.sessionStatus)) next.sessionStatus = page.sessionStatus;
    next.sessionIntro = String(page.sessionIntro || '').trim();
    next.sessionHint = String(page.sessionHint || '').trim();
    next.sessionEmptyTitle = String(page.sessionEmptyTitle || '').trim();
    next.sessionEmptyText = String(page.sessionEmptyText || '').trim();
    next.sessionDateAleria = sanitizeAleriaDate(page.sessionDateAleria);
  }

  if (page.wantedPage) {
    next.wantedBackground = String(page.wantedBackground || '').trim();
    const usedWantedIds = new Set();
    next.wanted = Array.isArray(page.wanted)
      ? page.wanted.map((item, index) => ({
          id: sanitizeModuleCardEntityId(item?.id, 'wanted', index, usedWantedIds),
          img: String(item?.img || '').trim(),
          name: String(item?.name || '').trim(),
          role: String(item?.role || '').trim(),
          status: String(item?.status || '').trim(),
          kopfgeld: String(item?.kopfgeld || '').trim(),
          letzter: String(item?.letzter || '').trim(),
          bekannt: String(item?.bekannt || '').trim(),
          egon: String(item?.egon || '').trim(),
          link: String(item?.link || '').trim(),
        })).filter(item => item.name || item.img)
      : [];
    const wantedLayout = sanitizeModuleCardLayoutBlocks(page.wantedLayout, next.wanted.map(item => item.id));
    if (wantedLayout.length) next.wantedLayout = wantedLayout;
  }

  if (page.profilePage) {
    next.profileBackground = String(page.profileBackground || '').trim();
    next.profileTitle = String(page.profileTitle || '').trim();
    const usedProfileIds = new Set();
    next.profiles = Array.isArray(page.profiles)
      ? page.profiles.map((profile, index) => ({
          id: sanitizeModuleCardEntityId(profile?.id, 'profile', index, usedProfileIds),
          img: String(profile?.img || '').trim(),
          name: String(profile?.name || '').trim(),
          role: String(profile?.role || '').trim(),
          banner: String(profile?.banner || '').trim(),
          stamp: String(profile?.stamp || '').trim(),
          note: String(profile?.note || '').trim(),
          fields: sanitizeStatsArray(profile?.fields),
        })).filter(profile => profile.name || profile.img)
      : [];
    const profileLayout = sanitizeModuleCardLayoutBlocks(page.profileLayout, next.profiles.map(profile => profile.id));
    if (profileLayout.length) next.profileLayout = profileLayout;
  }

  if (page.houseWarriorsPage) {
    next.houseWarriors = HouseWarriorsData.sanitize(page.houseWarriors);
  }

  if (page.tournamentPage) {
    next.tournament = sanitizeTournamentData(page.tournament);
  }

  if (page.tournamentLeaguePage) {
    next.tournamentLeague = sanitizeTournamentLeagueData(page.tournamentLeague);
  }

  if (page.castePage) {
    next.caste = sanitizeCasteData(page.caste);
  }

  if (page.courtPage) {
    next.court = sanitizeCourtData(page.court);
  }

  if (page.bountyFilePage) {
    next.bountyFile = sanitizeBountyFileData(page.bountyFile);
  }

  if (page.goodsTablePage) {
    next.goodsTable = sanitizeGoodsTableData(page.goodsTable);
  }

  if (page.tradeCatalogPage) {
    next.tradeCatalog = sanitizeTradeCatalogData(page.tradeCatalog);
  }

  if (page.mapTemplatePage) {
    next.mapTemplate = sanitizeMapTemplateData(page.mapTemplate);
  }

  if (page.guildServicesPage) {
    next.guildServicesPage = true;
    next.guildServices = sanitizeGuildServicesData(page.guildServices);
  }
  if (page.rankDirectoryPage) {
    next.rankDirectoryPage = true;
    next.rankDirectory = sanitizeRankDirectoryData(page.rankDirectory);
  }
  if (page.theatreProgramPage) {
    next.theatreProgramPage = true;
    next.theatreProgram = sanitizeTheatreProgramData(page.theatreProgram);
  }
  if (page.organizationNetworkPage) {
    next.organizationNetwork = sanitizeOrganizationNetworkData(page.organizationNetwork);
  }
  if (page.economyCalculationPage) {
    next.economyCalculation = AleriaEconomy.sanitizePageData(page.economyCalculation);
    next.enableComments = false;
  }

  if (page.languagePage) {
    next.language = sanitizeLanguageData(page.language);
  }

  if (page.nameListPage) {
    next.nameList = sanitizeNameListData(page.nameList);
  }

  if (page.scriptTablePage) {
    next.scriptTable = sanitizeScriptTableData(page.scriptTable);
  }

  if (page.landingPage) {
    next.landing = sanitizeLandingData(page.landing);
  }

  if (page.characterInventoryPage) {
    next.characterInventory = sanitizeCharacterInventoryData(page.characterInventory);
  }

  if (page.guestRegisterPage) {
    next.guestRegister = sanitizeGuestRegisterData(page.guestRegister);
  }

  if (page.hierarchyPage) {
    next.hierarchy = sanitizeHierarchyData(page.hierarchy);
  }

  if (page.familyPage) {
    next.family = sanitizeFamilyData(page.family);
  }

  if (page.familyTreePage) {
    next.familyTree = sanitizeFamilyTreeEmbedData(page.familyTree);
  }

  if (page.housePage) {
    next.house = sanitizeHouseData(page.house);
  }

  if (page.guildPage) {
    next.guild = sanitizeGuildData(page.guild);
  }

  if (page.biographyPage) {
    next.biography = sanitizeBiographyData(page.biography);
  }

  if (page.bestiaryPage) {
    next.bestiary = sanitizeBestiaryData(page.bestiary);
  }

  if (page.questFilePage) {
    next.questFile = sanitizeQuestFileData(page.questFile);
  }

  if (page.artifactPage) {
    next.artifact = sanitizeArtifactData(page.artifact);
  }

  if (page.recipePage) {
    next.recipe = sanitizeRecipeData(page.recipe);
  }

  return next;
}

function normalizeEntryForEditor(entry) {
  const source = typeof migrateModuleEntryContent === 'function'
    ? migrateModuleEntryContent(entry || {})
    : (entry || {});
  const clone = deepClone(source);
  const threadPattern = /^[\w.-]{1,160}::(?:session|page):[a-z0-9-]{1,64}$/i;
  const threadAliases = (Array.isArray(clone.commentThreadAliases) ? clone.commentThreadAliases : [])
    .filter(alias => typeof alias?.from === 'string' && typeof alias?.to === 'string'
      && threadPattern.test(alias.from) && threadPattern.test(alias.to))
    .slice(0, 100).map(alias => ({ from: alias.from, to: alias.to }));
  const pages = clone.multipage
    ? (clone.pages || []).filter(page => page && !page._commentsPage).map(page => sanitizeModulePage(page)).filter(Boolean)
    : [sanitizeModulePage({
        image: clone.image || '',
        pageTitle: clone.pageTitle || '',
        description: clone.description || '',
        enableComments: clone.enableComments,
        stats: clone.stats || [],
        commentator: clone.commentator || null,
        commentatorMood: clone.commentatorMood || '',
        commentText: clone.commentText || '',
        quote: clone.quote || '',
        quoteBy: clone.quoteBy || ''
      }, clone.title || '')].filter(Boolean);

  return {
    id: String(clone.id || '').trim(),
    title: String(clone.title || '').trim(),
    subtitle: String(clone.subtitle || '').trim(),
    type: String(clone.type || '').trim(),
    category: String(clone.category || '').trim(),
    ...(String(clone.economyPriceReview || '').trim() ? { economyPriceReview: String(clone.economyPriceReview).slice(0, 40) } : {}),
    ...(clone.economyCalculationDeferred === true ? { economyCalculationDeferred: true } : {}),
    ...(clone.zitteraaleRevision ? { zitteraaleRevision: String(clone.zitteraaleRevision) } : {}),
    ...(Number.isSafeInteger(clone.groupAdventureContentVersion) && clone.groupAdventureContentVersion > 0
      ? { groupAdventureContentVersion: clone.groupAdventureContentVersion } : {}),
    moduleWidth: clampModuleSizeValue(clone.moduleWidth, MODULE_SIZE_DEFAULT),
    moduleHeight: clampModuleSizeValue(clone.moduleHeight, MODULE_SIZE_DEFAULT),
    image: String(clone.image || (shouldUsePageImageAsEntryImage(pages) ? pages[0]?.image : '') || '').trim(),
    ...(String(clone.previewImage || '').trim() ? { previewImage: String(clone.previewImage).trim() } : {}),
    stamp: String(clone.stamp || '').trim(),
    icon: String(clone.icon || '').trim(),
    symbol: String(clone.symbol || '').trim(),
    locked: !!clone.locked,
    appendCommentsPage: false,
    enablePageComments: !!clone.enablePageComments,
    sessionCast: getModuleCastIdsFromSource(clone),
    sessionCastDetails: getModuleCastDetailsFromSource(clone),
    ...(threadAliases.length ? { commentThreadAliases: threadAliases } : {}),
    pages: pages.length ? pages : [sanitizeModulePage({ pageTitle: 'I. — Neue Seite', description: '' })],
  };
}

function sanitizeModuleEntry(entry) {
  const normalized = normalizeEntryForEditor(entry);
  normalized.schemaVersion = Number(entry?.schemaVersion) || MODULE_ENTRY_SCHEMA_VERSION;
  normalized.id = normalized.id || slugify(normalized.title || 'modul');
  normalized.image = normalized.image || (shouldUsePageImageAsEntryImage(normalized.pages) ? normalized.pages[0]?.image : null) || null;
  normalized.symbol = normalized.symbol || null;
  normalized.multipage = true;
  return normalized;
}

function formatStatsTextarea(stats) {
  return sanitizeStatsArray(stats).map(([label, value]) => `${label} | ${value}`).join('\n');
}

function parseStatsTextarea(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const parts = line.split('|');
      if (parts.length === 1) return [parts[0].trim(), ''];
      return [parts.shift().trim(), parts.join('|').trim()];
    })
    .filter(([label, value]) => label || value);
}
