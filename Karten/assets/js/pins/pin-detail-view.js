(function(){
  const runtime = window.KartoRuntime;
  let openPinId;

  function state(){
    return runtime.state();
  }

  function open(pinId){
    const pin = state().pins.find(item => item.id === pinId);
    if(!pin) return;
    window.KartoPinRenderer?.hideTooltip({ immediate: true });
    renderScrollView(pin);
    document.getElementById('scroll-mo').classList.add('open');
    document.getElementById('scroll-content').scrollTop = 0;
  }

  function close(){
    document.getElementById('scroll-mo').classList.remove('open');
    openPinId = undefined;
  }

  function renderScrollView(pin){
    openPinId = pin.id;
    const content = document.getElementById('scroll-content');
    const actions = document.getElementById('scroll-actions');
    const esc = runtime.esc;
    content.innerHTML = window.KartoPinCard.render(pin, { titleId: 'pin-detail-title' });
    window.KartoPinCardFamilies.bind(content, pin);

    actions.innerHTML = `
      ${runtime.isEditMode()
        ? `<button class="s-btn s-del" data-action="delete-pin" data-pin-id="${esc(pin.id)}">Löschen</button>
          <button class="s-btn" data-action="close-scroll-and-start-stamp" data-pin-id="${esc(pin.id)}">Stempeln</button>
          <button class="s-btn s-edit" data-action="edit-pin-from-scroll" data-pin-id="${esc(pin.id)}">✎ Bearbeiten</button>`
        : ''}
      <button class="s-btn s-cancel" data-action="close-scroll">Schließen</button>`;
  }

  window.addEventListener('aleria:karto:territory-context-ready', () => {
    if (openPinId && document.getElementById('scroll-mo').classList.contains('open')) {
      const pin = state().pins.find(item => item.id === openPinId);
      if (pin) renderScrollView(pin);
    }
  });

  window.KartoPinDetailView = {
    open,
    close,
    renderScrollView,
  };
})();
