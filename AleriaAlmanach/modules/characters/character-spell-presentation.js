import { affinityManaCost, spellManaDiscount } from '../character-development/spell-affinities.js';
import { getCombatDamagePreview } from '../combat/combat-action-estimates.js?v=20260928-equipment-art-v4';
import { COMBAT_ATTRIBUTE_DEFINITIONS, getUniversalDamageBonus } from '../combat/combat-profile-model.js?v=20260928-equipment-art-v4';
import { getDefaultActivationCosts, normalizeCombatResourceCosts } from '../combat/combat-action-economy.js';
import { createCatalogSpell, getSpellCatalogEntry, getSpellCatalogPageHref } from '../spell-catalog/spell-catalog.js';
import { getHealingSpellPresentation } from '../spell-catalog/spell-catalog-presentation.js?v=20260928-equipment-art-v4';

const dice = value => String(value || '').toUpperCase().replaceAll('D', 'W');

function actionLabel(spell, manaResourceId) {
  return normalizeCombatResourceCosts(spell.costs?.length ? spell.costs : getDefaultActivationCosts(spell.activationType))
    .filter(cost => !['mana-focus', 'pact-points', manaResourceId].includes(cost.resourceId))
    .map(cost => `${cost.amount > 1 ? `${cost.amount}× ` : ''}${cost.name}`).join(' + ');
}

function damagePresentation(spell, profile, entry) {
  const healing = getHealingSpellPresentation(spell, entry);
  if (healing) return healing;
  const preview = getCombatDamagePreview({ ...profile,
    profileActionKind: 'spell',
    selectedAction: { kind: 'spell', effects: spell.effects || [] },
    damageModifier: getUniversalDamageBonus(profile),
    weapon: { damageFormula: spell.rollFormula, damageType: spell.damageType }
  });
  if (preview) return { label: `${dice(preview.notation)} · ${preview.damageType}`, formula: spell.rollFormula, damageType: spell.damageType };
  const procedure = entry && spell.effects?.find(effect => effect.type === 'narrative' && effect.formula);
  if (procedure) return { label: `${dice(procedure.formula)} · ${entry.sourceId === 'Z05' ? 'Strukturschaden' : 'Schutzwurf'} · mit Spielleitung`, formula: procedure.formula, damageType: 'physisch' };
  return { label: 'Kein direkter Schaden', formula: '', damageType: '' };
}

function getResolutionLabel(spell) {
  if (spell.resolutionType === 'saving-throw') {
    const attribute = COMBAT_ATTRIBUTE_DEFINITIONS.find(entry => entry.key === spell.saveAttribute)?.label || 'Attribut';
    return `${attribute}-Rettungswurf${spell.halfDamageOnSave ? ' · halber Schaden bei Erfolg' : ''}`;
  }
  if (spell.resolutionType === 'automatic') return 'Automatische Wirkung';
  return 'Zauberangriff';
}

export function getCharacterSpellPresentation(spell, profile = {}, manaName = 'Mana') {
  const discount = spellManaDiscount(profile)(spell);
  const price = base => `${affinityManaCost(base, discount)} ${manaName}${discount ? ' (Affinität)' : ''}`;
  const reference = spell.catalogReference;
  const entry = reference ? getSpellCatalogEntry(reference.id, reference.revision) : null;
  const manaResourceId = profile.magic?.manaResourceId || 'mana-focus';
  return {
    costs: `${actionLabel(spell, manaResourceId)} · ${price(spell.manaCost)}`,
    damage: damagePresentation(spell, profile, entry),
    resolution: getResolutionLabel(spell),
    catalogHref: getSpellCatalogPageHref(reference),
    higherForms: entry ? entry.forms.map(form => {
      const higher = createCatalogSpell(entry.id, { revision: entry.revision, level: form.level, manaResourceId });
      return `Grad ${form.level}: ${actionLabel(higher, manaResourceId)} · ${price(higher.manaCost)} · ${damagePresentation(higher, profile, entry).label}${form.changes ? ` · ${form.changes}` : ''}`;
    }) : []
  };
}
