import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import proof from './cenyr-family-source-review-20261128.json' with { type: 'json' };
import { applyFamilyMetadataReview } from './apply-family-metadata-review.mjs';
import { projectReviewedLaterFamilySource } from './reviewed-later-family-source-projection.mjs';

const hash = record => createHash('sha256').update(JSON.stringify(record)).digest('hex');
const reviews = new Map(proof.reviews.map(review => [review.familyId, review]));

export function projectReviewedCenyrSource(record) {
  record = projectReviewedLaterFamilySource(record);
  const review = reviews.get(record.id);
  if (!review) return record;
  const label = record.id + '/approved-metadata/cenyr-family-revision';
  assert.equal(hash(record), review.proof.expectedCurrentSha256, label + '/complete-current');
  const previous = applyFamilyMetadataReview(structuredClone(record), review);
  assert.equal(hash(previous), review.proof.expectedHistoricalSha256, label + '/complete-predecessor');
  return previous;
}
