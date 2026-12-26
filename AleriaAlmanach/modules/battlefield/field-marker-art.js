const motifs = new Set(['inspect','unknown','chest','loot','weapon','scroll','torch','urn','trap']);

export function markerArt(key) {
  const name=motifs.has(key) ? key : 'unknown';
  return '<img class="bf-marker-art" alt="" width="32" height="32" src="./assets/kampfkarte/interaktion/'+name+'-v1.webp">';
}

export function lootMotif(obj, entry) {
  if (obj?.kind === 'urn') return 'urn';
  if (obj?.kind === 'chest' || obj?.kind === 'lock') return 'chest';
  const item=entry?.item || entry;
  const name=item?.name || '';
  if (/fackel/i.test(name)) return 'torch';
  if (/urne|amphore/i.test(name)) return 'urn';
  if (/brief|buch|schriftrolle|pergament/i.test(name)) return 'scroll';
  if (item?.category === 'weapon' || item?.combatDefinition?.kind === 'weapon') return 'weapon';
  return 'loot';
}
export function objectIcon(o){
  return markerArt(['lock','chest'].includes(o.kind)?'chest':o.kind==='light'?'torch':
    ['event','trap'].includes(o.kind)?'unknown':'inspect');
}
