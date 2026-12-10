(function(){
  const runtime = window.KartoRuntime;
  let dragId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let dragStartX = null;
  let dragStartY = null;
  let dragElement = null;
  let dragFrame = null;
  let dragMoved = false;
  let dragClientStart = null;
  let tooltipHideTimer = null;
  const tooltipPicture = document.getElementById('pt-picture');
  const tooltipImage = tooltipPicture?.querySelector('img');
  tooltipImage?.addEventListener('error', () => { tooltipPicture.hidden = true; });
  const openPopovers = new Set();
  window.addEventListener('aleria:karto:popover-visibility', event => {
    const { id, open } = event.detail || {};
    if (!id) return;
    if (open) openPopovers.add(id); else openPopovers.delete(id);
    if (open) hideTooltip({ immediate: true });
  });
  // Ctrl/Cmd+click toggles pin membership here - session-only, not saved.
  // Bulk actions (Kategorie ändern / Löschen) act on whatever's in here,
  // see bulkSetCategory()/bulkDeleteSelected() below.
  let selection = new Set();

  function state(){
    return runtime.state();
  }

  function isDragging(){
    return !!dragId;
  }

  function visiblePins(){
    const activeFilter = runtime.activeFilter();
    return state().pins.filter(pin => {
      if(pin.secret && !runtime.isEditMode()) return false;
      if(activeFilter !== 'all' && pin.cat !== activeFilter) return false;
      return true;
    });
  }

  function renderPins(){
    const layer = runtime.pinLayer();
    const image = runtime.mapImageSize();
    layer.innerHTML = '';
    if(!image.width) return;

    // Drop selection entries for pins that no longer exist (bulk-deleted,
    // or an add got undone) so a stale id can't silently linger.
    const validIds = new Set(state().pins.map(pin => pin.id));
    let selectionChanged = false;
    selection.forEach(id => { if(!validIds.has(id)){ selection.delete(id); selectionChanged = true; } });

    const options = runtime.pinDisplayOptions();
    visiblePins().forEach(pin => {
      const element = document.createElement('div');
      element.className = 'pin' + (runtime.isEditMode() ? ' edit-mode' : '') + (pin.secret ? ' secret' : '') + (selection.has(pin.id) ? ' selected' : '');
      element.classList.toggle('show-on-raster-layer', pin.showOnRasterLayer === true);
      element.dataset.id = pin.id;
      element.style.left = (pin.x * image.width) + 'px';
      element.style.top = (pin.y * image.height) + 'px';

      if (pin.kind === 'text' && window.KartoPinLettering) {
        element.classList.add('pin-text');
        element.appendChild(window.KartoPinLettering.create(pin));
        attachPinEvents(element, pin);
        layer.appendChild(element);
        return;
      }

      const category = runtime.categoryForPin(pin);
      const color = category.color || '#8a6510';
      const iconUrl = pin.pinMarker || category.marker || '';
      const labelGap = Math.round(options.dotSize * .3);
      let labelOffset = labelGap;
      element.style.setProperty('--pin-bloom-size', Math.round(options.dotSize * 2.4) + 'px');

      let markerHtml;
      if(iconUrl){
        // Custom icon (from the Marker-Katalog, see assets/js/data/default-marker-catalog.js)
        // A pin can anchor a centered emblem or a transparent tip precisely.
        // Imported raster maps can still define their shared anchor.
        // Falls back to the plain dot if the image 404s.
        const size = Math.round(options.dotSize * 2.2 * (pin.pinMarkerScale || 1));
        const anchorY = [pin.pinMarkerAnchorY, options.markerAnchorY, 1]
          .find(anchor => Number.isFinite(anchor) && anchor >= 0 && anchor <= 1);
        element.style.setProperty('--pin-marker-anchor-y', `${anchorY * 100}%`);
        element.style.setProperty('--pin-marker-offset-y', `${-anchorY * 100}%`);
        labelOffset += Math.round(size * (1 - anchorY));
        markerHtml = `<img class="pin-marker-img" src="${runtime.esc(iconUrl)}" alt="" draggable="false" loading="lazy" decoding="async" width="${size}" height="${size}"/>`;
      } else {
        markerHtml = `<div class="pin-dot" style="width:${options.dotSize}px;height:${options.dotSize}px;background:${color};border-color:#fff;"></div>`;
      }

      element.innerHTML = `
        ${markerHtml}
        <div class="pin-label" style="font-size:${options.labelSize}px;top:calc(100% + ${labelOffset}px);">${runtime.esc(pin.title)}${pin.secret ? ' 🔒' : ''}</div>`;
      element.querySelector?.('.pin-marker-img')?.addEventListener('error', event => {
        const dot = document.createElement('div');
        dot.className = 'pin-dot';
        Object.assign(dot.style, { width: options.dotSize + 'px', height: options.dotSize + 'px', background: color });
        event.target.replaceWith(dot);
      }, { once: true });
      attachPinEvents(element, pin);
      layer.appendChild(element);
    });
    if(selectionChanged) updateBulkBar();
    window.dispatchEvent(new CustomEvent('aleria:karto:pins-rendered'));
  }

  function attachPinEvents(element, pin){
    let pinDownX = 0;
    let pinDownY = 0;
    element.addEventListener('dragstart', event => event.preventDefault());

    element.addEventListener('mouseenter', event => {
      if(runtime.isEditMode()) return;
      showTooltip(pin, event.clientX, event.clientY);
    });

    element.addEventListener('mousemove', event => {
      if(runtime.isEditMode()) return;
      moveTooltip(event.clientX, event.clientY);
    });

    element.addEventListener('mouseleave', hideTooltip);

    element.addEventListener('mousedown', event => {
      if(event.button !== 0) return;
      event.stopPropagation();
      pinDownX = event.clientX;
      pinDownY = event.clientY;
      if(!runtime.isEditMode()) return;
      event.preventDefault();

      dragId = pin.id;
      dragElement = element;
      dragMoved = false;
      dragClientStart = { x: event.clientX, y: event.clientY };
      dragStartX = pin.x;
      dragStartY = pin.y;
      const image = runtime.mapImageSize();
      const point = runtime.mapPointFromClient(event.clientX, event.clientY);
      dragOffsetX = point.x - pin.x * image.width;
      dragOffsetY = point.y - pin.y * image.height;
      element.classList.add('dragging');
    });

    element.addEventListener('mouseup', event => {
      if(event.button !== 0) return;
      event.stopPropagation();
      const distance = Math.hypot(event.clientX - pinDownX, event.clientY - pinDownY);
      const shouldOpen = distance < 5 && !dragMoved;
      if(isDragging()) stopDrag({save:true});
      if(shouldOpen){
        if(runtime.isEditMode() && (event.ctrlKey || event.metaKey)){
          toggleSelection(pin.id);
        } else if(window.KartoStampOverwrite?.isOverwriteActive()){
          window.KartoStampOverwrite.applyOverwrite(pin.id);
        } else {
          if(selection.size) clearSelection();
          runtime.openPin(pin.id, runtime.isEditMode() ? 'edit' : 'view');
        }
      }
    });
  }

  function moveDrag(clientX, clientY){
    if(!dragId) return false;
    const pin = state().pins.find(item => item.id === dragId);
    if(!pin){
      dragId = null;
      return false;
    }

    const image = runtime.mapImageSize();
    if(!image.width || !image.height) return false;
    const point = runtime.mapPointFromClient(clientX, clientY);
    if (!dragMoved && Math.hypot(clientX - dragClientStart.x, clientY - dragClientStart.y) < 5) return true;
    dragMoved = true;
    pin.x = Math.max(0, Math.min(1, (point.x - dragOffsetX) / image.width));
    pin.y = Math.max(0, Math.min(1, (point.y - dragOffsetY) / image.height));
    if (dragFrame === null) dragFrame = requestAnimationFrame(paintDrag);
    return true;
  }

  function paintDrag() {
    dragFrame = null;
    const pin = state().pins.find(item => item.id === dragId);
    if (!pin || !dragElement) return;
    const image = runtime.mapImageSize();
    dragElement.style.left = (pin.x * image.width) + 'px';
    dragElement.style.top = (pin.y * image.height) + 'px';
  }

  function stopDrag(options = {}){
    if(!dragId) return;
    if (dragFrame !== null) cancelAnimationFrame(dragFrame);
    dragFrame = null;
    const pin = state().pins.find(item => item.id === dragId);
    const changed = pin && dragStartX !== null && (pin.x !== dragStartX || pin.y !== dragStartY);
    if (changed) paintDrag();
    if(changed){
      const id = dragId, fromX = dragStartX, fromY = dragStartY;
      runtime.pushUndo('Pin verschoben: ' + pin.title, () => {
        const target = state().pins.find(item => item.id === id);
        if(target){ target.x = fromX; target.y = fromY; }
      });
    }
    dragId = null;
    dragStartX = null;
    dragStartY = null;
    dragElement?.classList.remove('dragging');
    dragElement = null;
    dragMoved = false;
    dragClientStart = null;
    if(options.save && changed) runtime.save();
  }

  // ═══════════════════════════════════════════
  // SELECTION & BULK ACTIONS (edit mode only - Ctrl/Cmd+click a pin to
  // add/remove it, bulk-bar handles the rest)
  // ═══════════════════════════════════════════
  function toggleSelection(id){
    if(selection.has(id)) selection.delete(id);
    else selection.add(id);
    renderSelection();
    updateBulkBar();
  }

  function clearSelection(){
    if(!selection.size) return;
    selection.clear();
    renderSelection();
    updateBulkBar();
  }

  function renderSelection(){
    for(const element of runtime.pinLayer().children){
      element.classList.toggle('selected', selection.has(element.dataset.id));
    }
  }

  function selectedPins(){
    return state().pins.filter(pin => selection.has(pin.id));
  }

  function updateBulkBar(){
    const bar = document.getElementById('bulk-bar');
    if(!bar) return;
    const count = selection.size;
    if(!count){ bar.style.display = 'none'; return; }
    // Topbar height varies (flex-wrap adds rows once edit-mode buttons
    // appear) - measure it fresh each time instead of a fixed offset, so
    // the bar never sits on top of the topbar's buttons.
    const topbar = document.getElementById('topbar');
    if(topbar) bar.style.top = (topbar.getBoundingClientRect().bottom + 8) + 'px';
    bar.style.display = 'flex';
    document.getElementById('bulk-count').textContent = count + (count === 1 ? ' Pin ausgewählt' : ' Pins ausgewählt');
    const select = document.getElementById('bulk-cat-sel');
    if(select){
      const esc = runtime.esc;
      select.innerHTML = '<option value="">Kategorie ändern…</option>' +
        state().cats.map(cat => `<option value="${esc(cat.id)}">${esc(cat.label)}</option>`).join('');
    }
  }

  function bulkSetCategory(catId){
    if(!selection.size || !catId) return;
    const pins = selectedPins();
    const before = pins.map(pin => ({id: pin.id, cat: pin.cat}));
    pins.forEach(pin => { pin.cat = catId; });
    runtime.pushUndo('Kategorie geändert (' + before.length + ' Pins)', () => {
      before.forEach(entry => {
        const pin = state().pins.find(item => item.id === entry.id);
        if(pin) pin.cat = entry.cat;
      });
    });
    renderPins();
    runtime.save();
    runtime.toast('Kategorie geändert: ' + before.length + ' Pins');
  }

  function bulkDeleteSelected(){
    const count = selection.size;
    if(!count) return;
    if(!confirm(count + (count === 1 ? ' Pin' : ' Pins') + ' wirklich löschen?')) return;
    const snapshot = [];
    state().pins.forEach((pin, index) => {
      if(selection.has(pin.id)) snapshot.push({pin: JSON.parse(JSON.stringify(pin)), index});
    });
    const removeIds = new Set(selection);
    const s = state();
    s.pins = s.pins.filter(pin => !removeIds.has(pin.id));
    runtime.pushUndo(count + (count === 1 ? ' Pin gelöscht' : ' Pins gelöscht'), () => {
      const target = state();
      snapshot.forEach(entry => {
        target.pins.splice(Math.min(entry.index, target.pins.length), 0, entry.pin);
      });
    });
    clearSelection();
    renderPins();
    runtime.save();
    runtime.toast(count + (count === 1 ? ' Pin gelöscht' : ' Pins gelöscht'));
  }

  function showTooltip(pin, clientX, clientY){
    if (openPopovers.size || document.getElementById('scroll-mo')?.classList.contains('open')) return;
    clearTimeout(tooltipHideTimer);
    const tooltip = document.getElementById('pin-tooltip');
    const category = runtime.categoryForPin(pin);
    const color = category.color || '#8a6510';
    const rgb = hexToRgb(color);

    document.getElementById('pt-title').textContent = pin.title + (pin.secret ? ' 🔒' : '');
    document.getElementById('pt-cat').innerHTML = `<span class="pt-cat" style="color:${color};border-color:${color}66;background:rgba(${rgb.r},${rgb.g},${rgb.b},.12);">
      <span style="width:6px;height:6px;border-radius:50%;background:${color};display:inline-block;flex-shrink:0;"></span>${runtime.esc(category.label)}
    </span>`;
    if (tooltipImage) {
      const local = window.KartoMapProfiles?.forMap(window.KARTO_SELECTED_MAP).id === 'place';
      const image = local && window.KartoPinCardData.localImage(pin, category);
      tooltipPicture.hidden = !image?.src;
      if (image?.src) {
        tooltipPicture.querySelector('figcaption').hidden = image.kind !== 'placeholder';
        tooltipImage.src = image.src;
      }
    }

    const plain = (pin.text || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/---/g, '').trim();
    const text = document.getElementById('pt-text');
    if(plain){
      text.innerHTML = runtime.formatText(pin.text);
      text.style.display = '';
    } else {
      text.style.display = 'none';
    }

    tooltip.classList.add('show');
    moveTooltip(clientX, clientY);
  }

  function moveTooltip(clientX, clientY){
    const tooltip = document.getElementById('pin-tooltip');
    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    const margin = 14;
    let x = clientX + margin;
    let y = clientY - height / 2;
    if(x + width > window.innerWidth - 8) x = clientX - width - margin;
    if(y < 8) y = 8;
    if(y + height > window.innerHeight - 8) y = window.innerHeight - height - 8;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  }

  function hideTooltip({ immediate = false } = {}){
    clearTimeout(tooltipHideTimer);
    if (immediate) { document.getElementById('pin-tooltip').classList.remove('show'); return; }
    tooltipHideTimer = setTimeout(() => {
      document.getElementById('pin-tooltip').classList.remove('show');
    }, 80);
  }

  function hexToRgb(hex){
    const clean = (hex || '#8a6510').replace('#', '');
    const normalized = clean.length === 3
      ? clean.split('').map(char => char + char).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    return {
      r: Number.isNaN(r) ? 138 : r,
      g: Number.isNaN(g) ? 101 : g,
      b: Number.isNaN(b) ? 16 : b,
    };
  }

  window.KartoPinRenderer = {
    renderPins,
    isDragging,
    moveDrag,
    stopDrag,
    hideTooltip,
    toggleSelection,
    clearSelection,
    selectedPins,
    bulkSetCategory,
    bulkDeleteSelected,
  };
  window.addEventListener('blur', () => stopDrag({ save: true }));
  document.addEventListener('mousemove', event => {
    if (isDragging()) moveDrag(event.clientX, event.clientY);
  });
  document.addEventListener('mouseup', event => {
    if (event.button === 0) stopDrag({ save: true });
  });
})();
