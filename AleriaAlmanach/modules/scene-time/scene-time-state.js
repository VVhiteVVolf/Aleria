const SCENE_TIME_EVENT_KIND = 'scene-time-event';
const SCENE_TIME_DEFAULT_SEGMENT_SECONDS = globalThis.AleriaSceneTimelineModel.defaultSegmentSeconds;

const SCENE_TIME_EVENT_PRESETS = [
  {
    key: 'morning',
    label: 'Morgen',
    title: 'Der Morgen bricht an',
    timeLabel: 'Morgen',
    iconMark: 'M',
    iconUrl: 'https://i.imgur.com/djPd9UD.png',
    theme: 'day'
  },
  {
    key: 'noon',
    label: 'Mittag',
    title: 'Die Sonne steht hoch',
    timeLabel: 'Mittag',
    iconMark: 'S',
    iconUrl: 'https://i.imgur.com/m9ayflu.png',
    theme: 'day'
  },
  {
    key: 'evening',
    label: 'Abend',
    title: 'Der Abend senkt sich',
    timeLabel: 'Abend',
    iconMark: 'A',
    iconUrl: 'https://i.imgur.com/2ldWsPp.png',
    theme: 'dusk'
  },
  {
    key: 'night',
    label: 'Nacht',
    title: 'Die Nacht legt sich ueber die Szene',
    timeLabel: 'Nacht',
    iconMark: 'N',
    iconUrl: 'https://i.imgur.com/VzP9VAA.png',
    theme: 'night'
  },
  {
    key: 'next-day',
    label: 'Nächster Tag',
    title: 'Ein neuer Tag bricht an',
    timeLabel: 'Tagwechsel',
    iconMark: '+',
    iconUrl: 'https://i.imgur.com/EHo0HKi.png',
    theme: 'next-day'
  },
  {
    key: 'time-skip',
    label: 'Zeitsprung',
    title: 'Zeit vergeht',
    timeLabel: 'Zeitsprung',
    iconMark: '>>',
    iconUrl: 'https://i.imgur.com/r1dNxHU.png',
    theme: 'skip'
  },
  {
    key: 'short-rest',
    label: 'Kurze Rast',
    title: 'Eine kurze Rast',
    timeLabel: 'Eine Stunde später',
    iconMark: 'R',
    iconUrl: '../IconOrdner/Buttom Icons/Rasten.png',
    theme: 'rest-short',
    hiddenInTimeDialog: true
  },
  {
    key: 'long-rest',
    label: 'Lange Rast',
    title: 'Eine lange Rast',
    timeLabel: 'Acht Stunden später',
    iconMark: 'R',
    iconUrl: '../IconOrdner/Buttom Icons/Rasten.png',
    theme: 'rest-long',
    hiddenInTimeDialog: true
  }
];

function getSceneTimeEventPresets() {
  return SCENE_TIME_EVENT_PRESETS.map(preset => ({ ...preset }));
}

function getSceneTimeEventPreset(key) {
  return SCENE_TIME_EVENT_PRESETS.find(preset => preset.key === key) || SCENE_TIME_EVENT_PRESETS[0];
}

function isSceneTimeSegmentBreakPreset(presetKey) {
  return globalThis.AleriaSceneTimelineModel.isSegmentBreakPreset(presetKey);
}

function formatSceneTimeRomanNumeral(value) {
  let number = Math.max(1, Math.min(3999, Math.floor(Number(value) || 1)));
  const numerals = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  let result = '';
  numerals.forEach(([amount, label]) => {
    while (number >= amount) {
      result += label;
      number -= amount;
    }
  });
  return result || 'I';
}

// Ermittelt das Aleria-Kalenderdatum eines Szenentages ueber das Aleria-Startdatum
// der Sitzung (page.sessionDateAleria) + Segment-Index (1 = Starttag, 2 = Starttag+1, ...).
// Ist kein Startdatum fuer diese Szene hinterlegt, gibt es kein Datum zurueck.
function getSceneTimeSegmentAleriaDate(segmentIndex = 1) {
  const thread = typeof getCurrentCommentThread === 'function' ? getCurrentCommentThread() : null;
  const resolved = globalThis.AleriaSceneDateDefaults?.resolve?.(thread);
  const startDate = resolved || (thread?.page ? sanitizeAleriaDate(thread.page.sessionDateAleria) : null);
  return getSceneTimelineAleriaDate(startDate, segmentIndex);
}

// Voreingestellte Tagesbeschriftung: bevorzugt den echten Aleria-Wochentagsnamen
// (Lyristag, Ordanstag, ...) des jeweiligen Szenentages; nur wenn der Szene kein
// Aleria-Startdatum hinterlegt ist, faellt es auf die roemische Zaehlung zurueck.
function getSceneTimeDefaultSegmentLabel(segmentIndex = 1) {
  const date = getSceneTimeSegmentAleriaDate(segmentIndex);
  const weekday = date ? getAleriaWeekdayName(date.day) : '';
  return weekday ? `${formatAleriaPlayDay(date)} · ${weekday}` : `Szenentag ${formatSceneTimeRomanNumeral(segmentIndex)}`;
}

function getSceneTimeEventSegmentLabel(eventInput = {}, segmentIndex = 1) {
  const event = normalizeSceneTimeEvent(eventInput);
  return normalizeSceneTimeText(
    event.segmentLabel || event.dayLabel,
    event.calendarDate
      ? formatAleriaDate(event.calendarDate, { withPlayDay: true })
      : getSceneTimeDefaultSegmentLabel(event.calendarDay || segmentIndex)
  );
}

function normalizeSceneTimeText(value, fallback = '') {
  const text = String(value || '').trim();
  return text || fallback;
}

function normalizeSceneTimeIconUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (typeof sanitizeImageSrc === 'function') return sanitizeImageSrc(raw) ? raw : '';
  return /^https?:\/\//i.test(raw) ? raw : '';
}

function normalizeSceneTimeEvent(input = {}) {
  const preset = getSceneTimeEventPreset(input.presetKey || input.preset || '');
  const { anchorDay, anchorSeconds, calendarDay, segmentBreak } = globalThis.AleriaSceneTimelineModel.normalizeTimeMarker(input);
  return {
    kind: SCENE_TIME_EVENT_KIND,
    presetKey: preset.key,
    theme: input.theme || preset.theme,
    title: normalizeSceneTimeText(input.title, preset.title),
    dayLabel: normalizeSceneTimeText(input.dayLabel, ''),
    segmentBreak,
    segmentLabel: normalizeSceneTimeText(input.segmentLabel, input.dayLabel || ''),
    timeLabel: normalizeSceneTimeText(input.timeLabel, preset.timeLabel),
    anchorDay,
    anchorSeconds,
    ...(calendarDay ? { calendarDay } : {}),
    ...(typeof hasAleriaDate === 'function' && hasAleriaDate(input.calendarDate) ? { calendarDate: sanitizeAleriaDate(input.calendarDate) } : {}),
    body: normalizeSceneTimeText(input.body || input.text, ''),
    iconMark: normalizeSceneTimeText(input.iconMark, preset.iconMark),
    iconUrl: normalizeSceneTimeIconUrl(input.iconUrl || preset.iconUrl),
    schemaVersion: 4
  };
}

function normalizeSceneTimeAnchorSeconds(value, fallback = '') {
  return globalThis.AleriaSceneTimelineModel.normalizeAnchorSeconds(value, fallback);
}

function normalizeSceneTimeDurationSeconds(value) {
  return globalThis.AleriaSceneTimelineModel.normalizeDurationSeconds(value);
}

function getSceneTimeSegmentDuration(segment = {}) {
  return normalizeSceneTimeDurationSeconds(segment.durationSeconds);
}

function getSceneDayFromSeconds(totalSeconds) {
  return globalThis.AleriaSceneTimelineModel.sceneDayFromSeconds(totalSeconds);
}

function formatSceneClock(totalSeconds, includeDay = true, aleriaDate = null) {
  if (!Number.isFinite(totalSeconds)) return 'Zeit nicht gesetzt';
  const day = getSceneDayFromSeconds(totalSeconds);
  const seconds = ((Math.floor(totalSeconds) % 86400) + 86400) % 86400;
  const hh = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const dayLabel = aleriaDate ? formatAleriaPlayDay(aleriaDate) : `Szenentag ${day}`;
  return `${includeDay ? `${dayLabel} · ` : ''}${hh}:${mm}:${ss}`;
}

function getSceneTimelineAleriaDate(startDate, dayIndex = 1) {
  if (!hasAleriaDate(startDate)) return null;
  return addAleriaDays(startDate, Math.max(1, Math.floor(Number(dayIndex) || 1)) - 1);
}

function buildSceneTimeline(comments = []) {
  const visible = globalThis.AleriaSceneRegenerationPolicy?.filterVisible(comments) || comments;
  const pageTimeAnchors = globalThis.AleriaCommentPageBundles?.timeAnchors?.(visible);
  const ordered = typeof sortCommentsByTimeline === 'function' ? sortCommentsByTimeline(visible) : visible;
  return globalThis.AleriaSceneTimelineModel.build(ordered, { pageTimeAnchors });
}

// Liefert den Aleria-Kalendertag am Ende der vorhandenen Zeitlinie. Ein optionaler
// spaeterer Uhrentag wird nur um die tatsaechlich noch vergehenden Tage addiert.
// Mechanische Erholungsperioden verwenden separat scene-recovery-day.js,
// damit Kalenderbeschriftungen keine gespeicherten Ressourcen auffuellen.
function getSceneAleriaDayIndex(comments = [], targetClockDay = null) {
  const timeline = buildSceneTimeline(comments);
  const lastTimedEntry = [...timeline].reverse().find(entry => Number.isFinite(entry?.endSeconds));
  if (!lastTimedEntry) return 1;
  const currentAleriaDay = Math.max(1, Math.floor(Number(lastTimedEntry.aleriaEndDayIndex) || 1));
  const requestedClockDay = Math.floor(Number(targetClockDay));
  if (!Number.isFinite(requestedClockDay)) return currentAleriaDay;
  const currentClockDay = getSceneDayFromSeconds(lastTimedEntry.endSeconds);
  return currentAleriaDay + Math.max(0, requestedClockDay - currentClockDay);
}

// Liest den Zeitcursor direkt NACH einem bestehenden Beitrag - damit ein
// rueckwirkend eingefuegter Tag-Marker (scene-time-events.js) die bisherige
// Zeitrechnung nicht verschiebt, sondern genau dort weitermacht, wo sie war.
function getSceneTimelineCursorAfterComment(comments, commentId) {
  const sorted = typeof sortCommentsByTimeline === 'function' ? sortCommentsByTimeline(comments) : comments;
  const index = sorted.findIndex(comment => String(comment?.id || '') === String(commentId));
  if (index < 0) return 0;
  const timeline = buildSceneTimeline(sorted.slice(0, index + 1));
  const lastEntry = timeline[timeline.length - 1];
  return Number.isFinite(lastEntry?.endSeconds) ? lastEntry.endSeconds : 0;
}

function isSceneTimeSegmentBreakEvent(input = {}) {
  const event = normalizeSceneTimeEvent(input?.sceneTimeEvent || input || {});
  return !!event.segmentBreak || isSceneTimeSegmentBreakPreset(event.presetKey);
}

function isSceneTimeEventComment(comment) {
  return globalThis.AleriaSceneTimelineModel.isTimeEvent(comment);
}
