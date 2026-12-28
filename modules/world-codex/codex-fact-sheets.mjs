const sheetSelector = '.haeuser-info-table, .pt-s-0024, .zunft-info-table';
const compactClass = 'codex-paired-facts';

// The city scroller fills the whole row even when it contains only a few lines.
// Measure through the last visible block, independently of the scroll position.
function usedHeight(cell) {
  const panel = cell.querySelector('.orte-paired-scroll') || cell;
  const last = Array.from(panel.children).reverse().find(child => child.offsetHeight);
  return last ? last.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + panel.scrollTop : 0;
}

// Share the reading panel's rendering cycle. Keep the decision for a given row
// width so the shorter fact sheet never triggers a switch back on the next frame.
export function createFactSheetLayout() {
  const compact = new Map();

  function invalidate(target) {
    for (const row of compact.keys()) {
      if (!target || row.contains(target)) compact.set(row, 0);
    }
  }

  function update(rows) {
    // Allow at least 36rem for the facts and 30rem for the text plus their gap.
    const minWidth = 68 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const stale = [...compact].filter(([row, width]) => !rows.has(row) || !width || width !== row.clientWidth);
    for (const [row] of stale) {
      row.classList.remove(compactClass);
      compact.delete(row);
    }
    const candidates = [];
    for (const row of rows) {
      if (compact.has(row) || row.children.length !== 2) continue;
      const [copy, aside] = row.children;
      const sheet = aside.querySelector(sheetSelector);
      if (!sheet || row.clientWidth < minWidth || !sheet.offsetHeight) continue;
      // Two runs of facts roughly halve their height. Leave headroom for
      // the copy to wrap again in its slightly narrower column.
      if (usedHeight(copy) < sheet.offsetHeight * .45) candidates.push([row, row.clientWidth]);
    }
    for (const [row, width] of candidates) {
      row.classList.add(compactClass);
      compact.set(row, width);
    }
  }

  function dispose() {
    for (const row of compact.keys()) row.classList.remove(compactClass);
    compact.clear();
  }

  return { update, invalidate, dispose };
}
