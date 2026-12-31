import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { CARD, subtreeIds } from './formation-layout.mjs';
import { postById, postNames, roleOf } from './formation.mjs';

// The transparent use widens the target without redrawing or thickening the printed line.
export function connectionMarkup(id, path, style) {
  const name = 'edge-' + e(id);
  return `<g class="edge ${style}" data-edge="${e(id)}">
    <path id="${name}" d="${path}"/>
    <use class="edge-hit" href="#${name}"/>
  </g>`;
}

export function mountConnections(board, { formation, connect, inspectLeader, notify }) {
  const stage = board.closest('.stage');
  const normal = stage.querySelector('.chart-tools');
  const tools = stage.querySelector('.edge-tools');
  const label = tools.querySelector('[data-role=edge-label]');
  const detach = tools.querySelector('[data-edge-action=detach]');
  const svg = board.querySelector('.connections');
  const hint = board.querySelector('.drop-info');
  let current, preview;
  const card = id => board.querySelector(`[data-post-id="${CSS.escape(id)}"]`);
  const edge = id => svg.querySelector(`[data-edge="${CSS.escape(id)}"]`);
  const name = post => post.person?.name || roleOf(formation(), post).title;

  function close(focus = false) {
    if (!current) return;
    const id = current.id;
    current = null;
    tools.hidden = true;
    normal.hidden = false;
    board.classList.remove('linking');
    card(id)?.classList.remove('link-source');
    edge(id)?.classList.remove('link-active');
    if (focus) card(id)?.querySelector('[data-action=connect]').focus({ preventScroll: true });
  }
  function toggle(id) {
    if (current?.id === id) return close(true);
    close();
    current = postById(formation(), id);
    if (!current) return;
    tools.style.minHeight = normal.offsetHeight + 'px';
    tools.querySelector('small').textContent = current.parentId
      ? 'Neue Führung anklicken oder Verbindung lösen' : 'Neue Führung anklicken oder aus der Liste wählen';
    normal.hidden = true;
    tools.hidden = false;
    detach.hidden = !current.parentId;
    const names = postNames(formation());
    const source = current.person?.name || names.get(current.id);
    label.textContent = current.parentId ? source + ' → ' + names.get(current.parentId) : source;
    label.title = label.textContent;
    board.classList.add('linking');
    edge(id)?.classList.add('link-active');
    card(id).classList.add('link-source');
    board.focus({ preventScroll: true });
  }
  function apply(parentId) {
    const id = current.id;
    if (subtreeIds(formation().posts, id).has(parentId)) {
      notify('Im eigenen Zweig ist keine neue Führung möglich.');
      return;
    }
    close();
    connect(id, parentId);
    card(id)?.querySelector('[data-action=connect]').focus({ preventScroll: true });
  }

  board.addEventListener('click', event => {
    const line = event.target.closest('[data-edge]');
    const button = event.target.closest('button');
    const id = button?.closest('[data-post-id]')?.dataset.postId;
    if (line || button?.dataset.action === 'connect') {
      event.stopPropagation();
      toggle(line?.dataset.edge ?? id);
    } else if (current && button?.dataset.action === 'select') {
      event.stopPropagation();
      apply(id);
    } else close();
  });
  tools.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.edgeAction;
    if (!current || !action) return;
    if (action === 'detach') apply('');
    if (action === 'cancel') close(true);
    if (action === 'list') {
      const id = current.id;
      close();
      inspectLeader(id);
    }
  });
  stage.addEventListener('keydown', event => {
    if (!current) return;
    if (event.key === 'Escape') close(true);
    else if (event.key === 'Delete' && current.parentId) apply('');
    else return;
    event.preventDefault();
    event.stopPropagation();
  });

  function clearPreview() {
    if (!preview) return;
    preview.target?.classList.remove('is-drop-target', 'invalid-target');
    preview.path.remove();
    edge(preview.source.id)?.classList.remove('replacing');
    card(preview.source.id)?.classList.remove('link-source');
    preview = null;
    hint.hidden = true;
  }

  function begin(id) {
    close();
    const source = postById(formation(), id);
    const path = board.ownerDocument.createElementNS(svg.namespaceURI, 'path');
    path.classList.add('preview');
    svg.append(path);
    edge(id)?.classList.add('replacing');
    card(id).classList.add('link-source');
    preview = { source, path, forbidden: subtreeIds(formation().posts, id) };
  }

  // Only release over empty canvas can sever a link. Controls and outside drops cancel.
  function follow(event, point, view, distance) {
    const { source, path, forbidden } = preview;
    const hit = board.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    const inside = hit && board.contains(hit);
    const target = inside ? hit.closest('[data-post-id]') : null;
    const id = target?.dataset.postId;
    const blocked = forbidden.has(id);
    const empty = inside && !target && !hit.closest('[data-edge]') && distance >= 20;
    const unlink = empty && source.parentId;
    preview.target?.classList.remove('is-drop-target', 'invalid-target');
    preview.target = target;
    target?.classList.add(blocked ? 'invalid-target' : 'is-drop-target');
    const x = (point.x - view.x) / view.zoom, y = (point.y - view.y) / view.zoom;
    const side = formation().orientation === 'horizontal';
    const anchor = side ? [source.x, source.y + CARD.height / 2] : [source.x + CARD.width / 2, source.y];
    path.setAttribute('d', `M${anchor.join(' ')} L${x} ${y}`);
    const status = blocked ? 'blocked' : target ? 'dock' : unlink ? 'detach' : 'cancel';
    path.dataset.kind = status;
    hint.dataset.kind = status;
    hint.textContent = blocked ? 'Eigener Zweig · Nicht möglich'
      : target ? 'Unterstellen · ' + name(postById(formation(), id))
      : unlink ? 'Verbindung lösen' : 'Auf eine Führung ziehen';
    hint.hidden = !inside;
    hint.style.left = Math.max(6, Math.min(board.clientWidth - hint.offsetWidth - 6, point.x - hint.offsetWidth / 2)) + 'px';
    const gap = target ? CARD.height * view.zoom / 2 + 19 : 38;
    const top = target ? view.y + (postById(formation(), id).y + CARD.height / 2) * view.zoom : point.y;
    const above = top - gap - hint.offsetHeight;
    hint.style.top = Math.max(4, Math.min(board.clientHeight - hint.offsetHeight - 4, above < 4 ? top + gap : above)) + 'px';
    return blocked ? undefined : id ?? (unlink ? '' : undefined);
  }
  return { close, toggle, choosing: () => Boolean(current), begin, follow, clearPreview };
}
