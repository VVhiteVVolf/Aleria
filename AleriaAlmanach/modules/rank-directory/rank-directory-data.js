const RANK_DIRECTORY_LAYOUTS = [
  ['list', 'Dienstweg'],
  ['pyramid', 'Rangpyramide'],
  ['hierarchy', 'Führungsbaum'],
  ['parallel', 'Parallele Bereiche']
];

function rankDirectoryText(value) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function findAvailableRankDirectoryId(ids, prefix, initialNumber = 1) {
  let number = initialNumber;
  while (ids.has(`${prefix}-${number}`)) number += 1;
  return `${prefix}-${number}`;
}

function assignRankDirectoryIds(items, prefix) {
  const reserved = new Set(items.map(item => item.id).filter(Boolean));
  const assigned = new Set();
  return items.map((item, index) => {
    const id = item.id && !assigned.has(item.id)
      ? item.id
      : findAvailableRankDirectoryId(reserved, prefix, index + 1);
    reserved.add(id);
    assigned.add(id);
    return { ...item, id };
  });
}

function normalizeRankDirectoryRelations(ranks, groups) {
  const byId = new Map(ranks.map(rank => [rank.id, rank]));
  const groupIds = new Set(groups.map(group => group.id));
  for (const rank of ranks) {
    if (!groupIds.has(rank.groupId)) rank.groupId = '';
    if (rank.parentId === rank.id || !byId.has(rank.parentId)) rank.parentId = '';
  }
  const checked = new Set();
  for (const rank of ranks) {
    const path = new Set();
    let current = rank;
    while (current && !checked.has(current.id)) {
      path.add(current.id);
      // Drop the closing link so every imported entry remains discoverable.
      if (path.has(current.parentId)) current.parentId = '';
      current = byId.get(current.parentId);
    }
    path.forEach(id => checked.add(id));
  }
}

function sanitizeRankDirectoryData(value = {}) {
  const data = value && typeof value === 'object' ? value : {};
  const groups = assignRankDirectoryIds(
    (Array.isArray(data.groups) ? data.groups : []).map(group => ({
      id: rankDirectoryText(group?.id),
      title: rankDirectoryText(group?.title),
      description: rankDirectoryText(group?.description)
    })).filter(group => group.title || group.description),
    'bereich'
  );
  const ranks = assignRankDirectoryIds(
    (Array.isArray(data.ranks) ? data.ranks : []).map(rank => ({
      id: rankDirectoryText(rank?.id),
      groupId: rankDirectoryText(rank?.groupId),
      parentId: rankDirectoryText(rank?.parentId),
      title: rankDirectoryText(rank?.title),
      icon: rankDirectoryText(rank?.icon),
      description: rankDirectoryText(rank?.description)
    })).filter(rank => rank.title || rank.icon || rank.description),
    'rang'
  );
  normalizeRankDirectoryRelations(ranks, groups);
  const layout = rankDirectoryText(data.layout);
  return {
    title: rankDirectoryText(data.title),
    introduction: rankDirectoryText(data.introduction),
    layout: RANK_DIRECTORY_LAYOUTS.some(([key]) => key === layout) ? layout : 'list',
    groups,
    ranks,
    footer: rankDirectoryText(data.footer)
  };
}

function getRankDirectoryChildren(ranks) {
  const byParent = new Map();
  for (const rank of ranks) {
    if (!byParent.has(rank.parentId)) byParent.set(rank.parentId, []);
    byParent.get(rank.parentId).push(rank);
  }
  return byParent;
}

function createDefaultRankDirectoryPage(index = 0) {
  return {
    pageTitle: `${getRomanPageLabel(index)} — Dienstgrade`,
    rankDirectoryPage: true,
    rankDirectory: sanitizeRankDirectoryData({
      title: 'Dienstgrade',
      layout: 'list',
      groups: [{ id: 'einsatz', title: 'Einsatzdienst' }],
      ranks: [
        { id: 'leitung', groupId: 'einsatz', title: 'Truppleitung', description: 'Koordiniert den Einsatz des Trupps.' },
        { id: 'mitglied', groupId: 'einsatz', parentId: 'leitung', title: 'Truppmitglied', description: 'Übernimmt die ihm zugeteilten Aufgaben.' }
      ]
    })
  };
}
