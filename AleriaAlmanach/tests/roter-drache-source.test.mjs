import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buildModuleOffers } from '../modules/item-register/item-register-module-catalog.js';
import { STANDARD_ITEMS } from '../modules/item-register/item-register-standard.js';
import { buildRoterDracheEntries, DRACHE_PREVIOUS_PATH, DRACHE_SECTION } from '../modules/roter-drache/roter-drache-module.mjs';

const sourceDir = new URL('../modules/roter-drache/source/', import.meta.url);
const readSource = async name => JSON.parse(await readFile(new URL(`${name}.json`, sourceDir), 'utf8'));
const [oldTavern, oldEvening, lateEvening] = await Promise.all(['tavern-before', 'evening-before', 'late-evening'].map(readSource));
const [tavern, evening] = buildRoterDracheEntries(oldTavern.entry, oldEvening.entry, lateEvening);

test('Die Herberge liegt mit beiden Modulen im Bannkreis Morddwr', () => {
  assert.deepEqual(DRACHE_SECTION.path, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Herrschaft der Gafyr',
    'Bannkreis Morddwr', 'Morddwr', 'Zum Roten Drachen']);
  assert.deepEqual(DRACHE_PREVIOUS_PATH, ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Zum Roten Drachen']);
  assert.equal(tavern.id, oldTavern.entry.id);
  assert.equal(evening.id, oldEvening.entry.id);
});

test('Das Güterregister erhält bestehende Kaufkennungen, Preise und Portionen', () => {
  const before = buildModuleOffers([oldTavern.entry], STANDARD_ITEMS);
  const after = new Map(buildModuleOffers([tavern], STANDARD_ITEMS).map(offer => [offer.id, offer]));
  assert.equal(before.length, 39);
  assert.equal(after.size, 43);
  for (const offer of before) {
    const current = after.get(offer.id);
    assert.ok(current, `Fehlendes Angebot: ${offer.title}`);
    assert.deepEqual(current.priceRange, offer.priceRange, offer.title);
    assert.equal(current.hiddenMeta.unit, offer.hiddenMeta.unit, offer.title);
    assert.equal(current.definitionSourceId, offer.definitionSourceId, offer.title);
    assert.equal(current.inventoryUseMode, offer.inventoryUseMode, offer.title);
    assert.equal(current.sourceRefs[0].kind, 'trade-catalog', offer.title);
    after.delete(offer.id);
  }
  assert.deepEqual([...after.values()].map(offer => offer.title), ['Teigtaschen', 'Knechtfraß', 'Kurgrunden Teller', 'Bardenmahl']);
});

test('Die Tavernenrevision behält Seitenreihenfolge und laufende Szenenschlüssel', () => {
  const before = oldTavern.entry.pages;
  const retained = tavern.pages.slice(0, before.length);
  assert.deepEqual(retained.map(page => page.commentThreadKey), before.map(page => page.commentThreadKey));
  assert.deepEqual(retained.filter(page => page.sessionPage).map(page => page.commentThreadKey),
    before.filter(page => page.sessionPage).map(page => page.commentThreadKey));
  const added = tavern.pages.slice(before.length).filter(page => page.sessionPage);
  assert.deepEqual(added.map(page => page.commentThreadKey),
    ['drache-hof-stall', 'drache-brauhaus', 'drache-brennhaus', 'drache-werksschuppen']);
  const oldGuests = before.find(page => page.guestRegisterPage).guestRegister.sections.flatMap(section => section.guests);
  const guests = new Map(tavern.pages.find(page => page.guestRegisterPage).guestRegister.sections
    .flatMap(section => section.guests.map(guest => [guest.id, guest])));
  for (const guest of oldGuests) {
    assert.equal(guests.get(guest.id)?.description, guest.description);
    assert.deepEqual(guests.get(guest.id)?.sideRows, guest.sideRows);
  }
  assert.equal(guests.get('guest-mqmks8qg-1-mmsb').name, 'Benjamin');
});

test('Das Abendmodul bewahrt die vier Gespräche und ergänzt einen eigenen Spätabendstrang', () => {
  const before = oldEvening.entry.pages;
  const kept = evening.pages.slice(0, before.length);
  const content = pages => pages.map(page => ({ title: page.pageTitle,
    blocks: page.sceneBlocks.map(({ avatar, ...block }) => block) }));
  assert.deepEqual(content(kept), content(before));
  assert.equal(evening.enablePageComments, oldEvening.entry.enablePageComments);
  assert.equal(evening.appendCommentsPage, oldEvening.entry.appendCommentsPage);
  const scene = evening.pages.at(-1);
  assert.equal(scene.commentThreadKey, 'drache-spaeter-abend');
  assert.equal(scene.sessionPage, true);
  assert.equal(scene.pageTitle, lateEvening.title);
  assert.equal(scene.sessionIntro.match(/<p>/g).length, lateEvening.paragraphs.length);
  assert.ok(scene.sessionIntro.includes(lateEvening.paragraphs.at(-1)));
});
