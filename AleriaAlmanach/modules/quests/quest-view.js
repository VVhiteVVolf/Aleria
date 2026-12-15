import { hasQuestPayout, hasEmptyQuestReceipt, questHref, questStampKey } from './quest-model.js';
import { formatCopper } from '../item-register/item-register-money.js';
import { projectQuestJournal } from './quest-journal.js';
import { renderQuestDossier } from './quest-dossier-view.js';
export const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const statusLabel = status => ({ active: 'Unterwegs', completed: 'Abgeschlossen', abandoned: 'Abgebrochen' }[status] || 'Offener Auftrag');
export function stampLabel(stamp, calendar) { return stamp ? `${calendar.format(stamp.date, { withWeekday: false, withPlayDay: true })} · ${stamp.time}` : 'Noch kein Aufbruch'; }
export function rewardLabel(row) {
  return row.kind === 'money' ? `${row.amount} ${{ gold: 'Goldtaler', silver: 'Silbertaler', copper: 'Kupferstücke', pfennig: 'Pfennig' }[row.currency]}`
    : row.kind === 'honor' ? row.title : `${row.quantity} × ${row.title || row.itemId || row.definitionRef?.id}`;
}
export function questCard(quest, { run = false, local = false, calendar, catalog, availability = 'available' }) {
  const kind = !run ? 'quest' : local ? 'localRun' : 'run';
  const badge = run || availability === 'available' ? statusLabel(quest.status)
    : availability === 'archived' ? 'Abgelegt' : 'Noch nicht ausgehängt';
  const done = quest.completedObjectives?.length || 0, total = quest.objectives?.length || 0;
  const board = catalog.boards.find(row => quest.links?.boards?.includes(row.id));
  return `<article class="quest-card"><div class="quest-card-main"><div class="quest-card-top"><span class="quest-badge${run && quest.status !== 'active' ? ' archive' : ''}">${e(badge)}</span><span class="quest-card-source">${run ? quest.guest ? (local ? 'Dieser Browser' : 'Gastreise') : e(quest.party?.length || 0) + ' Gefährten' : board ? 'Ein Aushang' : 'Eine Geschichte'}</span></div>
    <h3><button type="button" data-action="open" data-id="${e(quest.id)}" data-kind="${kind}">${e(quest.title)}</button></h3>
    ${quest.dossier?.cardImage ? `<img class="quest-card-sketch${quest.dossier.cardImageStyle === 'avatar' ? ' quest-card-avatar' : ''}" src="${e(quest.dossier.cardImage)}" alt="" loading="lazy">` : ''}<p class="quest-card-description">${e(run ? quest.groupName : quest.summary || 'Am Aushang erfahrt Ihr mehr.')}</p>
    ${run ? `<p class="quest-note">${e(quest.party.map(row => row.name).join(' · '))}</p>${total ? `<p class="quest-note">${done} / ${total} Ziele erledigt</p>` : ''}` : `<p class="quest-note">${e(quest.patron || board?.title || 'Freier Auftrag')}</p>`}
    </div><footer class="quest-card-footer"><span>${run ? e(stampLabel(quest.ended || quest.started, calendar)) : quest.rewards?.length ? 'Belohnung angeboten' : 'Belohnung nach Vereinbarung'}</span><button type="button" data-action="open" data-id="${e(quest.id)}" data-kind="${kind}">Aufschlagen</button></footer></article>`;
}
const list = (rows, render, empty = 'Noch keine Einträge.') => rows?.length ? `<ul class="quest-list">${rows.map(render).join('')}</ul>` : `<p class="quest-note">${empty}</p>`;
export function questQuicklinks(quest, catalog) {
  const links = quest.links || {}, anchors = [];
  for (const [key, kind, source, label] of [['maps', 'map', catalog.maps, 'Karte'], ['boards', 'board', catalog.boards, 'Anzeigetafel'], ['modules', 'module', catalog.modules, 'Schauplatz'], ['scenes', 'scene', catalog.modules, 'Die Szene']]) {
    for (const id of links[key] || []) anchors.push(`<a href="${e(questHref(kind, id))}" target="_blank" rel="noopener">${e(label)} · ${e(source.find(row => row.id === id)?.title || id)}</a>`);
  }
  for (const notice of links.notices || []) anchors.push(`<a href="${e(questHref('board', notice.boardId, notice.noticeId))}" target="_blank" rel="noopener">Aushang aufschlagen</a>`);
  return `<nav class="quest-quicklinks" aria-label="Schnellzugriff">${anchors.join('') || '<span class="quest-note">Quellen können beim Anlegen oder im Journal verknüpft werden.</span>'}</nav>`;
}
function rewardActions(quest, moderator) {
  if (!moderator || quest.status !== 'completed') return '';
  if (quest.rewardStatus === 'claimed' && !hasEmptyQuestReceipt(quest)) return '';
  const payable = quest.rewardStatus === 'ready' && hasQuestPayout(quest.rewardPlan);
  return (payable ? '<button type="button" class="quest-primary" data-action="claim">Belohnungen übergeben</button>' : '')
    + '<button type="button" data-action="rewards">Verteilung anpassen</button>';
}

function rewardSection(quest, run) {
  if (run && quest.guest) return '<h3>Gastreise</h3><p class="quest-note">Ohne Buchungen auf Figuren oder Konten.</p>';
  const planned = rows => list(rows, row => `<li>${e(rewardLabel(row))}</li>`, 'Noch keine festen Belohnungen vereinbart.');
  if (!run || quest.status === 'active') return `<h3>Ausstehende Belohnungen</h3>${planned(quest.rewards)}`;
  const recipient = row => row.kind === 'group' ? `Gruppenkonto · ${row.name || quest.groupName}`
    : quest.party.find(member => member.kind === 'character' && member.recordId === row.recordId)?.name || row.recordId;
  const allocation = (row, labels) => `<li><strong>${e(recipient(row))}</strong>${labels.map(label => `<small>${e(label)}</small>`).join('')}</li>`;
  if (quest.rewardStatus === 'claimed') {
    const receipt = quest.rewardReceipt;
    const heading = '<h3>Übergebene Belohnungen</h3>';
    if (!Array.isArray(receipt?.allocations) || receipt.runId !== quest.id) return heading + '<p class="quest-note">Kein bestätigter Auszahlungsbeleg verfügbar.</p>';
    if (!receipt.allocations.length) return heading + '<p class="quest-note">Laut Beleg erfolgte keine Auszahlung.</p>';
    return heading + list(receipt.allocations, row => allocation(row, [
      ...(row.copper > 0 ? [formatCopper(row.copper)] : []),
      ...(row.items || []).map(item => `${item.quantity} × ${item.name}`),
      ...(row.honors || []).map(honor => honor.title)
    ])) + `<p class="quest-note">✓ Einmalig übergeben${receipt.at ? ' · ' + e(new Date(receipt.at).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })) : ''}</p>`;
  }
  if (quest.status === 'abandoned' || !hasQuestPayout(quest.rewardPlan)) {
    return '<h3>Belohnungen</h3><p class="quest-note">Ohne Auszahlung beendet.</p>';
  }
  return '<h3>Ausstehende Belohnungen</h3>' + list(quest.rewardPlan, row => allocation(row, row.rewards.map(rewardLabel)));
}

function questActions(quest, { run, moderator, access, availability, local }) {
  if (run) {
    if (quest.guest && !local && !moderator && (!access?.uid || quest.createdBy !== access.uid)) {
      return '<p class="quest-note">Diese Gastreise gehört einer anderen Sitzung.</p>';
    }
    if (quest.status !== 'active') return quest.guest ? '' : rewardActions(quest, moderator);
    const log = '<button type="button" class="quest-primary" data-action="log">＋ Journal ergänzen</button>';
    return log + (moderator || quest.guest ? '<button type="button" data-action="finish">Abschluss bestätigen</button>' : '');
  }
  const edit = moderator || access?.role === 'editor' ? '<button type="button" data-action="edit">Aus der Schreibstube</button>' : '';
  if (availability !== 'available') {
    return `<p class="quest-note">${availability === 'archived' ? 'Dieser Aushang wurde abgelegt. Seine Geschichte bleibt bewahrt.' : 'Dieser Aushang ist noch nicht ausgehängt.'}</p>` + edit;
  }
  const guestFirst = !access?.uid || access.anonymous;
  const guest = `<button type="button" data-action="start" data-as-guest class="${guestFirst ? 'quest-primary' : ''}">Als Gast beginnen</button>`;
  const party = access?.uid ? `<button type="button" data-action="start" class="${guestFirst ? '' : 'quest-primary'}">Mit Figuren beginnen</button>` : '';
  return (guestFirst ? guest + party : party + guest) + edit;
}

export function renderQuestDetail(quest, { run = false, local = false, events = [], comments = [], calendar, catalog, access, cursors = {}, availability = 'available' }) {
  const moderator = ['admin', 'moderator'].includes(access?.role);
  const ownRun = run && (local || moderator || (access?.uid && (quest.createdBy === access.uid || quest.memberUids?.includes(access.uid))));
  const journal = run && !quest.guest ? projectQuestJournal(quest, comments, { evidenceIds: events.map(row => row.evidence?.commentId).filter(Boolean) }) : { foes: [], activities: [] };
  const names = keys => keys.map(key => quest.party?.find(member => `${member.kind}:${member.recordId}` === key)?.name || key).join(', ');
  return `<header class="quest-dialog-head"><div><p class="quest-eyebrow">${e(run ? `${statusLabel(quest.status)} · ${quest.groupName}` : 'EIN KAPITEL AUS ALERIA')}</p><h2>${e(quest.title)}</h2></div><button type="button" class="quest-close" data-action="close-detail" aria-label="Questakte schließen"></button></header><div class="quest-dialog-body">
    <div class="quest-actions">${questActions(quest, { run, moderator, access, availability, local })}</div>
    ${run && quest.guest ? `<p class="quest-note">Gastreise · ${local ? 'Nur in diesem Browser gespeichert' : 'Öffentliches Journal'} · Ohne Auszahlung</p>` : ''}
    <h3>Der Auftrag</h3><p class="quest-summary">${e(quest.summary || 'Einzelheiten stehen im verknüpften Aushang oder Modul.')}</p><p class="quest-note">Auftraggeber · ${e(quest.patron || 'Noch nicht benannt')}</p>
    ${renderQuestDossier(quest, { e, href: questHref, rewardLabel })}
    <details class="quest-disclosure" data-quest-disclosure="journal"${ownRun ? ' open' : ''}>
      <summary>${run ? 'Ziele und Reiseverlauf' : 'Ziele, Verweise und Belohnungen'} <small>· mögliche Spoiler</small></summary>
      ${questQuicklinks(quest, catalog)}
      <div class="quest-detail-columns"><section>
    <h3>Ziele</h3>${list(quest.objectives, row => `<li>${quest.completedObjectives?.includes(row.id) ? '✓' : '○'} ${e(row.title)}</li>`, 'Der Weg wird sich beim Aufbruch zeigen.')}
    ${run ? `<h3>Das Abenteuerjournal</h3><p class="quest-note">${e(stampLabel(quest.started, calendar))}${quest.ended ? `<br>Abschluss: ${e(stampLabel(quest.ended, calendar))}` : ''}</p>${events.length ? `<ol class="quest-timeline">${[...events].sort((a, b) => questStampKey(a.stamp).localeCompare(questStampKey(b.stamp)) || a.sequence - b.sequence).map(event => `<li><small>${e(stampLabel(event.stamp, calendar))} · ${e(names(event.actors))}</small><p>${e(event.text || statusLabel(quest.status))}</p>${event.place ? `<small class="quest-event-location">${e(event.place.name)}</small>` : ''}${event.evidence ? `<a href="${e(questHref('scene', event.evidence.entryId))}#comment-${e(event.evidence.commentId)}" target="_blank" rel="noopener">Zur Erinnerung</a>` : ''}</li>`).join('')}</ol>` : '<p class="quest-note">Der Aufbruch ist vermerkt. Der erste Reiseeintrag wartet.</p>'}
    <h3>Was unterwegs geschah</h3><p class="quest-note">Die Begegnungen, Rastplätze und kleinen Geschäfte Eurer Reise.</p>${list(journal.activities, row => `<li><strong>${e(row.kinds.join(' · '))}</strong><p>${e(String(row.text || '').slice(0, 450))}</p><a href="${e(questHref('scene', row.entryId))}#comment-${e(row.id)}" target="_blank" rel="noopener">Szene öffnen</a></li>`)}${Object.entries(cursors).filter(([, cursor]) => cursor).map(([id]) => `<button type="button" data-action="more-scene" data-id="${e(id)}">Ältere Szenenbelege laden</button>`).join('')}` : ''}</section>
    <aside>${run ? `<h3>Die Gemeinschaft</h3>${list(quest.party, member => `<li>${member.kind === 'guest' ? e(member.name) : `<a href="${e(questHref(member.kind, member.recordId))}" target="_blank" rel="noopener">${e(member.name)}</a>`}<small>${member.kind === 'guest' ? 'Gast' : member.kind === 'creature' ? 'Kreatur / Begleiter' : 'Charakter'} · ${e(quest.locations?.[`${member.kind}:${member.recordId}`]?.name || 'Ort noch offen')}<br>${e(stampLabel(quest.partyClocks?.[`${member.kind}:${member.recordId}`], calendar))}</small></li>`)}<h3>Besuchte Orte</h3>${list(quest.visited, place => `<li>${place.mapId ? `<a href="${e(questHref('map', place.mapId, place.pinId))}" target="_blank" rel="noopener">${e(place.name)}</a>` : e(place.name)}</li>`)}<h3>Begegnungen &amp; Gegner</h3>${list(journal.foes, foe => `<li>${e(foe.name)}<small>${e({ defeated: 'Besiegt', surrendered: 'Ergeben', fled: 'Geflohen', active: 'Begegnet', left: 'Verlassen' }[foe.status] || foe.status)}</small>${foe.persistence?.recordId || foe.persistence?.sourceCreatureId ? `<a href="${e(questHref(foe.persistence.kind === 'character' ? 'character' : 'creature', foe.persistence.recordId || foe.persistence.sourceCreatureId))}" target="_blank" rel="noopener">Bogen</a>` : ''}</li>`)}` : ''}
    ${rewardSection(quest, run)}</aside></div></details></div>`;
}
