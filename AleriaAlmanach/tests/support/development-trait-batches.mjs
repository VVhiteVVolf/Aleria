import { getMagicTraitCategory } from '../../modules/character-development/development-magic-traits.js';
import { DEVELOPMENT_TRAITS } from '../../modules/character-development/development-traits.js';

// A growing catalogue is larger than one character's supported trait collection.
export function getDevelopmentTraitTestBatches() {
  const batches = [];
  // Keep the original order and test both alternatives of each exclusive pair.
  const groups = new Set();
  for (const trait of DEVELOPMENT_TRAITS) {
    const group = getMagicTraitCategory(trait)?.exclusiveGroup;
    if (!batches.length || batches.at(-1).length === 100 || (group && groups.has(group))) {
      batches.push([]);
      groups.clear();
    }
    if (group) groups.add(group);
    batches.at(-1).push(trait);
  }
  return batches;
}
