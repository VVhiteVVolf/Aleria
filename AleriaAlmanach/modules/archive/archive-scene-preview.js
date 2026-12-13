// Module cards select illustrated scenes independently of navigation icons.
const archiveNonSceneAsset = /(?:^|[\/_ .-])(?:avatar(?:s)?|banner(?:s)?|coat-of-arms|crest(?:s)?|emblem(?:s)?|flag(?:s)?|goods|icons?|items?|karte(?:n)?|ladenschild|leseprobe|map(?:s)?|pin(?:s)?|placeholder|platzhalter|portrait(?:s)?|porträt(?:s)?|schriftprobe|schild|silhouett(?:e|es|en)|specimen|symbol(?:s)?|wappen)(?:$|[\/_ .-])/i;
const archiveSceneAsset = /(?:^|[\/_ .-])(?:aussenansicht|courtyard|exterior|innenraum|scene(?:s)?|szene(?:n)?)(?:$|[\/_ .-])/i;

function archivePreviewAssetKey(value, localOnly = false) {
  if (!value) return '';
  try {
    const url = new URL(value, 'https://aleria.invalid/AleriaAlmanach/AleriaAlmanach.html');
    if (localOnly && url.origin !== 'https://aleria.invalid') return '';
    return decodeURIComponent(url.pathname).toLowerCase();
  } catch {
    return '';
  }
}

// Keep the full-size source on scene pages, user images and remote storage.
function archiveThumbnailUrl(value) {
  if (typeof ARCHIVE_THUMBNAIL_PATHS === 'undefined') return value;
  return ARCHIVE_THUMBNAIL_PATHS[archivePreviewAssetKey(value, true)] || value;
}

function getArchiveEntryScenePreviewImage(entry) {
  if (!entry) return '';
  const pages = Array.isArray(entry.pages) ? entry.pages.filter(page => page && !page._commentsPage) : [];
  const knownPortraitsAndMarks = new Set([
    entry.symbol, entry.crest,
    ...pages.flatMap(page => [page.guild?.crestImage, page.characterInventory?.portrait, page.biography?.portrait,
      page.biographyPage ? page.image : ''])
  ].map(value => archivePreviewAssetKey(value)).filter(Boolean));
  const scenePages = pages.filter(page => page.sessionPage);
  const sceneKeys = new Set(scenePages.map(page => archivePreviewAssetKey(page.image)).filter(Boolean));
  const useScene = (value, { approved = false } = {}) => {
    const path = archivePreviewAssetKey(value);
    if (!path || archiveNonSceneAsset.test(path) || (!approved && knownPortraitsAndMarks.has(path))) return '';
    return approved || sceneKeys.has(path) || archiveSceneAsset.test(path) ? sanitizeImageSrc(value) : '';
  };

  const curated = typeof ARCHIVE_SCENE_PREVIEW_ART !== 'undefined' && Object.hasOwn(ARCHIVE_SCENE_PREVIEW_ART, entry.id)
    ? ARCHIVE_SCENE_PREVIEW_ART[entry.id] : '';
  return useScene(curated, { approved: true })
    || useScene(entry.previewImage)
    || useScene(entry.image)
    || scenePages.map(page => useScene(page.image)).find(Boolean)
    || pages.map(page => useScene(page.image)).find(Boolean)
    || '';
}
