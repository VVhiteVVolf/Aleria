import { celestial } from './celestial.js';
import { infernal } from './infernal.js';
import { gifts } from './gifts.js';
import { prepareScholarlySpell } from '../scholarly-spell.js';

const foundations = { celestial, infernal };

export function boundEdition(school) {
  const sources = [...foundations[school.id], ...gifts.filter(gift => school.sections.some(s => s.id === gift.section))];
  return sources.map(source => {
    const sourceId = (school.id === 'celestial' ? 'C-' : 'I-') + source.slug;
    const spell = prepareScholarlySpell(school, { ...source, sourceId }, 2);
    if (source.section !== 'basis') spell.pagePath = 'Magie/domaene-' + source.section + '/index.html';
    return spell;
  });
}
