import { mountReadingControls } from '../../../shared/handbook/navigation/reading-controls.mjs';
import { archiveURL, readArchiveRoute } from './archive-route.js';
import { openArchiveDestination } from './archive-entry-links.js';

const readers = {
  book: { id: 'modal-overlay', close: () => closeModal() },
  market: { id: 'item-register-overlay', toolbar: '.ir-header-actions', close: () => window.AleriaItemRegister.close() },
  archive: { id: 'character-archive-overlay', toolbar: '.character-archive-head-actions', close: () => window.AleriaCharacterArchive.close() }
};

function currentLocation(reader) {
  return archiveURL(new URL(location.href), {
    tab: _activeTab, path: getActiveArchivePath(), group: _activeCharTab, subgroup: _activeCharSubtab,
    reader, entry: currentEntry?.id, pageIndex: currentPage
  });
}

function mountReaderControls(name) {
  const config = readers[name];
  if (!config?.toolbar) return;
  const tools = document.getElementById(config.id)?.querySelector(config.toolbar);
  mountReadingControls(tools, { compact: true, arrowsOnly: true });
}

function mountArchiveHistory() {
  let reader = readArchiveRoute(new URL(location.href)).reader;
  // A direct link into an open reader has no underlying index to traverse to.
  let position = history.state?.aleriaArchive || { index: 0, depth: reader ? null : 0 };
  let revision = 0;
  let applying = false;
  let reverting = false;

  function write(url, push) {
    if (push) {
      const depth = position.depth === null ? null : position.depth + 1;
      position = { index: position.index + 1, depth: reader ? depth : 0 };
    }
    history[push ? 'pushState' : 'replaceState']({ ...history.state, aleriaArchive: position }, '', url);
    window.dispatchEvent(new Event('almanach:history-written'));
  }

  function record(next = '') {
    if (applying || reverting) return;
    if (next === 'book' && (!currentEntry?.id || !findCurrentSectionByEntryId(currentEntry.id))) return;
    const url = currentLocation(next);
    if (url.href === location.href) return;
    reader = next;
    write(url, true);
  }

  function readerChanged({ detail }) {
    const { name, open } = detail;
    if (open) mountReaderControls(name);
    if (applying || reverting) return;
    if (open) {
      if (!reader || reader === name) record(name);
    } else if (reader === name) {
      // Closing a book leaves all its visited pages available in Forward.
      reader = '';
      if (position.depth > 0) history.go(-position.depth);
      else {
        position = { ...position, depth: 0 };
        write(currentLocation(''), false);
      }
    }
  }

  async function restore(initial = false) {
    const token = ++revision;
    const url = new URL(location.href);
    const next = readArchiveRoute(url).reader;
    applying = true;
    try {
      if (reader && reader !== next && document.getElementById(readers[reader].id)?.classList.contains('active')) {
        readers[reader].close();
      }
      reader = next;
      await openArchiveDestination(url, () => token === revision, { initial });
      if (token !== revision) return;
      if (reader === 'book' && !currentEntry) reader = '';
      if (initial) mountReaderControls(reader);
    } catch (error) {
      if (token === revision) showAppStatus(error.message, 'error');
    } finally {
      if (token === revision) applying = false;
    }
  }

  function traverse(event) {
    if (reverting) { reverting = false; return; }
    const target = event.state?.aleriaArchive;
    const top = getTopActiveDialog();
    // A nested form owns its close/save decision. Never remove its underlying page.
    if (target && (top && top.id !== readers[reader]?.id || _inlineModuleEdit?.active)) {
      const distance = position.index - target.index;
      if (distance) {
        reverting = true;
        history.go(distance);
        showAppStatus('Bitte schließe zuerst das offene Bearbeitungsfenster.', 'info');
      }
      return;
    }
    position = target || { index: 0, depth: 0 };
    void restore();
  }

  mountReadingControls(document.querySelector('[data-almanach-history]'), {
    compact: true,
    home() {
      setArchiveSearch('', { render: false });
      switchTab('Alle', { resetPath: true, render: true });
      window.scrollTo({ top: 0 });
    }
  });
  window.addEventListener('almanach:archive-moved', () => { if (!reader) record(); });
  window.addEventListener('almanach:reader-changed', readerChanged);
  document.getElementById('modal-body').addEventListener('toggle', event => {
    if (reader !== 'book' || !event.target.matches('[data-modal-menu][open]') || _inlineModuleEdit?.active) return;
    mountReadingControls(event.target.querySelector('.modal-menu-panel'), { arrowsOnly: true });
  }, true);
  window.addEventListener('popstate', traverse);
  write(location.href, false);
  void restore(true);
}

window.addEventListener('almanach:app-ready', mountArchiveHistory, { once: true });
