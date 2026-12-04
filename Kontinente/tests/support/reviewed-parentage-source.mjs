import chartReleaseReview from './parentage-source-review-20261204-family-chart.json' with { type:'json' };
import utf8Review from './parentage-source-review-20261202-utf8.json' with { type:'json' };
import performanceReview from './parentage-source-review-20261202.json' with { type:'json' };
import cenyrReview from './parentage-source-review-20261128.json' with { type:'json' };
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import review from './parentage-source-review-20261112.json' with {type:'json'};
import layoutReview from './parentage-source-review-20261124.json' with {type:'json'};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

export function reviewedParentageSourceHash(source,bytes) {
  if(source.path!==review.path)return null;
  const label=source.path+'/reviewed-parentage-source';
  assert.equal(source.sha256,review.predecessorSha256,label+'/historical-hash');
  assert.equal(layoutReview.path,review.path,label+'/successor-path');
  assert.equal(layoutReview.predecessorSha256,review.currentSha256,label+'/successor-chain');
  assert.equal(review.hunks.length,2,label+'/hunks');
  assert.equal(cenyrReview.path,layoutReview.path,label+'/cenyr-successor-path');
  assert.equal(cenyrReview.predecessorSha256,layoutReview.currentSha256,label+'/cenyr-successor-chain');
  assert.equal(performanceReview.path,cenyrReview.path,label+'/performance-successor-path');
  assert.equal(performanceReview.predecessorSha256,cenyrReview.currentSha256,label+'/performance-successor-chain');
  assert.equal(performanceReview.hunks.length,1,label+'/performance-hunks');
  assert.equal(utf8Review.path,performanceReview.path,label+'/utf8-successor-path');
  assert.equal(utf8Review.predecessorSha256,performanceReview.currentSha256,label+'/utf8-successor-chain');
  assert.equal(utf8Review.hunks.length,1,label+'/utf8-hunks');
  assert.equal(chartReleaseReview.path,utf8Review.path,label+'/chart-release-successor-path');
  assert.equal(chartReleaseReview.predecessorSha256,utf8Review.currentSha256,label+'/chart-release-successor-chain');
  assert.equal(chartReleaseReview.hunks.length,13,label+'/chart-release-hunks');
  const beforeChartRelease=restoreReviewedSource(bytes,chartReleaseReview,label+'/chart-release');
  const beforeUtf8=restoreReviewedSource(beforeChartRelease,utf8Review,label+'/utf8');
  const november28=restoreReviewedSource(beforeUtf8,performanceReview,label+'/performance');
  const publicNovember=restoreReviewedSource(november28,cenyrReview,label+'/cenyr');
  const predecessor=restoreReviewedSource(publicNovember,layoutReview,label+'/layout');
  restoreReviewedSource(predecessor,review,label);
  return source.sha256;
}

function restoreReviewedSource(bytes,revision,label) {
  assert.equal(hash(bytes),revision.currentSha256,label+'/complete-current');
  let previous=bytes.toString('utf8');
  assert(Buffer.from(previous).equals(bytes),label+'/exact-utf8');
  for(const hunk of revision.hunks) {
    assert.equal(previous.split(hunk.after).length-1,1,label+'/unique-hunk');
    previous=previous.replace(hunk.after,hunk.before);
  }
  const restored=Buffer.from(previous);
  assert.equal(hash(restored),revision.predecessorSha256,label+'/complete-predecessor');
  return restored;
}
