import { withSourcePortraitFieldUpgrade } from '../source-portrait-field-upgrade.js';

const portraitBatches = {
  caelrith: {
    inventory: 'caelrith-portraits-20261202', revision: 5,
    members: [
      'tegwern', 'rhydwald', 'gwaenarr', 'meinwyra', 'dyfranwen', 'gwerddren',
      'mellgair', 'aelhelyg', 'telyna', 'gwyndral', 'ffioneth', 'caegryn',
      'maelorin', 'cyror', 'hefynog', 'oenys', 'celywen', 'iardd', 'heleddren',
      'maelhefin', 'lleirdis', 'durnhal'
    ]
  },
  aelgorn: {
    inventory: 'aelgorn-portraits-20261202', revision: 5,
    members: [
      'aerveth', 'gwalrhan', 'rhedwen', 'mordrien', 'fflaerwen', 'lleithryn',
      'caerfyl', 'gwydren', 'gwerina', 'eifryn', 'heulrith', 'elidweth',
      'janwyn', 'delrith', 'cenferth', 'gwenelder', 'maredwyn', 'gwethen',
      'rhialwen', 'fridhaearn', 'rhewald'
    ]
  }
};

export function withWarriorFamilyPortraits(family) {
  const slug = family.document.id.replace(/^haus-/, '');
  const batch = portraitBatches[slug];
  if (!batch) return family;
  const portraitRoot = `assets/images/portraits/${family.document.id}`;
  const persons = Object.fromEntries(batch.members.map(name => {
    const id = `${name}-${slug}`;
    return [id, { portrait: `${portraitRoot}/${id}-v1.webp` }];
  }));
  return Object.freeze(withSourcePortraitFieldUpgrade(family, {
    revision: batch.revision,
    collections: { persons }
  }, {
    inventory: batch.inventory,
    marker: `${slug}PortraitInventory`
  }));
}
