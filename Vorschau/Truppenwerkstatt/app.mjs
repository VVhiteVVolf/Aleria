import { arrangeRows } from './row-layout.mjs';
import { commitCardDrop } from './card-drop.mjs';
import { openBook } from './draft-book.mjs';
import { draftActions, freshTemplate } from './draft-actions.mjs';
import { addPosts, attach, compactView, postById, refreshBranches, removePost, roleOf, splitRole, align } from './formation.mjs';
import { bindBadgeControls } from './badge-controls.mjs';
import { branches, descendants, foldAll, reveal, setFolded, visibleChildren } from './formation-layout.mjs';
import { createDialogs } from './workshop-dialogs.mjs';
import { mountChart } from './chart.mjs';
import { mountPanels } from './workshop-panels.mjs';

const root = document.querySelector('[data-workshop]');
const field = key => root.querySelector(`[data-role="${key}"]`);
const dialog = root.querySelector('dialog[aria-labelledby=dialog-title]'), dialogs = createDialogs(dialog);
const notice = root.querySelector('.notice');
let timer;
function notify(text) {
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { notice.hidden = true; }, 4000);
}
function error(text) {
  if (dialog.open) dialogs.error(text);
  else notify(text);
}

async function start() {
  let storage;
  try { storage = window.localStorage; } catch { /* The book offers file export without storage access. */ }
  const book = openBook(storage, await freshTemplate('arians-schiff'));
  const active = book.active;
  let selected = '';
  const current = draft => postById(draft, selected);
  const chart = mountChart(root, {
    formation: active, connect, notify,
    inspectLeader(id) { selected = id; render(); panels.inspect(true); },
    dropCard: (id, drop) => change(d => commitCardDrop(d, id, drop), 'keepVisible')
  });
  const panels = mountPanels(root, { active, selection: () => selected, change, dialogs, notify, connect });
  bindBadgeControls(root, { active, change });
  function render(mode) {
    const draft = active(), status = book.status();
    const total = draft.posts.length, occupied = draft.posts.filter(p => p.person).length;
    field('name').textContent = draft.name;
    field('counts').textContent = `${total} Posten · ${occupied} besetzt · ${total - occupied} frei`;
    field('saved').textContent = status.message;
    field('saved').classList.toggle('warning', status.message !== 'Lokal gespeichert');
    root.querySelector('[data-action=undo]').disabled = !status.canUndo;
    root.querySelector('[data-action=redo]').disabled = !status.canRedo;
    if (mode === 'field') chart.refreshRole(roleOf(draft, current(draft)));
    else chart.render(draft, selected);
    panels.update(mode === 'field');
    if (mode === 'center') chart.center();
    if (mode === 'initial') chart.fit(true);
    if (mode === 'keepVisible') chart.keepVisible();
    if (mode === 'history') chart.restoreSelection();
  }
  function reset() {
    selected = active().posts.find(p => !p.parentId)?.id || '';
    panels.close();
    render('initial');
  }
  function change(edit, mode) {
    selected = book.change(edit, selected);
    render(mode);
  }
  function connect(id, parentId) {
    if (postById(active(), id)?.parentId === parentId) return;
    try {
      change(d => {
        d.manual = true;
        attach(d, id, parentId);
        return id;
      });
    }
    catch (reason) { notify(reason.message); }
  }
  function history(back) {
    selected = book.travel(back, selected);
    render('history');
  }
  const role = repeat => dialogs.role(active(), selected, repeat, data => {
    change(d => addPosts(d, data), 'center');
    panels.close();
  });
  const actions = {
    ...draftActions({ file: field('file'), book, dialogs, change, reset, error }),
    cancel: dialogs.close, 'close-panel': panels.close, inspect: () => panels.inspect(),
    roster: panels.roster, assign: panels.roster,
    undo: () => history(true), redo: () => history(false),
    in: () => chart.zoom(1), out: () => chart.zoom(-1), scale: () => chart.zoom(0),
    center: () => chart.center(), fit: () => chart.fit(),
    rows: () => dialogs.rows(active(), (pattern, allPosts) => {
      change(d => arrangeRows(d, pattern, allPosts));
      field('snap').checked = true;
      field('branch').checked = false;
      chart.fit();
    }),
    vertical: () => change(d => align(d, 'vertical'), 'initial'),
    horizontal: () => change(d => align(d, 'horizontal'), 'initial'),
    select(id) { selected = id; render(); if (!chart.readCard()) panels.inspect(); },
    compact() {
      change(d => compactView(d, selected));
      chart.fit();
    },
    add: () => role(false), repeat: () => role(true),
    find: () => dialogs.find(active()),
    findPost(id) {
      dialogs.close();
      panels.close();
      const p = postById(active(), id);
      if (descendants(branches(active().posts), '', true).includes(p)) {
        selected = id; render('center');
      } else change(d => { reveal(d.posts, id); refreshBranches(d); return id; }, 'center');
    },
    fold(id) {
      change(d => {
        const p = postById(d, id);
        const children = branches(d.posts).get(id);
        setFolded(p, children, visibleChildren(p, children).length === children.length);
        refreshBranches(d);
        return id;
      }, active().manual ? '' : 'center');
    },
    expand() {
      const fold = descendants(branches(active().posts), '', true).length === active().posts.length;
      change(d => {
        foldAll(d.posts, fold);
        refreshBranches(d);
        return fold ? d.posts.find(p => !p.parentId)?.id || '' : selected;
      }, 'initial');
    },
    free: () => change(d => { current(d).person = null; }),
    split: () => change(d => { splitRole(d, current(d)); }),
    remove() {
      dialogs.confirm('Posten entfernen?', `„${roleOf(active(), current(active())).title}“ wird entfernt. Direkt unterstellte Posten rücken eine Ebene auf.`,
        'Entfernen', () => { change(d => removePost(d, selected), 'initial'); panels.close(); });
    }
  };
  root.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const attr = button.dataset;
    const key = attr.action || ['template', 'openDraft', 'copyDraft', 'deleteDraft', 'findPost'].find(k => k in attr);
    if (!Object.hasOwn(actions, key)) return;
    try { await actions[key](attr[key] || button.closest('[data-post-id]')?.dataset.postId); }
    catch (reason) { error(reason.message); }
  });
  document.addEventListener('keydown', event => {
    if (root.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') panels.close();
    if (!(event.metaKey || event.ctrlKey) || event.target.closest('input,select,textarea')) return;
    const key = event.key.toLowerCase();
    if (['z', 'y'].includes(key)) {
      event.preventDefault();
      history(key === 'z' && !event.shiftKey);
    }
  });
  reset();
}

start().catch(reason => {
  field('name').textContent = 'Werkstatt konnte nicht geladen werden';
  field('counts').textContent = reason.message;
});
