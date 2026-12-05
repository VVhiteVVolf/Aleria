import test from 'node:test';
import assert from 'node:assert/strict';
import { CELTIGERNS_WACHT_SERVICE_FAMILIES } from '../assets/js/data/celtigerns-wacht-families/family-records.js';
import { HOUSE_ARTH_FAMILY } from '../assets/js/data/house-arth-family.js';
import {
  buildRelationshipMatrix, createRelationshipMatrixModel
} from '../assets/js/modules/relationship-matrix/relationship-matrix-model.js';
import { renderRelationshipMatrix } from '../assets/js/modules/relationship-matrix/relationship-matrix-renderer.js';

test('relationship reasons remain readable and are rendered as escaped text', () => {
  const matrix = buildRelationshipMatrix({ document: { id: 'reason' }, persons: ['a', 'b'].map(id => ({ id, name: id })),
    partnerships: [{ id: 'affair', participantIds: ['a', 'b'], type: 'affair', notes: 'Durchgebrannt nach Aberon <script>test</script>' }] }, 'a');
  const html = renderRelationshipMatrix(matrix);
  assert.match(html, /Durchgebrannt nach Aberon &lt;script&gt;test&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});

test('Owains Affären bleiben getrennte Familien mit ihren jeweiligen Kindern', () => {
  const matrix = buildRelationshipMatrix(HOUSE_ARTH_FAMILY, 'owain-draig');
  assert.equal(matrix.partnerships.groups.length, 2);
  assert.deepEqual(matrix.partnerships.groups.find(group => group.partnership.id === 'affair-owain-sylvia').children.map(child => child.person.id), ['siana-draig']);
  assert.deepEqual(matrix.partnerships.groups.find(group => group.partnership.id === 'affair-owain-esyllt').children.map(child => child.person.id), ['amadia-draig']);
  const html = renderRelationshipMatrix(matrix);
  assert.match(html, /data-matrix-partnership-id="affair-owain-sylvia"/);
  assert.match(html, /Unehelich/);
  assert.doesNotMatch(html, /erste Ehe|zweite Ehe|onclick=/i);
});
test('Eine Affäre erzeugt keine automatisch behauptete Stief- oder Schwiegerfamilie', () => {
  const matrix = buildRelationshipMatrix(HOUSE_ARTH_FAMILY, 'siana-draig');
  const esyllt = matrix.sections.flatMap(section => section.entries).find(entry => entry.person.id === 'esyllt-arth');
  assert.equal(esyllt?.kinds.includes('step-parent') || false, false);
  const owain = buildRelationshipMatrix(HOUSE_ARTH_FAMILY, 'owain-draig');
  const afal = owain.sections.flatMap(section => section.entries).find(entry => entry.person.id === 'afal-arth');
  assert.ok(afal.labels.includes("Vater von Sylvia O'Cenyr"));
  assert.equal(afal.labels.includes('Schwiegervater'), false);
});
test('Mehrdeutige Kinderzuordnung bleibt ausdrücklich offen', () => {
  const input = { document: { id: 'test' }, persons: ['a', 'b', 'child'].map(id => ({ id, name: id })), partnerships: [
    { id: 'first', participantIds: ['a', 'b'], type: 'affair' }, { id: 'second', participantIds: ['a', 'b'], type: 'marriage' }
  ], parentages: [{ id: 'birth', childId: 'child', parentIds: ['a', 'b'], type: 'biological' }] };
  const matrix = buildRelationshipMatrix(input, 'a');
  assert.equal(matrix.partnerships.groups.every(group => group.children.length === 0), true);
  assert.deepEqual(matrix.partnerships.unassignedChildren.map(person => person.id), ['child']);
});

test('Haus Macrell hält Nerys’ zweite Elternlinie offen', () => {
  const family = CELTIGERNS_WACHT_SERVICE_FAMILIES.find(record => record.document.id === 'haus-macrell');
  const model = createRelationshipMatrixModel(family);
  const rheweth = model.forPerson('planung-macrell-nerys-mittlere-schwester');
  const siblings = rheweth.sections.find(section => section.id === 'collateral').entries;
  assert.deepEqual(siblings.find(entry => entry.person.id === 'nerys-macrell').labels, ['Schwester']);

  const madoc = model.forPerson('madoc-macrell');
  const marriage = madoc.partnerships.groups.find(group => group.partnership.id === 'heirat-madoc-macrell');
  assert.equal(marriage.children.find(child => child.person.id === 'nerys-macrell').jointParentage, false);
  assert.equal(marriage.children.find(child => child.person.id === rheweth.focusPerson.id).jointParentage, true);

  const nerys = model.forPerson('nerys-macrell');
  assert.deepEqual(nerys.sections.find(section => section.id === 'ancestors').entries
    .filter(entry => entry.kinds.includes('parent')).map(entry => entry.person.id), ['madoc-macrell']);
  assert.ok(!nerys.sections.flatMap(section => section.entries)
    .some(entry => entry.person.id === 'partner-madoc-macrell' && entry.kinds.includes('step-parent')));
  const partner = model.forPerson('partner-madoc-macrell');
  assert.ok(!partner.sections.flatMap(section => section.entries)
    .some(entry => entry.person.id === 'nerys-macrell' && entry.kinds.includes('step-child')));
});

test('Unterschiedliche bekannte Eltern belegen Halbgeschwister, zwei anonyme Plätze genügen dafür nicht', () => {
  const family = {
    document: { id: 'half-siblings' },
    persons: [
      { id: 'focus', name: 'Iona' }, { id: 'other-child', name: 'Megan', sex: 'female' },
      { id: 'shared', name: 'Tarian' }, { id: 'left', name: 'Éléa' }, { id: 'right', name: 'Gwenda' }
    ],
    parentages: [
      { id: 'focus-parents', childId: 'focus', parentIds: ['shared', 'left'], type: 'biological' },
      { id: 'other-parents', childId: 'other-child', parentIds: ['shared', 'right'], type: 'biological' }
    ]
  };
  const siblingLabels = input => buildRelationshipMatrix(input, 'focus').sections
    .find(section => section.id === 'collateral').entries[0].labels;
  assert.deepEqual(siblingLabels(family), ['Halbschwester']);

  const uncertain = structuredClone(family);
  uncertain.persons.find(person => person.id === 'left').name = 'Unbekannte Partnerin';
  uncertain.persons.find(person => person.id === 'right').name = 'Unbekannte Partnerin';
  assert.deepEqual(siblingLabels(uncertain), ['Schwester']);
});

test('Eine ausdrücklich eingetragene Stiefbeziehung bleibt bei offener Elternschaft sichtbar', () => {
  const family = {
    document: { id: 'recorded-step-parent' },
    persons: [{ id: 'a', name: 'Aed' }, { id: 'b', name: 'Bera' }, { id: 'child', name: 'Cait' }],
    partnerships: [{ id: 'union', participantIds: ['a', 'b'], type: 'marriage' }],
    parentages: [
      { id: 'parentage', childId: 'child', parentIds: ['a'], type: 'biological', partnershipId: 'union' },
      { id: 'step-link', childId: 'child', parentIds: ['b'], type: 'step' }
    ]
  };
  const matrix = buildRelationshipMatrix(family, 'child');
  assert.ok(matrix.sections.find(section => section.id === 'bonds').entries
    .some(entry => entry.person.id === 'b' && entry.kinds.includes('step-parent')));
});

test('Öffentliche Zuordnung und biologische Abstammung sind getrennte Belege', () => {
  const family = {
    document: { id: 'matrix-evidence' },
    persons: [
      { id: 'mother', name: 'Alwen', sex: 'female' },
      { id: 'legal', name: 'Gethin', sex: 'male' },
      { id: 'biological', name: 'Tarian', sex: 'male' },
      { id: 'child', name: 'Eira' }
    ],
    partnerships: [
      { id: 'marriage', participantIds: ['mother', 'legal'], type: 'marriage' },
      { id: 'affair', participantIds: ['mother', 'biological'], type: 'affair', status: 'secret', visibility: 'secret' }
    ],
    parentages: [
      { id: 'attributed', childId: 'child', parentIds: ['mother', 'legal'], type: 'biological',
        partnershipId: 'marriage', extensions: { publicParentage: true } },
      { id: 'actual', childId: 'child', parentIds: ['mother', 'biological'], type: 'biological',
        partnershipId: 'affair', visibility: 'secret', extensions: { biologicalTruth: true } }
    ]
  };
  const model = createRelationshipMatrixModel(family);
  const mother = model.forPerson('mother');
  const recordedEvidence = mother.partnerships.groups.flatMap(group => group.children
    .filter(child => child.person.id === 'child').map(child => child.evidence));
  assert.deepEqual(recordedEvidence, ['public-attribution', 'biological-truth']);

  const child = model.forPerson('child');
  const ancestors = child.sections.find(section => section.id === 'ancestors').entries;
  assert.equal(ancestors.find(entry => entry.person.id === 'legal').labels[0], 'Öffentlich als Vater geführt');
  assert.equal(ancestors.find(entry => entry.person.id === 'biological').labels[0], 'Biologischer Vater');

  const publicModel = createRelationshipMatrixModel(family, { publicOnly: true });
  assert.equal(publicModel.forPerson('mother').partnerships.groups.length, 1);
  assert.ok(publicModel.forPerson('child').sections.find(section => section.id === 'ancestors').entries
    .every(entry => entry.person.id !== 'biological'));
});

test('Die Beziehungsmatrix zeigt Lebensdaten einmal, wenn eine Person weder Haus noch Titel hat', () => {
  const family = { document: { id: 'life-line' }, persons: [{ id: 'a', name: 'A' },
    { id: 'b', name: 'B', birth: '1699', status: 'alive' }],
  partnerships: [{ id: 'couple', participantIds: ['a', 'b'], type: 'affair' }] };
  const html = renderRelationshipMatrix(buildRelationshipMatrix(family, 'a'));
  const partnerCard = html.match(/data-matrix-person-id="b"[^]*?<\/button>/)?.[0];
  assert.ok(partnerCard);
  assert.equal(partnerCard.match(/1699/g).length, 1);
});

test('Eine zusätzliche Vormundschaft verschiebt Eltern und Kinder nicht aus der direkten Linie', () => {
  const model = createRelationshipMatrixModel({
    document: { id: 'adoption' },
    persons: [{ id: 'parent', name: 'Elternperson', sex: 'male' }, { id: 'child', name: 'Kind', sex: 'female' }],
    parentages: [
      { id: 'ward', childId: 'child', parentIds: ['parent'], type: 'foster' },
      { id: 'adopted', childId: 'child', parentIds: ['parent'], type: 'adoptive' }
    ]
  });
  const child = model.forPerson('child');
  assert.equal(child.relationshipCount, 1);
  assert.deepEqual(child.sections.find(section => section.id === 'ancestors').entries[0].labels, ['Vater', 'Vormund']);
  assert.equal(child.sections.find(section => section.id === 'bonds').entries.length, 0);
  const parent = model.forPerson('parent');
  assert.equal(parent.relationshipCount, 1);
  assert.deepEqual(parent.sections.find(section => section.id === 'descendants').entries[0].labels, ['Tochter', 'Mündel']);
});

test('Eine beendete Ehe bleibt sichtbar und erzeugt keine aktuelle Stief- oder Schwiegerrolle', () => {
  const family = {
    document: { id: 'divorce' },
    persons: ['focus', 'former', 'father', 'stepchild'].map(id => ({ id, name: id, sex: 'male' })),
    partnerships: [{ id: 'old-marriage', participantIds: ['focus', 'former'], type: 'marriage', status: 'divorced' }],
    parentages: [
      { id: 'father', childId: 'former', parentIds: ['father'], type: 'biological' },
      { id: 'stepchild', childId: 'stepchild', parentIds: ['former'], type: 'biological' }
    ]
  };
  const matrix = buildRelationshipMatrix(family, 'focus');
  const bonds = matrix.sections.find(section => section.id === 'bonds').entries;
  assert.deepEqual(bonds.find(entry => entry.person.id === 'former').labels, ['Ehemann (geschieden)']);
  assert.deepEqual(bonds.find(entry => entry.person.id === 'father').labels, ['Vater von former']);
  assert(!bonds.some(entry => entry.person.id === 'stepchild'));
  assert.equal(matrix.partnerships.groups[0].presentation.status, 'Geschieden');
});

test('Zeitsprunganker begründen keine direkte Elternschaft und überdecken keine belegte Beziehung', () => {
  const family = {
    document: { id: 'time-gap' },
    persons: ['anchor', 'parent', 'child', 'other'].map(id => ({ id, name: id })),
    parentages: [
      { id: 'planned', childId: 'other', parentIds: ['anchor'], type: 'claimed', extensions: { timeJumpId: 'gap', timeJumpCreated: true } },
      { id: 'mapped', childId: 'child', parentIds: ['anchor'], type: 'claimed',
        extensions: { timeJumpId: 'gap', timeJumpPrevious: { parentIds: ['parent'], type: 'biological' } } }
    ]
  };
  const before = structuredClone(family);
  const model = createRelationshipMatrixModel(family);
  assert.deepEqual(model.forPerson('child').sections.find(section => section.id === 'ancestors').entries.map(entry => entry.person.id), ['parent']);
  assert.equal(model.forPerson('anchor').relationshipCount, 0);
  assert.equal(model.forPerson('other').relationshipCount, 0);
  assert.deepEqual(family, before);
});

test('Die öffentliche Projektion blendet vertrauliche Verbindungen und Abstammungen aus', () => {
  const family = {
    document: { id: 'visibility' },
    persons: ['focus', 'partner', 'child'].map(id => ({ id, name: id })),
    partnerships: [{ id: 'secret-link', participantIds: ['focus', 'partner'], type: 'marriage', status: 'secret', notes: 'vertraulich' }],
    parentages: [{ id: 'hidden-child', childId: 'child', parentIds: ['focus'], type: 'biological', visibility: 'restricted' }]
  };
  assert.equal(buildRelationshipMatrix(family, 'focus').relationshipCount, 2);
  const matrix = buildRelationshipMatrix(family, 'focus', { publicOnly: true });
  assert.equal(matrix.relationshipCount, 0);
  assert.equal(matrix.partnerships.groups.length, 0);
  assert.doesNotMatch(renderRelationshipMatrix(matrix), /vertraulich|data-matrix-person-id="(?:child|partner)"/);
  assert(!createRelationshipMatrixModel(family).hasPerson('unavailable'));
});
