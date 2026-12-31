import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { badgePath, badges } from './formation.mjs';

export const badgePalettes = [
  { title: 'Führung', badges: {
    'role-crown': 'Krone', 'role-baton': 'Marschallstab', 'role-standard': 'Feldstandarte',
    'role-seal': 'Siegel', 'role-keys': 'Schlüsselbund', 'role-horn': 'Signalhorn',
    'role-tower': 'Bergfried', 'role-treaty': 'Urkunde', 'role-drum': 'Trommel'
  } },
  { title: 'Kampf', badges: {
    'role-helmet': 'Helm', 'role-shield': 'Schild', 'role-bow': 'Bogen und Pfeil',
    'role-pike': 'Speere', 'role-axe': 'Streitaxt', 'role-crossbow': 'Armbrust',
    'role-gauntlet': 'Panzerhandschuh', 'role-saddle': 'Sattel', 'role-dagger': 'Dolch'
  } },
  { title: 'Seefahrt', badges: {
    'role-anchor': 'Anker', 'role-wheel': 'Steuerrad', 'role-compass': 'Kompass',
    'role-knot': 'Seemannsknoten', 'role-sail': 'Rahsegel', 'role-bell': 'Schiffsglocke',
    'role-oars': 'Ruder', 'role-harpoon': 'Harpune', 'role-lantern': 'Laterne'
  } },
  { title: 'Handwerk und Versorgung', badges: {
    'role-anvil': 'Amboss', 'role-saw': 'Säge', 'role-needle': 'Nadel und Garn',
    'role-barrel': 'Fass', 'role-stew': 'Kochtopf', 'role-bread': 'Brot',
    'role-wheat': 'Ähren', 'role-pickaxe': 'Spitzhacke', 'role-wagon': 'Lastwagen'
  } },
  { title: 'Wissen und Magie', badges: {
    'role-scroll': 'Schriftrolle', 'role-hourglass': 'Sanduhr', 'role-potion': 'Trank',
    'role-herbs': 'Heilkräuter', 'role-staff': 'Zauberstab', 'role-crystal': 'Kristall',
    'role-candle': 'Kerze', 'role-raven': 'Rabe', 'role-lute': 'Laute'
  } },
  { title: 'Amtszeichen', badges }
];

const entries = badgePalettes.flatMap(({ title, badges }, palette) =>
  Object.entries(badges).map(([key, name]) => ({
    key, name, path: badgePath(key), palette, terms: (name + ' ' + title).toLocaleLowerCase('de')
  })));
const byPath = new Map(entries.map(entry => [entry.path, entry]));

export function badgeName(path) {
  return path ? byPath.get(path)?.name ?? 'Vorlage' : 'Keines';
}

function scope(count, individual) {
  if (count < 2) return '';
  return `<div class="badge-scope" role="radiogroup" aria-label="Rollenzeichen übernehmen für">
    <label><input type="radio" name="badgeScope" value="role" ${individual ? '' : 'checked'}> Alle ${e(count)} Posten der Rolle</label>
    <label><input type="radio" name="badgeScope" value="single" ${individual ? 'checked' : ''}> Nur dieser Posten</label>
  </div>`;
}

function catalog({ icon, title, count, individual }) {
  const palettes = badgePalettes.map(({ title, badges }, index) =>
    `<button type="button" data-palette="${index}">
      <img src="../../${badgePath(Object.keys(badges)[0])}" alt="">${e(title)}</button>`).join('');
  return `<header>
    <div><h2 id="badge-title">Rollenzeichen wählen</h2>
      <small>${e(title || 'Neue Rolle')} · ${e(badgeName(icon))}</small></div>
    <button type="button" data-close-catalog aria-label="Katalog schließen">×</button>
  </header>
  ${scope(count, individual)}
  <div class="badge-tools">
    <input type="search" aria-label="In allen Paletten suchen" placeholder="In allen Paletten suchen">
    <button type="button" data-badge="" aria-pressed="${!icon}">Keines</button>
  </div>
  <div class="badge-browser">
    <div class="badge-palettes" role="group" aria-label="Paletten">${palettes}</div>
    <div class="badge-results">
      <p role="status"></p>
      <div class="badge-grid" role="group" aria-label="Rollenzeichen"></div>
    </div>
  </div>`;
}

function renderChoices(dialog, { icon, palette }) {
  const search = dialog.querySelector('input[type=search]').value.trim().toLocaleLowerCase('de');
  const matches = entries.filter(entry => search ? entry.terms.includes(search) : entry.palette === palette);
  for (const button of dialog.querySelectorAll('[data-palette]')) {
    button.setAttribute('aria-pressed', String(!search && Number(button.dataset.palette) === palette));
  }
  const title = search ? 'Suchergebnis' : badgePalettes[palette].title;
  dialog.querySelector('[role=status]').textContent = matches.length
    ? title + ' · ' + matches.length + ' Zeichen' : 'Keine passenden Zeichen gefunden';
  const grid = dialog.querySelector('.badge-grid');
  grid.innerHTML = matches.map(({ key, name, path }) =>
    `<button type="button" data-badge="${key}" aria-pressed="${icon === path}">
      <img src="../../${path}" alt="" draggable="false">${e(name)}</button>`).join('');
  grid.scrollTop = 0;
}

// The role form can stay open underneath this dialog without losing any typed values.
export function mountBadgeCatalog(dialog) {
  let state;
  dialog.addEventListener('input', ({ target }) => {
    if (target.type === 'search') renderChoices(dialog, state);
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-close-catalog')) return dialog.close();
    const { palette, badge } = button.dataset;
    if (palette !== undefined) {
      state.palette = Number(palette);
      dialog.querySelector('input[type=search]').value = '';
      renderChoices(dialog, state);
    }
    if (badge !== undefined) {
      const single = dialog.querySelector('[name=badgeScope]:checked')?.value === 'single';
      const { onPick } = state;
      dialog.close();
      onPick(badge ? badgePath(badge) : '', single);
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    state = null;
    dialog.replaceChildren();
  });
  return function open({ icon = '', title, count = 0, individual = false, onPick }) {
    state = { icon, palette: byPath.get(icon)?.palette ?? 0, onPick };
    dialog.innerHTML = catalog({ icon, title, count, individual });
    renderChoices(dialog, state);
    dialog.showModal();
    dialog.querySelector('.badge-grid [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  };
}
