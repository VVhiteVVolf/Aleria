import source from '../../data/family-sources/cenyr/corn1.json' with { type: 'json' };
import { HOUSE_CORN_PORTRAITS } from './house-corn-portraits.js';
import { createGafyrKnightFamily } from './gafyr-ritterhaeuser/family.js';

const maelgwn = 'template-partnership-z0nufa-g3-1';
const ceredig = 'template-partnership-z0nufa-g3-2';

export const HOUSE_CORN_FAMILY = createGafyrKnightFamily(source, {
  surname: 'Corn', portraits: HOUSE_CORN_PORTRAITS, headId: 'template-person-z0nufa-g2-1',
  motto: 'Wir brechen, was uns widersteht.',
  description: 'Die Corn aus Mwyncairn dienen den Gafyr seit rund 1.600 Jahren. Ihre Ritter führen schwere Waffen. Das Alte Horn geht mit der Führung des Hauses an das nächste Oberhaupt über.',
  founder: 'Brenor', since: 140, secondarySeat: 'Mwyncairn', seatPinId: 'gwynthor-anwesen-corn',
  people: {
    'template-person-z0nufa-g2-1': { birth: '1660', title: 'Ritter · Oberhaupt', notes: 'Cadfan hütet das Alte Horn. Als Oberhaupt darf er allein es blasen.' },
    'template-person-z0nufa-g2-3': { birth: '1661' },
    'template-person-z0nufa-g3-1': { birth: '1688' },
    'template-person-z0nufa-g3-2': { birth: '1691' },
    'template-person-z0nufa-g3-5': { birth: '1687' },
    'template-person-z0nufa-g3-6': { birth: '1690' },
    'person-22ba737d': { title: 'Ritterin' },
    'person-93bd1f87': { title: 'Bardin' }
  },
  marriages: { 'template-partnership-z0nufa-g2-1': 1687, [maelgwn]: 1714, [ceredig]: 1717 },
  // Efrddyl's second parent pointed to Cadfan's wife. The other three only listed their father.
  parentCouples: {
    'person-a4b7272d': maelgwn, 'person-22ba737d': maelgwn,
    'person-93bd1f87': ceredig, 'person-c6273455': ceredig
  },
  sourceNote: 'Corn1 ist die Exportbezeichnung. Die Erhebung zum Ritterherrenhaus unterblieb laut Hauschronik, Mwyncairn blieb ohne erbliches Lehen der Corn. Bei den vier Enkeln wurde die Ehefrau des eingetragenen Vaters als Mutter ergänzt. Ceredig starb 1725.'
});
