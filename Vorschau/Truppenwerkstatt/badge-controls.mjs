import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { badgeName, mountBadgeCatalog } from './badge-catalog.mjs';
import { assignBadge, postBadge, postById, roleOf } from './formation.mjs';

function badgeHint(icon, title) {
  return [title, badgeName(icon), 'Rollenzeichen wählen'].filter(Boolean).join(' · ');
}

export function updateBadgeHint(button, icon, title) {
  button.title = badgeHint(icon, title);
  button.setAttribute('aria-label', button.title);
}

export function badgeButton(icon, title) {
  const hint = e(badgeHint(icon, title));
  return `<button type="button" class="role-badge" data-action="pick-badge" aria-haspopup="dialog"
    title="${hint}" aria-label="${hint}">${icon
      ? `<img draggable="false" alt="" src="../../${e(icon)}">` : '<span aria-hidden="true">＋</span>'}</button>`;
}

export function bindBadgeControls(root, { active, change }) {
  const open = mountBadgeCatalog(root.querySelector('[data-role=badge-catalog]'));
  root.addEventListener('change', ({ target }) => {
    if (!target.matches('dialog .role-symbol select')) return;
    const field = target.closest('.role-symbol');
    field.querySelector('.role-badge').outerHTML = badgeButton(target.value, target.form.elements.title.value);
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-action=pick-badge]');
    if (!button) return;
    const form = button.form;
    const id = button.closest('[data-post-id]')?.dataset.postId || form?.dataset.current;
    if (!id) {
      // The new role belongs to the underlying form until its submit button is pressed.
      const { icon, title } = form.elements;
      open({ icon: icon.value, title: title.value, onPick(path) {
        icon.value = path;
        icon.dispatchEvent(new Event('change', { bubbles: true }));
        form.querySelector('.role-badge').focus({ preventScroll: true });
      } });
      return;
    }
    const draft = active();
    const post = postById(draft, id);
    const role = roleOf(draft, post);
    const members = draft.posts.filter(p => p.roleId === role.id);
    const icon = postBadge(post, role);
    open({ icon, title: role.title, count: members.length, individual: post.badge !== undefined, onPick(path, single) {
      if (single ? icon === path : role.icon === path && !members.some(p => p.badge !== undefined)) return;
      change(d => assignBadge(d, id, path, single));
      const selector = form ? '[data-role=inspector]' : '.card.current';
      root.querySelector(selector + ' .role-badge')?.focus({ preventScroll: true });
    } });
  });
}
