import assert from 'node:assert/strict';
import test from 'node:test';
import { getRegisteredFamily } from '../../../Stammbäume/assets/js/data/families.registry.js';
import { getFamilyTraitProfile, MATCHMAKER_TRAIT_OPTIONS } from '../model/family-traits.mjs';
import { collectFamilyTraitEvidence } from '../scripts/family-trait-evidence.mjs';
import { POST_FACTIONS } from '../../../AleriaAlmanach/modules/klingende-muenze-gwynthor/post-factions.mjs';
import { STUD_PLACES } from '../../../AleriaAlmanach/modules/gwynthor-horse-studs/stud-places.mjs';

const evidence = ({ familyDescription = '', ...page } = {}) => collectFamilyTraitEvidence({
  record: { family: { document: { description: familyDescription } } }, page, prepared: false,
});

test('Hausmerkmale ergeben sich aus eigenen belegten Tätigkeiten und strukturierten Angaben', () => {
  const cw = getFamilyTraitProfile(getRegisteredFamily('haus-clawdd'));
  assert.equal(cw.facts.seat, 'Gwynthor');
  assert.equal(cw.facts.rankId, 'knight');
  assert.equal(cw.facts.liegeHouseId, 'house-saethwyr');
  assert.ok(cw.traits.some(trait => trait.id === 'alerian-church' && trait.source === 'house-profile'));
  assert.ok(cw.traits.some(trait => trait.id === 'smithing' && trait.source === 'house-lore'));
  assert.ok(!cw.traits.some(trait => trait.label === 'Gwynthor' || trait.label === cw.facts.rankLabel));
  const helfaen = getFamilyTraitProfile(getRegisteredFamily('haus-helfaen'));
  assert.ok(helfaen.traits.some(trait => trait.id === 'hunting'));
  const saethwyr = getFamilyTraitProfile(getRegisteredFamily('haus-saethwyr'));
  assert.ok(saethwyr.traits.some(trait => trait.id === 'seafaring'));
});

test('Überlieferte Berufe beschränken sich auf lebende, benannte und öffentliche Angehörige der eigenen Linie', () => {
  const member = (name, title, extra = {}) => ({ name, title, status: 'alive', houseId: 'house-fixture', familyRole: 'core', ...extra });
  assert.deepEqual(collectFamilyTraitEvidence({ record: { family: {
    lineage: { houseId: 'house-fixture' }, persons: [
      member('Sioned', 'Oberhaupt · Händlerin'), member('Einion', 'Ritter'),
      member('Mererid', 'Gelehrter', { status: 'dead' }), member('Gwawr', 'Jägerin', { extensions: { visibility: 'secret' } }),
      member('Tarian', 'Knappe', { houseId: 'house-neighbor' }), member('Mael', 'Wirt', { familyRole: 'married' }),
      member('Unbekannte Gründerin', 'Bäuerin', { familyRole: 'founder' }), member('Nia', 'Goldschmiedin', { extensions: { preparedPlaceholder: true } }),
      member('Rhys', 'ehemaliger Fischer'), member('Morwenna', 'Heilerin?'),
    ],
  } } }), [['trade', 'occupations'], ['military-service', 'occupations'], ['knightly-service', 'occupations']]);
});

test('Platzhalter, alte Geschichte, ungeklärte und vertrauliche Aussagen erzeugen keine Merkmale', () => {
  assert.deepEqual(evidence({ profile: { wealth: 'Eigene Einkünfte noch nicht erfasst', religion: 'Hausglaube noch nicht ausgearbeitet' },
    sections: {
      holdings: 'Die eigene Brauerei ist ungeklärt. Die Familie betrieb früher eine Schmiede. Der Handel ist nicht belegt.',
      history: 'Damals leitete das Haus eine Brauerei.',
      overview: 'Geheimes Handelskontor im Hinterland.',
      conflictsAlliances: 'Der Gegner besitzt ein Gestüt.',
    }, familyDescription: 'Kein Bergbau belegt. Ein eigenes Gasthaus ist offen.',
  }), []);
});

test('Zusätzliche Merkmale bleiben lokal gekennzeichnet und ersetzen keine Quellenangaben', () => {
  const record = getRegisteredFamily('haus-clawdd');
  const initial = getFamilyTraitProfile(record);
  const annotated = getFamilyTraitProfile(record, { additional: ['brewing', 'smithing', 'brewing', 'constructor', 'unbekannt'] });
  assert.deepEqual(annotated.traits.slice(0, -1), initial.traits);
  assert.deepEqual(annotated.traits.at(-1), {
    ...MATCHMAKER_TRAIT_OPTIONS.find(trait => trait.id === 'brewing'),
    source: 'local-overlay', detail: 'Für die Partnerwahl manuell ergänzt',
  });
  assert.deepEqual(getFamilyTraitProfile(record), initial);
  assert.deepEqual(getFamilyTraitProfile({ id: 'ohne-quelle', houseProfile: { kingdom: 'Cenyr' } }).traits, []);
});

test('Geprüfte Gildenquellen binden bezeugte Tätigkeiten an genau das zugeordnete Haus', () => {
  const traits = id => getFamilyTraitProfile(getRegisteredFamily(id) || { id }).traits;
  for (const id of ['haus-falveri', 'haus-gwlannor']) {
    assert.ok(POST_FACTIONS.some(faction => faction.familyId === id && faction.seats > 0));
    assert.deepEqual(traits(id).filter(trait => trait.source === 'guild-lore').map(trait => trait.id).sort(), ['council', 'guild', 'seafaring', 'trade']);
  }
  for (const id of ['haus-caeffyn', 'haus-halenrhyd']) {
    assert.ok(STUD_PLACES.some(place => place.familyId === id && place.ownerId));
    assert.ok(traits(id).some(trait => trait.id === 'horse-trade' && trait.source === 'guild-lore'));
  }
  assert.ok(!traits('haus-caeffyn').some(trait => trait.id === 'horse-breeding'));
  assert.ok(!traits('haus-aurdden').some(trait => trait.source === 'guild-lore'));
  assert.ok(!traits('haus-loer').some(trait => trait.source === 'guild-lore'));
});

test('Hausmerkmale unterscheiden konkrete Betriebe, Werte und Strukturen aus mehreren Landesteilen', () => {
  const examples = {
    'haus-afelwyn': { orchards: 'Hausseite · Überblick', beekeeping: 'Hausseite · Besitz und Lebensgrundlage' },
    'haus-gafyr': { 'goat-breeding': 'Hausseite · Besitz und Lebensgrundlage', dairy: 'Hausseite · Besitz und Lebensgrundlage', 'oaths-of-fealty': 'Hausseite · Traditionen und Hausleben' },
    'haus-saethwyr': { shipbuilding: 'Hausseite · Besitz und Lebensgrundlage', 'coastal-defence': 'Hausseite · Traditionen und Hausleben', 'sea-maiden-patron': 'Hausprofil · Schutzgottheiten' },
    'haus-tirfelyn': { 'grain-farming': 'Hausseite · Besitz und Lebensgrundlage', 'family-business': 'Hausseite · Überblick' },
    'haus-wolfshorn': { 'frontier-guard': 'Hausseite · Besitz und Lebensgrundlage', 'migration-branches': 'Stammbaum · Belegte Hausverbindung' },
    'haus-bleiddorn': { 'exile-origin': 'Hausseite · Überblick' },
    'haus-wargh': { 'discipline-ideal': 'Hausseite · Überlieferte Hauswerte', 'pragmatism-ideal': 'Hausseite · Überlieferte Hauswerte' },
    'haus-falveri': { guild: 'Klingende Münze · Gwynthorer Achterrat' },
  };
  for (const [familyId, traits] of Object.entries(examples)) {
    const profile = getFamilyTraitProfile(getRegisteredFamily(familyId));
    for (const [id, detail] of Object.entries(traits)) {
      assert.equal(profile.traits.find(trait => trait.id === id)?.detail, detail, `${familyId}/${id}`);
    }
  }
  assert.ok(MATCHMAKER_TRAIT_OPTIONS.length >= 100);
  assert.ok(new Set(MATCHMAKER_TRAIT_OPTIONS.map(trait => trait.category)).size >= 10);
  assert.equal(new Set(MATCHMAKER_TRAIT_OPTIONS.map(trait => trait.id)).size, MATCHMAKER_TRAIT_OPTIONS.length);
});

test('Nur ausdrückliche hausbezogene Abschnitte zählen als Belege für Hauswerte und Besitz', () => {
  assert.deepEqual(evidence({
    sections: {
      overview: 'Der Gegner besitzt eine Werft. Die Familie erwägt später eine Getreidemühle.',
      cultureReligion: 'In der Stadt begegnen sich Seefahrt und Handwerk.',
      knighthood: 'Das cenyrische Rittertum hat seine Wurzeln in Avallorn.',
      traditions: 'Die eigene Brauerei ist ungeklärt.',
      values: 'Treue und Mut bilden den Kern des Selbstverständnisses. Eine Pflicht zur Pilgertradition ist nicht belegt.',
      succession: 'Das weibliche Erbrecht ist seit drei Generationen schriftlich festgelegt.',
    },
    familyDescription: 'Der Clan wohnt am Hafen.',
  }), [
    ['female-inheritance', 'succession'],
    ['loyalty-ideal', 'values'],
    ['courage-ideal', 'values'],
  ]);
});

test('Nur benannte öffentliche Verknüpfungen zu gelisteten Familien ergeben Strukturmerkmale', () => {
  const branch = (name, linkType, targetFamilyId, extensions) => ({ name, linkType, targetFamilyId, extensions });
  assert.deepEqual(collectFamilyTraitEvidence({
    listedFamilies: new Set(['haus-west', 'haus-ost']),
    record: { id: 'haus-fixture', family: {
      lineage: { houseId: 'house-fixture' },
      cadetBranches: [
        branch('Haus West', 'cadet-house', 'haus-west'),
        branch('Haus Ost', 'migration-offshoot', 'haus-ost', { visibility: 'secret' }),
        branch('Unbekannter Zweig', 'migration-offshoot', 'haus-west'),
        branch('Haus Süd', 'migration-offshoot', 'haus-sued'),
        branch('Haus Ost', 'ward-away', 'haus-ost', { cenyrBranchDraft: true }),
      ],
    } },
  }), [['cadet-branches', 'lineage']]);
});
