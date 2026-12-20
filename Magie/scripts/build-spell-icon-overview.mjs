import { readdir, readFile, writeFile } from 'node:fs/promises';
import { renderFireSpellPreview } from './fire-spell-preview.mjs';

const root = new URL('../../IconOrdner/Zauberkarten%20Icons/', import.meta.url);
const target = new URL('Uebersicht.html', root);
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const labels = new Map([
  ['Beruehrung', 'Berührung'], ['Ziel Flaeche', 'Flächenziel'], ['Ziel Einzeln', 'Einzelziel'],
  ['Ziel Mehrere', 'Mehrere Ziele'], ['Ruestungsklasse', 'Rüstungsklasse'], ['Immunitaet', 'Immunität'],
  ['Rettungswurf Staerke', 'Rettungswurf Stärke'], ['Natuerlicher Angriff', 'Natürlicher Angriff'],
  ['Wuerfel', 'Würfel'], ['Beschwoerung', 'Beschwörung'], ['Material Verbraucht', 'Materialverbrauch'],
  ['Halber Schaden Bei Erfolg', 'Halber Schaden bei Erfolg'], ['Kein Effekt Bei Erfolg', 'Kein Effekt bei Erfolg']
]);
const sort = new Intl.Collator('de', { numeric: true }).compare;
const entries = await readdir(root, { withFileTypes: true });
const groups = [];
for (const name of entries.filter(entry => entry.isDirectory()).map(entry => entry.name).sort(sort)) {
  const files = (await readdir(new URL(encodeURIComponent(name) + '/', root))).filter(file => file.endsWith('.svg')).sort(sort);
  if (files.length) groups.push({ name, files });
}

function renderGroup({ name, files }, i) {
  const cards = files.map(file => {
    const stem = file.slice(0, -4);
    const url = encodeURIComponent(name) + '/' + encodeURIComponent(file);
    return `    <a href="${url}"><img width="58" height="58" src="${url}" alt="">${escape(labels.get(stem) || stem)}</a>`;
  });
  return `<section id="gruppe-${i}"><h2>${escape(name)} <a href="#anfang" aria-label="Zum Verzeichnis">↑</a></h2>
  <div>${'\n' + cards.join('\n')}
  </div>
</section>`;
}

const html = `<!doctype html>
<!-- Erstellt mit node Magie/scripts/build-spell-icon-overview.mjs -->
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Zauberkarten · Zeichenverzeichnis</title>
  <link rel="stylesheet" href="uebersicht.css">
</head>
<body id="anfang">
<header><a href="../../Magie/index.html">Magie</a><a href="Zauberkarten-Vorschau.html">Kartenvorschau</a></header>
<main>
<h1>Zeichen der Zauberkarten</h1>
<p>${groups.reduce((n, group) => n + group.files.length, 0)} Zeichen aus ${groups.length} Bereichen</p>
<nav aria-label="Bereiche">${groups.map(({name}, i) => `<a href="#gruppe-${i}">${escape(name)}</a>`).join('\n')}</nav>
${groups.map(renderGroup).join('\n')}
</main>
</body>
</html>
`;
for (const [file, content] of [[target, html], [new URL('Zauberkarten-Vorschau.html', root), renderFireSpellPreview(escape)]]) {
  if (process.argv.includes('--check')) {
    if ((await readFile(file, 'utf8')).replaceAll('\r\n', '\n') !== content) throw new Error(file.pathname + ' ist veraltet');
  } else await writeFile(file, content);
}
