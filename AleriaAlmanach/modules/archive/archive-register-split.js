// The display registers share the original module-store namespace.
const AleriaArchiveRegisterSplit = (() => {
  const legacyTab = 'Völker & Kulturen';
  const playTab = 'Spielbereich';
  const peoplesTab = 'Völker';
  const culturalModulePaths = new Map([
    ['uisge-beatha-hueter', ['Alben', 'Fianna']],
    ['drachentanz-volkstanz', ['Cenyr', 'Bräuche und Riten']]
  ]);
  const storedSections = new WeakMap();

  function isLegacyTab(tab) {
    return tab === legacyTab;
  }

  function isDisplayTab(tab) {
    return tab === playTab || tab === peoplesTab;
  }

  function getDisplayTab(tab, path = []) {
    if (!isLegacyTab(tab)) return tab;
    const [branch, child] = path.map(part => normalizeSearchText(String(part).replaceAll('&', ' und ')));
    if (branch === 'alben' || (branch === 'cenyr' && child === 'brauche und riten')) return peoplesTab;
    return playTab;
  }

  function getGeographyTab(tab) {
    return tab === playTab ? legacyTab : tab;
  }

  function getStoredTab(tab) {
    return isDisplayTab(tab) ? legacyTab : tab;
  }

  function getPathMoves(sections = typeof SECTIONS !== 'undefined' ? SECTIONS : []) {
    return sections.filter(section => section.previousPath?.length && section.path?.length);
  }

  function findPathMove(tab, path, moves) {
    const storedTab = getStoredTab(tab);
    const previous = moves.find(section => section.tab === storedTab && section.previousPath.length <= path.length
      && section.previousPath.every((part, index) => normalizeSearchText(part) === normalizeSearchText(path[index])));
    if (previous) return previous;
    // Older links may already use the new name with different capitalization.
    // Match its own prefix length and leave the canonical folder itself untouched.
    const current = moves.find(section => section.tab === storedTab && section.path.length <= path.length
      && section.path.every((part, index) => part.toLowerCase() === String(path[index]).toLowerCase())
      && section.path.some((part, index) => part !== path[index]));
    return current && { ...current, previousPath: current.path };
  }

  function movedPath(path, move) {
    return move ? [...move.path, ...path.slice(move.previousPath.length)] : path;
  }

  function resolvePath(tab, path) {
    return movedPath(path, findPathMove(tab, path, getPathMoves()));
  }

  function getDisplayLocation(section, entry) {
    const tab = section.tab || section.key;
    const storedPath = getSectionPathParts(section);
    const path = isLegacyTab(tab) && !storedPath.length
      ? culturalModulePaths.get(entry?.id) || storedPath : resolvePath(tab, storedPath);
    return { tab: getDisplayTab(tab, path), path };
  }

  function getStoredSection(section) {
    return storedSections.get(section) || section;
  }

  // Keep the original placeholder in storage and in the editor, including
  // its legacy links. Only exclude the untouched shell from reader listings.
  function readerSections(sections) {
    return projectSections(sections).map(section => {
      const entries = section.entries || [];
      const visible = entries.filter(entry => !(entry?.id === 'ph-platzhalter'
        && entry.title === '[PLATZHALTER]' && !entry.pages?.length));
      if (entries.length === visible.length) return section;
      const display = { ...section, entries: visible };
      storedSections.set(display, getStoredSection(section));
      return display;
    });
  }

  function projectSections(sections) {
    const registers = new Map([[playTab, []], [peoplesTab, []]]);
    const first = sections.findIndex(section => isLegacyTab(section.tab || section.key));
    if (first < 0) return sections;
    const moves = getPathMoves(sections);
    for (const section of sections) {
      if (!isLegacyTab(section.tab || section.key)) continue;
      const storedPath = getSectionPathParts(section);
      const move = findPathMove(section.tab, storedPath, moves);
      const path = movedPath(storedPath, move);
      const tab = getDisplayTab(section.tab, path);
      const entries = section.entries || [];
      const formerRoot = move && storedPath.length === move.previousPath.length;
      if (formerRoot && !entries.length) continue;
      const directEntries = entries.filter(entry => path.length || !culturalModulePaths.has(entry?.id));
      const projected = {
        ...section, tab, path, key: path.length ? (move ? path.at(-1) : section.key) : tab,
        desc: !path.length && section.key === 'Kultur' ? '' : section.desc,
        ...(formerRoot ? { iconUrl: move.iconUrl, desc: move.desc, placeHref: move.placeHref, previewImage: move.previewImage } : {}),
        entries: directEntries
      };
      // Otherwise path and label helpers prefer the stored node's historical location.
      if (!path.length || move) delete projected.nodeId;
      storedSections.set(projected, section);
      registers.get(tab).push(projected);
      if (path.length) continue;

      for (const entry of entries) {
        const entryPath = culturalModulePaths.get(entry?.id);
        if (!entryPath) continue;
        const culturalSection = {
          key: entryPath.at(-1), tab: peoplesTab, path: [...entryPath], entries: [entry]
        };
        storedSections.set(culturalSection, section);
        registers.get(peoplesTab).push(culturalSection);
      }
    }

    return sections.flatMap((section, index) => {
      if (index === first) {
        return [...registers].flatMap(([tab, projected]) =>
          projected.length ? projected : [{ key: tab, tab, entries: [] }]);
      }
      return isLegacyTab(section.tab || section.key) ? [] : [section];
    });
  }

  return Object.freeze({
    isLegacyTab, isDisplayTab, getDisplayTab, getGeographyTab, getStoredTab,
    getDisplayLocation, getStoredSection, projectSections, readerSections, resolvePath
  });
})();
