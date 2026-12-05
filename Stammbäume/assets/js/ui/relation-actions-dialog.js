import { ALERIA_CURRENT_YEAR } from '../config/chronology.js';
import { resolvePortraitSource } from '../config/portrait-placeholders.js';
import { listLineagePartnerships } from '../modules/relationships/lineage-partnership-policy.js';
import {
  partnerCandidateAvailability,
  relationshipActionState
} from '../modules/relationships/relationship-action-policy.js';
import { isPersonRecordedDead } from '../domain/person-life-state.js';
import { normalizePortraitSource } from '../modules/person-portrait/person-portrait-source.js';
import { escapeHtml } from './dom.js';

const PARTNER_ACTIONS = new Set(['marry', 'betroth', 'affair', 'import-ward']);

const ACTION_DEFINITIONS = Object.freeze([
  {
    id: 'marry',
    group: 'Bund & Ehe',
    glyph: '⚭',
    label: 'Einheiraten / wegverheiraten',
    hint: 'Eine Ehe anlegen und bei Registerpersonen automatisch in beiden Stammbäumen spiegeln'
  },
  {
    id: 'betroth',
    group: 'Bund & Ehe',
    glyph: '⚯',
    label: 'Verloben',
    hint: 'Ein Verlöbnis anlegen; ersetzbare Platzhalter werden dabei sauber ausgetauscht'
  },
  {
    id: 'affair',
    group: 'Bund & Ehe',
    glyph: '◇',
    label: 'Affäre eingehen',
    hint: 'Eine zusätzliche, nicht exklusive Beziehung anlegen – auch neben einer Ehe oder Verlobung'
  },
  {
    id: 'upgrade-engagement',
    group: 'Bund & Ehe',
    glyph: '✽',
    label: 'Verlobung in Ehe wandeln',
    hint: 'Ein bestehendes Verlöbnis wird zur Ehe',
    requires: 'engagement'
  },
  {
    id: 'divorce',
    group: 'Bund & Ehe',
    glyph: '⚮',
    label: 'Verbindung lösen',
    hint: 'Eine aktive Ehe, Verlobung, Lebensgemeinschaft oder Affäre gezielt beenden',
    requires: 'separable'
  },
  {
    id: 'beget-child',
    group: 'Familie & Obhut',
    glyph: '✚',
    label: 'Kind zeugen',
    hint: 'Neues leibliches Kind dieser Person anlegen'
  },
  {
    id: 'adopt',
    group: 'Familie & Obhut',
    glyph: '❦',
    label: 'Adoptieren',
    hint: 'Neues Adoptivkind dieser Person anlegen'
  },
  {
    id: 'add-parent',
    group: 'Familie & Obhut',
    glyph: '☩',
    label: 'Elternteil ergänzen',
    hint: 'Neues Elternteil über dieser Person anlegen'
  },
  {
    id: 'import-ward',
    group: 'Familie & Obhut',
    glyph: '⇠',
    label: 'Mündel aufnehmen',
    hint: 'Eine Person als Mündel in die Obhut dieser Person geben'
  },
  {
    id: 'send-ward',
    group: 'Familie & Obhut',
    glyph: '⇢',
    label: 'Als Mündel wegschicken',
    hint: 'Diese Person einem anderen Haus des Registers als Mündel anvertrauen'
  },
  {
    id: 'die',
    group: 'Leben & Stand',
    glyph: '✝',
    label: 'Sterben lassen',
    hint: 'Todesjahr eintragen und die Person als verstorben führen',
    requires: 'not-dead'
  },
  {
    id: 'revive',
    group: 'Leben & Stand',
    glyph: '❁',
    label: 'Wiederbeleben',
    hint: 'Todesdatum entfernen und die Person wieder als lebend führen',
    requires: 'dead'
  },
  {
    id: 'legitimize',
    group: 'Leben & Stand',
    glyph: '◆',
    label: 'Legitimieren',
    hint: 'Uneheliche Abstammung dieser Person legitimieren',
    requires: 'non-legitimate'
  },
  {
    id: 'marry-away',
    group: 'Erweitert',
    glyph: '➳',
    label: 'Zielhaus als Wappenknoten',
    hint: 'Optional ein Medaillon für die wegverheiratete Linie unter einer bestehenden Ehe anlegen',
    requires: 'lineage-partnership'
  },
  {
    id: 'add-related',
    group: 'Erweitert',
    glyph: '✦',
    label: 'Neue Person mit freier Beziehung',
    hint: 'Voller Dialog für alle Beziehungs- und Abstammungsarten'
  },
  {
    id: 'link-existing',
    group: 'Erweitert',
    glyph: '∞',
    label: 'Bestehende Personen verknüpfen',
    hint: 'Zwei vorhandene Personen frei verbinden (auch Affäre, politisch, erzwungen …)'
  },
  {
    id: 'delete-partnership',
    group: 'Entfernen',
    glyph: '−',
    label: 'Ehe / Verbindung entfernen',
    hint: 'Einen versehentlich angelegten Bund vollständig löschen – nicht nur historisch beenden',
    requires: 'removable-partnership'
  },
  {
    id: 'delete-parentage',
    group: 'Entfernen',
    glyph: '⌫',
    label: 'Kind-/Elternverknüpfung entfernen',
    hint: 'Eine versehentlich angelegte Abstammung oder Mündelaufnahme vollständig lösen',
    requires: 'removable-parentage'
  },
  {
    id: 'delete-guardianship',
    group: 'Entfernen',
    glyph: '↮',
    label: 'Mündelvermittlung entfernen',
    hint: 'Eine gespiegelte Mündelaufnahme vollständig in Herkunfts- und Zielhaus entfernen',
    requires: 'mirrored-guardianship'
  },
  {
    id: 'delete-current-person',
    group: 'Entfernen',
    glyph: '×',
    label: 'Person vollständig entfernen',
    hint: 'Diese Personenkarte samt ihren direkten Verknüpfungen aus dem Stammbaum löschen'
  }
]);

function partnershipTypeLabel(type) {
  if (type === 'marriage') return 'Ehe';
  if (type === 'engagement') return 'Verlöbnis';
  if (type === 'union') return 'Lebensgemeinschaft';
  if (type === 'affair') return 'Affäre';
  if (type === 'forced') return 'Erzwungene Verbindung';
  return 'Verbindung';
}

function partnershipStatusLabel(status) {
  if (status === 'active') return 'aktiv';
  if (status === 'secret') return 'geheim';
  if (status === 'widowed') return 'verwitwet';
  if (status === 'divorced') return 'geschieden';
  if (status === 'ended') return 'beendet';
  return status || 'Status unbekannt';
}

export function createRelationActionsDialog(
  documentRef = document,
  runtime = globalThis,
  latestLocalFamilySource = null
) {
  const dialog = documentRef.getElementById('relation-actions-dialog');
  const form = documentRef.getElementById('relation-actions-form');
  const hero = documentRef.getElementById('relation-actions-hero');
  const menu = documentRef.getElementById('relation-actions-menu');
  const step = documentRef.getElementById('relation-actions-step');
  const footer = documentRef.getElementById('relation-actions-footer');
  const submitButton = documentRef.getElementById('relation-actions-submit');
  let context = null;
  const listAvailableFamilyRecords = () => latestLocalFamilySource?.listRecords() || [];

  function loadAvailableFamilyRecord(familyId) {
    if (!familyId) return null;
    if (typeof latestLocalFamilySource?.loadById === 'function') {
      return latestLocalFamilySource.loadById(familyId);
    }
    return listAvailableFamilyRecords().find(record => record.id === familyId) || null;
  }

  function personById(personId) {
    return context?.family.persons.find(person => person.id === personId) || null;
  }

  function partnerName(partnership, personId) {
    const otherId = partnership.participantIds.find(id => id !== personId);
    return personById(otherId)?.name || 'Unbekannt';
  }

  function availability(person) {
    const policy = relationshipActionState(context.family, person.id);
    const { partnerships, engagements, separable, removablePartnerships, removableParentages } = policy;
    const lineagePartnerships = listLineagePartnerships(context.family, person.id);
    const nonLegitimate = context.family.parentages.filter(parentage => (
      parentage.childId === person.id && !['legitimate', 'legitimized'].includes(parentage.legitimacy)
    ));
    const isDead = isPersonRecordedDead(person);
    return {
      engagement: engagements.length > 0,
      partnership: partnerships.length > 0,
      'lineage-partnership': lineagePartnerships.length > 0,
      separable: separable.length > 0,
      'removable-partnership': removablePartnerships.length > 0,
      'removable-parentage': removableParentages.length > 0,
      'mirrored-guardianship': policy.hasMirroredGuardianship,
      dead: isDead,
      'not-dead': !isDead,
      'non-legitimate': nonLegitimate.length > 0,
      partnerships,
      engagements,
      separable_list: separable,
      removable_partnerships: removablePartnerships,
      removable_parentages: removableParentages,
      lineage_partnerships: lineagePartnerships,
      nonLegitimate,
      actionAvailability: policy.actionAvailability
    };
  }

  function renderHero(person) {
    const house = context.family.houses.find(item => item.id === person.houseId);
    const life = [person.birth || '????', person.death || (person.status === 'dead' ? '????' : 'lebend')].join(' – ');
    const partnership = context.family.partnerships.find(item => (
      item.id === context.partnershipId && item.participantIds.includes(person.id)
    ));
    hero.innerHTML = `
      <button class="relation-actions-portrait-button" type="button"
        data-action="relation-action" data-relation-action="change-portrait"
        aria-label="Portrait von ${escapeHtml(person.name)} austauschen" title="Portrait austauschen">
        <img class="relation-actions-portrait" src="${escapeHtml(resolvePortraitSource(person))}" alt="">
        <span aria-hidden="true">✎</span>
      </button>
      <div>
        <p class="eyebrow">Beziehung modifizieren</p>
        <h2>${escapeHtml(person.name)}</h2>
        <p class="relation-actions-life">${escapeHtml(person.title || house?.name || 'Ohne Haus')} · ${escapeHtml(life)}</p>
        ${partnership ? `
          <p class="relation-actions-life" data-role="selected-partnership">
            Im Stammbaum gewählt · ${escapeHtml(partnershipTypeLabel(partnership.type))} mit ${escapeHtml(partnerName(partnership, person.id))}
          </p>
        ` : ''}
      </div>
    `;
  }

  function renderPortraitStep(person) {
    step.innerHTML = `
      <p class="relation-step-lead">Portrait von ${escapeHtml(person.name)} austauschen:</p>
      <div class="relation-portrait-editor">
        <img data-role="portrait-preview" src="${escapeHtml(resolvePortraitSource(person))}" alt="Portrait-Vorschau">
        <div>
          <label class="field">Bildadresse oder lokaler Projektpfad
            <input name="portrait" value="${escapeHtml(person.portrait || '')}"
              placeholder="https://i.imgur.com/DATEI.png" autocomplete="off">
          </label>
          <label class="field" data-cloud-asset-field>Bilddatei auswählen
            <input type="file" accept="image/png,image/jpeg,image/webp"
              data-family-asset-upload data-asset-kind="portrait" data-asset-target="portrait">
            <span class="asset-upload-status" data-asset-upload-status>Quelldatei bis 8 MB · größere Bilder werden automatisch optimiert · erst „Online speichern“ veröffentlicht das Bild für andere</span>
          </label>
          <p class="relation-step-note">„Portrait speichern“ sichert zunächst nur den Entwurf in diesem Browser. Erst „Online speichern“ schreibt ihn in die GitHub-Registry; danach sehen Patrick und andere Nutzer die Änderung beim nächsten Laden. Eine leere Adresse stellt wieder die passende Silhouette her.</p>
        </div>
      </div>
    `;
  }

  function updatePortraitPreview() {
    const person = personById(context?.personId);
    const preview = step.querySelector('[data-role="portrait-preview"]');
    const portrait = form.elements.namedItem('portrait');
    if (!person || !preview || !portrait) return;
    preview.src = resolvePortraitSource({
      ...person,
      portrait: normalizePortraitSource(portrait.value)
    });
  }

  function renderMenu(person) {
    const available = availability(person);
    const groups = [];
    ACTION_DEFINITIONS.forEach(definition => {
      let group = groups.find(item => item.name === definition.group);
      if (!group) {
        group = { name: definition.group, cards: [] };
        groups.push(group);
      }
      const policy = available.actionAvailability[definition.id];
      const enabled = policy ? policy.enabled : (!definition.requires || available[definition.requires]);
      const disabledReason = enabled ? '' : (policy?.reason || 'Für diese Person ist die Aktion derzeit nicht anwendbar.');
      group.cards.push(`
        <button class="relation-action-card" type="button"
          data-action="relation-action" data-relation-action="${definition.id}" ${enabled ? '' : 'disabled'}
          ${disabledReason ? `title="${escapeHtml(disabledReason)}"` : ''}>
          <span class="relation-action-glyph" aria-hidden="true">${definition.glyph}</span>
          <span class="relation-action-text">
            <strong>${escapeHtml(definition.label)}</strong>
            <small${disabledReason ? ' class="relation-action-disabled-reason"' : ''}>${escapeHtml(disabledReason || definition.hint)}</small>
          </span>
        </button>
      `);
    });
    menu.innerHTML = groups.map(group => `
      <section class="relation-action-group">
        <h3 class="relation-action-group-title">${escapeHtml(group.name)}</h3>
        <div class="relation-action-group-grid">${group.cards.join('')}</div>
      </section>
    `).join('');
    menu.hidden = false;
    step.hidden = true;
    footer.hidden = true;
    step.replaceChildren();
  }

  function registryOptions(excludeCurrentFamily) {
    const currentId = context.family.document.id;
    return listAvailableFamilyRecords()
      .filter(record => record.family.persons.length > 0)
      .filter(record => !excludeCurrentFamily || record.id !== currentId)
      .map(record => `<option value="${escapeHtml(record.id)}">${escapeHtml(record.title)} · ${record.family.persons.length} Personen</option>`)
      .join('');
  }

  function activePartnerIds(family, personId) {
    return family.partnerships
      .filter(partnership => (
        partnership.participantIds.includes(personId)
        && ['marriage', 'union'].includes(partnership.type)
        && ['active', 'secret'].includes(partnership.status || 'active')
      ))
      .map(partnership => partnership.participantIds.find(id => id !== personId))
      .filter(Boolean);
  }

  function orderedGuardianPartners(family, guardianId) {
    const preferredIds = new Set(activePartnerIds(family, guardianId));
    return family.persons
      .filter(person => person.id !== guardianId)
      .sort((first, second) => (
        Number(preferredIds.has(second.id)) - Number(preferredIds.has(first.id))
        || first.name.localeCompare(second.name, 'de')
      ));
  }

  function guardianPartnerOptions(family, guardianId) {
    const preferredIds = new Set(activePartnerIds(family, guardianId));
    return [
      '<option value="">— Nur die gewählte Person —</option>',
      ...orderedGuardianPartners(family, guardianId).map(person => `
        <option value="${escapeHtml(person.id)}" ${preferredIds.has(person.id) ? 'data-active-partner' : ''}>
          ${escapeHtml(person.name)}${preferredIds.has(person.id) ? ' · aktive Partnerschaft' : ''}
        </option>
      `)
    ].join('');
  }

  function syncWardCoGuardianAvailability() {
    const coGuardianSelect = form.elements.namedItem('coGuardianId');
    if (!coGuardianSelect) return;
    const source = form.elements.namedItem('partnerSource')?.value;
    const wardId = source === 'tree'
      ? form.elements.namedItem('partnerPersonId')?.value || ''
      : '';
    [...coGuardianSelect.options].forEach(option => {
      option.disabled = Boolean(option.value) && option.value === wardId;
    });
    if (coGuardianSelect.selectedOptions[0]?.disabled) coGuardianSelect.value = '';
  }

  function candidateOption(candidate, family, action, referencePersonId = '') {
    const availability = partnerCandidateAvailability(family, candidate.id, action, referencePersonId);
    const life = candidate.birth ? ` (${escapeHtml(candidate.birth)}${candidate.death ? `–${escapeHtml(candidate.death)}` : ''})` : '';
    const reason = availability.enabled ? '' : ` — ${escapeHtml(availability.reason)}`;
    return `<option value="${escapeHtml(candidate.id)}" ${availability.enabled ? '' : 'disabled'}>${escapeHtml(candidate.name)}${life}${reason}</option>`;
  }

  function treePartnerOptions(person, action) {
    return context.family.persons
      .filter(candidate => candidate.id !== person.id)
      .map(candidate => candidateOption(candidate, context.family, action, person.id))
      .join('');
  }

  function renderPartnerStep(person, action) {
    const verb = action === 'marry'
      ? 'Ehepartner'
      : action === 'betroth'
        ? 'Verlobte Person'
        : action === 'affair'
          ? 'Affärenpartner'
          : 'Mündel';
    const otherFamilyOptions = registryOptions(true);
    step.innerHTML = `
      <p class="relation-step-lead">${escapeHtml(verb)} wählen:</p>
      <label class="field">Quelle
        <select name="partnerSource">
          <option value="registry">Aus einem Haus des Familienregisters</option>
          <option value="tree">Aus diesem Stammbaum</option>
          <option value="new">Neue Person anlegen …</option>
        </select>
      </label>
      <div data-partner-source="registry">
        <label class="field">Haus / Familienakte
          <select name="registryFamilyId">${otherFamilyOptions || '<option value="">Kein anderes Haus gespeichert</option>'}</select>
        </label>
        <label class="field">Person
          <select name="registryPersonId"></select>
        </label>
        ${action === 'marry' ? `
          <label class="field">Welche Linie führt die Ehe fort?
            <select name="marriageDirection">
              <option value="partner-leaves">Die gewählte Person heiratet in diesen Stammbaum ein</option>
              <option value="current-leaves">${escapeHtml(person.name)} wird in den gewählten Stammbaum wegverheiratet</option>
            </select>
          </label>
        ` : ''}
        ${['marry', 'betroth', 'affair'].includes(action) ? '<p class="relation-step-note">Registerverbindungen werden als gekoppelte Änderung in beiden Familienakten gespeichert. Im jeweiligen Heimatbaum bleibt die eigene Person Kernfamilie; die andere Person erhält automatisch den zur Beziehung passenden Rahmen.</p>' : ''}
        ${action === 'import-ward' ? '<p class="relation-step-note">Das Mündel erscheint hier automatisch im dunkelblauen Mündelrahmen. Im Herkunftsbaum wird dieselbe Person zugleich als fortgegebenes Mündel mit Zielhaus-Verknüpfung eingetragen.</p>' : ''}
      </div>
      <div data-partner-source="tree" hidden>
        <label class="field">Person aus diesem Baum
          <select name="partnerPersonId">${treePartnerOptions(person, action)}</select>
        </label>
      </div>
      <div data-partner-source="new" hidden>
        <p class="relation-step-note">Es öffnet sich der Dialog „Neue Person mit Beziehung“ mit passender Voreinstellung.</p>
      </div>
      ${action === 'import-ward' ? `
        <label class="field">Optionales weiteres aufnehmendes Elternteil
          <select name="coGuardianId">${guardianPartnerOptions(context.family, person.id)}</select>
        </label>
        <p class="relation-step-note">Bei mehreren Ehen bitte bewusst auswählen. Ohne Auswahl wird das Mündel ausschließlich der gewählten Person zugeordnet.</p>
      ` : ''}
    `;
    syncPartnerSource();
    populateRegistryPersons();
    const coGuardianSelect = form.elements.namedItem('coGuardianId');
    const preferredCoGuardians = coGuardianSelect?.querySelectorAll('[data-active-partner]') || [];
    if (preferredCoGuardians.length === 1) coGuardianSelect.value = preferredCoGuardians[0].value;
    syncWardCoGuardianAvailability();
  }

  function renderDeathStep(person) {
    step.innerHTML = `
      <p class="relation-step-lead">${escapeHtml(person.name)} sterben lassen:</p>
      <label class="field">Todesjahr
        <input name="deathYear" value="${ALERIA_CURRENT_YEAR}" maxlength="8" autocomplete="off">
      </label>
      <label class="relation-step-checkbox"><input type="checkbox" name="deathUnknown"> Jahr unbekannt („????“)</label>
    `;
  }

  function renderSendWardStep(person) {
    step.innerHTML = `
      <p class="relation-step-lead">${escapeHtml(person.name)} als Mündel wegschicken:</p>
      <label class="field">Zielhaus im Familienregister
        <select name="targetFamilyId">${registryOptions(true)}</select>
      </label>
      <label class="field">Aufnehmende Person
        <select name="targetGuardianId"></select>
      </label>
      <label class="field">Optionales weiteres aufnehmendes Elternteil
        <select name="targetCoGuardianId"></select>
      </label>
      <p class="relation-step-note">Bei mehreren Ehen bitte bewusst auswählen. Ohne Auswahl wird das Mündel ausschließlich der gewählten Person zugeordnet.</p>
      <p class="relation-step-note">Beide Familienakten werden gemeinsam geändert: hier fortgegebenes Mündel samt Zielhaus-Verknüpfung, dort aufgenommenes Mündel im dunkelblauen Rahmen unter der gewählten Person. Für andere wird beides erst nach „Online speichern“ sichtbar.</p>
    `;
    populateTargetGuardians();
  }

  function renderPartnershipSelect(name, candidates, personId) {
    const requestedId = context.partnershipId;
    const selectedId = requestedId
      ? candidates.find(partnership => partnership.id === requestedId)?.id || ''
      : candidates.length === 1 ? candidates[0].id : '';
    const placeholder = requestedId ? 'Andere Verbindung auswählen' : 'Verbindung auswählen';
    return `
      <label class="field">Verbindung
        <select name="${name}" required>
          ${selectedId ? '' : `<option value="" disabled selected>${placeholder}</option>`}
          ${candidates.map(partnership => `
            <option value="${escapeHtml(partnership.id)}"${partnership.id === selectedId ? ' selected' : ''}>
              ${escapeHtml(partnershipTypeLabel(partnership.type))} mit ${escapeHtml(partnerName(partnership, personId))} · ${escapeHtml(partnershipStatusLabel(partnership.status))}${partnership.start ? ` seit ${escapeHtml(partnership.start)}` : ''}
            </option>
          `).join('')}
        </select>
      </label>
    `;
  }

  function renderPartnershipStep(person, action) {
    const available = availability(person);
    const candidates = action === 'upgrade-engagement'
      ? available.engagements
      : action === 'marry-away'
        ? available.lineage_partnerships
        : available.separable_list;
    const prompt = action === 'upgrade-engagement'
      ? 'Welches Verlöbnis wird zur Ehe?'
      : action === 'marry-away'
        ? 'Unter welcher Ehe oder Lebensgemeinschaft soll der Wappenknoten stehen?'
        : 'Welche Verbindung wird gelöst?';
    step.innerHTML = `
      <p class="relation-step-lead">${prompt}</p>
      ${renderPartnershipSelect('partnershipId', candidates, person.id)}
    `;
  }

  function parentageLabel(parentage, person) {
    const child = personById(parentage.childId);
    const parents = parentage.parentIds.map(parentId => personById(parentId)?.name || parentId).join(' & ');
    if (parentage.childId === person.id) return `${person.name} als Kind von ${parents}`;
    return `${child?.name || parentage.childId} als Kind von ${parents}`;
  }

  function renderRemovalStep(person, action) {
    const available = availability(person);
    const isPartnership = action === 'delete-partnership';
    const candidates = isPartnership
      ? available.removable_partnerships
      : available.removable_parentages;
    step.innerHTML = `
      <p class="relation-step-lead">${isPartnership ? 'Welche Verbindung soll vollständig entfernt werden?' : 'Welche Kind-/Elternverknüpfung soll vollständig entfernt werden?'}</p>
      ${isPartnership ? renderPartnershipSelect('removalId', candidates, person.id) : `
        <label class="field">Eintrag
          <select name="removalId">
            ${candidates.map(record => `
              <option value="${escapeHtml(record.id)}">${escapeHtml(parentageLabel(record, person))}</option>
            `).join('')}
          </select>
        </label>
      `}
      ${isPartnership ? `
        <label class="relation-step-checkbox">
          <input type="checkbox" name="removeUnconnectedPartner">
          Andere Partnerkarten dieser Verbindung ebenfalls entfernen, falls sie danach unverbunden sind
        </label>
        <p class="relation-step-note" data-role="mirrored-partnership-removal" hidden>Die gespiegelte Verbindung wird in beiden Familienakten entfernt. Dort nicht mehr verbundene Gegenkopien werden nach den Regeln für gespiegelte Verbindungen bereinigt.</p>
      ` : `
        <label class="relation-step-checkbox">
          <input type="checkbox" name="removeUnconnectedChild">
          Danach vollständig unverbundene Kinderkarte ebenfalls entfernen
        </label>
      `}
      <p class="relation-step-note"><strong>Vollständig entfernen</strong> löscht den Eintrag. Für eine historische Trennung bleibt weiterhin „Verbindung lösen“ zuständig. Die Änderung kann unmittelbar über „Rückgängig“ zurückgenommen werden.</p>
    `;
    if (isPartnership) syncPartnerRemovalOption();
  }

  function syncPartnerRemovalOption() {
    const choice = form.elements.namedItem('removalId');
    const checkbox = form.elements.namedItem('removeUnconnectedPartner');
    const notice = step.querySelector('[data-role="mirrored-partnership-removal"]');
    if (!choice || !checkbox || !notice) return;
    const partnership = context.family.partnerships.find(item => item.id === choice.value);
    const mirror = partnership?.extensions?.crossFamilyRelationship;
    const mirrored = Boolean(mirror?.linkId && mirror.counterpartFamilyId);
    checkbox.checked = false;
    checkbox.disabled = !partnership || mirrored;
    notice.hidden = !mirrored;
  }

  function renderGuardianshipRemovalStep(person) {
    step.innerHTML = `
      <p class="relation-step-lead">Mündelvermittlung von ${escapeHtml(person.name)} vollständig entfernen?</p>
      <p class="relation-step-note">Die Mündelkarte, der Mündelrahmen und der Zielhaus-Wappenknoten werden gemeinsam aus beiden Familienakten bereinigt. Biologische Abstammungen bleiben bestehen.</p>
    `;
  }

  function syncPartnerSource() {
    const source = form.elements.namedItem('partnerSource')?.value || 'registry';
    step.querySelectorAll('[data-partner-source]').forEach(container => {
      container.hidden = container.dataset.partnerSource !== source;
      container.querySelectorAll('select,input').forEach(field => {
        field.disabled = container.hidden;
      });
    });
    const registryPersonSelect = form.elements.namedItem('registryPersonId');
    submitButton.disabled = source === 'registry' && !registryPersonSelect?.value;
  }

  function populateRegistryPersons() {
    const familySelect = form.elements.namedItem('registryFamilyId');
    const personSelect = form.elements.namedItem('registryPersonId');
    if (!familySelect || !personSelect) return;
    const record = loadAvailableFamilyRecord(familySelect.value);
    const currentPerson = personById(context?.personId);
    personSelect.replaceChildren();
    const candidates = (record?.family.persons || []).filter(person => (
      !(currentPerson?.worldPersonId && person.worldPersonId === currentPerson.worldPersonId)
      && !(record?.id === context?.family.document.id && person.id === context?.personId)
    ));
    candidates.forEach(person => {
      const action = form.elements.namedItem('relationAction')?.value || '';
      const candidateAvailability = partnerCandidateAvailability(record.family, person.id, action);
      const life = person.birth ? ` (${person.birth}${person.death ? `–${person.death}` : ''})` : '';
      const option = new Option(
        `${person.name}${life}${candidateAvailability.enabled ? '' : ` — ${candidateAvailability.reason}`}`,
        person.id
      );
      option.disabled = !candidateAvailability.enabled;
      personSelect.add(option);
    });
    if (!candidates.length) personSelect.add(new Option('Keine andere Person in dieser Akte', ''));
    const registryContainer = personSelect.closest('[data-partner-source="registry"]');
    personSelect.disabled = !candidates.length || registryContainer?.hidden === true;
    submitButton.disabled = form.elements.namedItem('partnerSource')?.value === 'registry' && !personSelect.value;
  }

  function populateTargetGuardians() {
    const familySelect = form.elements.namedItem('targetFamilyId');
    const guardianSelect = form.elements.namedItem('targetGuardianId');
    if (!familySelect || !guardianSelect) return;
    const family = loadAvailableFamilyRecord(familySelect.value)?.family;
    guardianSelect.replaceChildren();
    (family?.persons || []).forEach(person => {
      guardianSelect.add(new Option(`${person.name}${person.title ? ` · ${person.title}` : ''}`, person.id));
    });
    if (!guardianSelect.options.length) guardianSelect.add(new Option('Keine aufnehmende Person in dieser Akte', ''));
    submitButton.disabled = !guardianSelect.value;
    populateTargetCoGuardians(family);
  }

  function populateTargetCoGuardians(family) {
    const guardianSelect = form.elements.namedItem('targetGuardianId');
    const coGuardianSelect = form.elements.namedItem('targetCoGuardianId');
    if (!guardianSelect || !coGuardianSelect) return;
    const guardianId = guardianSelect.value;
    coGuardianSelect.replaceChildren(new Option('— Nur die gewählte Person —', ''));
    if (!family || !guardianId) return;
    const preferredIds = new Set(activePartnerIds(family, guardianId));
    orderedGuardianPartners(family, guardianId).forEach(person => {
      coGuardianSelect.add(new Option(
        `${person.name}${preferredIds.has(person.id) ? ' · aktive Partnerschaft' : ''}`,
        person.id
      ));
    });
    const preferred = [...coGuardianSelect.options].filter(option => preferredIds.has(option.value));
    if (preferred.length === 1) coGuardianSelect.value = preferred[0].value;
  }

  function open(person, family, { partnershipId = '' } = {}) {
    context = { family, personId: person.id, partnershipId };
    form.reset();
    form.elements.namedItem('personId').value = person.id;
    form.elements.namedItem('relationAction').value = '';
    renderHero(person);
    renderMenu(person);
    if (!dialog.open) dialog.showModal();
  }

  function showStep(actionId) {
    const person = personById(context.personId);
    if (!person) throw new Error('Die Person wurde nicht gefunden.');
    submitButton.disabled = false;
    form.elements.namedItem('relationAction').value = actionId;
    if (PARTNER_ACTIONS.has(actionId)) renderPartnerStep(person, actionId);
    else if (actionId === 'change-portrait') renderPortraitStep(person);
    else if (actionId === 'die') renderDeathStep(person);
    else if (actionId === 'send-ward') renderSendWardStep(person);
    else if (['divorce', 'upgrade-engagement', 'marry-away'].includes(actionId)) renderPartnershipStep(person, actionId);
    else if (['delete-partnership', 'delete-parentage'].includes(actionId)) renderRemovalStep(person, actionId);
    else if (actionId === 'delete-guardianship') renderGuardianshipRemovalStep(person);
    else return false;
    const definition = ACTION_DEFINITIONS.find(item => item.id === actionId);
    submitButton.textContent = actionId === 'change-portrait'
      ? 'Portrait speichern'
      : definition?.label || 'Übernehmen';
    menu.hidden = true;
    step.hidden = false;
    footer.hidden = false;
    return true;
  }

  function showMenu() {
    const person = personById(context?.personId);
    if (person) renderMenu(person);
  }

  function read() {
    const values = Object.fromEntries(new FormData(form).entries());
    return {
      action: values.relationAction,
      personId: values.personId,
      partnerSource: values.partnerSource || '',
      partnerPersonId: values.partnerPersonId || '',
      registryFamilyId: values.registryFamilyId || '',
      registryPersonId: values.registryPersonId || '',
      marriageDirection: values.marriageDirection || 'partner-leaves',
      coGuardianId: values.coGuardianId || '',
      deathYear: String(values.deathYear || '').trim(),
      deathUnknown: Boolean(values.deathUnknown),
      targetFamilyId: values.targetFamilyId || '',
      targetGuardianId: values.targetGuardianId || '',
      targetCoGuardianId: values.targetCoGuardianId || '',
      partnershipId: values.partnershipId || '',
      removalId: values.removalId || '',
      removeUnconnectedPartner: Boolean(values.removeUnconnectedPartner),
      removeUnconnectedChild: Boolean(values.removeUnconnectedChild),
      portrait: normalizePortraitSource(values.portrait)
    };
  }

  form.addEventListener('input', event => {
    if (event.target.name === 'portrait') updatePortraitPreview();
  });

  form.addEventListener('change', event => {
    if (event.target.name === 'partnerSource') {
      syncPartnerSource();
      if (event.target.value === 'registry') populateRegistryPersons();
      syncWardCoGuardianAvailability();
    }
    if (event.target.name === 'partnerPersonId') syncWardCoGuardianAvailability();
    if (event.target.name === 'registryFamilyId') populateRegistryPersons();
    if (event.target.name === 'targetFamilyId') populateTargetGuardians();
    if (event.target.name === 'removalId') syncPartnerRemovalOption();
    if (event.target.name === 'targetGuardianId') {
      const familyId = form.elements.namedItem('targetFamilyId')?.value;
      populateTargetCoGuardians(loadAvailableFamilyRecord(familyId)?.family);
    }
  });

  return Object.freeze({
    dialog,
    form,
    open,
    close: () => dialog.close(),
    showStep,
    showMenu,
    read,
    getPersonId: () => context?.personId || ''
  });
}
