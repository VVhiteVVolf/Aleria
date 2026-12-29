import {
  createCombatProfileReadModel, getEffectiveCombatAttribute, getSkillTotal, resolveCharacterCombatProfile
} from '../combat/combat-profile-model.js';

const sections = ['Übersicht','Attribute','Fertigkeiten','Ausrüstung'];
const keyOf = name => name.trim().replace(/\s+/gu,' ').toLocaleLowerCase('de');
const worn = items => (items || []).filter(item => item.equipped && item.name);

export function comparisonColumn(record) {
  const values = new Map();
  function add(section, label, value, key = label) {
    values.set(section + ':' + key, { section, label, value });
  }
  const profile = record.combatProfile && Object.keys(record.combatProfile).length
    ? resolveCharacterCombatProfile(record) : null;
  if (profile) {
    const model = createCombatProfileReadModel(profile);
    add('Übersicht','Stufe',profile.effectiveLevel);
    add('Übersicht','Lebenspunkte',`${profile.currentHitPoints} / ${profile.maximumHitPoints}`);
    add('Übersicht','Rüstungsklasse',profile.totalDefense);
    add('Übersicht','Initiative',profile.initiative);
    add('Übersicht','Passive Wahrnehmung',profile.passivePerception);
    for (const {key,label} of profile.attributes) {
      add('Attribute',label,getEffectiveCombatAttribute(model,key).score,key);
    }
    const seen = new Map();
    for (const skill of profile.skills) {
      const key = keyOf(skill.name);
      if (!key) continue;
      const n = (seen.get(key) || 0) + 1;
      seen.set(key,n);
      add('Fertigkeiten', n > 1 ? skill.name + ' (' + n + ')' : skill.name, getSkillTotal(model,skill), key + ':' + n);
    }
  }
  const weapons = (profile?.weapons || []).filter(item => item.equipped || item.id === profile.combat?.offHandWeaponId);
  const armor = worn(profile?.armorItems);
  const linked = new Set([...weapons, ...armor].map(item => item.inventoryItemId || item.id).filter(Boolean));
  const other = worn(record.inventory?.items).filter(item => !linked.has(item.id));
  for (const [label, items] of [['Waffen',weapons],['Rüstung',armor],['Weitere Ausrüstung',other]]) {
    add('Ausrüstung',label,items.map(item => item.name).join(' · ') || null);
  }
  return { id: record.id, name: record.name, portrait: record.portrait, values, hasProfile: !!profile };
}

export function comparisonRows(columns, { search = '', differences = false, section = '' } = {}) {
  const labels = new Map();
  for (const column of columns) for (const [key, row] of column.values) if (!labels.has(key)) labels.set(key,row);
  const rows = [], needle = keyOf(search);
  for (const [key, row] of labels) {
    if (section && row.section !== section) continue;
    const values = columns.map(column => column.values.get(key)?.value ?? null);
    if (differences && new Set(values).size < 2) continue;
    if (needle && !keyOf([row.label,...values].join(' ')).includes(needle)) continue;
    const numbers = values.filter(Number.isFinite);
    const best = new Set(numbers).size > 1 ? Math.max(...numbers) : undefined;
    rows.push({ section:row.section, label:row.label, values, best });
  }
  return rows.sort((a,b) => a.section === 'Fertigkeiten' && b.section === a.section
    ? a.label.localeCompare(b.label,'de') : sections.indexOf(a.section) - sections.indexOf(b.section));
}