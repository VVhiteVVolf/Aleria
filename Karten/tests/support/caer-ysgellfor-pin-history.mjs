import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const review = JSON.parse(readFileSync(new URL('./caer-ysgellfor-pin.review.json', import.meta.url), 'utf8'));
const approvedFields = ['img', 'imgLink', 'table', 'text'];

export function projectCaerYsgellforOriginalPin(pins) {
  const { before, approved } = review;
  assert.equal(before.id, 'gwynthor-marking-091');
  assert.deepEqual(Object.keys(approved).sort(), approvedFields);
  const actual = pins.filter(pin => pin.id === before.id);
  assert.deepEqual(actual, [{ ...before, ...approved }], 'Only the reviewed Caer Ysgellfor pin may be restored.');
  return pins.map(pin => pin.id === before.id ? structuredClone(before) : pin);
}
