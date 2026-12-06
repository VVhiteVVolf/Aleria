import { createMarriage } from './family-record-builders.js';
import { createMelynPerson as member, createMelynParentages as childrenOf } from './melyn-family-records.js';

const maredudd = member('maredudd-melyn', 'Maredudd Melyn', 'male', '1644', 'Matrose',
  'Heddwyns jüngerer Bruder und Ioraths Großonkel fuhr auf Küstenfrachtern. Mit Briallen hatte er vier Söhne.',
  { death: '1719', hairColor: 'silbergrau' });
const briallen = member('briallen-melyn', 'Briallen', 'female', '1648', 'Matrosin',
  'Briallen fuhr zur See. Sie und Maredudd hatten die Söhne Trystan, Merfyn, Pryderi und Rhys. Ihr Geburtsname ist offen.',
  { death: '1722', houseId: '', familyRole: 'married', hairColor: 'grau', eyeColor: 'braun' });
const trystan = member('trystan-melyn', 'Trystan Melyn', 'male', '1676', 'Matrose',
  'Maredudds ältester Sohn fährt zur See. Er und Lowri haben zwei Söhne, Aeddan und Dyfan.',
  { hairColor: 'stahlgrau' });
const lowri = member('lowri-melyn', 'Lowri', 'female', '1678', 'Matrosin',
  'Trystans Frau fährt zur See. Aeddan und Dyfan lernten ihre ersten Knoten bei ihr.',
  { houseId: '', familyRole: 'married', hairColor: 'dunkelbraun', eyeColor: 'blau' });
const aeddan = member('aeddan-melyn', 'Aeddan Melyn', 'male', '1706', 'Matrose',
  'Trystans und Lowris älterer Sohn gehört zu einer Schiffsbesatzung in Gwynthor.');
const dyfan = member('dyfan-melyn', 'Dyfan Melyn', 'male', '1711', 'Matrose',
  'Aeddans jüngerer Bruder fährt ebenfalls zur See.');
const merfyn = member('merfyn-melyn', 'Merfyn Melyn', 'male', '1680', 'Matrose',
  'Maredudds zweiter Sohn fährt zwischen der Gwynthorer Flussmündung und den Küstenhäfen.',
  { hairColor: 'silbergrau' });
const angharad = member('angharad-melyn', 'Angharad', 'female', '1682', 'Matrosin',
  'Merfyns Frau fährt zur See. Emrys, Owain und Nia sind ihre Kinder.',
  { houseId: '', familyRole: 'married', hairColor: 'kastanienbraun', eyeColor: 'grau' });
const emrys = member('emrys-melyn', 'Emrys Melyn', 'male', '1710', 'Matrose',
  'Merfyns und Angharads ältester Sohn gehört zu einer Schiffsbesatzung.');
const owain = member('owain-melyn', 'Owain Melyn', 'male', '1726', 'Bootsjunge',
  'Merfyns jüngerer Sohn fährt auf kurzen Küstenstrecken mit und hilft an Deck.');
const nia = member('nia-melyn', 'Nia Melyn', 'female', '1731', 'Kind',
  'Merfyns und Angharads Tochter hilft gelegentlich am Gwynthorer Kai.');
const pryderi = member('pryderi-melyn', 'Pryderi Melyn', 'male', '1686', 'Matrose',
  'Maredudds dritter Sohn fuhr bis zu seinem Tod zur See.', { death: '1734' });
const rhys = member('rhys-melyn', 'Rhys Melyn', 'male', '1691', 'Matrose',
  'Maredudds jüngster Sohn fährt zur See. Er und Tegwen haben zwei Söhne, Gethin und Cai.');
const tegwen = member('tegwen-melyn', 'Tegwen', 'female', '1694', 'Matrosin',
  'Rhys’ Frau fährt zur See. Ihre Söhne Gethin und Cai gehören ebenfalls zu Schiffsbesatzungen.',
  { houseId: '', familyRole: 'married', hairColor: 'dunkelkastanienbraun', eyeColor: 'dunkelgrau' });
const gethin = member('gethin-melyn', 'Gethin Melyn', 'male', '1721', 'Matrose',
  'Rhys’ älterer Sohn ist seit kurzem Matrose.');
const cai = member('cai-melyn', 'Cai Melyn', 'male', '1725', 'Bootsjunge',
  'Rhys’ jüngerer Sohn fährt mit und hilft an Deck.');

const mareduddBriallen = createMarriage('marriage-maredudd-melyn-briallen', maredudd.id, briallen.id, {
  start: '1675', end: maredudd.death, status: 'ended',
  extensions: { chartAlignChildGroupBelowParentPair: true }
});
const trystanLowri = createMarriage('marriage-trystan-melyn-lowri', trystan.id, lowri.id, {
  start: '1705', extensions: { chartAlignChildGroupBelowParentPair: true }
});
const merfynAngharad = createMarriage('marriage-merfyn-melyn-angharad', merfyn.id, angharad.id, {
  start: '1708', extensions: { chartAlignChildGroupBelowParentPair: true }
});
const rhysTegwen = createMarriage('marriage-rhys-melyn-tegwen', rhys.id, tegwen.id, {
  start: '1720', extensions: { chartAlignChildGroupBelowParentPair: true }
});

export const MELYN_SEAFARING_BRANCH = Object.freeze({
  ancestor: maredudd,
  persons: [maredudd, briallen, trystan, lowri, aeddan, dyfan, merfyn, angharad, emrys, owain, nia, pryderi, rhys, tegwen, gethin, cai],
  partnerships: [mareduddBriallen, trystanLowri, merfynAngharad, rhysTegwen],
  parentages: [
    ...childrenOf(mareduddBriallen, [trystan, merfyn, pryderi, rhys]),
    ...childrenOf(trystanLowri, [aeddan, dyfan]),
    ...childrenOf(merfynAngharad, [emrys, owain, nia]),
    ...childrenOf(rhysTegwen, [gethin, cai])
  ]
});
