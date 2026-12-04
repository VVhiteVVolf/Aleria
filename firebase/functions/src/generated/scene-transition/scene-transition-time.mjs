import { getDisplayCombatPhaseEvent } from '../combat-phase-counter/combat-phase-model.js';
import { CommentPageBundleError, normalizeBundleMetadata, resolveRegularCommentPages } from '../comments/comment-page-bundles-model.mjs';
import { isPublicSceneElementComment } from '../scene-elements/scene-element-visibility.js';
import '../scene-regeneration/scene-regeneration-policy.js';
import '../scene-time/scene-timeline-model.js';
import '../world-date/world-date-model.js';

const DAY_SECONDS = 86400;
const MAX_TIMELINE_DAY = 1_000_000;
const calendar = globalThis.AleriaWorldDateModel;
const timeline = globalThis.AleriaSceneTimelineModel;

function validDate(date) {
  const ordinal = calendar.toOrdinal(date);
  return Number.isSafeInteger(ordinal) && ordinal > 0 ? calendar.normalize(date) : null;
}

function visibleTimeline(history) {
  const transitionIds = new Set();
  const sorted = history.map(comment => ({ comment, ...bundleItem(comment, 0) }))
    .sort((left, right) => left.order - right.order || left.time - right.time)
    .map(item => item.comment);
  return globalThis.AleriaSceneRegenerationPolicy.filterVisible(sorted).filter(comment => {
    if (!isPublicSceneElementComment(comment)
      || ['configure', 'stop'].includes(getDisplayCombatPhaseEvent(comment)?.operation)) return false;
    const transitionId = String(comment.sceneTransition?.transitionId || '').trim();
    if (!transitionId) return true;
    if (transitionIds.has(transitionId)) return false;
    transitionIds.add(transitionId);
    return true;
  });
}

function findStartDate(history, declaredDate) {
  for (const comment of history) {
    const saved = validDate(comment.sceneStartDateAleria);
    if (saved) return saved;
    const marker = comment.sceneTimeEvent || timeline.getArrivalTime(comment);
    const date = validDate(marker?.calendarDate);
    if (date && Number.isInteger(marker.calendarDay) && marker.calendarDay > 0) {
      return validDate(calendar.shift(date, 1 - marker.calendarDay));
    }
  }
  return validDate(declaredDate);
}

function bundleItem(comment, index) {
  const time = Number(comment.ts?.seconds ?? comment.ts?._seconds) * 1000
    + (Number(comment.ts?.nanoseconds ?? comment.ts?._nanoseconds) || 0) / 1_000_000;
  const order = Number(comment.orderKey);
  const stable = Number.isFinite(order) || Number.isFinite(time);
  return {
    id: String(comment.id || ''),
    order: Number.isFinite(order) ? order : Number.isFinite(time) ? time : index * 1000,
    time: Number.isFinite(time) ? time : 0,
    stable
  };
}

export function nextSceneTransitionOrderKey(history, now) {
  return history.reduce((order, comment) => Math.max(order, bundleItem(comment, 0).order + 1), now);
}

function getBundleTime(history, bundles, startDate) {
  const anchors = new Map();
  if (!startDate || !bundles) return { anchors, trailing: null };
  let regularPages;
  try {
    ({ regularPages } = normalizeBundleMetadata(bundles));
  } catch (error) {
    if (!(error instanceof CommentPageBundleError)) throw error;
    return { anchors, trailing: null };
  }
  const items = history.map(bundleItem);
  let trailing = null;
  for (const { page, start } of resolveRegularCommentPages(items, regularPages)) {
    const offset = calendar.differenceInDays(startDate, page.time?.calendarDate);
    if (start === items.length) trailing = null;
    if (!page.time || !Number.isInteger(offset) || offset < 0 || offset >= MAX_TIMELINE_DAY) continue;
    const day = offset + 1;
    const anchor = { endSeconds: (day - 1) * DAY_SECONDS + page.time.seconds, aleriaEndDayIndex: day };
    if (start === items.length) trailing = anchor;
    else if (items[start]) anchors.set(items[start].id, anchor);
  }
  return { anchors, trailing };
}

function getSceneClock(history, bundles, declaredDate, pageTime) {
  const visible = visibleTimeline(history);
  const startDate = findStartDate(visible, declaredDate);
  const { anchors, trailing } = pageTime || getBundleTime(visible, bundles, startDate);
  const timed = trailing || timeline.build(visible, { pageTimeAnchors: anchors }).at(-1);
  const cursor = timed?.endSeconds;
  const day = timed?.aleriaEndDayIndex || 1;
  const date = startDate && validDate(calendar.shift(startDate, day - 1));
  return { startDate, date, cursor, seconds: Number.isFinite(cursor) ? Math.floor(cursor) % DAY_SECONDS : null };
}

// Relative clock days belong to a thread. Preserve the Aleria date and
// rebase its clock day to the destination instead of copying source day keys.
export function deriveSceneTransitionArrival({
  sourceHistory = [], targetHistory = [],
  sourceBundles = null, targetBundles = null,
  sourceStartDate = null, targetStartDate = null, sourcePageTime = null
} = {}) {
  const source = getSceneClock(sourceHistory, sourceBundles, sourceStartDate, sourcePageTime);
  if (!Number.isInteger(source.seconds) || source.seconds < 0) return null;
  const target = getSceneClock(targetHistory, targetBundles, targetStartDate);
  const progress = calendar.differenceInDays(target.date, source.date);
  const targetTimed = Number.isInteger(target.seconds);
  if (targetTimed && (progress == null || progress < 0 || (progress === 0 && source.seconds < target.seconds))) return null;
  const fromTargetStart = calendar.differenceInDays(target.startDate, source.date);
  if (fromTargetStart != null && fromTargetStart < 0) return null;

  const calendarDay = (fromTargetStart ?? 0) + 1;
  const anchorDay = targetTimed ? timeline.sceneDayFromSeconds(target.cursor) + progress : calendarDay;
  if (!Number.isInteger(anchorDay) || anchorDay < 1 || anchorDay > MAX_TIMELINE_DAY || calendarDay > MAX_TIMELINE_DAY) return null;
  return {
    arrivalTime: { anchorDay, anchorSeconds: source.seconds, calendarDay, calendarDate: source.date },
    sceneStartDateAleria: target.startDate || source.date
  };
}
