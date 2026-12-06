import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readSourceTree, MAX_VALIDATION_AGE_MS } from '../build/site-build-plan.mjs';
import { writeBuildReceipt, BUILD_RECEIPT_PATH } from '../build/site-build-receipt.mjs';
import { preparePublication } from '../build/site-publish.mjs';
import { snapshotPublication } from '../release/snapshot.mjs';
import { readPreparedRelease, savePreparedRelease } from '../release/prepared-release.mjs';
import { loadPreparedBiographyReplacements, loadPreparedFamilyRegistry } from '../../Stammbäume/assets/js/modules/family-registry/prepared-family-registry.js';
import { buildPreparedFamilyRegistry } from '../../Stammbäume/tools/build-prepared-family-registry.mjs';

async function fixture(t, { families } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'aleria-prepared-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' });
  git(['init', '-q']); git(['config', 'user.name', 'Release test']);
  git(['config', 'user.email', 'test@example.invalid']); git(['config', 'core.autocrlf', 'false']);
  await mkdir(path.join(root, 'netlify/functions'), { recursive: true });
  await writeFile(path.join(root, 'index.html'), 'committed public page\n');
  await writeFile(path.join(root, 'catalog.json'), '{"version":0}\n');
  await writeFile(path.join(root, 'module.js'), 'export const version = 1;\n');
  await writeFile(path.join(root, 'netlify/functions/example.mjs'), 'export default 1;\n');
  await writeFile(path.join(root, 'netlify.toml'), '[build]\n');
  if (families) {
    const data = path.join(root, 'Stammbäume/assets/js/data');
    const workspace = path.join(root, 'Stammbäume/assets/js/modules/family-registry');
    const biographies = path.join(root, 'Stammbäume/assets/js/modules/house-biography');
    const services = path.join(root, 'Stammbäume/assets/js/services');
    await mkdir(data, { recursive: true });
    await mkdir(workspace, { recursive: true });
    await mkdir(biographies, { recursive: true });
    await mkdir(services, { recursive: true });
    await writeFile(path.join(root, 'Stammbäume/Stammbaum.html'), 'family chart\n');
    await writeFile(path.join(root, 'Stammbäume/index.html'), 'family landing\n');
    await writeFile(path.join(root, 'Stammbäume/register.html'), 'family register\n');
    await writeFile(path.join(root, 'Stammbäume/package.json'), '{"type":"module"}\n');
    await writeFile(path.join(data, 'families.registry.js'), 'export const FAMILY_REGISTRY = ' + JSON.stringify(families) + ';\n');
    await writeFile(path.join(data, 'family-registry-folders.js'), 'export const FAMILY_REGISTRY_FOLDERS = [];\n');
    await writeFile(path.join(services, 'landing-catalog-projection.js'), `
      export function buildLandingCatalog(records) {
        return { houses: [], biographies: [], recentFamilies: [], facts: records.map(record => ({
          houseId: record.id, houseTitle: record.title, text: record.family.document.description
        })) };
      }
    `);
    await writeFile(path.join(workspace, 'registry-family-workspace.js'), 'export {};\n');
    await writeFile(path.join(biographies, 'house-biography-default-catalog.js'),
      'export const HOUSE_BIOGRAPHY_DEFAULT_CATALOG = { "haus-test": { replacedDefaultFingerprints: ["36:abcd:ef01"] } };\n');
  }
  git(['add', '.']); git(['commit', '-qm', 'fixture']);
  const commit = git(['rev-parse', 'HEAD']).trim(), tree = readSourceTree(root);
  const now = Date.now(), runtime = 'fixture/runtime', siteId = 'fixture-site';
  const plan = [{ id: 'fixture', fingerprint: 'a'.repeat(64), verifiedAt: new Date(now).toISOString() }];
  await writeFile(path.join(root, 'catalog.json'), '{"version":1}\n');
  await writeBuildReceipt(root, { commit, siteId, plan, now: new Date(now).toISOString() });
  const overlays = ['catalog.json', BUILD_RECEIPT_PATH];
  const snapshot = await snapshotPublication(root, tree, { overlays, log() {} });
  const file = path.join(root, '.release-state/prepared.json');
  const options = { commit, runtime, siteId, tree, plan, overlays, now, log() {} };
  const prepared = await savePreparedRelease(file, snapshot, options);
  const reuse = overrides => readPreparedRelease(root, file, { ...options, ...overrides });
  return { root, file, prepared, reuse, options };
}

test('prepared public package and private function imports resume only after content verification', async t => {
  const { prepared, reuse } = await fixture(t);
  assert.deepEqual(await reuse(), prepared);
  assert.equal(await reuse({ force: true }), null);
  assert.equal(await reuse({ commit: 'b'.repeat(40) }), null);
  assert.equal(await reuse({ runtime: 'other/runtime' }), null);
  assert.equal(await reuse({ siteId: 'other-site' }), null);
  assert.equal(await reuse({ now: Date.now() + MAX_VALIDATION_AGE_MS + 1000 }), null);
});

test('both publication paths deliver project families and prepared reuse verifies them from the registry', async t => {
  const clan = (id, name, listing) => ({
    id, title: name, listing,
    family: {
      document: { id, title: name, description: `${name} unterhält ein Archiv.` },
      lineage: { houseId: id }, houses: [{ id, name }],
      persons: [], partnerships: [], parentages: [], cadetBranches: [], timeJumps: []
    }
  });
  const visible = clan('haus-test', 'Haus Test', 'listed');
  const linked = clan('haus-verwandt', 'Haus Verwandt', 'linked-only');
  const { root, prepared, file, reuse, options } = await fixture(t, { families: [visible, linked] });
  const payloadPath = 'Stammbäume/assets/data/project-families/v1';
  const visiblePath = payloadPath + '/' + visible.id + '.json';
  const linkedPath = payloadPath + '/' + linked.id + '.json';
  const housesPath = payloadPath + '/houses.json';
  const navigationPath = payloadPath + '/navigation.json';
  const listingPath = payloadPath + '/listing.json';
  const landingPath = payloadPath + '/landing.json';
  const factsPath = payloadPath + '/landing-facts-0.json';
  const registryPath = payloadPath + '/editor-registry.json';
  const readJson = async (directory, relative) => JSON.parse(await readFile(path.join(directory, relative)));
  const servePackage = directory => async url => new Response(await readFile(path.join(directory, payloadPath, path.posix.basename(url.pathname))));

  assert.deepEqual(await readJson(prepared.directory, visiblePath), visible);
  assert.deepEqual(await readJson(prepared.directory, linkedPath), linked);
  assert.deepEqual((await readJson(prepared.directory, housesPath)).map(([id]) => id), [visible.id]);
  const navigation = { familyIds: [visible.id, linked.id], primaryHouses: [[visible.id, visible.id]] };
  assert.deepEqual(await readJson(prepared.directory, navigationPath), navigation);
  const listing = await readJson(prepared.directory, listingPath);
  assert.deepEqual(listing.records.map(record => record.id), [visible.id]);
  assert.deepEqual(listing.registeredIds, [visible.id, linked.id]);
  assert.deepEqual(listing.folderDefinitions, []);
  const landing = await readJson(prepared.directory, landingPath);
  assert.equal(landing.factFiles, 1);
  const facts = await readJson(prepared.directory, factsPath);
  assert.deepEqual(facts.map(fact => fact.houseId), [visible.id]);
  const editorRegistry = await readJson(prepared.directory, registryPath);
  assert.deepEqual(editorRegistry.familyIds, [visible.id, linked.id]);
  assert.deepEqual(await loadPreparedFamilyRegistry(servePackage(prepared.directory)), [visible, linked]);
  const biographyReplacements = { 'haus-test': ['36:abcd:ef01'] };
  assert.deepEqual(await loadPreparedBiographyReplacements(servePackage(prepared.directory)), biographyReplacements);
  assert.ok(await reuse());
  await assert.rejects(readFile(path.join(root, visiblePath)), { code: 'ENOENT' });

  const changedBucket = path.join(prepared.directory, payloadPath, editorRegistry.files[0]);
  const originalBucket = await readFile(changedBucket);
  await writeFile(changedBucket, 'unreadable registry bucket');
  assert.equal(await loadPreparedFamilyRegistry(servePackage(prepared.directory)), null);
  assert.equal(await reuse(), null);
  await writeFile(changedBucket, originalBucket);

  const replacement = Buffer.from('{"title":"different"}');
  await writeFile(path.join(prepared.directory, visiblePath), replacement);
  Object.assign(prepared.files.find(item => item.file === visiblePath), {
    sha: createHash('sha1').update(replacement).digest('hex'),
    bytes: replacement.length
  });
  await writeFile(file, JSON.stringify(prepared));
  assert.equal(await reuse(), null);

  const publication = await preparePublication(root, options.tree, { log() {} });
  assert.equal(publication.files, prepared.files.length);
  assert.deepEqual(await readJson(publication.directory, visiblePath), visible);
  assert.deepEqual(await readJson(publication.directory, linkedPath), linked);
  assert.deepEqual(await readJson(publication.directory, navigationPath), navigation);
  assert.deepEqual(await readJson(publication.directory, listingPath), listing);
  assert.deepEqual(await readJson(publication.directory, landingPath), landing);
  assert.deepEqual(await readJson(publication.directory, factsPath), facts);
  assert.deepEqual(await readJson(publication.directory, registryPath), editorRegistry);
  assert.deepEqual(await loadPreparedFamilyRegistry(servePackage(publication.directory)), [visible, linked]);
  assert.deepEqual(await loadPreparedBiographyReplacements(servePackage(publication.directory)), biographyReplacements);
});

test('adding a family preserves all unrelated archive buckets', () => {
  const first = { id: 'haus-zweit' };
  const added = { id: 'haus-neu' };
  const before = new Map(buildPreparedFamilyRegistry([first], {}));
  const after = new Map(buildPreparedFamilyRegistry([added, first], {}));
  const missing = [...before.keys()].filter(file => !after.has(file));
  const addedFiles = [...after.keys()].filter(file => !before.has(file));
  assert.equal(missing.length, 1);
  assert.equal(addedFiles.length, 1);
  assert.match(addedFiles[0], /^editor-registry-\d+-[0-9a-f]{40}\.bin$/);
  for (const [file, contents] of before) {
    if (after.has(file) && file !== 'editor-registry.json') assert.deepEqual(after.get(file), contents);
  }
  assert.deepEqual(JSON.parse(after.get('editor-registry.json')).familyIds, [added.id, first.id]);
});

test('changed committed bytes cannot be authorized by editing the cached digest', async t => {
  const { prepared, file, reuse } = await fixture(t);
  await writeFile(path.join(prepared.directory, 'index.html'), 'unreviewed replacement\n');
  const record = prepared.files.find(item => item.file === 'index.html');
  record.sha = 'b'.repeat(40); record.bytes = 23;
  await writeFile(file, JSON.stringify(prepared));
  assert.equal(await reuse(), null);
});

test('extra public or private files invalidate an otherwise valid package', async t => {
  const { prepared, reuse } = await fixture(t);
  for (const base of [prepared.directory, prepared.support]) {
    const file = path.join(base, 'unlisted.txt');
    await writeFile(file, 'must never be uploaded');
    assert.equal(await reuse(), null);
    await unlink(file);
  }
  assert.ok(await reuse());
});

test('private functions and support modules remain bound to their committed source', async t => {
  const { prepared, reuse } = await fixture(t);
  await writeFile(path.join(prepared.support, 'netlify/functions/example.mjs'), 'export default 2;\n');
  assert.equal(await reuse(), null);
});

test('changed generated output and changed check fingerprints invalidate reuse', async t => {
  const { root, reuse, options } = await fixture(t);
  assert.equal(await reuse({ plan: [{ ...options.plan[0], fingerprint: 'c'.repeat(64) }] }), null);
  await writeFile(path.join(root, 'catalog.json'), '{"version":2}\n');
  assert.equal(await reuse(), null);
});

test('cached package cannot bypass the snapshot source mode restrictions', async t => {
  const { reuse, options } = await fixture(t);
  for (const file of ['index.html', 'catalog.json', 'netlify/functions/example.mjs']) {
    const tree = options.tree.map(source => source.file === file
      ? { ...source, object: source.object.replace('100644', '120000') } : source);
    assert.equal(await reuse({ tree }), null);
  }
});

test('expired or future individual checks cannot be refreshed by rewriting preparedAt', async t => {
  const { prepared, root, reuse, options } = await fixture(t);
  for (const offset of [-MAX_VALIDATION_AGE_MS - 1000, 10000]) {
    const receipt = JSON.parse(await readFile(path.join(prepared.directory, BUILD_RECEIPT_PATH), 'utf8'));
    receipt.tasks.fixture.verifiedAt = new Date(options.now + offset).toISOString();
    const bytes = JSON.stringify(receipt);
    await writeFile(path.join(prepared.directory, BUILD_RECEIPT_PATH), bytes);
    await writeFile(path.join(root, BUILD_RECEIPT_PATH), bytes);
    assert.equal(await reuse(), null);
  }
});

test('redirected stage paths and nested links cannot authorize external contents', async t => {
  const { root, prepared, reuse } = await fixture(t);
  const external = path.join(root, 'external'); await mkdir(external);
  await symlink(external, path.join(prepared.directory, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(await reuse(), null);
});

test('malformed, incomplete or foreign cached paths fail closed', async t => {
  const { prepared, file, reuse } = await fixture(t);
  for (const value of [{ ...prepared, directory: path.dirname(prepared.directory) },
    { ...prepared, files: prepared.files.slice(1) }, { ...prepared, files: null }]) {
    await writeFile(file, JSON.stringify(value)); assert.equal(await reuse(), null);
  }
  await writeFile(file, 'not JSON'); assert.equal(await reuse(), null);
});
