import test from 'node:test';
import assert from 'node:assert/strict';
import { createHouseLineage } from '../modules/territory-directory/house-lineage.mjs';

test('Gwynthor groups local vassals across ranks, preserving cards and source order within a branch', () => {
  const draig = { name: 'Haus Draig', featured: true, liege: 'Haus Pendrag' };
  const gafyr = { name: 'Gafyr', liege: 'Draig' };
  const wyrm = { name: 'Wyrm', liege: 'Haus Draig' };
  const tlawd = { name: 'Haus Tlawd', liege: 'Haus Gafyr' };
  const lordships = { title: 'Adelshäuser', cards: [draig, gafyr, wyrm] };
  const knights = { title: 'Ritterhäuser', cards: [tlawd] };
  const gofrann = { name: 'Gofrann', liege: 'Tlawd' };
  const direct = { name: 'Gwyllach', liege: 'Draig' };
  const first = { name: 'Jernigan', liege: 'Wyrm' };
  const second = { name: 'Argall', liege: 'Wyrm' };
  const unknown = { name: 'Ohne Bindung' };
  const external = { name: 'Auswärtiges Lehen', liege: 'Pendrag' };
  const commoners = { title: 'Bürgerliche Häuser', cards: [unknown, gofrann, first, direct, external, second] };
  const groups = createHouseLineage([lordships, knights, commoners]);
  assert.deepEqual(groups(lordships), [{ ancestors: [draig], cards: [gafyr, wyrm] }]);
  assert.deepEqual(groups(knights), [{ ancestors: [draig, gafyr], cards: [tlawd] }]);
  const branches = groups(commoners);
  assert.deepEqual(branches, [
    { ancestors: [draig], cards: [direct] },
    { ancestors: [draig, wyrm], cards: [first, second] },
    { ancestors: [draig, gafyr, tlawd], cards: [gofrann] },
    { ancestors: [], cards: [unknown, external] },
  ]);
  assert.equal(branches[2].ancestors[1], gafyr);
  assert.equal(branches[2].cards[0], gofrann);
});

test('Cenyr accepts a unique short form in either direction but distinguishes Blodyn seats', () => {
  const wylan = { name: 'Wylan', featured: true };
  const cwingod = { name: "Cwingod O'Morea", featured: true };
  const aberdail = { name: "Blodyn O'Aberdail", featured: true };
  const talgarth = { name: "Blodyn O'Talgarth", featured: true };
  const lords = { cards: [wylan, cwingod, aberdail, talgarth] };
  const dinefwr = { liege: "Haus Wylan O'Cerrigarth" };
  const dyfrgi = { liege: 'Haus Cwingod' };
  const dianc = { liege: 'Haus Blodyn O’ Aberdail' };
  const unclear = [{ liege: 'Blodyn' }, { liege: "Cwingod O'Anderswo" }, { liege: 'Wyla' }];
  const vassals = { cards: [dianc, dyfrgi, ...unclear, dinefwr] };
  const groups = createHouseLineage([lords, vassals]);
  assert.deepEqual(groups(lords), []);
  assert.deepEqual(groups(vassals), [
    { ancestors: [wylan], cards: [dinefwr] },
    { ancestors: [cwingod], cards: [dyfrgi] },
    { ancestors: [aberdail], cards: [dianc] },
    { ancestors: [], cards: unclear },
  ]);
});

test('an explicit liege ID must resolve uniquely inside the register', () => {
  const lord = { id: 'a', name: 'Clan Ufer' };
  const lords = { cards: [lord, { id: 'b', name: 'Ufer' }, { id: 'b', name: 'Berg' }] };
  const known = { liegeId: 'a', liege: 'Ufer' };
  const unclear = [{ liege: 'Clan Ufer' }, { liegeId: 'b' }, { liegeId: 'outside', liege: 'Berg' },
    { liege: 'Clan Ufer · Clan Berg' }];
  const vassals = { cards: [known, ...unclear] };
  assert.deepEqual(createHouseLineage([lords, vassals])(vassals), [
    { ancestors: [lord], cards: [known] },
    { ancestors: [], cards: unclear },
  ]);
});

test('historic clan hierarchies stay separate from the current ones, including unmarked legacy sections', () => {
  const former = { name: 'Clan Ui’Rochraide', featured: true };
  const formerVassal = { name: 'Clan Mac Tuirseach', liege: "Clan Ui'Rochraide" };
  const rulers = { title: 'Historischer regierender Clan', cards: [former] };
  const past = { title: 'Historische Clans von Tir na Dorcha', cards: [formerVassal] };
  const active = { title: 'Clans', cards: [{ name: 'Clan A', liege: 'Clan Mac Tuirseach' }] };
  const extinct = { variant: 'extinct', cards: [{ name: 'Clan B', liege: 'Clan A' }] };
  const groups = createHouseLineage([rulers, past, active, extinct]);
  assert.deepEqual(groups(past), [{ ancestors: [former], cards: [formerVassal] }]);
  for (const section of [active, extinct]) assert.deepEqual(groups(section), [{ ancestors: [], cards: section.cards }]);
});

test('cycles, self-references and descendants of a cycle stay visible once without a fictitious hierarchy', () => {
  const section = { cards: [
    { name: 'A', liege: 'B' }, { name: 'B', liege: 'A' },
    { name: 'C', liege: 'B' }, { name: 'D', liege: 'D' },
  ] };
  assert.deepEqual(createHouseLineage([section])(section), [{ ancestors: [], cards: section.cards }]);
});
