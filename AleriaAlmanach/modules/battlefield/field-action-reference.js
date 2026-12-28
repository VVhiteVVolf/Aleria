import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { visibleToken } from './field-concealment.js';
import { observerView, personalSight } from './field-fog.js';
import { distance, inBounds, metres, positionLabel, sight, sightObstacle, tokenAt, tokenFor } from './field-geometry.js';
import { openField } from './field-dialog.js';
import { glyph } from './field-art.js';

// A writing aid only. No movement order, interaction, automatic roll or
// persistent target. Re-evaluate the reference whenever the draft changes.
const references = new WeakMap();

export function mountActionReference({ card, segment, map, actor, context, encounter }) {
  const id = actor?.characterId;
  const from = id && tokenFor(map, id);
  const host = card.querySelector('[data-segment-mechanics-host]');
  if (!from || !host || segment.storedSkillResolution || segment.storedInventoryUse) return;
  const view = observerView(map, id, actor);
  const eyes = personalSight(map, id, actor);
  const choices = map.tokens.filter(t => t.id !== id && visibleToken(t, id, false, map, actor));
  const panel = document.createElement('details');
  panel.className = 'bf-segment bf-action-reference';
  panel.innerHTML = `<summary>Abstand und Sicht prüfen</summary>
    <div class="bf-controls">
      <select aria-label="Bezug der freien Handlung"><option value="">Figur wählen …</option>
        ${choices.map(t => '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>').join('')}
      </select>
      <button type="button">${glyph('map')}Auf Karte wählen</button>
    </div>
    <output aria-live="polite"></output>
    <small>Die Messung ist unverbindlich. Für einen Angriff oder eine Probe wähle die passende Aktion.</small>`;
  const select = panel.querySelector('select');
  const output = panel.querySelector('output');
  function show(token, point) {
    const to = token || point;
    select.value = token?.id || '';
    panel.dataset.actionReference = '';
    if (!to || !inBounds(map, to) || !view.sees(to)) {
      references.delete(segment);
      output.textContent = to ? 'Dieser Ort ist außer Sicht.' : '';
      return;
    }
    if (token && !token.extra && token.active !== false) panel.dataset.actionReference = token.id;
    references.set(segment, { actorId: id, tokenId: token?.id, point });
    const ray = sight(map, from, to);
    const vision = ray.blocked ? 'Blockiert · ' + sightObstacle(ray.obstacle, map)
      : !eyes.find(to) ? 'Außer Sicht' : ray.cover ? 'Sicht mit Deckung' : 'Freie Sicht';
    output.textContent = [token?.name || positionLabel(map, to), metres(distance(from, to, map)), vision].join(' · ');
  }
  const previous = references.get(segment);
  if (previous?.actorId === id) {
    show(choices.find(t => t.id === previous.tokenId), previous.point);
    panel.open = references.has(segment);
  } else references.delete(segment);
  select.addEventListener('change', () => show(choices.find(t => t.id === select.value)));
  panel.querySelector('button').addEventListener('click', () => openField({
    map, measureFor: actor, participants: encounter?.participants.values(),
    actors: [...(globalThis.getAvailableCommentCharacters?.() || []), ...(context.sceneActors || [])],
    pick(point) {
      const token = tokenAt(map, point);
      if (choices.includes(token)) show(token);
      else show(null, point);
    }
  }));
  host.before(panel);
}
