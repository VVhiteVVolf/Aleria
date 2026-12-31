import { connectionRoutes } from './connection-routes.mjs';
import { connectionMarkup, mountConnections } from './connection-controls.mjs';
import { cardDropPlanner } from './card-drop.mjs';
import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { branches, CARD, descendants, visibleChildren } from './formation-layout.mjs';
import { badgeButton, updateBadgeHint } from './badge-controls.mjs';
import { postBadge } from './formation.mjs';
import { bindChartGestures } from './chart-gestures.mjs';

function cardLabels(post, role) {
  const person = post.person?.name || 'Unbesetzt';
  return { person, rank: role.rank || role.division || 'Posten',
    title: role.title + ' · ' + person, connect: 'Führung für ' + role.title + ' ändern' };
}

function card(post, role, children, selected) {
  const hidden = children.length - visibleChildren(post, children).length;
  const labels = cardLabels(post, role);
  const picture = post.person?.portrait;
  return `<article class="card ${post.person ? 'filled' : 'vacant'} ${picture ? 'illustrated' : ''} ${post.id === selected ? 'current' : ''}" data-post-id="${e(post.id)}">
    <button data-action="select" aria-pressed="${post.id === selected}" title="${e(labels.title)}">
      ${picture ? `<img class="portrait" src="../../${e(picture)}" draggable="false" alt="">` : ''}
      <span class="card-copy">
        <small>${e(labels.rank)}</small>
        <strong>${e(role.title)}</strong><span>${e(labels.person)}</span>
      </span>
    </button>
    ${badgeButton(postBadge(post, role), role.title)}
    <button data-action="connect" title="Anklicken oder auf eine Führung ziehen. Zum Lösen ins Freie ziehen." aria-label="${e(labels.connect)}"><span></span></button>
    ${children.length ? `<button data-action="fold" aria-expanded="${!hidden}" title="Unterstellte ${hidden ? 'einblenden' : 'ausblenden'}">${hidden ? '+' : '−'} ${hidden || children.length}</button>` : ''}
  </article>`;
}

function dropMessage(drop, target) {
  if (drop.reason === 'occupied') return 'Platz belegt · Zweig weiterziehen';
  if (drop.kind === 'blocked') return 'Eigener Zweig · Andocken nicht möglich';
  if (drop.kind === 'detach') return 'Eigenständiger Zweig · Ohne Führung';
  if (drop.kind === 'dock') {
    const label = target.querySelector(target.classList.contains('filled') ? '.card-copy span' : '.card-copy strong');
    return 'Unterstellen · ' + label.textContent;
  }
  return (drop.created ? 'Neue Reihe ' : 'Reihe ') + drop.row + ' · Platz ' + drop.index;
}

export function mountChart(root, actions) {
  const board = root.querySelector('.board'), plane = board.querySelector('.plane');
  const svg = board.querySelector('.connections'), nodes = board.querySelector('.nodes');
  const info = board.querySelector('.drop-info');
  const freeHeight = () => Math.max(48, board.clientHeight - 56);
  const scale = root.querySelector('[data-action=scale]');
  plane.style.setProperty('--card-width', CARD.width + 'px');
  plane.style.setProperty('--card-height', CARD.height + 'px');
  const links = mountConnections(board, actions);
  const view = { x: 0, y: 0, zoom: 1 };
  let visible = [], selected, references, sideways;
  function pan(x, y) {
    view.x = x;
    view.y = y;
    plane.style.transform = `translate(${x}px, ${y}px) scale(${view.zoom})`;
    plane.style.setProperty('--link-width', Math.min(42, 16 / view.zoom));
    scale.textContent = Math.round(view.zoom * 100) + ' %';
  }
  function zoom(direction, point = { x: board.clientWidth / 2, y: board.clientHeight / 2 }) {
    const old = view.zoom;
    view.zoom = direction === 0 ? 1 : Math.max(.001, Math.min(2, old * 1.2 ** direction));
    const factor = view.zoom / old;
    pan(point.x - (point.x - view.x) * factor, point.y - (point.y - view.y) * factor);
  }
  function center(id = selected, keepZoom = false) {
    const p = visible.find(item => item.id === id);
    if (!p) return;
    if (!keepZoom && view.zoom < .65) {
      // Allow room for the incoming connector and the fold button in landscape.
      view.zoom = Math.max(.5, Math.min(.9, (board.clientHeight - 36) / CARD.height));
    }
    pan((board.clientWidth - CARD.width * view.zoom) / 2 - p.x * view.zoom,
      (board.clientHeight - CARD.height * view.zoom) / 2 - p.y * view.zoom);
  }
  function fit(initial = false, points = visible, maxZoom = 1.13) {
    if (!points.length || !board.clientWidth || !board.clientHeight) return;
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const left = Math.min(...xs), top = Math.min(...ys);
    const width = Math.max(...xs) - left + CARD.width;
    const height = Math.max(...ys) - top + CARD.height;
    const available = freeHeight();
    const size = Math.min((board.clientWidth - (sideways ? 56 : 46)) / width, available / height, maxZoom);
    const minimum = board.clientWidth < 550 ? .63 : .71;
    view.zoom = Math.max(.001, initial ? Math.max(minimum, size) : size);
    if (initial && size < minimum) {
      const first = visible.find(p => p.id === selected) || visible[0];
      pan((board.clientWidth - CARD.width * view.zoom) / 2 - first.x * view.zoom,
        Math.max(40, (available - height * view.zoom) / 2 + 28) - first.y * view.zoom);
    } else {
      pan((board.clientWidth - width * view.zoom) / 2 - left * view.zoom,
        (available - height * view.zoom) / 2 + 28 - top * view.zoom);
    }
  }
  let previewOrigin;
  function covers(points) {
    const right = board.clientWidth - 9, bottom = freeHeight() + 38;
    return points.every(p => view.x + p.x * view.zoom >= 9 && view.x + (p.x + CARD.width) * view.zoom <= right
      && view.y + p.y * view.zoom >= 12 && view.y + (p.y + CARD.height) * view.zoom <= bottom);
  }
  function keepVisible(id = selected) {
    const p = visible.find(item => item.id === id);
    if (!p) return;
    if (!covers([p])) center(id, true);
  }
  function position(places = new Map(visible.map(p => [p.id, p])), id, drop) {
    const rows = Boolean(drop?.places);
    const horizontal = sideways && !rows;
    const routed = connectionRoutes(places, horizontal);
    const lines = [];
    for (const post of visible) {
      const here = places.get(post.id);
      const parentId = post.id === id ? drop.parentId ?? post.parentId : post.parentId;
      const parent = places.get(parentId);
      references.get(post.id).style.transform = `translate(${here.x}px,${here.y}px)`;
      if (!parent) continue;
      const path = routed(parent, here);
      const style = post.id === id && drop.kind === 'dock' ? 'preview' : post.id === selected ? 'traced' : '';
      lines.push(connectionMarkup(post.id, path, style));
    }
    svg.innerHTML = lines.join('');
  }
  // An inspector change may fire between pointerdown and click on another card.
  // Keep the captured buttons and the diagram in place while updating shared roles.
  function refreshRole(role) {
    for (const post of visible) {
      if (post.roleId !== role.id) continue;
      const element = references.get(post.id), labels = cardLabels(post, role);
      element.querySelector('.card-copy small').textContent = labels.rank;
      element.querySelector('.card-copy strong').textContent = role.title;
      element.querySelector('[data-action=select]').title = labels.title;
      element.querySelector('[data-action=connect]').setAttribute('aria-label', labels.connect);
      updateBadgeHint(element.querySelector('.role-badge'), postBadge(post, role), role.title);
    }
  }
  function render(draft, id) {
    // History and draft switches can replace the captured element before pointerup.
    cancelDrag();
    links.close();
    selected = id;
    const groups = branches(draft.posts);
    visible = descendants(groups, '', true);
    sideways = draft.orientation === 'horizontal';
    plane.classList.toggle('sideways', sideways);
    const roles = new Map(draft.roles.map(role => [role.id, role]));
    nodes.innerHTML = visible.map(post => card(post, roles.get(post.roleId), groups.get(post.id), selected)).join('');
    references = new Map([...nodes.children].map(element => [element.dataset.postId, element]));
    board.querySelector('.blank').hidden = visible.length > 0;
    for (const dir of ['vertical', 'horizontal']) {
      root.querySelector(`[data-action=${dir}]`).setAttribute('aria-pressed', String(dir === draft.orientation && !draft.manual));
    }
    root.querySelector('[data-action=compact]').disabled = !visible.length;
    root.querySelector('[data-action=rows]').disabled = !visible.length;
    root.querySelector('[data-action=expand]').textContent = visible.length === draft.posts.length ? 'Einklappen' : 'Alle öffnen';
    position();
  }
  const cancelDrag = bindChartGestures(board, {
    ...actions, links, view: () => ({ ...view }), pan, zoom,
    local(event) {
      const rect = board.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    },
    planDrop(id, at, shift, alt) {
      const start = { x: (at.x - view.x) / view.zoom, y: (at.y - view.y) / view.zoom };
      const snap = !alt && root.querySelector('[data-role=snap]').checked;
      const branch = shift || root.querySelector('[data-role=branch]').checked;
      return cardDropPlanner(actions.formation(), visible, id, { start, branch, snap });
    },
    previewDrop(id, drop, cursor) {
      const places = drop.places ?? new Map(visible.map(p => [p.id, drop.ids?.has(p.id)
        ? { x: p.x + drop.dx, y: p.y + drop.dy } : p]));
      previewOrigin ??= { ...view, complete: covers(visible) };
      if (previewOrigin.complete) {
        view.zoom = previewOrigin.zoom;
        pan(previewOrigin.x, previewOrigin.y);
        if (drop.places || drop.kind === 'dock') {
          const points = [...places.values()];
          if (!covers(points)) fit(false, points, previewOrigin.zoom);
        }
      }
      plane.classList.toggle('sideways', sideways && !drop.places);
      references.get(id).classList.add('landing');
      const target = references.get(drop.parentId || drop.targetId);
      nodes.querySelector('.is-drop-target, .invalid-target')?.classList.remove('is-drop-target', 'invalid-target');
      target?.classList.add(drop.kind === 'blocked' ? 'invalid-target' : 'is-drop-target');
      position(places, id, drop);
      if (drop.kind === 'move') {
        info.hidden = true;
        return;
      }
      info.dataset.kind = drop.kind;
      info.textContent = dropMessage(drop, target);
      info.hidden = false;
      info.style.left = Math.max(5, Math.min(board.clientWidth - info.offsetWidth - 6, cursor.x - info.offsetWidth / 2)) + 'px';
      const card = places.get(drop.parentId || drop.targetId);
      const top = card ? view.y + card.y * view.zoom : cursor.y;
      const y = top - info.offsetHeight - 18;
      const desired = y < 6 ? top + (card ? CARD.height * view.zoom : 0) + 18 : y;
      info.style.top = Math.max(4, Math.min(board.clientHeight - info.offsetHeight - 4, desired)) + 'px';
    },
    restore(committed) {
      if (previewOrigin && !committed) {
        view.zoom = previewOrigin.zoom;
        pan(previewOrigin.x, previewOrigin.y);
      }
      previewOrigin = undefined;
      info.hidden = true;
      nodes.querySelector('.is-drop-target, .invalid-target')?.classList.remove('is-drop-target', 'invalid-target');
      nodes.querySelector('.landing')?.classList.remove('landing');
      plane.classList.toggle('sideways', sideways);
      position();
    }
  });
  board.addEventListener('dblclick', event => {
    if (!event.target.closest('button, [data-edge]')) fit();
  });
  board.addEventListener('dragstart', event => event.preventDefault());
  // Keyboard navigation must pan the same viewport that drawing and hit testing use.
  nodes.addEventListener('focusin', event => {
    const card = event.target.closest('[data-post-id]');
    if (card && event.target.matches(':focus-visible')) keepVisible(card.dataset.postId);
  });
  let width = board.clientWidth, height = board.clientHeight;
  new ResizeObserver(() => {
    pan(view.x + (board.clientWidth - width) / 2, view.y + (board.clientHeight - height) / 2);
    width = board.clientWidth;
    height = board.clientHeight;
  }).observe(board);
  function readCard() {
    if (view.zoom >= .5) return false;
    center();
    return true;
  }
  function restoreSelection() {
    if (view.zoom < .5) fit();
    else keepVisible();
  }
  return { render, refreshRole, center, fit, zoom, keepVisible, restoreSelection, readCard };
}
