import source from '../../data/family-sources/cenyr/carn.json' with { type: 'json' };
import { HOUSE_CARN_PORTRAITS } from './house-carn-portraits.js';
import { createGafyrKnightFamily } from './gafyr-ritterhaeuser/family.js';

export const HOUSE_CARN_FAMILY = createGafyrKnightFamily(source, {
  surname: 'Carn', portraits: HOUSE_CARN_PORTRAITS, headId: 'template-person-7t0d5b-g2-1',
  motto: 'Kein Pfad ist uns zu steil.',
  description: 'Die Carn züchten Gebirgs- und Reisepferde. Sie dienen in der leichten Reiterei der Gafyr und versorgen die Ritterfürstenfamilie und ihre berittenen Truppen mit Pferden.',
  founder: 'Rhydric', since: 1390, seatPinId: 'mmf1p32izs8d',
  people: {
    'carn-gruender': { notes: 'Als Waffenknecht, Reiter und Kundschafter der Gafyr erlangte er die erbliche Ritterwürde.' },
    'carn-gruenderin': { notes: 'Tochter der Züchterfamilie March aus Artus Streben. Gemeinsam mit ihrem Mann legte sie das erste Gestüt der Carn an.' },
    'template-person-7t0d5b-g2-1': { birth: '1660', title: 'Ritter · Oberhaupt' },
    'person-24310772': { birth: '1662', title: 'Gemahlin des Oberhaupts' },
    'person-c189147d': { title: 'Ritter' },
    'person-b5b8ec93': { birth: '1690', title: 'Pferdezüchter und Ritter' },
    'person-5bc32c10': { birth: '1692' },
    'person-a6266070': { birth: '1695' },
    'person-7380fe61': { title: 'Ritterin' },
    'person-832909f6': { birth: '1687' },
    'person-7c537967': { birth: '1691' },
    'person-38f827db': { birth: '1690' },
    'person-1f806675': { birth: '1694' },
    'person-a45e3b2b': { birth: '1693' },
    'person-d38cc02d': { birth: '1720', title: 'Ritter und Pferdezüchter' },
    'person-3b2942df': { title: 'Knappin' }
  },
  marriages: {
    'partnership-a5e83529': 1688, 'partnership-3fbdb07e': 1714,
    'partnership-a269795e': 1717, 'partnership-e8232d4e': 1718,
    'partnership-19f3d8b5': 1721, 'partnership-a60f1e68': 1724
  },
  outgoing: ['partnership-a60f1e68'],
  sourceNote: 'Die Stammutter aus der Familie March und Eurgwen March liegen mehrere Jahrhunderte auseinander. Marchudd ist in der Vorlage bereits Ritter und Züchter, dort aber erst vierzehn Jahre alt. Die Jahrgänge der Elterngenerationen wurden mit den Ehen und den Geburten der Kinder abgeglichen.'
});
