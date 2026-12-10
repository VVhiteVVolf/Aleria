window.KARTO_CONFIG = {
  mapId: "cenyr-celtigerns-wacht",
  title: "Celtigerns Wacht",
  documentTitle: "Celtigerns Wacht - Aleria",
  images: {
    normal: "Kartenbilder/CeltigernsWacht.png",
    regions: "Kartenbilder/CeltigernsWachtRegionen.png",
    pins: "Kartenbilder/CeltigernsWachtMarker.png",
  },
  pinSceneImages: {
    "cor-cwmfaen": "/AleriaAlmanach/assets/celtigerns-wacht/ortsansichten/cor-cwmfaen-v1.webp",
    "twr-craigffordd": "/AleriaAlmanach/assets/celtigerns-wacht/ortsansichten/twr-craigffordd-v1.webp",
  },
  defaultDominions: window.KartoDominionPresets?.forMap("cenyr-celtigerns-wacht") || [],
  storage: {
    dataPath: "Cenyr/celtigerns-wacht/data.json",
  },
};
