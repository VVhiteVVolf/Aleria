import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileHouseGroups } from '../house-placement.mjs';
import { createTerritoryResidents } from '../territory-residents.mjs';

const realm = { type: 'Königreich', name: 'Nord' };
const county = { type: 'Grafschaft', name: 'Weite' };
const barony = { type: 'Baronie', name: 'Ufer' };
const shore = { type: 'Herrschaft', name: 'Strand' };
const territory = (hierarchy, familySections, familyScope) => ({ hierarchy, content: { view: { familySections, familyScope } } });
const section = (title, ...cards) => ({ title, cards });
const ids = groups => groups.flatMap(group => group.cards.map(card => card.id || card.name));
function family(id, changes = {}) {
  const profile = { kingdom: 'Nord', county: 'Weite', barony: 'Ufer', seat: 'Hafen', rankId: 'commoner', ...changes };
  return { id, name: id, profile, placements: [{ profile }], rank: 'Bürgerliches Haus', href: '/' + id };
}
function project(sources) {
  const select = createTerritoryResidents(sources);
  return page => {
    const { groups, residents, misplacedIds } = select(page);
    return reconcileHouseGroups(groups, residents, { kind: 'territories', knownFamilies: sources.families, misplacedIds });
  };
}

test('a county keeps its leadership and history while including the whole administrative subtree', () => {
  const country = territory([realm], [section('Krone', { id: 'king' })]);
  const region = territory([realm, county], [
    section('Große Häuser', { id: 'count', featured: true }, { id: 'baron' }),
    { ...section('Ausgestorbene Häuser', { id: 'old' }), variant: 'extinct' }
  ], { kingdom: 'Nord', county: 'Weite', barony: 'Ufer' });
  const child = territory([realm, county, barony], [
    section('Adelshaus', { id: 'baron', featured: true }),
    section('Ritterhäuser', { id: 'knight', seat: 'Turm · Hafen', liege: 'Baron', note: 'Überliefert' })
  ]);
  const grandchild = territory([realm, county, barony, shore], [
    section('Herrschendes Haus', { id: 'lord', featured: true, featuredLabel: 'Herr' }),
    { ...section('Ausgestorbene Häuser', { id: 'old' }, { id: 'ancient' }), variant: 'extinct' }
  ]);
  const abroad = territory([{ ...realm, name: 'Süd' }, county, barony], [section('Adelshaus', { id: 'foreign' })]);
  const territories = [country, region, grandchild, child, abroad];
  const before = structuredClone(territories);
  const families = [family('knight'), family('adjacent', { barony: 'Heide' }),
    family('other', { county: 'Hügel', liegeHouseName: 'count' })];
  const get = project({ families, territories });
  const groups = get(region);
  assert.deepEqual(ids(groups), ['count', 'baron', 'knight', 'lord', 'adjacent', 'old', 'ancient']);
  assert.deepEqual(groups.flatMap(g => g.cards.filter(c => c.featured).map(c => c.id)), ['count']);
  const knights = groups.find(g => g.title === 'Ritterhäuser · Ufer');
  assert.equal(knights.cards[0].seat, 'Turm · Hafen');
  assert.equal(knights.cards[0].liege, 'Baron');
  assert.equal(knights.cards[0].note, 'Überliefert');
  assert.equal(groups.at(-1).variant, 'extinct');
  assert.deepEqual(ids(get(country)), ['king']);
  assert.deepEqual(ids(get(child)), ['baron', 'knight', 'lord', 'old', 'ancient']);
  assert.deepEqual(territories, before);
});

test('equivalent jurisdictions select the local placement, never a service relationship or foreign rank', () => {
  const jarldom = { type: 'Jarltum', name: 'Jarltum Weite' };
  const area = { type: 'Thanentum', name: 'Thanentum Ufer' };
  const region = territory([{ ...realm, name: 'Königreich Nord' }, jarldom], []);
  const child = territory([...region.hierarchy, area], []);
  const migrant = family('migrant', { kingdom: 'Süd', liegeHouseName: 'Graf' });
  migrant.placements.push({ profile: { ...family('local').profile, seat: 'Fährhaus' }, rank: '' });
  const families = [migrant, family('overseas', { kingdom: 'Süd', liegeHouseName: 'Ufer' }),
    family('elsewhere', { barony: 'Heide' })];
  const get = project({ families, territories: [region, child] });
  assert.deepEqual(ids(get(region)), ['migrant', 'elsewhere']);
  assert.deepEqual(ids(get(child)), ['migrant']);
  const card = get(child)[0].cards[0];
  assert.equal(card.seat, 'Fährhaus');
  assert.equal(card.rank, '');
  assert.equal(card.liege, '');
});

test('verified town and district residents supplement only their own county', () => {
  const region = territory([realm, county], []);
  const other = territory([realm, { ...county, name: 'Hügel' }], []);
  const place = { id: 'hafen', name: 'Hafen', hierarchy: [{ type: 'Kontinent' }, realm, county, barony, { type: 'Stadt', name: 'Hafen' }],
    content: { houses: [{ title: 'Bürgerhäuser', items: [{ familyId: 'old-local', seat: 'Bannkreis Hafen · Mühle' },
      { familyId: 'foreign' }, { name: 'Örtlich', seat: 'Hafen' }, { name: 'Unklar' }] }] } };
  const resident = family('local', { county: '', seat: 'Bannkreis Hafen' });
  resident.aliases = ['old-local'];
  const families = [resident, family('foreign', { kingdom: 'Süd' })];
  const get = project({ families, territories: [region, other], places: [place] });
  assert.deepEqual(ids(get(region)), ['local', 'Örtlich']);
  assert.equal(get(region)[0].cards[0].seat, 'Bannkreis Hafen · Mühle');
  assert.deepEqual(get(other), []);
});

test('repeated unlinked clans keep one card per crest and seat, even with shared names', () => {
  const clan = { name: 'Clan A', seat: 'Hafen', imageSrc: '/a.png' };
  const region = territory([realm, county], [section('Clans', clan)]);
  const child = territory([realm, county, barony], [
    section('Clans', { ...clan, featured: true }, { ...clan, seat: 'Heide', imageSrc: '/b.png' })
  ]);
  const get = project({ families: [], territories: [region, child] });
  assert.deepEqual(get(region).flatMap(g => g.cards.map(c => c.seat)), ['Hafen', 'Heide']);
});

test('a historical lord remains above the vassals of that same historical jurisdiction', () => {
  const region = territory([realm, county], [
    section('Historischer Oberherrenclan', { name: 'Clan A', featured: true }),
    section('Unmittelbare Lehensclans', { name: 'Clan B', liege: 'Clan A' })
  ]);
  const groups = project({ families: [], territories: [region] })(region);
  assert.deepEqual(ids(groups), ['Clan A', 'Clan B']);
  assert.deepEqual(groups.map(group => group.variant), ['historical', 'historical']);
});
