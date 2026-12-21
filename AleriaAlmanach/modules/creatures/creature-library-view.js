import { buildCreatureGroupTree } from './creature-classification.js?v=20261013-draig-breeds-v2';

export function renderCreatureCard(creature, { portrait, hp, ac, instanceLabel, escapeHtml }) {
  const profile = creature.combatProfile;
  return `
    <article class="creature-card" data-creature-id="${escapeHtml(creature.id)}">
      <button class="creature-card-open" type="button" data-creature-action="open" data-creature-id="${escapeHtml(creature.id)}">
        <span class="creature-card-portrait">
          ${portrait ? `<img src="${escapeHtml(portrait)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '<span class="creature-card-sigil">☠</span>'}
        </span>
        <span class="creature-card-body">
          <span class="creature-card-badge">${escapeHtml(instanceLabel)}</span>
          <strong>${escapeHtml(creature.name)}</strong>
          <small>${escapeHtml([creature.type, creature.species].filter(Boolean).join(' · ') || 'Kreatur')}</small>
          <span class="creature-card-stats"><b>LP ${profile.hitPoints.current ?? hp}/${hp}</b><b>RK ${ac}</b><b>Stufe ${creature.level}</b></span>
          <small>${escapeHtml(profile.abilities.filter(ability => ability.active).map(ability => ability.name).slice(0, 3).join(' · '))}</small>
        </span>
      </button>
      ${creature.itemOrigin?.ownerCharacterId ? `<button type="button" class="creature-owner-tag" data-creature-action="open-owner" data-character-id="${escapeHtml(creature.itemOrigin.ownerCharacterId)}">${escapeHtml(creature.itemOrigin.ownerCharacterName || 'Besitzer öffnen')}</button>` : ''}
      <div class="creature-card-actions">
        <button type="button" data-creature-action="duplicate" data-creature-id="${escapeHtml(creature.id)}">Duplizieren</button>
        <button type="button" data-creature-action="export-one" data-creature-id="${escapeHtml(creature.id)}">Export</button>
      </div>
    </article>`;
}

export function renderCreatureGroups(creatures, { renderCard, escape, openPaths = null }) {
  const renderGroup = (node, depth) => `<details class="creature-library-group" data-creature-group="${escape(node.path)}" data-depth="${depth}"${!openPaths || openPaths.has(node.path) ? ' open' : ''}>
    <summary><span>${escape(node.label)}</span><small>${node.count}</small></summary>
    <div class="creature-library-group-content">${node.children.length
      ? node.children.map(child => renderGroup(child, depth + 1)).join('')
      : `<div class="creature-grid">${node.creatures.map(renderCard).join('')}</div>`}</div>
  </details>`;
  return buildCreatureGroupTree(creatures).map(node => renderGroup(node, 0)).join('');
}
