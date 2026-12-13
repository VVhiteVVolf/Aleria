// The reader and the journal must agree on which public sheets create an offer.
const questTypes = new Set(['quest', 'steckbrief', 'vermisst', 'hilfsgesuch', 'reise']);

export function isQuestNotice(notice) {
  return !notice.secret && (questTypes.has(notice.typ) || (Array.isArray(notice.rewards) && notice.rewards.length > 0));
}

// The stack editor can detach a front sheet while the group keeps its ID.
// Older papers without stack metadata use that same shape for one publication.
export function questPublication(publicationId, notices) {
  const rows = notices.filter(row => !row.secret && (row.noticeGroupId || row.id) === publicationId);
  const detached = rows.some(row => row.stackId) && rows.find(row => !row.noticeGroupId);
  if (!detached || rows.length < 2) return { sheets: rows, sharedId: false };
  const remaining = rows.filter(row => row !== detached);
  if (!isQuestNotice(detached)) return { sheets: remaining, sharedId: false };
  return { sheets: [detached], sharedId: remaining.some(isQuestNotice) };
}

export function noticeQuestHref(config, notice, sheets) {
  if (notice.secret || notice.typ === 'gedenken') return '';
  const publicationId = notice.noticeGroupId || notice.id;
  if (!publicationId || !sheets.some(sheet => (sheet.noticeGroupId || sheet.id) === publicationId && isQuestNotice(sheet))) return '';
  const source = config.storage?.authoredNoticeSources?.find(row => row.publicationIds?.includes(publicationId));
  const boardId = source?.boardId || config.boardId;
  if (!boardId) return '';
  return `/AleriaAlmanach/quests.html?board=${encodeURIComponent(boardId)}&notice=${encodeURIComponent(publicationId)}`;
}
