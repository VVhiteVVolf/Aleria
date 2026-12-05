import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFamilyPickerIndex, queryFamilyPicker
} from '../model/family-picker-index.mjs';
import { createMatchmakerIndex } from '../model/matchmaker-index.mjs';
import { loadMatchmakerRecords } from '../model/matchmaker-source.mjs';

const city = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'];
const territory = city.slice(0, -1);
const makeFamily = (id, title, folderPath, houseRankId = 'commoner', location = {}) => (
  { id, title, folderPath, houseRankId, location }
);
const hitIds = result => result.groups.flatMap(group => group.families.map(family => family.id));
const findOption = (facets, field, label) => facets[field].find(option => option.label === label)?.value;

test('canonical town filters include its nested places and distinguish homonyms in other kingdoms', () => {
  const directory = createFamilyPickerIndex([
    makeFamily('stadtwolf', 'Haus Stadtwolf', city, 'knight-simple'),
    makeFamily('dal-farn', 'Clan Dál’Farn', [...city, 'Der Farngarten'], 'county'),
    makeFamily('hofapfel', 'Haus Hofapfel', [...city, 'Der Apfelhof'], 'knight'),
    makeFamily('nordwolf', 'Haus Nordwolf', ['Nordland', ...city.slice(1)], 'knight'),
    makeFamily('stadtast', 'Haus Stadtast', [...territory, 'Llysfaen'], 'knight')
  ]);
  const all = queryFamilyPicker(directory);
  assert(all.facets.seat.some(option => option.label === city.join(' › ')));
  assert(all.facets.seat.some(option => option.label === ['Nordland', ...city.slice(1)].join(' › ')));
  const cenyr = findOption(all.facets, 'kingdom', 'Cenyr');
  const area = queryFamilyPicker(directory, { kingdom: cenyr });
  const gwynthor = findOption(area.facets, 'seat', city.join(' › '));

  const town = queryFamilyPicker(directory, { kingdom: cenyr, seat: gwynthor });
  assert.equal(town.total, 3);
  assert.deepEqual(town.groups.map(group => group.label), ['Gwynthor', 'Der Apfelhof', 'Der Farngarten']);
  const garden = town.groups[2];
  assert.deepEqual(garden.path, [...city, 'Der Farngarten']);
  assert.equal(garden.trail, city.join(' › '));
  assert.equal(garden.total, 1);
  assert.equal(directory.byId.get('stadtwolf').rankId, 'knight');
  assert.equal(directory.byId.get('stadtwolf').rankLabel, 'Niederes Rittergeschlecht');

  const narrowed = queryFamilyPicker(directory, { seat: gwynthor, rank: 'county', query: 'dal farn gwynthor graf' });
  assert.deepEqual(hitIds(narrowed), ['dal-farn']);
  assert.equal(narrowed.filters.seat, gwynthor);
  assert.equal(narrowed.filters.rank, 'county');
});

test('geographic choices persist through text search and clear incompatible descendant selections', () => {
  const directory = createFamilyPickerIndex([
    makeFamily('a', 'Haus Albach', city, 'knight'),
    makeFamily('b', 'Haus Brellan', ['Brevanor', 'Comteyrat Tervenne', 'Marneval'], 'commoner', { seat: 'Marneval' })
  ]);
  const all = queryFamilyPicker(directory);
  const cenyr = findOption(all.facets, 'kingdom', 'Cenyr');
  const brevanor = findOption(all.facets, 'kingdom', 'Brevanor');
  const county = findOption(all.facets, 'county', 'Celtigerns Wacht');
  const seat = findOption(all.facets, 'seat', 'Gwynthor');
  const noHits = queryFamilyPicker(directory, { kingdom: cenyr, county, seat, rank: 'knight', query: 'kein Treffer' });
  assert.equal(noHits.total, 0);
  assert.equal(noHits.filters.county, county);
  assert.equal(noHits.filters.seat, seat);
  assert.equal(noHits.filters.rank, 'knight');
  const reset = queryFamilyPicker(directory, { kingdom: brevanor, county, seat, rank: 'knight' });
  assert.equal(reset.filters.county, '');
  assert.equal(reset.filters.seat, '');
  assert.equal(reset.filters.rank, '');
  assert.deepEqual(reset.facets.county.map(option => option.label), ['Comteyrat Tervenne']);
  assert.deepEqual(reset.facets.seat.map(option => option.label), ['Marneval']);
  assert.deepEqual(hitIds(reset), ['b']);
});

test('unclassified geography does not become a missing tier or a current seat', () => {
  const village = ['Reich', 'Westen', 'Haselbrück'];
  const directory = createFamilyPickerIndex([
    makeFamily('ohne', 'Haus Ohne', [], 'commoner', { county: 'Westen', seat: 'Haselbrück' }),
    makeFamily('alt', 'Haus Alt', village, 'commoner', { seat: 'Ehemals Haselbrück' }),
    makeFamily('jung', 'Haus Jung', village, 'commoner', { seat: 'Haselbrück' }),
    makeFamily('hof', 'Haus Hof', [...village, 'Hofblick'])
  ]);
  const all = queryFamilyPicker(directory, { query: 'haselbruck' });
  assert.deepEqual(all.facets.kingdom.map(option => option.label), ['Reich']);
  assert.deepEqual(all.groups.at(-1).path, []);
  assert.deepEqual(all.groups.at(-1).families.map(family => family.id), ['ohne']);
  const seat = findOption(all.facets, 'seat', 'Haselbrück');
  assert.deepEqual(hitIds(queryFamilyPicker(directory, { seat })), ['jung', 'hof']);
  assert.deepEqual(hitIds(queryFamilyPicker(directory, { query: 'ehemals haselbruck' })), ['alt']);
});

test('the real register supports name, rank and canonical Bannkreis searches', async () => {
  const index = createMatchmakerIndex(await loadMatchmakerRecords({ storage: null }));
  const directory = createFamilyPickerIndex(index.families);
  assert.equal(directory.byId.size, index.families.length);
  const source = queryFamilyPicker(directory);
  const cenyr = findOption(source.facets, 'kingdom', 'Cenyr');
  const county = findOption(queryFamilyPicker(directory, { kingdom: cenyr }).facets, 'county', 'Celtigerns Wacht');
  const barony = findOption(queryFamilyPicker(directory, { kingdom: cenyr, county }).facets, 'barony', 'Llamreis Ankunft');
  const seat = findOption(queryFamilyPicker(directory, { kingdom: cenyr, county, barony }).facets, 'seat', 'Gwynthor');
  assert(cenyr && county && barony && seat);
  assert(hitIds(queryFamilyPicker(directory, { seat, query: 'clawdd gwynthor' })).includes('haus-clawdd'));
  assert(hitIds(queryFamilyPicker(directory, { seat, query: 'brandyddyn burger' })).includes('haus-brandyddyn'));
  const orchard = queryFamilyPicker(directory, { seat, query: 'afelwyn obstplantage' });
  assert(orchard.groups.some(group => group.path.at(-2) === 'Gwynthor' && group.families.some(family => family.id === 'haus-afelwyn')));
});
