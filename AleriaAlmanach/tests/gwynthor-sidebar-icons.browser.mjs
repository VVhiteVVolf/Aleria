import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openVenueBrowserPreview } from './support/venue-browser-preview.mjs';

const tab = 'Völker & Kulturen';
const rural = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Bannkreis Gwynthor'];
const city = [...rural, 'Gwynthor-Stadt'];
const owain = [...rural, 'Owains Anwesen & Gestüt'];
const tirfelyn = [...rural, 'Tirfelyn-Hof'];
const caer = [...rural, 'Caer Ysgellfor'];
const fortuna = [...city, 'Der Markt der Fortuna - Gwynthor'];
const houseRoot = '/Stammbäume/assets/images/houses/Llamreis Ankunft';
const ruralHouse = name => `${houseRoot}/Bürgerliche/Gwynthor/fleischsammler/haus-${name}.png`;
const placeIcon = name => `/AleriaAlmanach/assets/gwynthor-sidebar-icons/${name}-v1.webp`;
const glynmorId = 'gwynthor-kerzenmacherei-glynmor';
const coedduId = 'coeddu-schmiede';

const cityEntries = [
  [coedduId, '/AleriaAlmanach/assets/coeddu-schmiede/schild.webp'],
  ['selfaen-schmiede', '/AleriaAlmanach/assets/selfaen-schmiede/ladenschild-v1.webp'],
  [glynmorId, '/AleriaAlmanach/assets/glynmor/ladenschild-v1.webp'],
  ['glynnaer-gruene-sehne', '/AleriaAlmanach/assets/gwynthor-handwerksfamilien/glynnaer-shop/ladenschild.webp'],
  ['llethwyn-bunte-stube', '/AleriaAlmanach/assets/gwynthor-handwerksfamilien/llethwyn-toys/branding/schild.webp'],
  ['llethwyn-drei-saiten', '/AleriaAlmanach/assets/gwynthor-handwerksfamilien/llethwyn-instruments/branding/schild.webp'],
  ['gwynthor-stadtzentrum', placeIcon('gwynthor-stadtzentrum')],
  ['gwynthor-osttor', placeIcon('gwynthor-osttor')],
  ['gwynthor-westtor', placeIcon('gwynthor-westtor')],
  ['gwynthor-hafen', placeIcon('gwynthor-hafen')],
  ['gwynthor-altstadt', placeIcon('gwynthor-altstadt')],
  ['gwynthor-nordtor', placeIcon('gwynthor-nordtor')],
  ['gwynthor-vorstadt', placeIcon('gwynthor-vorstadt')],
  ['lothaires-arkaneum', '/AleriaAlmanach/assets/herluin-lothaire/module-art/ladenschild.png'],
  ['heim-der-fearnan', '/AleriaAlmanach/assets/gwynthor-heime/fearnan/wappen.png'],
  ['heim-der-torvik', '/AleriaAlmanach/assets/gwynthor-heime/torvik/wappen.png'],
  ['heim-der-celynfor', '/AleriaAlmanach/assets/gwynthor-heime/celynfor/wappen.png'],
  ['gwynthorer-theater', '/AleriaAlmanach/assets/gwynthor-theater/schild.png'],
  ['gwynthor-kathedrale-der-neun', placeIcon('gwynthor-kathedrale-der-neun')],
  ['gwynthor-zum-kleinen-durst', placeIcon('gwynthor-zum-kleinen-durst')]
];
const ruralEntries = [
  ['modul-1781813764249', `${houseRoot}/haus-draig.png`, owain],
  ['tirfelyn-hof', ruralHouse('tirfelyn'), tirfelyn],
  ['caer-ysgellfor', ruralHouse('ysgellfor'), caer],
  ['caer-ysgellfor-herberge', '/AleriaAlmanach/assets/caer-ysgellfor/icons/gwenithen-wappen.webp', caer],
  ['castell-ysgellfor', placeIcon('caer-ysgellfor-innenhof'), caer]
];
const categories = [
  [fortuna, '/Fraktionen/assets/emblems/gilden/markt-der-fortuna.webp'],
  [owain, `${houseRoot}/haus-draig.png`],
  [tirfelyn, ruralHouse('tirfelyn')],
  [caer, ruralHouse('ysgellfor')]
];

const fixture = JSON.parse(await readFile(new URL('../modules/economy-calculator/sources/public-shop-modules-2026-10-19.json', import.meta.url), 'utf8'));
const owainFixture = fixture.records.find(({ entry }) => entry.id === ruralEntries[0][0]);
assert.ok(owainFixture);
const payload = { customSections: [{ ...owainFixture.section, entries: [owainFixture.entry] }] };
const useFileUrl = process.argv.includes('--file');
const preview = await openVenueBrowserPreview(`gwynthor-sidebar-icons${useFileUrl ? '-file' : ''}`, { localOnly: true, useFileUrl });
const { page, output, errors } = preview;
const tree = page.locator('.archive-hierarchy-tree');
const row = id => tree.locator(`.archive-hierarchy-entry[data-entry-id="${id}"]`);
const samples = [];

async function categoryButton(action, path) {
  const key = await page.evaluate(path => encodeArchivePathData(path), path);
  return tree.locator(`[data-archive-action="${action}-hierarchy-node"][data-section-path="${key}"]`);
}

async function ensureOpen() {
  if (!await tree.evaluate(element => element.open)) await tree.locator(':scope > summary').click();
  assert.ok(await tree.evaluate(element => element.open));
}

async function setExpanded(path, expanded) {
  const toggle = await categoryButton('toggle', path);
  if ((await toggle.getAttribute('aria-expanded') === 'true') !== expanded) await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), String(expanded), path.join(' / '));
}

async function showPath(path) {
  for (let length = 1; length <= path.length; length += 1) {
    await setExpanded(path.slice(0, length), true);
  }
}

async function readIcon(button, imageClass, expected, label) {
  const image = button.locator(imageClass);
  assert.equal(await image.count(), 1, label);
  const actual = await image.evaluate(async element => {
    element.loading = 'eager';
    try { await element.decode(); } catch {}
    return {
      path: decodeURIComponent(new URL(element.currentSrc || element.src).pathname),
      width: element.naturalWidth,
      height: element.naturalHeight,
      objectFit: getComputedStyle(element).objectFit
    };
  });
  const expectedPath = await page.evaluate(expected => decodeURIComponent(new URL(`..${expected}`, document.baseURI).pathname), expected);
  assert.equal(actual.path, expectedPath, label);
  assert.ok(actual.width > 0 && actual.height > 0, label);
  assert.equal(actual.objectFit, 'contain', label);
  return actual;
}

async function captureTree(anchor, label) {
  await anchor.evaluate(element => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
  const filename = `${label}.png`;
  await tree.screenshot({ path: resolve(output, filename), animations: 'disabled' });
  return filename;
}

try {
  await page.evaluate(({ payload, tab }) => {
    applyModuleStorePayload(payload);
    switchTab(tab, { resetPath: true, render: true });
  }, { payload, tab });
  const placements = await page.evaluate(({ ids, tab }) => {
    const sections = getValidSections().filter(section => section.tab === tab);
    return {
      paths: Object.fromEntries(ids.map(id => [id, sections.filter(section => section.entries.some(entry => entry.id === id)).map(getSectionPathParts)])),
      chandleryFolder: sections.some(section => getSectionPathParts(section).at(-1) === 'Kerzenmacherei Glynmor')
    };
  }, { ids: [...cityEntries, ...ruralEntries].map(([id]) => id), tab });
  assert.equal(placements.chandleryFolder, false);
  for (const [id] of cityEntries) assert.deepEqual(placements.paths[id], [city], id);
  for (const [id, , path] of ruralEntries) assert.deepEqual(placements.paths[id], [path], id);

  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 1000 ? 920 : 844 });
    await ensureOpen();
    await showPath(city);
    const icons = {};
    for (const [id, expected] of cityEntries) {
      icons[id] = await readIcon(row(id), '.archive-hierarchy-entry-icon img', expected, id);
    }
    const guild = await categoryButton('select', fortuna);
    icons.fortuna = await readIcon(guild, '.archive-hierarchy-row-icon img', categories[0][1], fortuna.at(-1));
    await preview.decodeImages('.archive-hierarchy-tree img');
    const captures = [await captureTree(row(coedduId), `city-forges-${width}`),
      await captureTree(row(glynmorId), `city-chandlery-${width}`),
      await captureTree(row('llethwyn-bunte-stube'), `city-handwerksfamilien-${width}`),
      await captureTree(row('gwynthor-stadtzentrum'), `city-places-${width}`),
      await captureTree(row('gwynthor-zum-kleinen-durst'), `city-shop-sign-${width}`)];

    await row(coedduId).click();
    const modal = page.locator('#modal-overlay');
    await modal.locator('.modal-title').filter({ hasText: 'Coeddu-Auftragsschmiede' }).waitFor();
    await modal.locator('.modal-close').click();
    await modal.waitFor({ state: 'hidden' });

    await ensureOpen();
    await setExpanded(city, false);
    for (const [path, expected] of categories.slice(1)) {
      const label = path.at(-1);
      icons[`section:${label}`] = await readIcon(await categoryButton('select', path), '.archive-hierarchy-row-icon img', expected, label);
      await showPath(path);
    }
    for (const [id, expected] of ruralEntries) {
      icons[id] = await readIcon(row(id), '.archive-hierarchy-entry-icon img', expected, id);
    }
    await preview.decodeImages('.archive-hierarchy-tree img');
    captures.push(await captureTree(row('tirfelyn-hof'), `bannkreis-tirfelyn-${width}`),
      await captureTree(row('caer-ysgellfor'), `bannkreis-caer-${width}`));
    const layout = await tree.evaluate(element => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      width: element.clientWidth,
      contentWidth: element.scrollWidth
    }));
    assert.ok(layout.document <= layout.viewport + 2, `no page overflow at ${width}`);
    assert.ok(layout.contentWidth <= layout.width + 2, `no directory overflow at ${width}`);
    samples.push({ width, icons, captures, layout });
  }
  assert.deepEqual(errors, []);
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: true, protocol: new URL(page.url()).protocol,
    localGetOnly: true, placements, samples }, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, output, viewports: samples.length, assetChecks: samples.reduce((sum, item) => sum + Object.keys(item.icons).length, 0) }));
} catch (error) {
  await preview.capture('error').catch(() => {});
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ passed: false, error: error.message, errors, samples }, null, 2) + '\n');
  console.error(output);
  throw error;
} finally {
  await preview.close();
}
