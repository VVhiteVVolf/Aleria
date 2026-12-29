import { escapeCombatHtml as e } from '../combat/ui/combat-presentation-markup.js';
import { baseMetres } from '../combat/combat-pace.js';
import { getCombatResourceIconPresentation } from '../combat/combat-resource-icons.js?v=20261218-oekonomie-v1';
import { renderCombatProfileResource } from '../combat-status/combat-profile-summary-view.js?v=20261218-oekonomie-v1';
import { formatCombatModifier } from '../combat-status/combat-status-view.js';

function renderVitals({ hitPoints }) {
  return `<div class="comment-combat-card-hp">
    <div><label for="cs-life">Lebenspunkte</label>
      <b><input id="cs-life" type="number" min="0" max="9999" data-combat-path="hitPoints.current" value="${hitPoints.current ?? ''}" title="Aktuelle TP · leer für das Maximum"> / <span data-combat-derived="maximum-hit-points"></span></b>
    </div>
    <meter min="0" aria-label="Lebenspunkte"></meter>
    <label class="cs-temporary">Temporäre TP <input type="number" min="0" max="9999" data-combat-path="hitPoints.temporary" value="${hitPoints.temporary}"></label>
    <section class="speaker-profile-mana" hidden>
      <img alt=""><div><span></span><b></b></div><meter min="0" aria-label="Mana"></meter>
    </section>
  </div>`;
}

function renderStats(profile, creaturePace) {
  return `<dl class="comment-combat-card-stats">
    <div><dt><img alt="" src="./public/assets/combat-arsenal-icons/shield.png"><span>Rüstungsklasse</span></dt>
      <dd data-combat-derived="armor-class"></dd><dd data-combat-derived="armor-routine-short"></dd></div>
    <div><dt><img alt="" src="./public/assets/combat-encounter/auftakt-v1.webp"><span>Angriff</span></dt>
      <dd data-sheet-attack></dd><dd data-sheet-weapon></dd></div>
    <div><dt><img alt="" src="./public/assets/topic-board/sanduhr-v1.webp"><span>Initiative</span></dt>
      <dd data-combat-derived="initiative"></dd><dd>GES + Boni</dd></div>
    <div><dt><img alt="" src="./public/assets/combat-encounter/abgang-v1.webp"><label for="cs-movement">Grundbewegung</label></dt>
      <dd><input id="cs-movement" type="number" min="0" max="${baseMetres(999, creaturePace)}" data-combat-path="combat.movement" value="${baseMetres(profile.combat.movement, creaturePace)}"> m</dd>
      <dd data-combat-derived="movement"></dd></div>
    <div><dt><img alt="" src="./public/assets/combat-encounter/erfahrung-v1.webp"><span>Kompetenz</span></dt>
      <dd data-combat-derived="proficiency"></dd><dd>Stufenbonus</dd></div>
    <div><dt><img alt="" src="./public/assets/attribute-icons/wisdom-v1.webp"><span>Wahrnehmung</span></dt>
      <dd data-combat-derived="passive-perception"></dd><dd>Passiver Wert</dd></div>
  </dl>`;
}

export function renderCombatSheetHeader({ name, portrait, profile, creaturePace }) {
  return `<header class="cs-heading">
    <div class="cs-owner comment-combat-card-avatar" aria-hidden="true">
      <span class="cs-owner-symbol"></span>
      ${portrait ? `<img src="${e(portrait)}" alt="" decoding="async">` : ''}
    </div>
    <div class="comment-combat-card-name">
      <h3>${e(name || 'Charakterbogen')}</h3>
      <p>Stufe <b data-combat-derived="effective-level"></b> · <em data-sheet-archetype></em></p>
    </div>
    ${renderVitals(profile)}
    <div class="cs-heading-actions">
      <button type="button" data-combat-action="open-level-up">Entwicklung</button>
      <button type="button" data-combat-action="open-character-setup">Aufbau &amp; Ausbildung</button>
    </div>
    ${renderStats(profile, creaturePace)}
  </header>`;
}

const pools = ['action', 'bonus-action', 'reaction', 'inspiration', 'special-action', 'aura-focus'];
function updatePools(root, resources) {
  const list = root.querySelector('.cs-pools ul');
  const actions = pools.map(id => resources.find(r => r.id === id)).filter(r => r && (r.maximum > 0 || r.current > 0));
  const signature = JSON.stringify(actions.map(({ id, name, maximum, current }) => [id, name, maximum, current]));
  if (list.dataset.pools === signature) return;
  list.dataset.pools = signature;
  list.innerHTML = actions.map(resource => renderCombatProfileResource(resource)).join('');
  list.parentElement.hidden = !actions.length;
}

// Use the resolved draft here. Live encounter overrides have their own scene panel.
export function refreshCombatSheetHeader(root, profile) {
  const header = root?.querySelector('.cs-heading');
  if (!header) return;
  header.querySelector('[data-sheet-archetype]').textContent = profile.identity.archetype || 'Individuelle Ausbildung';
  const life = header.querySelector('.comment-combat-card-hp');
  life.querySelector('input').placeholder = String(profile.maximumHitPoints);
  life.querySelector('meter').max = profile.maximumHitPoints || 1;
  life.querySelector('meter').value = profile.currentHitPoints;
  const mana = profile.magic.enabled && profile.resources.find(r => r.id === profile.magic.manaResourceId && (r.maximum > 0 || r.current > 0));
  const bar = life.querySelector('.speaker-profile-mana');
  bar.hidden = !mana;
  if (mana) {
    const icon = getCombatResourceIconPresentation(mana, document.baseURI);
    const sign = bar.querySelector('img');
    if (icon.source && sign.getAttribute('src') !== icon.source) sign.src = icon.source;
    sign.hidden = !icon.source;
    bar.querySelector('span').textContent = mana.name;
    bar.querySelector('b').textContent = `${mana.current}/${mana.maximum}`;
    bar.querySelector('meter').max = mana.maximum || 1;
    bar.querySelector('meter').setAttribute('aria-label', mana.name || 'Mana');
    bar.querySelector('meter').value = mana.current;
  }
  header.querySelector('[data-sheet-attack]').textContent = profile.weapons.length ? formatCombatModifier(profile.attackModifier) : '–';
  header.querySelector('[data-sheet-weapon]').textContent = profile.weapons.length ? profile.weapon.name : 'Keine Waffe';
  updatePools(root, profile.resources);
}

export function renderRepertoire(profile, icon) {
  const groups = [
    ['Techniken', 'techniques', 'technique', profile.techniques],
    ['Fähigkeiten', 'abilities', 'ability', profile.abilities],
    ['Eigenschaften & Marotten', 'quirks', 'quirk', profile.quirks],
    ['Zauber', 'spell', 'spell', profile.magic.spells]
  ].filter(([, , , items]) => items.length);
  const links = groups.map(([label, prefix, kind, items]) => {
    const count = items.length > 3
      ? `<button type="button" data-sheet-group="${prefix}" aria-label="Alle Einträge in ${e(label)} anzeigen">Alle ${items.length}</button>`
      : `<small>${items.length}</small>`;
    return `<section class="cs-index-group">
      <h4>${e(label)} ${count}</h4>
      ${items.slice(0, 3).map(item => `<button type="button" data-sheet-jump="${e(prefix + ':' + item.id)}">
        ${icon(kind, item, 'cs-index-icon')}<span>${e(item.name || label)}</span>
      </button>`).join('')}
    </section>`;
  }).join('');
  return `<section class="comment-combat-card-economy cs-pools" hidden><h4>Aktionsökonomie</h4>
    <ul class="comment-combat-card-actions"></ul></section>
    ${links ? `<div class="cs-index">${links}</div>` : ''}`;
}
