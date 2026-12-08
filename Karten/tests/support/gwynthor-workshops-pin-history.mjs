import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const history = JSON.parse(readFileSync(new URL('../fixtures/gwynthor-workshops-pins.json', import.meta.url), 'utf8'));

export function projectGwynthorWorkshopOriginalPins(pins) {
  const found = new Set();
  const projected = pins.map(pin => {
    const change = history.find(({ current }) => current.id === pin.id);
    if (!change) return pin;
    assert.ok(!found.has(pin.id), pin.id);
    assert.deepEqual(pin, change.current, `${pin.id}: reviewed workshop marker`);
    for (const key of ['id', 'x', 'y', 'cat', 'templateId']) {
      assert.equal(change.current[key], change.previous[key], `${pin.id}.${key}`);
    }
    found.add(pin.id);
    return structuredClone(change.previous);
  });
  assert.equal(found.size, history.length);
  return projected;
}
