import { escape as html, safeImage } from '../item-register/item-register-markup.js';

export const revealControl = '<label class="ld-reveal"><input type="checkbox" data-reveal> Alle aufdecken</label>';

export const frame = `<header><div><small>Schlachtfeld · Aktuelle Szene</small><h2 id="ld-title">Beute verteilen</h2></div>
  <button type="button" data-ld="close" aria-label="Schließen">×</button></header>
  <div class="ld-instructions">Wähle einen Fund und die Figur, die ihn aufnimmt. Bei Kartenfunden muss sie direkt daneben stehen.</div>
  <div class="ld-columns">
    <section><h3>Fundstücke</h3>
      <input type="search" data-find-loot placeholder="Beute suchen …" aria-label="Fund oder Quelle suchen">
      <div class="ld-list" data-items></div>
    </section>
    <section><h3>Empfänger</h3>
      <input type="search" data-find-person placeholder="Figur suchen …" aria-label="Figuren filtern">
      <div class="ld-list" data-people></div>
    </section>
  </div>
  <footer><div data-plan></div><div role="status" aria-live="polite"></div><div class="ld-actions">
    <button type="button" data-ld="refresh">Neu laden</button>
    <button type="button" data-ld="reset" disabled>Zurücksetzen</button>
    <button class="ld-primary" type="button" data-ld="confirm" disabled>Verteilung buchen</button>
  </div></footer>`;

export function renderFinds(rows,plan,selected,reveal,filter) {
  const match = rows.filter(row => (reveal || row.seen) && plan.remaining(row.id)>0 &&
    (row.name+' '+row.source).toLowerCase().includes(filter));
  return match.map(row => {
    const n = plan.remaining(row.id), blocked = row.receivers?.length===0;
    return `<article class="ld-item" data-row="${html(row.id)}">
      <button type="button" data-pick="${html(row.id)}" ${blocked?'disabled':'draggable="true"'} aria-pressed="${row.id===selected}">
        <strong>${n} × ${html(row.name)}</strong>
        <small>${row.seen ? '' : 'Verborgen · '}${html(row.source)}${blocked?' · Geh zum Fund oder öffne den Behälter.':''}</small>
      </button>
      ${!blocked && n > 1 ? `<label>Menge<input type="number" inputmode="numeric" min="1" max="${n}" value="${n}" aria-label="Menge ${html(row.name)}"></label>` : ''}
    </article>`;
  }).join('') || `<p>${filter ? 'Keine passenden Funde.' : reveal ? 'Keine weiteren Fundstücke.' : 'Keine weiteren entdeckten Funde.'}</p>`;
}

export function renderPeople(people, lines, sources, filter) {
  const names = people.filter(c => c.name.toLowerCase().includes(filter));
  const assigned = new Set(lines.map(line=>line.receiverId));
  const visible = names.filter((c,i) => i<24 || assigned.has(c.id));
  return visible.map(person => {
    const image = safeImage(person.portrait);
    const picks = lines.map((line,i) => line.receiverId === person.id
      ? `<button type="button" data-return="${i}" title="Zurücklegen">${line.quantity} × ${html(sources.get(line.id).name)} ↶</button>` : '').join('');
    return `<article class="ld-person" data-target="${html(person.id)}">
      <button type="button" data-give>${image ? `<img loading="lazy" src="${html(image)}" alt="">` : ''}
        <strong>${html(person.name)}</strong></button>
      ${picks ? `<div class="ld-picks">${picks}</div>` : ''}
    </article>`;
  }).join('') + (names.length>visible.length ? '<small>Weitere Figuren über die Suche finden.</small>' : '')
    || '<p>Keine passende Figur gefunden.</p>';
}
