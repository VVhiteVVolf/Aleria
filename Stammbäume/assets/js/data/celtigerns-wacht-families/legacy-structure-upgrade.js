// These fingerprints identify the unedited branches of the rejected drafts.
// A modification to any person or relation protects its entire old branch.
const previous = {
  'haus-mur': {
    roots: ['gwaywddur-mur', 'rhydwyn-mur'],
    branches: ['11621:22795c61', '12251:c472a5', '11707:5b06c27'],
  },
  'haus-gofal': {
    roots: ['luned-gofal', 'mared-gofal', 'eluned-gofal'],
    branches: ['11847:81a4b47c', '11675:3487b377', '12764:2f275cf1'],
  },
  'haus-caws': {
    roots: ['goronvy-caws'],
    branches: ['12553:2dd89a78', '11562:d25ded20', '11820:3426abd3'],
  },
  'haus-penwaig': {
    roots: ['merfyn-penwaig', 'einion-penwaig', 'bledri-penwaig', 'mererid-penwaig'],
    branches: ['12073:ae6d18da', '11901:ccafd01d', '13004:ddcc1e81'],
  },
  'haus-macrell': {
    roots: ['morcant-macrell', 'madoc-macrell', 'nerys-macrell'],
    branches: ['12073:36c7c11b', '12731:b3701fc9', '12159:250b4c89'],
  },
  'haus-hwylbren': {
    roots: ['morfudd-hwylbren', 'gwrgan-hwylbren', 'heulwen-hwylbren'],
    branches: ['13033:e255014e', '12014:f6a6c8bb', '12272:7dbd4e44'],
  },
};

const branchNames = ['nebenlinie-i', 'hauptlinie', 'nebenlinie-ii'];

function fingerprint(group) {
  const serialized = JSON.stringify(group);
  let hash = 2166136261;
  for (let index = 0; index < serialized.length; index += 1) {
    hash = Math.imul(hash ^ serialized.charCodeAt(index), 16777619);
  }
  return `${serialized.length}:${(hash >>> 0).toString(16)}`;
}

function untouchedBranch(local, root, expected, gapId) {
  const within = id => id === root || id.startsWith(`${root}-`);
  const group = {
    persons: local.persons.filter(person => within(person.id)),
    partnerships: local.partnerships.filter(pair => pair.participantIds.every(within)),
    parentages: local.parentages.filter(edge => within(edge.childId) && edge.parentIds.every(within)),
  };
  if (fingerprint(group) !== expected) return null;

  const anyReference = ids => ids.filter(Boolean).some(within);
  const partnerIds = new Set(group.partnerships.map(pair => pair.id));
  const attached = local.partnerships.some(pair => !partnerIds.has(pair.id) && anyReference(pair.participantIds))
    || local.parentages.some(edge => (
      (anyReference([edge.childId, ...edge.parentIds]) || partnerIds.has(edge.partnershipId))
      && !group.parentages.includes(edge)
    ))
    || [...local.cadetBranches, ...local.timeJumps.filter(jump => jump.id !== gapId)].some(branch => (
      anyReference([branch.parentPersonId, ...branch.childIds]) || partnerIds.has(branch.parentPartnershipId)
    ))
    || anyReference(local.lineage.originHouse.childIds);
  return attached ? null : group;
}

export function upgradeCeltigernsWachtDraft(registered, local) {
  const familyId = registered.document.id;
  if (!Object.hasOwn(previous, familyId) || registered.extensions.sourceRevision < 4 || local.extensions.sourceRevision >= 4) return local;
  const old = previous[familyId];

  const [newGap] = registered.timeJumps;
  if (!newGap) return local;
  const oldGap = local.timeJumps.find(jump => jump.id === newGap.id);
  if (!oldGap || local.lineage.founderPartnershipId !== registered.lineage.founderPartnershipId) return local;

  const slug = familyId.slice('haus-'.length);
  const removed = branchNames.map((name, index) => untouchedBranch(local, `entwurf-${slug}-${name}`, old.branches[index], oldGap.id))
    .filter(Boolean);
  const retiredIds = new Set(removed.flatMap(group => group.persons.map(person => person.id)));
  const oldRoots = new Set([...old.roots, ...retiredIds]);
  const keep = collection => {
    const replaced = new Set(removed.flatMap(group => group[collection]));
    return local[collection].filter(entity => !replaced.has(entity));
  };
  const defaultFocus = local.view.focusPersonId === `${familyId}-gruender` || !local.view.focusPersonId;
  return {
    ...local,
    persons: keep('persons'),
    partnerships: keep('partnerships'),
    parentages: keep('parentages'),
    timeJumps: local.timeJumps.map(jump => jump === oldGap ? {
      ...jump,
      childIds: [...new Set([...newGap.childIds, ...oldGap.childIds.filter(id => !oldRoots.has(id))])],
    } : jump),
    view: {
      ...local.view,
      focusPersonId: defaultFocus || retiredIds.has(local.view.focusPersonId)
        ? registered.view.focusPersonId : local.view.focusPersonId,
    },
  };
}
