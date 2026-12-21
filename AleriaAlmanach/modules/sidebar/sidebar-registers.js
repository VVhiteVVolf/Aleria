const ALMANACH_LEFT_REGISTER_ITEMS = [
  {
    key: 'bestiarium',
    label: 'Bestiarium',
    note: 'Wesen, Bildtafeln und Überlieferungen',
    icon: 'Bestiarium-register.webp',
    href: '../Bestiarium/index.html'
  },
  {
    key: 'charaktere',
    label: 'Charaktere',
    note: 'Personenregister und Rollenprofile',
    icon: 'Charaktere.png',
    archiveTab: 'Charaktere'
  },
  {
    key: 'vorbereitungen',
    label: 'Vorbereitungen',
    note: 'Entwürfe, Spielregeln, Partnerwahl und Länder',
    icon: 'Vorbereitungen-v2.webp',
    href: '../Vorschau/index.html'
  },
  {
    key: 'kreaturen',
    label: 'Kreaturen',
    note: 'Monster, NSCs und Gegner-Vorlagen',
    icon: 'Kreaturen.png',
    archiveTab: 'Kreaturen'
  },
  { key: 'ereignisse', label: 'Ereignisse', icon: 'Ereignisse.png', note: 'Kriege, Bündnisse und die Chronik Alerias', href: '../Ereignisse/index.html' },
  { key: 'fraktionen', label: 'Fraktionen', note: 'Gilden, Orden, Organisationen und Kulte', icon: 'Fraktionen.svg?v=20260913-pergament-v1', href: '../Fraktionen/index.html' },
  { key: 'kalender', label: 'Kalender', icon: 'Kalender.png', note: 'Festtage, Termine und Zusammenkünfte', href: './kalender.html' },
  { key: 'quests', label: 'Quests & Abenteuer', icon: 'Quests.svg', note: 'Aufträge, Gruppen und das Abenteuerjournal', href: './quests.html' },
  { key: 'klassen', label: 'Klassen', note: 'Basisklassen und kulturelle Pfade', icon: 'Klassen.png', href: '../Klassenordner/Klassenseite.html' },
  { key: 'kontinente', label: 'Kontinente', note: 'Weltkarte und Reiche', icon: 'Kontinente.png', href: '../Kontinente/index.html' },
  { key: 'krieger-ruestungen', label: 'Krieger & Rüstungen', note: 'Illustrationen und Hausrüstungen', icon: 'Weltpfade/krieger-ruestungen.png', href: '../Gallerien/krieger/index.html' },
  { key: 'markt', label: 'Markt', note: 'Items und Güter', icon: 'Markt.png', action: 'open-item-database' },
  { key: 'charakterbogen-archiv', label: 'Charakterbogen Archiv', note: 'Traits, Zauber, Klassen & mehr', icon: 'Charakterbogen Archiv.png', action: 'open-character-archive' },
  { key: 'religion', label: 'Religion', note: 'Glaubenswelten, Gottheiten und Überlieferungen', icon: 'Religion.png', href: '../Religionen/index.html' },
  { key: 'stammbaeume', label: 'Stammbäume', note: 'Familienregister der Häuser', icon: 'Stammbäume.png', href: '../Stammbäume/register.html' },
  { key: 'sternzeichen', label: 'Sternzeichen', icon: 'Sternzeichen.png', note: 'Astrologie, Himmelszeichen und ihre Schatten', href: '../Astrologie/index.html' },
  { key: 'zauber', label: 'Magie', icon: 'Zauber.png', note: 'Schulen, Druidenkunst und göttliche Bindungen', href: '../Magie/index.html' },
  { key: 'zeitstrahl', label: 'Zeitstrahl', icon: 'Zeitstrahl.png', note: 'Die Chronik in zeitlicher Reihenfolge', href: '../Ereignisse/index.html?order=oldest#verzeichnis' }
];

function buildAlmanachLeftRegisterContent(item, iconSrc) {
  return `<img src="${escapeHtml(archiveThumbnailUrl(iconSrc))}" alt="" loading="lazy" decoding="async">
    <span class="almanach-left-register-copy">
      <strong>${escapeHtml(item.label)}</strong>
      <small>${escapeHtml(item.note || 'Noch nicht verknüpft')}</small>
    </span>`;
}

function buildAlmanachLeftRegisterItem(item) {
  const iconSrc = `../IconOrdner/ReiterIcons/${item.icon}`;
  const content = buildAlmanachLeftRegisterContent(item, iconSrc);
  if (item.href) {
    return `<a class="almanach-left-register active" href="${escapeHtml(item.href)}" title="${escapeHtml(item.label)} öffnen" data-register-key="${escapeHtml(item.key)}">
    ${content}
  </a>`;
  }

  let actionAttrs = 'aria-disabled="true" tabindex="-1" title="Noch nicht verknüpft"';
  if (item.archiveTab) {
    actionAttrs = `data-archive-action="switch-tab" data-tab="${escapeHtml(item.archiveTab)}" data-archive-register-tab="${escapeHtml(item.archiveTab)}" title="${escapeHtml(item.label)} öffnen"`;
  } else if (item.action === 'open-item-database') {
    actionAttrs = 'data-item-db-action="open" title="Items und Güter öffnen"';
  } else if (item.action === 'open-character-archive') {
    actionAttrs = 'data-character-archive-action="open" title="Charakterbogen Archiv öffnen"';
  }
  const isInteractive = !!(item.action || item.archiveTab);
  return `<button class="almanach-left-register${isInteractive ? ' active' : ''}" type="button" ${actionAttrs} data-register-key="${escapeHtml(item.key)}">
    ${content}
  </button>`;
}

function renderAlmanachLeftSidebar() {
  const disclosure = document.querySelector('[data-almanach-register-disclosure]');
  if (!disclosure) return;
  const list = disclosure.querySelector('[data-almanach-left-registers]');
  const summary = disclosure.querySelector('summary');
  const compact = window.matchMedia('(max-width: 1100px)');

  list.innerHTML = ALMANACH_LEFT_REGISTER_ITEMS.map(buildAlmanachLeftRegisterItem).join('');

  function updateLayout({ matches }) {
    if (matches && list.contains(document.activeElement)) summary.focus();
    disclosure.open = !matches;
  }

  updateLayout(compact);
  compact.addEventListener('change', updateLayout);
  list.addEventListener('click', event => {
    if (compact.matches && event.target.closest('[data-archive-register-tab]')) {
      summary.focus();
      disclosure.open = false;
    }
  });
}

renderAlmanachLeftSidebar();
