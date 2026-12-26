import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const history = JSON.parse(readFileSync(new URL('../fixtures/gwynthor-seats-pins.json', import.meta.url), 'utf8'));

// The two residences already name Gafyr as family liege. Revision 47 only
// corrected the redundant relationship row. Keep the archived fixture intact.
function reviewedSeat(original) {
  if (!['gwynthor-anwesen-craig', 'gwynthor-anwesen-corn'].includes(original.id)) return original;
  const seat = structuredClone(original);
  const service = seat.table.find(row => row.k === 'Untertan');
  assert.deepEqual(service, { k: 'Untertan', v: 'Haus Gafyr im Ritterdienst' });
  Object.assign(service, { k: 'Dienst der Familie', v: 'Ritterdienst' });
  return seat;
}

// Gafyr gained a second household. The Craig and Corn estates have no earlier marker.
export function projectOriginalGwynthorSeats(pins) {
  const remaining = new Map(history.map(entry => [entry.current.id, entry]));
  const projected = [];
  for (const pin of pins) {
    const entry = remaining.get(pin.id);
    if (!entry) {
      projected.push(pin);
      continue;
    }
    assert.deepEqual(pin, reviewedSeat(entry.current), pin.id);
    remaining.delete(pin.id);
    if (entry.previous) {
      for (const key of ['id', 'x', 'y', 'cat', 'templateId']) {
        assert.equal(pin[key], entry.previous[key], `${pin.id}.${key}`);
      }
      projected.push(structuredClone(entry.previous));
    }
  }
  assert.equal(remaining.size, 0, 'All reviewed Gwynthor residences must be present');
  assert.equal(new Set(pins.map(pin => pin.id)).size, pins.length);
  return projected;
}
