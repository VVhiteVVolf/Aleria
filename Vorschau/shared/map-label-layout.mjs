// Measure once per layout. A label may move above its own pin, never to a different place.
const gap = 5;
const overlaps = (a, b) => a.left < b.right + gap && a.right + gap > b.left
  && a.top < b.bottom + gap && a.bottom + gap > b.top;

function candidate(rect, map, dy) {
  const x = Math.max(map.left + gap, Math.min(rect.left, map.right - rect.width - gap));
  const y = Math.max(map.top + gap, Math.min(rect.top + dy, map.bottom - rect.height - gap));
  return { left: x, top: y, right: x + rect.width, bottom: y + rect.height };
}

function arrange(surface, selector) {
  const map = surface.getBoundingClientRect();
  if (!map.width || !map.height) return;
  const labels = [...surface.querySelectorAll(selector)];
  for (const label of labels) {
    label.hidden = false;
    label.style.removeProperty('translate');
  }
  const occupied = [...surface.querySelectorAll('.crest-group, .map-label-replacement')]
    .map(el => el.getBoundingClientRect()).filter(rect => rect.width && rect.height);
  const measured = labels.map(label => ({
    label, rect: label.getBoundingClientRect(),
    priority: label.matches('.is-active, :focus') ? 2 : Number(label.matches('.district-label'))
  }));
  for (const { label, rect, priority } of measured.sort((a, b) => b.priority - a.priority)) {
    if (!rect.width || !rect.height) continue;
    const offsets = [0, -rect.height - 18, 18, -rect.height - 42];
    const position = offsets.map(dy => candidate(rect, map, dy))
      .find(box => !occupied.some(other => overlaps(box, other)));
    if (!position && priority < 2) { label.hidden = true; continue; }
    const box = position || candidate(rect, map, 0);
    label.style.translate = `${box.left - rect.left}px ${box.top - rect.top}px`;
    occupied.push(box);
  }
}

// A replaced layer can change at constant size (names, assignments, toggles).
export function observeMapLabels(surfaces, selector) {
  const layout = () => surfaces.forEach(surface => arrange(surface, selector));
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(entries => {
      for (const { target } of entries) arrange(target, selector);
    });
    surfaces.forEach(surface => observer.observe(surface));
  }
  globalThis.document?.fonts?.ready?.then(layout);
  return layout;
}
