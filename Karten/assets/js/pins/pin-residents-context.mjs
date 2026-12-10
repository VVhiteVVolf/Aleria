import { getHouseRank } from '../../../../Stammbäume/assets/js/domain/house-profile.js';
import { loadHouseholdCatalog } from '../../../modules/households/household-catalog.mjs';
import {
  householdSeatName, matchesHouseholdMap, normalizePlace, residentsForPin,
} from '../../../modules/households/household-model.mjs';

const empty = () => ({ status: 'empty', groups: [] });
const isPlace = (pin, editMode) => pin && pin.kind !== 'text' && (editMode || !pin.secret);
const isSamePin = (a, b) => a === b || Boolean(a.id && a.id === b.id);

function residenceRank(family, seatKey, map) {
  const local = family.residences.filter(residence => matchesHouseholdMap(residence, map));
  const exact = local.find(residence => normalizePlace(residence.seat) === seatKey);
  if (exact) return getHouseRank(exact.rank);

  const known = (local.length ? local : family.residences)
    .map(residence => getHouseRank(residence.rank));
  const [rank] = known;
  return rank && known.every(other => other.id === rank.id) ? rank : getHouseRank();
}

export function readPinResidents(pin, map, index, { pins = [], dominions = [], editMode = false } = {}) {
  if (!isPlace(pin, editMode) || !map || !index) return empty();
  if (!editMode && pins.some(other => other.secret && isSamePin(pin, other))) return empty();
  const seatName = householdSeatName(pin, dominions);
  const seatKey = normalizePlace(seatName);
  const uniqueTitle = Boolean(seatKey) && !pins.some(other => !isSamePin(pin, other) && isPlace(other, editMode)
    && normalizePlace(householdSeatName(other, dominions)) === seatKey);
  const families = residentsForPin(pin, map, index, { uniqueTitle, seatName })
    .filter(family => family.status === 'active' && family.role !== 'Neu zugesprochenes Lehen');

  const groups = new Map();
  for (const family of families) {
    const { id, name, href, crest, role } = family;
    const rank = residenceRank(family, seatKey, map);
    if (!groups.has(rank.id)) groups.set(rank.id, { ...rank, families: [] });
    groups.get(rank.id).families.push({ id, name, href, crest, rank: rank.label, role });
  }
  const ordered = [...groups.values()]
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, 'de'))
    .map(({ id, label, families: entries }) => ({
      id, label, families: entries.sort((a, b) => a.name.localeCompare(b.name, 'de')),
    }));
  return ordered.length ? { status: 'ready', groups: ordered } : empty();
}

export async function loadPinResidents(pin) {
  const runtime = window.KartoRuntime;
  if (!runtime || !isPlace(pin, runtime.isEditMode())) return empty();
  if (Array.isArray(pin.residentFamilyIds) && !pin.residentFamilyIds.length) return empty();
  const map = window.KARTO_SELECTED_MAP;
  if (!map) return empty();
  const index = await loadHouseholdCatalog().catch(() => null);
  if (!index) return { status: 'unavailable', groups: [] };
  return readPinResidents(pin, map, index, {
    pins: runtime.state().pins || [],
    dominions: runtime.dominions(),
    editMode: runtime.isEditMode(),
  });
}
