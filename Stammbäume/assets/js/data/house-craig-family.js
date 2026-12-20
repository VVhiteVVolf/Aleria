import source from '../../data/family-sources/cenyr/craig.json' with { type: 'json' };
import { CRAIG_IMPORTED_PORTRAITS, withCraigPortraits } from './house-craig-portraits.js';
import { createGafyrKnightFamily } from './gafyr-ritterhaeuser/family.js';

const imported = createGafyrKnightFamily(source, {
  surname: 'Craig', portraits: CRAIG_IMPORTED_PORTRAITS, headId: 'template-person-1wdgm0x-g2-1',
  motto: 'Der Fels schweigt.',
  description: 'Die Craig stammen aus den Steinmetzwerkstätten von Carregfael. Als Baumeister und Festungsritter prüfen und verteidigen sie die Mauern, Tore und Gebirgswege der Gafyr.',
  founder: 'Maelric', since: 790, secondarySeat: 'Carregfael', seatPinId: 'gwynthor-anwesen-craig',
  people: {
    'craig-gruender': { notes: 'Er erhielt den Ritterschlag für den Bau der Befestigungen und die Verteidigung Carregfaels.' },
    'template-person-1wdgm0x-g2-1': { birth: '1661', title: 'Oberhaupt · Schatten des Ritterfürsten' },
    'template-person-1wdgm0x-g2-2': { birth: '1664', title: 'Ritter und Baumeister', notes: 'Leitet das Baugeschäft der Familie mit seinen Brüdern.' },
    'template-person-1wdgm0x-g2-3': { birth: '1667', title: 'Ritter und Spion' },
    'template-person-1wdgm0x-g2-5': { birth: '1668', status: 'alive' },
    'template-person-1wdgm0x-g2-6': { birth: '1662' },
    'template-person-1wdgm0x-g2-7': { birth: '1664', status: 'alive' },
    'template-person-1wdgm0x-g3-1': { birth: '1694', title: 'Ritter und Spion' },
    'template-person-1wdgm0x-g3-2': { title: 'Spionin' },
    'template-person-1wdgm0x-g3-5': { title: 'Ritterin und Spionin' },
    'template-person-1wdgm0x-g3-6': { birth: '1690', title: 'Ritter und Spion' },
    'template-person-1wdgm0x-g3-7': { birth: '1696' },
    'template-person-1wdgm0x-g3-10': { birth: '1693' },
    'template-person-1wdgm0x-g3-12': { birth: '1686', death: '1738' },
    'template-person-1wdgm0x-g3-13': { birth: '1689' },
    'template-person-1wdgm0x-g3-14': { birth: '1695' },
    'person-c7fe6335': { title: 'Ritter und Spion' },
    'person-36b87a9f': { birth: '1689' },
    'person-15bdeef7': { birth: '1691' },
    'person-e6bd8a5b': { birth: '1690' },
    'person-cc944bc0': { birth: '1691', title: 'Ritter und Spion' },
    'person-8c7202ae': { birth: '1691' },
    'person-32648d23': { birth: '1698' },
    'person-73a71244': { title: 'Ritter und Spion' },
    'person-9c4bb5b0': { title: 'Ritterin und Spionin' },
    'person-0c43bca7': { title: 'Ritterin und Spionin' }
  },
  marriages: {
    'template-partnership-1wdgm0x-g2-1': 1694, 'template-partnership-1wdgm0x-g2-2': 1688,
    'template-partnership-1wdgm0x-g2-3': 1690, 'template-partnership-1wdgm0x-g3-1': 1720,
    'template-partnership-1wdgm0x-g3-3': 1716, 'template-partnership-1wdgm0x-g3-4': 1716,
    'template-partnership-1wdgm0x-g3-5': 1722, 'partnership-36f4c06a': 1715,
    'partnership-821ba6fc': 1717, 'partnership-55064566': 1717, 'partnership-e37014ad': 1729
  },
  outgoing: ['template-partnership-1wdgm0x-g3-3', 'partnership-e37014ad'],
  sourceNote: 'Deiniol, Llewelyn und Morys sind Brüder derselben Generation. Meicals Lebensspanne wurde um 57 Jahre verschoben, damit seine Ehe mit Iudith möglich ist. Der gemeinsame Geburtsjahrgang von Sion und Bryce bleibt erhalten.'
});

export const HOUSE_CRAIG_FAMILY = withCraigPortraits(imported);
