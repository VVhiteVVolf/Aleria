const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const pillGap = 6;
const pillMargin = 4;
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.width + pillGap, b.x + b.width + pillGap) - Math.max(a.x, b.x))
  * Math.max(0, Math.min(a.y + a.height + pillGap, b.y + b.height + pillGap) - Math.max(a.y, b.y));

function findFreePillPosition(anchor, size, viewport, placed) {
  const { width, height } = size;
  const maxX = viewport.width - width - pillMargin;
  const maxY = viewport.height - height - pillMargin;
  const centerX = anchor.x - width / 2;
  const centerY = anchor.y - height / 2;
  const distance = box => Math.abs(box.x + box.width / 2 - anchor.x) + Math.abs(box.y + box.height / 2 - anchor.y);
  // Align with nearby pill edges to find room on dense maps without testing every pixel.
  const nearby = [...placed].sort((a, b) => distance(a) - distance(b)).slice(0, 10);
  const xs = new Set([pillMargin, maxX, clamp(centerX, pillMargin, maxX)]);
  const ys = new Set([pillMargin, maxY, clamp(centerY, pillMargin, maxY)]);
  for (const box of nearby) {
    const left = box.x - width - pillGap, right = box.x + box.width + pillGap;
    const above = box.y - height - pillGap, below = box.y + box.height + pillGap;
    if (left >= pillMargin) xs.add(left);
    if (right <= maxX) xs.add(right);
    if (above >= pillMargin) ys.add(above);
    if (below <= maxY) ys.add(below);
  }
  let closest, closestDistance = Infinity;
  for (const y of ys) for (const x of xs) {
    const candidate = { x, y, width, height };
    const shift = distance(candidate);
    if (shift >= closestDistance || placed.some(other => overlap(candidate, other) > 0)) continue;
    closest = candidate;
    closestDistance = shift;
  }
  return closest;
}

export function layoutRosterPopup(group, viewport, contentHeight) {
  const width = Math.max(48, Math.min(360, viewport.width - 16));
  const belowY = group.y + group.height + 8;
  const belowSpace = viewport.height - belowY - 8, aboveSpace = group.y - 16;
  const below = belowSpace >= Math.min(480, contentHeight) || belowSpace >= aboveSpace;
  const maxHeight = Math.max(48, Math.min(480, below ? belowSpace : aboveSpace));
  const height = Math.min(contentHeight, maxHeight);
  return { width, maxHeight, x: clamp(group.x, 8, viewport.width - width - 8),
    y: below ? belowY : Math.max(8, group.y - height - 8) };
}

// Work in viewport pixels so crests keep a readable size at every zoom level.
export function layoutPlaceRosters(groups, { image, transform, viewport, memberCount = group => group.members.length, extraWidth = () => 0, maxPortraits = 5 }) {
  const placed = [];
  const height = 43;
  if (viewport.width <= 2 * pillMargin || viewport.height < height + 2 * pillMargin) return placed;
  for (const group of groups) {
    const anchor = { x: group.pin.x * image.width * transform.z + transform.x, y: group.pin.y * image.height * transform.z + transform.y };
    if (anchor.x < 0 || anchor.y < 0 || anchor.x > viewport.width || anchor.y > viewport.height) continue;
    const count = memberCount(group);
    const width = Math.min(viewport.width - 2 * pillMargin, Math.min(count, maxPortraits) * 32 + (count > maxPortraits ? 32 : 0) + extraWidth(group) + 12);
    const candidates = [[18, -70], [-width - 18, -70], [18, 24], [-width - 18, 24], [-width / 2, -105], [-width / 2, 60]]
      .map(([dx, dy]) => ({ x: clamp(anchor.x + dx, pillMargin, viewport.width - width - pillMargin),
        y: clamp(anchor.y + dy, pillMargin, viewport.height - height - pillMargin), width, height }));
    let box, bestOverlap = Infinity;
    for (const candidate of candidates) {
      const area = placed.reduce((sum, other) => sum + overlap(candidate, other), 0);
      if (area < bestOverlap) { box = candidate; bestOverlap = area; }
      if (bestOverlap === 0) break;
    }
    if (bestOverlap > 0) box = findFreePillPosition(anchor, { width, height }, viewport, placed) || box;
    placed.push({ ...group, ...box, anchor });
  }
  return placed;
}
