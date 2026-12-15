import { MAGIC_TRAIT_GROUPS, getMagicTraitCategory, selectMagicTrait } from './development-magic-traits.js';
import { DEVELOPMENT_TRAITS } from './development-traits.js';
import { renderLearningBrowser, escapeLearningText as escape } from './learning-markup.js';
import { refreshLearningBrowser } from './learning-browser.js';
export { renderDevelopmentAttacks } from './learning-browser.js';
import { getBalanceLabel, renderDevelopmentSelections } from './development-overview.js';
import { findExistingDevelopmentTraitMatches } from './development-balance-review.js';
import { getBloodlineTraitOrigin } from './development-bloodline-traits.js';
import { getTransformationTraitOrigin } from './development-theriantrophie-traits.js';
import { HEALTH_TRAIT_FILTERS, healthCategoryNote, healthTraitSourceMarkup } from '../character-health/health-development-ui.js';
import { selectHealthTrait } from '../character-health/health-trait-policy.js';
import { getHealthTraitOrigin } from '../character-health/health-trait-catalog.js';
import { getPsychologicalTraitOrigin, PSYCHOLOGICAL_TRAIT_NOTE } from './development-psychological-traits.js';
import { selectPsychologicalTrait } from './development-psychological-policy.js';
import { renderDevelopmentAttributePreview } from './development-attribute-preview.js';
import { getFamilyTraitOrigin, FAMILY_TRAIT_NOTE } from './development-family-traits.js';
import { selectFamilyTrait } from './development-family-policy.js';
import { EXPANSION_TRAIT_GROUPS } from './development-expansion-categories.js';
import { getRetiredDevelopmentTrait, getOwnedRetiredDevelopmentTraits } from './development-retired-traits.js';
import { getSpiritualTraitOrigin, selectSpiritualTrait, SPIRITUAL_TRAIT_NOTE } from './development-spiritual-traits.js';
const sign = n => n > 0 ? `+${n}` : n;
export function renderDevelopmentBalance(preview) {
  const b = preview.balance;
  const breakdown = [['Attacken', b.attackCost], ['Zauber', b.spellCost], ['Fähigkeiten', b.abilityCost],
    ['Fertigkeiten', b.skillCost], ['Traits', b.traitCost]];
  const total = b.earned - b.remaining;
  const unit = Math.abs(b.remaining) === 1 ? 'Balancepunkt' : 'Balancepunkte';
  return `<div class="learning-ledger">
    <strong>${getBalanceLabel(b)}</strong><span>${total} von ${b.earned} Punkten eingesetzt</span>
    <b>${b.remaining} ${unit} ${b.remaining < 0 ? '· über dem Richtwert' : 'übrig'}</b></div>
    <div class="learning-breakdown">${breakdown.map(([title, amount]) => `<span>${title} <b>${amount ?? 0} P</b></span>`).join('')}</div>
    <small>Der Richtwert ist freiwillig. Auch mit Plus oder Minus kannst du speichern.</small>
    ${b.adjustment ? `<small>Einzelpreise ${sign(b.nominalCost)} P · Korrektur für nicht stapelnde Wirkungen ${sign(b.adjustment)} P.</small>` : ''}
    ${renderDevelopmentWarnings(preview)}`;
}
function renderDevelopmentWarnings(preview) {
  return preview.balance.warnings?.length?`<ul class="development-advice">${preview.balance.warnings.map(warning=>`<li>${escape(warning)}</li>`).join('')}</ul>`:'';
}
export function renderDevelopmentTraits(plan, profile={}) {
  const existing=new Map(findExistingDevelopmentTraitMatches(profile,DEVELOPMENT_TRAITS).map(match=>[match.traitId,match.sourceNames]));
  const needle=String(plan.traitSearch||'').toLocaleLowerCase('de');
  const traits=DEVELOPMENT_TRAITS.filter(t=>!needle||`${t.name} ${t.description}`.toLocaleLowerCase('de').includes(needle))
    .filter(t=>matchesTraitGroup(t,plan));
  const choices = traits.length?renderTraitCategoryNote(plan.traitGroup)+traits.map(t=>`<label class="development-trait${getFamilyTraitOrigin(t) ? ' development-trait-family' : ''}"><input type="checkbox" data-development-trait="${t.id}"${plan.traitIds.includes(t.id)?' checked':''}><img src="${t.icon}" alt="" loading="lazy"><span><b>${escape(t.name)} <small>${sign(t.cost)} P</small></b><small>${escape(t.description)}</small>${renderDevelopmentTraitOrigin(t)}${existing.has(t.id)?`<small class="development-existing-effect">Ähnliche oder gleiche Rechenwirkung vorhanden: ${escape(existing.get(t.id).join(', '))}. Persönliche Merkmale bleiben erhalten.</small>`:''}</span></label>`).join(''):'<p>Keine passenden Traits.</p>';
  return renderRetiredDevelopmentTraits(plan, profile) + choices;
}
function renderRetiredDevelopmentTraits(plan, profile) {
  const owned = getOwnedRetiredDevelopmentTraits(profile);
  if (!owned.length) return '';
  return `<section class="development-retired-traits" data-development-role="retired-traits" aria-label="Gespeicherter Altbestand"><h4>Gespeicherter Altbestand</h4><p>Diese früheren Einträge werden nicht mehr neu angeboten. Deine persönliche Wirkung und bisherigen Kosten bleiben erhalten. Abwählen deaktiviert den gespeicherten Eintrag.</p>${owned.map(trait => `<label class="development-trait"><input type="checkbox" data-development-trait="${escape(trait.id)}"${plan.traitIds.includes(trait.id) ? ' checked' : ''}>${trait.icon ? `<img src="${escape(trait.icon)}" alt="" loading="lazy">` : ''}<span><b>${escape(trait.name)} <small>${sign(trait.cost)} P · Altbestand</small></b><small>${escape(trait.description)}</small><small>${plan.traitIds.includes(trait.id) ? 'Aktiv beibehalten' : 'Deaktiviert; gespeicherte Fassung bleibt erhalten'}</small></span></label>`).join('')}</section>`;
}
function renderTraitCategoryNote(group) {
  if (EXPANSION_TRAIT_GROUPS[group]) return `<p class="development-advice">${escape(EXPANSION_TRAIT_GROUPS[group].note)}</p>`;
  const notes = {
    'magic-school': 'Eine Affinität vergünstigt Zauber einer Schule. Welche Schulen du beherrschst, markierst du getrennt unter Zauber.',
    'magic-element': 'Blitz und Donner teilen sich eine Affinität. Die Schulaffinität Elemente umfasst alle fünf Elemente und die gemischten Zauber.',
    'magic-defense': 'Diese Eigenschaften verändern eingehenden Schaden. Entgegengesetzte Wirkungen derselben Schadensart heben sich auf.',
    spiritual: SPIRITUAL_TRAIT_NOTE,
    family: FAMILY_TRAIT_NOTE,
    general: 'Allgemeine Eigenschaften mit kleinen, dauerhaft geltenden Boni und Mali. Fertigkeitsmodifikatoren vergeben keine Ausbildung.',
    bloodline: 'Blutträger sind Menschen mit einem infernalen oder celestialen Vorfahren. Diese angeborene Anlage wird hier dokumentiert oder nachgetragen. Die Punkte bewerten ihre Wirkung; Abstammung wird nicht durch Training erworben. Zauber und weitere Fähigkeiten werden individuell ausgearbeitet.',
    therianthropy: 'Zatrachs Fluchform und Jüngersegen sind verschiedene Ausprägungen. Die Fluchform wandelt ungewollt und verliert die Kontrolle; der Jüngersegen erhält grundsätzlich Verstand und Steuerung. Wähle die passende Ausprägung je Tier. Die Zahlen bilden die passive Grundprägung ab; Vollformen, Mondereignisse und ihre Handlungen werden individuell geführt.',
    symbiosis: 'Silvanas Symbiose ist erblich und nicht ansteckend. Diese Clanmerkmale bilden die Grundprägung der Tierverbundenheit ab. Tierkommunikation, kontrollierte Tiergestalt und die Urform eines Champions benötigen eine individuell belegte Ausprägung. Ein Clanname allein vergibt diese Fähigkeiten nicht.'
  };
  const note = notes[group] || (group === 'psychological' ? PSYCHOLOGICAL_TRAIT_NOTE : healthCategoryNote(group));
  return note ? `<p class="development-advice">${note}</p>` : '';
}
function renderDevelopmentTraitOrigin(trait) {
  const family = getFamilyTraitOrigin(trait);
  if (family) return `<small>Angeboren · ${family.family === 'nuadat' ? 'Nuadat · Riesenerbe' : 'Arth · Übermenschliche Kraft'} · Stufe ${family.rank} von 6${family.heightCm ? ` · ${escape((family.heightCm / 100).toLocaleString('de-DE', { minimumFractionDigits: 1 }))} m Körpergröße` : ''}</small>`;
  const origin = getBloodlineTraitOrigin(trait.id);
  if (origin) {
    const examples = origin.examples.length ? ` · Belegtes Beispiel: ${origin.examples.map(example => example.name).join(', ')}` : '';
    return `<small>Angeboren · ${origin.kind === 'infernal' ? 'Infernales' : 'Celestiales'} Erbe${escape(examples)} · <a href="${escape(origin.referenceUrl)}" target="_blank" rel="noopener">Bestiarium ↗</a></small>`;
  }
  const transformation = getTransformationTraitOrigin(trait.id);
  if (!transformation) return healthTraitSourceMarkup(trait);
  const source = `<a href="${escape(transformation.referenceUrl)}" target="_blank" rel="noopener">Modul ↗</a>`;
  if (transformation.kind === 'therianthropy') return `<small>${transformation.state === 'curse' ? 'Infernaler Fluch' : 'Zatrachs Jüngersegen'} · ${escape(transformation.form)} · ${source}${transformation.sourceBasis === 'authored-variant' ? ' · Ergänzende Tierausarbeitung' : ''}</small>`;
  return `<small><img class="development-clan-emblem" src="${escape(transformation.clanEmblem)}" alt="Wappen ${escape(transformation.clanName)}" loading="lazy"> <a href="${escape(transformation.clanUrl)}" target="_blank" rel="noopener">${escape(transformation.clanName)} ↗</a> · ${escape(transformation.animal)} · Angeborenes Clanerbe · ${source}${transformation.confidence === 'rare-unconfirmed-tradition' ? ' · Seltene Clanüberlieferung' : ''}</small>`;
}
function matchesTraitGroup(trait, plan) {
  if (Object.hasOwn(MAGIC_TRAIT_GROUPS, plan.traitGroup)) return getMagicTraitCategory(trait)?.id === plan.traitGroup;
  if (EXPANSION_TRAIT_GROUPS[plan.traitGroup]) return trait.tags.split(' · ').includes(EXPANSION_TRAIT_GROUPS[plan.traitGroup].tag);
  switch (plan.traitGroup) {
    case 'spiritual': return Boolean(getSpiritualTraitOrigin(trait));
    case 'selected': return plan.traitIds.includes(trait.id);
    case 'body': return trait.tags.includes('Körper');
    case 'normal': return !trait.tags.includes('Körper');
    case 'unique': return trait.tags.includes('Besondere Eigenheit');
    case 'aptitude': return trait.tags.includes('Begabung');
    case 'bloodline': return trait.tags.includes('Blutträger');
    case 'family': return trait.tags.includes('Familienblut');
    case 'general': return trait.tags.includes('Allgemeine Eigenschaft');
    case 'therianthropy': return trait.tags.includes('Zatracher Theriantrophie');
    case 'symbiosis': return trait.tags.includes('Silvanische Symbiose');
    case 'affliction': return trait.tags.includes('Dauerhaftes Leiden');
    case 'fever': return trait.tags.includes('Arkanistenfieber');
    case 'addiction': return trait.tags.includes('Abhängigkeit');
    case 'tolerance': return trait.tags.includes('Substanztoleranz');
    case 'psychological': return trait.tags.includes('Psychologische Prägung');
    case 'positive': return trait.cost > 0;
    case 'negative': return trait.cost < 0;
    default: return true;
  }
}
const rateLabel = plan => ['Stufe ' + plan.targetLevel, plan.development.pointsPerLevel + ' P je Aufstieg'].join(' · ');

export function renderDevelopmentShop(profile, preview) {
  const p = preview.plan;
  const settings = [['startingPoints', 'Startpunkte', -9999, 9999], ['pointsPerLevel', 'Punkte je Stufe', 0, 999], ['ownClassCost', 'Grundpreis eigene Klasse', 0, 999], ['foreignMultiplier', 'Faktor fremde Klasse', 1, 20], ['levelSurcharge', 'Aufpreis je vier Lernstufen', 0, 99], ['adjustment', 'Freie Balancekorrektur', -99999, 99999]];
  return `<section class="cp-level-up-section development-shop" data-development-role="shop">
    <div class="cp-level-up-section-head"><div><span>Individuelle Ausbildung</span><h4>Punktekauf</h4></div><small data-development-role="rate">${rateLabel(p)}</small></div>
    <div class="development-balance" data-development-role="balance" aria-live="polite">${renderDevelopmentBalance(preview)}</div>
    ${renderLearningBrowser()}
    <details class="development-effective-attributes"><summary>Wirksame Attribute nach der Entwicklung</summary><p>Grundwerte enthalten die gewählten Steigerungen. Aktive Merkmale und ihre Obergrenzen bestimmen die wirksamen Werte.</p>${renderDevelopmentAttributePreview(preview.profile)}</details>
    ${renderDevelopmentSelections(p, profile)}
    <details><summary>Balance und Preise anpassen</summary><div class="cp-level-up-fields">${settings.map(([key, label, min, max]) => `<label><span>${label}</span><input type="number" min="${min}" max="${max}" data-level-up-path="development.${key}" value="${p.development[key]}"></label>`).join('')}</div><p>Die Einstellungen gelten für diese Figur. Bereits bezahlte Käufe behalten ihren damaligen Preis. Bestehende Einträge und freie Grundausbildung werden nicht nachberechnet. Zauber kosten 1 Punkt plus einen je zwei angefangene Grade. Neue Fertigkeitsränge kosten je 1 Punkt. Talente und passive Fähigkeiten zählen zur Traitbilanz.</p></details>
    <h4>${DEVELOPMENT_TRAITS.length} wählbare Traits</h4><p>Positive und negative Kosten zählen zur Balance. Traits können hier auch später geändert werden. Familienblut hat alternative Stufen; je Linie wirkt nur die höchste aktive. Zahlenboni verschiedener Merkmale können sich addieren; mehrfacher Vorteil, Expertise oder dieselbe Resistenz werden nicht vervielfacht.</p>
    <div class="cp-level-up-fields development-trait-filters"><label><span>Traits filtern</span><select data-level-up-path="traitGroup">${Object.entries({all:'Alle Traits',selected:'Gewählte Traits',...MAGIC_TRAIT_GROUPS,normal:'Normale Traits',body:'Körpermerkmale',unique:'Besondere Eigenheiten',aptitude:'Begabungen',bloodline:'Blutträger · angeboren',family:'Familienblut · Nuadat und Arth',general:'Allgemeine Eigenschaften',spiritual:'Geistliche Zustände · Dissonanz und Eidbruch',...Object.fromEntries(Object.entries(EXPANSION_TRAIT_GROUPS).map(([id,group])=>[id,group.label])),therianthropy:'Zatracher Theriantrophie',symbiosis:'Silvanische Symbiose',...HEALTH_TRAIT_FILTERS,psychological:'Psychologische Prägungen',positive:'Positive Balancekosten',negative:'Negative Balancekosten'}).map(([id,label])=>`<option value="${id}"${p.traitGroup===id?' selected':''}>${label}</option>`).join('')}</select></label><label><span>Trait suchen</span><input type="search" data-level-up-path="traitSearch" value="${escape(p.traitSearch)}" placeholder="Name oder Wirkung"></label></div>
    <div class="development-traits" data-development-role="traits">${renderDevelopmentTraits(p,profile)}</div>
  </section>`;
}
export function updateDevelopmentSelection(plan, target) {
  const id = target.dataset.developmentPurchase || target.dataset.developmentTrait;
  if (!id) return false;
  const key = target.dataset.developmentPurchase ? 'purchaseIds' : 'traitIds';
  const ids = plan[key] || [];
  if (target.dataset.developmentTrait && target.checked) {
    const selectors = [selectHealthTrait, selectPsychologicalTrait, selectFamilyTrait, selectSpiritualTrait, selectMagicTrait];
    plan[key] = selectors.reduce((selection, select) => select(selection, id), ids);
  } else {
    plan[key] = [...new Set([...ids.filter(value => value !== id), ...(target.checked ? [id] : [])])];
  }
  return true;
}
export function refreshDevelopmentShop(root, profile, preview, changedTarget = null) {
  refreshLearningBrowser(root, profile, preview.plan, changedTarget);
  const balance = root?.querySelector('[data-development-role="balance"]');
  const rate = root?.querySelector('[data-development-role="rate"]');
  if (rate) rate.textContent = rateLabel(preview.plan);
  if (balance) balance.innerHTML = renderDevelopmentBalance(preview);
  const attributes = root?.querySelector('[data-development-role="effective-attributes"]');
  if (attributes) attributes.outerHTML = renderDevelopmentAttributePreview(preview.profile);
  const selections = root?.querySelector('[data-development-role="selections"]');
  if (selections) {
    const open = selections.open;
    selections.outerHTML = renderDevelopmentSelections(preview.plan, profile);
    root.querySelector('[data-development-role="selections"]').open = open;
  }
  if (changedTarget?.dataset.developmentPassive) {
    for (const box of root.querySelectorAll('[data-development-trait]')) {
      box.checked = preview.plan.traitIds.includes(box.dataset.developmentTrait);
    }
  }
  const traits = root?.querySelector('[data-development-role="traits"]');
  if (!traits) return;
  const id = changedTarget?.dataset.developmentTrait || '';
  const filterChanged = ['traitSearch', 'traitGroup'].includes(changedTarget?.dataset.levelUpPath);
  const alternatives = id && (getMagicTraitCategory(id)?.exclusiveGroup || getRetiredDevelopmentTrait(id)
    || getHealthTraitOrigin(id) || getPsychologicalTraitOrigin(id) || getFamilyTraitOrigin(id)
    || getSpiritualTraitOrigin(id) || ['development-trait-gross', 'development-trait-huenenhaft', 'development-trait-riesenblut'].includes(id));
  if (!changedTarget || filterChanged || preview.plan.traitGroup === 'selected' || alternatives) {
    traits.innerHTML = renderDevelopmentTraits(preview.plan, profile);
    if (filterChanged) traits.scrollTop = 0;
  }
}
