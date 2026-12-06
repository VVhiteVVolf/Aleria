import { createHash } from 'node:crypto';
import { access, mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRegisteredHouseIndex } from '../assets/js/modules/family-assets/house-emblem-index.js';
import { buildProjectFamilyNavigationIndex } from '../assets/js/modules/family-registry/family-navigation.js';
import { PROJECT_FAMILY_NAVIGATION_ID, PROJECT_FAMILY_PAYLOAD_PATH } from '../assets/js/modules/family-registry/project-family-payload.js';
import {
  PROJECT_FAMILY_LANDING_FACTS_PREFIX,
  PROJECT_FAMILY_LANDING_ID,
  PROJECT_FAMILY_LANDING_VERSION,
  PROJECT_FAMILY_LISTING_ID
} from '../assets/js/modules/family-registry/project-browsing-catalog.js';
import { createRegistryListingRecord } from '../assets/js/modules/family-registry/registry-record-metadata.js';
import { BIOGRAPHY_REPLACEMENTS_ID, EDITOR_REGISTRY_ID } from '../assets/js/modules/family-registry/prepared-family-registry.js';
import { buildPreparedFamilyRegistry } from './build-prepared-family-registry.mjs';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PAYLOAD_DIRECTORY = `Stammbäume/${PROJECT_FAMILY_PAYLOAD_PATH}`;
const REGISTRY = 'Stammbäume/assets/js/data/families.registry.js';
const REGISTRY_FOLDERS = 'Stammbäume/assets/js/data/family-registry-folders.js';
const LANDING_PROJECTION = 'Stammbäume/assets/js/services/landing-catalog-projection.js';
const EDITOR_WORKSPACE = 'assets/js/modules/family-registry/registry-family-workspace.js';
const BIOGRAPHY_CATALOG = 'Stammbäume/assets/js/modules/house-biography/house-biography-default-catalog.js';
const HOUSES_ID = 'houses';
const INDEX_IDS = new Set([
  HOUSES_ID, PROJECT_FAMILY_NAVIGATION_ID, PROJECT_FAMILY_LANDING_ID, PROJECT_FAMILY_LISTING_ID,
  BIOGRAPHY_REPLACEMENTS_ID, EDITOR_REGISTRY_ID,
]);
const FAMILY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANDING_FACTS_PER_FILE = 250;

async function hasFamilySource(sourceRoot, relative) {
  try {
    await access(path.resolve(sourceRoot, 'Stammbäume', relative));
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return false;
  }
}

async function addLandingCatalog(entries, listed, sourceRoot) {
  const { buildLandingCatalog } = await import(pathToFileURL(path.resolve(sourceRoot, LANDING_PROJECTION)).href);
  const { facts, ...catalog } = buildLandingCatalog(listed);
  const factFiles = Math.ceil(facts.length / LANDING_FACTS_PER_FILE);
  const groups = Array.from({ length: factFiles }, () => []);
  facts.forEach((fact, index) => groups[Math.floor(index / LANDING_FACTS_PER_FILE)].push(fact));
  entries.set(PROJECT_FAMILY_LANDING_ID, { ...catalog, version: PROJECT_FAMILY_LANDING_VERSION, factFiles });
  groups.forEach((group, index) => entries.set(`${PROJECT_FAMILY_LANDING_FACTS_PREFIX}${index}`, group));
}

/**
 * Project registry records are already shipped as browser modules. The tree
 * receives the same data in individual JSON files, including linked-only
 * records and prepared families with an empty graph.
 */
export async function collectProjectFamilyPayloads(sourceRoot = REPOSITORY_ROOT) {
  const [{ FAMILY_REGISTRY: registry }, hasRegister, hasLanding, hasEditor] = await Promise.all([
    import(pathToFileURL(path.resolve(sourceRoot, REGISTRY)).href),
    hasFamilySource(sourceRoot, 'register.html'),
    hasFamilySource(sourceRoot, 'index.html'),
    hasFamilySource(sourceRoot, EDITOR_WORKSPACE),
  ]);
  const entries = new Map();
  for (const record of registry) {
    const { id } = record;
    if (!FAMILY_ID_PATTERN.test(id) || INDEX_IDS.has(id) || id.startsWith(PROJECT_FAMILY_LANDING_FACTS_PREFIX)
      || id !== record.family?.document?.id || entries.has(id)) {
      throw new Error(`Invalid or duplicated project family ID: ${id}`);
    }
    entries.set(id, record);
  }

  // House links follow the register's visible and title-sorted record order.
  const listed = registry.filter(record => record.listing !== 'linked-only')
    .sort((first, second) => first.title.localeCompare(second.title, 'de'));
  entries.set(HOUSES_ID, [...buildRegisteredHouseIndex(listed)]);
  entries.set(PROJECT_FAMILY_NAVIGATION_ID, buildProjectFamilyNavigationIndex(registry, listed));
  if (hasRegister) {
    const { FAMILY_REGISTRY_FOLDERS: folderDefinitions } = await import(pathToFileURL(path.resolve(sourceRoot, REGISTRY_FOLDERS)).href);
    entries.set(PROJECT_FAMILY_LISTING_ID, {
      records: listed.map(createRegistryListingRecord), folderDefinitions, registeredIds: registry.map(record => record.id)
    });
  }
  if (hasLanding) await addLandingCatalog(entries, listed, sourceRoot);

  const assets = [...entries].map(([id, value]) => [`${id}.json`, Buffer.from(JSON.stringify(value) + '\n')]);
  if (hasEditor) {
    const { HOUSE_BIOGRAPHY_DEFAULT_CATALOG } = await import(pathToFileURL(path.resolve(sourceRoot, BIOGRAPHY_CATALOG)).href);
    assets.push(...buildPreparedFamilyRegistry(registry, HOUSE_BIOGRAPHY_DEFAULT_CATALOG));
  }
  return assets.map(([name, contents]) => ({
    file: `${PAYLOAD_DIRECTORY}/${name}`,
    contents,
    bytes: contents.length,
    sha: createHash('sha1').update(contents).digest('hex')
  }));
}

export async function generateProjectFamilyPayloads(destinationRoot, { sourceRoot = REPOSITORY_ROOT } = {}) {
  const checkedRoot = await realpath(destinationRoot);
  if (checkedRoot === await realpath(REPOSITORY_ROOT)) throw new Error('Project family payloads require a separate output directory.');
  const payloads = await collectProjectFamilyPayloads(sourceRoot);
  const directory = path.join(checkedRoot, PAYLOAD_DIRECTORY);
  await mkdir(path.dirname(directory), { recursive: true });
  if (await realpath(path.dirname(directory)) !== path.dirname(directory)) throw new Error('Project family output parent is redirected.');
  await mkdir(directory);

  for (const { file, contents } of payloads) {
    await writeFile(path.join(checkedRoot, file), contents, { flag: 'wx' });
  }
  return {
    familyCount: payloads.filter(({ file }) => {
      const id = path.basename(file, '.json');
      return file.endsWith('.json') && !INDEX_IDS.has(id) && !id.startsWith(PROJECT_FAMILY_LANDING_FACTS_PREFIX);
    }).length,
    files: payloads.map(({ file, bytes, sha }) => ({ file, bytes, sha }))
  };
}
