(function(){
  'use strict';

  let activeZettelId = null;

  function rt(){ return window.TafelRuntime; }
  function state(){ return rt().state(); }
  function esc(value){ return rt().esc(value); }
  function rich(){ return window.TafelZettelRichText; }
  function currentZettel(){
    return state().zettel.find(z => z.id === activeZettelId);
  }
  function renderBoard(){
    rt().renderZettel();
  }
  function save(){
    rt().save();
  }
  function preview(){
    rt().renderEditorPreview();
  }
  function typeById(id){
    return window.TafelZettelConfig.typeById(id);
  }

  function richTextEditor(id, inputAction, attrs, value){
    return `${rich().toolbar(id)}
      <div id="${esc(id)}" class="zettel-rich-editor" contenteditable="true" data-input-action="${inputAction}" ${attrs}>
        ${rich().editorHtml(value || '')}
      </div>`;
  }

  function option(value, label, selected){
    return `<option value="${esc(value)}" ${String(selected || '') === value ? 'selected' : ''}>${esc(label)}</option>`;
  }

  function mediaFields(z){
    const picker = window.TafelNoticeMediaPicker;
    return `<details class="notice-media-section" open><summary>Bilder & Zeichen</summary>
      <div class="notice-media-fields">
        ${picker.field(z, 'bild', 'Illustration / Titelbild')}
        ${z.typ !== 'steckbrief' ? picker.field(z, 'portrait', 'Portrait / Motiv') : ''}
        ${picker.field(z, 'verfasser', 'Verfasser / Auftraggeber')}
        ${picker.field(z, 'emblem', 'Emblem')}
        ${window.TafelNoticeSeals.editor(z)}
        ${picker.field(z, 'siegel', 'Wachssiegel')}
        ${picker.field(z, 'unterschrift', 'Unterschrift')}
      </div>
    </details>`;
  }

  function openMedia(element){
    const z = currentZettel();
    if(!z) return;
    const index = element.dataset.personIndex;
    const source = index === undefined ? z : z.personen?.[Number(index)];
    const field = element.dataset.mediaField;
    if(!source || !['bild','portrait','verfasser','emblem','siegel','unterschrift'].includes(field)) return;
    window.TafelNoticeMediaPicker.open({value:source[field], onSelect:item => {
      if(currentZettel() !== z) return;
      window.TafelNoticeMediaModel.apply(source, field, item);
      if(item?.kind === 'character') {
        if(field === 'verfasser' && !z.verfasserName) z.verfasserName = item.name;
        if(index !== undefined && !source.title) source.title = item.name;
      }
      renderZettelSidebarEdit(z);
      renderBoard();
      save();
    }});
  }

  function zettelImageControls(z){
    return `<div class="zettel-image-controls">
      <label class="lml">Bildformat</label>
      <div class="zettel-control-grid">
        <select class="e-sel" data-input-action="zettel-field" data-field="imageFit">
          ${option('cover', 'Füllen / croppen', z.imageFit || 'cover')}
          ${option('contain', 'Einpassen', z.imageFit || 'cover')}
        </select>
        <select class="e-sel" data-input-action="zettel-field" data-field="imagePosition">
          ${option('top', 'Oben croppen', z.imagePosition || 'center')}
          ${option('center', 'Mitte', z.imagePosition || 'center')}
          ${option('bottom', 'Unten croppen', z.imagePosition || 'center')}
        </select>
      </div>
    </div>`;
  }

  function personImageControls(personIndex, person){
    return `<div class="zettel-image-controls">
      <label class="lml">Portraitformat</label>
      <div class="zettel-control-grid">
        <select class="e-sel" data-input-action="person-field" data-person-index="${personIndex}" data-field="imageFit">
          ${option('cover', 'Füllen / croppen', person.imageFit || 'cover')}
          ${option('contain', 'Einpassen', person.imageFit || 'cover')}
        </select>
        <select class="e-sel" data-input-action="person-field" data-person-index="${personIndex}" data-field="imagePosition">
          ${option('top', 'Oben croppen', person.imagePosition || 'center')}
          ${option('center', 'Mitte', person.imagePosition || 'center')}
          ${option('bottom', 'Unten croppen', person.imagePosition || 'center')}
        </select>
      </div>
    </div>`;
  }

  function openZettelSidebar(id){
    if(!rt().canEditZettel()){
      rt().toast('Zettel koennen nur in der Tafel-Ansicht bearbeitet werden');
      return;
    }
    const z = state().zettel.find(x => x.id === id);
    if(!z) return;
    activeZettelId = id;
    document.getElementById('sidebar').classList.add('open');
    renderZettelSidebarEdit(z);
  }

  function renderZettelSidebarEdit(z){
    const tdef = typeById(z.typ) || typeById('notiz');
    const portraitWidth = window.TafelZettelConfig.portraitWidth(z);
    const readerWidth = window.TafelZettelConfig.readerWidth(z, state().cardWidth);
    if(z.typ === 'steckbrief' && !z.personen?.length){
      z.personen = [{portrait:z.portrait || '', title:z.title, untertitel:z.untertitel, text:z.text, table:(z.table || []).map(row => ({...row})), media:z.media?.portrait ? {portrait:{...z.media.portrait}} : {}}];
    }
    const brd = window.ZETTEL_BORDER[z.typ] || '#c8a040';
    const tblRows = (z.table || []).map((r, i) => {
      const isSt = r.type === 'stars';
      const rewardManaged = Array.isArray(z.rewards) && /^(belohnung|kopfgeld|entlohnung|preisgeld)$/i.test(r.k);
      const sv = parseInt(r.v, 10) || 0;
      const valEl = isSt
        ? `<div class="star-pick" id="gsp-${i}">${[1,2,3,4,5].map(n => `<span class="${n <= sv ? 'on' : ''}" data-action="zettel-star-set" data-mouseover-action="zettel-star-hover" data-mouseout-action="zettel-star-out" data-row-index="${i}" data-value="${n}">${n <= sv ? '\u2605' : '\u2606'}</span>`).join('')}</div>`
        : `<input class="tv" value="${esc(r.v)}" placeholder="Wert\u2026" ${rewardManaged ? 'readonly title="Über Geld & Gegenstände als Belohnung ändern"' : ''} data-input-action="zettel-table-value" data-row-index="${i}"/>`;
      return `<div class="tbl-row">
    <input class="tk" value="${esc(r.k)}" placeholder="Feld\u2026" data-input-action="zettel-table-key" data-row-index="${i}"/>
    ${valEl}
    <button class="del-row" data-action="zettel-table-delete" data-row-index="${i}">\u2715</button></div>`;
    }).join('');
    const artikelHTML = z.typ === 'zeitung' ? `
  <div class="lsb-sec-ttl" style="margin:.6rem 0 .3rem;">Artikel (max. 6 Seiten)</div>
  ${(z.artikel || []).map((a, i) => `<div style="border:1px solid var(--border2);border-radius:3px;padding:.5rem;margin-bottom:.35rem;">
    <label class="lml">Überschrift ${i + 1}</label>
    <input class="e-inp" value="${esc(a.titel || '')}" placeholder="Überschrift..." data-input-action="zettel-article-field" data-article-index="${i}" data-field="titel"/>
    <label class="lml" style="margin-top:.3rem;">Text</label>
    ${richTextEditor(`zettel-article-${i}-text`, 'zettel-article-rich-field', `data-article-index="${i}" data-field="text"`, a.text || '')}
    ${i > 0 ? `<button class="s-btn s-cancel" style="padding:1px 8px;font-size:.7rem;margin-top:.2rem;" data-action="zettel-article-remove" data-article-index="${i}">✕ Entfernen</button>` : ''}
  </div>`).join('')}
  ${(z.artikel || []).length < 6 ? `<button class="s-btn" style="width:100%;padding:4px;margin-bottom:.4rem;" data-action="zettel-article-add">＋ Artikel</button>` : ''}
  ` : '';

    document.getElementById('sidebar').innerHTML = `
  <div id="sb-header">
    <span style="font-size:18px;">${tdef.icon}</span>
    <span style="font-family:'Cinzel',serif;font-size:.78rem;letter-spacing:.05em;color:${brd};text-transform:uppercase;flex:1;">${tdef.label}</span>
    <button class="s-btn s-cancel" data-action="close-sidebar">✕</button>
  </div>
  <div id="sb-body">
    <div class="e-group"><label class="lml">Titel</label>
      <input class="e-inp" value="${esc(z.title || '')}" placeholder="${tdef.label}…" data-input-action="zettel-field" data-field="title"/></div>
    <div class="e-group"><label class="lml">Untertitel</label>
      <input class="e-inp" value="${esc(z.untertitel || '')}" placeholder="Zusatz, Datum…" data-input-action="zettel-field" data-field="untertitel"/></div>
    <div class="e-group"><label class="lml">Stand des Anschlags</label>
      <select class="e-sel" data-input-action="zettel-field" data-field="publicationStatus">${option('open', 'Offen', z.publicationStatus || 'open')}${option('filled', 'Angenommen · ausgegraut', z.publicationStatus)}</select></div>
    <div class="e-group" data-notice-date-editor></div>
    ${window.TafelNoticeTypography.controls(z)}
    ${window.TafelNoticeStackEditor.render(z)}
    ${mediaFields(z)}
    ${['vermisst','steckbrief','gedenken'].includes(z.typ) ? `<div class="zettel-layout-controls"><label class="lml">Porträtbreite</label><div class="zettel-range-row"><input type="range" min="120" max="320" step="10" value="${portraitWidth}" data-input-action="zettel-field" data-field="sideWidth"><span>${portraitWidth}px</span></div></div>` : ''}
    <div class="e-group"><label class="lml">Verfasser / Unterschrift</label>
      <input class="e-inp" value="${esc(z.verfasserName || '')}" placeholder="Name des Verfassers" data-input-action="zettel-field" data-field="verfasserName"/></div>
    ${z.typ === 'zeitung' ? `<div class="e-group"><label class="lml">Verlags-Name / Zeitungstitel</label>
      <input class="e-inp" value="${esc(z.verlag || '')}" placeholder="Der Stadtbote" data-input-action="zettel-field" data-field="verlag"/></div>
    <div class="e-group"><label class="lml">Ausgaben-Datum</label>
      <input class="e-inp" value="${esc(z.datum || '')}" placeholder="3. Herbstmond 1423" data-input-action="zettel-field" data-field="datum"/></div>` : ''}
    ${zettelImageControls(z)}
    ${z.typ !== 'zeitung' ? `<div class="e-group"><label class="lml">Text</label>
      ${richTextEditor('zettel-main-text', 'zettel-rich-field', 'data-field="text"', z.text || '')}</div>` : ''}
    ${artikelHTML}
    ${z.typ !== 'steckbrief' ? `
    <div class="lsb-sec-ttl" style="margin:.6rem 0 .3rem;">Infotabelle</div>
    <div id="ze-table-rows">${tblRows}</div>
    <div style="display:flex;gap:.3rem;"><button class="add-row" style="flex:1;" data-action="zettel-table-add">＋ Zeile</button><button class="add-row" style="flex:1;border-style:solid;opacity:.8;" data-action="zettel-star-add">☆ Sternzeile</button></div>
    ` : ''}
    ${z.typ === 'steckbrief' || tdef.personTable ? `
    <div class="lsb-sec-ttl" style="margin:.8rem 0 .3rem;border-top:1px solid var(--border2);padding-top:.6rem;">${z.typ === 'gedenken' ? 'Im Gedenken genannte Personen' : 'Gesuchte Personen'}</div>
    <div id="sb-personen-list">${renderPersonenList(z)}</div>
    <button class="add-row" style="margin-bottom:.5rem;" data-action="person-add">＋ Person hinzufügen</button>
    ` : ''}
    ${window.TafelNoticeRewards.editor(z)}
    <div class="e-group" style="display:flex;align-items:center;gap:.5rem;margin-top:.5rem;">
      <input type="checkbox" id="ze-secret" ${z.secret ? 'checked' : ''} data-input-action="zettel-field" data-field="secret"/>
      <label for="ze-secret" class="lml" style="margin:0;cursor:pointer;">🔒 Geheim</label>
    </div>
  </div>
  <div id="sb-footer">
    <div style="width:100%;display:flex;align-items:center;gap:.5rem;padding:.3rem .1rem .4rem;border-bottom:1px solid var(--border2);margin-bottom:.15rem;">
      <span style="font-family:'Cinzel',serif;font-size:.6rem;color:#5a3a08;white-space:nowrap;">↔ Detailansicht</span>
      <input type="range" id="card-w-slider-z" min="500" max="1600" step="20" value="${readerWidth}"
        style="flex:1;accent-color:var(--gold);cursor:pointer;"
        data-input-action="zettel-card-width" data-zettel-id="${z.id}"/>
      <span id="card-w-val-z" style="font-family:'Cinzel',serif;font-size:.6rem;color:#5a3a08;min-width:36px;">${readerWidth}px</span>
    </div>
    <button class="s-btn s-save" data-action="zettel-save-close">✓ Speichern</button>
    <button class="s-btn s-cancel" data-action="close-sidebar">Schließen</button>
    <button class="s-btn" style="margin-left:auto;color:var(--red);border-color:var(--red);" data-action="zettel-delete" data-zettel-id="${z.id}">🗑</button>
  </div>`;
    rt().openEditorShell('zettel', z.id);
    window.TafelNoticeTimeline?.mountEditor(document.querySelector('#sidebar [data-notice-date-editor]'), z);
    window.TafelNoticeTypography.updateSample(document.querySelector('#sidebar [data-notice-font-sample]'), z);
  }

  function zettelField(k, v){
    const z = currentZettel();
    if(!z) return;
    z[k] = v;
    if(k === 'sideWidth'){
      const slider = document.querySelector('[data-input-action="zettel-field"][data-field="sideWidth"]');
      const label = slider?.closest('.zettel-range-row')?.querySelector('span');
      if(label) label.textContent = `${v}px`;
    }
    renderBoard();
    preview();
    save();
  }
  function zettelRichField(k, html){
    const z = currentZettel();
    if(!z) return;
    z[k] = rich().sanitizeHtml(html || '');
    renderBoard();
    preview();
    save();
  }
  function zettelTableK(i, v){ const z = currentZettel(); if(z && z.table[i]){z.table[i].k = v; preview(); save();} }
  function zettelTableV(i, v){ const z = currentZettel(); if(z && z.table[i]){z.table[i].v = v; preview(); save();} }
  function zettelTableDel(i){ const z = currentZettel(); if(!z) return; z.table.splice(i, 1); renderZettelSidebarEdit(z); save(); }
  function zettelTableAdd(){ const z = currentZettel(); if(!z) return; if(!z.table) z.table = []; z.table.push({k:'', v:'', type:'text'}); renderZettelSidebarEdit(z); save(); }
  function zettelStarAdd(){ const z = currentZettel(); if(!z) return; if(!z.table) z.table = []; z.table.push({k:'Bewertung', v:'0', type:'stars'}); renderZettelSidebarEdit(z); save(); }
  function zettelStarSet(i, val){
    const z = currentZettel();
    if(!z?.table?.[i]) return;
    z.table[i].v = String(val);
    const sp = document.getElementById('gsp-' + i);
    if(!sp) return;
    sp.querySelectorAll('span').forEach((s, n) => {
      const on = n + 1 <= val;
      s.className = on ? 'on' : '';
      s.textContent = on ? '\u2605' : '\u2606';
    });
    renderBoard();
    preview();
    save();
  }
  function zettelStarHover(i, val){
    const sp = document.getElementById('gsp-' + i);
    if(!sp) return;
    sp.querySelectorAll('span').forEach((s, n) => s.classList.toggle('hover', n + 1 <= val));
  }
  function zettelStarOut(i){
    const sp = document.getElementById('gsp-' + i);
    if(!sp) return;
    sp.querySelectorAll('span').forEach(s => s.classList.remove('hover'));
  }
  function zettelArtikel(i, k, v){ const z = currentZettel(); if(!z || !z.artikel) return; z.artikel[i][k] = v; preview(); save(); }
  function zettelArtikelRich(i, k, html){
    const z = currentZettel();
    if(!z || !z.artikel?.[i]) return;
    z.artikel[i][k] = rich().sanitizeHtml(html || '');
    preview();
    save();
  }
  function zettelArtikelAdd(){
    const z = currentZettel();
    if(!z) return;
    if(!z.artikel) z.artikel = [];
    if(z.artikel.length >= 6) return;
    z.artikel.push({titel:'Artikel ' + (z.artikel.length + 1), text:''});
    renderZettelSidebarEdit(z);
    save();
  }
  function zettelArtikelRemove(i){
    const z = currentZettel();
    if(!z || !z.artikel) return;
    z.artikel.splice(i, 1);
    renderZettelSidebarEdit(z);
    save();
  }

  function renderPersonenList(z){
    const pers = z.personen || [];
    if(!pers.length) return '<em style="opacity:.5;font-size:.8rem;">Keine Personen</em>';
    const memorial = z.typ === 'gedenken';
    return pers.map((p, i) => `
  <div style="border:1px solid var(--border2);border-radius:3px;padding:.55rem .6rem;margin-bottom:.4rem;background:#f0e8c0;">
    <div style="display:flex;align-items:center;gap:.4rem;margin-bottom:.35rem;">
      <span style="font-family:'Cinzel',serif;font-size:.72rem;color:var(--gold);flex:1;">Person ${i + 1}</span>
      ${i > 0 ? `<button class="del-row" data-action="person-remove" data-person-index="${i}">✕</button>` : ''}
    </div>
    <label class="lml">Name / Titel</label>
    <input class="e-inp" value="${esc(p.title || '')}" placeholder="Name…" data-input-action="person-field" data-person-index="${i}" data-field="title"/>
    <label class="lml" style="margin-top:.3rem;">${memorial ? 'Untertitel' : 'Untertitel / Alias'}</label>
    <input class="e-inp" value="${esc(p.untertitel || '')}" placeholder="${memorial ? 'Herkunft, Lebensjahre…' : 'Alias, Beinamen…'}" data-input-action="person-field" data-person-index="${i}" data-field="untertitel"/>
    ${window.TafelNoticeMediaPicker.field(p, 'portrait', memorial ? 'Porträtskizze' : 'Portrait', i)}
    ${personImageControls(i, p)}
    <label class="lml" style="margin-top:.3rem;">Beschreibungstext</label>
    ${richTextEditor(`zettel-person-${i}-text`, 'person-rich-field', `data-person-index="${i}" data-field="text"`, p.text || '')}
    <label class="lml" style="margin-top:.3rem;">Infotabelle</label>
    <div id="sb-pers-tbl-${i}">${renderPersonTable(p, i)}</div>
    <div style="display:flex;gap:.3rem;margin-top:.3rem;"><button class="add-row" style="flex:1;" data-action="person-table-add" data-person-index="${i}">＋ Zeile</button><button class="add-row" style="flex:1.6;border-style:solid;opacity:.8;" data-action="person-table-template" data-person-index="${i}">${memorial ? '📋 Verbleib &amp; Bestattung' : '📋 Verbrechen &amp; Kopfgeld'}</button></div>
  </div>`).join('');
  }

  function renderPersonTable(p, pi){
    return (p.table || []).map((r, ri) => {
      const isStars = r.type === 'stars';
      const starVal = parseInt(r.v, 10) || 0;
      const starHTML = isStars
        ? `<div class="star-pick" id="sp-${pi}-${ri}">${[1,2,3,4,5].map(n => `<span class="${n <= starVal ? 'on' : ''}" data-action="person-star-set" data-mouseover-action="person-star-hover" data-mouseout-action="person-star-out" data-person-index="${pi}" data-row-index="${ri}" data-value="${n}">${n <= starVal ? '\u2605' : '\u2606'}</span>`).join('')}</div>`
        : `<input class="tv" value="${esc(r.v)}" placeholder="Wert\u2026" data-input-action="person-table-value" data-person-index="${pi}" data-row-index="${ri}"/>`;
      return `<div class="tbl-row">
    <input class="tk" value="${esc(r.k)}" placeholder="Feld\u2026" data-input-action="person-table-key" data-person-index="${pi}" data-row-index="${ri}"/>
    ${starHTML}
    <button class="del-row" data-action="person-table-delete" data-person-index="${pi}" data-row-index="${ri}">\u2715</button></div>`;
    }).join('');
  }

  function sbStarSet(pi, ri, val){
    const z = currentZettel();
    if(!z?.personen?.[pi]?.table?.[ri]) return;
    z.personen[pi].table[ri].v = String(val);
    const sp = document.getElementById(`sp-${pi}-${ri}`);
    if(!sp) return;
    sp.querySelectorAll('span').forEach((s, i) => {
      const on = i + 1 <= val;
      s.className = on ? 'on' : '';
      s.textContent = on ? '\u2605' : '\u2606';
    });
    renderBoard();
    preview();
    save();
  }
  function sbStarHover(pi, ri, val){
    const sp = document.getElementById(`sp-${pi}-${ri}`);
    if(!sp) return;
    sp.querySelectorAll('span').forEach((s, i) => s.classList.toggle('hover', i + 1 <= val));
  }
  function sbStarOut(pi, ri){
    const sp = document.getElementById(`sp-${pi}-${ri}`);
    if(!sp) return;
    sp.querySelectorAll('span').forEach(s => s.classList.remove('hover'));
  }
  function sbPersonField(pi, k, v){ const z = currentZettel(); if(!z || !z.personen) return; z.personen[pi][k] = v; renderBoard(); preview(); save(); }
  function sbPersonRichField(pi, k, html){
    const z = currentZettel();
    if(!z || !z.personen?.[pi]) return;
    z.personen[pi][k] = rich().sanitizeHtml(html || '');
    renderBoard();
    preview();
    save();
  }
  function sbPersonTableK(pi, ri, v){ const z = currentZettel(); if(z?.personen?.[pi]?.table?.[ri]){z.personen[pi].table[ri].k = v; preview(); save();} }
  function sbPersonTableV(pi, ri, v){ const z = currentZettel(); if(z?.personen?.[pi]?.table?.[ri]){z.personen[pi].table[ri].v = v; preview(); save();} }
  function sbPersonTableDel(pi, ri){
    const z = currentZettel();
    if(!z?.personen?.[pi]) return;
    z.personen[pi].table.splice(ri, 1);
    document.getElementById('sb-pers-tbl-' + pi).innerHTML = renderPersonTable(z.personen[pi], pi);
    preview();
    save();
  }
  function sbPersonTableTemplate(pi){
    const z = currentZettel();
    if(!z?.personen?.[pi]) return;
    if(!z.personen[pi].table) z.personen[pi].table = [];
    const tpl = typeById(z.typ)?.personTable || [
      {k:'Hauptverbrechen', v:'', type:'text'},
      {k:'Gefährlichkeitsgrad', v:'0', type:'stars'},
      {k:'Bekannte Opfer / Ziele', v:'', type:'text'},
      {k:'Letzte Sichtung', v:'', type:'text'},
      {k:'Kopfgeld', v:'', type:'text'},
      {k:'Sonstige Belohnung', v:'', type:'text'},
      {k:'Bande / Verbündete', v:'', type:'text'},
    ];
    tpl.forEach(row => {
      if(!z.personen[pi].table.some(r => r.k === row.k)) z.personen[pi].table.push({...row});
    });
    document.getElementById('sb-pers-tbl-' + pi).innerHTML = renderPersonTable(z.personen[pi], pi);
    preview();
    save();
  }
  function sbPersonTableAdd(pi){
    const z = currentZettel();
    if(!z?.personen?.[pi]) return;
    if(!z.personen[pi].table) z.personen[pi].table = [];
    z.personen[pi].table.push({k:'', v:''});
    document.getElementById('sb-pers-tbl-' + pi).innerHTML = renderPersonTable(z.personen[pi], pi);
    preview();
    save();
  }
  function sbPersonAdd(){
    const z = currentZettel();
    if(!z) return;
    if(!z.personen) z.personen = [];
    z.personen.push(window.TafelZettelConfig.createPerson(z.typ));
    document.getElementById('sb-personen-list').innerHTML = renderPersonenList(z);
    preview();
    save();
  }
  function sbPersonRemove(pi){
    const z = currentZettel();
    if(!z?.personen || pi === 0) return;
    z.personen.splice(pi, 1);
    document.getElementById('sb-personen-list').innerHTML = renderPersonenList(z);
    preview();
    save();
  }
  async function zettelSaveAndClose(){
    if(!await window.TafelState.saveNow()) return;
    renderBoard();
    rt().closeSidebar();
    activeZettelId = null;
    rt().toast('Zettel gespeichert');
  }
  function zettelDelete(id){
    if(!rt().canEditZettel()){
      rt().toast('Zettel koennen nur in der Tafel-Ansicht geloescht werden');
      return;
    }
    if(!confirm('Zettel wirklich löschen?')) return;
    window.TafelBoardComposition?.onNoticeDeleted(id);
    state().zettel = state().zettel.filter(x => x.id !== id);
    rt().closeSidebar();
    activeZettelId = null;
    renderBoard();
    save();
    rt().toast('Zettel gelöscht');
  }
  function clearActive(){
    activeZettelId = null;
  }
  function zettelRichFormat(targetId, format, value){
    const target = document.getElementById(targetId);
    if(!target) return;
    target.focus();
    rich().format(format, value || '');
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  window.TafelZettelEditor = {
    open: openZettelSidebar,
    render: renderZettelSidebarEdit,
    clearActive,
    openMedia
  };

  Object.assign(window, {
    openZettelSidebar,
    renderZettelSidebarEdit,
    zettelField,
    zettelRichField,
    zettelRichFormat,
    zettelTableK,
    zettelTableV,
    zettelTableDel,
    zettelTableAdd,
    zettelStarAdd,
    zettelStarSet,
    zettelStarHover,
    zettelStarOut,
    zettelArtikel,
    zettelArtikelRich,
    zettelArtikelAdd,
    zettelArtikelRemove,
    sbPersonField,
    sbPersonRichField,
    sbPersonTableK,
    sbPersonTableV,
    sbPersonTableDel,
    sbPersonTableTemplate,
    sbPersonTableAdd,
    sbPersonAdd,
    sbPersonRemove,
    sbStarSet,
    sbStarHover,
    sbStarOut,
    zettelSaveAndClose,
    zettelDelete
  });
})();
