import { createHash } from 'node:crypto';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRegisteredHouseIndex } from '../assets/js/modules/family-assets/house-emblem-index.js';
import { buildProjectFamilyNavigationIndex } from '../assets/js/modules/family-registry/family-navigation.js';
import { PROJECT_FAMILY_NAVIGATION_ID, PROJECT_FAMILY_PAYLOAD_PATH } from '../assets/js/modules/family-registry/project-family-payload.js';

const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PAYLOAD_DIRECTORY = `Stammbäume/${PROJECT_FAMILY_PAYLOAD_PATH}`;
const REGISTRY = 'Stammbäume/assets/js/data/families.registry.js';
const HOUSES_ID = 'houses';
const INDEX_IDS = new Set([HOUSES_ID, PROJECT_FAMILY_NAVIGATION_ID]);
const FAMILY_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Project registry records are already shipped as browser modules. The tree
 * receives the same data in individual JSON files, including linked-only
 * records and prepared families with an empty graph.
 */
export async function collectProjectFamilyPayloads(sourceRoot = REPOSITORY_ROOT) {
  const { FAMILY_REGISTRY: registry } = await import(pathToFileURL(path.resolve(sourceRoot, REGISTRY)).href);
  const entries = new Map();
  for (const record of registry) {
    const { id } = record;
    if (!FAMILY_ID_PATTERN.test(id) || INDEX_IDS.has(id) || id !== record.family?.document?.id || entries.has(id)) {
      throw new Error(`Invalid or duplicated project family ID: ${id}`);
    }
    entries.set(id, record);
  }

  // House links follow the register's visible and title-sorted record order.
  const listed = registry.filter(record => record.listing !== 'linked-only')
    .sort((first, second) => first.title.localeCompare(second.title, 'de'));
  entries.set(HOUSES_ID, [...buildRegisteredHouseIndex(listed)]);
  entries.set(PROJECT_FAMILY_NAVIGATION_ID, buildProjectFamilyNavigationIndex(registry, listed));

  return [...entries].map(([id, value]) => {
    const contents = Buffer.from(JSON.stringify(value) + '\n');
    return {
      file: `${PAYLOAD_DIRECTORY}/${id}.json`,
      contents,
      bytes: contents.length,
      sha: createHash('sha1').update(contents).digest('hex')
    };
  });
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
    familyCount: payloads.length - INDEX_IDS.size,
    files: payloads.map(({ file, bytes, sha }) => ({ file, bytes, sha }))
  };
}
