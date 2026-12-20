import { replaceSourceManagedFieldValues } from '../source-family-field-upgrade.js';
import { previousResidentName } from './resident-names.js';
import { generationRevision, updateDefaults } from './generation-records.js';

// Diese beiden bereits vorhandenen Töchter führen nach der Hochzeit den
// Namen des Zielhauses. Die früheren Werte bleiben für lokale Akten erkennbar.
const previousDaughters = {
  'perdwen-nanthelyn': {
    name: previousResidentName('perdwen'), tags: [],
    notes: 'Perdwen besorgt Wäsche, saubere Decken und Wasser für die Amts- und Wachräume. Beschädigte Leinensachen legt sie beiseite und bringt sie nach der Arbeit in Ordnung.'
  },
  'rhewyn-gwernddu': { name: 'Rhewyn Gwernddu', tags: [] }
};

export function priorBirthRecord(person) {
  const prior = previousDaughters[person.id];
  return prior ? updateDefaults(person, prior) : person;
}

// Wo die Eltern noch leben, rückt der vorhandene Zeitsprung eine Generation
// weiter zurück. Seine Kennung bleibt für gespeicherte Bäume stabil.
function olderOrigin(family, earlierRoot) {
  const jump = family.timeJumps[0];
  const id = jump.id.replace(/-to-\d+$/, '-to-' + earlierRoot.birth);
  const oldLink = family.parentages.find(p => p.partnershipId === family.lineage.founderPartnershipId);
  const timeJump = updateDefaults({ ...jump, id }, { childIds: [earlierRoot.id], toYear: earlierRoot.birth });
  const parentages = family.parentages.map(link => {
    if (link === oldLink) return { ...link, extensions: { ...link.extensions, timeJumpId: id } };
    if (link.childId !== earlierRoot.id) return link;
    const updated = updateDefaults(link, {
      type: oldLink.type, parentIds: oldLink.parentIds, partnershipId: oldLink.partnershipId,
      certainty: oldLink.certainty, legitimacy: oldLink.legitimacy, notes: oldLink.notes
    });
    return { ...updated, extensions: { ...updated.extensions,
      registryManagedExtensionFields: ['timeJumpId'], registryManagedExtensionFieldRevisions: { timeJumpId: generationRevision }
    } };
  });
  return { timeJumps: [timeJump], parentages };
}

// Drei auswärtige Bauleute bleiben in ihren Heimatbäumen. Nur leere Bildfelder
// der bisherigen Fassung erhalten die neuen Porträts.
const craftsmen = new Set(['brenan-cefnlas', 'cyrwyn-cefnlas', 'dyror-maenglas']);
const portraitRevision = 4;
function withCraftPortrait(person) {
  if (!craftsmen.has(person.id)) return person;
  const portrait = `/AleriaAlmanach/assets/caer-ysgellfor/portraits/${person.id}.webp`;
  return replaceSourceManagedFieldValues(person, { portrait }, portraitRevision);
}

export function revisedGenerations(family, earlierRoot) {
  const illustrated = family.persons.some(person => craftsmen.has(person.id));
  const extensions = family.extensions;
  const previousDescription = family.document.id === 'haus-gwernddu'
    ? 'Rhobert versieht seinen Dienst als Waffenknecht in der Burg. Seine Schwester Rhewyn führt den Obstgarten der Familie in Cenyr weiter.' : '';
  return Object.freeze({
    ...family, ...(earlierRoot ? olderOrigin(family, earlierRoot) : {}),
    ...(illustrated ? { persons: family.persons.map(withCraftPortrait) } : {}),
    extensions: { ...extensions, sourceRevision: illustrated ? portraitRevision : generationRevision, registryManagedEntitySourceRevision: 2,
      ...(previousDescription ? {
        registryManagedDocumentFields: ['description'], registryManagedDocumentFieldRevisions: { description: generationRevision },
        registryManagedDocumentFieldPreviousValues: { description: [previousDescription] }
      } : {}),
      registryManagedExtensionFields: [...extensions.registryManagedExtensionFields, 'sourceNote'],
      registryManagedExtensionFieldRevisions: { ...extensions.registryManagedExtensionFieldRevisions,
        sourceNote: generationRevision, ...(earlierRoot ? { chartAlignLineageOriginOverPersonId: generationRevision } : {}) }
    }
  });
}
