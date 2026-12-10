// Binds the disclosure independently for the map dialog and the editor preview.
(function () {
  const disclosures = new WeakMap();
  const boundContainers = new WeakSet();
  const localHref = value => /^\/(?!\/)/.test(value || '') ? value : '';

  function renderGroups(groups) {
    const esc = value => window.KartoRuntime.esc(String(value ?? ''));
    return groups.map(group => `<section class="sv-families"><h4>${esc(group.label)}</h4><ul>${group.families.map(family => {
      const href = localHref(family.href);
      const name = href ? `<a href="${esc(href)}">${esc(family.name)}</a>` : `<span>${esc(family.name)}</span>`;
      const image = localHref(family.crest);
      return `<li>${image ? `<img src="${esc(image)}" alt="" loading="lazy" data-card-image/>` : ''}<div>${name}${
        family.role ? `<span class="sv-family-seat">${esc(family.role)}</span>` : ''}</div></li>`;
    }).join('')}</ul></section>`).join('');
  }

  async function load(details, entry) {
    if (!details.open || entry.pending || entry.loaded) return;
    const target = details.querySelector('[data-pin-resident-content]');
    const revision = entry.revision;
    entry.pending = true;
    target.textContent = 'Familienregister wird geladen…';
    const result = await import('/Karten/assets/js/pins/pin-residents-context.mjs?v=20261210-ortsfenster')
      .then(module => module.loadPinResidents(entry.pin)).catch(() => ({ status: 'unavailable' }));
    if (revision !== entry.revision || !details.isConnected) return;
    entry.pending = false;
    entry.loaded = result.status !== 'unavailable';
    if (result.status === 'ready') target.innerHTML = renderGroups(result.groups);
    else target.textContent = result.status === 'empty' ? 'Keine ansässigen Familien verzeichnet.' : 'Familienregister derzeit nicht erreichbar.';
  }

  function bind(container, pin) {
    const details = container.querySelector('[data-pin-residents]');
    if (!details) return;
    if (!boundContainers.has(container)) {
      boundContainers.add(container);
      container.addEventListener('click', event => {
        const action = event.target.closest('[data-pin-open-residents]');
        const panel = action?.closest('.pin-card')?.querySelector('[data-pin-residents]');
        if (!panel) return;
        panel.open = true;
        panel.querySelector('summary').focus();
      });
    }
    let entry = disclosures.get(details);
    if (!entry) {
      entry = { revision: 0 };
      disclosures.set(details, entry);
      details.addEventListener('toggle', () => load(details, entry));
    }
    const identity = JSON.stringify([pin.id, pin.kind, pin.title, pin.crestLink, pin.secret, pin.dominionId, pin.residentFamilyIds]);
    if (identity === entry.identity) return;
    Object.assign(entry, { pin, identity, revision: entry.revision + 1, pending: false, loaded: false });
    load(details, entry);
  }

  window.KartoPinCardFamilies = Object.freeze({ bind });
})();
