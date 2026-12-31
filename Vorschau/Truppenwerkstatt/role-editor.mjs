import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { badgePath, postBadge, postById, postNames, roleOf } from './formation.mjs';
import { badgeButton, updateBadgeHint } from './badge-controls.mjs';
import { badgeName, badgePalettes } from './badge-catalog.mjs';
import { subtreeIds } from './formation-layout.mjs';

const choice = (value, label, active) =>
  `<option value="${e(value)}"${value === active ? ' selected' : ''}>${e(label)}</option>`;

function leaders(formation, selected, editing = false) {
  const forbidden = editing ? subtreeIds(formation.posts, selected) : new Set();
  const current = editing ? postById(formation, selected).parentId : selected;
  return `<label>Unterstellt
    <select name="parentId">${choice('', 'Eigenständig · ohne Führung', current)}
      ${[...postNames(formation)].filter(([id]) => !forbidden.has(id)).map(([id, name]) => choice(id, name, current)).join('')}
    </select></label>`;
}

function fields(role = {}) {
  const icons = badgePalettes.map(({ title, badges }) =>
    `<optgroup label="${e(title)}">${Object.entries(badges).map(([key, label]) =>
      choice(badgePath(key), label, role.icon)).join('')}</optgroup>`);
  if (badgeName(role.icon) === 'Vorlage') icons.push(choice(role.icon, 'Vorlage', role.icon));
  return `<label>Rollenname<input name="title" value="${e(role.title)}" placeholder="z. B. Deckmeister" required></label>
    <label>Rang<input name="rank" value="${e(role.rank)}" placeholder="z. B. Offizier"></label>
    <div class="role-symbol">
      ${badgeButton(role.icon, role.title)}
      <label>Rollenzeichen<select name="icon">${choice('', 'Keines', role.icon)}${icons.join('')}</select></label>
    </div>
    <label>Abteilung<input name="division" value="${e(role.division)}" placeholder="z. B. Bordwache"></label>
    <label>Aufgaben und Beschreibung<textarea name="description" rows="4" placeholder="Welche Aufgaben hat diese Rolle?">${e(role.description)}</textarea></label>
    <label>Anforderungen<textarea name="requirements" rows="2" placeholder="Kenntnisse, Erfahrung …">${e(role.requirements)}</textarea></label>`;
}

export function roleDialog(formation, selection, reuse) {
  const existing = reuse ? postById(formation, selection)?.roleId : '';
  return `<label>Rolle<select name="roleId">${choice('', 'Eigene Rolle anlegen', existing)}
    ${formation.roles.map(r => choice(r.id, r.title, existing)).join('')}</select></label>
    <fieldset data-role="new-fields" ${existing ? 'disabled hidden' : ''}>${fields()}</fieldset>
    ${leaders(formation, reuse ? postById(formation, selection).parentId : selection)}
    <label>Anzahl der Posten<input name="count" type="number" value="1" min="1" max="1000" required></label>`;
}

export function readNewRole(form) {
  const data = Object.fromEntries(new FormData(form));
  const { roleId, parentId, count, ...role } = data;
  if (!roleId && !role.title.trim()) throw Error('Gib deiner Rolle einen Namen.');
  if (!roleId) role.title = role.title.trim();
  return { roleId, parentId, count: Number(count), role: roleId ? null : role };
}

export function refreshInspectorLabels(form, formation) {
  const { title, icon, parentId } = form.elements;
  for (const badge of form.querySelectorAll('.role-badge')) updateBadgeHint(badge, icon.value, title.value);
  const names = postNames(formation);
  for (const option of parentId.options) if (option.value) option.textContent = names.get(option.value);
}

export function showInspector(container, formation, selected) {
  const post = postById(formation, selected);
  const old = container.querySelector('form')?.dataset.current;
  if (!post) {
    container.innerHTML = '<p>Lege eine Rolle an, um die erste Stelle zu besetzen.</p>';
    return;
  }
  const role = roleOf(formation, post);
  const count = formation.posts.filter(p => p.roleId === role.id).length;
  const image = post.person?.portrait;
  const icon = postBadge(post, role);
  container.innerHTML = `<form data-current="${e(post.id)}">
    <div class="member">
      ${image ? `<img src="../../${e(image)}" alt="">` : badgeButton(icon, role.title)}
      <div><strong>${e(post.person?.name || 'Unbesetzt')}</strong>
      <div><button type="button" class="link" data-action="assign">${post.person ? 'Wechseln' : 'Figur wählen'}</button>
      ${post.person ? '<button type="button" class="link" data-action="free">Freigeben</button>' : ''}</div></div>
    </div>
    ${leaders(formation, selected, true)}
    <h3>${count === 1 ? 'Rolle' : 'Rolle für ' + count + ' Posten'}</h3>
    ${count > 1 ? '<p class="note">Änderungen gelten für alle diese Posten. <button class="link" type="button" data-action="split">Rolle für diesen Posten abtrennen</button></p>' : ''}
    ${fields({ ...role, icon })}
    <button type="button" data-action="repeat">＋ Weitere Posten dieser Rolle</button>
    <button type="button" data-action="remove" class="link danger">Diesen Posten entfernen</button>
  </form>`;
  if (old !== selected) container.scrollTop = 0;
}
