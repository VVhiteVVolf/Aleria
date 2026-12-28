import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { escapeHtml } from '../../AleriaAlmanach/DokumentenWerkstatt/js/document-schema.js';
import { childCharacterId } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-characters.mjs';
import { WAISENHAUS_CHILDREN } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-children.mjs';
import { WAISENHAUS_OVERVIEW } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-history.mjs';
import { WAISENHAUS_MODULE_ID, WAISENHAUS_SECTION } from '../../AleriaAlmanach/modules/gwynthor-waisenhaus/waisenhaus-module.mjs';
import '../../AleriaAlmanach/modules/image-library/image-library-model.js';
import { buildAuthoredCharacterImport } from './authored-character-import.mjs';

const feature = 'gwynthor-waisenhaus';
const exportedAt = '2026-12-28T00:00:00.000Z';
const venue = WAISENHAUS_OVERVIEW.title;
const library = globalThis.AleriaCharacterImageSets;
// This import covers the ten named residents only. A later admission needs its own review.
const residents = new Map([
  ['helygwen', 'female'], ['brenan', 'male'], ['liv', 'female'], ['konrad', 'male'],
  ['rhewena', 'female'], ['maelric', 'male'], ['leif', 'male'], ['sairwen', 'female'],
  ['irma', 'female'], ['cyror', 'male']
]);

function exportResident(child, emotes) {
  const { id: key, name, age, naming, hair, eyes, text } = child;
  const id = childCharacterId(key);
  const sex = residents.get(key);
  const birth = String(1740 - age);
  const portrait = `/AleriaAlmanach/assets/gwynthor-waisenhaus/portraits/${key}-v2.webp`;
  const media = library.prepareStorage({ imageSets: [{
    id: library.defaultId, portrait, emotes, createdAt: exportedAt, updatedAt: exportedAt
  }] });
  assert.equal(media.emotes.length, key === 'maelric' ? 18 : 9, `Unvollständige Avatarreihe für ${name}.`);
  assert.deepEqual(media.emotes, emotes, `Ungültige Reaktionen für ${name}.`);
  const avatarFolder = `/AleriaAlmanach/assets/gwynthor-waisenhaus/avatars/${key}/`;
  for (const { img, label } of emotes) {
    assert(label && img.startsWith(avatarFolder) && /^[a-z0-9-]+\.webp$/.test(img.slice(avatarFolder.length)),
      `Ungültige Avatarzuordnung für ${name}.`);
  }
  return {
    type: 'aleria-character', version: 1, exportedAt, assignedTab: 'Gwynthor',
    sourcePath: `Charakter Archiv Exporte/Module/Rhoslyn-Draig-Haus/Figuren/${key}.json`,
    preserveWorldPersonIdentity: true,
    character: {
      id, name, age, birth, gender: sex, identity: { worldPersonId: id },
      genealogy: { worldPersonId: id, sex, birth, status: 'alive', sources: [] },
      role: 'Waisenkind', title: `Waisenkind im ${venue}`, fraktion: venue,
      currentLocation: `${venue} · Hafenrand · Gwynthor-Stadt`,
      taxonomyPath: WAISENHAUS_SECTION.path.join(' > '),
      archived: false, status: 'active', relevance: 'minor',
      createdAt: exportedAt, updatedAt: exportedAt, ...media, bio: text,
      biography: {
        schema: 'aleria.biography-module', schemaVersion: 1, pageTitle: name,
        stats: [
          { label: 'Name', value: name }, { label: 'Alter 1740', value: `${age} Jahre` },
          { label: 'Namensform', value: naming }, { label: 'Haare', value: hair },
          { label: 'Augen', value: eyes }, { label: 'Wohnort', value: venue }
        ],
        biography: {
          portrait, biographyTitle: name, biographyText: `<p>${escapeHtml(text)}</p>`,
          documentsTitle: 'Wohnort',
          documents: [{ title: venue, text: WAISENHAUS_OVERVIEW.subtitle,
            link: `/AleriaAlmanach/AleriaAlmanach.html?entry=${WAISENHAUS_MODULE_ID}` }]
        }
      }
    }
  };
}

function checkIdentityOwners({ registry, snapshot }, ids) {
  for (const row of registry.records) {
    const keys = [row.worldPersonId, row.firestoreDocumentId, ...(row.firestoreDocumentIds || [])];
    if (!keys.some(key => ids.has(key)) && !ids.has(row.recordId?.replace(/^character--/, ''))) continue;
    assert(ids.has(row.firestoreDocumentId) && row.recordId === `character--${row.firestoreDocumentId}`
      && keys.every(key => key === row.firestoreDocumentId), 'Fremde Belegung einer Waisenhauskennung im Register.');
  }
  for (const person of snapshot.characters) {
    const keys = [person.id, person.worldPersonId, person.identity?.worldPersonId,
      person.genealogy?.worldPersonId, ...(person.localRecord?.firestoreDocumentIds || [])].filter(Boolean);
    if (keys.some(key => ids.has(key))) {
      assert(keys.every(key => key === person.id) && person.localRecord?.authoredFeature === feature,
        'Waisenhauskennung ist bereits einer anderen Akte zugeordnet.');
    }
  }
}

export function projectWaisenhausCharacters(database, childAvatars) {
  const exports = [...residents.keys()].map(key => {
    const matches = WAISENHAUS_CHILDREN.filter(child => child.id === key);
    assert.equal(matches.length, 1, `Uneindeutige Belegung für ${key}.`);
    return exportResident(matches[0], childAvatars(key));
  });
  const ids = new Set(exports.map(entry => entry.character.id));
  checkIdentityOwners(database, ids);
  const projected = buildAuthoredCharacterImport(database, exports, feature);
  // Only append to an existing archive. A later manual edit must never be reset by a rerun.
  for (const [before, after] of [
    [database.registry.records, projected.registry.records],
    [database.snapshot.characters, projected.snapshot.characters],
    [database.report.pending, projected.report.pending]
  ]) {
    assert(isDeepStrictEqual(after.slice(0, before.length), before), 'Der Import würde vorhandene Einträge verändern.');
  }
  return { ...projected, exports, feature };
}
