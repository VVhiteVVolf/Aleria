import { normalizePersonName } from '../../js/world-identity/person-identity.js';
import { MATCHMAKER_TRAIT_OPTIONS, getFamilyTraitProfile } from './model/family-traits.mjs';
import { createMatchmakerIndex, MATCHMAKER_RELATIONSHIPS, matchmakerSubjects, rankMatchmakerCandidates } from './model/matchmaker-index.mjs';
import { isRomanticMatch } from './model/matchmaker-policy.mjs';
import { matchmakerProposalId } from './model/planning-store.mjs';
import { createFamilyPickerIndex } from './model/family-picker-index.mjs';
import { mountFamilyPicker, renderFamilySelection } from './family-picker.mjs';
import { mountHousePlanning } from './house-planning-view.mjs';
import { bindPlanningTransfer } from './planning-transfer.mjs';
import { mountTraitPanel } from './trait-panel-view.mjs';
import { categoryForRelationship, getRelationshipCategory, mountRelationshipNavigation } from './relationship-navigation.mjs';
import { createSelectUpdater, searchTerms } from './picker-options.mjs';
import { MATCH_STATUS_FILTERS, mountCandidateList, personOption, renderMatchDetails,
  renderProposals, renderSubject, renderTraitFacts, samePlanEntries } from './partnerwahl-view.mjs';

const PAGE_SIZE = 30;
const RELATIONSHIPS = new Map(MATCHMAKER_RELATIONSHIPS.map(relationship => [relationship.id, relationship]));
const compareText = (a, b) => a.localeCompare(b, 'de');

function searchCandidate(candidate) {
  return normalizePersonName([candidate.name, candidate.familyTitle, candidate.locationLabel, candidate.title]
    .filter(Boolean).join(' '));
}

function candidateRegion(candidate) {
  return candidate.location?.county || candidate.location?.kingdom || candidate.locationLabel || '';
}

function sameTraitAssignments(previous, next) {
  const families = Object.keys(previous);
  return families.length === Object.keys(next).length && families.every(familyId => {
    if (!Object.hasOwn(next, familyId)) return false;
    const saved = previous[familyId];
    const traits = next[familyId];
    return traits.length === saved.length && saved.every((trait, position) => trait === traits[position]);
  });
}

function onPortraitError(event) {
  const image = event.target;
  const fallback = image.dataset?.portraitFallback;
  if (!fallback) return;
  delete image.dataset.portraitFallback;
  image.src = fallback;
}

export function mountMatchmaker(root, { records, store, search = '', navigation, initialCategory }) {
  const elements = new Map([...root.querySelectorAll('[data-role]')].map(element => [element.dataset.role, element]));
  const byRole = role => elements.get(role);
  const tabs = [...byRole('tabs').querySelectorAll('[role="tab"]')];
  const recordById = new Map(records.map(record => [record.id, record]));
  const dialog = byRole('match-dialog');
  const proposalForm = byRole('proposal-form');
  const proposalSubmit = proposalForm.querySelector('button[type="submit"]');
  const candidateControls = ['candidate-query', 'region-filter', 'sex-filter', 'status-filter'].map(byRole);
  const [candidateQuery, regionFilter, sexFilter, statusFilter] = candidateControls;
  const sexFilterField = sexFilter.closest('label');
  const familyTrigger = byRole('family-picker-trigger');
  const subjectSelect = byRole('subject-select');
  const relationshipSelect = byRole('relationship-select');
  const relationshipHelp = byRole('relationship-help');
  const candidateList = byRole('candidate-list');
  const clearFilters = root.querySelector('[data-action="clear-filters"]');
  const moreResults = root.querySelector('[data-action="more-results"]');
  const resultCount = byRole('result-count');
  const emptyResults = byRole('results-empty');
  const setOptions = createSelectUpdater();
  const displayCandidates = mountCandidateList(candidateList);
  const params = new URLSearchParams(search);
  const requestedRelationship = RELATIONSHIPS.get(params.get('relationship'));
  const relationshipNavigation = navigation ?? mountRelationshipNavigation(root);

  let draft = store.getState();
  let index = buildIndex();
  const candidateSearchText = new WeakMap();
  let familyId = index.familyById.has(params.get('family')) ? params.get('family') : '';
  let subjectId = '';
  let relationshipType = requestedRelationship?.id || MATCHMAKER_RELATIONSHIPS[0].id;
  let ranked = [];
  let visibleLimit = PAGE_SIZE;
  let openProposal = null;
  let familyPicker;
  let renderedProposals;
  let renderedPeople;
  const housePlanning = mountHousePlanning(byRole('house-planning'), { index, store, onChange: setDraft, chooseFamily });
  const traitPanel = mountTraitPanel({
    options: MATCHMAKER_TRAIT_OPTIONS,
    container: byRole('trait-options'),
    filter: byRole('trait-filter'),
    summary: byRole('trait-filter-summary'),
    empty: byRole('trait-filter-empty')
  });
  const transfer = bindPlanningTransfer({
    input: byRole('transfer-file'),
    dialog: byRole('transfer-dialog'),
    store,
    notify: message => { byRole('plan-status').textContent = message; },
    onImport: result => setDraft(result, { refreshTraits: true })
  });

  function familyTraits(record) {
    return getFamilyTraitProfile(record, { additional: draft.traitsByFamily[record.id] });
  }

  function buildIndex() {
    return createMatchmakerIndex(records, { familyTraits: record => familyTraits(record).traits });
  }

  function chooseFamily(options) {
    familyPicker ??= mountFamilyPicker(byRole('family-picker'), { index: createFamilyPickerIndex(index.families) });
    familyPicker.open(options);
  }

  function selectFamily(nextId) {
    if (nextId === familyId) return;
    familyId = nextId;
    renderFamilySelection(familyTrigger, index.familyById.get(familyId));
    traitPanel.resetFilter();
    renderSubjects('');
    renderTraits();
    updateRanking();
  }

  function renderSubjects(preferred = subjectId) {
    const available = familyId ? matchmakerSubjects(index, { familyId, relationshipType }) : [];
    const selected = available.find(person => person.id === preferred || person.personId === preferred);
    subjectId = selected?.id || '';
    const empty = familyId ? 'Keine verfügbare Person für diese Beziehung' : 'Zuerst eine Familie wählen';
    const showStatus = isRomanticMatch(relationshipType);
    setOptions(subjectSelect, available.length ? 'Person wählen' : empty, available.map(person => personOption(person, { showStatus })), subjectId);
    subjectSelect.disabled = available.length === 0;
  }

  function renderTraits() {
    const record = recordById.get(familyId);
    const panel = byRole('trait-panel');
    panel.hidden = !record;
    byRole('trait-status').textContent = '';
    if (!record) return;
    const profile = familyTraits(record);
    byRole('trait-facts').innerHTML = renderTraitFacts(profile.facts);
    traitPanel.render(profile);
  }

  function updateRanking() {
    const subject = index.people.get(subjectId);
    const showStatus = isRomanticMatch(relationshipType);
    sexFilterField.hidden = showStatus;
    byRole('status-filter-field').hidden = !showStatus;
    if (showStatus) sexFilter.value = '';
    else statusFilter.value = '';
    const card = byRole('subject-card');
    card.innerHTML = renderSubject(subject, { showStatus });
    card.hidden = !subject;
    ranked = subject ? rankMatchmakerCandidates(index, { subjectId, relationshipType }) : [];
    const regions = new Set(ranked.map(row => candidateRegion(row.candidate)));
    regions.delete('');
    setOptions(regionFilter, 'Alle Gebiete', [...regions].sort(compareText).map(region => [region, region]));
    byRole('filters').disabled = !subject;
    visibleLimit = PAGE_SIZE;
    renderResults();
  }

  function collectResults() {
    const terms = searchTerms(candidateQuery.value);
    const [area, sex, status] = [regionFilter.value, sexFilter.value, statusFilter.value];
    if (!terms.length && !area && !sex && !status) {
      return { total: ranked.length, rows: ranked.slice(0, visibleLimit) };
    }
    let total = 0;
    const rows = [];
    for (const row of ranked) {
      const { candidate } = row;
      if ((area && candidateRegion(candidate) !== area) || (status && candidate.status !== status)) continue;
      if (sex && (sex === 'other' ? candidate.sex === 'male' || candidate.sex === 'female' : candidate.sex !== sex)) continue;
      if (terms.length) {
        let text = candidateSearchText.get(candidate);
        if (text === undefined) {
          text = searchCandidate(candidate);
          candidateSearchText.set(candidate, text);
        }
        if (!terms.every(term => text.includes(term))) continue;
      }
      total++;
      if (rows.length < visibleLimit) rows.push(row);
    }
    return { total, rows };
  }

  function renderResults() {
    const { total, rows } = collectResults();
    displayCandidates(rows, isRomanticMatch(relationshipType));
    const count = subjectId ? `${total} ${total === 1 ? 'Vorschlag' : 'Vorschläge'}` : '';
    if (resultCount.textContent !== count) resultCount.textContent = count;
    emptyResults.hidden = total > 0;
    const message = !subjectId ? 'Wähle eine Familie und eine Person, um Vorschläge zu sehen.'
      : ranked.length ? 'Zu diesen Filtern gibt es keine Vorschläge.' : 'Für diese Person gibt es derzeit keine passenden Vorschläge.';
    if (emptyResults.textContent !== message) emptyResults.textContent = message;
    clearFilters.hidden = !subjectId || candidateControls.every(input => !input.value);
    moreResults.hidden = total <= visibleLimit;
  }

  function renderPlan() {
    if (renderedPeople !== index.people || !samePlanEntries(renderedProposals, draft.proposals)) {
      byRole('plan-list').innerHTML = renderProposals(draft.proposals, index.people, RELATIONSHIPS);
      byRole('plan-empty').hidden = draft.proposals.length > 0;
      renderedProposals = draft.proposals;
      renderedPeople = index.people;
    }
    const count = String(draft.proposals.length + (draft.housePlans?.length || 0));
    const badge = byRole('plan-count');
    if (badge.textContent !== count) badge.textContent = count;
    housePlanning.render(draft, index);
  }

  function selectTab(name, { focus = false } = {}) {
    for (const tab of tabs) {
      const selected = tab.dataset.tab === name;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
      byRole(`${tab.dataset.tab}-panel`).hidden = !selected;
      if (selected && focus) tab.focus();
    }
  }

  function selectRelationship(type, preferredSubject = subjectId) {
    relationshipType = type;
    relationshipHelp.textContent = RELATIONSHIPS.get(type).description;
    renderSubjects(preferredSubject);
    updateRanking();
  }

  function openCategory(category, { focus = true, preferredSubject = subjectId } = {}) {
    if (!category) return;
    const sameCategory = category === categoryForRelationship(relationshipType);
    if (sameCategory && !byRole('relationship-workspace').hidden) return;
    if (!sameCategory) {
      for (const control of candidateControls) control.value = '';
    }
    const type = category.modes.includes(relationshipType) ? relationshipType : category.modes[0];
    const hasMultipleModes = category.modes.length > 1;
    setOptions(relationshipSelect, '', category.modes.map(id => [id, RELATIONSHIPS.get(id).label]), type);
    byRole('relationship-label').hidden = !hasMultipleModes;
    relationshipSelect.hidden = !hasMultipleModes;
    relationshipHelp.hidden = !hasMultipleModes;
    selectRelationship(type, preferredSubject);
    relationshipNavigation.showCategory(category, { focus });
  }

  function setDraft(result, { refreshTraits = false } = {}) {
    const traitsChanged = result.ok && refreshTraits && !sameTraitAssignments(draft.traitsByFamily, result.state.traitsByFamily);
    draft = result.state;
    if (result.ok && !result.persisted) byRole('plan-persistence').textContent = result.message;
    if (traitsChanged) {
      index = buildIndex();
      renderTraits();
      updateRanking();
    }
    renderPlan();
  }

  function openMatch(candidateId) {
    const subject = index.people.get(subjectId);
    const match = ranked.find(row => row.candidate.id === candidateId);
    if (!subject || !match) return;
    openProposal = { subjectId, candidateId, relationshipType };
    byRole('match-details').innerHTML = renderMatchDetails(subject, match, RELATIONSHIPS.get(relationshipType));
    const id = matchmakerProposalId(openProposal);
    const existing = draft.proposals.find(proposal => proposal.id === id);
    proposalForm.elements.note.value = existing?.note || '';
    byRole('proposal-status').textContent = existing ? 'Dieser Vorschlag ist bereits vorgemerkt.' : '';
    proposalSubmit.textContent = existing ? 'Vormerkung aktualisieren' : 'Vorschlag vormerken';
    dialog.showModal();
  }

  function resetResultFilters() {
    for (const control of candidateControls) control.value = '';
    candidateQuery.focus();
    visibleLimit = PAGE_SIZE;
    renderResults();
  }

  function onInput(event) {
    if (event.target === candidateQuery) {
      visibleLimit = PAGE_SIZE;
      renderResults();
    }
  }

  function onChange(event) {
    if (event.target === relationshipSelect) {
      if (RELATIONSHIPS.has(relationshipSelect.value)) selectRelationship(relationshipSelect.value);
    } else if (event.target === subjectSelect) {
      subjectId = subjectSelect.value;
      updateRanking();
    } else if ([regionFilter, sexFilter, statusFilter].includes(event.target)) {
      visibleLimit = PAGE_SIZE;
      renderResults();
    }
  }

  function onClick(event) {
    const button = event.target.closest('button[data-action]');
    switch (button?.dataset.action) {
      case 'show-tab': selectTab(button.dataset.tab); break;
      case 'choose-family': chooseFamily({ value: familyId, onSelect: selectFamily, trigger: button }); break;
      case 'open-category': openCategory(getRelationshipCategory(button.dataset.category)); break;
      case 'back-categories': relationshipNavigation.showOverview({
        fromCategory: categoryForRelationship(relationshipType)?.id,
        focus: true
      }); break;
      case 'check-match': openMatch(button.dataset.person); break;
      case 'close-match': dialog.close(); break;
      case 'import-planning': transfer.chooseFile(); break;
      case 'export-planning': transfer.download(); break;
      case 'clear-filters': resetResultFilters(); break;
      case 'more-results': {
        const nextOffset = visibleLimit;
        visibleLimit += PAGE_SIZE;
        renderResults();
        candidateList.children[nextOffset]?.querySelector('button').focus();
        break;
      }
      case 'remove-proposal': {
        const result = store.removeProposal(button.dataset.proposal);
        setDraft(result);
        byRole('plan-status').textContent = result.message || 'Vormerkung entfernt.';
        (byRole('plan-list').querySelector('button') || tabs[1]).focus();
        break;
      }
    }
  }

  function onSubmit(event) {
    if (event.target === proposalForm && openProposal) {
      event.preventDefault();
      const result = store.saveProposal({ ...openProposal, note: proposalForm.elements.note.value });
      setDraft(result);
      byRole('proposal-status').textContent = result.message || 'Vorschlag vorgemerkt.';
      if (result.ok) proposalSubmit.textContent = 'Vormerkung aktualisieren';
    } else if (event.target === byRole('trait-form')) {
      event.preventDefault();
      const traits = new FormData(event.target).getAll('trait');
      const result = store.setFamilyTraits(familyId, traits);
      setDraft(result, { refreshTraits: true });
      byRole('trait-status').textContent = result.message || 'Hausmerkmale für die Planung gespeichert.';
    }
  }

  function onTabKey(event) {
    const tabIndex = tabs.indexOf(event.target);
    if (tabIndex < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[1 - tabIndex];
    selectTab(target.dataset.tab, { focus: true });
  }

  root.addEventListener('error', onPortraitError, { capture: true });
  setOptions(statusFilter, 'Alle Angaben', MATCH_STATUS_FILTERS);
  renderFamilySelection(familyTrigger, index.familyById.get(familyId));
  renderTraits();
  const queuedCategory = getRelationshipCategory(initialCategory?.id ?? initialCategory);
  if (queuedCategory || requestedRelationship || familyId) {
    openCategory(queuedCategory || categoryForRelationship(relationshipType), {
      focus: false, preferredSubject: params.get('person') || ''
    });
  }
  renderPlan();
  tabs.forEach(tab => { tab.disabled = false; });
  byRole('workspace-status').hidden = true;
  selectTab('search');
  if (queuedCategory) byRole('category-title').focus();
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  root.addEventListener('click', onClick);
  root.addEventListener('submit', onSubmit);
  root.addEventListener('keydown', onTabKey);
  dialog.addEventListener('close', () => { openProposal = null; });
}
