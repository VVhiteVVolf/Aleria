import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { __testables } from '../../netlify/functions/karten-publisher.mjs';
import { floorSources } from '../Innenplaene/raeume.source.mjs';

const root = new URL('../', import.meta.url);
const window = {};
runInNewContext(await readFile(new URL('karten.registry.js', root), 'utf8'), { window });
const catalog = window.KartoMapRegistry;
const plans = new Map(await Promise.all(Object.keys(floorSources).map(async id => {
  const map = catalog.byId(id);
  const plan = JSON.parse(await readFile(new URL(map.dataPath, root), 'utf8'));
  return [id, { map, plan }];
})));

test('public interior maps have separate assets, floor identities and in-bounds public pins', async () => {
  const dataFiles = new Set();
  for (const [id, { map, plan }] of plans) {
    assert.ok(map.interior.schematic);
    assert.equal(map.status, 'active');
    assert.equal(plan.dataPath, map.dataPath);
    dataFiles.add(map.dataPath);
    await access(new URL(map.images.normal, root));
    const configWindow = {};
    runInNewContext(await readFile(new URL(map.config, root), 'utf8'), { window: configWindow });
    const approvals = configWindow.KARTO_CONFIG.pinSceneImages;
    for (const pin of plan.state.pins) {
      assert.equal(pin.secret, false);
      assert.ok([pin.x, pin.y].every(value => value > 0 && value < 1));
      assert.ok(pin.id.startsWith(id + '-'));
      assert.equal(pin.img || undefined, approvals[pin.id]);
      for (const [, href] of pin.text.matchAll(/\[URL=(\/AleriaAlmanach\/[^\]]+)\]/gu)) {
        const url = new URL(href, 'https://aleria.invalid');
        const parts = url.searchParams.get('thread')?.match(/^([^:]+)::(?:session|page):([^:]+)$/u);
        assert.equal(parts?.[1], url.searchParams.get('entry'), pin.id);
      }
      if (!pin.imgLink) continue;
      const url = new URL(pin.imgLink, 'https://aleria.invalid');
      const destination = plans.get(url.searchParams.get('map'));
      assert.equal(destination.map.interior.id, map.interior.id);
      assert.ok(destination.plan.state.pins.some(other => other.id === url.searchParams.get('pin')));
    }
  }
  assert.equal(dataFiles.size, 3);
  assert.equal([...plans.values()].filter(item => item.map.interior.id === 'koenigliches-felsverlies').length, 1);
});

test('tavern stair markers point to each other on separate plans', () => {
  const entries = [...plans.values()].filter(item => item.map.interior.id === 'roter-drache');
  for (const { map, plan } of entries) {
    const stair = plan.state.pins.find(pin => pin.id === map.id + '-treppe');
    const target = new URL(stair.imgLink, 'https://aleria.invalid');
    const otherId = entries.find(item => item.map.id !== map.id).map.id;
    assert.equal(target.searchParams.get('map'), otherId);
    assert.equal(target.searchParams.get('pin'), otherId + '-treppe');
  }
});

test('publishing a public interior with marked private data is rejected before Git I/O', async () => {
  const { map, plan } = plans.get('koenigliches-felsverlies-untergeschoss');
  for (const state of [
    { ...plan.state, pins: [{ ...plan.state.pins[0], secret: true }] },
    { ...plan.state, regions: [{ audience: 'gm' }] },
  ]) {
    let fetched = false;
    await assert.rejects(__testables.publish({ dataPath: map.dataPath, state, expectedRevision: 1 }, {},
      () => { fetched = true; }), { code: 'private-interior-data' });
    assert.equal(fetched, false);
  }
});
