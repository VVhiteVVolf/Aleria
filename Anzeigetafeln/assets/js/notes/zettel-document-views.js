(function () {
  'use strict';
  const esc = value => window.TafelRuntime.esc(value);
  const rich = value => window.TafelZettelRichText.renderHtml(value || '');
  const media = (source, field, options) => window.TafelNoticeMediaModel.render(source, field, options);
  const styles = {
    notiz: { kicker: 'Worte an die Nachbarschaft', label: 'Öffentliche Mitteilung', symbol: '❧' },
    vermisst: { kicker: 'Jeder Hinweis kann helfen', label: 'Vermisst', symbol: '♙' },
    gedenken: { kicker: 'In stiller Erinnerung', label: 'Gedenkschreiben', symbol: '♧' },
    ankuendigung: { kicker: 'Hört, hört', label: 'Ankündigung', symbol: '✧' },
    zeitung: { kicker: 'Nachrichten aus Aleria', label: 'Zeitungsartikel', symbol: '❦' },
    handel: { kicker: 'Angebot & Nachfrage', label: 'Am Marktplatz', symbol: '⚖' },
    erlass: { kicker: 'Kund und zu wissen', label: 'Amtlicher Erlass', symbol: '⚜' },
    einladung: { kicker: 'In guter Gesellschaft', label: 'Einladung', symbol: '✧' },
    steckbrief: { kicker: 'Im Namen von Recht und Krone', label: 'Gesucht', symbol: '⚔' },
    warnung: { kicker: 'Reisende, seid gewarnt', label: 'Gefahrenwarnung', symbol: '☠' },
    reise: { kicker: 'Auf den Straßen Alerias', label: 'Reise & Geleit', symbol: '✥' },
    gilde: { kicker: 'Handwerk, Ehre und Gemeinschaft', label: 'Gildenaufruf', symbol: '⚒' },
    fund: { kicker: 'Dem rechtmäßigen Eigentümer', label: 'Fundanzeige', symbol: '🗝︎' },
    hilfsgesuch: { kicker: 'An die guten Leute nebenan', label: 'Hilfe erbeten', symbol: '✎' },
    turnier: { kicker: 'Ehre dem besten Streiter', label: 'Turnier & Wettstreit', symbol: '♜' },
    auktion: { kicker: 'Zum Zuschlag ausgerufen', label: 'Öffentliche Versteigerung', symbol: '⚖' },
  };

  function facts(rows, notice = {}) {
    const filled = Array.isArray(rows) ? rows.filter(row => String(row?.v ?? '').trim()) : [];
    if (!filled.length) return '';
    return `<dl class="notice-facts" data-notice-reference>${filled.map(row => {
      const stars = Math.max(0, Math.min(5, parseInt(row.v, 10) || 0));
      const value = row.type === 'stars' ? `<span class="notice-stars" aria-label="${stars} von 5 Sternen">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>`
        : /^(belohnung|kopfgeld|entlohnung|preisgeld)$/i.test(row.k) && window.TafelNoticeRewards ? window.TafelNoticeRewards.render(notice, row.v) : window.TafelNoticeModuleLinks ? window.TafelNoticeModuleLinks.text(row.v) : esc(row.v);
      return `<div class="notice-fact"><dt>${esc(row.k || 'Hinweis')}</dt><dd>${value}</dd></div>`;
    }).join('')}</dl>`;
  }

  function footer(z) {
    const seal = window.TafelNoticeMediaModel.selection(z, 'siegel');
    const author = z.verfasserName || (z.table || []).find(row => /^(quelle|kontakt|ausgestellt von|veranstalter|herausgeber|gastgeber|gilde|meldestelle|abzuholen bei)$/i.test(row.k) && row.v)?.v;
    return `<footer class="notice-signoff">
      <div class="notice-author">${hasMedia(z, 'verfasser') ? media(z, 'verfasser', { className: 'notice-author-portrait', label: 'Verfasser', symbol: '♙' }) : ''}
        <div><span class="notice-eyebrow">${author ? (z.typ === 'gedenken' ? 'Niedergeschrieben von' : 'Ausgegeben von') : 'Am schwarzen Brett'}</span><strong>${esc(author || 'Ohne Namenszeichen')}</strong></div></div>
      ${hasMedia(z, 'unterschrift') ? media(z, 'unterschrift', { className: 'notice-signature', label: 'Unterschrift', fit: 'contain' }) : ''}
      ${!seal.suppressed && (seal.src || ['erlass','steckbrief','gilde'].includes(z.typ)) ? media(z, 'siegel', { className: 'notice-seal', label: 'Siegel', symbol: '⚜', fit: 'contain' }) : '<span class="notice-endmark" aria-hidden="true">❦</span>'}
    </footer>`;
  }

  function header(z, style, title) {
    return `<header class="notice-heading">
      ${media(z, 'emblem', { className: 'notice-emblem', label: 'Emblem', symbol: style.symbol, fit: 'contain' })}
      <div><span class="notice-eyebrow">${style.kicker}</span><h2>${esc(title || z.title || style.label)}</h2>${z.untertitel ? `<p class="notice-subtitle">${esc(z.untertitel)}</p>` : ''}</div>
      <span class="notice-edition"><span aria-hidden="true">◆</span> ${esc(style.label)} <span aria-hidden="true">◆</span></span>
    </header>`;
  }

  function copy(text, bounded = true) {
    const html = rich(text) || '<p class="notice-empty">Der Wortlaut wird noch ergänzt.</p>';
    return `<div class="notice-copy">${bounded && window.TafelNoticeTextLayout ? window.TafelNoticeTextLayout.markup(html) : html}</div>`;
  }

  function illustration(z, field = 'bild') {
    if (!z[field] && !z.media?.[field]) return '';
    return `<figure class="notice-illustration">${media(z, field, { label: 'Illustration' })}</figure>`;
  }

  function hasMedia(z, field) { return Boolean(z[field] || z.media?.[field]); }

  // Emphasize a template's defining facts without duplicating or discarding custom rows.
  function proclamation(z) {
    const keyFields = {
      handel: ['Preis'], warnung: ['Gefahr', 'Gebiet'], reise: ['Aufbruch', 'Ziel'],
      gilde: ['Gesucht'], fund: ['Fundstück'], einladung: ['Wann', 'Wo'],
      ankuendigung: ['Datum', 'Ort'], erlass: ['Gültig ab', 'Geltungsbereich'],
      turnier: ['Wann', 'Preisgeld'], auktion: ['Losnummer', 'Mindestgebot'],
    }[z.typ] || [];
    const prominent = row => keyFields.some(key => key.toLocaleLowerCase('de') === String(row.k).trim().toLocaleLowerCase('de'));
    const rows = z.table || [];
    const highlight = facts(rows.filter(prominent), z);
    return `${highlight ? `<div class="notice-highlight">${highlight}</div>` : ''}
      <div class="notice-proclamation${hasMedia(z, 'bild') || hasMedia(z, 'portrait') ? ' has-illustration' : ''}">
        ${hasMedia(z, 'bild') || hasMedia(z, 'portrait') ? `<div class="notice-artwork">${illustration(z)}${illustration(z, 'portrait')}</div>` : ''}
        <div class="notice-wording">${facts(rows.filter(row => !prominent(row)), z)}${copy(z.text, rows.some(row => row.v))}</div>
      </div>`;
  }

  function missing(z) {
    const name = (z.table || []).find(row => /^name$/i.test(row.k))?.v;
    return `<section class="notice-subject">
      <figure class="notice-subject-portrait">${media(z, 'portrait', { label: name || 'Gesuchte Person, Tier oder Gegenstand', symbol: '♙' })}<figcaption>${esc(name || 'Hinweise erbeten')}</figcaption></figure>
      <div><span class="notice-eyebrow">Auf einen Blick</span>${facts(z.table, z) || '<p class="notice-empty">Kennzeichen und Hinweise folgen.</p>'}</div>
    </section>${illustration(z)}${copy(z.text)}`;
  }

  function memorial(z) {
    const people = Array.isArray(z.personen) ? z.personen : [];
    const subjects = people.filter(person => person &&
      (person.title || person.untertitel || person.text || hasMedia(person, 'portrait')
        || (Array.isArray(person.table) && person.table.some(row => row?.v))));
    const entries = subjects.map(person => {
      const name = person.title || 'Name unbekannt';
      return `<section class="memorial-entry">
        ${hasMedia(person, 'portrait') ? `<figure class="memorial-portrait">${media(person, 'portrait', { label: name, symbol: '♧' })}</figure>` : ''}
        <div class="memorial-wording">
          <header>
            <h3 class="notice-person-name">${esc(name)}</h3>
            ${person.untertitel ? `<p class="notice-subtitle">${esc(person.untertitel)}</p>` : ''}
          </header>
          ${person.text ? copy(person.text, false) : ''}
          ${facts(person.table, z)}
        </div>
      </section>`;
    }).join('');
    return `${facts(z.table, z)}${illustration(z)}${illustration(z, 'portrait')}${copy(z.text, false)}
      ${entries ? `<div class="memorial-entries">${entries}</div>` : ''}`;
  }

  function newspaper(z) {
    const articles = z.artikel?.length ? z.artikel : [{ titel: z.title, text: z.text }];
    return `${facts(z.table, z)}${z.datum ? `<p class="notice-news-date">${esc(z.datum)}</p>` : ''}${illustration(z)}${illustration(z, 'portrait')}
      <div class="notice-news-articles">${articles.map((article, index) => `<section class="notice-news-article"><span class="notice-eyebrow">${String(index + 1).padStart(2, '0')} / ${esc(z.verlag || 'Der Stadtbote')}</span><h3>${esc(article.titel || `Artikel ${index + 1}`)}</h3>${copy(article.text)}</section>`).join('')}</div>`;
  }

  function render(z) {
    const type = styles[z.typ] ? z.typ : 'notiz';
    const style = styles[type];
    const title = type === 'zeitung' ? z.verlag || z.verfasserName || z.title : z.title;
    const body = type === 'vermisst' ? missing(z) : type === 'zeitung' ? newspaper(z) : type === 'gedenken' ? memorial(z)
      : proclamation(z);
    return `<article class="zettel-rich-content notice-document notice-document--${type}" data-notice-layout style="--notice-portrait-width:${window.TafelZettelConfig.portraitWidth(z)}px">
      ${header(z, style, title)}<div class="notice-document-body">${body}</div>${footer(z)}</article>`;
  }

  function wanted(z, person, page, total) {
    const bounty = (person.table || []).find(row => /kopfgeld/i.test(row.k))?.v;
    return `<article class="zettel-rich-content notice-document notice-document--steckbrief" data-notice-layout style="--notice-portrait-width:${window.TafelZettelConfig.portraitWidth(z)}px">
      ${header({ ...z, title: 'Gesucht', untertitel: person.untertitel || z.untertitel }, styles.steckbrief)}
      <div class="notice-document-body"><section class="notice-subject">
        <figure class="notice-subject-portrait">${media(person, 'portrait', { label: person.title || z.title || 'Gesuchte Person', symbol: '♙' })}<figcaption>Zur Ergreifung ausgeschrieben</figcaption></figure>
        <div><h3 class="notice-person-name">${esc(person.title || z.title || 'Unbekannte Person')}</h3>${facts(person.table, z)}</div>
      </section>${illustration(z)}${copy(person.text || z.text)}
      <div class="notice-reward"><span class="notice-eyebrow">Ausgesetztes Kopfgeld</span><strong>${window.TafelNoticeRewards ? window.TafelNoticeRewards.render(z, bounty || 'nach Maßgabe der Obrigkeit') : esc(bounty || 'nach Maßgabe der Obrigkeit')}</strong></div></div>
      ${footer(z)}${total > 1 ? `<nav class="wanted-pages" aria-label="Gesuchte Personen"><button type="button" data-action="zettel-set-page" data-zettel-id="${esc(z.id)}" data-page="${page - 1}" ${page === 0 ? 'disabled' : ''}>Zurück</button><span>Steckbrief ${page + 1} von ${total}</span><button type="button" data-action="zettel-set-page" data-zettel-id="${esc(z.id)}" data-page="${page + 1}" ${page === total - 1 ? 'disabled' : ''}>Weiter</button></nav>` : ''}</article>`;
  }

  window.TafelZettelDocuments = Object.freeze({ render, wanted, facts });
})();
