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

  function getDisplayLocation(section, entry) {
    const tab = section.tab || section.key;
    const storedPath = getSectionPathParts(section);
    const path = isLegacyTab(tab) && !storedPath.length
      ? culturalModulePaths.get(entry?.id) || storedPath : storedPath;
    return { tab: getDisplayTab(tab, path), path };
  }

  function getStoredSection(section) {
    return storedSections.get(section) || section;
  }

  function projectSections(sections) {
    const registers = new Map([[playTab, []], [peoplesTab, []]]);
    const first = sections.findIndex(section => isLegacyTab(section.tab || section.key));
    if (first < 0) return sections;
    for (const section of sections) {
      if (!isLegacyTab(section.tab || section.key)) continue;
      const { tab, path } = getDisplayLocation(section);
      const entries = section.entries || [];
      const directEntries = entries.filter(entry => path.length || !culturalModulePaths.has(entry?.id));
      const projected = {
        ...section, tab, key: path.length ? section.key : tab,
        desc: !path.length && section.key === 'Kultur' ? '' : section.desc,
        entries: directEntries
      };
      // The persisted root node supplies its historical title to the label helper.
      if (!path.length) delete projected.nodeId;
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
    getDisplayLocation, getStoredSection, projectSections
  });
})();
