import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaceResidents } from '../place-residents.mjs';
import { reconcileHouseGroups } from '../house-placement.mjs';

const region = [{ type: 'Land', name: 'Cenyr' }, { type: 'Grafschaft', name: 'Celtigerns Wacht' }];
const city = {
  id: 'gwynthor', name: 'Gwynthor',
  hierarchy: [...region, { type: 'Bannkreis', name: 'Gwynthors Bannkreis' }, { type: 'Großstadt', name: 'Gwynthor' }]
};
const other = {
  id: 'mwyncreig', name: 'Mwyncreig', aliases: ['Mwyncraig'],
  hierarchy: [...region, { type: 'Bannkreis', name: 'Mwyncreig – Bannkreis' }, { type: 'Dorf', name: 'Mwyncreig' }]
};
function household(id, seat, overrides = {}) {
  const profile = { kingdom: 'Cenyr', county: 'Celtigerns Wacht', seat, rankId: 'commoner', ...overrides };
  return { id, name: 'Haus ' + id, profile, placements: [{ profile }], rank: 'Bürgerliches Haus' };
}
const ids = selection => selection.residents.map(family => family.id);

test('a city includes only residents, its named district and registered local sites', () => {
  const farm = { id: 'hof', name: 'Hof Eiche', hierarchy: [...region,
    { type: 'Bannkreis', name: 'Bannkreis Gwynthor' }, { type: 'Hof', name: 'Hof Eiche' }] };
  const inn = { id: 'inn', name: 'Roter Hahn', hierarchy: [...city.hierarchy, { type: 'Einrichtung', name: 'Roter Hahn' }] };
  const families = [
    household('city', 'Gwynthor'), household('district', 'Bannkreis Gwynthor · Mühle'),
    household('farm', farm.name), household('inn', inn.name), household('neighbor', 'Mwyncreig', { liegeHouseName: 'Gwynthor' }),
    household('former', 'Antikes Gwynthor'), household('foreign', 'Gwynthor', { kingdom: 'Anderswo' }),
    household('county', 'Celtigerns Wacht'), household('alias', 'Mwyncraig')
  ];
  const select = createPlaceResidents({ families, places: [city, other, farm, inn] });
  assert.deepEqual(ids(select(city)), ['city', 'district', 'farm', 'inn']);
  assert.deepEqual(ids(select(other)), ['neighbor', 'alias']);
  assert.deepEqual(ids(select(farm)), ['farm']);
});

test('public district pins confirm exact farm addresses without assigning a business contact', () => {
  const names = ['Die Afelwyn-Obstplantage', 'Der Gwerfil-Hof', 'Hof Caehelyg', 'Der Cyffiniau-Hof', 'Bradrhith Hof'];
  const farms = names.map(name => household(name, name));
  const families = [...farms, household('Haus Draig', 'Mwyncreig'), household('other county', names[0], { county: 'Elsewhere' })];
  const { residents } = createPlaceResidents({ families, places: [city] })(city);
  assert.deepEqual(residents.map(family => family.profile.seat), names);
});

test('territory cards corroborate only the named house and its precise manor address', () => {
  const families = [household('a', 'Hof Grün'), household('b', 'Hof Grün'), household('c', 'Mwyncreig')];
  const cards = [{ id: 'a', seat: 'Hof Grün · Gwynthor' }, { id: 'c', seat: 'Bannkreis Gwynthor · Hof Grün' }];
  const territories = [{ content: { view: { familySections: [{ cards }] } } }];
  const select = createPlaceResidents({ families, places: [city, other], territories });
  assert.deepEqual(ids(select(city)), ['a']);
  assert.deepEqual(ids(select(other)), ['c']);
});

test('local additional placements and unambiguous households abroad retain the right address and liege', () => {
  const origin = { kingdom: 'Weisenfluh', county: 'Weislauf', liegeHouseName: 'Haus Weißmann' };
  const branch = household('Sonnenfels', 'Burg Sonnenfels', { ...origin, secondarySeats: ['Gwynthor · Die Lachende Nixe'] });
  const exile = household('exile', 'West', origin);
  exile.placements.push({ profile: { kingdom: 'Cenyr', seat: 'Gwynthor', liegeHouseName: 'Haus Draig' }, rank: '' });
  const local = household('secondary', 'Gwynthor', { secondarySeats: ['Mwyncraig'] });
  const families = [branch, exile, local];
  const select = createPlaceResidents({ families, places: [city, other] });
  const [house, guest] = select(city).residents;
  assert.equal(house.profile.seat, 'Gwynthor · Die Lachende Nixe (weiterer Sitz)');
  assert.equal(house.profile.liegeHouseName, '');
  assert.equal(guest.profile.liegeHouseName, 'Haus Draig');
  assert.equal(guest.rank, '');
  assert.equal(branch.profile.liegeHouseName, 'Haus Weißmann');
  assert.equal(select(other).residents[0].profile.seat, 'Mwyncreig (weiterer Sitz)');
  const ambiguous = createPlaceResidents({ families, places: [city, { ...city, id: 'second' }] });
  assert.ok(!ids(ambiguous(city)).includes('Sonnenfels'));
});

test('broad jurisdiction and foreign cards are removed while attested local and historical cards survive', () => {
  const families = [household('local', 'Gwynthor'), household('broad', ''), household('old', 'Ehemals Gwynthor', { county: 'Historisch · Celtigerns Wacht' })];
  const houses = [{ title: 'Häuser', items: [
    { familyId: 'broad', seat: 'Celtigerns Wacht' }, { name: 'Haus Gast', seat: 'Mwyncreig' },
    { name: 'Haus Frei', seat: 'Gwynthor' }, { name: 'Haus local', seat: 'Gwynthor · Gasthof' }
  ] }, { title: 'Frühere Häuser', items: [{ familyId: 'old', seat: 'Gwynthor' }] }];
  const { residents, misplacedIds, groups } = createPlaceResidents({ families, places: [city, other] })({ ...city, content: { houses } });
  assert.deepEqual(residents.map(family => family.id), ['local']);
  const result = reconcileHouseGroups(groups, residents, { knownFamilies: families, misplacedIds });
  assert.deepEqual(result[0].items.map(card => card.name), ['Haus Frei', 'Haus local']);
  assert.equal(result[1].items[0].familyId, 'old');
  assert.equal(houses[0].items.length, 4);
});

test('a documented extinct house is listed once as historical, even if its old seat matches exactly', () => {
  const families = [household('old', 'Gwynthor'), household('branch', 'Hof Eiche')];
  const territories = [{ content: { view: { familySections: [
    { title: 'Ausgestorbene Häuser', variant: 'extinct', cards: [{ id: 'old', seat: 'Gwynthor' }] }
  ] } } }];
  const town = { ...city, content: { houses: [{ title: 'Häuser', items: [
    { familyId: 'old', seat: 'Gwynthor' }, { familyId: 'branch', seat: 'Gwynthor · Hof Eiche' }
  ] }] } };
  const { groups, residents, misplacedIds } = createPlaceResidents({ families, places: [town], territories })(town);
  assert.deepEqual(residents.map(family => family.id), ['branch']);
  const projected = reconcileHouseGroups(groups, residents, { knownFamilies: families, misplacedIds });
  assert.deepEqual(projected.map(group => group.items.map(card => card.familyId)), [['branch'], ['old']]);
  assert.equal(projected[1].variant, 'extinct');
});
