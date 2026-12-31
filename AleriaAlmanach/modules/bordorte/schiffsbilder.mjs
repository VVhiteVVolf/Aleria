import thumbnails from '../archive/thumbnails/manifest.json' with { type: 'json' };

export function shipArtwork(art, prefix = '') {
  function artworkPath(key) {
    const item = art.active.find(image => image.key === key);
    if (!item) throw Error(`Fehlendes Schiffsbild: ${key}`);
    return item.path;
  }
  return {
    illustration(key) {
      const id = key === prefix ? key : [prefix, key].filter(Boolean).join('-');
      return artworkPath(id).replace(/^AleriaAlmanach\//, './');
    },
    sidebarIcon(id) {
      const source = artworkPath(['sidebar', prefix, id].filter(Boolean).join('-'));
      const path = Object.keys(thumbnails).find(key => thumbnails[key].path === source);
      if (!path) throw Error(`Fehlende Registervorschau: ${source}`);
      return `./modules/archive/${path}`;
    }
  };
}
