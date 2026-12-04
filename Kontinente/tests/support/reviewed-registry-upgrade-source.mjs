import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import originHouseReview from './gwniwr-maerllys-registry-upgrade-source-review-20261108.json' with { type: 'json' };
import celtigernsReview from './celtigerns-registry-upgrade-source-review-20261204.json' with { type: 'json' };
import {reviewedParentageSourceHash} from './reviewed-parentage-source.mjs';

const sourcePath = 'Stammbäume/assets/js/services/family-registry-upgrade.js';
const predecessorSha256 = 'cf920821519a469452e7f54db3b82dba93504861c6aacdec23f5b4e751ec8b96';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Trace the reviewed source revisions before comparing the historical receipt.
export function assertReviewedArgallSourceFile(source, bytes, review = celtigernsReview) {
  const reviewedParentage=reviewedParentageSourceHash(source,bytes);
  if(reviewedParentage)return reviewedParentage;
  const actual = hash(bytes);
  if (source.path !== sourcePath) {
    assert.equal(actual, source.sha256, source.path);
    return actual;
  }
  const label = `${sourcePath}/reviewed-source-successor`;
  assert.equal(source.sha256, predecessorSha256, `${label}/historical-hash`);
  const beforeCeltigerns = restoreReviewedSource(bytes, review, originHouseReview.currentSha256, 7, label);
  const historical = restoreReviewedSource(beforeCeltigerns, originHouseReview, predecessorSha256, 2, `${label}/origin-house`);
  return hash(historical);
}

function restoreReviewedSource(bytes, review, expectedPredecessor, hunkCount, label) {
  assert.equal(review.schema, 'aleria.reviewed-source-successor', `${label}/schema`);
  assert.equal(review.schemaVersion, 1, `${label}/schema-version`);
  assert.equal(review.path, sourcePath, `${label}/path`);
  assert.equal(review.predecessorSha256, expectedPredecessor, `${label}/predecessor`);
  assert.equal(hash(bytes), review.currentSha256, `${label}/current-full-hash`);
  assert.equal(review.hunks.length, hunkCount, `${label}/hunk-count`);
  let previous = bytes.toString('utf8');
  assert.ok(Buffer.from(previous, 'utf8').equals(bytes), `${label}/exact-utf8`);
  for (const [index, hunk] of review.hunks.entries()) {
    assert.ok(typeof hunk.before === 'string' && hunk.before.length > 0, `${label}/${index}/before`);
    assert.ok(typeof hunk.after === 'string' && hunk.after.length > 0, `${label}/${index}/after`);
    assert.notEqual(hunk.before, hunk.after, `${label}/${index}/changed-hunk`);
    assert.equal(previous.split(hunk.after).length - 1, 1, `${label}/${index}/unique-after`);
    previous = previous.replace(hunk.after, hunk.before);
  }
  const restored = Buffer.from(previous, 'utf8');
  assert.equal(hash(restored), expectedPredecessor, `${label}/complete-predecessor-hash`);
  return restored;
}
