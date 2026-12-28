export const TEAM_NAME = 'Celtigerns Drachen';
export const guildArt = name => `./assets/gwynthor-arena/gilde/${name}.webp`;

// Nur hier freigeschaltete Porträts gelangen in die Kaderansichten.
const portraits = new Map([['gwynthor/nerys', 'nerys']]);

export function fighterPortrait(clubId, rankId, fighterId) {
  const portrait = portraits.get(`${clubId}/${fighterId}`);
  if (portrait) return guildArt(`portraits/${portrait}`);
  return guildArt(clubId === 'gwynthor' ? `kader-${rankId}` : `kader-${clubId}-${rankId}`);
}