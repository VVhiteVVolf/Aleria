import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { parseFragment } from 'parse5';
import { groupNameKey } from '../modules/landing/group-landing-roster.js';

const guest = { name: 'Lady Gwen', role: 'Steuerfrau & Lotsin', portrait: '/Porträts/gwen.png?v=1&size=2' };
const scene = sessionGuests => ({ sessionPage: true, sessionGuests });
function runtime() {
  const c = vm.createContext({
    URL, location: { href: 'https://example.test/' }, addEventListener() {},
    document: { addEventListener() {} }, AleriaLandingModel: { groupNameKey },
    sanitizeAleriaDate: () => ({}), collectAleriaDateFromBlock: () => ({}),
    normalizeSessionStatusParticipants: () => [], inferModulePageType: () => 'session',
    buildTextFormatToolbar: () => '', buildAleriaDateField: () => '', currentEntry: null,
    CHARACTER_IMAGE_SET_DEFAULT_ID: 'default', normalizeCharacterImageSets: () => [],
    updateCommentFormPreview() {}, persistCommentDraft() {}
  });
  c.window = c;
  for (const path of ['core/content-safety', 'core/app-core', 'archive/archive-view', 'module-editor/module-editor-cast-picker',
    'module-editor/module-editor-scene-blocks', 'module-editor/module-editor-session', 'characters/character-data',
    'comments/comments-form-state', 'comments/comments-form', 'comments/comments-action-events', 'characters/character-comment-picker']) {
    vm.runInContext(readFileSync(new URL('../modules/' + path + '.js', import.meta.url), 'utf8'), c);
  }
  return c;
}

test('Nur Szenen übernehmen benannte Gäste, sichere Bildpfade und keine Aktenkennungen', () => {
  const c = runtime();
  for (const page of [{ sessionGuests: [guest] }, scene([]), scene([null, {}, { name: '  ' }])]) {
    assert.ok(!('sessionGuests' in c.sanitizeModulePage(page)));
  }
  const clean = c.sanitizeModulePage(scene([{ ...guest, id: 'ignored', playerOwner: 'ignored' }, { name: ' lady  gwen ' }]));
  assert.deepEqual(structuredClone(clean.sessionGuests), [guest]);
  assert.deepEqual(c.sanitizeModulePage(clean), clean);
  for (const portrait of ['javascript:x', 'data:image/png;base64,AAAA', '//third.party/x.png']) {
    assert.equal(c.sanitizeModuleSessionGuests([{ ...guest, portrait }])[0].portrait, '');
  }
});

test('Der Szeneneditor erhält Gäste beim Speichern und entfernt leere Vorlagen', () => {
  const c = runtime();
  assert.doesNotMatch(c.buildSessionModuleEditorFields(scene([])), /me-page-session-guest/);
  const parsed = parseFragment(c.buildSessionModuleEditorFields(scene([guest])));
  const descendants = node => (node.childNodes || []).flatMap(child => [child, ...descendants(child)]);
  const wrap = node => {
    const attr = name => node.attrs?.find(item => item.name === name);
    return {
      get value() { return attr('value')?.value || ''; },
      set value(value) { attr('value').value = value; },
      matches(selector) { return attr('class')?.value.split(' ').includes(selector.slice(1)); },
      querySelectorAll(selector) { return descendants(node).map(wrap).filter(child => child.matches(selector)); },
      querySelector(selector) { return this.querySelectorAll(selector)[0]; }
    };
  };
  const card = wrap(parsed);
  assert.deepEqual(structuredClone(c.collectSessionModuleEditorPage(card, {}).sessionGuests), [guest]);
  card.querySelector('.me-guest-name').value = '';
  assert.ok(!('sessionGuests' in c.collectSessionModuleEditorPage(card, scene([guest]))));
});

test('Gäste sind durchsuchbare manuelle Vorlagen, echte Figuren und gesperrte Namen haben Vorrang', () => {
  const c = runtime();
  const element = () => ({
    dataset: {}, style: {}, children: [],
    get classList() { return { remove() {}, toggle() {}, contains: key => key === 'active' || this.className.split(' ').includes(key) }; },
    getAttribute() {}, setAttribute() {}, appendChild(node) { this.children.push(node); },
    replaceChildren(node) { this.children = node.children; },
    querySelectorAll(selector = '') { return selector.includes('.cf-char-picker-group') ? this.children : this.children.filter(child => child.dataset.action); }
  });
  const nodes = {};
  const get = id => nodes[id] ??= element();
  const options = () => get('cf-char-picker').querySelectorAll();
  Object.assign(c.document, { createElement: element, createDocumentFragment: element, getElementById: get, querySelectorAll: options });
  const records = [{ id: 'one', name: 'Morgan', aliases: ['Maël'], playerOwner: 'erdi' }];
  const other = { name: 'Bryn', role: 'Matrose', portrait: './bryn.png' };
  const thread = { kind: 'session', page: scene([guest, other, { name: 'Lord Mael' }, { name: 'Morgan' }]) };
  Object.assign(c, { getCurrentCommentThread: () => thread, getAllCharacterRecords: () => records,
    getAvailableCommentCharacters: () => records, getAvailableCommentCharacterById: id => records.find(actor => actor.id === id) });
  c.renderCharPickerInForm();
  assert.deepEqual(options().map(button => button.dataset.action), ['select-comment-guest', 'select-comment-guest', 'select-comment-character']);
  const [first, second] = options();
  const headings = get('cf-char-picker').children.filter(node => !node.dataset.action);
  assert.equal(get('cf-char-picker').dataset.sessionGuests, 'true');
  assert.deepEqual(headings.map(node => node.hidden), [false, false]);
  assert.ok(!('id' in first.dataset));
  assert.match(first.innerHTML, /gwen.png\?v=1&amp;size=2/);
  get('cf-char-search').value = 'Lotsin';
  c.applyCommentCharacterFilter();
  assert.equal(first.style.display, '');
  assert.equal(second.style.display, 'none');
  assert.deepEqual(headings.map(node => node.hidden), [false, true]);
  get('cf-char-search').value = '';
  c.applyCommentCharacterFilter();
  const click = button => c.handleCommentFormActionClick({ preventDefault() {}, target: Object.assign(button, { closest: () => button }) });
  click(first);
  assert.equal(vm.runInContext('_manualMode && _selectedCharId === null', c), true);
  assert.equal(get('cf-name').value, guest.name);
  assert.equal(get('cf-title').value, guest.role);
  assert.equal(get('cf-portrait-url').value, guest.portrait);
  click(second);
  assert.equal(get('cf-name').value, other.name);
  assert.equal(get('cf-portrait-url').value, other.portrait);
  first.disabled = true;
  click(first);
  assert.equal(get('cf-name').value, other.name);
  first.disabled = false;
  records.push({ name: 'Gwen', playerOwner: 'patrick' });
  click(first);
  assert.equal(get('cf-name').value, other.name);
  click(options()[2]);
  assert.equal(vm.runInContext('!_manualMode && _selectedCharId === "one"', c), true);
  assert.equal(get('cf-manual-fields').style.display, 'none');
  assert.equal(get('cf-manual-toggle').textContent, '+ Manuell eingeben');
  for (const mode of ['narrator', 'creature']) assert.equal(c.getCommentSessionGuests(mode).length, 0);
  thread.page = scene([]);
  assert.equal(c.getCommentSessionGuests('charakter').length, 0);
  c.renderCharPickerInForm();
  assert.equal(get('cf-char-picker').dataset.sessionGuests, undefined);
});
