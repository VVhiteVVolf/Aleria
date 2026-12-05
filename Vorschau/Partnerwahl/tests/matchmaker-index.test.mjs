import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MATCHMAKER_RELATIONSHIPS,
  createMatchmakerIndex,
  matchmakerSubjects,
  rankMatchmakerCandidates
} from '../model/matchmaker-index.mjs';

const gwynthor = { kingdom: 'Cenyr', county: 'Celtigerns Wacht', barony: 'Llamreis Ankunft', seat: 'Gwynthor', rankId: 'knight' };
const male = { sex: 'male' };
const female = { sex: 'female' };

function person(id, birth, options = {}) {
  return { id, worldPersonId: `world-${id}`, name: id, birth, status: 'alive', familyRole: 'core', sex: 'unknown', ...options };
}

function record(id, {
  people = [], relationships = [], parentages = [], cadetBranches = [], location = gwynthor,
  folderPath = [location.kingdom, location.county, location.barony, location.seat].filter(Boolean), founderPartnershipId = '',
  houseId = `house-${id}`
} = {}) {
  return {
    id, title: `Haus ${id}`, folderPath,
    family: {
      document: { id, title: `Haus ${id}`, houseProfile: location }, lineage: { houseId, founderPartnershipId },
      persons: people.map(item => ({ houseId, ...item })), partnerships: relationships, parentages, cadetBranches
    }
  };
}

function marriage(id, first, second, options = {}) {
  return { id, type: 'marriage', status: 'active', visibility: 'public', participantIds: [first, second], ...options };
}

function parentage(childId, parentIds, options = {}) {
  return { childId, parentIds, type: 'biological', visibility: 'public', ...options };
}

function results(index, subjectId, relationshipType = 'marriage') {
  return rankMatchmakerCandidates(index, { subjectId: `world-${subjectId}`, relationshipType });
}

function resultIds(index, subjectId, relationshipType) {
  return results(index, subjectId, relationshipType).map(result => result.candidate.personId);
}

test('unregistered house identifiers do not merge unrelated families in feud planning', () => {
  const index = createMatchmakerIndex([
    record('A', { houseId: '', people: [person('Ausgang', '1710'), person('Angehöriger', '1712')] }),
    record('B', { houseId: '', people: [person('Andere Familie', '1710')] })
  ]);
  assert.deepEqual(resultIds(index, 'Ausgang', 'feud'), ['Andere Familie']);
});

test('marriage starts at 18, engagement at 26, and the same age applies on both sides', () => {
  const records = [record('A', { people: [person('Ausgang 26', '1714', male), person('Ausgang 25', '1715', male),
    person('Ausgang 18', '1722', male), person('Ausgang 17', '1723', male)] }),
    record('B', { people: [person('Gerade 26', '1714', female), person('Gerade 25', '1715', female),
      person('Gerade 18', '1722', female), person('Gerade 17', '1723', female), person('Undatiert', '', female),
      person('Historisch', '1658', { ...female, death: '????', status: 'dead' }),
      person('Verschollen', '1690', { ...female, status: 'missing' }),
      person('Status offen', '1691', { ...female, status: 'unknown' }), person('Zukunft', '1745', female)]
    })];
  const before = structuredClone(records);
  const index = createMatchmakerIndex(records);
  assert.deepEqual(MATCHMAKER_RELATIONSHIPS.map(({ id }) => id), ['marriage', 'engagement', 'ward', 'guardianship', 'knighting', 'friendship', 'feud']);
  assert.deepEqual(matchmakerSubjects(index, { familyId: 'A', relationshipType: 'marriage' }).map(person => person.personId),
    ['Ausgang 18', 'Ausgang 25', 'Ausgang 26']);
  assert.deepEqual(matchmakerSubjects(index, { familyId: 'A', relationshipType: 'engagement' }).map(person => person.personId), ['Ausgang 26']);
  assert.deepEqual(new Set(resultIds(index, 'Ausgang 18', 'marriage')), new Set(['Gerade 18', 'Gerade 25', 'Gerade 26']));
  assert.deepEqual(resultIds(index, 'Ausgang 17', 'marriage'), []);
  assert.deepEqual(resultIds(index, 'Ausgang 26', 'engagement'), ['Gerade 26']);
  assert.deepEqual(resultIds(index, 'Ausgang 25', 'engagement'), []);
  const wards = resultIds(index, 'Ausgang 18', 'ward');
  assert(wards.includes('Gerade 17'));
  assert(!wards.includes('Gerade 18'));
  assert.deepEqual(resultIds(index, 'Ausgang 26', 'unsupported'), []);
  assert.deepEqual(records, before);
});

test('marriage and engagement accept only male and female pairs in either orientation', () => {
  const index = createMatchmakerIndex([
    record('A', { people: [person('Mann A', '1695', male), person('Frau A', '1695', female), person('Offen A', '1695')] }),
    record('B', { people: [person('Mann B', '1695', male), person('Frau B', '1695', female), person('Offen B', '1695')] })
  ]);
  for (const relationshipType of ['marriage', 'engagement']) {
    assert.deepEqual(resultIds(index, 'Mann A', relationshipType), ['Frau B']);
    assert.deepEqual(resultIds(index, 'Frau A', relationshipType), ['Mann B']);
    assert.deepEqual(resultIds(index, 'Offen A', relationshipType), []);
    assert.deepEqual(matchmakerSubjects(index, { familyId: 'A', relationshipType }).map(person => person.personId), ['Frau A', 'Mann A']);
  }
  for (const relationshipType of ['friendship', 'feud']) {
    const fromMan = resultIds(index, 'Mann A', relationshipType);
    assert(fromMan.includes('Mann B') && fromMan.includes('Offen B'));
    const fromWoman = resultIds(index, 'Frau A', relationshipType);
    assert(fromWoman.includes('Frau B') && fromWoman.includes('Offen B'));
    assert(resultIds(index, 'Offen A', relationshipType).includes('Offen B'));
  }
});

test('historical anonymous slots use the age of the recorded marriage, union or engagement', () => {
  const candidates = record('candidates', { people: [
    person('Damals 17', '1683', male), person('Damals 18', '1682', male),
    person('Damals 25', '1675', male), person('Damals 26', '1674', male)
  ] });
  const limits = [
    { type: 'marriage', subject: 'Offene Ehe', eligible: 'Damals 18', ineligible: 'Damals 17' },
    { type: 'union', subject: 'Offene Verbindung', eligible: 'Damals 18', ineligible: 'Damals 17' },
    { type: 'engagement', subject: 'Offenes Verlöbnis', eligible: 'Damals 26', ineligible: 'Damals 25' }
  ];
  for (const { type, subject, eligible, ineligible } of limits) {
    const historical = record(type, {
      people: [person(subject, '1660', female), person('slot', '', { name: 'Unbekannter Partner', familyRole: 'married', houseId: '' })],
      relationships: [marriage('open', subject, 'slot', { type, start: '1700' })]
    });
    const index = createMatchmakerIndex([historical, candidates]);
    assert.equal(index.people.get(`world-${subject}`).status, 'placeholder', type);
    assert(resultIds(index, subject, 'marriage').includes(eligible), type);
    assert(!resultIds(index, subject, 'marriage').includes(ineligible), type);
    assert(resultIds(index, eligible, 'marriage').includes(subject), type);
    assert(!resultIds(index, ineligible, 'marriage').includes(subject), type);
  }
});

test('replaceable and narrowly anonymous partner slots are searchable, living known partners veto romance', () => {
  const records = [record('A', { people: [person('Ausgang', '1680', male), person('Junge Auswahl', '1710', male)] }), record('B', {
    people: [person('Offene Ehe', '1682', female), person('slot', '', { name: 'Unbekannter Ehemann', familyRole: 'married', houseId: '' }),
      person('Offenes Verlöbnis', '1682', female), person('marked', '', { name: 'Vorgesehene Person', extensions: { relationshipPlaceholder: { replaceable: true } } }),
      person('Kind', '1712', female), person('Feste Ehe', '1683', female), person('Realer Name', '1690', { ...male, familyRole: 'married', houseId: '' }),
      person('Stammpaar', '1683', female), person('foundress', '', { name: '???', familyRole: 'married', houseId: '' }),
      person('Witwe', '1680', female), person('Tot', '1678', { ...male, status: 'dead' })],
    relationships: [marriage('open', 'Offene Ehe', 'slot', { start: '1708' }),
      marriage('marked', 'Offenes Verlöbnis', 'marked', { type: 'engagement' }),
      marriage('known', 'Feste Ehe', 'Realer Name'), marriage('founder', 'Stammpaar', 'foundress'), marriage('ended', 'Witwe', 'Tot')],
    parentages: [parentage('Kind', ['Offene Ehe', 'slot'], { partnershipId: 'open' })],
    cadetBranches: [{ parentPartnershipId: 'open', linkType: 'married-away' }], founderPartnershipId: 'founder'
  })];
  const index = createMatchmakerIndex(records);
  assert.deepEqual(index.people.get('world-Offene Ehe').placeholder, { count: 1, explicitlyReplaceable: false, hasChildren: true, hasHouseLink: true });
  assert.equal(index.people.get('world-Offenes Verlöbnis').placeholder.explicitlyReplaceable, true);
  assert.equal(index.people.get('world-Feste Ehe').status, 'partnered');
  assert.equal(index.people.get('world-Stammpaar').status, 'partnered');
  assert.equal(index.people.get('world-Witwe').status, 'widowed');
  assert(!index.people.has('world-slot'));
  assert(!index.people.has('world-marked'));
  const eligible = resultIds(index, 'Ausgang', 'engagement');
  for (const id of ['Offene Ehe', 'Offenes Verlöbnis', 'Witwe']) assert(eligible.includes(id), id);
  for (const id of ['Feste Ehe', 'Stammpaar']) assert(!eligible.includes(id), id);
  assert(!resultIds(index, 'Junge Auswahl', 'marriage').includes('Offene Ehe'));
  assert(results(index, 'Ausgang').find(result => result.candidate.personId === 'Offene Ehe').reasons.some(reason => /Kinder/.test(reason.label)));
  const statuses = new Map(results(index, 'Ausgang').map(result => [result.candidate.status, result.reasons.find(reason => reason.label === result.candidate.statusLabel)?.points]));
  assert.equal(statuses.get('single'), 5);
  assert.equal(statuses.get('placeholder'), 5);
  assert.equal(statuses.get('widowed'), 3);
});

test('private active relationships block romance across appearances without exposing participants or reasons', () => {
  const homePerson = person('Person', '1690', female);
  const spouse = person('Anderer Name', '1690', { ...male, extensions: { visibility: 'secret' } });
  const home = record('home', { people: [homePerson, person('Gegenüber', '1689', male)] });
  const mirror = record('mirror', {
    people: [{ ...homePerson, id: 'guest', houseId: 'house-home', familyRole: 'married' }, spouse],
    relationships: [marriage('private', 'guest', spouse.id, { visibility: 'restricted', notes: 'Privater Inhalt' })]
  });
  for (const records of [[home, mirror], [mirror, home]]) {
    const index = createMatchmakerIndex(records);
    assert.equal(index.people.get('world-Person').familyId, 'home');
    assert.equal(index.people.get('world-Person').status, 'unavailable');
    assert(!index.people.has('world-Anderer Name'));
    assert(!resultIds(index, 'Gegenüber').includes('Person'));
    const friendships = results(index, 'Gegenüber', 'friendship');
    assert.equal(friendships.filter(result => result.candidate.id === 'world-Person').length, 1);
    assert.doesNotMatch(JSON.stringify(friendships), /Privater Inhalt|Anderer Name|restricted|private/);
  }
});

test('close blood and adoptive kin are excluded even when the proof crosses two family records', () => {
  const one = record('A', { people: [person('Subject', '1690', male), person('Parent', '1660'), person('Sibling', '1692', female), person('Ancestor', '1630'), person('Aunt', '1663', female)],
    parentages: [parentage('Subject', ['Parent']), parentage('Sibling', ['Parent']), parentage('Parent', ['Ancestor']), parentage('Aunt', ['Ancestor'])] });
  const two = record('B', { people: [person('Aunt', '1663', { ...female, houseId: 'house-A', familyRole: 'married' }), person('Cousin', '1690', female),
    person('Unrelated', '1691', female), person('Adopted', '1699', female), { ...person('Subject', '1690', male), id: 'other-card', houseId: 'house-A' }],
    parentages: [parentage('Cousin', ['Aunt']), parentage('Adopted', ['other-card'], { type: 'adoptive' })] });
  const index = createMatchmakerIndex([one, two]);
  assert.deepEqual(resultIds(index, 'Subject'), ['Unrelated']);
  assert(resultIds(index, 'Subject', 'friendship').includes('Sibling'));
});

test('one birth house is excluded from romantic matches across serial gaps while explicit aliases stay one identity', () => {
  const legacy = person('Alt', '1691', { ...female, worldPersonId: 'old-identity', houseId: 'house-A', familyRole: 'married' });
  const canonical = person('Kanonisch', '1691', { ...female, extensions: { legacyWorldPersonIds: ['old-identity'] } });
  const one = record('A', { people: [person('Ausgang', '1689', male), person('Familienzweig', '1690', female), canonical] });
  const two = record('B', { people: [person('Gleiche Stadt', '1689', female), legacy] });
  const index = createMatchmakerIndex([two, one]);
  assert.deepEqual(resultIds(index, 'Ausgang'), ['Gleiche Stadt']);
  assert(resultIds(index, 'Ausgang', 'friendship').includes('Familienzweig'));
  assert(!index.people.has('old-identity'));
  assert.equal(index.people.get('world-Kanonisch').personId, 'Kanonisch');
  assert.equal(index.people.get('world-Kanonisch').familyId, 'A');
  assert.equal(index.families.find(family => family.id === 'B').people.length, 1);
});

test('wards and guardian searches are directional while knights, friends and feud participants are adult', () => {
  const one = record('A', { people: [person('Erwachsene', '1702'), person('Eigenes Kind', '1724'), person('Mündel', '1727'), person('Bestehendes Mündel', '1730')],
    parentages: [parentage('Eigenes Kind', ['Erwachsene']), parentage('Bestehendes Mündel', ['Erwachsene'], { type: 'foster' })] });
  const two = record('B', { people: [person('Ritterin', '1701', { title: 'Ritterin' }), person('Ordensritter', '1688', { title: 'Ordensritter' }),
    person('Anderer Erwachsener', '1717'), person('Jugendlicher', '1725', { title: 'Knappe' })] });
  const index = createMatchmakerIndex([one, two]);
  assert.deepEqual(resultIds(index, 'Erwachsene', 'ward'), ['Jugendlicher', 'Mündel']);
  assert(!resultIds(index, 'Eigenes Kind', 'guardianship').includes('Erwachsene'));
  assert(resultIds(index, 'Mündel', 'guardianship').includes('Erwachsene'));
  assert.deepEqual(resultIds(index, 'Bestehendes Mündel', 'guardianship'), []);
  assert.deepEqual(resultIds(index, 'Erwachsene', 'knighting'), ['Ordensritter', 'Ritterin']);
  assert.deepEqual(resultIds(index, 'Jugendlicher', 'friendship'), []);
  assert.deepEqual(resultIds(index, 'Erwachsene', 'feud'), ['Anderer Erwachsener', 'Ordensritter', 'Ritterin']);
});

test('known geography outranks shared traits and ranking never invents traits or place proximity', () => {
  const remoteProvince = { ...gwynthor, county: 'Andere Grafschaft', barony: 'Andere Baronie' };
  const localRecords = [record('A', { people: [person('Quelle', '1695', male)] }),
    record('B', { people: [person('Nah', '1675', female)] }), record('C', { people: [person('Fern', '1695', female)], location: remoteProvince }),
    record('D', { people: [person('Weniger fern', '1695', female)], location: { ...gwynthor, seat: 'Andere Stadt' } })];
  const traits = ['Handwerk', 'Patronage', 'Handel', 'Kultur'].map(label => ({ id: label.toLowerCase(), label }));
  const opts = { familyTraits: family => ['A', 'C'].includes(family.id) ? traits : [] };
  const index = createMatchmakerIndex(localRecords, opts);
  const ranked = results(index, 'Quelle');
  assert.deepEqual(ranked.map(result => result.candidate.personId), ['Nah', 'Weniger fern', 'Fern']);
  assert.deepEqual(ranked[0].reasons[0], { label: 'Gleicher Wohnort', points: 250 });
  assert.equal(ranked.at(-1).reasons.filter(reason => reason.label.startsWith('Gemeinsames Hausmerkmal')).length, 3);
  assert(!ranked.at(-1).reasons.some(reason => reason.label === 'Gleicher Wohnort'));
  for (const result of ranked) assert.equal(result.score, result.reasons.reduce((total, reason) => total + reason.points, 0));
  assert.deepEqual(results(createMatchmakerIndex([...localRecords].reverse(), opts), 'Quelle'), ranked);
});

test('a verified common town with subplaces ranks between the same residence and the same barony', () => {
  const townPath = ['Cenyr', 'Celtigerns Wacht', 'Llamreis Ankunft', 'Gwynthor'];
  const index = createMatchmakerIndex([
    record('A', { people: [person('Ausgang', '1695', male)], folderPath: [...townPath, 'Hof Rhodd'] }),
    record('B', { people: [person('Gleicher Hof', '1695', female)], folderPath: [...townPath, 'Hof Rhodd'] }),
    record('C', { people: [person('Stadt', '1695', female)], folderPath: townPath }),
    record('D', { people: [person('Anderer Hof', '1695', female)], folderPath: [...townPath, 'Hof Cyffiniau'] }),
    record('E', { people: [person('Andere Stadt', '1695', female)], location: { ...gwynthor, seat: 'Lynthor' } })
  ]);
  const candidates = results(index, 'Ausgang');
  assert.deepEqual(candidates.map(({ candidate, reasons }) => [candidate.personId, reasons[0].label]), [
    ['Gleicher Hof', 'Gleicher Wohnort'], ['Anderer Hof', 'Gleicher Bannkreis'], ['Stadt', 'Gleicher Bannkreis'], ['Andere Stadt', 'Gleiche Baronie']
  ]);
});

test('candidates from one family retain independent scoring reasons after ranking', () => {
  const index = createMatchmakerIndex([
    record('A', { people: [person('Ausgang', '1695', male)] }),
    record('B', { people: [person('Erste', '1695', female), person('Zweite', '1695', female)] })
  ]);
  const [first, second] = results(index, 'Ausgang');
  assert.deepEqual(first.reasons[0], second.reasons[0]);
  first.reasons[0].label = 'Veränderter Text';
  assert.equal(second.reasons[0].label, 'Gleicher Wohnort');
  assert.equal(results(index, 'Ausgang')[0].reasons[0].label, 'Gleicher Wohnort');
});
