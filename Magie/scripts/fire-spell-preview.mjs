import { FIRE_SPELL_ARSENAL } from '../../AleriaAlmanach/modules/character-archive/fire-spell-arsenal.js';
import { normalizeCombatSpell } from '../../AleriaAlmanach/modules/combat/combat-profile-model.js';
import { getSpellLevelLabel } from '../../AleriaAlmanach/modules/combat/combat-spell-slots.js';
import { renderSpellGradeSeal } from '../../AleriaAlmanach/modules/combat-sheet/spell-grade-seal.js';
import { getCharacterSpellPresentation } from '../../AleriaAlmanach/modules/characters/character-spell-presentation.js';

// Artwork is shared with the schools. The archive owns the spell values.
const art = {
  feuerpfeil: 'elemente/f17', 'brennende-haende': 'elemente/f03',
  glutgeschoss: 'elemente/f01', flammenring: 'elemente/f14',
  feuerball: 'elemente/f15', feuerwand: 'elemente/f12',
  'inferno-strahl': 'elemente/f04', 'flammendiener-beschwoeren': 'schulen/beschwoerung',
  feuerbrunst: 'elemente/f13', 'flammenschild-der-vergeltung': 'elemente/f07'
};
const symbols = '../../Magie/assets/zauberzeichen/';
const dice = formula => formula.replace(/d/gi, 'W');

function renderCard(spell, index, escape) {
  const grade = getSpellLevelLabel(spell.level);
  const icon = art[spell.id] || 'schulen/elemente';
  const presentation = getCharacterSpellPresentation(spell);
  function fact(symbol, label, value) {
    return `<div><dt><img alt="" src="${symbols}zeichen/${symbol}-v1.webp">${label}</dt><dd>${escape(value)}</dd></div>`;
  }
  const facts = [
    fact(spell.activationType, 'Kosten', presentation.costs),
    `<div><dt>${renderSpellGradeSeal(spell.level)}Zauberplatz</dt><dd>${spell.slotCost} × ${grade}</dd></div>`,
    fact('range', 'Reichweite', spell.range),
    fact(spell.concentration ? 'concentration' : 'duration', 'Dauer', spell.duration)
  ];
  const die = spell.rollFormula.replace(/^\d+/, '').toLowerCase();
  facts.push(fact(die || 'spell-grade', 'Schaden', presentation.damage.label));
  const save = spell.resolutionType === 'saving-throw';
  facts.push(fact(save ? 'saving-throw' : 'd20', 'Auswertung', presentation.resolution));
  const bonus = spell.upcast;
  const higher = bonus.enabled && bonus.formulaPerLevel
    ? `<p class="higher">+${escape(dice(bonus.formulaPerLevel))} je höherem Grad bis ${getSpellLevelLabel(bonus.maximumLevel)}.</p>` : '';
  return `<details class="spell"${index ? '' : ' open'}>
    <summary><img src="${symbols}${icon}-v1.webp" width="56" height="56" alt="">
      <span><small>${escape(spell.school)} · ${grade}</small><strong>${escape(spell.name)}</strong></span>
      <span class="cost">${spell.manaCost} Mana</span></summary>
    <div class="description">
      <p>${escape(spell.description)}</p>
      <dl>${facts.join('\n')}</dl>${higher}
      <details class="notes"><summary>Technische Details</summary>
        <p><b>Voraussetzungen</b> · ${escape(spell.requirements || 'Keine besonderen Voraussetzungen.')}</p>
        <p><b>Schlagworte</b> · ${escape(spell.tags)}</p>
        <p><b>AleriaGPT</b> · ${escape(spell.aiInstructions)}</p>
      </details>
    </div>
  </details>`;
}

export function renderFireSpellPreview(escape) {
  const cards = FIRE_SPELL_ARSENAL.map((source, i) => renderCard(normalizeCombatSpell(source), i, escape));
  return `<!doctype html>
<!-- Erstellt mit node Magie/scripts/build-spell-icon-overview.mjs -->
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Feuerarsenal · Zauberkarten-Vorschau</title>
  <link rel="stylesheet" href="vorschau.css">
  <script defer src="vorschau.js"></script>
</head>
<body>
<header><a href="../../Magie/index.html">Magie</a><a href="Uebersicht.html">Zeichenverzeichnis</a></header>
<main>
  <h1>Feuerarsenal</h1>
  <p>${cards.length} Zauber aus dem Charakterbogen-Archiv · Grad I bis V</p>
  <div class="toolbar">
    <button type="button" id="expand-all">Alle aufklappen</button>
    <button type="button" id="collapse-all">Alle zuklappen</button>
  </div>
  ${cards.join('\n  ')}
</main>
</body>
</html>
`;
}
