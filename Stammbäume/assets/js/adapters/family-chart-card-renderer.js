import { LEGITIMACY_LABELS } from '../config/family-colors.js';

export const FAMILY_CHART_CARD_LAYOUT = Object.freeze({
  width: 320,
  height: 213,
  horizontalSpacing: 430,
  verticalSpacing: 326,
  linkedHouseOffsetY: -52
});

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function marker(data) {
  const role = escapeHtml(data.role || 'core');
  const nodeKind = escapeHtml(data.nodeKind || 'person');
  return `<span class="family-card-marker family-card-marker--${role} family-node-marker--${nodeKind}"></span>`;
}

function optionalImage(source, className, deferred = false) {
  if (!source) return '';
  const url = escapeHtml(source);
  const sourceAttribute = deferred ? `data-chart-image-source="${url}" decoding="async"` : `src="${url}"`;
  return `<img class="${className}" ${sourceAttribute} alt="" draggable="false">`;
}

function personCrest(data, deferImages) {
  if (!data.crest) return '';
  const houseName = String(data.house || '').trim();
  const label = houseName
    ? `Zum Stammbaum von ${houseName}`
    : 'Zum zugehörigen Haus';
  return `
    <button class="aleria-person-card__crest-link" type="button" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">
      ${optionalImage(data.crest, 'aleria-person-card__crest', deferImages)}
    </button>`;
}

function crestScaleStyle(data = {}) {
  const emblemScale = Number.isFinite(Number(data.emblemScale)) ? Number(data.emblemScale) : 0.86;
  const frameScale = Number.isFinite(Number(data.frameScale)) ? Number(data.frameScale) : 1;
  return ` style="--crest-emblem-scale:${escapeHtml(emblemScale)};--crest-frame-scale:${escapeHtml(frameScale)}"`;
}

function personCard(data, deferImages, portraitActionLabel) {
  const role = escapeHtml(data.role || 'core');
  const lineageRole = escapeHtml(data.lineageRole || 'branch');
  const framePalette = escapeHtml(data.framePalette || data.role || 'core');
  const frameVariant = escapeHtml(data.frameVariant || 'standard');
  const roleLabel = data.legitimacy === 'legitimized'
    ? LEGITIMACY_LABELS.legitimized
    : !['core', 'married'].includes(data.role || 'core') ? data.roleLabel : '';
  const headLabel = data.lineageRole === 'head' ? (data.lineageRoleLabel || 'Oberhaupt') : '';
  const repeated = data.nodeKind === 'person-appearance';
  const accessibleLabel = [data.name || 'Person', headLabel, roleLabel, repeated ? 'Zweitansicht' : '', 'Beziehungen öffnen']
    .filter(Boolean).join(' · ');
  const crest = personCrest(data, deferImages);
  const portrait = optionalImage(data.portrait, 'aleria-person-card__portrait', deferImages);
  const portraitLabel = `${data.name || 'Person'} · ${portraitActionLabel}`;
  const marks = [
    headLabel ? `<span class="family-card-role aleria-person-card__head-mark">${escapeHtml(headLabel)}</span>` : '',
    roleLabel ? `<span class="family-card-role">${escapeHtml(roleLabel)}</span>` : '',
    repeated ? '<span class="aleria-person-card__appearance" aria-hidden="true">Zweitansicht</span>' : ''
  ].filter(Boolean);
  return `
    <div class="card-inner aleria-chart-card aleria-person-card role-${role} lineage-${lineageRole} frame-${frameVariant}" data-card-palette="${framePalette}" data-lineage-role="${lineageRole}">
      ${marker(data)}
      <div class="aleria-person-card__fill" aria-hidden="true"></div>
      <button class="aleria-person-card__relations" type="button" aria-label="${escapeHtml(accessibleLabel)}"></button>
      <div class="aleria-person-card__info">
        ${crest || marks.length ? `<div class="aleria-person-card__seal-row">
          ${crest}
          ${marks.length ? `<div class="aleria-person-card__marks">${marks.join('')}</div>` : ''}
        </div>` : ''}
        <div class="aleria-person-card__text">
          <span class="family-card-name">${escapeHtml(data.name)}</span>
          ${data.title ? `<span class="family-card-title">${escapeHtml(data.title)}</span>` : ''}
          ${data.house ? `<span class="family-card-house">${escapeHtml(data.house)}</span>` : ''}
          ${data.life ? `<span class="family-card-life">${escapeHtml(data.life)}</span>` : ''}
        </div>
      </div>
      <div class="aleria-person-card__portrait-window">
        <div class="aleria-person-card__portrait-backdrop" aria-hidden="true"></div>
        ${portrait ? `<button class="aleria-person-card__portrait-action" type="button" aria-label="${escapeHtml(portraitLabel)}">${portrait}</button>` : ''}
      </div>
    </div>`;
}

function crestNode(data, deferImages) {
  const isLinkedHouse = data.nodeKind === 'cadet-house';
  return `
    <div class="card-inner aleria-chart-card aleria-crest-node${isLinkedHouse ? ' aleria-crest-node--linked' : ''}"${isLinkedHouse ? ` style="--linked-house-offset:${FAMILY_CHART_CARD_LAYOUT.linkedHouseOffsetY}px"` : ''}>
      ${marker(data)}
      <div class="aleria-crest-node__seal"${crestScaleStyle(data)}>
        <div class="aleria-crest-node__emblem-clip">
          ${optionalImage(data.portrait, 'aleria-crest-node__emblem', deferImages)}
        </div>
        ${optionalImage(data.crestFrameAsset, 'aleria-crest-node__frame')}
      </div>
      <div class="aleria-crest-node__caption">
        <span class="family-card-name">${escapeHtml(data.name)}</span>
        ${data.title ? `<span class="family-card-title">${escapeHtml(data.title)}</span>` : ''}
      </div>
    </div>`;
}

function lineEndNode(data) {
  return `
    <div class="card-inner aleria-chart-card aleria-line-end">
      ${marker(data)}
      ${optionalImage(data.frameAsset, 'aleria-line-end__medallion')}
      <div class="aleria-line-end__caption">
        <span class="family-card-name">${escapeHtml(data.name)}</span>
        ${data.title ? `<span class="family-card-title">${escapeHtml(data.title)}</span>` : ''}
      </div>
    </div>`;
}

function timeNode(data) {
  const fromYear = data.fromYear || '????';
  const toYear = data.toYear || '????';
  return `
    <div class="card-inner aleria-chart-card aleria-time-node aleria-time-node--interactive">
      ${marker(data)}
      ${optionalImage(data.frameAsset, 'aleria-time-node__frame')}
      <div class="aleria-time-node__text">
        <span class="aleria-time-node__year aleria-time-node__year--from">${escapeHtml(fromYear)}</span>
        <span class="aleria-time-node__year aleria-time-node__year--to">${escapeHtml(toYear)}</span>
      </div>
    </div>`;
}

export function createFamilyChartCardHtml(hierarchyDatum, {
  deferImages = false,
  portraitActionLabel = 'Biografie öffnen'
} = {}) {
  const data = hierarchyDatum?.data?.data || hierarchyDatum?.data || {};
  if (data.nodeKind === 'time-jump-stage') {
    return '<div class="card-inner aleria-chart-card aleria-time-jump-stage" aria-hidden="true"></div>';
  }
  if (['house-crest', 'cadet-house', 'house-origin'].includes(data.nodeKind)) return crestNode(data, deferImages);
  if (data.nodeKind === 'line-end') return lineEndNode(data);
  if (data.nodeKind === 'time-gap' || data.nodeKind === 'time-jump') return timeNode(data);
  return personCard(data, deferImages, portraitActionLabel);
}
