import { isItemRegisterRoute } from '../item-register/item-register-navigation.js?v=20261221-verlauf-v1';

// Only public navigation parameters belong in a link. Never copy draft or form data.
const viewKeys = ['tab', 'path', 'entry', 'thread', 'page', 'character', 'view', 'characterGroup',
  'characterSubgroup', 'creature', 'creatureTemplate', 'zauberkatalog'];
const archiveHash = '#charakterbogen-archiv';

function registerAt(hash) {
  if (isItemRegisterRoute(hash)) return 'market';
  return hash === archiveHash ? 'archive' : '';
}

export function readArchiveRoute(url) {
  const params = url.searchParams;
  const entry = params.get('entry')?.trim() || '';
  const page = Number(params.get('page'));
  return {
    reader: registerAt(url.hash) || (entry && entry.length <= 160 ? 'book' : ''),
    tab: params.get('tab'), path: params.get('path'), entry,
    pageIndex: Number.isSafeInteger(page) && page > 0 ? page - 1 : 0,
    group: params.get('characterGroup')?.trim(), subgroup: params.get('characterSubgroup')?.trim()
  };
}

export function archiveURL(current, { tab, path, group, subgroup, reader, entry, pageIndex }) {
  const url = new URL(current);
  const params = url.searchParams;
  for (const key of viewKeys) params.delete(key);
  const hash = url.hash;
  if (registerAt(hash)) url.hash = '';
  if (tab && (tab !== 'Alle' || reader === 'book')) params.set('tab', tab);
  if (path?.length) params.set('path', JSON.stringify(path));
  if (tab === 'Charaktere' && group && group !== 'Alle') {
    params.set('characterGroup', group);
    if (subgroup && subgroup !== 'Alle') params.set('characterSubgroup', subgroup);
  }
  if (reader === 'book') {
    params.set('entry', entry);
    if (pageIndex > 0) params.set('page', String(pageIndex + 1));
  } else if (reader === 'market') {
    url.hash = isItemRegisterRoute(hash) ? hash : '#markt';
  } else if (reader === 'archive') url.hash = archiveHash;
  return url;
}
