import { createRegistryBrowserIndex, registryPathKey, resolveRegistryLocation } from '../modules/family-registry/registry-browser-model.js';
import { REQUIRED_HOUSE_PLACEMENT_LEVELS } from '../modules/family-registry/house-placement-policy.js';
import { escapeHtml } from './dom.js';

const UNCLASSIFIED_FOLDER = 'Nicht einsortiert';

async function loadRegistryIndex() {
  const { loadPublishedRegistryRecords, loadRegistryListing } = await import('../modules/family-registry/registry-listing-source.js');
  const { records, folderDefinitions } = await loadRegistryListing();
  const publishedRecords = await loadPublishedRegistryRecords(records).catch(() => records);
  return createRegistryBrowserIndex(publishedRecords, folderDefinitions);
}

function renderLevel(node, name) {
  const depth = node.path.length;
  const options = node.children.filter(child => depth > 0 || child.name !== UNCLASSIFIED_FOLDER);
  if (!options.length) return '';
  const label = REQUIRED_HOUSE_PLACEMENT_LEVELS[depth]?.label || `Weitere Pfadstufe ${depth + 1}`;
  return `<label class="field">${escapeHtml(label)}
    <select data-house-placement-register-level="${depth}">
      <option value="">Bitte wählen</option>
      ${options.map(option => `<option value="${escapeHtml(option.name)}"${option.name === name ? ' selected' : ''}>${escapeHtml(option.name)}</option>`).join('')}
    </select>
  </label>`;
}

export function createHousePlacementRegisterPicker(container, { getPlacement, onSelect }) {
  const toggleButton = container.querySelector('[data-house-placement-open-register]');
  const panel = container.querySelector('[data-house-placement-register]');
  const levels = panel.querySelector('[data-house-placement-register-levels]');
  const applyButton = panel.querySelector('[data-house-placement-use-register]');
  const status = panel.querySelector('[data-house-placement-register-status]');
  let index;
  let pending;
  let selection = [];

  function nodeFor(path) {
    return index.nodes.get(registryPathKey(path));
  }

  function renderLevels() {
    const markup = selection.map((name, depth) => renderLevel(nodeFor(selection.slice(0, depth)), name));
    markup.push(renderLevel(nodeFor(selection), ''));
    levels.innerHTML = markup.join('');
    applyButton.disabled = !selection.length;
    status.textContent = selection.join(' › ');
  }

  function close() {
    panel.hidden = true;
    toggleButton.setAttribute('aria-expanded', 'false');
  }

  async function toggle() {
    if (!panel.hidden) {
      close();
      return;
    }
    panel.hidden = false;
    toggleButton.setAttribute('aria-expanded', 'true');
    levels.innerHTML = '';
    applyButton.disabled = true;
    status.textContent = 'Familienregister wird geladen …';
    pending ||= loadRegistryIndex().catch(() => null);
    index = await pending;
    if (panel.hidden) return;
    if (!index) {
      pending = null;
      status.textContent = 'Das Familienregister konnte nicht geladen werden. Der Pfad kann direkt eingetragen werden.';
      return;
    }
    selection = resolveRegistryLocation(index, getPlacement().folderPath).path;
    if (selection[0] === UNCLASSIFIED_FOLDER) selection = [];
    renderLevels();
    levels.querySelector('select')?.focus();
  }

  function changeLevel(event) {
    const { housePlacementRegisterLevel: depth } = event.target.dataset;
    if (depth === undefined || !index) return;
    const path = selection.slice(0, Number(depth));
    if (event.target.value) path.push(event.target.value);
    if (!nodeFor(path)) return;
    selection = path;
    renderLevels();
    levels.querySelector(`[data-house-placement-register-level="${depth}"]`)?.focus();
  }

  function apply() {
    if (!selection.length) return;
    const current = getPlacement();
    const folderIcons = selection.map((_, depth) => {
      const path = selection.slice(0, depth + 1);
      return nodeFor(path).icon || (path.every((name, index) => name === current.folderPath[index])
        ? current.folderIcons[depth] : '');
    });
    onSelect({ folderPath: selection, folderIcons, rankId: current.rankId, unclassified: false });
    toggleButton.focus();
  }

  toggleButton.addEventListener('click', toggle);
  applyButton.addEventListener('click', apply);
  levels.addEventListener('change', changeLevel);

  return Object.freeze({
    close,
    destroy() {
      close();
      toggleButton.removeEventListener('click', toggle);
      applyButton.removeEventListener('click', apply);
      levels.removeEventListener('change', changeLevel);
    }
  });
}
