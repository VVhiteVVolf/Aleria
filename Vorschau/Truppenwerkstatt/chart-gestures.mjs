// A drag preview never edits the saved draft. Commit once on pointerup.
export function bindChartGestures(board, actions) {
  let drag, skipClick = false;
  const doc = board.ownerDocument;
  const cancelDrag = () => finish(null, true);
  function start(event) {
    if (drag || event.button !== 0 || !event.isPrimary) return;
    // Even a click on the fold button starts a new gesture after a completed drag.
    skipClick = false;
    const button = event.target.closest('button');
    const edge = event.target.closest('[data-edge]');
    const kind = edge ? 'connect' : button?.dataset.action ?? 'pan';
    if (!['pan', 'select', 'connect'].includes(kind)) return;
    if (kind === 'select' && actions.links.choosing()) return;
    if (kind === 'connect') board.focus({ preventScroll: true });
    const id = edge?.dataset.edge ?? button?.closest('[data-post-id]')?.dataset.postId;
    drag = { start: actions.local(event), id, kind, source: edge ?? button ?? board, pointerId: event.pointerId };
    drag.source.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const at = actions.local(event);
    const dx = at.x - drag.start.x, dy = at.y - drag.start.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) {
      board.classList.add('dragging');
      drag.initial = actions.view();
      if (drag.kind === 'connect') actions.links.begin(drag.id);
      if (drag.kind === 'select') {
        drag.planner = actions.planDrop(drag.id, drag.start, event.shiftKey, event.altKey);
      }
    }
    drag.moved = true;
    const scale = drag.initial.zoom;
    drag.dx = Math.round(dx / scale);
    drag.dy = Math.round(dy / scale);
    if (drag.kind === 'pan') actions.pan(drag.initial.x + dx, drag.initial.y + dy);
    if (drag.planner) {
      if (!board.contains(doc.elementFromPoint(event.clientX, event.clientY))) {
        if (drag.drop) actions.restore(false);
        drag.drop = undefined;
        return;
      }
      drag.drop = drag.planner(drag.dx, drag.dy);
      actions.previewDrop(drag.id, drag.drop, at);
    }
    if (drag.kind === 'connect') {
      drag.parentId = actions.links.follow(event, at, drag.initial, Math.hypot(dx, dy));
    }
  }
  function finish(event, cancel) {
    if (!drag || (event && drag.pointerId !== event.pointerId)) return;
    const last = drag;
    drag = null;
    if (last.source.hasPointerCapture(last.pointerId)) last.source.releasePointerCapture(last.pointerId);
    if (!last.moved) {
      // Touch browsers can suppress a click just after a completed drag.
      if (!cancel && last.kind === 'connect') {
        skipClick = true;
        actions.links.toggle(last.id);
      }
      return;
    }
    skipClick = true;
    board.classList.remove('dragging');
    if (last.kind === 'connect') {
      actions.links.clearPreview();
      if (!cancel && last.parentId !== undefined) actions.connect(last.id, last.parentId);
      return;
    }
    const drop = last.drop;
    const valid = drop && drop.kind !== 'blocked' && (drop.kind !== 'row' || drop.places);
    if (last.kind === 'select') actions.restore(!cancel && valid);
    if (cancel) {
      actions.pan(last.initial.x, last.initial.y);
      return;
    }
    if (valid) actions.dropCard(last.id, drop);
  }
  board.addEventListener('pointerdown', start);
  board.addEventListener('pointermove', move);
  board.addEventListener('pointerup', event => { move(event); finish(event, false); });
  for (const type of ['pointercancel', 'lostpointercapture']) board.addEventListener(type, event => finish(event, true));
  board.addEventListener('click', event => {
    if (skipClick && event.detail) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    skipClick = false;
  }, true);
  doc.defaultView.addEventListener('blur', cancelDrag);
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) cancelDrag();
  });
  board.addEventListener('keydown', event => {
    if (event.target !== board) return;
    const delta = { ArrowRight: [-60, 0], ArrowLeft: [60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[event.key];
    if (!delta) return;
    event.preventDefault();
    actions.pan(actions.view().x + delta[0], actions.view().y + delta[1]);
  });
  board.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || drag) return;
    event.preventDefault();
    actions.zoom(Math.sign(-event.deltaY), actions.local(event));
  }, { passive: false });
  return cancelDrag;
}
