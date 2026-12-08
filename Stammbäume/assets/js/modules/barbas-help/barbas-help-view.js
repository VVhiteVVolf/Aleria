export function createBarbasHelpView(documentRef) {
  const panel = documentRef.createElement('section');
  panel.id = 'barbas-help';
  panel.className = 'barbas-help';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('aria-label', 'Barbas’ Hilfe');
  if (typeof panel.showPopover === 'function') panel.setAttribute('popover', 'manual');
  panel.innerHTML = `
    <span class="barbas-help__sprite" aria-hidden="true"></span>
    <button class="barbas-help__parked-dismiss" type="button" data-barbas-action="dismiss" aria-label="Barbas wegschicken" hidden><span aria-hidden="true">×</span></button>
    <div class="barbas-help__bubble">
      <strong class="barbas-help__name">Barbas</strong>
      <p class="barbas-help__message" id="barbas-help-message" aria-live="polite" aria-atomic="true"></p>
      <div class="barbas-help__actions">
        <button class="barbas-help__button" type="button" data-barbas-action="voice" aria-pressed="false" hidden>Stimme</button>
        <button class="barbas-help__button" type="button" data-barbas-action="dismiss">Wegschicken</button>
      </div>
    </div>
    <div class="barbas-help__confetti" aria-hidden="true">${'<i></i>'.repeat(12)}</div>`;
  const message = panel.querySelector('.barbas-help__message');
  const sprite = panel.querySelector('.barbas-help__sprite');
  const actions = panel.querySelector('.barbas-help__actions');
  const voice = panel.querySelector('[data-barbas-action="voice"]');
  const parkedDismiss = panel.querySelector('.barbas-help__parked-dismiss');

  function position(anchor) {
    const bounds = anchor.getBoundingClientRect();
    const viewport = documentRef.documentElement;
    const margin = 10;
    const gap = 6;
    const above = bounds.top - panel.offsetHeight - gap;
    const top = above >= margin ? above : bounds.bottom + gap;
    const left = bounds.left + bounds.width / 2 - 42;
    panel.style.top = `${Math.max(margin, Math.min(top, viewport.clientHeight - panel.offsetHeight - margin))}px`;
    panel.style.left = `${Math.max(margin, Math.min(left, viewport.clientWidth - panel.offsetWidth - margin))}px`;
  }

  function hide() {
    if (panel.hasAttribute('popover') && panel.matches(':popover-open')) panel.hidePopover();
    panel.hidden = true;
  }

  function showIn(owner) {
    if (panel.parentElement !== owner) {
      hide();
      owner.append(panel);
    }
    panel.hidden = false;
    if (panel.hasAttribute('popover') && !panel.matches(':popover-open')) panel.showPopover();
  }

  function show(anchor) {
    showIn(anchor.closest('dialog[open], .toolbar') || documentRef.body);
    position(anchor);
  }

  function corner() {
    const inset = 14;
    const viewport = documentRef.documentElement;
    const footer = documentRef.querySelector('.app-footer');
    const footerTop = footer?.getClientRects().length ? footer.getBoundingClientRect().top : viewport.clientHeight;
    const bottom = footerTop > panel.offsetHeight + inset
      ? Math.min(viewport.clientHeight, footerTop) : viewport.clientHeight;
    return {
      left: inset,
      top: Math.max(inset, bottom - panel.offsetHeight - inset)
    };
  }

  function retreat() {
    const from = sprite.getBoundingClientRect();
    setPhase('retreat');
    const destination = corner();
    panel.style.left = `${from.left}px`;
    panel.style.top = `${from.top}px`;
    panel.style.setProperty('--retreat-x', `${destination.left - from.left}px`);
    panel.style.setProperty('--retreat-y', `${destination.top - from.top}px`);
    panel.dataset.pose = destination.left < from.left ? 'run-left' : 'run-right';
  }

  function park() {
    setPhase('parked');
    panel.dataset.pose = 'offended';
    const activeDialog = documentRef.activeElement?.closest('dialog[open]');
    const currentDialog = panel.closest('dialog[open]');
    const openDialog = documentRef.querySelector('dialog[open]');
    showIn(activeDialog || currentDialog || openDialog || documentRef.body);
    const destination = corner();
    panel.style.left = `${destination.left}px`;
    panel.style.top = `${destination.top}px`;
  }

  function setLine(line, { canSpeak, voiceEnabled }) {
    panel.dataset.pose = line.pose;
    message.textContent = line.text;
    voice.hidden = !canSpeak;
    voice.setAttribute('aria-pressed', String(voiceEnabled));
  }

  function setPhase(phase) {
    panel.dataset.phase = phase;
    actions.hidden = phase !== 'help';
    parkedDismiss.hidden = phase !== 'parked';
    if (phase === 'help' || phase === 'complaint') panel.setAttribute('aria-describedby', message.id);
    else panel.removeAttribute('aria-describedby');
    if (phase !== 'poof') panel.toggleAttribute('data-compact', phase === 'retreat' || phase === 'parked');
  }

  return { panel, hide, show, position, retreat, park, setLine, setPhase };
}
