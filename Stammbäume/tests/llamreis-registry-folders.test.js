import assert from 'node:assert/strict';
import test from 'node:test';
import { FAMILY_REGISTRY } from '../assets/js/data/families.registry.js';
import { FAMILY_REGISTRY_FOLDERS } from '../assets/js/data/family-registry-folders.js';
import { createRegistryBrowserIndex, registryPathKey, resolveRegistryLocation } from '../assets/js/modules/family-registry/registry-browser-model.js';

const root = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft'];
const gwynthor = [...root, 'Gwynthor'];
const families = createRegistryBrowserIndex(FAMILY_REGISTRY, FAMILY_REGISTRY_FOLDERS);

test('Llamreis Ankunft zeigt eigenständige Orte und öffnet Bannkreisorte an ihrem jeweiligen Hauptort', () => {
  const barony = resolveRegistryLocation(families, root);
  const names = new Set(barony.children.map(child => child.name));
  for (const town of ['Gwynthor', 'Lynthor', 'Tŵr Rhewgorn', 'Craithglyn', 'Craithllyn', 'Mwyncreig', 'Llysfaen',
    'Llysfael', 'Bronhir', 'Bronfelen', 'Carregfael', 'Morddwr', 'Morfaen', 'Gwaulwyn', 'Tŵr Traethlan']) {
    assert.ok(names.has(town), town);
  }
  assert.ok([...names].every(name => !/^(?:Herrschaft der |Bannkreis )/.test(name)));
  assert.equal(resolveRegistryLocation(families, [...root, 'Mwyncairn']).totalCount, 0);
  assert.equal(resolveRegistryLocation(families, [...root, 'Llysfaen', 'Erlenglanz']).name, 'Erlenglanz');
  assert.equal(resolveRegistryLocation(families, [...root, 'Llysfaen', 'Hof Glyn']).name, 'Hof Glyn');
  assert.equal(resolveRegistryLocation(families, [...root, 'Bronhir', 'Maesrudd-Hof']).name, 'Maesrudd-Hof');
  assert.equal(resolveRegistryLocation(families, [...root, 'Lysfaen']).name, 'Llysfaen');
  assert.equal(resolveRegistryLocation(families, [...root, 'Tŵr Traethlan']).icon,
    '/AleriaAlmanach/assets/cenyr-play-regions/territory-icons/twr-traethlan-wappen-v1.webp');
});

test('Die geöffneten Gwynthorer Unterorte zeigen genau die anhand ihrer Sitze zugeordneten Familien', () => {
  const directFarms = new Map([
    ['Der Cyffiniau-Hof', 'haus-cyffiniau'], ['Der Gwerfil-Hof', 'haus-gwerfil'],
    ['Die Afelwyn-Obstplantage', 'haus-afelwyn'], ['Hof Caehelyg', 'haus-caehelyg'],
  ]);
  for (const [seat, familyId] of directFarms) {
    const formerPath = [...root, seat];
    assert.equal(families.nodes.has(registryPathKey(formerPath)), false);
    const house = resolveRegistryLocation(families, [...gwynthor, seat]);
    assert.equal(resolveRegistryLocation(families, formerPath), house);
    assert.deepEqual(house.records.map(record => record.id), [familyId]);
  }
  assert.equal(resolveRegistryLocation(families, [...root, 'Bannkreis Gwynthor', 'Der Bradrhith-Hof']).name, 'Bradrhith Hof');
  assert.deepEqual(resolveRegistryLocation(families, [...gwynthor, 'Tirfelyn-Hof']).records.map(record => record.id), ['haus-tirfelyn']);
  assert.deepEqual(resolveRegistryLocation(families, [...gwynthor, 'Brauerhof Bragwen & Eiddfer']).records.map(record => record.id), ['haus-bragwen', 'haus-eiddfer']);
  const caer = resolveRegistryLocation(families, [...gwynthor, 'Caer Ysgellfor']);
  const households = [
    'brynlaeth', 'caeonwydd', 'coedlas', 'cwmderi', 'gwenithen', 'haelarn',
    'maesren', 'nanthelyn', 'penllan', 'penrhos', 'porthonnen', 'ysgellfor'
  ];
  assert.equal(caer.directCount, households.length);
  assert.deepEqual(caer.records.map(record => record.id).sort(), households.map(name => 'haus-' + name));
  assert.ok(resolveRegistryLocation(families, gwynthor).records.some(record => record.id === 'haus-penrudd'));
});

test('Kompakte Registerfassungen können ihren Hauptsitz zeigen, während Zweitsitze und Lehnsherren die Platzierung unberührt lassen', () => {
  const oldGwynthor = [...root, 'Bannkreis Gwynthor'];
  const priorFarm = [...root, 'Die Afelwyn-Obstplantage'];
  const examples = [
    { id: 'precise', folderPath: gwynthor, houseProfile: { seat: 'Twyllod-Hof' } },
    { id: 'old', folderPath: oldGwynthor, registryMetadata: { houseProfile: { seat: 'Twyllod-Hof' } } },
    { id: 'old-farm', folderPath: priorFarm, houseProfile: { seat: 'Die Afelwyn-Obstplantage' } },
    { id: 'city', title: 'Twyllod-Hof', folderPath: gwynthor, houseProfile: { seat: 'Gwynthor', secondarySeats: ['Twyllod-Hof'], liegeHouseName: 'Haus Saethwyr' } },
  ];
  const index = createRegistryBrowserIndex(examples, FAMILY_REGISTRY_FOLDERS);
  const records = path => resolveRegistryLocation(index, path).records.map(record => record.id);
  assert.deepEqual(records([...gwynthor, 'Twyllod-Hof']), ['precise', 'old']);
  assert.deepEqual(records([...gwynthor, 'Die Afelwyn-Obstplantage']), ['old-farm']);
  assert.deepEqual(records(gwynthor), ['city']);
  assert.deepEqual(examples[1].folderPath, oldGwynthor);
});
