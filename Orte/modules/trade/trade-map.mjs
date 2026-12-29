import { resources, resourceIcon } from './resources.mjs';

const tools = '/AleriaAlmanach/public/assets/archive-handbook/werkzeuge/';
const symbols = {
  Stadt: 'crown-v1.webp', Kontor: 'coin-v1.webp', Gasthof: 'bottle-v1.svg',
  Jagdhaus: 'leaf-v1.webp', Transport: 'path-v1.svg', Stadtsitz: 'key-v1.svg'
};
const scales = [1, 1.5, 2, 3, 4, 6];
const coordinate = value => Number.isFinite(value) && value >= 0 && value <= 1;

function icon(site, selectedGood) {
  const inferred = [...(site.typical || []), ...(site.typicalNeeds || [])];
  const good = selectedGood || site.produces?.[0] || inferred[0];
  if (Object.hasOwn(resources, good)) return resourceIcon(good);
  return `<img alt="" src="${tools}${symbols[site.kind] || 'home-v1.svg'}">`;
}

// Keep each marker on a real position. A selected site anchors its own group.
function groupSites(sites, selected, width, height, spacing) {
  const groups = [];
  const ordered = selected ? [selected, ...sites.filter(site => site !== selected)] : sites;
  for (const site of ordered) {
    const group = groups.find(({ anchor }) =>
      Math.abs(site.x - anchor.x) * width < spacing && Math.abs(site.y - anchor.y) * height < spacing);
    if (group) group.sites.push(site);
    else groups.push({ anchor: site, sites: [site] });
  }
  return groups;
}

function pin({ anchor, sites }, selected, good) {
  const button = document.createElement('button');
  const label = sites.length > 1 ? `${sites.length} Orte bei ${anchor.name} auswählen` : anchor.name;
  button.type = 'button';
  button.className = 'tm-pin';
  button.style.left = `${anchor.x * 100}%`;
  button.style.top = `${anchor.y * 100}%`;
  button.setAttribute('aria-label', label);
  button.title = sites.map(site => site.name).join(' · ');
  button.setAttribute('aria-pressed', String(anchor === selected));
  button.innerHTML = icon(anchor, good);
  const assumed = good ? anchor.typical?.includes(good) || anchor.typicalNeeds?.includes(good)
    : !anchor.produces?.length && (anchor.typical?.length || anchor.typicalNeeds?.length);
  if (assumed) button.classList.add('tm-assumed');
  if (sites.length > 1) {
    button.setAttribute('aria-expanded', 'false');
    const count = document.createElement('b');
    count.textContent = sites.length;
    button.append(count);
  }
  return button;
}

// Touch and keyboard use native scrolling. A mouse can also drag the zoomed map.
function enablePan(view, options) {
  let start;
  view.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button || event.target.closest('button') || !view.hasAttribute('data-zoomed')) return;
    start = { x: event.clientX + view.scrollLeft, y: event.clientY + view.scrollTop };
    view.setPointerCapture(event.pointerId);
  }, options);
  view.addEventListener('pointermove', event => {
    if (!start || !view.hasPointerCapture(event.pointerId)) return;
    view.scrollLeft = start.x - event.clientX;
    view.scrollTop = start.y - event.clientY;
  }, options);
  view.addEventListener('lostpointercapture', () => { start = null; }, options);
}

export function mountMap(root, { src, name, sites = [], selectedId, good, onSelect }) {
  const points = sites.filter(site => coordinate(site.x) && coordinate(site.y));
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const map = document.createElement('section');
  map.className = 'trade-atlas';
  map.setAttribute('aria-label', name);
  map.innerHTML = `
    <div class="tm-bar">
      <button type="button" data-zoom="-1" aria-label="Karte verkleinern">−</button>
      <output>100 %</output>
      <button type="button" data-zoom="1" aria-label="Karte vergrößern">+</button>
      <button type="button" data-zoom="0">Gesamtkarte</button>
    </div>
    <div class="tm-frame">
      <div class="tm-view" tabindex="0" role="region" aria-label="Kartenausschnitt">
        <div class="tm-sheet"><div class="tm-plot">
          <img class="tm-image" draggable="false"><div class="tm-pins"></div>
        </div></div>
      </div>
      <div class="tm-choice" hidden>
        <header>Ort auswählen<button type="button" data-close aria-label="Ortsliste schließen">×</button></header>
        <div class="tm-list"></div>
      </div>
    </div>
    <div class="tm-legend">
      <span>${icon({ produces: ['getreide'] })} Erzeugnis</span>
      <span>${icon({ kind: 'Stadt' })} Ort</span>
      <span><b>3</b> Ortsgruppe</span>
      <span><i></i> Auswahl</span>
    </div>
    <div class="tm-status" role="status"></div>`;
  const get = selector => map.querySelector(selector);
  if (!points.length) get('.tm-legend').remove();
  const frame = get('.tm-frame'), view = get('.tm-view'), image = get('.tm-image');
  const plot = get('.tm-plot'), pins = get('.tm-pins'), choice = get('.tm-choice');
  const groups = new WeakMap();
  let selected = points.find(site => site.id === selectedId);
  let level = 0, trigger, failed = false;

  function close(restore = false) {
    if (!trigger) return;
    choice.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) trigger.focus({ preventScroll: true });
    trigger = null;
  }

  function choose(button, members) {
    close();
    trigger = button;
    trigger.setAttribute('aria-expanded', 'true');
    get('.tm-list').replaceChildren(...members.map(site => {
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.site = site.id;
      option.setAttribute('aria-pressed', String(site === selected));
      option.innerHTML = icon(site, good);
      option.append(site.name);
      return option;
    }));
    choice.hidden = false;
    get('.tm-list').scrollTop = 0;
    get('.tm-list button').focus({ preventScroll: true });
  }

  function draw(focus = selected, restoreFocus = false) {
    if (controller.signal.aborted) return;
    get('.tm-status').textContent = failed ? 'Die Karte konnte nicht geladen werden.'
      : selected?.name || (points.length ? 'Einen Ort auf der Karte wählen.' : 'Keine Orte mit Kartenposition.');
    get('[data-zoom="-1"]').disabled = !level || !image.naturalWidth;
    get('[data-zoom="1"]').disabled = level === scales.length - 1 || !image.naturalWidth;
    get('[data-zoom="0"]').disabled = !level;
    view.toggleAttribute('data-zoomed', level > 0);
    get('output').value = `${scales[level] * 100} %`;
    if (!image.naturalWidth || !frame.clientWidth) return;
    close();
    const ratio = image.naturalWidth / image.naturalHeight;
    const gap = parseFloat(getComputedStyle(map).getPropertyValue('--tm-gap')) || 44;
    const fit = Math.min(frame.clientWidth - gap, (frame.clientHeight - gap) * ratio);
    plot.style.width = `${Math.max(1, fit) * scales[level]}px`;
    const { width, height } = plot.getBoundingClientRect();
    const clusters = groupSites(points, selected, width, height, gap);
    pins.replaceChildren(...clusters.map(group => {
      const button = pin(group, selected, good);
      groups.set(button, group.sites);
      return button;
    }));
    if (focus) {
      view.scrollLeft = width * focus.x + gap / 2 - view.clientWidth / 2;
      view.scrollTop = height * focus.y + gap / 2 - view.clientHeight / 2;
    }
    if (restoreFocus) get('.tm-pin[aria-pressed="true"]')?.focus({ preventScroll: true });
  }

  function select(id) {
    selected = points.find(point => point.id === id);
    draw(selected, pins.contains(document.activeElement) || choice.contains(document.activeElement));
  }

  enablePan(view, options);
  map.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return close();
    if (button.hasAttribute('data-close') || button === trigger) return close(true);
    if (button.hasAttribute('data-zoom')) {
      const step = Number(button.dataset.zoom);
      const bounds = plot.getBoundingClientRect(), viewport = view.getBoundingClientRect();
      const center = !level && selected ? selected : {
        x: (viewport.left + view.clientWidth / 2 - bounds.left) / bounds.width,
        y: (viewport.top + view.clientHeight / 2 - bounds.top) / bounds.height
      };
      level = step ? level + step : 0;
      return draw(center);
    }
    const members = groups.get(button);
    if (members?.length > 1) return choose(button, members);
    const id = members?.[0].id ?? button.dataset.site;
    select(id);
    onSelect(id);
  }, options);
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape' && trigger) {
      event.stopPropagation();
      close(true);
    }
  }, options);
  image.addEventListener('load', () => {
    frame.style.aspectRatio = image.naturalWidth / image.naturalHeight;
    draw();
  }, options);
  image.addEventListener('error', () => { failed = true; draw(); }, options);
  image.alt = name;
  image.src = src;
  root.replaceChildren(map);
  const observer = new ResizeObserver(() => draw());
  observer.observe(frame);
  draw();
  return { select, destroy() { controller.abort(); observer.disconnect(); map.remove(); } };
}
