function isActiveFloor(map, profiles) {
  return map?.status === 'active' && !map.secret && map.visibility !== 'private' && profiles?.isInterior(map)
    && typeof map.id === 'string' && Boolean(map.id)
    && map.link === `karte.html?map=${encodeURIComponent(map.id)}`;
}

export function getInteriorFloors(selectedMap, maps, profiles = globalThis.KartoMapProfiles) {
  if (!isActiveFloor(selectedMap, profiles)) return [];
  return maps
    .filter(map => isActiveFloor(map, profiles) && map.interior.id === selectedMap.interior.id)
    .sort((left, right) => left.interior.level - right.interior.level || left.id.localeCompare(right.id));
}

function getLocalParentHref(href) {
  if (typeof href !== 'string' || !/^\/(?![\/\\])/.test(href)) return '';
  const localOrigin = 'https://aleria.invalid';
  try {
    const target = new URL(href, localOrigin);
    return target.origin === localOrigin ? target.pathname + target.search + target.hash : '';
  } catch {
    return '';
  }
}

export function mountMapFloorNavigation(selectedMap, maps, root = document) {
  const nav = root.querySelector('[data-role="map-floor-navigation"]');
  if (!nav) return;
  const floors = getInteriorFloors(selectedMap, maps);
  if (!floors.length) return;

  const { siteTitle, parentHref, schematic } = selectedMap.interior;
  if (siteTitle) nav.setAttribute('aria-label', `${siteTitle} – Geschosse`);

  const list = root.createElement('ul');
  list.className = 'map-floor-nav__floors';
  for (const map of floors) {
    const item = root.createElement('li');
    const current = map.id === selectedMap.id;
    const control = root.createElement(current ? 'span' : 'a');
    control.textContent = map.interior.label;
    if (current) control.setAttribute('aria-current', 'page');
    else control.href = map.link;
    item.append(control);
    list.append(item);
  }
  nav.append(list);

  const parentLink = getLocalParentHref(parentHref);
  if (parentLink) {
    const back = root.createElement('a');
    back.className = 'map-floor-nav__back';
    back.href = parentLink;
    back.textContent = 'Zur Ortsakte';
    nav.append(back);
  }
  if (schematic === true) {
    const note = root.createElement('span');
    note.className = 'map-floor-nav__note';
    note.textContent = 'Schematischer Grundriss';
    nav.append(note);
  }
  nav.hidden = false;
}

if (typeof window !== 'undefined' && window.KARTO_BOOT_STATUS === 'active') {
  mountMapFloorNavigation(window.KARTO_SELECTED_MAP, window.KartoMapRegistry.all());
}
