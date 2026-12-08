export function createBarbasHelpView(documentRef) {
  const panel = documentRef.createElement('section');
  panel.id = 'barbas-help';
  panel.className = 'barbas-help';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('aria-label', 'Barbas’ Hilfe');
  panel.setAttribute('aria-describedby', 'barbas-help-message');
  if (typeof panel.showPopover === 'function') panel.setAttribute('popover', 'manual');
  panel.innerHTML = `
    <span class="barbas-help__sprite" aria-hidden="true"></span>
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
  const actions = panel.querySelector('.barbas-help__actions');
  const voice = panel.querySelector('[data-barbas-action="voice"]');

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

  function show(anchor) {
    const owner = anchor.closest('dialog[open], .toolbar') || documentRef.body;
    if (panel.parentElement !== owner) {
      hide();
      owner.append(panel);
    }
    panel.hidden = false;
    if (panel.hasAttribute('popover') && !panel.matches(':popover-open')) panel.showPopover();
    position(anchor);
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
  }

  return { panel, hide, show, position, setLine, setPhase };
}
