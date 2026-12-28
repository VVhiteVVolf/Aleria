import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { finalizeCommittedCommentNarration } from '../modules/comments/comments-narration-finalization.js';


// Exercise the actual Firebase facade without loading the browser Firebase SDK.
const firebaseSource = readFileSync(new URL('../firebase.js', import.meta.url), 'utf8');
function createBackend(context) {
  const start = firebaseSource.indexOf('      async addCombatComment(');
  const end = firebaseSource.indexOf('      async addSceneTransition(', start);
  return vm.runInNewContext(`({${firebaseSource.slice(start, end)}})`, {
    requireFirebaseUser: async () => {},
    hashDeleteCode: async () => 'hash',
    cloneSerializableValue: value => value,
    compactMechanicalMetadata: value => value,
    normalizeCommentModuleInsertForFirestore: value => value,
    finalizeCommittedCommentNarration,
    console: { warn() {} },
    notifyAppStatus() {},
    ...context
  });
}

for (const kind of ['Combat', 'Skill']) {
  test(`${kind}: the confirmed post is never followed by an automatic narration`, async () => {
    const committed = { id: 'post-1', mechanics: { commentSegments: [{ confirmed: true }] } };
    let commits = 0, narrations = 0;
    const narrator = { narrateCommittedMechanics() { narrations++; } };
    const backend = createBackend({
      [`commit${kind}CommentCallable`]: async () => { commits++; return { data: committed }; },
      window: { AleriaCombat:narrator, AleriaSkillChecks:narrator },
      finalizeCombatNarrationCallable: async () => { narrations++; }
    });
    assert.equal(await backend[`add${kind}Comment`]('thread','Actor','',null,'Attack'), committed);
    assert.equal(commits, 1);
    assert.equal(narrations, 0);
  });
}

test('failed mechanical commit never starts narration', async () => {
  let narrations = 0;
  const backend = createBackend({
    commitCombatCommentCallable: async () => { throw new Error('conflict'); },
    window: { AleriaCombat: { narrateCommittedMechanics() { narrations++; } } }
  });
  await assert.rejects(backend.addCombatComment('thread'), /conflict/);
  assert.equal(narrations, 0);
});


test('no narrations means no additional Firebase write', async () => {
  await finalizeCommittedCommentNarration({
    committed: { id: 'post' },
    narrators: [async () => []],
    finalize: () => assert.fail('Unexpected write')
  });
});
