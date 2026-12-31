// Archive directory icons for both sections and their entries. Region-specific
// artwork takes precedence over the generic context and preview fallbacks.
const AleriaArchiveSectionIcons = (() => {
  const pin = name => `../IconOrdner/Welt Pins/${name}.png`;
  const byContext = [
    [/gestüt|pferdezucht/i, 'Gestüt'], [/hafen/i, 'Großer Hafen'],
    [/osttor|westtor|südtor|nordtor|stadttor|grenzposten/i, 'Zoll - Grenzposten'],
    [/markt|basar/i, 'Marktstand'], [/kloster/i, 'Klostersiedlung'],
    [/tempel|kathedrale|heiligtum|kirche/i, 'Heiligtum'],
    [/gasthof|herberge/i, 'Gasthof'], [/taverne|schenke|wirtshaus/i, 'Taverne'],
    [/mühle|hof\b|höfe|bauern|farm/i, 'Bauernsiedlung'],
    [/anwesen|landgut/i, 'Anwesen'], [/burg|castell|festung/i, 'Kleine Burg'],
    [/wald|hain|park/i, 'Hain'], [/ruine/i, 'Antike Ruine'],
    [/stadt|zentrum/i, 'Stadt'], [/dorf|siedlung/i, 'Bauernsiedlung']
  ];
  function source(node, tab = '') {
    const label = String(node?.label || '');
    const geographyTab = AleriaArchiveRegisterSplit.getGeographyTab(tab);
    const area = sanitizeImageSrc(globalThis.AleriaGwynthorGeography?.sidebarSectionIcon?.(node?.path, geographyTab));
    if (area) return area;
    const explicit = sanitizeImageSrc(archiveThumbnailUrl(node?.section?.iconUrl || ''));
    if (explicit) return explicit;
    const context = byContext.find(([pattern]) => pattern.test(label));
    if (context) return sanitizeImageSrc(pin(context[1]));
    if (/haus|familie|stammbaum|clan/i.test(label)) return '../IconOrdner/ReiterIcons/Charakterregister/genealogy-v1.webp';
    return getArchiveDashboardTabIcon(tab) || '../IconOrdner/ReiterIcons/Weltpfade/werke.png';
  }
  function entryPresentation(entry, path, tab) {
    const geography = globalThis.AleriaGwynthorGeography;
    const geographyTab = AleriaArchiveRegisterSplit.getGeographyTab(tab);
    const emblem = sanitizeImageSrc(geography?.sidebarEntryIcon?.(entry, path, geographyTab));
    if (emblem) return { image: emblem, isEmblem: true };

    if (AleriaArchiveRegisterSplit.isLegacyTab(geographyTab) && ['Burg', 'Stadt'].includes(entry?.type)) {
      const locationEmblem = sanitizeImageSrc(entry.symbol);
      if (locationEmblem) return { image: locationEmblem, isEmblem: true };
    }

    const known = geography?.GWYNTHOR_AREA_ICONS?.[entry?.title];
    if (known) return { image: sanitizeImageSrc(known), isEmblem: false };
    const context = byContext.find(([pattern]) => pattern.test(String(entry?.title || '')));
    const image = context ? sanitizeImageSrc(pin(context[1])) : getArchiveEntryPreviewImage(entry)
      || '../IconOrdner/ReiterIcons/Weltpfade/werke.png';
    return { image, isEmblem: false };
  }
  document.addEventListener('error', event => {
    const img = event.target;
    if (img?.tagName !== 'IMG' || !img.dataset.archiveIconFallback) return;
    const fallback = img.dataset.archiveIconFallback;
    delete img.dataset.archiveIconFallback;
    img.src = fallback;
  }, true);
  return Object.freeze({ source, entryPresentation });
})();
