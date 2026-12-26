import { escapeCombatHtml as esc } from '../combat/ui/combat-presentation-markup.js';
import { distance, metres, positionLabel, tokenFor } from './field-geometry.js';
import { checkAreaSelection, projectArea } from './field-targets.js';
import { visibleToken } from './field-concealment.js';
import { spellLight } from './field-light-actions.js';

export function areaReceipt(map, actor, policy, order, ids, preview) {
  const from = tokenFor(map, actor.characterId);
  const aim = order?.aim;
  const pattern = policy.spec.pattern;
  if (!aim && (pattern || policy.point)) return '<span>' + esc(policy.label) + ' auf der Karte wählen.</span>';
  if (!from || !aim) return '<span>' + (policy.centered ? 'Prüfe den Bereich um deine Figur.' :
    policy.spec.shape === 'circle' ? 'Wähle den Mittelpunkt auf der Karte.' : 'Wähle die Zauberrichtung.') + '</span>';
  const result = preview || projectArea(map, from, policy, aim, order.additionalAims, actor);
  const fields = [aim,...(order.additionalAims || [])].map(p=>positionLabel(map,p)).join(' · ');
  const source=spellLight(policy.spec.id);
  if(result.terrainOnly)return '<span class="bf-receipt"><b>'+esc(policy.label)+' '+fields+'</b> · Nur Gelände</span>';
  if (policy.spec.templateOnly && !result.error) {
    const size = result.area.length===1 ? '1 Feld' : result.area.length+' Felder';
    return '<span class="bf-receipt"><b>'+esc(policy.label)+' '+fields+'</b><span>Wirkungsfläche · '+size+'</span><small>Auswertung nach Zaubertext</small></span>';
  }
  if (policy.point) return '<span class="bf-receipt"><b>' + esc(policy.label) + ' ' + fields +
    (pattern ? '' : ' · ' + metres(distance(from,aim,map))) + '</b>' +
    (source && !result.error ? '<small>Radius '+metres(source.inner)+(source.outer>source.inner?' · Halblicht bis '+metres(source.outer):'')+'</small>' : '')+
    (result.error ? '<span class="bf-warn">' + esc(result.error) + '</span>' : '') + '</span>';
  const affected = result.possible.filter(t => ids.includes(t.id) && visibleToken(t,from.id,false,map,actor));
  const others = result.bystanders.filter(t=>visibleToken(t,from.id,false,map,actor)).map(t=>t.name);
  const friendly = policy.automatic ? affected.filter(t => t.id === from.id || from.partyId &&
    from.partyId !== 'neutral' && t.partyId === from.partyId).map(t => t.id === from.id ? 'Du selbst' : t.name) : [];
  const notice = result.error || (!result.possible.length ? 'Keine gültigen Ziele im Bereich.' :
    !ids.length ? 'Wähle bis zu ' + policy.limit + ' Figuren im Bereich.' : '');
  const lines = [
    '<b>' + policy.label + ' ' + fields +
      (policy.origin === 'aim' && !policy.centered && !pattern ? ' · ' + metres(distance(from, aim, map)) : '') + '</b>',
    affected.length ? 'Betroffen · ' + esc(affected.map(t=>t.name).join(', ')) : !notice && 'Wirkungsfläche gewählt',
    friendly.length && '<strong class="bf-warn">Mitbetroffen · ' + esc(friendly.join(', ')) + '</strong>',
    others.length && '<strong class="bf-warn">Unbeteiligte im Bereich · ' + esc(others.join(', ')) + '</strong>',
    notice && '<span class="bf-warn">' + esc(notice) + '</span>'
  ];
  return '<span class="bf-receipt">' + lines.filter(Boolean).join('') + '</span>';
}

export function selectionError(map, actor, order, ids) {
  try { checkAreaSelection(map, actor, order, ids); }
  catch (error) { return error.message; }
  return '';
}
