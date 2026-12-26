import { getBoundLearning } from './bound-learning.js';
import { MAGIC_TRAIT_GROUPS } from './development-magic-traits.js';
import { renderCharacterSkillIcon } from '../characters/character-skill-icons.js';
import { getDevelopmentAttackCatalog, isOwnDevelopmentClass } from './development-purchases.js';
import { getDevelopmentSchoolCatalog } from './development-learning.js';
import { learningTabs, skillLabels } from './learning-choices.js';

export const escapeLearningText = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const esc = escapeLearningText;
const options = (pairs, current) => pairs.map(([key, label]) =>
  `<option value="${esc(key)}"${current === key ? ' selected' : ''}>${esc(label)}</option>`).join('');

const filterSelect = (key, title, values, current = '') =>
  `<label><span>${esc(title)}</span><select data-learning-filter="${key}"${key === 'curriculum' ? ' data-level-up-path="purchaseClass"' : ''}>${options(values, current)}</select></label>`;

export function renderLearningBrowser() {
  const tabs = Object.entries(learningTabs).map(([key, title]) =>
    `<button type="button" data-learning-tab="${key}" aria-pressed="${key === 'attack'}">${title}</button>`).join('');
  return `<section class="learning-browser" aria-label="Ausbildung wählen">
    <div class="learning-tabs" role="group" aria-label="Bereich">${tabs}</div>
    <div data-learning-panel></div>
    <div class="learning-page">
      <span data-learning-count role="status"></span>
      <button type="button" data-learning-page="-1" aria-label="Vorige Seite">‹</button>
      <span data-learning-position></span>
      <button type="button" data-learning-page="1" aria-label="Nächste Seite">›</button>
    </div>
    <div class="learning-results" data-development-role="attacks" tabindex="0" aria-label="Ausbildungsangebote"></div>
  </section>`;
}

function bindingChoices({ base, domains, domain, highestGrade }) {
  const choices = domains.map(book => [book.id, book.name + ' · ' + book.domain]);
  return `<fieldset class="learning-schools learning-binding"><legend>${esc(base.name)}</legend>
    <div><span class="learning-base"><img src="${esc(base.icon)}" alt="">Basis · ${highestGrade ? 'Bis Grad ' + highestGrade : 'Zaubertricks'}</span>
    <label>Domäne <select data-development-domain="${base.id}">
      ${options([['', 'Ohne Domäne'], ...choices], domain?.id || '')}
    </select></label></div>
    <small>Wähle deine Gottheit, um ihre Domäne freizuschalten. Die Basis bleibt verfügbar. Gemeinsame Zauber lernst du einmal.</small>
  </fieldset>`;
}

function schoolChoices(plan, binding) {
  const active = new Set(plan.development.schoolIds);
  const schools = `<fieldset class="learning-schools"><legend>Beherrschte Schulen</legend>
    <div>${getDevelopmentSchoolCatalog().map(({ id, name, icon }) =>
      `<label><input type="checkbox" data-development-school="${esc(id)}"${active.has(id) ? ' checked' : ''}><img src="${esc(icon)}" alt=""><span>${esc(name)}</span></label>`
    ).join('')}</div>
    <small>${binding ? 'Hier kannst du zusätzlich erlernte weltliche Schulen angeben.' : 'Markierte Schulen stehen zuerst. Alle gelehrten Schulen bleiben wählbar.'}</small>
  </fieldset>`;
  if (!binding) return schools;
  return bindingChoices(binding) + `<details class="learning-extra-schools">
    <summary>Weitere gelehrte Schulen (${binding.schools.size})</summary>${schools}</details>`;
}

function fieldFilters(tab, profile, plan, rows, binding) {
  if (tab === 'attack') {
    const classes = new Map(getDevelopmentAttackCatalog().map(e => [e.curriculumId, e.className]));
    return filterSelect('curriculum', 'Klasse', [['own','Eigene Klasse'], ['', 'Alle Klassen'], ['selected','Gewählte Käufe'], ...classes],
      plan.purchaseClass === 'own' && !getDevelopmentAttackCatalog().some(e => isOwnDevelopmentClass(profile, e)) ? '' : plan.purchaseClass)
      + filterSelect('group', 'Kampfform', [['', 'Alle Formen'], ...[...new Set(rows.map(r => r.group))].sort().map(g => [g,g])]);
  }
  if (tab === 'spell') {
    const paths = binding ? [[binding.base.id, 'Basis']] : [['mastered', 'Meine Schulen']];
    if (binding?.domain) paths.push([binding.domain.id, 'Domäne · ' + binding.domain.name]);
    for (const school of getDevelopmentSchoolCatalog()) {
      if (!binding || binding.schools.has(school.id)) paths.push([school.id, school.name]);
    }
    const highestGrade = binding?.highestGrade ?? 10;
    return filterSelect('school', binding ? 'Verzeichnis' : 'Schule', [['', binding ? 'Alle Zauber' : 'Alle Schulen'], ...paths])
      + filterSelect('grade','Grundgrad', [['','Alle Grade'], ...Array.from({ length: highestGrade + 1 }, (_, i) => [String(i), i ? `Grad ${i}` : 'Grad 0 · Trick'])])
      + filterSelect('category','Wirkung', [['','Alle Wirkungen'], ...[...new Set(rows.map(r => r.category))].sort().map(c => [c,c])]);
  }
  if (tab === 'ability') return filterSelect('group', 'Art', [
    ['', 'Alle Arten'], ['ability', 'Besondere Fähigkeiten'], ['expansion-abilities', 'Passive Fähigkeiten'], ['expansion-talents', 'Talente'], ...Object.entries(MAGIC_TRAIT_GROUPS)
  ]);
  return filterSelect('group', 'Attribut', [['','Alle Attribute'], ...new Map(rows.map(r => [r.group,r.meta.split(' · ')[0]]))]);
}

export function renderLearningFilters(tab, profile, plan, rows) {
  const binding = tab === 'spell' && getBoundLearning(profile, plan.development.schoolIds, plan.targetLevel);
  const help = {
    attack: 'Das Angebot richtet sich nach der Zielstufe. Ausrüstung und weitere Voraussetzungen zählen beim Einsatz.',
    spell: 'Der Grundgrad bestimmt den Kaufpreis. Höhere Formen sind enthalten. Mana wird erst beim Wirken verbraucht.',
    ability: 'Talente und passive Fähigkeiten sind auch bei den Traits zu finden. Deine Auswahl zählt nur einmal.',
    skill: 'Ausbildung und Expertise kosten je einen Punkt pro neuem Rang. Die bisherige Grundausbildung bleibt erhalten.'
  };
  return `${tab === 'spell' ? schoolChoices(plan, binding) : ''}
    <div class="learning-filters">
      <label class="learning-search"><span>Suche</span><input type="search" data-learning-filter="search" maxlength="120" placeholder="Name oder Wirkung …"></label>
      ${fieldFilters(tab, profile, plan, rows, binding)}
      ${filterSelect('status','Auswahl',[['','Alle Angebote'],['selected','Ausgewählt'],['available','Nicht ausgewählt']])}
      ${filterSelect('sort','Sortieren',[['','Empfohlen'],['price','Preis aufsteigend'],['name','Name A–Z']])}
      <button type="button" data-learning-reset>Zurücksetzen</button>
    </div>
    <small class="learning-note">${help[tab]}${tab === 'spell' && !profile.magic?.enabled ? ' Magie ist für diese Figur noch inaktiv. Zum Wirken im Charakterbogen aktivieren.' : ''}</small>`;
}

function skillPicker(row) {
  return `<select data-development-skill="${esc(row.id)}" aria-label="Ausbildung in ${esc(row.name)}">${options(
    row.ranks.map(({value, cost}) => [value, `${skillLabels[value]} · ${cost} P`]), row.rank
  )}</select>`;
}

export function renderLearningRow(row) {
  const skill = row.kind === 'skill';
  const picture = skill ? renderCharacterSkillIcon(row.skill) : row.icon ?
    `<img class="development-attack-icon" src="${esc(row.icon)}" alt="" loading="lazy" decoding="async">` : '';
  const details = (row.details || []).filter(value => typeof value === 'string' && value);
  const title = `<span class="learning-title">${esc(row.name)}</span>`;
  const price = `<strong class="learning-price">${row.cost} P</strong>`;
  const choice = `<input type="checkbox" aria-label="${esc(row.name)}" data-development-${row.kind}="${esc(row.id)}"${row.chosen ? ' checked' : ''}>`;
  const body = `${picture}<span class="learning-copy">${title}<small>${row.mastered ? '★ ' : ''}${esc(row.meta)}</small></span>${price}`;
  return `<article data-learning-id="${esc(row.id)}" class="learning-row${row.kind === 'purchase' ? ' development-attack' : ''}${row.mastered ? ' is-mastered' : ''}${row.chosen ? ' is-chosen' : ''}">
    ${skill ? `<div class="learning-main">${body}</div>${skillPicker(row)}` :
      `<label class="learning-main">${choice}${body}</label>`}
    ${row.warning ? `<strong class="learning-warning">${esc(row.warning)}</strong>` : ''}
    ${row.description ? `<div class="learning-description">${esc(row.description)}</div>` : ''}
    ${details.length ? `<details><summary>Einzelheiten</summary>${details.map(t => `<div>${esc(t)}</div>`).join('')}</details>` : ''}
  </article>`;
}
