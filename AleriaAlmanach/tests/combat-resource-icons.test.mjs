import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { getCombatResourceIconPresentation } from '../modules/combat/combat-resource-icons.js';
import { renderCombatProfileResource } from '../modules/combat-status/combat-profile-summary-view.js';
import { renderSpellGradeSeal } from '../modules/combat-sheet/spell-grade-seal.js';
import { renderActionCosts } from '../modules/combat/ui/combat-action-choice.js';
import { renderArsenalResources } from '../modules/combat/ui/combat-arsenal-view.js';
import { renderCostSummary, renderPaymentResourceCard } from '../modules/combat/ui/combat-payment-ui.js';
import { renderEvaluationStats } from '../modules/combat/ui/combat-evaluation-stats.js';
import { renderEvaluationLedger } from '../modules/combat/ui/combat-evaluation-ledger.js';

const page = new URL('https://aleria.test/AleriaAlmanach/AleriaAlmanach.html');
const resources = [
  ['action', 'Aktion'],
  ['bonus-action', 'Bonusaktion'],
  ['reaction', 'Reaktion'],
  ['special-action', 'Besondere Aktion'],
  ['aura-focus', 'Aura-Fokuspunkt'],
  ['inspiration', 'Inspiration'],
  ['mana-focus', 'Mana', 'mana'],
  ['focus', 'Fokus'],
  ['celestial-points', 'Celestiale Punkte'],
  ['infernal-points', 'Infernale Punkte'],
  ['pact-points', 'Paktpunkte']
];

for (const [id, name, key = id] of resources) {
  test(`${name} verwendet das Magie-Zeichen im Browser und im statischen Kampfbogen`, async () => {
    const resource = { id, name, current: 0, maximum: 1 };
    const path = `Magie/assets/zauberzeichen/zeichen/${key}-v1.webp`;
    const expected = new URL(path, page.origin).href;
    assert.equal(getCombatResourceIconPresentation(resource, page.href).source, expected);

    // Beim statischen Rendern darf kein lokaler Dateipfad im HTML landen.
    const markup = renderCombatProfileResource(resource);
    const source = markup.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1];
    assert.ok(source, markup);
    assert.match(source, /^(?:\.\.\/|\/)Magie\//);
    assert.equal(new URL(source, page).href, expected);

    const bytes = await readFile(new URL(`../../${path}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  });
}

test('Arsenal, Beitragskosten, Reservierung und Auswertung verwenden dieselben Aktionszeichen', () => {
  const pools = resources.slice(0, 5).map(([id, name]) => ({ id, name, current: 1, maximum: 2 }));
  const actor = { resources: pools };
  const arsenal = renderArsenalResources(actor);
  for (const resource of pools) {
    const { id, name } = resource;
    const cost = { resourceId: id, amount: 1, name };
    const card = { resource, selected: true, required: true, cost: 1, confirmed: true };
    const changes = [{ resourceId: id, name, before: 1, after: 0 }];
    const choice = renderActionCosts(actor, { id: 'technik', costs: [cost] });
    const snapshot = { changes };
    const evaluation = renderEvaluationStats({ actorResourceSnapshot: snapshot });
    const ledger = renderEvaluationLedger({ targetResourceSnapshot: snapshot });
    for (const markup of [arsenal, choice, renderCostSummary([card]), renderPaymentResourceCard(card), evaluation, ledger]) {
      assert.ok(markup.includes(`/Magie/assets/zauberzeichen/zeichen/${id}-v1.webp`), markup);
      assert.ok(markup.includes(name), markup);
      assert.doesNotMatch(markup, /combat-profile-icons|Aktionskosten\//);
    }
    assert.ok(choice.includes(`aria-label="1 ${name}"`));
    assert.match(evaluation, /1 → 0/);
  }
});

test('Alte Ressourcenkennungen und Zauberplätze werden auch in Beitragskosten erkannt', () => {
  for (const [id, key] of [['mana', 'mana'], ['aura', 'aura-focus'], ['bonusAction', 'bonus-action']]) {
    assert.ok(renderPaymentResourceCard({ resource: { id } }).includes(`/zeichen/${key}-v1.webp`));
  }
  const icon = './public/assets/combat-profile-icons/bonus-action.png';
  assert.ok(renderPaymentResourceCard({ resource: { id: 'alt', icon } }).includes('/zeichen/bonus-action-v1.webp'));
  const diamond = './public/assets/combat-status/diamonds-v2/reaction.webp';
  assert.ok(renderPaymentResourceCard({ resource: { id: 'alt', icon: diamond } }).includes('/zeichen/reaction-v1.webp'));
  const resource = { id: 'spell-slot-8', name: 'Zauberplatz VIII' };
  const summary = renderCostSummary([{ resource, selected: true, required: true, cost: 1 }]);
  assert.match(summary, /aria-label="Grad VIII"/);
  assert.doesNotMatch(summary, /spell-slot-(?:full|empty)/);
});

test('Gespeicherte Aktionsicons bleiben im Entwurf und werden nur für die Anzeige ersetzt', () => {
  const icon = './public/assets/combat-profile-icons/special-action.png';
  const resource = Object.freeze({ id: 'special-action', name: 'Besondere Aktion', icon });
  const { source } = getCombatResourceIconPresentation(resource, page.href);
  assert.equal(source, new URL('/Magie/assets/zauberzeichen/zeichen/special-action-v1.webp', page).href);
  assert.equal(resource.icon, icon);
});

test('Eigene Ressourcen behalten ihr eigenes Icon', () => {
  const icon = './public/assets/combat-profile-icons/magic-action.png';
  const resource = { id: 'drachenblut', name: 'Drachenblut', icon, current: 1, maximum: 2 };
  assert.equal(getCombatResourceIconPresentation(resource, page.href).source, new URL(icon, page).href);
  assert.ok(renderCombatProfileResource(resource).includes(`src="${icon}"`));
});

test('Zaubersiegel benennen alle Grade und unterscheiden Zaubertricks von fehlenden Angaben', () => {
  const numerals = ['∞', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  for (const [level, numeral] of numerals.entries()) {
    const markup = renderSpellGradeSeal(level);
    assert.ok(markup.includes(`aria-label="${level ? 'Grad ' + numeral : 'Zaubertrick'}"`));
    assert.ok(markup.includes(`>${numeral}</span>`));
  }
  assert.match(renderSpellGradeSeal(null), /Zaubergrad unbekannt/);
});

test('Die sechs ergänzenden Ressourcen und der Gradrahmen stimmen mit den Bildbelegen überein', async () => {
  const root = new URL('../../', import.meta.url);
  for (const name of ['ressourcen', 'zaubergrad']) {
    const path = new URL(`Magie/docs/zauberzeichen-20261218/${name}.json`, root);
    const receipt = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(receipt.files.length, name === 'ressourcen' ? 6 : 1);
    for (const asset of receipt.files) {
      const bytes = await readFile(new URL(asset.file, root));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.file);
    }
  }
});
