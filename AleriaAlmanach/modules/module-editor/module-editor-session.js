function buildModuleSessionGuestFields(source) {
  if (!source?.length) return '';
  const guests = sanitizeModuleSessionGuests(source);
  if (!guests.length) return '';
  return `<details>
    <summary>Gäste dieser Szene (${guests.length})</summary>
    <p>Diese Vorlagen füllen die manuelle Eingabe aus. Zum Entfernen den Namen leeren.</p>
    ${guests.map(guest => `<div class="module-editor-grid me-page-session-guest">
      <label class="module-editor-field">Name
        <input type="text" class="me-guest-name" maxlength="60" value="${escapeHtml(guest.name)}">
      </label>
      <label class="module-editor-field">Rolle
        <input type="text" class="me-guest-role" maxlength="80" value="${escapeHtml(guest.role)}">
      </label>
      <label class="module-editor-field">Porträt
        <input type="text" class="me-guest-portrait" value="${escapeHtml(guest.portrait)}">
      </label>
    </div>`).join('')}
  </details>`;
}

function buildSessionModuleEditorFields(page) {
  return `
      <div class="module-page-type-block${inferModulePageType(page) === 'session' ? ' visible' : ''}" data-page-type="session">
        <div class="module-editor-grid single">
          <div class="module-editor-field">
            <span>Persönliche Ansicht</span>
            <div>${window.AleriaCommentBubbles?.renderControl() || ''}</div>
          </div>
          <div class="module-editor-field">
            <label>Introtext</label>
            ${buildTextFormatToolbar()}
            <textarea class="me-page-session-intro">${escapeHtml(page?.sessionIntro || '')}</textarea>
          </div>
          ${page?.imageTabs?.length || page?.imageTabLabel ? buildModuleImageTabsEditor(page) : ''}
          <div class="module-editor-field">
            <label>Hinweis im Eingabebalken</label>
            <input type="text" class="me-page-session-hint" value="${escapeHtml(page?.sessionHint || '')}">
          </div>
          <div class="module-editor-field">
            <label>Ort</label>
            <input type="text" class="me-page-session-location" value="${escapeHtml(page?.sessionLocation || '')}" placeholder="Llysfaen · Ratssaal">
          </div>
          <div class="module-editor-field">
            ${buildAleriaDateField('Aleria-Datum der Szene', 'me-page-session-aleriaDate', page?.sessionDateAleria)}
          </div>
          <div class="module-editor-field">
            <label>Aktuelle Phase</label>
            <input type="text" class="me-page-session-phase" value="${escapeHtml(page?.sessionPhase || '')}" placeholder="Anhörung des ersten Bittstellers">
          </div>
          <div class="module-editor-field">
            <label>Anwesende Figuren</label>
            <input type="text" class="me-page-session-participants" value="${escapeHtml(normalizeSessionStatusParticipants(page?.sessionParticipants).join(', '))}" placeholder="Guinevere, Gawain, Fenrir">
          </div>
          ${buildModuleSessionGuestFields(page?.sessionGuests)}
          <div class="module-editor-field">
            <label>Szenenstatus</label>
            <select class="me-page-session-status">
              <option value="active"${page?.sessionStatus !== 'paused' && page?.sessionStatus !== 'ended' ? ' selected' : ''}>Aktiv</option>
              <option value="paused"${page?.sessionStatus === 'paused' ? ' selected' : ''}>Pausiert</option>
              <option value="ended"${page?.sessionStatus === 'ended' ? ' selected' : ''}>Beendet</option>
            </select>
          </div>
          <div class="module-editor-field">
            <label>Leertitel</label>
            <input type="text" class="me-page-session-empty-title" value="${escapeHtml(page?.sessionEmptyTitle || '')}">
          </div>
          <div class="module-editor-field">
            <label>Leertext</label>
            ${buildTextFormatToolbar()}
            <textarea class="me-page-session-empty-text small">${escapeHtml(page?.sessionEmptyText || '')}</textarea>
          </div>
        </div>
      </div>`;
}

function collectSessionModuleEditorPage(card, page) {
  page.sessionPage = true;
  if (card.querySelector('.module-image-tabs')) collectModuleImageTabs(card, page);
  page.sessionIntro = getTrimmedFormValue(card, '.me-page-session-intro');
  page.sessionHint = getTrimmedFormValue(card, '.me-page-session-hint');
  page.sessionLocation = getTrimmedFormValue(card, '.me-page-session-location');
  page.sessionDateAleria = collectAleriaDateFromBlock(card, 'me-page-session-aleriaDate');
  page.sessionPhase = getTrimmedFormValue(card, '.me-page-session-phase');
  page.sessionParticipants = normalizeSessionStatusParticipants(getTrimmedFormValue(card, '.me-page-session-participants'));
  if (card.querySelector('.me-page-session-guest')) {
    const guests = sanitizeModuleSessionGuests(Array.from(card.querySelectorAll('.me-page-session-guest'), row => ({
      name: getTrimmedFormValue(row, '.me-guest-name'),
      role: getTrimmedFormValue(row, '.me-guest-role'),
      portrait: getTrimmedFormValue(row, '.me-guest-portrait')
    })));
    if (guests.length) page.sessionGuests = guests;
    else delete page.sessionGuests;
  }
  page.sessionStatus = getTrimmedFormValue(card, '.me-page-session-status') || 'active';
  page.sessionEmptyTitle = getTrimmedFormValue(card, '.me-page-session-empty-title');
  page.sessionEmptyText = getTrimmedFormValue(card, '.me-page-session-empty-text');
  return page;
}
