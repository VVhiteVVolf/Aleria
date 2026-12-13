import { e } from './quest-view.js';
import { editQuestObjectives, hasQuestPayout, questStamp, questStampKey, normalizeQuest } from './quest-model.js';
import { mountQuestRewardEditor } from './quest-reward-editor.js';
import { renderGuestFields, readGuestFields } from './quest-guest-form.js';

export function mountQuestForm(dialog, { mode, quest, catalog, party = [], templates = [], date, calendar, guest = false, online = false, onSubmit }) {
  const draftId = quest?.id || crypto.randomUUID();
  const places = [...new Map([...(quest?.dossier?.pois || []), ...(quest?.dossier?.route?.paths.flatMap(path => path.points.filter(point => point.name).map(point => ({ name: point.name, mapId: quest.dossier.route.mapId, pinId: point.pinId }))) || [])].map(row => [`${row.mapId}:${row.pinId || row.name}`, row])).values()];
  const placePicker = places.length ? `<label>Vorbereiteter Ort<select data-quest-place><option value="">Frei eintragen …</option>${places.map((place, index) => `<option value="${index}">${e(place.name)}</option>`).join('')}</select></label>` : '';
  const groupPicker = `<label>Gruppen-Landingpage · optional<select name="groupModuleId"><option value="">Ohne Gruppenkonto</option>${[...(catalog.groups || []), ...(quest?.groupModuleId && !(catalog.groups || []).some(row => row.id === quest.groupModuleId) ? [{ id: quest.groupModuleId, title: quest.groupModuleId }] : [])].map(row => `<option value="${e(row.id)}"${row.id === quest?.groupModuleId ? ' selected' : ''}>${e(row.title)}</option>`).join('')}</select></label>`;
  const start = quest?.started || { date, time: '08:00' };
  const latest = quest?.partyClocks ? Object.values(quest.partyClocks).sort((a, b) => questStampKey(a).localeCompare(questStampKey(b))).at(-1) : start;
  const stamp = mode === 'start' || mode === 'create' || mode === 'edit' ? start : latest;
  const title = guest && mode === 'start' ? 'Als Gast aufbrechen' : { create: 'Eine neue Questakte', edit: 'Questakte bearbeiten', start: 'Die Gemeinschaft bricht auf', log: 'Eintrag ins Abenteuerjournal', finish: 'Das Abenteuer abschließen', rewards: 'Ausstehende Belohnung korrigieren' }[mode];
  const optionList = (name, rows, value = quest?.links?.[name] || []) => `<label>${{ maps: 'Verknüpfte Karten', boards: 'Anzeigetafeln', modules: 'Module', scenes: 'Spielszenen' }[name]}<select name="${name}" multiple>${[...rows, ...value.filter(id => !rows.some(row => row.id === id)).map(id => ({ id, title: id }))].map(row => `<option value="${e(row.id)}"${value.includes(row.id) ? ' selected' : ''}>${e(row.title)}</option>`).join('')}</select></label>`;
  const partyPicker = (members, actors = false) => `<div class="quest-party-picker">${members.map((member, index) => `<label><input type="checkbox" name="${actors ? 'actors' : 'party'}" value="${e(`${member.kind}:${member.recordId}`)}"${actors || index === 0 ? ' checked' : ''}>${e(member.name)}${member.kind === 'creature' ? ' · Kreatur / Begleiter' : ''}</label>`).join('') || '<p>Keine eigenen Figuren verfügbar. Bitte zuerst im Almanach anlegen.</p>'}</div>`;
  const dateFields = `<fieldset class="quest-stamp"><legend>Aleria-Datum und Uhrzeit</legend><label>Tag<input name="day" type="number" min="1" max="36" required value="${stamp.date.day}"></label><label>Monat<select name="month">${calendar.months.map((month, index) => `<option value="${index + 1}"${index + 1 === stamp.date.month ? ' selected' : ''}>${e(month)}</option>`).join('')}</select></label><label>Jahr<input name="year" type="number" min="1" max="99999" required value="${stamp.date.year}"></label><label>Uhrzeit<input name="time" type="time" required value="${stamp.time}"></label></fieldset>`;
  dialog.innerHTML = `<form><header class="quest-dialog-head"><h2>${e(title)}</h2><button type="button" class="quest-close" data-form-cancel aria-label="Formular schließen">×</button></header><div class="quest-dialog-body"><div class="quest-form-stack">
    ${guest ? renderGuestFields(mode, quest, online) : ''}
    ${guest && mode === 'start'
      ? `<details class="quest-guest-time"><summary>Aufbruch am ${e(calendar.format(stamp.date, { withWeekday: false }))} · ${e(stamp.time)} ändern</summary>${dateFields}</details>`
      : guest ? dateFields : ''}
    ${['create','edit'].includes(mode) ? `<label>Titel<input name="title" maxlength="180" required value="${e(quest?.title)}"></label><label>Auftraggeber<input name="patron" maxlength="180" value="${e(quest?.patron)}"></label><label>Auftragsbeschreibung<textarea name="summary" maxlength="6000">${e(quest?.summary)}</textarea></label><label>Ziele · ein Ziel pro Zeile<textarea name="objectives">${e(quest?.objectives?.map(row => row.title).join('\n'))}</textarea></label><div class="quest-form-grid">${optionList('maps', catalog.maps)}${optionList('boards', catalog.boards)}${optionList('modules', catalog.modules)}${optionList('scenes', catalog.scenes || catalog.modules)}</div><h3>Vereinbarte Belohnungen</h3><div data-quest-rewards></div>` : ''}
    ${!guest && mode === 'start' ? `<label>Name der Gruppe<input name="groupName" maxlength="180" required placeholder="Zum Beispiel: Die Weggefährten"></label><h3>Figuren &amp; Begleiter</h3>${partyPicker(party)}${groupPicker}<details><summary>Eine Spielszene verknüpfen</summary>${optionList('scenes', catalog.scenes || catalog.modules)}</details>${dateFields}` : ''}
    ${!guest && mode === 'log' ? `<label>Ereignis<select name="kind"><option value="note">Notiz / Bericht</option><option value="travel">Reise / Zeitsprung</option><option value="visit">Ort besucht</option><option value="dialogue">Gespräch</option><option value="objective">Questziel erledigt</option><option value="evidence">Szenenbeleg verknüpfen</option></select></label><label>Beschreibung<textarea name="text" required maxlength="6000"></textarea></label><h3>Beteiligte Figuren</h3>${partyPicker(party, true)}${dateFields}<div class="quest-form-grid">${placePicker}<label>Ort / Reiseziel<input name="placeName" maxlength="180" placeholder="Optional"></label><label>Karte<select name="mapId"><option value="">Kein Kartenverweis</option>${catalog.maps.filter(map => quest.links.maps.includes(map.id)).map(map => `<option value="${e(map.id)}">${e(map.title)}</option>`).join('')}</select></label><label>Markierung auf der Karte<input name="pinId" placeholder="Markierungskennung · optional"></label><label>Erledigtes Ziel<select name="objectiveId"><option value="">Ziel wählen …</option>${quest.objectives.map(row => `<option value="${e(row.id)}">${e(row.title)}</option>`).join('')}</select></label><label>Szenenbeleg<input name="commentId" placeholder="Kommentar-Kennung · bei Beleg"></label></div><details><summary>Quellen / Spielszenen ergänzen</summary><div class="quest-form-grid">${optionList('maps', catalog.maps)}${optionList('boards', catalog.boards)}${optionList('modules', catalog.modules)}${optionList('scenes', catalog.scenes || catalog.modules)}</div></details>` : ''}
    ${!guest && mode === 'finish' ? `${dateFields}<label>Ausgang<select name="status"><option value="completed">Erfolgreich abgeschlossen</option><option value="abandoned">Abgebrochen</option></select></label><label>Abschlussbericht<textarea name="text" required maxlength="6000"></textarea></label><h3>Bestätigte Verteilung der Belohnung</h3><p class="quest-note">Diese Zuteilung gilt für diesen Gruppendurchlauf. Nach dem Abschluss lässt sie sich einmalig vollständig übergeben. Ehrungen bleiben Zusagen.</p><div data-quest-rewards></div>` : ''}
    ${mode === 'rewards' ? '<label>Grund / Hinweis<textarea name="text" maxlength="6000"></textarea></label><h3>Bestätigte Verteilung</h3><div data-quest-rewards></div>' : ''}
    ${!guest && ['finish', 'rewards'].includes(mode) ? '<label data-empty-plan-confirm hidden><input type="checkbox" name="confirmEmptyPlan"> Ohne Auszahlung abschließen. Die Verteilung kann später ergänzt werden.</label>' : ''}
    <p class="quest-error" data-form-error role="alert"></p><div class="quest-form-actions"><button type="button" data-form-cancel>Abbrechen</button><button type="submit" class="quest-primary">${mode === 'start' ? 'Aufbrechen' : mode === 'finish' ? 'Abschluss bestätigen' : 'Speichern'}</button></div></div></div></form>`;
  const rewardRoot = dialog.querySelector('[data-quest-rewards]');
  const initial = mode === 'rewards' ? quest.rewardPlan.flatMap(row => row.rewards.map(reward => ({ ...reward, recordId: row.recordId, recipientKind: row.kind || 'character' }))) : mode === 'finish' ? (quest.rewards || []).map(row => ({ ...row, recordId: party.find(row => row.kind === 'character')?.recordId || '' })) : quest?.rewards || [];
  const abort = new AbortController(), form = dialog.querySelector('form');
  const confirmation = form.querySelector('[data-empty-plan-confirm]');
  function updateConfirmation(count) {
    if (!confirmation) return;
    confirmation.hidden = count > 0 || form.elements.namedItem('status')?.value === 'abandoned';
    if (confirmation.hidden) confirmation.querySelector('input').checked = false;
  }
  const rewards = rewardRoot ? mountQuestRewardEditor(rewardRoot, { templates, initial, party, allocations: ['finish','rewards'].includes(mode),
    groupModuleId: quest?.groupModuleId, groupName: quest?.groupName, onCountChange: updateConfirmation }) : null;
  form.addEventListener('change', event => {
    if (confirmation && event.target.name === 'status') updateConfirmation(rewards.count());
    if (!event.target.matches('[data-quest-place]') || event.target.value === '') return;
    const place = places[Number(event.target.value)];
    for (const [name, value] of Object.entries({ placeName: place.name, mapId: place.mapId, pinId: place.pinId || '' })) form.elements.namedItem(name).value = value;
  }, { signal: abort.signal });
  dialog.addEventListener('quest-form-error', event => { dialog.querySelector('[data-form-error]').textContent = event.detail.message; }, { signal: abort.signal });
  dialog.addEventListener('click', event => { if (event.target.closest('[data-form-cancel]')) dialog.close(); }, { signal: abort.signal });
  form.addEventListener('submit', async event => {
    event.preventDefault(); const data = new FormData(form), submit = form.querySelector('[type=submit]');
    if (submit.disabled) return;
    submit.disabled = true; dialog.querySelector('[data-form-error]').textContent = '';
    try {
      let input;
      const links = () => Object.fromEntries(['maps','boards','modules','scenes'].map(name => [name, data.getAll(name)]) .concat([['notices', quest?.links?.notices || []]]));
      const getStamp = () => questStamp({ date: { day: Number(data.get('day')), month: Number(data.get('month')), year: Number(data.get('year')) }, time: data.get('time') });
      if (guest) input = readGuestFields(mode, data, getStamp());
      else if (['create','edit'].includes(mode)) input = { quest: normalizeQuest({ id: draftId, dossier: quest?.dossier, title: data.get('title'), patron: data.get('patron'), summary: data.get('summary'), links: links(), rewards: rewards.value(),
        objectives: editQuestObjectives(String(data.get('objectives') || ''), quest?.objectives) }) };
      else if (mode === 'start') input = { groupName: data.get('groupName'), groupModuleId: data.get('groupModuleId') || '', scenes: data.getAll('scenes'), party: party.filter(row => data.getAll('party').includes(`${row.kind}:${row.recordId}`)), stamp: getStamp() };
      else if (mode === 'log') input = { kind: data.get('kind'), text: data.get('text'), actors: data.getAll('actors'), stamp: getStamp(), objectiveId: data.get('objectiveId'), commentId: data.get('commentId'), links: links(),
        ...(data.get('placeName') ? { place: { name: data.get('placeName'), mapId: data.get('mapId'), pinId: data.get('pinId') } } : {}) };
      else if (mode === 'finish' || mode === 'rewards') {
        const abandoned = mode === 'finish' && data.get('status') === 'abandoned';
        const rewardPlan = abandoned ? [] : rewards.value();
        if (!abandoned && !hasQuestPayout(rewardPlan) && !data.has('confirmEmptyPlan')) {
          confirmation.querySelector('input').focus();
          throw Error('Es ist keine Belohnung zugeteilt. Bitte bestätigen oder eine Verteilung ergänzen.');
        }
        input = { text: data.get('text'), rewardPlan,
          ...(mode === 'finish' ? { status: data.get('status'), stamp: getStamp() } : {}) };
      }
      await onSubmit(input);
      if (dialog.contains(form)) dialog.close();
    } catch (error) {
      if (!dialog.contains(form)) return;
      const message = dialog.querySelector('[data-form-error]');
      message.textContent = error.message;
      message.scrollIntoView({ block: 'center' });
    }
    finally { submit.disabled = false; }
  }, { signal: abort.signal });
  dialog.addEventListener('close', () => { rewards?.destroy(); abort.abort(); }, { once: true });
  dialog.showModal(); dialog.querySelector('input,textarea,select')?.focus();
}
