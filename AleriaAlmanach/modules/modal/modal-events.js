// Modal overlay and keyboard navigation events.
document.getElementById('modal-overlay')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) closeModal();
});

// The same rendered pages also appear in editor and comment previews.
// Limit failed-image handling to their own illustrations, leaving source records intact.
for (const id of ['modal-overlay', 'module-editor-overlay', 'module-insert-profile-overlay', 'module-insert-form-overlay']) {
  document.getElementById(id)?.addEventListener('error', event => {
    const image = event.target;
    if (!image?.matches?.('img') || image.hasAttribute('data-module-fallback')) return;
    if (image.matches('.modal-img-col > img, .session-art-col > img')) {
      // Keep the authored URL. A different illustration would misidentify this scene.
      const column = image.parentElement;
      column.classList.add('module-art-unavailable');
      image.addEventListener('load', () => column.classList.remove('module-art-unavailable'), { once: true });
      return;
    }
    if (!image.matches('.wanted-card img, .profile-card > img, .scene-bubble > img')) return;
    image.dataset.moduleFallback = 'portrait';
    image.src = new URL('./public/assets/archive-handbook/werkzeuge/people-v1.webp', document.baseURI).href;
  }, true);
}

document.addEventListener('click', event => {
  if (!event.target?.closest?.('[data-modal-menu]')) closeModalNavigationMenu();
  const trigger = event.target?.closest?.('[data-modal-action]');
  if (!trigger || !trigger.closest('#modal-overlay')) return;
  const action = trigger.dataset.modalAction;
  if (![
    'close',
    'jump-page',
    'flip-page',
    'save-inline-edit',
    'cancel-inline-edit',
    'move-inline-page',
    'remove-inline-page',
    'export-current-module',
    'export-current-biography',
    'export-current-comment-thread',
    'import-current-comment-thread',
    'rescue-current-comment-thread',
    'open-module-editor-current',
    'toggle-focus-mode'
  ].includes(action)) return;
  event.preventDefault();
  closeModalNavigationMenu({ restoreFocus: true });

  if (action === 'close') {
    closeModal();
    return;
  }
  if (action === 'jump-page') {
    jumpToPage(Number(trigger.dataset.pageIndex) || 0);
    return;
  }
  if (action === 'flip-page') {
    flipPage(Number(trigger.dataset.direction) || 0);
    return;
  }
  if (action === 'save-inline-edit') {
    saveInlineModuleEdit();
    return;
  }
  if (action === 'cancel-inline-edit') {
    cancelInlineModuleEdit();
    return;
  }
  if (action === 'move-inline-page') {
    moveInlineCurrentPage(Number(trigger.dataset.direction) || 0);
    return;
  }
  if (action === 'remove-inline-page') {
    removeInlineCurrentPage();
    return;
  }
  if (action === 'export-current-module') {
    exportCurrentModule();
    return;
  }
  if (action === 'export-current-biography') {
    exportCurrentModuleBiography();
    return;
  }
  if (action === 'export-current-comment-thread') {
    exportCurrentCommentThreadFromModal();
    return;
  }
  if (action === 'import-current-comment-thread') {
    importCurrentCommentThreadFromModal();
    return;
  }
  if (action === 'rescue-current-comment-thread') {
    rescueCurrentCommentThreadFromFirebaseModal();
    return;
  }
  if (action === 'open-module-editor-current') {
    openModuleEditorForCurrent();
    return;
  }
  if (action === 'toggle-focus-mode') {
    toggleSessionFocusMode(trigger);
  }
});

document.addEventListener('change', event => {
  const field = event.target;
  if (!field?.closest?.('#modal-overlay')) return;
  const action = field.dataset?.modalAction;

  if (action === 'filter-scene-speaker') {
    const selected = String(field.value || '');
    const textCol = field.closest('.modal-text-col') || document.getElementById('modal-text-col-el');
    textCol?.querySelectorAll?.('.scene-bubble[data-scene-speaker]').forEach(bubble => {
      bubble.hidden = !!selected && bubble.dataset.sceneSpeaker !== selected;
    });
    return;
  }

  if (action === 'add-inline-page' && field.value) {
    addInlinePage(field.value);
    field.value = '';
    return;
  }
  if (action === 'apply-inline-template') {
    applyInlineModuleTemplate(field);
  }
});

function isModalKeyboardBlocked() {
  if (typeof isCommentFormOpen === 'function' && isCommentFormOpen()) return true;
  return !!(
    document.getElementById('edit-comment-overlay')?.classList.contains('active') ||
    document.getElementById('delete-confirm-overlay')?.classList.contains('active') ||
    document.getElementById('char-profile-overlay')?.classList.contains('active') ||
    document.getElementById('module-editor-overlay')?.classList.contains('active') ||
    document.getElementById('crop-overlay')?.classList.contains('active')
  );
}

function isModalTypingTarget(target) {
  return !!target && (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

document.addEventListener('keydown', event => {
  const overlay = document.getElementById('modal-overlay');
  const isModalOpen = !!currentEntry && overlay?.classList.contains('active');
  if (event.defaultPrevented || !isModalOpen || isModalKeyboardBlocked()) return;

  if (event.key === 'Escape') {
    if (closeModalNavigationMenu({ restoreFocus: true })) {
      event.preventDefault();
      return;
    }
    closeModal();
    return;
  }

  if (isModalTypingTarget(event.target) || event.target?.closest?.('[data-modal-menu], [role="separator"]')) return;
  if (event.target?.matches?.('.session-art-gallery [data-portrait-tab]') && ['ArrowRight', 'ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    const tab = event.target;
    const next = event.key === 'ArrowRight'
      ? tab.nextElementSibling || tab.parentElement.firstElementChild
      : tab.previousElementSibling || tab.parentElement.lastElementChild;
    next.focus();
    next.click();
    return;
  }
  if (event.key === 'ArrowRight') flipPage(1);
  if (event.key === 'ArrowLeft') flipPage(-1);
});
