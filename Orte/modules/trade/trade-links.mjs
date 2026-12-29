export function tradeUrl(id) {
  return `/Orte/handel.html?id=${encodeURIComponent(id)}`;
}

export function mapPlaceId(map) {
  const slug = map?.hierarchy?.at(-1)?.slug || '';
  if (map?.type === 'city' || (map?.type === 'local' && map.id?.endsWith('-stadtkarte'))) return slug;
  if (map?.type === 'region' && slug.endsWith('-bannkreis')) return slug.slice(0, -'-bannkreis'.length);
  return '';
}

export function hasTradePage(entry, place) {
  return entry?.status !== 'template' && Boolean(entry?.id) && (
    ['stadt', 'grossstadt', 'bannkreis', 'hafen'].includes(entry.type)
    || Boolean(place?.regionMap?.mapId?.endsWith('-bannkreis'))
    || Boolean(entry.hierarchy?.some(item => item.type === 'Bannkreis'))
    || Boolean(place?.merchants?.length)
  );
}