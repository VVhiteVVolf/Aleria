function personId(card) {
  return card?.__data__?.data?.id || '';
}

export function createFamilyChartRelationshipFocus({ container, onReferenceActivate, scheduleFrame, cancelFrame }) {
  let selection = { ids: [], partnershipId: '' };
  let pendingFrame = null;
  let hasFocus = false;

  function refresh() {
    if (pendingFrame !== null) cancelFrame?.(pendingFrame);
    pendingFrame = null;
    const { ids: activeIds, partnershipId } = selection;
    if (!activeIds.length && !hasFocus) return;
    hasFocus = activeIds.length > 0;
    const routes = [...container.querySelectorAll('[data-related-card-ids]')];
    const relatedIds = new Set(activeIds);
    const activeRoutes = new Set(routes.filter(route => {
      if (!hasFocus) return false;
      if (partnershipId && route.dataset.partnershipId) return route.dataset.partnershipId === partnershipId;
      const ids = (route.dataset.relatedCardIds || '').split(',');
      return activeIds.every(id => ids.includes(id));
    }));
    activeRoutes.forEach(route => (route.dataset.relatedCardIds || '').split(',').forEach(id => relatedIds.add(id)));
    container.classList.toggle('has-relationship-focus', hasFocus);
    routes.forEach(route => {
      route.classList.toggle('is-relationship-focused', activeRoutes.has(route));
      // Native paths carry a library-owned inline opacity. Set its final
      // reading state here too, otherwise CSS cannot dim those paths.
      route.style.opacity = hasFocus && !activeRoutes.has(route) ? '0.13' : '';
    });
    container.querySelectorAll('.card_cont').forEach(card => {
      card.classList.toggle('is-relationship-focused', relatedIds.has(personId(card)));
      card.classList.toggle('is-relationship-origin', activeIds.includes(personId(card)));
    });
    // Crossing ornaments belong to their source route, rather than the person
    // under the crossing. They must dim with that route too.
    const activeRouteIds = new Set([...activeRoutes].map(route => route.dataset.routeId));
    container.querySelectorAll('.aleria-line-crossing-overlay').forEach(overlay => {
      const focused = activeRouteIds.has(overlay.dataset.crossingSourceRouteId);
      overlay.classList.toggle('is-relationship-focused', focused);
      overlay.style.opacity = hasFocus && !focused ? '0.13' : '';
    });
  }

  function selectionForTarget(target) {
    const reference = target?.closest?.('.aleria-connection-reference, .aleria-partnership-node');
    if (reference && container.contains(reference)) return {
      ids: (reference.dataset.relatedCardIds || '').split(',').filter(Boolean),
      partnershipId: reference.dataset.partnershipId || ''
    };
    const card = target?.closest?.('.card_cont');
    return { ids: card && container.contains(card) ? [personId(card)].filter(Boolean) : [], partnershipId: '' };
  }

  function selectTarget(target, defer = false) {
    const next = selectionForTarget(target);
    if (next.partnershipId === selection.partnershipId && next.ids.join(',') === selection.ids.join(',')) {
      if (!defer && pendingFrame !== null) refresh();
      return;
    }
    selection = next;
    if (!defer || !scheduleFrame || !cancelFrame) {
      refresh();
      return;
    }
    if (pendingFrame === null) {
      pendingFrame = scheduleFrame(() => {
        pendingFrame = null;
        refresh();
      });
    }
  }

  const pointerEnter = event => selectTarget(event.target, true);
  const pointerLeave = event => selectTarget(event.relatedTarget, true);
  const focusIn = event => selectTarget(event.target);
  const focusOut = event => selectTarget(event.relatedTarget);

  function referenceEvent(event) {
    const trigger = event.target?.closest?.('[data-action="open-relationship-reference"]');
    if (!trigger || !container.contains(trigger)) return;
    event.stopPropagation();
    if (event.type === 'click') onReferenceActivate?.({ personId: trigger.dataset.personId, partnershipId: trigger.dataset.partnershipId || '', event });
  }

  const listeners = [
    ['pointerover', pointerEnter], ['pointerout', pointerLeave], ['focusin', focusIn], ['focusout', focusOut],
    ['click', referenceEvent], ['pointerdown', referenceEvent]
  ];
  listeners.forEach(([event, listener]) => container.addEventListener(event, listener));
  return Object.freeze({
    refresh,
    destroy() {
      listeners.forEach(([event, listener]) => container.removeEventListener(event, listener));
      selection = { ids: [], partnershipId: '' };
      refresh();
    }
  });
}
