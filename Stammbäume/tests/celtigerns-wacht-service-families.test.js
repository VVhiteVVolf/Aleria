import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { FAMILY_REGISTRY, getRegisteredFamily } from '../assets/js/data/families.registry.js';
import { FAMILY_REGISTRY_FOLDERS } from '../assets/js/data/family-registry-folders.js';
import { assertValidFamily, normalizeFamily } from '../assets/js/domain/family-schema.js';
import { resolveFamilyGenerationDepths } from '../assets/js/domain/family-generation-depth.js';
import { resolveRegisteredFamilyUpgrade } from '../assets/js/services/family-registry-upgrade.js';
import { CELTIGERNS_WACHT_FAMILY_SOURCES } from '../assets/js/data/celtigerns-wacht-families/family-sources.js';
import { HOUSE_BIOGRAPHY_DEFAULTS } from '../assets/js/data/house-biographies.registry.js';
import { createRegistryBrowserIndex, resolveRegistryLocation } from '../assets/js/modules/family-registry/registry-browser-model.js';
import { mergePublishedRegistryRecords } from '../assets/js/modules/family-registry/published-registry-merge.js';
import { projectHouseDirectories } from '../../shared/world-directory/house-projection.mjs';

const root = new URL('../../', import.meta.url);
const county = 'Kontinente/Estryll/Königreich Cenyr/Grafschaft Celtigerns Wacht';
const load = path => readFile(new URL(path, root));
const json = async path => JSON.parse(await load(path));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

const genealogies = {
  'haus-mur': [['tarian-mur', 'gwaywddur-mur']],
  'haus-gofal': [],
  'haus-caws': [['bedwyr-caws', 'goronvy-caws'], ['morys-caws', 'goronvy-caws'], ['eirwyn-caws', 'bedwyr-caws']],
  'haus-penwaig': [['einion-penwaig', 'merfyn-penwaig'], ['bledri-penwaig', 'merfyn-penwaig'], ['mererid-penwaig', 'bledri-penwaig']],
  'haus-macrell': [['madoc-macrell', 'morcant-macrell'], ['nerys-macrell', 'madoc-macrell']],
  'haus-hwylbren': [
    ['gwrgan-hwylbren', 'morfudd-hwylbren'],
    ['planung-hwylbren-heulwens-erster-bruder', 'gwrgan-hwylbren'],
    ['planung-hwylbren-heulwens-zweiter-bruder', 'gwrgan-hwylbren'],
    ['heulwen-hwylbren', 'gwrgan-hwylbren'],
  ],
};
const year = value => value ? Number.parseInt(value, 10) : null;
const isDraftRelative = person => person.id.startsWith('planung-');

test('Alle sechs Akten bewahren genau die belegten direkten Elternschaften', () => {
  let namedPeople = 0;
  const worldPersonIds = new Set();
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const record = getRegisteredFamily(source.id);
    assert.equal(record.type, source.slug === 'macrell' ? 'lower-nobility' : 'commoner');
    const { family } = assertValidFamily(record.family);
    assert.equal(family.extensions.sourceRevision, 9);
    assert.equal(family.extensions.blankFamily, false);
    assert.equal(family.timeJumps.length, 1);
    const recorded = family.parentages.filter(link => link.certainty === 'confirmed');
    assert.deepEqual(recorded.map(link => [link.childId, ...link.parentIds]), genealogies[source.id]);
    assert.ok(recorded.every(link => link.type === 'biological' && link.legitimacy === 'unknown'));
    for (const person of family.persons.filter(person => !person.extensions.preparedPlaceholder)) {
      const sourcePerson = source.people.find(entry => entry.id === person.id);
      assert.ok(!worldPersonIds.has(person.worldPersonId));
      worldPersonIds.add(person.worldPersonId);
      assert.match(person.birth, /^1[67]\d\d\??$/);
      assert.equal(person.death, '');
      assert.equal(person.portrait, source.portraits[person.id]);
      assert.equal(person.notes, sourcePerson.bio);
      assert.equal(person.extensions.biographyModule.biography.biographyText, sourcePerson.bio);
      assert.ok(family.parentages.some(link => link.childId === person.id && !link.extensions.timeJumpId));
      namedPeople += 1;
    }
  }
  assert.equal(namedPeople, 20);
});

test('Eigenständige Zweige, korrekte Familienrollen und die Chronologie bis 1740 folgen den Nutzervorgaben', () => {
  const structures = new Set();
  const groupSizes = new Set();
  let fallen = 0;
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const { family } = getRegisteredFamily(source.id);
    assert.ok(family.persons.length >= 40 && family.persons.length <= 53, source.id);
    const people = new Map(family.persons.map(person => [person.id, person]));
    const { childIds: roots, parentPartnershipId } = family.timeJumps[0];
    assert.equal(parentPartnershipId, family.lineage.founderPartnershipId);
    assert.ok(roots.every(id => people.get(id).status === 'dead'));
    assert.ok(roots.includes(family.extensions.chartAlignLineageOriginOverPersonId));
    for (const person of family.persons.filter(person => person.extensions.preparedPlaceholder)) {
      assert.ok(!person.extensions.biographyModule);
      if (isDraftRelative(person)) {
        assert.equal(person.portrait, source.portraits[person.id]);
        assert.match(person.portrait, /-v\d+\.webp$/u);
      } else {
        assert.equal(person.portrait, '');
        assert.match(person.name, /^Unbekannt/);
      }
    }
    const marriages = family.partnerships.filter(pair => pair.id !== parentPartnershipId);
    const outgoing = new Set(family.cadetBranches.map(branch => branch.parentPartnershipId));
    const childrenPerMarriage = [];
    for (const marriage of marriages) {
      assert.equal(marriage.type, 'marriage');
      assert.equal(marriage.certainty, 'unknown');
      const [blood, spouse] = marriage.participantIds.map(id => people.get(id));
      assert.equal(spouse.familyRole, 'married');
      assert.equal(spouse.houseId, '');
      assert.equal(spouse.sex, blood.sex === 'male' ? 'female' : 'male');
      assert.match(spouse.name, /^Unbekannte[r]? Partner/);
      assert.ok(year(marriage.start) - year(blood.birth) >= 26, blood.id);
      assert.ok(year(marriage.start) <= (year(blood.death) ?? 1740), blood.id);
      const children = family.parentages.filter(link => link.partnershipId === marriage.id);
      childrenPerMarriage.push(children.length);
      assert.ok(children.every(link => {
        const birth = year(people.get(link.childId).birth);
        return birth >= year(marriage.start) && birth <= (year(blood.death) ?? 1740);
      }), marriage.id);
      if (outgoing.has(marriage.id)) {
        assert.equal(blood.sex, 'female');
        assert.equal(children.length, 0);
      }
    }
    assert.ok(outgoing.size >= 5);
    assert.ok(new Set(childrenPerMarriage.filter(Boolean)).size >= 2, source.id);
    childrenPerMarriage.forEach(count => groupSizes.add(count));
    assert.ok(family.cadetBranches.every(branch => branch.linkType === 'married-away'));
    const adultSingles = family.persons.filter(person => person.birth && (year(person.death) ?? 1740) - year(person.birth) >= 26
      && !marriages.some(marriage => marriage.participantIds.includes(person.id)));
    assert.ok(adultSingles.length === 2 || adultSingles.length === 3);
    assert.ok(adultSingles.every(person => person.title === 'Ledig' || person.extensions.draftSingle));
    assert.ok(family.parentages.every(link => link.legitimacy !== 'illegitimate'));
    const depths = resolveFamilyGenerationDepths(family);
    assert.ok(source.people.every(person => depths.get(person.id) >= 2), source.id);
    for (const person of family.persons.filter(person => person.extensions.fallenInGreatWar)) {
      assert.equal(person.death, '1720');
      fallen += 1;
    }
    structures.add(JSON.stringify([roots.length, childrenPerMarriage]));
  }
  assert.equal(structures.size, 6);
  assert.ok(groupSizes.has(1) && groupSizes.has(5));
  assert.equal(fallen, 5);
});

test('Die vorbereiteten Blutsverwandten tragen unterschiedliche Rheunwaith-Vornamen', async () => {
  const catalogue = await load('AleriaAlmanach/modules/name-list/name-list-data.js');
  const [masculine, feminine] = vm.runInNewContext(`${catalogue}\ncreateRheunwaithNameListData().groups`);
  const namesBySex = { male: new Set(masculine.names), female: new Set(feminine.names) };
  const used = new Set();
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const { family } = getRegisteredFamily(source.id);
    for (const person of family.persons.filter(isDraftRelative)) {
      const [given] = person.name.split(' ');
      assert.equal(person.name, `${given} ${source.name}`);
      assert.ok(namesBySex[person.sex].has(given), person.name);
      assert.ok(!used.has(given), person.name);
      used.add(given);
    }
  }
  assert.equal(used.size, 154);
});

test('Die angehobenen Jahrgänge und Heulwens ältere Brüder passen zur Chronologie 1740', () => {
  const youngAdults = [];
  let youngerRelatives = 0;
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const { family } = getRegisteredFamily(source.id);
    const young = family.persons.filter(person => person.status === 'alive' && person.birth
      && person.houseId === family.lineage.houseId && 1740 - year(person.birth) < 26);
    assert.ok(young.every(person => !family.partnerships.some(pair => pair.participantIds.includes(person.id))));
    youngerRelatives += young.filter(person => 1740 - year(person.birth) >= 8 && 1740 - year(person.birth) <= 24).length;
    youngAdults.push(young.filter(person => 1740 - year(person.birth) >= 18 && 1740 - year(person.birth) <= 24).length);
  }
  assert.equal(youngerRelatives, 41);
  assert.deepEqual(youngAdults, [3, 5, 5, 5, 6, 4]);

  const { family } = getRegisteredFamily('haus-hwylbren');
  const siblings = family.parentages.filter(link => link.partnershipId === 'heirat-gwrgan-hwylbren')
    .map(link => family.persons.find(person => person.id === link.childId));
  assert.deepEqual(siblings.map(person => [person.name, person.sex, 1740 - year(person.birth)]), [
    ['Rhydban Hwylbren', 'male', 25], ['Lleuor Hwylbren', 'male', 23], ['Heulwen Hwylbren', 'female', 21],
  ]);
});

test('Die neue Chronologie übernimmt frühere Standarddaten und erhält eigene Jahreszahlen und Elternschaften', () => {
  const { family } = getRegisteredFamily('haus-mur');
  const legacy = structuredClone(family);
  legacy.extensions.sourceRevision = 7;
  const rhydwyn = legacy.persons.find(person => person.id === 'rhydwyn-mur');
  const tarian = legacy.persons.find(person => person.id === 'tarian-mur');
  const marriage = legacy.partnerships.find(pair => pair.id === 'heirat-tarian-mur');
  rhydwyn.birth = '1719?';
  tarian.birth = '1690?';
  marriage.start = '1718';
  const upgraded = resolveRegisteredFamilyUpgrade(family, legacy);
  assert.equal(upgraded.persons.find(person => person.id === rhydwyn.id).birth, '1717?');
  assert.equal(upgraded.persons.find(person => person.id === tarian.id).birth, '1690?');
  assert.equal(upgraded.partnerships.find(pair => pair.id === marriage.id).start, '1715');
  assert.deepEqual(upgraded.parentages, legacy.parentages);
  assert.deepEqual(resolveRegisteredFamilyUpgrade(family, upgraded), upgraded);
});

test('Die Namensrevision ersetzt alte Platzhalter und erhält eigene Namen und Notizen', () => {
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const { family } = getRegisteredFamily(source.id);
    const old = structuredClone(family);
    old.extensions.sourceRevision = 4;
    const relatives = old.persons.filter(isDraftRelative);
    for (const person of relatives) {
      person.name = person.sex === 'female' ? 'Unbekannte Angehörige' : 'Unbekannter Angehöriger';
      person.notes = 'Namenloser Platz im Arbeitsstammbaum. Lebensjahre und Verwandtschaft sind Entwurfsdaten.';
    }
    const [edited] = relatives;
    edited.name = 'Name aus eigener Überlieferung';
    edited.notes = 'Eigene Notiz zur Figur';

    const migrated = resolveRegisteredFamilyUpgrade(family, old);
    const byId = new Map(migrated.persons.map(person => [person.id, person]));
    for (const person of family.persons) {
      const expected = person.id === edited.id ? edited : person;
      assert.equal(byId.get(person.id).name, expected.name);
      assert.equal(byId.get(person.id).notes, expected.notes);
    }
    assert.deepEqual(migrated.parentages, old.parentages);
    assert.deepEqual(migrated.partnerships, old.partnerships);
    assert.deepEqual(migrated.view, old.view);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(family, migrated), migrated);
  }
});

test('Der neue Quellenstand ersetzt die frühere Wurzelanordnung und erhält eigene Notizen und Ansicht', () => {
  const formerRoots = {
    mur: ['gwaywddur-mur', 'rhydwyn-mur'], caws: ['goronvy-caws'],
  };
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    const registered = getRegisteredFamily(source.id).family;
    const [gap] = registered.timeJumps;
    const defaults = gap.extensions.registryManagedFieldPreviousValues;
    const oldPeople = registered.persons.filter(person => !person.extensions.preparedPlaceholder || person.id.includes('-gruender'));
    const roots = formerRoots[source.slug] || source.people.map(person => person.id);
    const old = {
      ...structuredClone(registered),
      document: { ...registered.document, emblem: source.previousEmblem },
      houses: [{ ...registered.houses[0], emblem: source.previousEmblem }],
      persons: oldPeople.map(person => {
        const { biographyModule, ...extensions } = person.extensions;
        return { ...person, birth: '', extensions };
      }),
      partnerships: [registered.partnerships[0]],
      parentages: [],
      cadetBranches: [],
      timeJumps: [{ ...gap, childIds: roots, toYear: '', label: defaults.label[0], notes: defaults.notes[0], extensions: {} }],
      view: { ...registered.view, focusPersonId: `${source.id}-gruender` },
      extensions: { ...registered.extensions, sourceRevision: 1 },
    };
    const migrated = resolveRegisteredFamilyUpgrade(registered, old);
    assert.equal(migrated.document.emblem, source.emblem);
    assert.equal(migrated.houses[0].emblem, source.emblem);
    assert.deepEqual(migrated.timeJumps[0].childIds, gap.childIds);
    assert.deepEqual(migrated.persons, normalizeFamily(registered).persons);
    assert.deepEqual(migrated.parentages, registered.parentages);
    assert.equal(migrated.view.focusPersonId, registered.view.focusPersonId);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(registered, migrated), migrated);

    const firstPerson = source.people[0].id;
    const local = structuredClone(old);
    local.view.orientation = 'horizontal';
    const editedPerson = local.persons.find(person => person.id === firstPerson);
    editedPerson.notes = 'Eigene Nachforschungen';
    editedPerson.extensions.biographyModule = { schema: 'aleria.biography-module', schemaVersion: 1, disabled: true };
    local.persons.push({ id: 'lokaler-platz', name: '???', houseId: registered.lineage.houseId });
    local.timeJumps[0].childIds = [...roots.slice(1), 'lokaler-platz'];
    local.timeJumps[0].notes = 'Eigene Notiz zur Überlieferung';
    const amended = resolveRegisteredFamilyUpgrade(registered, local);
    assert.deepEqual(amended.timeJumps[0].childIds, [...gap.childIds, 'lokaler-platz']);
    assert.equal(amended.timeJumps[0].notes, local.timeJumps[0].notes);
    const preservedPerson = amended.persons.find(person => person.id === firstPerson);
    assert.equal(preservedPerson.notes, editedPerson.notes);
    assert.deepEqual(preservedPerson.extensions.biographyModule, editedPerson.extensions.biographyModule);
    assert.equal(amended.view.orientation, 'horizontal');
    assert.equal(amended.persons.filter(person => person.id === 'lokaler-platz').length, 1);
    assertValidFamily(amended);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(registered, amended), amended);
  }
});

test('Mur und Gofal markieren aus den Porträts abgeleitete Vaterlinien als wahrscheinlich', () => {
  for (const [id, childId, parentId] of [
    ['haus-mur', 'rhydwyn-mur', 'tarian-mur'],
    ['haus-gofal', 'eluned-gofal', 'mared-gofal'],
  ]) {
    const { family } = getRegisteredFamily(id);
    const edge = family.parentages.find(row => row.childId === childId);
    assert.equal(edge.certainty, 'probable');
    assert.deepEqual(edge.parentIds, [parentId]);
    assert.match(edge.notes, /Porträts/);
  }
});

// Hashes copied from the verified Nov 27 release assets in commit 937bee9186eb36f62a22e1cc4935038312902bd9.
const releasedAssets = [
  {
    "familyId": "haus-mur",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Mur/mur-emblem-v2.png",
      "2612ea297fb03450a5b7d87c7d5a557081fb8a4b47ffced863dd372ba404bafa"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Mur/mur-hausfigur-v1.png",
      "6c06f7c8625e878e74dffb031b681865a74906544afb6742bd0e24408468baf8"
    ],
    "kind": "warrior",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Mur/mur-emblem.jpeg",
        "4a49e19deaf6eed5135a50aab48e3a825989906e712a10cd73e2edcfb8c3ec27"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-mur/gwaywddur-mur.jpeg",
        "762a912622d36ee5aa2885846333a6f5fddbbe7c66635261c5967c103557f553"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-mur/tarian-mur.jpeg",
        "55c089366c3e3c3929a9e4a448ea8b0644da1a58572e3453ad71c42eec272c06"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-mur/rhydwyn-mur.jpeg",
        "4782d741dda5898b21b76a8a91989b5bd084dc86683299c554a8324bfb455f4e"
      ]
    ]
  },
  {
    "familyId": "haus-gofal",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Gofal/gofal-emblem-v2.png",
      "23bfbfaaf473576b657d132ecf565fc604ad6340e96ac8a6e3c50137ab538fb8"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Gofal/gofal-hausfigur-v1.png",
      "0b68014bd5d7e611c1f4b3e2d121e0c129fd4260e34d1b3330cb87c73f6f9ba1"
    ],
    "kind": "occupation",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Gofal/gofal-emblem.png",
        "701f82e41289f6ef02fffe4632417026e26c4b908ea4e480ee1d2b9049ac0900"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-gofal/luned-gofal.jpeg",
        "a93067e98640a20fb931bb8b55b77cb36839294d8c123215a964d7de3dc1d28c"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-gofal/mared-gofal.jpeg",
        "8140b746093f213b3f1f51d5703b8b3b2ae24c549d88a65c70a7564e032e0acd"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-gofal/eluned-gofal.jpeg",
        "42d487a400928cdf7464ca7ad937a9c2e23329cf1a31220329eb8b9f68ce430c"
      ]
    ]
  },
  {
    "familyId": "haus-caws",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Caws/caws-emblem-v2.png",
      "ecd601f5060ba7990a5e01bc773a86a7ccb7e9bf305b393052ad398a6e36634e"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Caws/caws-hausfigur-v1.png",
      "14f456ba85046d302489c9d7a9f0f3a4ac9d9e8d46704e5edda338b9e3537b78"
    ],
    "kind": "occupation",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Caws/caws-emblem.jpeg",
        "960c821ab90171ad82dc8d697b1f7dc5780a3058f18abd663db492b41f689fcc"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-caws/goronvy-caws.jpeg",
        "b6551ba2fafaa0ac76e5df4c2934360e226b9ea709a6f495c65637454b684cd1"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-caws/bedwyr-caws.jpeg",
        "15d8594b611de2de37835a7c00a74f92ca5102413e1b2e27bfa211764bb516b4"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-caws/morys-caws.jpeg",
        "90d6f9a2d89ecb2135d2eefa2ee78d55580ae8570c371755a6fa63bcbf106cde"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-caws/eirwyn-caws.jpeg",
        "bbf2801726ffd0c2051210213640eb1926a1873eafbfaf6697637ce833fc90e2"
      ]
    ]
  },
  {
    "familyId": "haus-penwaig",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Penwaig/penwaig-emblem-v2.png",
      "df1b6b2ee45f0d181d5e4a49cfa61eddbf97ff5395efc2af26e4218aa8afac57"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Penwaig/penwaig-hausfigur-v1.png",
      "885dc55367abbdf96d1c0008d46d9fc3c65ad65ac72921a804fdabf99623336d"
    ],
    "kind": "occupation",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Penwaig/penwaig-emblem.jpeg",
        "40b6951fb2cddb636ba557c1e14414e3e6edb2d1d911ff1853e108ebafd2a8e7"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-penwaig/merfyn-penwaig.jpeg",
        "c0af2f7b23215b62a0ebaeb54954bd329e63d21e1f3fe42c40782548dbdf4a8b"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-penwaig/einion-penwaig.jpeg",
        "97ae8e9509168a122f026a8dd613034ce78a2266eb2b3815a5c2f4d088b5d2c1"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-penwaig/bledri-penwaig.jpeg",
        "b667fd3ce94f5b12099e7c369dcdca4590fe5cb48e16cd1e54cb5c21bf91ed44"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-penwaig/mererid-penwaig.jpeg",
        "be047ffbbec2c6784f42804de679a843cc680fed827487ec5294cbc9d54ac193"
      ]
    ]
  },
  {
    "familyId": "haus-macrell",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Ritterliche/Macrell/macrell-emblem-v2.png",
      "2e300975c8bc0f57fb882b58eb74ab70e3e33cacea12e0b06554a05ce18de5c8"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Ritterliche/Macrell/macrell-hausfigur-v1.png",
      "577d28b8436d9334646621c34dd28b2295fc3ed2498e8b13cbd8cefa02f81f7f"
    ],
    "kind": "warrior",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Ritterliche/Macrell/macrell-emblem.jpeg",
        "9bff960f5b312b432432c333194f50711d595ebe30f79deadc71023af806c19a"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-macrell/morcant-macrell.jpeg",
        "a2ecad5c774a0b19f7a1da09610ba15a2dc9b91dbb6565f31fb6c51fe077aa34"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-macrell/madoc-macrell.jpeg",
        "61dec204a82a61b7afee29ea1048a69e0481b4da292e9f8becc08e1be1dae5a0"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-macrell/nerys-macrell.jpeg",
        "7fb0f100b3fc8188e0b21669369477f37ba965a23383a7e7f276a0adafbbeab7"
      ]
    ]
  },
  {
    "familyId": "haus-hwylbren",
    "crest": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Hwylbren/hwylbren-emblem-v2.png",
      "d781fea0d9aa070e2e77abf68844d7895cd70094a3e544dafcad393394f1a5c6"
    ],
    "figure": [
      "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Hwylbren/hwylbren-hausfigur-v1.png",
      "dde44de0fa5441b2d001bdb368c927ffeb7abaeac7333b841e77da0ae57a8d38"
    ],
    "kind": "occupation",
    "supplied": [
      [
        "Stammbäume/assets/images/houses/Llamreis Ankunft/Bürgerliche/Gwynthor/Hwylbren/hwylbren-emblem.jpeg",
        "e49cf69be9d780c2838164aedad6a4233f68393c7f1aaa3a1c14c9147e32ab20"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-hwylbren/morfudd-hwylbren.jpeg",
        "f577a2bc2b27ef2a3891631daeb145e28001b56caac125b8d4d40adb1db746e0"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-hwylbren/gwrgan-hwylbren.jpeg",
        "d24aaf2f71231ada4c93de9977e11daa798977dea94d3755e1776abb41a78024"
      ],
      [
        "Stammbäume/assets/images/portraits/haus-hwylbren/heulwen-hwylbren.jpeg",
        "43a108545a63072b7816aaa5345aff82c54d463622352e0d1119896b7e7b9c2e"
      ]
    ]
  }
];

test('Veröffentlichte Lieferbilder bleiben bytegleich und Hausbios verwenden ihre passende Produktionsfigur', async () => {
  assert.equal(releasedAssets.length, 6);
  assert.equal(releasedAssets.filter(entry => entry.kind === 'warrior').length, 2);
  for (const { familyId, crest, figure, supplied } of releasedAssets) {
    const { family } = getRegisteredFamily(familyId);
    assert.equal(crest[0], `Stammbäume/${family.document.emblem}`);
    const png = await load(crest[0]);
    assert.equal(png[25], 6, 'PNG mit RGBA-Farbtyp');
    for (const [asset, expected] of [crest, figure, ...supplied]) assert.equal(sha256(await load(asset)), expected, asset);
    const { biography } = HOUSE_BIOGRAPHY_DEFAULTS[familyId];
    assert.equal(biography.image, `../${figure[0]}`);
    assert.equal(biography.house.crestImage, `../${crest[0]}`);
  }
});

test('Gebietsregister verlinken jede Akte direkt und nur in der zugehörigen Herrschaft', async () => {
  const helper = `${await load('Kontinente/assets/js/herrschaft-data.js')}`;
  const sections = new Map();
  for (const [key, path] of [
    ['county', `${county}/grafschaft.data.js`],
    ...['Gafyr', 'Saethwyr'].map(name => [name, `${county}/Herrschaft der ${name}/herrschaft.data.js`]),
  ]) {
    const context = { window: {} };
    vm.runInNewContext(helper, context);
    vm.runInNewContext(`${await load(path)}`, context);
    const data = context.window.KONTINENTE_DATA;
    const projected = projectHouseDirectories(data, data.meta.id, 'territories');
    sections.set(key, projected.view.familySections.flatMap(section => section.cards));
  }
  for (const source of CELTIGERNS_WACHT_FAMILY_SOURCES) {
    for (const section of ['county', source.patron]) {
      const matches = sections.get(section).filter(card => card.id === source.id);
      assert.equal(matches.length, 1, `${source.id} in ${section}`);
      assert.match(matches[0].href, new RegExp(`/kleinehaeuser\\.html\\?haus=${source.id}$`));
      assert.equal(matches[0].imageSrc, `/Stammbäume/${source.emblem}`);
    }
    const other = source.patron === 'Gafyr' ? 'Saethwyr' : 'Gafyr';
    assert.ok(!sections.get(other).some(card => card.id === source.id));
  }
});

test('Das Ortsregister ordnet die sechs Häuser nach ihren Wohnorten ein und löst frühere Ortslinks auf', () => {
  const index = createRegistryBrowserIndex(FAMILY_REGISTRY, FAMILY_REGISTRY_FOLDERS);
  const barony = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft'];
  const parent = resolveRegistryLocation(index, barony);
  assert.ok(parent.children.every(child => !/^Herrschaft der (Gafyr|Saethwyr)$/.test(child.name)));
  const city = resolveRegistryLocation(index, [...barony, 'Gwynthor']);
  assert.equal(resolveRegistryLocation(index, [...barony, 'Herrschaft der Gafyr']), city);
  assert.equal(resolveRegistryLocation(index, [...barony, 'Herrschaft der Saethwyr']), city);
  const village = resolveRegistryLocation(index, [...barony, 'Gwaulwyn']);
  assert.equal(resolveRegistryLocation(index, [...barony.slice(0, 2), 'Herrschaft der Gafyr', 'Gwaulwyn']), village);
  assert.ok(['haus-caws', 'haus-bwach'].every(id => village.familyIds.has(id) && !city.familyIds.has(id)));
  for (const id of ['haus-gofal', 'haus-hwylbren', 'haus-macrell', 'haus-mur', 'haus-penwaig']) {
    assert.deepEqual(index.families.get(id).placements.map(entry => entry.node.path), [city.path]);
  }
});

test('Veraltete Standorte werden in veröffentlichten und lokal gespeicherten Akten feldgenau korrigiert', () => {
  const barony = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft'];
  const examples = [
    ['haus-mur', [...barony, 'Herrschaft der Gafyr'], [...barony, 'Gwynthor'], 8],
    ['haus-macrell', [...barony, 'Herrschaft der Saethwyr'], [...barony, 'Gwynthor'], 8],
    ['haus-caws', [...barony, 'Herrschaft der Gafyr'], [...barony, 'Gwaulwyn'], 8],
    ['haus-bwach', [...barony.slice(0, 2), 'Herrschaft der Gafyr', 'Gwaulwyn'], [...barony, 'Gwaulwyn'], 1],
  ];
  for (const [id, folderPath, expectedPath, revision] of examples) {
    const registered = getRegisteredFamily(id);
    const prior = structuredClone(registered.family);
    prior.extensions.sourceRevision = revision;
    prior.document.description = 'Ein eigener Chronikeintrag';
    prior.document.houseProfile = { ...prior.document.houseProfile, folderPath };
    const before = normalizeFamily(prior);
    const upgraded = resolveRegisteredFamilyUpgrade(registered.family, before);
    assert.deepEqual(upgraded.document.houseProfile.folderPath, expectedPath);
    const confirmedSeat = id === 'haus-bwach' ? '' : expectedPath.at(-1);
    assert.equal(upgraded.document.houseProfile.seat, confirmedSeat);
    assert.equal(upgraded.document.description, before.document.description);
    assert.deepEqual(upgraded.parentages, before.parentages);
    assert.deepEqual(resolveRegisteredFamilyUpgrade(registered.family, upgraded), upgraded);
    const [published] = mergePublishedRegistryRecords([registered], [{
      id, sourceRevision: revision, folderPath, houseProfile: prior.document.houseProfile,
    }]);
    assert.deepEqual(published.folderPath, expectedPath);
    assert.deepEqual(published.houseProfile.folderPath, expectedPath);
    assert.equal(published.houseProfile.seat, confirmedSeat);
  }
});

test('Der Penwaig-Widerspruch und offene Rollen bleiben in allen Orts- und Familienzuordnungen berücksichtigt', async () => {
  const areas = 'Familien Häuser und Clans/Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft';
  const { HOUSE_CONTENT: gafyr } = await import(new URL(`${areas}/Haus_Gafyr/haus.content.mjs`, root));
  const { HOUSE_CONTENT: saethwyr } = await import(new URL(`${areas}/Haus_Saethwyr/haus.content.mjs`, root));
  assert.equal(gafyr.offices.find(person => person.role === 'Vogt').name, undefined);
  assert.equal(gafyr.offices.find(person => person.role === 'Küchenmeister').id, 'morys-caws');
  assert.equal(saethwyr.offices.find(person => person.role === 'Vogt').id, 'merfyn-penwaig');
  const { family } = getRegisteredFamily('haus-penwaig');
  assert.equal(family.persons.find(person => person.id === 'merfyn-penwaig').extensions.portraitAge, 99);
  assert.equal(family.persons.find(person => person.id === 'einion-penwaig').extensions.ageEstimate, 'in seinen Siebzigern');
  assert.match(family.extensions.sourceNote, /Fließtext nennt Einion als 99-jährigen Vogt/);
});

test('Caws stammt aus Gwaulwyn und Goronvy behält seine Identität und bisherigen Rollen als Bürgermeister', async () => {
  const { family } = getRegisteredFamily('haus-caws');
  const source = CELTIGERNS_WACHT_FAMILY_SOURCES.find(record => record.id === 'haus-caws');
  const headSource = source.people.find(person => person.id === source.head);
  const before = structuredClone(family);
  before.extensions.sourceRevision = 2;
  before.document.houseProfile.seat = 'Ziegenhof im Herrschaftsgebiet der Gafyr';
  const oldHead = before.persons.find(person => person.id === source.head);
  oldHead.title = headSource.previous.title;
  oldHead.notes = headSource.previous.bio;
  const biography = oldHead.extensions.biographyModule;
  biography.biography.biographyTitle = headSource.previous.title;
  biography.biography.biographyText = headSource.previous.bio;
  biography.biography.footer = 'Eigene Bildunterschrift';
  biography.stats.find(stat => stat.label === 'Einordnung').value = headSource.previous.title;

  const upgraded = resolveRegisteredFamilyUpgrade(family, before);
  const mayor = upgraded.persons.find(person => person.id === source.head);
  assert.equal(upgraded.document.houseProfile.seat, 'Gwaulwyn');
  assert.equal(mayor.worldPersonId, 'person--haus-caws--goronvy-caws');
  assert.match(mayor.title, /^Familienoberhaupt · Käsemeister · Bürgermeister von Gwaulwyn$/);
  assert.equal(mayor.extensions.biographyModule.biography.biographyText, mayor.notes);
  assert.equal(mayor.extensions.biographyModule.biography.footer, biography.biography.footer);
  assert.deepEqual(upgraded.parentages, before.parentages);

  const directory = await json('shared/world-directory/house-directories.generated.json');
  const cards = directory.places.gwaulwyn.flatMap(group => group.cards || group.items || []);
  assert(cards.some(card => (card.id || card.familyId) === 'haus-caws'));
  assert(cards.some(card => (card.id || card.familyId) === 'haus-bwach'));
  const { biography: houseBio } = HOUSE_BIOGRAPHY_DEFAULTS['haus-caws'];
  assert.match(houseBio.house.historyText, /Bwach aus Gwaulwyn/);
});
