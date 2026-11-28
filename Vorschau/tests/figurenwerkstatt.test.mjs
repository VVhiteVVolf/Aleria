import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createConcept, decodeConcepts, encodeConcepts, mergeConcepts, conceptsForExport, deleteConcept } from '../Figurenwerkstatt/concept-drafts.mjs';
import { createConceptCatalogs, filterCatalog, conceptReferenceHref } from '../Figurenwerkstatt/concept-catalogs.mjs';
import { renderConceptEditor } from '../Figurenwerkstatt/concept-editor.mjs';
import { CONCEPT_TYPES } from '../Figurenwerkstatt/concept-schema.mjs';
import { CONCEPT_STORAGE_KEY, createConceptStore } from '../Figurenwerkstatt/concept-store.mjs';
import { inferMediaFormat, renderMedia, safeConceptUrl } from '../Figurenwerkstatt/concept-media.mjs';
import { addConceptExamples, createConceptExamples } from '../Figurenwerkstatt/concept-examples.mjs';
import { CAER_YSGELLFOR_PITCH, CONCEPT_EXAMPLES, exampleArt } from '../Figurenwerkstatt/concept-example-catalog.mjs';
import { addTopicDecision, decisionSheet, mainImageMatches, selectMainImage, setDecisionStatus } from '../Figurenwerkstatt/concept-decisions.mjs';

test('both kinds have independent templates with three variants, four paragraphs and eight bullets', () => {
  for (const kind of ['character', 'house']) {
    const draft = createConcept(kind, kind, 1);
    const type = CONCEPT_TYPES[kind];
    const identity = type.tabs.find(tab => tab.id === 'identity');
    assert.equal(identity.groups[0].fields.length, 4);
    assert.equal(draft.rows.traits.length, 8);
    assert.equal(draft.rows.images.length, 3);
    assert.deepEqual(decodeConcepts(encodeConcepts([draft]))[0], draft);
  }
  assert.deepEqual(createConcept('house').rows.members, []);
  assert.deepEqual(createConcept('character').rows.companions, []);
});

test('the four new templates round-trip in the same map with their own sections and picture formats', () => {
  const templates = {
    place: { format: 'landscape', lists: ['landmarks', 'residents'] },
    faction: { format: 'square', lists: ['ranks', 'bases', 'assets'] },
    creature: { format: 'portrait', lists: ['traits', 'abilities', 'encounters'] },
    item: { format: 'square', lists: ['editions', 'effects'] }
  };
  const map = ['character', 'house', ...Object.keys(templates)].map(kind => createConcept(kind, kind, 1));
  for (const draft of map.slice(2)) {
    const type = CONCEPT_TYPES[draft.kind];
    const { format, lists } = templates[draft.kind];
    assert.deepEqual(draft.rows.images.map(row => row.format), [format, format, format]);
    const visibleLists = type.tabs.flatMap(tab => tab.lists);
    assert.deepEqual(visibleLists.toSorted(), Object.keys(type.lists).toSorted());
    for (const key of ['images', 'decisions', 'relations', 'timeline', 'sources', ...lists]) {
      assert(visibleLists.includes(key));
    }
    draft.rows.relations.push({
      id: 'reference', category: Object.keys(type.relationGroups)[0], source: '/Kontinente/index.html',
      target: { type: 'draft', id: draft.kind === 'place' ? 'faction' : 'place', name: 'Arbeitsname' }
    });
    const fields = type.tabs.flatMap(tab => tab.groups.flatMap(group => group.fields.map(field => field.id)));
    assert.equal(new Set(fields).size, fields.length);
    assert(type.decisionTopics.every(topic => topic.fields.every(id => fields.includes(id))));
  }
  assert.deepEqual(decodeConcepts(encodeConcepts(map)), map);
});

test('six fictional samples round-trip with resolved cross-links, picture variants and decisions', async () => {
  const examples = createConceptExamples(1);
  assert.deepEqual(decodeConcepts(encodeConcepts(examples)), examples);
  const versionTwo = { ...JSON.parse(encodeConcepts(examples.slice(0, 2))), version: 2 };
  assert.deepEqual(decodeConcepts(JSON.stringify(versionTwo)), examples.slice(0, 2));
  const [figure, house, place, faction, creature, item] = examples;
  assert.equal(figure.rows.relations.find(row => row.target?.type === 'draft').target.id, house.id);
  assert.equal(house.rows.members.find(row => row.target?.type === 'draft').target.id, figure.id);
  assert.equal(faction.rows.bases[0].target.id, place.id);
  assert.equal(figure.rows.companions[0].target.id, creature.id);
  assert.equal(item.rows.relations[0].target.id, faction.id);
  for (const draft of [figure, house, creature]) {
    assert.equal(draft.rows.traits.length, 8);
    assert(draft.rows.traits.every(row => row.name && row.note && row.icon.src));
  }
  const identities = new Set(examples.map(draft => draft.id));
  for (const draft of examples) {
    assert.equal(draft.rows.images.length, 3);
    assert(draft.rows.images.every(row => row.name && row.url && row.note));
    assert.equal(draft.mainImage.url, CONCEPT_EXAMPLES[draft.kind].image);
    assert(draft.rows.decisions.some(row => row.status === 'confirmed'));
    assert(draft.rows.decisions.some(row => row.status !== 'confirmed'));
    for (const { target } of Object.values(draft.rows).flat()) {
      if (target?.type === 'draft') assert(identities.has(target.id), target.id);
    }
  }
  const links = new Set([...examples.flatMap(draft => draft.rows.images.map(row => row.url)), figure.rows.companions[0].image]);
  assert.equal(links.size, 17);
  for (const link of links) await access(new URL(`../Figurenwerkstatt/${link}`, import.meta.url));
});

test('opening the examples inserts missing drafts and upgrades stock art without overwriting edits', () => {
  const [figure, house] = createConceptExamples(1);
  const original = exampleArt('mared-reisekleidung', 1);
  const draft = {
    ...figure,
    fields: { ...figure.fields, name: 'Eigener Arbeitsname' },
    mainImage: { ...figure.mainImage, url: original, title: 'Mein Hauptbild' },
    rows: { ...figure.rows, images: [
      { ...figure.rows.images[0], url: original, note: 'Meine Notiz' },
      { ...figure.rows.images[1], url: 'https://example.org/meine-fassung.webp' },
      figure.rows.images[2]
    ] }
  };
  const custom = createConcept('character', 'mein-entwurf', 1);
  custom.rows.images[0].url = original;
  const result = addConceptExamples([draft, house, custom], draft.id, 2);
  assert.equal(result.addedCount, 4);
  assert.deepEqual(result.drafts[0].fields, draft.fields);
  assert.deepEqual(result.drafts[0].mainImage, { ...draft.mainImage, url: exampleArt('mared-reisekleidung') });
  assert.equal(result.drafts[0].rows.images[0].note, 'Meine Notiz');
  assert.deepEqual(result.drafts[0].rows.images[1], draft.rows.images[1]);
  assert.equal(result.drafts[1], house);
  assert.equal(result.drafts[2], custom);
  assert.equal(addConceptExamples(result.drafts, draft.id, 3).drafts, result.drafts);
});

test('Caer Ysgellfor opens as a separate place pitch with six established residents and a provisional image', async () => {
  const initial = createConceptExamples(1);
  const id = CAER_YSGELLFOR_PITCH.reference.id;
  const { addedCount, drafts } = addConceptExamples(initial, id, 2);
  assert.equal(addedCount, 1);
  const pitch = drafts.at(-1);
  assert.equal(pitch.id, id);
  assert.equal(pitch.mainImage, null);
  assert.equal(pitch.rows.images[0].url, CAER_YSGELLFOR_PITCH.image);
  assert.match(pitch.fields.map, /[?&]pin=gwynthor-marking-091$/);
  assert.deepEqual(pitch.rows.residents.map(row => row.target?.name ?? row.name), [
    'Rhydric Argall', 'Perwyn Argall', 'Madog Ysgellfor', 'Angharad', 'Gwenonwy Ysgellfor', 'Iorwerth Ysgellfor'
  ]);
  assert(pitch.rows.residents.every(row => row.source.includes('&person=')));
  assert.deepEqual(pitch.rows.residents.slice(0, 2).map(row => row.target.id), [
    'person--haus-argall--rhydric-argall', 'person--haus-argall--perwyn-argall'
  ]);
  for (const row of pitch.rows.residents.slice(0, 2)) await access(new URL('../..' + row.image, import.meta.url));
  await access(new URL('../Figurenwerkstatt/' + pitch.rows.images[0].url, import.meta.url));
  assert.deepEqual(decodeConcepts(encodeConcepts(drafts)), drafts);
  assert.equal(addConceptExamples(drafts, id, 3).drafts, drafts);
});

test('existing image links keep automatic framing and explicit formats survive transfer', () => {
  const draft = createConcept('house', 'test-house', 1);
  draft.rows.images[0] = { id: 'a', url: './wappen.webp' };
  draft.rows.images[1] = { id: 'b', url: './wappenstudie.webp', format: 'square' };
  assert.deepEqual(decodeConcepts(encodeConcepts([draft]))[0], draft);
  assert.equal(inferMediaFormat(768, 1152), 'portrait');
  assert.equal(inferMediaFormat(768, 768), 'square');
  assert.equal(inferMediaFormat(1152, 768), 'landscape');
  assert.match(renderMedia(draft.rows.images[0].url, 'Wappen', { fallbackFormat: 'square' }), /data-media-format="square" data-media-auto/);
  assert.doesNotMatch(renderMedia(draft.rows.images[1].url, 'Wappenstudie', { format: 'square' }), /data-media-auto/);
  assert.doesNotMatch(renderMedia(draft.rows.images[0].url, 'Wappen', { preview: false }), /data-media-format/);
});

test('older exports keep image variants and favorites as editable draft data', () => {
  const draft = createConcept('character', 'legacy-figure', 1);
  draft.rows.images[0].url = './portraet.webp';
  draft.favorite = 'a';
  const { mainImage, ...legacy } = draft;
  const { decisions, ...rows } = legacy.rows;
  const [loaded] = decodeConcepts(JSON.stringify({ schema: 'aleria.preparation.concepts', version: 1, drafts: [{ ...legacy, rows }] }));
  assert.deepEqual(loaded, draft);
});

test('the selected main image captures its file and format when variants are edited later', () => {
  const draft = createConcept('house', 'musterhaus', 1);
  draft.rows.images[0] = { id: 'a', name: 'Wappen', url: './wappen.webp', format: 'square' };
  assert.equal(selectMainImage(draft, 'b'), draft);
  const chosen = selectMainImage(draft, 'a');
  assert(mainImageMatches(chosen.mainImage, draft.rows.images[0]));
  chosen.rows.images[0] = { id: 'a', name: 'Weitere Skizze', url: './skizze.webp', format: 'portrait' };
  assert(!mainImageMatches(chosen.mainImage, draft.rows.images[0]));
  assert.deepEqual(decodeConcepts(encodeConcepts([chosen]))[0].mainImage,
    { variantId: 'a', title: 'Wappen', url: './wappen.webp', format: 'square' });
  assert.throws(() => decodeConcepts(encodeConcepts([{
    ...chosen, mainImage: { ...chosen.mainImage, url: 'javascript:example' }
  }])), /ungültige Entwurfsdaten/);
});

test('decision topics take a snapshot, reopen for revisions and export approved and open choices', () => {
  const draft = createConcept('house', 'haus', 1);
  draft.fields.seat = 'Gelynwacht';
  const prepared = addTopicDecision(draft, 'seat');
  assert.equal(addTopicDecision(prepared, 'seat'), prepared);
  assert.equal(addTopicDecision(prepared, 'identity'), prepared);
  const [row] = prepared.rows.decisions;
  assert.equal(row.name, 'Hauptsitz & Region');
  assert.equal(row.result, 'Hauptsitz · Gelynwacht');
  const empty = { id: 'offen', name: 'Bündnis' };
  assert.equal(setDecisionStatus(empty, 'confirmed'), empty);
  const confirmed = setDecisionStatus({ ...row, reason: 'Schützt den Übergang.' }, 'confirmed');
  assert.equal(confirmed.status, 'confirmed');
  assert.deepEqual(setDecisionStatus(confirmed, 'open'), { ...confirmed, status: 'open' });
  prepared.rows.decisions = [confirmed, { ...empty, alternatives: 'Die Uferhöfe' }];
  assert.deepEqual(decodeConcepts(encodeConcepts([prepared]))[0], prepared);
  assert.match(decisionSheet(prepared), /Festgelegt\n\nHauptsitz & Region\nHauptsitz · Gelynwacht\nBegründung\nSchützt den Übergang\./);
  assert.match(decisionSheet(prepared), /Offen\n\nBündnis\nAuswahl offen\nAlternativen\nDie Uferhöfe/);
  prepared.rows.decisions.push({ ...empty, id: 'invalid', status: 'confirmed' });
  assert.throws(() => decodeConcepts(encodeConcepts([prepared])), /ungültige Entwurfsdaten/);
});

test('transferring linked drafts into a populated workspace remaps just the imported graph', () => {
  const character = createConcept('character', 'char', 1);
  const house = createConcept('house', 'house', 1);
  house.fields.name = 'Haus Fiktiv';
  character.rows.relations.push({
    id: 'relation-1', category: 'allies', target: { type: 'draft', id: 'house', name: 'Alter Arbeitsname' }
  });
  const exported = conceptsForExport([character, house]);
  assert.equal(exported[0].rows.relations[0].target.name, 'Haus Fiktiv');
  assert.equal(conceptsForExport([character, house], 'char').length, 1);
  const ids = ['copy-char', 'copy-house'];
  const current = [character, house];
  const { drafts, added } = mergeConcepts(current, decodeConcepts(encodeConcepts(exported)), () => ids.shift(), 2);
  assert.deepEqual(drafts.slice(0, 2), current);
  assert.deepEqual(added.map(draft => draft.id), ['copy-char', 'copy-house']);
  assert.equal(added[0].rows.relations[0].target.id, 'copy-house');
  house.fields.name = 'Neuer Name';
  const remaining = deleteConcept(drafts, 'house');
  assert.equal(remaining[0].rows.relations[0].target.name, 'Neuer Name');
  assert.equal(remaining[1].rows.relations[0].target.id, 'copy-house');
});

test('bad schemas, duplicate IDs, foreign fields and invalid relation tabs fail validation', () => {
  assert.throws(() => decodeConcepts('[]'), /anderen Werkstatt/);
  assert.throws(() => decodeConcepts('invalid'), /kein lesbares JSON/);
  const draft = createConcept('character', 'a', 1);
  assert.throws(() => decodeConcepts(encodeConcepts([draft, draft])), /ungültige Entwurfsdaten/);
  assert.throws(() => decodeConcepts(encodeConcepts([{ ...draft, fields: { rank: 'Junker' } }])), /ungültige Entwurfsdaten/);
  draft.rows.relations.push({ id: '1', category: 'lieges' });
  assert.throws(() => decodeConcepts(encodeConcepts([draft])), /ungültige Entwurfsdaten/);
});

test('the live sources contain selectable icons, known figures and known house URLs', async () => {
  const read = async url => ({ ok: true, json: async () => JSON.parse(await readFile(url, 'utf8')) });
  const load = createConceptCatalogs(read);
  const [personality, development, characters, houses] = await Promise.all([
    load('personality'), load('development'), load('character'), load('house')
  ]);
  const matches = filterCatalog(personality, 'Grosszugig');
  assert.equal(matches[0].name, 'Großzügig');
  const heart = development.find(icon => icon.name === 'Mutiges Herz');
  for (const icon of [matches[0], heart]) await access(new URL('../..' + icon.src, import.meta.url));
  const gawain = characters.find(character => character.name === 'Gawain Draig');
  const gafyr = houses.find(house => house.name === 'Haus Gafyr');
  assert.match(conceptReferenceHref(gawain), /Almanach\.html\?character=[\w.-]+$/);
  assert.match(conceptReferenceHref(gafyr), /haus\.html\?haus=haus-gafyr$/);
  assert(houses.some(house => house.id === 'haus-mac-ard-cumhaill'));
});

test('parallel editors merge distinct changes and a failed storage write remains exportable', async () => {
  const entry = createConcept('character', 'one', 1);
  let value = encodeConcepts([entry]);
  let rejectWrites = false;
  const storage = {
    getItem(key) { assert.equal(key, CONCEPT_STORAGE_KEY); return value; },
    setItem(_, next) {
      if (rejectWrites) throw new Error('full');
      value = next;
    }
  };
  let queue = Promise.resolve();
  const locks = { request(_, task) { const next = queue.then(task); queue = next; return next; } };
  const first = createConceptStore({ getStorage: () => storage, locks });
  const second = createConceptStore({ getStorage: () => storage, locks });
  const edit = (key, next) => drafts => drafts.map(draft => ({ ...draft, fields: { ...draft.fields, [key]: next } }));
  await Promise.all([first.transact(edit('name', 'Entwurf')), second.transact(edit('origin', 'Herkunft'))]);
  assert.deepEqual(decodeConcepts(value)[0].fields, { stage: 'idea', name: 'Entwurf', origin: 'Herkunft' });
  rejectWrites = true;
  await second.transact(edit('notes', 'Im Tab erhalten'));
  assert.match(second.error, /per JSON-Export/);
  assert.equal(second.refresh()[0].fields.notes, 'Im Tab erhalten');
  assert.equal(decodeConcepts(value)[0].fields.notes, undefined);
  rejectWrites = false;
  await second.transact(edit('author', 'Patrick'));
  assert.equal(decodeConcepts(value)[0].fields.notes, 'Im Tab erhalten');
  assert.equal(second.error, '');
});

test('malformed saved data is kept intact while a new draft can be exported from memory', async () => {
  let stored = '{private draft fragment';
  const store = createConceptStore({
    getStorage: () => ({ getItem: () => stored, setItem: (_, value) => { stored = value; } }),
    locks: null
  });
  assert.deepEqual(store.refresh(), []);
  await store.transact(() => [createConcept('house', 'h', 1)]);
  assert.match(store.error, /nicht lesbar/);
  assert.equal(stored, '{private draft fragment');
  assert.equal(store.refresh()[0].id, 'h');
});

test('image links are restricted to web and site URLs and draft prose is escaped', () => {
  for (const value of ['javascript:alert(1)', 'data:image/svg+xml,example', '//foreign.test/image.png', '/\\foreign.test/image.png', 'https://user:pass@example.org/']) {
    assert.equal(safeConceptUrl(value), '');
  }
  assert.equal(safeConceptUrl('/AleriaAlmanach/media/my portrait.webp'), '/AleriaAlmanach/media/my portrait.webp');
  assert.equal(safeConceptUrl('https://example.org/portrait.webp'), 'https://example.org/portrait.webp');
  const draft = createConcept('character', 'one', 1);
  draft.fields.name = '<script>alert(1)</script>';
  draft.fields.pitch = '</textarea><img src=x onerror=alert(1)>';
  const editor = renderConceptEditor(draft, {
    section: CONCEPT_TYPES.character.tabs[0], relationship: 'family', drafts: [draft], reading: false
  });
  assert.doesNotMatch(editor, /<script>|<img src=x/);
  assert.match(editor, /&lt;\/textarea&gt;/);
});
