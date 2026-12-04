export const CENYR_PLAY_ARCHIVE_TAB = 'Völker & Kulturen';

export const locationModuleId = (location, area) =>
  area.id && area.id !== location.id ? `${location.id}-${area.id}` : location.id;

const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function locationSceneLink(entryId, sceneId, title) {
  const thread = `${entryId}::session:${sceneId}`;
  const href = `./AleriaAlmanach.html?entry=${encodeURIComponent(entryId)}&amp;thread=${encodeURIComponent(thread)}`;
  return `<a href="${href}">${escapeText(title)}</a>`;
}

function buildLocationScene(location, scene, image, introSupplement) {
  return {
    schemaVersion: 1,
    pageTitle: scene.title,
    commentThreadKey: scene.id,
    sessionPage: true,
    image,
    imageWidth: 32,
    imageFit: 'cover',
    imagePosition: 'center',
    imageTall: true,
    sessionIntro: scene.intro.map(line => `<p>${line}</p>`).join('') + introSupplement,
    sessionLocation: `${location.title} · ${scene.title}`,
    sessionStatus: 'active',
    sessionParticipants: [],
    sessionEmptyTitle: scene.title,
    sessionEmptyText: 'Hier kann eine neue Szene beginnen.',
    sessionDateAleria: { year: null, month: null, day: null }
  };
}

export function buildLocationModule(location, path, area, { getSceneImage, getIntroSupplement }) {
  const pages = area.scenes.map((scene, index) =>
    buildLocationScene(location, scene, getSceneImage(scene), getIntroSupplement(scene, index)));
  return {
    id: locationModuleId(location, area),
    title: area.title,
    subtitle: location.subtitle,
    type: location.type,
    category: path.at(-1),
    image: pages[0].image,
    previewImage: pages[0].image,
    symbol: location.symbol,
    stamp: `${path.at(-1)} · ${path[1]} · Cenyr`,
    moduleWidth: 100,
    moduleHeight: 100,
    schemaVersion: 1,
    multipage: true,
    appendCommentsPage: false,
    enablePageComments: true,
    sessionCast: [],
    sessionCastDetails: [],
    pages
  };
}
