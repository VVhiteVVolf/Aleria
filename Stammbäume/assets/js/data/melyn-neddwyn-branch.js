import { createMarriage } from './family-record-builders.js';
import { createMelynPerson as member, createMelynParentages as childrenOf } from './melyn-family-records.js';

const neddwyn = member('neddwyn-melyn', 'Neddwyn Melyn', 'male', '1671', 'Matrose',
  'Deiniols jüngerer Bruder fuhr zur See. Er und Eirwen hatten zwei Söhne, Edern und Iestyn.',
  { hairColor: 'weiß' });
const eirwen = member('eirwen-melyn', 'Eirwen', 'female', '1670', 'Matrosin',
  'Neddwyns Frau gehörte zu einer Schiffsbesatzung. Sie war die Mutter von Edern und Iestyn. Ihr Geburtsname ist offen.',
  { death: '1736', houseId: '', familyRole: 'married', hairColor: 'grau', eyeColor: 'blaugrau' });
const edern = member('edern-melyn', 'Edern Melyn', 'male', '1697', 'Matrose',
  'Neddwyns und Eirwens älterer Sohn fährt zur See. Er und Gwenllian haben zwei Söhne, Rhodri und Idwal.');
const iestyn = member('iestyn-melyn', 'Iestyn Melyn', 'male', '1703', 'Matrose',
  'Ederns jüngerer Bruder gehört ebenfalls zu einer Schiffsbesatzung.');
const gwenllian = member('gwenllian-melyn', 'Gwenllian', 'female', '1697', 'Matrosin',
  'Ederns Frau fährt zur See. Sie ist die Mutter von Rhodri und Idwal. Ihr Geburtsname ist offen.',
  { houseId: '', familyRole: 'married', hairColor: 'dunkelkastanienbraun', eyeColor: 'haselbraun' });
const rhodri = member('rhodri-melyn', 'Rhodri Melyn', 'male', '1724', 'Matrose',
  'Ederns und Gwenllians älterer Sohn fährt seit kurzem zur See.');
const idwal = member('idwal-melyn', 'Idwal Melyn', 'male', '1725', 'Matrose',
  'Der jüngere Bruder von Rhodri gehört ebenfalls zu einer Besatzung.');

const neddwynEirwen = createMarriage('marriage-neddwyn-melyn-eirwen', neddwyn.id, eirwen.id, {
  start: '1697', end: eirwen.death, status: 'ended',
  extensions: { chartAlignParentPairOverChildPersonId: edern.id, chartPackLeafSiblingBranchesBesideAlignedChild: true }
});
const edernGwenllian = createMarriage('marriage-edern-melyn-gwenllian', edern.id, gwenllian.id, {
  start: '1723', extensions: { chartAlignChildGroupBelowParentPair: true }
});

export const MELYN_NEDDWYN_BRANCH = Object.freeze({
  ancestor: neddwyn,
  persons: [neddwyn, eirwen, edern, iestyn, gwenllian, rhodri, idwal],
  partnerships: [neddwynEirwen, edernGwenllian],
  parentages: [
    ...childrenOf(neddwynEirwen, [edern, iestyn]),
    ...childrenOf(edernGwenllian, [rhodri, idwal])
  ]
});
