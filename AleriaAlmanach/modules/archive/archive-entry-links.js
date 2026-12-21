import { readArchiveRoute } from './archive-route.js';

function resolveBookDestination(route, threadId) {
  const { entry: id, pageIndex } = route;
  const destination = threadId && parseCommentThreadLocation(threadId).baseEntryId === id
    ? findCommentThreadDestination(threadId, getValidSections()) : null;
  if (destination) {
    return { id: destination.entry.id, pageIndex: destination.pageIndex, revealRegister: true };
  }
  const found = threadId ? findCurrentSectionByEntryId(id) : null;
  const index = found?.entry ? getPages(found.entry).findIndex((page, i) =>
    (getCommentThreadForPage(page, found.entry, i) || getInlineCommentThreadForPage(page, found.entry, i))?.threadId === threadId) : -1;
  return { id, pageIndex: index >= 0 ? index : pageIndex, revealRegister: !route.tab };
}

function resolveArchiveTab(tab) {
  if (['Alle', 'Charaktere', 'Kreaturen'].includes(tab)
    || AleriaArchiveRegisterSplit.isLegacyTab(tab) || AleriaArchiveRegisterSplit.isDisplayTab(tab)) return tab;
  return tab && getArchiveDisplaySections().some(section => (section.tab || section.key) === tab) ? tab : 'Alle';
}

async function restoreCharacterGroup({ group, subgroup }, isCurrent) {
  if (!group || group.length > 80) {
    if (_activeCharTab !== 'Alle') selectCharacterTab('Alle');
    return;
  }
  await AleriaCharacterDirectory.load();
  if (!isCurrent() || _activeTab !== 'Charaktere') return;
  if (!_charTabs.includes(group) && group !== CHARACTER_ARCHIVE_TAB) {
    showAppStatus('Diese Figurengruppe wurde nicht gefunden.', 'info');
    return;
  }
  selectCharacterTab(group);
  if (subgroup && getCharacterSubtabs(group).includes(subgroup)) selectCharacterSubtab(subgroup);
}

async function openProfile(parameters, isCurrent) {
  const characterId = parameters.get('character'), creatureId = parameters.get('creature');
  if (characterId && /^[\w:.-]{1,180}$/.test(characterId)) {
    await loadCharacters();
    if (!isCurrent()) return;
    const character = getCharacterById(characterId);
    if (character) openCharProfile(character.id, parameters.get('view') === 'biography' ? 'biography' : 'info');
    else showAppStatus('Diese Figur wurde nicht gefunden.', 'info');
  }
  if (creatureId && /^[\w:.-]{1,180}$/.test(creatureId)) {
    await window.AleriaCreatures.reload();
    if (!isCurrent()) return;
    if (window.AleriaCreatures.getById(creatureId)) window.AleriaCreatures.open(creatureId);
    else showAppStatus('Diese Kreatur wurde nicht gefunden.', 'info');
  }
}

async function restoreRegister(route, isCurrent) {
  const tab = route.group ? 'Charaktere' : resolveArchiveTab(route.tab);
  const path = decodeArchivePathData(route.path);
  if (_activeTab !== tab || !archivePathsEqual(getActiveArchivePath(tab), path)) {
    switchTab(tab, { path });
  }
  if (tab === 'Charaktere') await restoreCharacterGroup(route, isCurrent);
}

// Initial links and native history traversal must resolve the same register, folder and page.
export async function openArchiveDestination(url, isCurrent, { initial = false } = {}) {
  const route = readArchiveRoute(url);
  const book = route.reader === 'book' ? resolveBookDestination(route, url.searchParams.get('thread')) : null;
  // A direct scene link only names a thread. Preserve the register revealed on first open.
  const sameBook = book && currentEntry?.id === book.id;
  if (!sameBook || route.tab || route.path || route.group) {
    await restoreRegister(route, isCurrent);
    if (!isCurrent()) return;
  }
  if (book) {
    if (sameBook) jumpToPage(book.pageIndex);
    else openArchiveEntryById(book.id, { pageIndex: book.pageIndex, revealRegister: book.revealRegister });
  } else if (route.reader === 'archive') {
    void window.AleriaCharacterArchive.open();
  } else if (initial && !route.reader) {
    await openProfile(url.searchParams, isCurrent);
  }
  // The market already owns #markt and #laender-ruestungen-waffen via hashchange.
}
