// Public, reusable icon sets only. Do not scan arbitrary project or workshop folders.
import { DEVELOPMENT_TRAITS } from '../../../AleriaAlmanach/modules/character-development/development-traits.js';
import { ATTRIBUTE_ICON_DEFINITIONS } from '../../../AleriaAlmanach/modules/skill-checks/attribute-icon-registry.js';
import { SKILL_ICON_DEFINITIONS } from '../../../AleriaAlmanach/modules/skill-checks/skill-icon-registry.js';
import { COMBAT_STATUS_PRESETS } from '../../../AleriaAlmanach/modules/combat-status/combat-status-catalog.js';
import { getCombatConditionIconId } from '../../../AleriaAlmanach/modules/combat-status/combat-condition-icons.js';
import { listSpellCatalogEntries } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { listSpellCatalogSchools } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog-schools.js';

const assets = 'AleriaAlmanach/public/assets/';
export const iconSources = [
  ['Magie/assets/zauberzeichen', 'Zauber'],
  [assets + 'combat-technique-icons', 'Attacken'],
  [assets + 'combat-arsenal-icons', 'Attacken'],
  [assets + 'ability-icons', 'Fähigkeiten'],
  ['AleriaAlmanach/assets/development-traits/web', 'Eigenschaften'],
  [assets + 'biography-trait-icons', 'Eigenschaften'],
  [assets + 'combat-status/diamonds-v2', 'Zustände'],
  [assets + 'skill-icons', 'Fertigkeiten'],
  [assets + 'attribute-icons', 'Attribute'],
  [assets + 'combat-profile-icons', 'Aktionen & Ressourcen'],
  [assets + 'weapon-standards', 'Ausrüstung'],
  [assets + 'character-equipment', 'Ausrüstung'],
  [assets + 'item-register/categories', 'Gegenstände'],
  [assets + 'natural-resources', 'Materialien'],
  [assets + 'inventory/coins', 'Währungen'],
  ['AleriaAlmanach/assets/currency', 'Währungen'],
  [assets + 'comment-icons', 'Interaktionen'],
  ['AleriaAlmanach/assets/scene-elements/icons', 'Interaktionen'],
  [assets + 'archive-handbook/werkzeuge', 'Handbuch'],
  ['Klassenordner/assets/images/brevanor/icons', 'Klassen'],
  ['Magie/assets/schools', 'Magieschulen'],
  ['Magie/assets/druidic', 'Magieschulen'],
  ['Magie/assets/bound', 'Magieschulen'],
  ['IconOrdner', 'Weitere Zeichen']
];

export function iconCategory(source, defaultCategory) {
  if (source.startsWith('Magie/assets/zauberzeichen/zeichen/')) return 'Aktionen & Ressourcen';
  if (source.startsWith('Magie/assets/zauberzeichen/schulen/')) return 'Magieschulen';
  if (!source.startsWith('IconOrdner/')) return defaultCategory;
  const [, folder, set, sub] = source.split('/');
  if (folder === 'Zauber Icons') {
    if (set === 'Oblivion Style') return 'Magie · Oblivion';
    return ({ 'Spell Icons': 'Magie · Baldur’s Gate', 'Condition Icons': 'Zustände', Ressourcen: 'Ressourcen · Baldur’s Gate',
      'Würfel Icons': 'Würfel', 'Waffentypen': 'Ausrüstung', 'Schadensarten': 'Schadensarten'
    })[sub] || 'Aktionen & Ressourcen';
  }
  if (folder.startsWith('Oblivion_')) return 'Weitere Zeichen · Oblivion';
  if (/Traits|Cktraits|CK3/i.test(folder)) return 'Weitere Eigenschaften';
  if (/Pins|pins|Wappen|Länder|Stand|Organisationsicons/.test(folder)) return 'Orte & Wappen';
  if (/Etablisse|Güter/.test(folder)) return 'Orte & Gegenstände';
  return ({ 'Zauberkarten Icons': 'Zauberkarten', 'IconsCharakterbogen': 'Charakterbogen',
    Zauber: 'Weitere Zauber', Magie: 'Magieschulen', 'Würfel': 'Würfel',
    ReiterIcons: 'Register', Steckis: 'Steckbriefe' })[folder] || defaultCategory;
}

export function gameIconTitles() {
  const titles = new Map();
  for (const school of listSpellCatalogSchools()) {
    for (const spell of listSpellCatalogEntries({ catalog: school.id })) {
      const area = school.sections.find(row => row.id === spell.section);
      titles.set(spell.iconPath, [spell.name, [school.name, area?.name, spell.sourceId].filter(Boolean).join(' ')]);
    }
    titles.set(`Magie/assets/zauberzeichen/schulen/${school.id}-v1.webp`, [school.name]);
  }
  for (const trait of DEVELOPMENT_TRAITS) titles.set(trait.icon.slice(1), [trait.name]);
  for (const { id, name } of SKILL_ICON_DEFINITIONS) titles.set(assets + `skill-icons/${id}-v1.webp`, [name]);
  for (const { id, name } of ATTRIBUTE_ICON_DEFINITIONS) titles.set(assets + `attribute-icons/${id}-v1.webp`, [name]);
  for (const preset of COMBAT_STATUS_PRESETS) {
    const key = assets + `combat-status/diamonds-v2/${getCombatConditionIconId(preset)}.webp`;
    if (!titles.has(key)) titles.set(key, [preset.name]);
  }
  return titles;
}
