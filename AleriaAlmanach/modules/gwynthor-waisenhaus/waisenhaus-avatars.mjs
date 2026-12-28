import { WAISENHAUS_CHILDREN } from './waisenhaus-children.mjs';

// Reihenfolge im Werkstattbogen, jeweils von links oben nach rechts unten.
const basic = [
  'Neutral', 'Freundlich', 'Nachdenklich',
  'Skeptisch', 'Überrascht', 'Genervt',
  'Entschlossen', 'Verärgert', 'Unsicher'
];

const responsibility = [
  'Fehler bemerkt', 'Das war ich', 'Beschämt',
  'Es tut mir leid', 'Zuhören', 'Keine Ausrede',
  'Dafür stehe ich ein', 'Wiedergutmachen', 'Versprochen'
];

function reactions(id, set, labels) {
  const root = '/AleriaAlmanach/assets/gwynthor-waisenhaus/avatars';
  return labels.map((label, index) => ({
    img: `${root}/${id}/${set}-${String(index + 1).padStart(2, '0')}.webp`,
    label
  }));
}

export function childAvatars(id) {
  if (!WAISENHAUS_CHILDREN.some(child => child.id === id)) return [];
  const avatars = reactions(id, 'set-01', basic);
  if (id === 'maelric') avatars.push(...reactions(id, 'verantwortung', responsibility));
  return avatars;
}
