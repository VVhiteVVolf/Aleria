import { getHouseRank } from '../../../Stammbäume/assets/js/domain/house-profile.js';
import { registryPathKey } from '../../../Stammbäume/assets/js/modules/family-registry/registry-browser-model.js';
import { normalizePersonName } from '../../../js/world-identity/person-identity.js';

const regionFields = ['kingdom', 'county', 'barony'];
const fields = [...regionFields, 'seat', 'rank'];
const compareText = new Intl.Collator('de', { numeric: true }).compare;

function knownPrefix(values) {
  const path = [];
  for (const value of values) {
    if (typeof value !== 'string' || !value.trim()) break;
    path.push(value.trim());
  }
  return path;
}

function comparePaths(a, b) {
  for (let index = 0; index < Math.min(a.length, b.length); index++) {
    const difference = compareText(a[index], b[index]);
    if (difference) return difference;
  }
  return a.length - b.length;
}

function pathOption(path) {
  return { value: registryPathKey(path), label: path.at(-1), path };
}

function entryFor(family) {
  const { id, title } = family;
  const location = family.location || {};
  const canonical = knownPrefix(Array.isArray(family.folderPath) ? family.folderPath : []);
  const knownLocation = [...regionFields, 'seat'].map(field => location[field]);
  const path = Object.freeze(canonical.length ? canonical : knownPrefix(knownLocation));
  const rank = getHouseRank(family.houseRankId || location.rankId);
  const locationLabel = path.join(' › ') || knownLocation.filter(Boolean).join(' › ');
  const row = { id, title, path, rankId: rank.id, rankLabel: rank.label, locationLabel };
  const options = Object.fromEntries(regionFields.map((field, index) => [
    field, path.length > index ? [pathOption(path.slice(0, index + 1))] : []
  ]));

  // Some records use the same named place as both a regional node and their seat.
  const seatPaths = path.length >= 4 ? path.slice(3).map((_, index) => path.slice(0, index + 4))
    : location.seat && path.at(-1) === location.seat ? [path] : [];
  options.seat = seatPaths.map(pathOption);
  options.rank = [{ value: rank.id, label: rank.label, order: rank.order }];

  return {
    row, options, seatPath: seatPaths.at(-1) || [],
    text: normalizePersonName([id, title, rank.id, rank.label, ...path, ...knownLocation].join(' '))
  };
}

function directoryOptions(entries, field) {
  const unique = [...new Map(entries.flatMap(entry => entry.options[field])
    .map(option => [option.value, option])).values()];
  if (field === 'rank') return unique.sort((a, b) => a.order - b.order || compareText(a.label, b.label));
  const labelCounts = new Map();
  for (const { label } of unique) labelCounts.set(label, (labelCounts.get(label) || 0) + 1);
  return unique.sort((a, b) => compareText(a.label, b.label) || comparePaths(a.path, b.path))
    .map(option => labelCounts.get(option.label) > 1 ? { ...option, label: option.path.join(' › ') } : option);
}

export function createFamilyPickerIndex(families) {
  const entries = [...new Map(families.map(family => [family.id, entryFor(family)])).values()]
    .sort((a, b) => compareText(a.row.title, b.row.title) || compareText(a.row.id, b.row.id));
  return {
    entries,
    byId: new Map(entries.map(({ row }) => [row.id, row])),
    options: Object.fromEntries(fields.map(field => [field, directoryOptions(entries, field)]))
  };
}

function groupByPlace(entries) {
  const groups = new Map();
  for (const { row } of entries) {
    const { path } = row;
    const key = registryPathKey(path);
    if (!groups.has(key)) {
      groups.set(key, {
        key, path, label: path.at(-1) || 'Wohnort nicht eingeordnet', trail: path.slice(0, -1).join(' › '), families: []
      });
    }
    groups.get(key).families.push(row);
  }
  return [...groups.values()].sort((a, b) => Number(!a.path.length) - Number(!b.path.length) || comparePaths(a.path, b.path))
    .map(group => ({ ...group, total: group.families.length }));
}

function matchesFacet(entry, field, selected) {
  if (field === 'seat') return selected.path.every((part, index) => entry.seatPath[index] === part);
  return entry.options[field].some(option => option.value === selected.value);
}

export function queryFamilyPicker(directory, requested = {}) {
  const query = typeof requested.query === 'string' ? requested.query : '';
  const filters = { query };
  const facets = {};
  let candidates = directory.entries;
  for (const field of fields) {
    const values = new Set(candidates.flatMap(entry => entry.options[field].map(option => option.value)));
    const scoped = directory.options[field].filter(option => values.has(option.value));
    facets[field] = scoped.map(({ value, label }) => ({ value, label }));
    const selected = scoped.find(option => option.value === requested[field]);
    filters[field] = selected?.value || '';
    if (selected) candidates = candidates.filter(entry => matchesFacet(entry, field, selected));
  }
  const terms = normalizePersonName(query).split(' ').filter(Boolean);
  const hits = terms.length ? candidates.filter(({ text }) => terms.every(term => text.includes(term))) : candidates;
  return { total: hits.length, groups: groupByPlace(hits), facets, filters };
}
