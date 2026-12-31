export function overview(pageTitle, key, image, description, stats, sceneBlocks, { imagePosition = 'center', imageWidth = 32 } = {}) {
  return {
    schemaVersion: 1, pageTitle, commentThreadKey: key, enableComments: false,
    image, imageWidth, imageTall: true, imageFit: 'cover', imagePosition,
    description, stats, sceneBlocks
  };
}

export function deckSections(decks, routes) {
  return decks.map(deck => ({
    type: 'intro',
    text: `<strong>${deck.title}</strong><p>${deck.route}</p>`
      + `<p>${deck.scenes.map(scene => routes.link(scene.id)).join(' · ')}</p>`
  }));
}

export function berthSections(quarters, routes) {
  return quarters.map(({ room, residents, fixed, extra, note }) => {
    const count = fixed ? ' · ' + (fixed === 1 ? '1 Koje' : fixed + ' Kojen') : '';
    const reserve = extra ? ' und ' + extra + ' Hängematten' : '';
    return {
      type: 'intro',
      text: `<strong>${routes.link(room)}${count}${reserve}</strong><p>${residents.join(', ')}</p><p>${note}</p>`
    };
  });
}

export function bookEntry(ship, image, pages) {
  return {
    schemaVersion: 1, id: ship.id, title: `${ship.title} · Schiffsbuch`,
    subtitle: 'Deckplan, Quartiere und Mannschaft', type: 'Schiff', category: ship.category,
    stamp: ship.stamp, image, symbol: ship.symbol,
    moduleWidth: 100, moduleHeight: 100, multipage: true,
    appendCommentsPage: false, enablePageComments: false,
    pages
  };
}
