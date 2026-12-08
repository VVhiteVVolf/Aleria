import test from 'node:test';
import assert from 'node:assert/strict';
import { toFamilyChartData } from '../assets/js/adapters/family-chart-adapter.js';
import { createFamilyProfileDraft, commitFounderCouple } from '../assets/js/domain/family-factory.js';
import { resolveFamilyGenerationDepths } from '../assets/js/domain/family-generation-depth.js';
import { assertValidFamily } from '../assets/js/domain/family-schema.js';
import {
  generateAutomaticFamilyTemplate,
  getStructureGenerationPlan
} from '../assets/js/modules/tree-generator/automatic-family-template.js';

const CREST = 'assets/images/placeholders/neutral-crest.png';
const FOUNDER_NAMES = ['Aler Test', 'Unbekannter Partner'];

function founderFamily() {
  return commitFounderCouple(createFamilyProfileDraft({
    documentTitle: 'Haus Test', emblem: CREST
  }), {
    founderManName: FOUNDER_NAMES[0],
    founderWomanName: FOUNDER_NAMES[1]
  });
}

function structure(overrides = {}) {
  return {
    mode: 'structure',
    timeJump: { mode: 'exact', fromYear: '1560', toYear: '1620' },
    leadingBranches: 2,
    minimumMarriageAge: 26,
    siblingSpacing: 2,
    params: { minChildren: 2, maxChildren: 4, childbearingAge: 27, allowTwins: false },
    ...overrides
  };
}

test('Strukturvorschau erhält Gründer und Wappen, nummeriert Kernmitglieder und baut einen seriellen Zeitsprung', () => {
  const base = founderFamily();
  const before = structuredClone(base);
  const options = structure({ generationCount: 5 });
  const result = generateAutomaticFamilyTemplate(base, options);
  const { family, summary } = result;
  assert.deepEqual(result, generateAutomaticFamilyTemplate(base, options));
  assert.deepEqual(base, before);
  assert.deepEqual(family.persons.slice(0, 2).map(person => person.name), FOUNDER_NAMES);
  assert.equal(family.document.emblem, CREST);
  assert.equal(family.houses.find(house => house.id === family.lineage.houseId).emblem, CREST);
  const members = family.persons.slice(2).filter(person => person.familyRole === 'core');
  assert.deepEqual(members.map(person => person.name), members.map((_, index) =>
    `Kernmitglied${String(index + 1).padStart(3, '0')}`));
  assert.equal(summary.generationCount, 5);
  assert.equal(family.timeJumps.length, 1);
  const [jump] = family.timeJumps;
  assert.deepEqual([jump.fromYear, jump.toYear, jump.years], ['1560', '1620', 60]);
  assert.ok(jump.childIds.every(id => family.parentages.some(parentage =>
    parentage.childId === id && parentage.type === 'claimed' && parentage.extensions.timeJumpId === jump.id)));
  assert.throws(() => generateAutomaticFamilyTemplate(family, options), /noch unverzweigte Gründerfamilie/);
  const chart = toFamilyChartData(family);
  assert.deepEqual(chart.diagnostics, []);
  const jumpCard = chart.data.find(node => node.id === `__time-jump-${jump.id}`);
  assert.ok(jumpCard);
  assert.equal(jumpCard.data.fromYear, '1560');
  assert.equal(jumpCard.data.toYear, '1620');
  assert.ok(chart.data.some(node => node.id === `__lineage-crest-${family.document.id}`));
  for (const id of jump.childIds) {
    const card = chart.data.find(node => node.id === id);
    assert.ok(card.rels.parents.every(parentId => parentId.startsWith(jumpCard.id)));
  }
});

test('Für 1740 wird aus dem Jahr und den Altersabständen eine tatsächlich ausführbare Obergrenze abgeleitet', () => {
  const base = founderFamily();
  const early = structure({ timeJump: { mode: 'exact', toYear: '1600' } });
  const late = structure({ timeJump: { mode: 'exact', toYear: '1650' } });
  const earlyPlan = getStructureGenerationPlan(base, early);
  const latePlan = getStructureGenerationPlan(base, late);
  assert.ok(earlyPlan.maximumGenerations > latePlan.maximumGenerations);
  assert.equal(latePlan.currentYear, 1740);
  assert.equal(generateAutomaticFamilyTemplate(base, late).summary.generationCount, latePlan.maximumGenerations);
  assert.throws(() => generateAutomaticFamilyTemplate(base, { ...late, generationCount: latePlan.maximumGenerations + 1 }),
    /höchstens/);
  assert.throws(() => generateAutomaticFamilyTemplate(base, structure({ timeJump: { mode: 'exact', toYear: '1741' } })),
    /spätestens im Jahr 1740/);
  assert.throws(() => generateAutomaticFamilyTemplate(base, structure({ leadingBranches: 5 })),
    /Höchstzahl der Geschwister/);
  assert.equal(getStructureGenerationPlan(base, structure({
    params: { minChildren: 3, maxChildren: 4, childbearingAge: 54 }
  })).maximumGenerations, 2);
  const randomYears = new Set(Array.from({ length: 16 }, (_, index) =>
    getStructureGenerationPlan(base, structure({ seed: String(index), timeJump: { mode: 'random' } })).firstKnownYear));
  assert.ok(randomYears.size > 1);
  assert.ok([...randomYears].every(year => year >= 1600 && year <= 1650));
  assert.equal(generateAutomaticFamilyTemplate(base, structure({
    timeJump: { mode: 'random', toYear: '1639' }
  })).family.timeJumps[0].toYear, '1639');
  const unknown = generateAutomaticFamilyTemplate(base, structure({ timeJump: { mode: 'unknown' } })).family;
  assert.deepEqual([unknown.timeJumps[0].fromYear, unknown.timeJumps[0].toYear], ['????', '????']);
  const unknownJump = toFamilyChartData(unknown).data.find(node => node.data.nodeKind === 'time-jump');
  assert.equal(unknownJump.data.toYear, '????');
});

test('Manuelle Gründungsdaten bleiben erhalten und widersprüchliche oder zukünftige Daten werden abgelehnt', () => {
  const profile = createFamilyProfileDraft({ documentTitle: 'Haus Test' });
  const founder = { founderManName: 'Manuell', founderWomanName: 'Ebenfalls manuell', founderManBirth: '1540', marriageYear: '1560' };
  const named = commitFounderCouple(profile, founder);
  const { family } = generateAutomaticFamilyTemplate(named, structure());
  assert.deepEqual(family.persons.slice(0, 2), named.persons);
  assert.deepEqual(family.partnerships[0], named.partnerships[0]);
  const contradictory = commitFounderCouple(profile, { ...founder, founderManDeath: '1559' });
  assert.throws(() => generateAutomaticFamilyTemplate(contradictory, structure()), /außerhalb der Lebensdaten/);
  const future = commitFounderCouple(profile, { ...founder, founderWomanBirth: '1741' });
  assert.throws(() => generateAutomaticFamilyTemplate(future, structure()), /zwischen Jahr 1 und 1740/);
});

test('Führende Zweige behalten plausible Geburts- und Ehedaten, verheiratete Seitenlinien enden am regulären Hausknoten', () => {
  const { family, summary } = generateAutomaticFamilyTemplate(founderFamily(), structure({
    leadingBranches: 3,
    minimumMarriageAge: 28,
    params: { minChildren: 3, maxChildren: 4, childbearingAge: 29, allowTwins: false }
  }));
  const chart = toFamilyChartData(family);
  const people = new Map(family.persons.map(person => [person.id, person]));
  const depths = resolveFamilyGenerationDepths(family);
  const depthCounts = new Map();
  for (const partnership of family.partnerships.slice(1)) {
    const children = family.parentages.filter(parentage => parentage.partnershipId === partnership.id);
    const participants = partnership.participantIds.map(id => people.get(id));
    assert.ok(participants.every(person => Number(partnership.start) - Number(person.birth) >= 28));
    assert.ok(participants.some(person => person.name === 'Unbekannter Partner' && person.familyRole === 'married'));
    if (!children.length) continue;
    assert.ok(children.length >= 3 && children.length <= 4);
    const years = children.map(child => Number(people.get(child.childId).birth));
    assert.equal(years[0] - Number(participants[0].birth), 29);
    assert.ok(years.every((year, index) => !index || year - years[index - 1] === 2));
    assert.ok(years.every(year => year >= Number(partnership.start) && year <= 1740));
    assert.ok(participants.every(person => !person.death || Number(person.death) >= years.at(-1)));
    const parentDepth = depths.get(participants[0].id);
    depthCounts.set(parentDepth, (depthCounts.get(parentDepth) || 0) + 1);
  }
  assert.equal(depthCounts.size, summary.generationCount - 2);
  assert.ok([...depthCounts.values()].every(count => count === 3));
  assert.ok(family.cadetBranches.length);
  for (const branch of family.cadetBranches) {
    assert.equal(branch.linkType, 'married-away');
    assert.equal(branch.name, 'Unbekanntes Haus');
    assert.deepEqual(branch.childIds, []);
    assert.ok(!family.parentages.some(parentage => parentage.partnershipId === branch.parentPartnershipId));
    const node = chart.data.find(item => item.data.aleria.cadetBranchId === branch.id);
    assert.ok(node);
    assert.equal(node.data.nodeKind, 'cadet-house');
    const marriage = family.partnerships.find(partnership => partnership.id === branch.parentPartnershipId);
    assert.deepEqual(node.data.aleria.relationshipParentIds, marriage.participantIds);
    assert.match(people.get(marriage.participantIds[0]).name, /^Kernmitglied\d{3}$/);
  }
});

test('Optionale Affären, Mündel, Bastarde, Ledige und Kriegsopfer erhalten ihr jeweiliges Fachmodell und gültige Lebensdaten', () => {
  const base = founderFamily();
  const rates = { bastards: 100, warVictims: 100, affairs: 100, wards: 100 };
  const options = structure({
    rates, allowBastards: true, allowWarVictims: true, allowAffairs: true, allowWards: true
  });
  const { family } = generateAutomaticFamilyTemplate(base, options);
  const people = new Map(family.persons.map(person => [person.id, person]));
  assert.deepEqual(assertValidFamily(family).diagnostics, []);
  for (const [familyRole, type, legitimacy] of [
    ['ward', 'foster', 'unknown'], ['bastard', 'biological', 'illegitimate']
  ]) {
    const children = family.persons.filter(person => person.familyRole === familyRole);
    assert.ok(children.length);
    children.forEach(child => {
      const links = family.parentages.filter(parentage => parentage.childId === child.id);
      assert.equal(links.length, 1);
      assert.deepEqual([links[0].type, links[0].legitimacy], [type, legitimacy]);
    });
  }
  const affairs = family.partnerships.filter(partnership => partnership.type === 'affair');
  assert.ok(affairs.length);
  assert.ok(affairs.every(partnership => partnership.status === 'secret' && partnership.visibility === 'secret'
    && partnership.participantIds.every(id => !people.get(id).death || Number(people.get(id).death) >= Number(partnership.start))));
  const casualties = family.persons.filter(person => person.extensions.fallenInGreatWar);
  assert.ok(casualties.length);
  assert.ok(casualties.every(person => person.death === '1720' && person.status === 'dead'));
  const core = family.persons.slice(2).filter(person => person.familyRole === 'core');
  assert.deepEqual(core.map(person => person.name), core.map((_, index) =>
    `Kernmitglied${String(index + 1).padStart(3, '0')}`));
  casualties.forEach(person => {
    const retainedEvents = [
      ...family.partnerships.filter(partnership => partnership.participantIds.includes(person.id)).map(partnership => partnership.start),
      ...family.parentages.filter(parentage => parentage.parentIds.includes(person.id))
        .map(parentage => parentage.extensions.fosterageYear || people.get(parentage.childId).birth)
    ];
    assert.ok(retainedEvents.every(year => Number(year) <= 1720));
  });
  const comparison = generateAutomaticFamilyTemplate(base, structure({
    rates, allowSingles: true, singleLimit: 2
  })).family;
  assert.ok(!comparison.partnerships.some(partnership => partnership.type === 'affair'));
  assert.ok(!comparison.persons.some(person => ['ward', 'bastard'].includes(person.familyRole) || person.extensions.fallenInGreatWar));
  const eligibleSingles = comparison.persons.slice(2).filter(person => person.familyRole === 'core'
    && Number(person.birth) + 26 <= Number(person.death || '1740')
    && !comparison.partnerships.some(partnership => partnership.participantIds.includes(person.id)));
  assert.equal(eligibleSingles.length, 2);
});
