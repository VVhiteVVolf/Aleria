import test from 'node:test';
import assert from 'node:assert/strict';
import { backupImportInternals, importBackupRecords } from '../src/backup/import-backup-records.js';

const request = { auth: { uid: 'moderator', token: { aleriaRole: 'moderator' } } };

function memoryDatabase(concurrent = false) {
  const values = new Map([
    ['comments/a', { entryId: 'original', text: 'Original' }],
    ['comment_turns/scene', { threadId: 'scene', current: 'first' }]
  ]);
  const database = {
    collection: name => ({ doc: id => ({ id, path: name + '/' + id }) }),
    async runTransaction(work) {
      const writes = new Map();
      const transaction = {
        getAll: async (...refs) => refs.map(ref => ({ id: ref.id, ref, exists: values.has(ref.path) })),
        create(ref, record) {
          assert.ok(!values.has(ref.path));
          writes.set(ref.path, record);
        }
      };
      let result = await work(transaction);
      if (concurrent) {
        // Model the conflict and retry performed by Firestore when a document
        // is created after the read and before the first transaction commits.
        values.set('comments/b', { entryId: 'scene', text: 'Saved concurrently' });
        writes.clear();
        result = await work(transaction);
      }
      for (const [path, record] of writes) values.set(path, record);
      return result;
    }
  };
  return { database, values };
}

for (const concurrent of [false, true]) {
  test('additive import preserves existing IDs and turns, concurrent=' + concurrent, async () => {
    const { database, values } = memoryDatabase(concurrent);
    const records = [
      { id: 'a', entryId: 'scene', text: 'Old export' },
      { id: 'b', entryId: 'scene', text: 'Addition' },
      { id: 'c', entryId: 'scene', text: 'History', serverValidatedMechanics: true }
    ];
    const append = (kind, list) => backupImportInternals.importMissingCommentRecords(database, kind, list, request);
    assert.deepEqual(await append('comments', records), { kind: 'comments', imported: concurrent ? 1 : 2, skipped: concurrent ? 2 : 1 });
    assert.equal((await append('comments', records)).imported, 0);
    assert.deepEqual(values.get('comments/a'), { entryId: 'original', text: 'Original' });
    assert.equal(values.get('comments/b').text, concurrent ? 'Saved concurrently' : 'Addition');
    assert.equal(values.get('comments/c').importedHistoricalMechanics, true);
    assert.equal(values.get('comments/c').serverValidatedMechanics, false);
    assert.equal((await append('commentTurns', [{ id: 'scene', threadId: 'scene', current: 'second' }])).skipped, 1);
    assert.equal(values.get('comment_turns/scene').current, 'first');
  });
}

test('additive requests use the same role check and never accept the legacy overwrite envelope', async () => {
  const data = { kind: 'comments', preserveExisting: true, records: [{ id: 'one', entryId: 'scene' }] };
  await assert.rejects(importBackupRecords.run({ auth: { uid: 'player', token: {} }, data }), { code: 'permission-denied' });
  await assert.rejects(importBackupRecords.run({ ...request, data }), { code: 'invalid-argument' });
  const { database } = memoryDatabase();
  const duplicate = { id: 'one', entryId: 'scene' };
  await assert.rejects(backupImportInternals.importMissingCommentRecords(database, 'comments', [duplicate, duplicate], request), { code: 'invalid-argument' });
});
