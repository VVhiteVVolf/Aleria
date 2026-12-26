import { foundations, domainBooks, getBoundBook, boundBookIds } from '../spell-catalog/gebundene-magie/books.js';
import { getSpellCatalogEntry } from '../spell-catalog/spell-catalog.js';
import { getHighestUnlockedSpellGrade } from '../combat/combat-resource-progression.js';

// A binding grants the foundation. The chosen patron adds a second list at the same grade.
function spellPaths(base, domain) {
  const paths = new Map();
  for (const book of [base, domain].filter(Boolean)) {
    for (const id of boundBookIds(book).all) paths.set(id, book);
  }
  return paths;
}

export function getBoundLearning(profile, schoolIds = [], targetLevel) {
  const magic = profile.magic;
  if (!magic?.enabled) return null;
  const base = foundations.find(book => magic.bypassResourceId === book.path + '-points'
    || (!magic.bypassResourceId && magic.manaResourceId === 'pact-points' && book.path === 'infernal'));
  if (!base) return null;
  const domains = domainBooks.filter(book => book.path === base.id);
  const domain = domains.find(book => schoolIds.includes(book.id));
  const level = targetLevel == null ? profile.progression?.level
    : Math.min(20, targetLevel - (profile.progression?.specialLevels || 0));
  return {
    base, domains, domain, paths: spellPaths(base, domain),
    highestGrade: getHighestUnlockedSpellGrade(magic.casterTier, level),
    schools: new Set(schoolIds.filter(id => !getBoundBook(id)))
  };
}

// The shop and the purchase preview enforce the same access, including borrowed spells.
export function spellLearningIssue(entry, binding, paid) {
  // Restoring an existing receipt is not a new purchase. Casting still checks the current grade.
  if (paid) return '';
  if (!binding) return getBoundBook(entry.schoolId) ? 'Die passende Bindung fehlt.' : '';
  if (!binding.paths.has(entry.id) && !binding.schools.has(entry.schoolId)) {
    return 'Dieser Zauber gehört zu keiner freigeschalteten Domäne, Basis oder beherrschten Schule.';
  }
  if (entry.level > binding.highestGrade) return 'Grad ' + entry.level + ' ist noch nicht freigeschaltet.';
  return '';
}

export function validatedSchoolIds(profile, ids, learned) {
  const binding = getBoundLearning(profile, ids);
  // Older drafts also stored the foundation ID as a checkbox. It grants no additional access.
  return ids.filter(id => learned.has(id) || id === binding?.domain?.id);
}

// Only discard pending choices that lose their last path. Acquired spells and receipts stay intact.
export function chooseDomain(plan, path, domainId) {
  const base = getBoundBook(path);
  if (!base || base.patron) return;
  const domain = getBoundBook(domainId);
  if (domainId && (!domain?.patron || domain.path !== path)) return;
  const before = plan.development.schoolIds;
  const previous = domainBooks.find(book => book.path === path && before.includes(book.id));
  const ids = before.filter(id => getBoundBook(id)?.path !== path);
  if (domain) ids.push(domain.id);
  plan.development.schoolIds = ids;
  if (!previous || previous === domain) return;
  const lost = new Set(boundBookIds(previous).all);
  const available = spellPaths(base, domain);
  plan.spellIds = (plan.spellIds || []).filter(id =>
    !lost.has(id) || available.has(id) || ids.includes(getSpellCatalogEntry(id)?.catalog));
}
