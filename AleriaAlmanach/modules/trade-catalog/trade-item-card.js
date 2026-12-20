const installedRoots = new WeakSet();

// Clone just the selected gallery state, without nesting another dialog trigger.
function copyGalleryToCard(trigger, card) {
  const target = card.querySelector('[data-role="trade-item-gallery"]');
  if (!target) return;
  const images = trigger.querySelector('.trade-catalog-image').cloneNode(true);
  images.className = 'trade-item-card-image';
  target.append(images);
  const controls = trigger.closest('.trade-catalog-gallery')?.querySelector('.trade-gallery-controls');
  if (!controls) return;
  target.className = 'trade-catalog-gallery module-portrait-tabs';
  target.dataset.portraitTabs = '';
  target.append(controls.cloneNode(true));
}

function navigateGallery(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const tab = event.target?.closest?.('.trade-catalog-gallery [data-portrait-tab]');
  if (!tab) return;
  const tabs = Array.from(tab.closest('[role="tablist"]').querySelectorAll('[data-portrait-tab]'));
  const index = tabs.indexOf(tab);
  const next = {
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0, End: tabs.length - 1
  }[event.key];
  if (!Number.isInteger(next)) return;
  event.preventDefault();
  tabs[next].focus({ preventScroll: true });
  tabs[next].click();
}

/** One delegated controller owns the transient card; item data stays in its template. */
export function installTradeItemCards(root = document) {
  if (installedRoots.has(root)) return;
  installedRoots.add(root);
  const doc = root.ownerDocument || root;
  let activeCard = null;

  // Capture before the native dialog isolates keyboard events from archive navigation.
  root.addEventListener('keydown', navigateGallery, true);
  root.addEventListener('click', event => {
    const trigger = event.target?.closest?.('[data-action="open-trade-item-card"]');
    if (!trigger || !root.contains(trigger)) return;
    const item = trigger.closest('.trade-catalog-item');
    const template = item?.querySelector('template[data-role="trade-item-card"]');
    if (!template) return;
    event.preventDefault();
    activeCard?.close();
    const card = doc.createElement('dialog');
    card.className = 'trade-item-card';
    card.setAttribute('aria-labelledby', 'trade-item-card-title');
    card.append(template.content.cloneNode(true));
    copyGalleryToCard(trigger, card);
    item.closest('.trade-catalog-page').append(card);
    activeCard = card;
    card.addEventListener('close', () => {
      card.remove();
      if (activeCard === card) activeCard = null;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    // Native Escape and focus trapping remain local to this dialog. The archive's
    // Escape/arrow shortcuts must not close or navigate the underlying module.
    card.addEventListener('keydown', event => event.stopPropagation());
    card.addEventListener('click', event => {
      if (event.target.closest('[data-action="close-trade-item-card"]')) {
        card.close();
        return;
      }
      if (event.target !== card) return;
      const box = card.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) card.close();
    });
    card.showModal();
  });
}
