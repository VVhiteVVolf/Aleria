import { WAISENHAUS_CHILDREN } from './waisenhaus-children.mjs';

// Use the permanent resident key, independent of display names and tree positions.
export function childCharacterId(id) {
  if (!WAISENHAUS_CHILDREN.some(child => child.id === id)) {
    throw new Error(`Kein belegter Waisenhausplatz für ${id}.`);
  }
  return `person--gwynthor-waisenhaus--${id}`;
}
