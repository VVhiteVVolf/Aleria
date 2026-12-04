(function (root) {
  const secondsPerDay = 86400;
  const maxSceneDay = 1_000_000;
  const defaultSegmentSeconds = 5;
  const timeEventKind = 'scene-time-event';
  const segmentBreakPresets = new Set(['next-day', 'time-skip']);

  function isTimeEvent(comment) {
    return !!(comment?.sceneTimeEvent || comment?.commentKind === timeEventKind || comment?.commentMode === 'scene-time');
  }

  function isSegmentBreakPreset(key) {
    return segmentBreakPresets.has(String(key || '').trim());
  }

  function normalizeAnchorSeconds(value, fallback = '') {
    const numeric = ['number', 'string'].includes(typeof value) && String(value).trim() !== '' ? Number(value) : NaN;
    if (Number.isFinite(numeric)) return Math.max(0, Math.min(secondsPerDay - 1, Math.floor(numeric)));
    const match = String(fallback || '').match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?/);
    if (!match) return null;
    return (Number(match[1]) * 3600) + (Number(match[2]) * 60) + (Number(match[3]) || 0);
  }

  function normalizeDurationSeconds(value) {
    const seconds = value == null || typeof value === 'boolean' || String(value).trim() === '' ? NaN : Number(value);
    return Number.isFinite(seconds) ? Math.max(0, Math.min(secondsPerDay, Math.round(seconds))) : defaultSegmentSeconds;
  }

  function normalizeTimeMarker(input) {
    const describedTime = [input.timeLabel, input.body, input.text, input.title].filter(Boolean).join(' ');
    const calendarDay = Number(input.calendarDay);
    const presetBreak = segmentBreakPresets.has(input.presetKey || input.preset || '');
    return {
      anchorDay: Math.max(1, Math.floor(Number(input.anchorDay) || 1)),
      anchorSeconds: normalizeAnchorSeconds(input.anchorSeconds, input.anchorTime)
        ?? normalizeAnchorSeconds(null, describedTime),
      calendarDay: Number.isInteger(calendarDay) && calendarDay > 0 ? calendarDay : null,
      segmentBreak: input.segmentBreak != null ? !!input.segmentBreak : presetBreak,
      presetBreak
    };
  }

  function normalizeCalendarDate(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const { year, month, day } = value;
    if (!Number.isSafeInteger(year) || year < 1
      || !Number.isInteger(month) || month < 1 || month > 13
      || !Number.isInteger(day) || day < 1 || day > 36) return null;
    return { year, month, day };
  }

  function getArrivalTime(comment) {
    if (comment?.serverCommitted !== true && comment?.localOnly !== true) return null;
    const transition = comment.sceneTransition;
    if (typeof comment.entryId !== 'string' || !comment.entryId || transition?.target?.threadId !== comment.entryId) return null;
    const arrival = transition.arrivalTime;
    if (!arrival || typeof arrival !== 'object' || Array.isArray(arrival)) return null;
    const { anchorDay, anchorSeconds, calendarDay, calendarDate } = arrival;
    if (!Number.isInteger(anchorDay) || anchorDay < 1 || anchorDay > maxSceneDay
      || !Number.isInteger(anchorSeconds) || anchorSeconds < 0 || anchorSeconds >= secondsPerDay
      || !Number.isInteger(calendarDay) || calendarDay < 1 || calendarDay > maxSceneDay) return null;
    const date = normalizeCalendarDate(calendarDate);
    if (calendarDate != null && !date) return null;
    return { anchorDay, anchorSeconds, calendarDay, calendarDate: date };
  }

  function sceneDayFromSeconds(totalSeconds) {
    return Number.isFinite(totalSeconds) ? Math.floor(totalSeconds / secondsPerDay) + 1 : 1;
  }

  function commentDuration(comment) {
    const segments = Array.isArray(comment.commentSegments)
      ? comment.commentSegments.filter(segment => String(segment?.text || '').trim())
      : [];
    if (segments.length) return segments.reduce((sum, segment) => sum + normalizeDurationSeconds(segment.durationSeconds), 0);
    const mode = String(comment.commentMode || (comment.narrator ? 'narrator' : 'character'));
    if (!['character', 'charakter', 'manual', 'narrator'].includes(mode)) return 0;
    return String(comment.text || '').trim() ? defaultSegmentSeconds : 0;
  }

  function build(comments = [], { pageTimeAnchors } = {}) {
    let cursor = null;
    let aleriaDayIndex = 1;
    const anchorEntry = comment => ({
      comment, startSeconds: cursor, endSeconds: cursor, durationSeconds: 0,
      anchor: true, aleriaDayIndex, aleriaEndDayIndex: aleriaDayIndex
    });

    return comments.map(comment => {
      const pageTime = pageTimeAnchors?.get(String(comment.id || ''));
      if (pageTime) {
        cursor = pageTime.endSeconds;
        aleriaDayIndex = pageTime.aleriaEndDayIndex;
      }

      if (isTimeEvent(comment)) {
        const marker = normalizeTimeMarker(comment.sceneTimeEvent || comment);
        const previousClockDay = Number.isFinite(cursor) ? sceneDayFromSeconds(cursor) : null;
        if (Number.isFinite(marker.anchorSeconds)) cursor = (marker.anchorDay - 1) * secondsPerDay + marker.anchorSeconds;
        const currentClockDay = Number.isFinite(cursor) ? sceneDayFromSeconds(cursor) : previousClockDay;
        // A clock adjustment alone does not move the Aleria date. An explicit
        // calendar day or segment boundary can advance that separate index.
        if (marker.calendarDay) {
          aleriaDayIndex = marker.calendarDay;
        } else if ((marker.segmentBreak || marker.presetBreak) && Number.isFinite(currentClockDay)) {
          aleriaDayIndex += previousClockDay == null
            ? Math.max(0, currentClockDay - 1)
            : Math.max(1, currentClockDay - previousClockDay);
        }
        return anchorEntry(comment);
      }

      const arrival = getArrivalTime(comment);
      if (arrival) {
        cursor = (arrival.anchorDay - 1) * secondsPerDay + arrival.anchorSeconds;
        aleriaDayIndex = arrival.calendarDay;
        return anchorEntry(comment);
      }

      const durationSeconds = commentDuration(comment);
      const startSeconds = cursor;
      const startDay = aleriaDayIndex;
      if (Number.isFinite(cursor)) {
        const oldClockDay = sceneDayFromSeconds(cursor);
        cursor += durationSeconds;
        aleriaDayIndex += Math.max(0, sceneDayFromSeconds(cursor) - oldClockDay);
      }
      return {
        comment, startSeconds, endSeconds: cursor, durationSeconds, anchor: false,
        aleriaDayIndex: startDay, aleriaEndDayIndex: aleriaDayIndex
      };
    });
  }

  root.AleriaSceneTimelineModel = Object.freeze({
    build, getArrivalTime, sceneDayFromSeconds, normalizeAnchorSeconds, normalizeDurationSeconds, normalizeTimeMarker,
    isTimeEvent, isSegmentBreakPreset, defaultSegmentSeconds
  });
})(globalThis);
