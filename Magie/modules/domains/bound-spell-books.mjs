import { readReligionCatalog } from '../../../Religionen/modules/content/content-repository.mjs';
import { getMagicDomainCircles } from './magic-domain-repository.mjs';
import { foundations, domainBooks, listBoundBookEntries, boundBookIds } from '../../../AleriaAlmanach/modules/spell-catalog/gebundene-magie/books.js';
import { escapeSpellText as escape } from '../spell-list/spell-list-markup.mjs';

const focus = {
  celestial: 'Segen und Heilkunst, Schutz im Kampf und die Weihe von Orten. Die ersten Gebete begleiten Geburt und Bestattung. Später kannst du ein Heiligtum errichten oder ein Wunder erbitten.',
  infernal: 'Flüche und Täuschung, verheerende Angriffe und Pakte mit einem Preis. Beginne mit einem einzelnen Gegner und lerne, einen ganzen Kampfplatz zu beherrschen.',
  nimue: 'Wasser reinigen, Regen rufen und eine schützende Wand aus der Strömung ziehen. Neben dem Kern der Domäne stehen dir alle weiteren Wasserzauber der Schule Elemente offen.',
  sylvana: 'Sylvana heißt in Avallorn Sylvanaeth. Ihre Gaben stützen das Vertrauen zwischen Tier und Gefährten, lindern Not und ermöglichen den Wechsel der Gestalt.',
  zatrach: 'Finde die Fährte, stelle die Beute und beuge den Willen eines wilden Tieres. Der Rudelruf belohnt Jäger, die gemeinsam angreifen.'
};

function volumeCopy(book, patron, base, extra) {
  const count = boundBookIds(book).core.length;
  const circle = base.path === 'celestial' ? 'celestiale-domaenen' : 'infernale-domaenen';
  return {
    volume: patron ? 'Domäne' : 'Basis',
    subtitle: patron ? escape(book.domain) : 'Die gemeinsame Basis',
    intro: focus[book.patron || book.id] ?? escape(patron.aspect),
    sigil: escape(patron?.epithet || base.name),
    count: patron ? 4 : domainBooks.filter(b => b.path === base.id).length,
    countLabel: patron ? 'Zaubertricks' : 'Domänen',
    noticeTitle: patron ? 'Zugang zur Domäne' : 'Basis und Domäne',
    notice: patron
      ? 'Wähle diese Gottheit ab Stufe 1 unter „Stufen &amp; Ausbildung → Zauber“. Ihre Domäne ergänzt deine Basis. Für beide gilt dein freigeschalteter Zaubergrad. '
        + (extra ? count + ' Domänenzauber und ' + extra + ' weitere Wasserzauber sind verfügbar. ' : '')
        + '<a href="../' + base.id + '/index.html">Zur Basis · ' + base.name + ' →</a>'
      : 'Mit deiner Bindung hast du von Anfang an Zugang zur Basis. Ab Stufe 1 kannst du zusätzlich die Domäne deiner Gottheit wählen. In beiden Verzeichnissen lernst du Zauber bis zu deinem freigeschalteten Grad. '
        + '<a href="../index.html#' + circle + '">Die Domänen ansehen →</a>',
    conventions: ['Dein freigeschalteter Zaubergrad gilt auch für gebundene Magie. Ein Zauber, den du über mehrere Wege kennst, wird nur einmal gelernt und pro Anwendung einmal bezahlt.'],
    navigation: 'Zauber nach Grad', pending: [],
    register: 'Die Karten zeigen den Grundgrad und die ursprüngliche Schule. Höhere Fassungen findest du beim jeweiligen Zauber.'
  };
}

export function boundSpellBooks() {
  const circles = getMagicDomainCircles(readReligionCatalog());
  const patrons = new Map(circles.flatMap(c => c.groups.flatMap(g => g.entries.map(e => [e.id, e]))));
  return [...foundations, ...domainBooks].map(book => {
    const base = foundations.find(b => b.id === book.path);
    const patron = patrons.get(book.patron);
    const { extra } = boundBookIds(book);
    const sections = Array.from({ length: 11 }, (_, n) => ({
      id: 'grad-' + n, name: n ? 'Grad ' + n : 'Zaubertricks',
      subtitle: patron ? book.domain : base.name + ' · Basis'
    }));
    if (extra.length) sections.push({ id: 'wasser', name: 'Weitere Wasserzauber', subtitle: 'Ergänzungen aus der Schule Elemente' });
    const volume = {
      school: { name: escape(book.name), sections }, anchor: book.anchor || book.id,
      icon: patron ? '../' + escape(patron.symbol) : '../assets/bound/' + base.anchor + '.png',
      copy: volumeCopy(book, patron, base, extra.length)
    };
    const entries = listBoundBookEntries(book).map(entry => ({
      ...entry, origin: entry.school, section: extra.includes(entry.id) ? 'wasser' : 'grad-' + entry.level
    })).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, 'de'));
    return { directory: book.id, entries, volume };
  });
}
