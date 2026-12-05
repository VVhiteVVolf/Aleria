import { createRelationshipMatrixModel } from './relationship-matrix-model.js';
import { renderRelationshipMatrix } from './relationship-matrix-renderer.js';

const sectionsSelector = '[data-matrix-section-id]';
const groupsSelector = '[data-matrix-partnership-id]';
const peopleSelector = '[data-matrix-person-id]';

function findByData(container, selector, key, value) {
  return container && value ? [...container.querySelectorAll(selector)].find(element => element.dataset[key] === value) : null;
}

export function createRelationshipMatrixDialog(documentRef = document, options = {}) {
  const { openLinkedFamily, ...modelOptions } = options;
  const dialog = documentRef.getElementById('relationship-matrix-dialog');
  const content = dialog?.querySelector('[data-matrix-content]');
  const count = dialog?.querySelector('[data-matrix-count]');
  const resetButton = dialog?.querySelector('[data-matrix-action="reset"]');
  const backButton = dialog?.querySelector('[data-matrix-action="back"]');
  let model = null;
  let initialPersonId = '';
  let currentPersonId = '';
  let currentMatrix = null;
  let history = [];
  let restoreOpenerFocus = null;

  function render(personId, previousView = null) {
    if (!content || !model?.hasPerson(personId)) return false;
    const matrix = model.forPerson(personId);
    currentMatrix = matrix;
    currentPersonId = personId;
    if (count) {
      count.textContent = `${matrix.relationshipCount} ${matrix.relationshipCount === 1 ? 'Person' : 'Personen'} im Geflecht`;
    }
    if (resetButton) resetButton.hidden = personId === initialPersonId;
    if (backButton) backButton.hidden = history.length === 0;
    content.innerHTML = renderRelationshipMatrix(matrix, { showFamilyLinks: Boolean(openLinkedFamily) });
    if (previousView) {
      for (const section of content.querySelectorAll(sectionsSelector)) {
        if ('open' in section) section.open = previousView.openSections.includes(section.dataset.matrixSectionId);
      }
    }
    content.scrollTop = previousView?.scrollTop || 0;
    return true;
  }

  function rememberView(trigger) {
    return {
      personId: currentPersonId,
      scrollTop: content.scrollTop,
      clickedPersonId: trigger.dataset.matrixPersonId,
      sectionId: trigger.closest(sectionsSelector)?.dataset.matrixSectionId,
      partnershipId: trigger.closest(groupsSelector)?.dataset.matrixPartnershipId,
      openSections: [...content.querySelectorAll(sectionsSelector)]
        .filter(section => section.open).map(section => section.dataset.matrixSectionId)
    };
  }

  function focusPersonHeading() {
    content.querySelector('.relationship-matrix-focus h3')?.focus({ preventScroll: true });
  }

  function goBack() {
    const previous = history.pop();
    if (!previous || !render(previous.personId, previous)) return;
    const section = findByData(content, sectionsSelector, 'matrixSectionId', previous.sectionId) || content;
    const group = findByData(section, groupsSelector, 'matrixPartnershipId', previous.partnershipId) || section;
    const trigger = findByData(group, peopleSelector, 'matrixPersonId', previous.clickedPersonId);
    if (trigger) trigger.focus({ preventScroll: true });
    else focusPersonHeading();
  }

  function jumpTo(sectionId) {
    const section = findByData(content, sectionsSelector, 'matrixSectionId', sectionId);
    if (!section) return;
    if ('open' in section) section.open = true;
    section.scrollIntoView({ block: 'start', inline: 'nearest' });
    section.querySelector('summary')?.focus({ preventScroll: true });
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  async function followFamilyLink(button) {
    const matrix = currentMatrix;
    const groupId = button.closest(groupsSelector)?.dataset.matrixPartnershipId;
    const group = matrix?.partnerships.groups.find(entry => entry.partnership.id === groupId);
    if (!group || !openLinkedFamily || button.disabled) return;
    button.disabled = true;
    try {
      await openLinkedFamily({
        family: matrix.family,
        partnership: group.partnership,
        personId: matrix.focusPerson.id,
        isCurrent: () => dialog.open && button.isConnected
      });
    } finally {
      button.disabled = false;
    }
  }

  dialog?.addEventListener('click', event => {
    if (event.target === dialog) {
      close();
      return;
    }
    const familyLink = event.target.closest('[data-matrix-family-link]');
    if (familyLink) {
      void followFamilyLink(familyLink);
      return;
    }
    const actionTarget = event.target.closest('[data-matrix-action]');
    if (actionTarget?.dataset.matrixAction === 'close') {
      close();
      return;
    }
    if (actionTarget?.dataset.matrixAction === 'reset') {
      history = [];
      if (render(initialPersonId)) focusPersonHeading();
      return;
    }
    if (actionTarget?.dataset.matrixAction === 'back') {
      goBack();
      return;
    }
    const jump = event.target.closest('[data-matrix-jump-to]')?.dataset.matrixJumpTo;
    if (jump) {
      jumpTo(jump);
      return;
    }
    const personTarget = event.target.closest(peopleSelector);
    const personId = personTarget?.dataset.matrixPersonId;
    if (personId && personId !== currentPersonId && model?.hasPerson(personId)) {
      history.push(rememberView(personTarget));
      if (render(personId)) focusPersonHeading();
    }
  });

  content?.addEventListener('error', event => {
    const fallback = event.target.dataset?.matrixPortraitFallback;
    if (!fallback) return;
    delete event.target.dataset.matrixPortraitFallback;
    event.target.src = fallback;
  }, true);

  dialog?.addEventListener('close', () => {
    if (dialog.open) return;
    model = null;
    currentMatrix = null;
    history = [];
    const restoreFocus = restoreOpenerFocus;
    restoreOpenerFocus = null;
    restoreFocus?.();
  });

  return Object.freeze({
    open(nextFamily, personId, partnershipId = '', { restoreFocus } = {}) {
      if (!dialog || !content) return false;
      const nextModel = createRelationshipMatrixModel(nextFamily, modelOptions);
      if (!nextModel.hasPerson(personId)) return false;
      model = nextModel;
      initialPersonId = personId;
      history = [];
      restoreOpenerFocus = restoreFocus;
      render(personId);
      if (!dialog.open) dialog.showModal();
      if (partnershipId) {
        const group = findByData(content, groupsSelector, 'matrixPartnershipId', partnershipId);
        if (group) {
          const section = group.closest('details');
          if (section) section.open = true;
          group.classList.add('is-selected');
          group.scrollIntoView({ block: 'nearest' });
        }
      }
      return true;
    },
    close
  });
}
