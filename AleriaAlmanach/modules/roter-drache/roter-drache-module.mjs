import { applyVenuePriceReview } from '../economy-pricing/price-review-model.mjs';
import { getCenyrPlaySettlementPath } from '../cenyr-play-regions/region-sections.mjs';
import { DRACHE_EXTERIOR, DRACHE_INTERIOR, DRACHE_LOCATION, DRACHE_SIGN, dracheSceneImage } from './roter-drache-art.mjs';
import { buildDracheFamily, buildDracheOperations, completeDracheGuests, completeDracheHierarchy, completeDracheOverview, completeEganBiography } from './roter-drache-house.mjs';
import { buildDracheMenu } from './roter-drache-menu.mjs';
import { DRACHE_PEOPLE } from './roter-drache-roster.mjs';
import { completeDracheEvening, dracheCast, withDracheRooms } from './roter-drache-scenes.mjs';
import { buildDracheServices } from './roter-drache-services.mjs';

export const DRACHE_TAVERN_ID = 'zum-roten-drachen-taverne';
export const DRACHE_EVENING_ID = 'roter-drache';
export const DRACHE_PREVIOUS_PATH = Object.freeze(['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Zum Roten Drachen']);
export const DRACHE_SECTION = Object.freeze({
  key: 'Zum Roten Drachen', tab: 'Völker & Kulturen',
  path: [...getCenyrPlaySettlementPath('morddwr'), 'Zum Roten Drachen'],
  desc: 'Straßentaverne, Herberge und Brauhaus der Gochwyr auf dem Weg von Gwynthor nach Rhosmere.',
  iconUrl: DRACHE_SIGN, previewImage: DRACHE_EXTERIOR
});

function buildTavern(source) {
  const reviewed = applyVenuePriceReview(source);
  const pages = new Map(reviewed.pages.map(page => [page.commentThreadKey, page]));
  const offer = pages.get('4');
  const { goodsTable } = offer;
  return {
    ...source, ...dracheCast(DRACHE_PEOPLE), title: 'Zum Roten Drachen · Taverne',
    subtitle: 'Taverne, Herberge und Gildenbrauerei der Gochwyr', type: 'Taverne und Herberge', category: DRACHE_LOCATION,
    symbol: DRACHE_SIGN, image: dracheSceneImage('aussenansicht'), previewImage: DRACHE_EXTERIOR,
    stamp: 'ZUM ROTEN DRACHEN · MORDDWR', economyPriceReview: reviewed.economyPriceReview,
    pages: [
      completeDracheOverview(pages.get('0')), completeEganBiography(pages.get('1')),
      completeDracheHierarchy(pages.get('2')), completeDracheGuests(pages.get('p-mqmks8qg-z0g8a')),
      { schemaVersion: offer.schemaVersion, commentThreadKey: offer.commentThreadKey,
        pageTitle: 'Speis und Trunk', tradeCatalogPage: true, tradeCatalog: buildDracheMenu(goodsTable) },
      ...withDracheRooms(reviewed.pages), buildDracheServices(), buildDracheFamily(), buildDracheOperations()
    ]
  };
}

export function buildRoterDracheEntries(tavernSource, eveningSource, lateEvening) {
  if (tavernSource?.id !== DRACHE_TAVERN_ID || eveningSource?.id !== DRACHE_EVENING_ID) {
    throw new Error('Die beiden bestehenden Modulkennungen von Zum Roten Drachen werden benötigt.');
  }
  const evening = completeDracheEvening(eveningSource, lateEvening);
  return [buildTavern(tavernSource), {
    ...evening, symbol: DRACHE_SIGN, previewImage: DRACHE_INTERIOR,
    subtitle: 'Vier Gespräche und eine bespielbare späte Stunde in der Schankstube',
    type: 'Gespräche und interaktive Szene', category: DRACHE_LOCATION, stamp: 'ZUM ROTEN DRACHEN · MORDDWR'
  }];
}
