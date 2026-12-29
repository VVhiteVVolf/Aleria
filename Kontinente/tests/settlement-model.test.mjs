import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settlementModel } from '../modules/territory-directory/settlement-model.mjs';
import { readWorldDirectorySources } from '../../shared/world-directory/source-reader.mjs';

function domain(id, type, parentId, house, places = [{ name: id, type: 'Dorf' }]) {
  return { territoryId: id, title: id, places, ruler: { id, type, parentId, house } };
}

test('territorial order and local offices remain distinct, even at the same seat', () => {
  const capital = { center: 'Sitz', ...domain('capital', 'Gräfische Baronie', 'county', 'Haus A') };
  const shared = { center: 'Sitz', ...domain('shared', 'Ritterfürstliche Herrschaft', 'capital', 'Haus C') };
  const separate = { center: 'Sitz', ...domain('separate', 'Ritterfürstliche Herrschaft', 'county', 'Haus D') };
  const { areas } = settlementModel([
    separate, shared, domain('barony', 'Baronie', 'county', 'Haus B'), capital,
    domain('local', 'Ritterherrenhaus', 'barony', 'Haus E'),
    domain('town', 'Bürgerliches Haus', 'local', 'Haus F'),
    domain('sept', 'Sept', 'barony', 'Sept G'),
  ], { ruler: { id: 'county', type: 'Grafschaft', house: 'Haus A' } });
  assert.deepEqual(areas.map(a => a.ruler.rank), ['Graf', 'Baron', 'Ritterfürst', 'Ritterfürst']);
  assert.ok(areas[0].own);
  assert.ok(areas.find(a => a.id === 'shared').internal);
  assert.ok(!areas.find(a => a.id === 'separate').internal);
  assert.deepEqual(areas[1].settlements.map(p => p.name), ['barony', 'local', 'town', 'sept']);
  assert.deepEqual(areas[1].settlements.at(-2).authorities.map(a => a.name), ['Haus B', 'Haus F']);
});

test('open divisions stay with their known superior and POIs acquire no authority', () => {
  const places = Object.freeze([
    { name: 'Feld', type: 'Bauernsiedlung' }, { name: 'Hof', type: 'Taverne' },
    { name: 'Höhle', type: 'Höhle', house: 'Clan A' },
  ]);
  const open = domain('open', 'Herrschaft', 'superior', '', places);
  open.title = 'Potenzielle Herrschaft · Clan-Zuordnung offen';
  const model = settlementModel([open], { ruler: { id: 'superior', type: 'Oberherrschaft', house: 'Clan A' } });
  assert.equal(model.areas.length, 1);
  assert.equal(model.areas[0].ruler.rank, 'Oberherrschaft');
  assert.equal(model.areas[0].settlements[0].area.id, 'superior');
  assert.equal(model.sites[0].authorities[0].name, 'Clan A');
  assert.equal(model.landmarks[0].area, undefined);
  assert.equal(model.landmarks[0].authorities, undefined);
});

test('classical precedence is independent of the order in the source', () => {
  const titles = ['Kaiser', 'König', 'Herzog', 'Fürst', 'Graf', 'Baron', 'Ritterfürst'];
  const model = settlementModel(['Ritterfürst', 'Graf', 'Kaiser', 'Baron', 'Herzog', 'König', 'Fürst']
    .map(type => domain(type, type, '', type)));
  assert.deepEqual(model.areas.map(area => area.ruler.rank), titles);
});

test('all structured registers retain each source entry exactly once, including places sharing a name', async t => {
  const { territories } = await readWorldDirectorySources();
  let pages = 0, places = 0;
  for (const { id, content } of territories) {
    const { geography, familySections } = content?.view || {};
    const source = geography?.domains || (geography?.domain ? [geography.domain] : []);
    if (!source.length) continue;
    const input = Array.from(source, section => ({ ...section,
      places: section.sections.flatMap(group => group.places.map(place => ({ ...place, group: group.title }))),
    }));
    const model = settlementModel(input, { pageId: id, familySections, ruler: geography.ruler });
    const output = [...model.landmarks, ...model.areas.flatMap(a => a.settlements), ...model.sites];
    const keys = list => list.map(p => p.id || p.name).sort();
    assert.deepEqual(keys(output), keys(input.flatMap(d => d.places)), id);
    assert.ok(model.sites.every(place => place.authorities.length || place.coRulers?.length), id);
    places += output.length;
    pages++;
  }
  assert.ok(pages > 0);
  t.diagnostic(pages + ' Seiten, ' + places + ' Ortseinträge');
});
