import { e } from './quest-view.js';

export function renderGuestFields(mode, quest, online) {
  if (mode === 'start') return `
    <label>Dein Gastname<input name="guestName" maxlength="180" required value="Reisender Gast"></label>
    <fieldset class="quest-guest-destination"><legend>Wo möchtest du speichern?</legend>
      <label><input type="radio" name="destination" value="local" checked>
        <span>Nur in diesem Browser<small>Der Verlauf bleibt auf diesem Gerät und wird beim Löschen der Websitedaten entfernt.</small></span></label>
      ${online ? `<label><input type="radio" name="destination" value="shared">
        <span>Im gemeinsamen Journal<small>Name und Beiträge sind öffentlich. Als Gast kannst du die Reise mit derselben Browsersitzung fortsetzen.</small></span></label>`
        : '<p class="quest-note">Das gemeinsame Journal ist gerade nicht verbunden.</p>'}
    </fieldset>
    <p class="quest-note">Als Gast spielst du ohne Figur und ohne Auszahlung.</p>`;
  if (mode === 'finish') return `
    <label>Ausgang<select name="status"><option value="completed">Abgeschlossen</option><option value="abandoned">Abgebrochen</option></select></label>
    <label>Abschlussbericht<textarea name="text" required maxlength="6000"></textarea></label>
    <p class="quest-note">Diese Gastreise endet ohne Auszahlung.</p>`;
  const objectives = quest.objectives.filter(row => !quest.completedObjectives.includes(row.id));
  return `<label>Reiseeintrag<textarea name="text" required maxlength="6000"></textarea></label>
    ${objectives.length ? `<label>Erledigtes Ziel · optional<select name="objectiveId">
      <option value="">Nur eine Notiz</option>
      ${objectives.map(row => `<option value="${e(row.id)}">${e(row.title)}</option>`).join('')}
    </select></label>` : ''}`;
}

export function readGuestFields(mode, data, stamp) {
  if (mode === 'start') {
    const guestName = String(data.get('guestName') || '').trim();
    if (!guestName) throw Error('Bitte einen Gastnamen eintragen.');
    const destination = data.get('destination');
    if (!['local', 'shared'].includes(destination)) throw Error('Bitte einen Speicherort auswählen.');
    return { stamp, guestName, destination };
  }
  const text = data.get('text').trim();
  if (!text) throw Error('Bitte einen Eintrag schreiben.');
  if (mode === 'finish') return { stamp, text, status: data.get('status'), rewardPlan: [] };
  const objectiveId = data.get('objectiveId');
  return objectiveId ? { stamp, text, kind: 'objective', objectiveId } : { stamp, text, kind: 'note' };
}
