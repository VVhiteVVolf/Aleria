import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePlanningTransfer, serializePlanningTransfer } from '../planning-transfer.mjs';

test('versioned Partnerwahl export preserves all three planning collections, including Unicode', () => {
  const draft = {
    version: 1,
    traitsByFamily: { 'haus-wolfshorn': ['siedler'] },
    proposals: [{ note: 'Freundschaft in Gwynthor' }],
    housePlans: [{ name: 'Haus Bleiddorn', place: 'Celtigerns Wacht' }]
  };
  const file = serializePlanningTransfer(draft);
  assert.equal(JSON.parse(file).version, 1);
  assert.deepEqual(parsePlanningTransfer(file), draft);
  assert.deepEqual(parsePlanningTransfer('\uFEFF' + file.replaceAll('\n', '\r\n')), draft);
});

test('unrelated, corrupt and unsupported transfer files are rejected before reaching planning storage', () => {
  assert.throws(() => parsePlanningTransfer('{"broken"'), /gültiges JSON/u);
  assert.throws(() => parsePlanningTransfer('{"version":1,"houses":{}}'), /keinen Partnerwahl-Export/u);
  const file = JSON.parse(serializePlanningTransfer({ version: 1 }));
  assert.throws(() => parsePlanningTransfer(JSON.stringify({ ...file, version: 2 })), /Version/u);
});
