// Editorial review of the three active casters, December 2026. Never run on
// character load or level-up. Subsequent purchases belong to the character.
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { createCatalogSpell, getSpellCatalogEntry } from '../../../AleriaAlmanach/modules/spell-catalog/spell-catalog.js';
import { normalizeCombatSpell } from '../../../AleriaAlmanach/modules/combat/combat-profile-model.js';
import { getHighestUnlockedSpellGrade } from '../../../AleriaAlmanach/modules/combat/combat-resource-progression.js';
import { findSpellSlotResourceId } from '../../../AleriaAlmanach/modules/combat/combat-spell-slots.js';

// Each row is a base grade, starting with cantrips. Higher forms come from
// the catalogue and must not consume another known-spell entry.
export const reviewedCasters = [
  {
    id: 'wnS8JOFUR3oS1izRzObH', name: 'Isobel Draig', classId: 'barddwyr', level: 7,
    previousMagic: '6e30da31332143a0842eeff8e37ab14622e10f55baef66686c062fcc3259688d',
    notes: 'Isobel beruhigt Streitende und vermittelt zwischen Menschen, die keine gemeinsame Sprache sprechen. Im Kampf hält sie ihre Gefährten mit Heilworten und der Schlachthymne auf den Beinen.',
    voice: ['toene-botschaft', 'bezauberung-wiegenlied', 'restitution-heilendes-wort', 'bezauberung-gefuehle-besaenftigen',
      'toene-dissonantes-fluestern', 'toene-fesselnde-rede', 'toene-anfeuernde-rede', 'restitution-heilendes-wort-der-gruppe', 'toene-schlachthymne'],
    grades: [
      ['toene-begleitmusik', 'toene-botschaft', 'illusion-kleine-illusion', 'bezauberung-wiegenlied', 'bezauberung-heldenmut'],
      ['restitution-heilendes-wort', 'bezauberung-seelenfrieden', 'erkenntnis-sprachen-verstehen', 'toene-dissonantes-fluestern'],
      ['bezauberung-gefuehle-besaenftigen', 'toene-fesselnde-rede', 'illusion-unsichtbarkeit', 'restitution-schwache-genesung'],
      ['toene-zungen', 'toene-anfeuernde-rede', 'restitution-heilendes-wort-der-gruppe'],
      ['toene-schlachthymne']
    ]
  },
  {
    id: 'ksJQe8Ai4KbRE9jOAvb7', name: 'Freya Skald', classId: 'skalde', level: 5,
    previousMagic: '11ee0e8f4365f30cf029e0adc65c037e0b9ca682b4ccdf92b75e5bd1f7590eba',
    notes: 'Freya begleitet ihre Verse auf der Laute. Im Gedränge ruft sie Verwundeten ein Heilwort zu, sammelt ihre Gefährten oder verschafft ihnen mit einer Donnerwoge Platz.',
    songs: true,
    grades: [
      ['toene-boshafter-spott', 'toene-instrument-beschwoeren', 'toene-thaumaturgie', 'bezauberung-heldenmut'],
      ['restitution-heilendes-wort', 'bezauberung-befehl', 'toene-donnerwoge', 'restitution-furcht-bannen'],
      ['toene-schlachtruf', 'toene-schallstoss', 'toene-fluesternder-wind', 'toene-silentium'],
      ['bezauberung-sammeln', 'toene-stimme-des-schreckens', 'bezauberung-kampfrausch']
    ]
  },
  {
    id: 'y7MBxDiAaesbWHBtmw5Q', name: 'Rhiannon Draig', classId: 'magier', level: 6,
    previousMagic: 'f4d8d0ea5e2830ab67de7bde8a3a0d50fc234568f2d30aed5448eb5667bb71ef',
    notes: 'Myrddins Schülerin lenkt Wind, Donner und Blitz. Sie hält Gegner mit Böen auf Abstand und schützt sich mit einem magischen Schild. Bei ihren Studien untersucht und löst sie fremde Zauber.',
    voice: ['elementarismus-windfluestern', 'elemente-knisterknall', 'elemente-kontaktfunke', 'verzauberung-licht',
      'erkenntnis-magie-entdecken', 'elementarismus-donnerstoss', 'elementarismus-sturmstoss', 'elemente-blitzpfeil',
      'elemente-blitzbahn', 'beschwoerung-nebelschritt', 'elementarismus-sturmflug', 'elemente-donnerkuppel'],
    grades: [
      ['elementarismus-windfinger', 'elementarismus-windfluestern', 'elemente-knisterknall', 'elemente-kontaktfunke', 'verzauberung-licht', 'erkenntnis-magie-entdecken'],
      ['elemente-windpfeil', 'elementarismus-donnerstoss', 'elementarismus-federfall', 'entzauberung-schutzschild', 'erkenntnis-identifizieren', 'beschwoerung-magisches-geschoss'],
      ['elemente-blitzpfeil', 'elemente-blitzbahn', 'elementarismus-sturmstoss', 'elementarismus-boeenabwehr', 'beschwoerung-nebelschritt'],
      ['elemente-windwall', 'elemente-donnerkuppel', 'elementarismus-sturmflug', 'entzauberung-gegenzauber', 'entzauberung-magie-aufheben']
    ]
  }
];

function magicDigest(magic) {
  // Firestore maps have no stable field order. Spell array order is significant.
  const sorted = (_key, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value;
  return createHash('sha256').update(JSON.stringify(magic, sorted)).digest('hex');
}

function learnedSpells(profile, review) {
  const { magic, resources, progression } = profile;
  const maximum = getHighestUnlockedSpellGrade(magic.casterTier, progression.level);
  const known = new Set();
  return review.grades.flatMap((ids, grade) => ids.map(id => {
    const entry = getSpellCatalogEntry(id);
    assert(entry?.revision === 2 && entry.level === grade && grade <= maximum && !known.has(id),
      `${review.name} · ${id} ist doppelt, nicht aktuell oder nicht freigeschaltet.`);
    known.add(id);
    const spell = createCatalogSpell(id, { revision: entry.revision, manaResourceId: magic.manaResourceId });
    const slotResourceId = findSpellSlotResourceId(resources, grade, false);
    assert(!grade || resources.some(r => r.id === slotResourceId && r.maximum > 0), `Grad ${grade} fehlt.`);
    return normalizeCombatSpell({ ...spell, slotResourceId,
      presentationKind: review.songs ? 'song' : 'spell',
      requiresVoice: review.songs || review.voice.includes(id) }, magic.manaResourceId);
  }));
}

export function planCharacterSpells(character, now) {
  const review = reviewedCasters.find(row => row.id === character.id);
  const profile = character.combatProfile;
  assert(review && character.name === review.name && !character.archived && profile?.magic?.enabled
    && profile.templateSelections.classId === review.classId && profile.progression.level === review.level,
    'Unbekanntes oder verändertes Zauberprofil.');
  const spells = learnedSpells(profile, review);
  const magic = { ...profile.magic, spells, notes: review.notes };
  if (isDeepStrictEqual(magic, profile.magic)) return { character, fieldPaths: [], changed: false };
  assert.equal(magicDigest(profile.magic), review.previousMagic, `${review.name} hat inzwischen andere Zauberdaten.`);
  assert(Number.isFinite(Date.parse(now)) && Date.parse(now) >= Date.parse(character.updatedAt));
  const revision = Math.max(Date.parse(now), profile.revision + 1);
  return {
    changed: true,
    fieldPaths: ['combatProfile.magic.spells', 'combatProfile.magic.notes', 'combatProfile.revision', 'updatedAt'],
    character: { ...character, updatedAt: now, combatProfile: { ...profile, revision, magic } }
  };
}
