import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { buildYsgellforRegistrations } from '../modules/caer-ysgellfor/ysgellfor-modules.mjs';
import { readVenueServices } from '../modules/economy-calculator/economy-venue-offers.mjs';
import { buildModuleOffers } from '../modules/item-register/item-register-module-catalog.js';
import { toMinor } from '../modules/item-register/item-register-money.js';
import { STANDARD_ITEMS } from '../modules/item-register/item-register-standard.js';
import { resolveSceneTradeContext } from '../modules/scene-trade/scene-trade-context.js';
import { projectBuiltinTradeModules } from '../scripts/scene-trade/scene-trade-builtin-projection.mjs';

const registrations = buildYsgellforRegistrations();
const entries = registrations.map(registration => registration.entry);
const section = { ...registrations[0], entries };
const venues = [
  { id: 'caer-ysgellfor-herberge', itemPrices: [85, 65, 120, 40, 15], servicePrices: [90, 230, 100] },
  { id: 'caer-ysgellfor-schmiede', itemPrices: [40, 140, 95, 120, 450], servicePrices: [200, 250, 80] },
  { id: 'caer-ysgellfor-kraemerladen', itemPrices: [600, 60, 100, 250, 35, 55, 150, 45], servicePrices: [] }
];
const offers = buildModuleOffers(entries, STANDARD_ITEMS);

test('all three private shops project their full selections and unchanged prices', () => {
  assert.deepEqual(new Set(offers.map(offer => offer.moduleId)), new Set(venues.map(venue => venue.id)));
  assert.equal(new Set(offers.map(offer => offer.id)).size, 18);
  assert.equal(new Set(offers.map(offer => offer.image)).size, 18);
  const localIcons = offers.filter(offer => offer.image.includes('/caer-ysgellfor/goods/'));
  assert.equal(localIcons.length, 15);
  assert(localIcons.every(offer => offer.image.endsWith('-v2.webp')));
  for (const venue of venues) {
    const venueOffers = offers.filter(offer => offer.moduleId === venue.id);
    assert.deepEqual(venueOffers.map(offer => toMinor(offer.priceRange.minCopper)), venue.itemPrices);
    assert(venueOffers.every(offer => offer.priceRange.minCopper === offer.priceRange.maxCopper));
    assert(venueOffers.every(offer => offer.sourceRefs.length === 1 && offer.definitionKind === 'shared'));
  }
  const smallBeer = offers.find(offer => offer.templateId === 'standard:taverne:duennes-bier');
  assert.equal(smallBeer?.definitionRef.id, 'standard:taverne:duennes-bier');
  assert.match(smallBeer.image, /caer-ysgellfor\/goods\/duennes-bier-v2\.webp$/);
});

test('Maesren keeps three standard artworks and inventory definitions and five local products', () => {
  const store = offers.filter(offer => offer.moduleId === 'caer-ysgellfor-kraemerladen');
  const standards = store.filter(offer => offer.templateId);
  assert.deepEqual(standards.map(offer => offer.templateId), ['seil', 'lampenoel', 'nadel-faden']
    .map(id => `standard:gemischtwarenhandler:${id}`));
  for (const offer of standards) {
    const definition = STANDARD_ITEMS.find(item => item.id === offer.templateId);
    assert.deepEqual(offer.definitionRef, definition.definitionRef);
    assert.deepEqual(offer.priceRange, definition.priceRange);
    assert.equal(offer.image, definition.image);
  }
  const local = store.filter(offer => !offer.templateId);
  assert.equal(local.length, 5);
  assert.equal(local.filter(offer => offer.category === 'speisen').length, 4);
  assert(local.every(offer => offer.image.includes('/goods/kraemerladen-')));
});

test('service terms and their six local icons remain separate from inventory goods', async () => {
  const icons = new Set();
  for (const venue of venues) {
    const entry = entries.find(candidate => candidate.id === venue.id);
    assert.deepEqual(readVenueServices(entry).map(service => toMinor(service.unitCopper)), venue.servicePrices);
    const services = entry.pages.find(page => page.guildServicesPage)?.guildServices.services || [];
    for (const service of services) {
      assert(service.scope && service.terms);
      icons.add(service.icon);
      await access(new URL(`../${service.icon}`, import.meta.url));
    }
  }
  assert.equal(icons.size, 6);
  for (const offer of offers) {
    const path = offer.image.startsWith('/') ? `../..${offer.image}` : `../${offer.image}`;
    await access(new URL(path, import.meta.url));
  }
});

test('the canonical server projection resolves local scene merchants without introducing a store in the supply yard', () => {
  const projected = projectBuiltinTradeModules([section], { isPublicSection: () => true });
  const projectedOffers = buildModuleOffers(projected.map(record => record.entry), STANDARD_ITEMS);
  assert.deepEqual(new Map(projectedOffers.map(offer => [offer.id, offer])), new Map(offers.map(offer => [offer.id, offer])));

  const providers = venues.map(({ id }) => ({ id: `module:${id}` }));
  for (const { id } of venues) {
    const entry = entries.find(candidate => candidate.id === id);
    const scene = entry.pages.find(page => page.sessionPage);
    const context = resolveSceneTradeContext({ threadId: `${id}::session:${scene.commentThreadKey}`, entries, sections: [section], providers });
    assert.equal(context.merchantId, `module:${id}`);
    assert.equal(context.reason, 'current-module');
  }
  const warehouse = resolveSceneTradeContext({ moduleId: 'caer-ysgellfor-vorratshof', entries, sections: [section], providers });
  assert.equal(warehouse.merchantId, '');
  assert.equal(warehouse.reason, 'ambiguous-nearest-section');
  assert.deepEqual(warehouse.candidates, providers.map(provider => provider.id).sort());
});
