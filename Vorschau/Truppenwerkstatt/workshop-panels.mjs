import { bindPlacementDrag } from '../shared/placement-drag.mjs';
import { mountCandidates } from './candidate-panel.mjs';
import { refreshInspectorLabels, showInspector } from './role-editor.mjs';
import { assignBadge, postById, roleOf, postNames } from './formation.mjs';

export function mountPanels(root, { active, selection, change, dialogs, notify, connect }) {
  const inspector = root.querySelector('[data-role=inspector]');
  const scrim = root.querySelector('.scrim');
  const compact = matchMedia('(max-width: 1090px)');
  const panel = name => root.querySelector('.panel.' + name);
  function close() {
    scrim.hidden = true;
    for (const aside of root.querySelectorAll('.panel')) aside.classList.remove('open');
  }
  function show(name) {
    close();
    if (compact.matches) {
      scrim.hidden = false;
      panel(name).classList.add('open');
      panel(name).querySelector('button').focus();
    }
  }
  compact.addEventListener('change', close);

  function assign(person, id = selection()) {
    const target = postById(active(), id);
    if (!target) { notify('Wähle zuerst einen Posten.'); return false; }
    if (!person || target.person?.id === person.id) return false;
    const previous = active().posts.find(p => p.person?.id === person.id);
    function apply() {
      change(draft => {
        if (previous) postById(draft, previous.id).person = null;
        postById(draft, id).person = { id: person.id, name: person.name, portrait: person.portrait || '' };
        return id;
      });
      close();
      notify(person.name + ' · ' + roleOf(active(), postById(active(), id)).title);
    }
    if (!previous && !target.person) { apply(); return true; }
    const names = postNames(active());
    const from = previous ? ` Der bisherige Posten „${names.get(previous.id)}“ wird frei.` : '';
    const swap = target.person ? ` ${target.person.name} wird abgelöst.` : '';
    dialogs.confirm('Besetzung ändern?', `${person.name} übernimmt „${roleOf(active(), target).title}“.${from}${swap}`, 'Besetzen', apply);
    return false;
  }

  const candidates = mountCandidates(root.querySelector('[data-role=people]'), {
    onAssign: assign, getFormation: active, getSelection: selection
  });
  bindPlacementDrag({
    root, sourceSelector: '[data-candidate-id]', targetSelector: '[data-post-id]',
    ghostClass: 'figure-ghost', canStart: () => !compact.matches,
    onDrop: (source, target) => assign(candidates.getPerson(source.dataset.candidateId), target.dataset.postId)
  });
  inspector.addEventListener('submit', event => { event.preventDefault(); inspector.ownerDocument.activeElement.blur(); });
  inspector.addEventListener('change', ({ target }) => {
    const id = target.form.dataset.current;
    if (target.name === 'parentId') { connect(id, target.value); return; }
    if (target.name === 'icon') { change(d => assignBadge(d, id, target.value, false)); return; }
    if (!['title', 'rank', 'division', 'description', 'requirements'].includes(target.name)) return;
    const value = target.value.trim(), original = roleOf(active(), postById(active(), id))[target.name];
    target.value = value;
    if (target.name === 'title' && !value) {
      target.value = original;
      notify('Der Rollenname darf nicht leer sein.');
      return;
    }
    if (original !== value) change(draft => {
      roleOf(draft, postById(draft, id))[target.name] = value;
    }, 'field');
    if (target.name === 'title' && original !== value) refreshInspectorLabels(target.form, active());
  });
  return {
    close,
    roster() { show('people'); candidates.focusSearch(); },
    inspect(leader = false) {
      show('office');
      if (leader) inspector.querySelector('[name=parentId]')?.focus();
    },
    update(editing = false) {
      candidates.update(editing);
      if (!editing) showInspector(inspector, active(), selection());
    }
  };
}
