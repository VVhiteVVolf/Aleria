import { buildDamageRollPlan, combineDamageFormulas, parseDamageFormula } from '../../AleriaAlmanach/modules/combat/rules/combat-mvp-rules.js';

const dice = [4,6,8,10,12];
export function addDie(formula,sides) {
  if (!dice.includes(sides)) throw new Error('Unbekannter Würfel.');
  const result=combineDamageFormulas([formula,'1d'+sides]);
  const {fixedModifier}=parseDamageFormula(result);
  if (!Number.isSafeInteger(fixedModifier)) throw new Error('Der feste Würfelbonus ist zu groß.');
  return result.replaceAll('d','W');
}

export function diceHint(formula) {
  if (!formula.trim()) return 'Würfel hinzufügen oder Formel eingeben.';
  try {
    const {terms, modifier}=buildDamageRollPlan(formula);
    const low=terms.reduce((s,t)=>s+t.diceCount,modifier);
    const high=terms.reduce((s,t)=>s+t.diceCount*t.sides,modifier);
    if (!Number.isSafeInteger(high)) return 'Bitte prüfe den festen Bonus.';
    const avg=((low+high)/2).toLocaleString('de-DE');
    return `Wurf ${low} bis ${high} · Ø ${avg} vor Attributen und Abwehr`;
  } catch {
    return 'Für die Vorschau eine Würfelformel wie 2W6+3 verwenden.';
  }
}

export function diceBar(index,formula) {
  return `<div class="wide dice-bar">
    <div class="actions">${dice.map(n=>`<button type="button" data-action="die" data-index="${index}" data-sides="${n}" aria-label="W${n} hinzufügen">
      <img width="23" height="23" alt="" src="../../Magie/assets/zauberzeichen/zeichen/d${n}-v1.webp">+ W${n}</button>`).join('')}</div>
    <p class="hint" data-dice="${index}">${diceHint(formula)}</p>
  </div>`;
}
