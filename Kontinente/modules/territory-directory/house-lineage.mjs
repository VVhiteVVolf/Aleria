import { isHistorical } from '../../../shared/world-directory/house-history.mjs';

function houseName(value) {
  return (value || '').normalize('NFC').trim().toLowerCase().replace(/\s+/gu, ' ')
    .replace(/^(?:haus|clan|familie) /u, '').replace(/[’‘ʼ]/gu, "'").replace(/' /gu, "'");
}

const withoutSeat = name => name.split(" o'", 1)[0];

// Keep ambiguous references unresolved even when a third candidate appears.
function indexUnique(map, key, card) {
  if (key) map.set(key, map.has(key) ? null : card);
}

function localLieges(cards) {
  const ids = new Map(), names = new Map(), shortNames = new Map();
  for (const card of cards) {
    const name = houseName(card.name);
    indexUnique(ids, card.id || card.familyId, card);
    indexUnique(names, name, card);
    indexUnique(shortNames, withoutSeat(name), card);
  }
  return card => {
    if (card.liegeId) return ids.get(card.liegeId);
    const name = houseName(card.liege);
    if (!name || name.includes('·')) return;
    const short = withoutSeat(name);
    if (short === name) return shortNames.get(name);
    if (names.has(name)) return names.get(name);
    // Wylan may appear without O'Cerrigarth. Never equate two different seats.
    const candidate = shortNames.get(short);
    if (candidate && houseName(candidate.name) === short) return candidate;
  };
}

function lineageOf(card, liegeOf) {
  const seen = new Set([card]);
  const ancestors = [];
  for (let lord = liegeOf(card); lord; lord = liegeOf(lord)) {
    if (seen.has(lord)) return [];
    seen.add(lord);
    ancestors.push(lord);
  }
  return ancestors.reverse();
}

// Resolve across the sections of this one place. Cards stay in their own
// sections, with references to the original cards for each branch heading.
export function createHouseLineage(sections) {
  const present = [], past = [];
  for (const section of sections) (isHistorical(section) ? past : present).push(...section.cards);
  const currentLiege = localLieges(present);
  const formerLiege = localLieges(past);
  const order = new Map([...present, ...past].map((card, index) => [card, index]));

  return section => {
    const liegeOf = isHistorical(section) ? formerLiege : currentLiege;
    const branches = new Map();
    for (const card of section.cards) {
      if (card.featured) continue;
      const ancestors = lineageOf(card, liegeOf);
      const lord = ancestors.at(-1);
      if (!branches.has(lord)) branches.set(lord, { ancestors, cards: [] });
      branches.get(lord).cards.push(card);
    }
    const unassigned = branches.get(undefined);
    branches.delete(undefined);
    const groups = [...branches.values()].sort((a, b) => a.ancestors.length - b.ancestors.length
      || order.get(a.ancestors.at(-1)) - order.get(b.ancestors.at(-1)));
    if (unassigned) groups.push(unassigned);
    return groups;
  };
}
