import { createPlaceRosterLayer } from '../place-roster/place-roster-layer.mjs?v=20261220-wohnorte';
import { createRosterPortrait, createRosterList } from '../place-roster/place-roster-members.mjs';
import { peopleGroups } from './people-model.mjs?v=20261220-wohnorte';

export function mountPeopleOverlay(runtime, config, root = document) {
  const { groups, scope, label, narrowPortraits } = config?.peopleLayer || {};
  const map = root.getElementById('map-wrap'), controls = root.getElementById('layer-btns');
  if (!groups?.length || !map || !controls || root.getElementById('lb-people')) return;
  const places = scope === 'places';
  const layer = createPlaceRosterLayer(map, runtime, {
    namespace: 'people', popupLabel: places ? 'Personen' : 'Bewohner', maxPortraits: 3, narrowPortraits, previewOnHover: false,
    countLabel: count => places ? `${count} ${count === 1 ? 'Person' : 'Personen'} an diesem Ort` : `${count} Bewohner an diesem Wohnort`,
    groupLabel: group => `${group.pin.title}: ${group.members.map(person => person.name).join(', ')}`,
    renderPortrait: createRosterPortrait, renderList: createRosterList
  });
  const toggle = root.createElement('button');
  toggle.type = 'button'; toggle.id = 'lb-people'; toggle.className = 'tbtn people-toggle place-roster-toggle';
  toggle.textContent = label || 'Personen'; toggle.setAttribute('aria-pressed', 'false');
  toggle.title = places ? 'Personen an den ihnen zugeordneten Orten ein- oder ausblenden' : 'Bewohner an ihren Wohnhäusern ein- oder ausblenden';
  if (scope === 'residences') toggle.title = 'Bewohner an ihren Wohnhäusern und Abgeordnete an ihrer Station anzeigen';
  controls.append(toggle);
  const preferenceKey = `aleria.karto.people.${config.mapId}`;
  let enabled = false, frame;
  try { enabled = localStorage.getItem(preferenceKey) === 'on'; } catch { /* session preference */ }
  function redraw() {
    toggle.classList.toggle('on', enabled); toggle.setAttribute('aria-pressed', String(enabled));
    layer.show(enabled && !runtime.isEditMode());
    if (enabled && !runtime.isEditMode()) layer.render(peopleGroups(runtime.state().pins || [], groups, { filter: runtime.activeFilter() }));
  }
  const refresh = () => { if (!frame) frame = requestAnimationFrame(() => { frame = null; redraw(); }); };
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch { /* session preference */ }
    redraw();
  });
  for (const name of ['state-changed', 'map-render', 'pins-rendered', 'edit-mode-changed', 'view-changed']) window.addEventListener(`aleria:karto:${name}`, refresh);
  window.addEventListener('resize', refresh);
  const categories = root.getElementById('cat-bar-wrap');
  if (categories) new ResizeObserver(refresh).observe(categories);
  redraw();
  return { redraw, layer };
}

if (typeof document !== 'undefined' && window.KartoRuntime) mountPeopleOverlay(window.KartoRuntime, window.KARTO_CONFIG);
