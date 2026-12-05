import { resolveCanonicalFamilyId, RETIRED_FAMILY_IDS } from '../family-registry/family-id-aliases.js';
import { createFamilyEditLink } from '../../services/family-links.js';

const draftDate = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

function describeDraft(draft, currentId) {
  const { family } = draft;
  const { id, title } = family.document;
  const canonicalId = resolveCanonicalFamilyId(id);
  if (!canonicalId || RETIRED_FAMILY_IDS.includes(canonicalId)) return null;

  return {
    id,
    title,
    current: id === currentId,
    opensDirectly: id === canonicalId,
    changed: draft.dirty,
    updated: Date.parse(draft.updatedAt) || 0,
    personCount: family.persons.length,
    firstPersonName: family.persons[0]?.name
  };
}

function createDraftItem(documentRef, draft, sameTitle) {
  const item = documentRef.createElement('li');
  const title = documentRef.createElement(draft.current || !draft.opensDirectly ? 'strong' : 'a');
  title.className = 'local-drafts__title';
  title.textContent = draft.title;
  if (title.tagName === 'A') title.href = createFamilyEditLink(draft.id);

  const metadata = documentRef.createElement('small');
  metadata.className = 'local-drafts__details';
  const count = `${draft.personCount} ${draft.personCount === 1 ? 'Person' : 'Personen'}`;
  const status = draft.changed ? 'Lokale Änderungen' : 'Lokal gespeichert';
  const details = [count, status];
  if (sameTitle && draft.opensDirectly) details.unshift(draft.firstPersonName || draft.id);
  if (draft.updated) details.push(draftDate.format(draft.updated));
  if (!draft.opensDirectly) details.push(`Frühere Kennung (${draft.id})`);
  metadata.textContent = details.join(' · ');
  item.append(title, metadata);

  if (draft.current) {
    const current = documentRef.createElement('span');
    current.className = 'local-drafts__current';
    current.textContent = 'Geöffnet';
    item.append(current);
  }
  return item;
}

export function createLocalDraftBrowser({ documentRef, listLocalDrafts }) {
  const dialog = documentRef.getElementById('local-drafts-dialog');
  const list = dialog.querySelector('[data-local-draft-list]');
  const empty = dialog.querySelector('[data-local-draft-empty]');

  function open(currentFamilyId, opener) {
    const drafts = listLocalDrafts()
      .map(draft => describeDraft(draft, currentFamilyId))
      .filter(Boolean)
      .sort((first, second) => Number(second.current) - Number(first.current)
        || second.updated - first.updated
        || first.title.localeCompare(second.title, 'de'));

    const titleCounts = new Map();
    for (const draft of drafts) {
      titleCounts.set(draft.title, (titleCounts.get(draft.title) || 0) + 1);
    }
    list.replaceChildren(...drafts.map(draft => createDraftItem(documentRef, draft, titleCounts.get(draft.title) > 1)));
    list.hidden = !drafts.length;
    empty.hidden = Boolean(drafts.length);
    dialog.showModal();
    const focusTarget = opener?.closest('[data-toolbar-menu]')?.querySelector('summary') || opener;
    dialog.addEventListener('close', () => focusTarget?.focus(), { once: true });
  }

  return Object.freeze({ open });
}
