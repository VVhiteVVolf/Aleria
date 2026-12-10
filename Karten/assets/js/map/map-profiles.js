// Map scale controls the card layout. A pin's template controls its subject and fields.
(function (root) {
  const profiles = Object.freeze({
    overview: Object.freeze({ id: 'overview', territorialContext: true }),
    district: Object.freeze({ id: 'district', territorialContext: true }),
    place: Object.freeze({ id: 'place', territorialContext: false }),
    interior: Object.freeze({ id: 'interior', territorialContext: false }),
  });

  function isInterior(map) {
    const floor = map?.interior;
    return typeof floor?.id === 'string' && floor.id.trim().length > 0
      && Number.isInteger(floor.level)
      && typeof floor.label === 'string' && floor.label.trim().length > 0;
  }

  function forMap(map) {
    if (isInterior(map)) return profiles.interior;
    if (map?.type === 'local' || map?.type === 'city') return profiles.place;
    if (map?.type === 'region' && map.hierarchy?.at(-1)?.slug?.endsWith('-bannkreis')) return profiles.district;
    return profiles.overview;
  }

  root.KartoMapProfiles = Object.freeze({ forMap, isInterior });
})(typeof window !== 'undefined' ? window : globalThis);
