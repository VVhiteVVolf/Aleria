import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import {visibleToken} from './field-concealment.js';
import { hostile } from './field-tactics.js';
import { tokenFor } from './field-geometry.js';
import { glyph } from './field-art.js';

export function opportunityLabel(map,value,actor) {
  if (value === 'hold') return 'Freihalten';
  if (value === 'first') return 'Erste Gelegenheit nutzen';
  const target=tokenFor(map,value.slice(7));
  if (!visibleToken(target,actor?.characterId,false,map,actor)) return 'Nur gegen verborgene Figur';
  return 'Nur gegen ' + (target?.name || 'ausgeschiedene Figur');
}

export function reactionControls(view, state, options, coordinate) {
  const { threats, map, origin, movement } = view;
  const alreadySafe = view.protected || options.alreadySafe;
  const protectedPath = alreadySafe || state.disengage && movement.path.length;
  const choices = ['hold','first', ...map.tokens.filter(t => hostile(origin,t) && t.active && visibleToken(t,origin.id,false,map,options.actor)).map(t => 'target:' + t.id)];
  const warnings = threats.filter(exit=>exit.ready);
  const title = warnings.length ? 'Gelegenheitsangriffe' : 'Nahkampfreichweite verlassen';
  return `<section class="bf-withdrawal">
    ${!protectedPath && threats.length ? '<h4>' + title + '</h4>' +
      threats.map(t => '<small class="' + (t.ready ? 'bf-warn' : '') + '">' + esc(t.name) +
        ' · ' + coordinate(t.from) + ' → ' + coordinate(t.to) + (t.ready ? ' · schlägt zu' : ' · hält zurück') + '</small>').join('') : ''}
    ${alreadySafe ? '<strong>Bis zum Beitragsende sicher gelöst</strong>' :
      movement.path.length ? '<button type="button" class="bf-disengage" data-bf-action="disengage" aria-pressed="' +
        Boolean(state.disengage) + '">' + glyph('walk') + (state.disengage ? 'Sicher gelöst · aufheben' : 'Sicher lösen · 1 Aktion') + '</button>' : ''}
    ${protectedPath ? '<small>Keine Gelegenheitsangriffe auf diesem Weg. Fallen bleiben aktiv.</small>' : ''}
    <label>Eigene Reaktion · Gelegenheitsangriff
      <select data-bf-opportunity>${choices.map(value => '<option value="' + esc(value) + '"' +
        (value === state.opportunity ? ' selected' : '') + '>' + esc(opportunityLabel(map,value,options.actor)) + '</option>').join('')}</select>
    </label>
    ${state.opportunity !== 'hold' ? '<small>Ab dem Eintragen · 1 Reaktion pro Angriff, solange verfügbar.</small>' : ''}
  </section>`;
}
