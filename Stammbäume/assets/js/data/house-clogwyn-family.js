import source from '../../data/family-sources/cenyr/clogwyn.json' with { type: 'json' };
import { HOUSE_CLOGWYN_PORTRAITS } from './house-clogwyn-portraits.js';
import { createGafyrKnightFamily } from './gafyr-ritterhaeuser/family.js';

export const HOUSE_CLOGWYN_FAMILY = createGafyrKnightFamily(source, {
  surname: 'Clogwyn', portraits: HOUSE_CLOGWYN_PORTRAITS, headId: 'template-person-1pk087a-g2-1',
  motto: 'Wir bringen euch heim.',
  description: 'Die Clogwyn führen die Küstenwache der Gafyr. Von Morddwr aus schützen sie die Fischer, halten die Leuchtfeuer besetzt und retten Schiffbrüchige.',
  founder: 'Maelor', since: 990, seat: 'Morddwr', seatPinId: 'mmfmwhgs7uq5', secondarySeat: 'Gwynthor',
  sourceInventory: 'assets/data/source-inventories/clogwyn-20261220/inventory.json',
  people: {
    'clogwyn-gruender': { notes: 'Der Ritterfürst der Gafyr schlug ihn für die Verteidigung Morddwrs gegen einen Piratenüberfall zum Ritter.' },
    'template-person-1pk087a-g2-1': {
      birth: '1661', title: 'Oberhaupt · Küstenkommandant der Gafyr',
      notes: 'Berät Sir Duncan Gafyr in Seefragen und wohnt überwiegend in Castell Gafyr in Gwynthor.'
    },
    'template-person-1pk087a-g2-3': { birth: '1662', title: 'Gemahlin von Morfan Clogwyn' },
    'template-person-1pk087a-g3-2': { title: 'Erbe · Hauptmann von Morddwr' },
    'person-4b237742': { birth: '1691' },
    'person-bf7ed945': { sex: 'female', title: 'Ritterin' },
    'person-ba34bb5b': { birth: '1694', title: 'Ritter und Fischereimeister' },
    'person-5ada744e': { title: 'Ritterin' },
    'person-b1a0b866': { title: 'Ritterin' },
    'person-2c8402d6': { birth: '1687' },
    'person-58c81339': { birth: '1690' },
    'person-a2de0707': { birth: '1693' },
    'person-06215afe': { birth: '1693' },
    'person-3af40f1c': { birth: '1699' }
  },
  marriages: {
    'template-partnership-1pk087a-g2-1': 1688,
    'partnership-139a9ccb': 1714, 'partnership-ce0d5316': 1717, 'partnership-50ff6261': 1722,
    'partnership-3a3fb20c': 1720, 'partnership-5b30e451': 1727
  },
  sourceNote: 'Der Stammbaum nennt das Oberhaupt Morfan, der Hausartikel Morfran. Die eingetragene Ehe von 1629 bis 1658 lag vor den Geburten beider Partner. Die berichtigten Daten erlauben allen Paaren eine Heirat ab 26. Meleris Geschlecht ist nach ihrem Porträt und der Ehe mit Griffin ergänzt.'
});
