import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSceneTradeBuiltins } from '../../../AleriaAlmanach/scripts/build-scene-trade-builtins.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const sourceRoot = resolve(root, 'AleriaAlmanach/modules');
const targetRoot = resolve(root, 'firebase/functions/src/generated');
const selectedFiles = [];
for (let index = 2; index < process.argv.length; index += 2) {
  if (process.argv[index] !== '--only' || !process.argv[index + 1]) {
    throw new Error('Use --only <shared-module-path> for each selected mechanics file.');
  }
  selectedFiles.push(process.argv[index + 1]);
}
const files = [
  'inventory-documents/document-notes-model.js',
  'character-development/development-state.js',
  'item-definitions/authored-item-catalog.js',
  'landing/group-landing-roster.js',
  'group-adventures/group-adventures-classic-api.mjs',
  'quests/quest-model.js',
  'quests/quest-run-model.js',
  'quests/quest-guest-model.js',
  'quests/quest-dossier-model.js',
  'quests/quest-area-model.js',
  'item-definitions/item-migration-model.js',
  'characters/character-save-guard.js',
  'item-register/item-register-companion-firebase.js',
  'comments/comment-activity-preview.js',
  'comments/comment-page-bundles-model.mjs',
  'comments/comment-prose-edit-model.mjs',
  'combat-critical/combat-critical-conditions.js',
  'combat-critical/combat-critical-lifecycle.js',
  'combat-critical/combat-critical-resolution.js',
  'combat/combat-counter-resolution.js',
  'combat/combat-technique-disarm.js',
  'combat/combat-damage-guard.js',
  'combat/combat-stance-presentation.js',
  'combat-styles/drachentanz/techniques/jungdrache-shared-techniques.js',
  'classes/martial-recovery.js',
  'combat/combat-personal-modifiers.js',
  'combat/combat-follow-up-resolution.js',
  'character-equipment/equipment-damage-protection.js',
  'character-equipment/equipment-artwork.js',
  'character-equipment/equipment-artwork-catalog.js',
  'scene-items/scene-item-definition.js',
  'scene-items/scene-item-interaction.js',
  'item-register/item-register-money.js',
  'item-register/item-register-model.js',
  'item-register/item-register-trade.js',
  'item-register/item-register-standard.js',
  'item-register/item-register-module-catalog.js',
  'character-equipment/character-equipment-sync.js',
  'character-equipment/character-equipment-registration.js',
  'classes/aldrimar/skjaldr-berserk-progression.js',
  'classes/aldrimar/skjaldr-combat-profile.js',
  'combat/combat-berserk-state.js',
  'combat/combat-creature-traits.js',
  'combat/combat-turn-start.js',
  'combat/combat-wait-action.js',
  'combat/combat-aura-attack.js',
  'combat-status/combat-status-catalog.js',
  'combat-status/combat-condition-icons.js',
  'combat-status/combat-status-model.js',
  'classes/class-damage-revisions.js',
  'classes/class-special-maneuvers.js',
  'classes/class-form-arsenal.js',
  'classes/armor-routine.js',
  'combat-styles/drachentanz/drachentanz-damage-progression.js',
  'combat-styles/drachentanz/drachentanz-path-features.js',
  'classes/cenyr/cenyr-class-registry.js',
  'classes/cenyr/cenyr-class-ids.js',
  'classes/cenyr/cenyr-class-combat-rules.js',
  'classes/cenyr/cenyr-class-training.js',
  'classes/cenyr/cenyr-class-progression.js',
  'classes/cenyr/cenyr-combat-profile-autofill.js',
  'classes/cenyr/cenyr-technique-selection.js',
  'classes/cenyr/cenyr-technique-weapon-rules.js',
  'combat-styles/combat-style-registry.js',
  'combat-styles/drachentanz/drachentanz-registry.js',
  'combat-styles/drachentanz/drachentanz-ids.js',
  'combat-styles/drachentanz/techniques/abwartender-techniques.js',
  'combat-styles/drachentanz/techniques/aufsteigender-techniques.js',
  'combat-styles/drachentanz/techniques/ausgeglichener-techniques.js',
  'combat-styles/drachentanz/techniques/barddwyr-techniques.js',
  'combat-styles/drachentanz/techniques/bruellender-shield-techniques.js',
  'combat-styles/drachentanz/techniques/bruellender-techniques.js',
  'combat-styles/drachentanz/techniques/drachentanz-technique-factory.js',
  'combat-styles/drachentanz/techniques/duelist-techniques.js',
  'combat-styles/drachentanz/techniques/exclusive-path-techniques.js',
  'combat-styles/drachentanz/techniques/expert-path-helpers.js',
  'combat-styles/drachentanz/techniques/fliegender-techniques.js',
  'combat-styles/drachentanz/techniques/foundation-techniques.js',
  'combat-styles/drachentanz/techniques/teulu-foundation-techniques.js',
  'combat-styles/drachentanz/techniques/helwyr-expert-techniques.js',
  'combat-styles/drachentanz/techniques/milwr-techniques.js',
  'combat-styles/drachentanz/techniques/schwertdrachen-path-techniques.js',
  'combat-styles/drachentanz/techniques/uchelwyr-mounted-techniques.js',
  'combat-styles/drachentanz/techniques/zwillingsdrachen-techniques.js',
  'combat/combat-action-economy.js',
  'combat/combat-action-progression.js',
  'combat/combat-ability-uses.js',
  'combat/combat-condition-duration.js',
  'combat/combat-condition-lifecycle.js',
  'combat/combat-encounter-aura.js',
  'combat/combat-effect-model.js',
  'combat/combat-encounter-model.js',
  'combat/combat-encounter-outcome.js',
  'combat/combat-encounter-summary.js',
  'combat/combat-encounter-lifecycle.js',
  'combat/combat-equipment-state.js',
  'combat/combat-weapon-loadout.js',
  'combat/combat-support-equipment.js',
  'combat/combat-equipment-preparation.js',
  'combat/combat-attack-evaluation.js',
  'combat/combat-progression.js',
  'combat/combat-rule-consumption.js',
  'combat/combat-roll-mode.js',
  'combat/combat-resolution-storage.js',
  'combat/combat-ammunition.js',
  'combat/combat-profile-context.js',
  'combat/combat-profile-model.js',
  // Keep the selectable reference packages available to backend validation and
  // parity checks, even though profile reads do not grant creation templates.
  'combat/character-creation-templates.js',
  'combat/combat-hit-point-progression.js',
  'combat/combat-profile-resolver.js',
  'combat/combat-resource-progression.js',
  'combat/combat-spell-slots.js',
  'combat/combat-resolution-service.js',
  'combat/combat-state-model.js',
  'combat/combat-technique-damage.js',
  'combat/combat-segment-model.js',
  'combat/combat-trigger-rules.js',
  'combat/combat-ward-resolution.js',
  'combat/rules/combat-mvp-rules.js',
  'herausforderung/herausforderung-model.js',
  'scene-elements/scene-element-conditions.js',
  'herausforderung/herausforderung-weapon-maneuver.js',
  'inventory-use/inventory-use-model.js',
  'inventory-use/zornkappe-effects.js',
  'loot/loot-model.js',
  'scene-inventory/scene-inventory-transfer-model.js',
  'scene-inventory/scene-inventory-money.js',
  'scene-trade/scene-trade-model.js',
  'scene-trade/scene-trade-summary.js',
  'scene-trade/scene-trade-builtins.js',
  'scene-rest/scene-rest-model.js',
  'scene-regeneration/scene-regeneration-model.js',
  'scene-regeneration/scene-regeneration-policy.js',
  'scene-time/scene-recovery-day.js',
  'scene-transition/scene-transition-time.mjs',
  'skill-checks/skill-check-model.js',
  'skill-checks/skill-resolution-service.js'
];

// Follow the same local imports as the browser so newly extracted rule modules
// cannot silently go missing from the server copy.
async function collectMechanicsFiles(entryPoints) {
  const pending = [...entryPoints];
  const collected = new Set();
  while (pending.length) {
    const relativePath = pending.pop();
    if (collected.has(relativePath)) continue;
    const source = resolve(sourceRoot, relativePath);
    const withinSource = relative(sourceRoot, source);
    if (withinSource.startsWith('..') || isAbsolute(withinSource)) throw new Error(`Mechanics import outside source root: ${relativePath}`);
    const code = await readFile(source, 'utf8');
    collected.add(relativePath);
    for (const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"]+)['"]/g)) {
      const specifier = match[1].split(/[?#]/)[0];
      if (!specifier.startsWith('.') || !/\.(?:m?js)$/.test(specifier)) continue;
      pending.push(relative(sourceRoot, resolve(dirname(source), specifier)).replaceAll('\\', '/'));
    }
  }
  return [...collected].sort();
}

// Build the canonical public source snapshot first, then use the ordinary
// shared-mechanics projection so browser/server bytes have one owner.
// A bounded projection never rebuilds merchant sources or removes other modules.
if (!selectedFiles.length) await buildSceneTradeBuiltins({ root });
const mechanicsFiles = await collectMechanicsFiles(files);
const expectedTarget = resolve(root, 'firebase/functions/src/generated');
if (targetRoot !== expectedTarget || relative(root, targetRoot).startsWith('..')) throw new Error('Unsafe generated mechanics target');
const projectedFiles = selectedFiles.length ? [...new Set(selectedFiles)] : mechanicsFiles;
for (const relativePath of projectedFiles) {
  if (!mechanicsFiles.includes(relativePath)) throw new Error(`Unknown shared mechanics module: ${relativePath}`);
}
if (!selectedFiles.length) await rm(targetRoot, { recursive: true, force: true });
for (const relativePath of projectedFiles) {
  const target = resolve(targetRoot, relativePath);
  await mkdir(dirname(target), { recursive: true });
  await cp(resolve(sourceRoot, relativePath), target);
}
