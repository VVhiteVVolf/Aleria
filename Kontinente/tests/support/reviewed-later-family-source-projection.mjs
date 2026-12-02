import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { getRegisteredSourceMetadataProvenance } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { applyFamilyMetadataReview } from './apply-family-metadata-review.mjs';
import gwynthor from './gwynthor-family-portrait-review-20261202.json' with { type: 'json' };
import albic from './albic-later-family-review-20261202.json' with { type: 'json' };

const reviews = new Map();
for (const review of [...gwynthor.reviews, ...albic.reviews]) {
  assert.ok(!reviews.has(review.familyId), review.familyId + '/duplicate family review');
  reviews.set(review.familyId, review);
}
const hash = record => createHash('sha256').update(JSON.stringify(record)).digest('hex');

export function projectReviewedLaterFamilySource(record) {
  const review = reviews.get(record.id);
  if (!review) return record;
  const label = record.id + '/approved-metadata/later-family-source';
  assert.equal(hash(record), review.proof.expectedCurrentSha256, label + '/complete-current');
  const previous = applyFamilyMetadataReview(structuredClone(record), review);
  assert.equal(hash(previous), review.proof.expectedHistoricalSha256, label + '/complete-predecessor');
  return previous;
}

export function getReviewedCenyrSourceMetadataProvenance(familyId) {
  const current = getRegisteredSourceMetadataProvenance(familyId);
  const review = reviews.get(familyId);
  if (!review?.previousSourceMetadataProvenance) return current;
  assert.deepEqual(current, review.currentSourceMetadataProvenance, familyId + '/approved-metadata/current-source-provenance');
  return structuredClone(review.previousSourceMetadataProvenance);
}
