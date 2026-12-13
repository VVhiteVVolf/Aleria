import { readFile } from 'node:fs/promises';
import { BIOGRAPHY_SCHEMA } from '../../../js/biography/biography-transfer.mjs';
import { BRONA_CHARACTER_ID } from '../../modules/brona-biography/brona-biography-icons.mjs';

// Keep the expected order independent of the icon map under test.
const titles = ['Bodenständig', 'Pflichtbewusst', 'Willensstark', 'Pragmatisch', 'Geduldig', 'Streng',
  'Fürsorglich', 'Direkt', 'Gesellig', 'Humorvoll', 'Loyal', 'Stolz'];

function syntheticBiography() {
  return {
    schema: BIOGRAPHY_SCHEMA, personId: BRONA_CHARACTER_ID,
    biographyModule: {
      stats: [['Geboren', '1600']],
      biography: {
        portrait: 'https://example.invalid/export.png', sideWidth: 75,
        biographyText: '<p>Synthetische Testbiografie.</p>',
        abilities: titles.map(title => ({ title, detail: 'Testeintrag ' + title, icon: '*' })),
        extraSections: [{ title: 'Testabschnitt', text: 'Zusatztext' }],
        connections: [
          { type: 'connection', name: 'Honigwind', image: 'https://i.imgur.com/SyntheticHorse.png' },
          { type: 'connection', name: 'Brocken', image: 'https://i.imgur.com/SyntheticRam.png' }
        ],
        trivia: ['Ein Sturmbock namens Brocken.', 'Brocken ist störrisch, Brona gegenüber loyal.']
      }
    }
  };
}

export async function readBronaBiographySource() {
  const file = new URL('../../modules/brona-biography/source/brona-eisenherz-biographie-20261108.json', import.meta.url);
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return syntheticBiography();
  }
}
