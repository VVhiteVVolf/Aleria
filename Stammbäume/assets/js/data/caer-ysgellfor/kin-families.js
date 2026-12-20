import { son, daughter, wife, husband } from './generation-records.js';
import { makeTownFamily } from './family-builder.js';
import { addBirthBranch } from './family-links.js';
import { PENLLAN } from './penllan.js';
import { LLYNOR } from './llynor.js';
import { GWENITHEN_FAMILY } from './gwenithen-family.js';
import { YSGELLFOR_NEW_FAMILIES } from './resident-families.js';
import { YSGELLFOR_FAMILY } from '../gwynthor-fleischsammler/ysgellfor-family.js';

function into(roomKey, marriage) {
  return { family: YSGELLFOR_NEW_FAMILIES.find(row => row.roomKey === roomKey).family, marriage };
}
const town = 'Caer Ysgellfor';
const district = 'Bannkreis Gwynthor';

// Die junge Obstbäuerin gehört in beiden Bäumen zur selben Ehe. Die Tochter
// erscheint unter dem Paar in Cefnlas und der Herkunftsbaum verweist dorthin.
const cefnlas = makeTownFamily('Cefnlas', 'Cenyr', [
  [son('Brenan', 1678, 'Zimmermann'), daughter('Elleth', 1682, 'Weberin'), [
    son('Maelric', 1710, 'Wagner'), son('Cyrwyn', 1715, 'Zimmergeselle'), 'rhunon'
  ], 1709],
  ['Maelric', { ...daughter('Rhewyn', 1712, 'Obstbäuerin', null,
    'Geborene Gwernddu. Sie behält die Pacht des Obstgartens. Die beiden Höfe liegen einen Fußweg auseinander.'), origin: 'Gwernddu' },
    [daughter('Cyra', 1740, 'Tochter von Maelric und Rhewyn')], 1739]
], { elders: [son('Brenwyn', 1645, 'Stellmacher', 1719), wife(1649, 'Weberin', 1726), 1676] });

// Eltern, Kinder und Ehejahr. „away“ setzt den Wegverheiratet-Knoten zur
// benannten Gegenakte. Bei auswärtiger Ehe ohne Akte bleibt das Zielhaus offen.
const families = [
  PENLLAN,
  makeTownFamily('Nanthelyn', town, [
    [son('Maelor', 1651, 'Müllerknecht', 1726), daughter('Brena', 1655, 'Wäscherin', 1734),
      [son('Ellric', 1683, 'Leinenweber'), 'neddric', 'eluned'], 1682],
    ['Ellric', daughter('Unbekannte Mutter', 1685, 'Spinnerin'), ['away'], 1711],
    ['neddric', 'gwenia', ['peren', 'sairin'], 1719],
    ['eluned', son('Unbekannter Vater', 1684, 'Knecht', 1720), ['neryn'], 1717]
  ], { away: { family: PENLLAN, marriage: 'marriage-idwal-penllan' } }),

  makeTownFamily('Penrhos', town, [
    [son('Gwaedar', 1682, 'Schreiber'), daughter('Ellin', 1686, 'Buchbinderin'), ['rhewella', 'neddyr', 'helban'], 1714]
  ], { elders: [son('Brenar', 1648, 'Schreiber', 1715), wife(1651, 'Schneiderin', 1729), 1680] }),

  makeTownFamily('Cwmderi', town, [
    [son('Brenric', 1658, 'Hirte', 1730), daughter('Oena', 1663, 'Schäferin', 1734),
      [son('Rhydor', 1691, 'Schafhalter'), 'abaelor'], 1690],
    ['Rhydor', daughter('Unbekannte Mutter', 1693, 'Spinnerin'), ['oeneth'], 1719],
    ['abaelor', wife(1698, 'Schäferin', null, 'Sie betreut mit Rhydor die Herde im Umland.'), [
      daughter('Cyria', 1727, 'Hirtenmädchen'), son('Ellor', 1732, 'Sohn von Abaelor', null,
        'Beide Kinder leben mit der Mutter beim Schafhof ihres Onkels.')
    ], 1725]
  ]),

  makeTownFamily('Rhosgarn', district, [
    [son('Lleuan', 1681, 'Pächter'), daughter('Dyna', 1685, 'Bäuerin'), ['kyrban', 'cyror'], 1712],
    ['kyrban', wife(1714, 'Bäuerin', null, 'Seit der Hochzeit bewirtschaftet sie mit Dyna und Lleuan den Hof vor der Palisade.'), [], 1740]
  ], { elders: [son('Cyric', 1649, 'Viehhalter', 1713), wife(1653, 'Bäuerin', 1726), 1680] }),

  makeTownFamily('Coedlas', town, [
    [son('Cyran', 1669, 'Waldhüter', 1732), daughter('Neria', 1674, 'Korbflechterin', 1738), ['tegid', 'away'], 1700],
    ['tegid', wife(1702, 'Imkerin', null, 'Sie versorgt die Bienenstöcke am Waldrand und lebt dort mit den Kindern.'), [
      son('Firen', 1730, 'Sohn von Tegid', null, 'Für seinen Vater merkt er sich die Fährten am Bach.'),
      daughter('Brenyn', 1735, 'Tochter von Tegid')
    ], 1729]
  ], { away: into('schmiede', 'marriage-haelarn-mabon-celyn') }),

  makeTownFamily('Rhoslan', district, [
    [son('Thalric', 1660, 'Fuhrmann', 1722), daughter('Janna', 1663, 'Wirtin', 1733),
      [son('Helor', 1692, 'Fuhrmann'), 'janric', 'away'], 1690],
    ['Helor', daughter('Unbekannte Mutter', 1694, 'Pferdepflegerin'),
      ['thalen', daughter('Dynella', 1726, 'Stallhilfe', null, 'Sie lebt bei den Eltern am Fuhrhof.')], 1720],
    ['janric', 'oenella', ['helian', 'thalyn'], 1720]
  ], { away: { family: GWENITHEN_FAMILY, marriage: 'marriage-gwenithen-sioned' } }),

  makeTownFamily('Dolhelyg', district, [
    [son('Neddan', 1686, 'Milchbauer'), daughter('Sairwen', 1690, 'Käserin'), ['avelin', 'saithen'], 1717]
  ], { elders: [son('Dyrwyn', 1651, 'Kuhhirt', 1720), wife(1656, 'Bäuerin', 1733), 1683] }),

  makeTownFamily('Llechwen', 'Cenyr', [
    [son('Oenric', 1668, 'Steinmetz', 1735), daughter('Thalwen', 1673, 'Händlerin', 1737), ['away', 'kyror'], 1700],
    ['kyror', wife(1710, 'Näherin', null, 'Sie wohnt mit ihrer Tochter bei den eigenen Eltern am Fluss.'),
      [daughter('Avelwen', 1738, 'Tochter von Kyror')], 1737]
  ], { away: into('vorratshof', 'marriage-porthonnen-briallen-iwrwyn') }),

  makeTownFamily('Ffynnonlas', 'Östlicher Bannkreis Gwynthor', [
    [son('Janor', 1678, 'Pächter'), daughter('Cyra', 1681, 'Bäuerin'), ['away', son('Maelwyn', 1713, 'Viehhalter')], 1708],
    ['Maelwyn', wife(1712, 'Melkerin'), [daughter('Breneth', 1740, 'Tochter von Maelwyn', null,
      'Sie wächst mit Eltern und Großeltern auf dem Hof im Osten auf.')], 1739]
  ], { elders: [son('Ellan', 1645, 'Brunnenbauer', 1709), wife(1649, 'Hirtin', 1728), 1676],
    away: into('viehhof', 'marriage-brynlaeth-guto-nerys') }),

  makeTownFamily('Talwrn', district, [
    [son('Saithor', 1658, 'Ackerbauer', 1723), daughter('Gweneth', 1662, 'Bäuerin', 1732),
      ['away', daughter('Kyra', 1695, 'Pächterin')], 1689],
    ['Kyra', husband(1693, 'Bauer', null, 'Er zog auf Kyras Pachtland. Die Kinder führen ihren Hofnamen.'),
      [son('Cyren', 1724, 'Hofknecht'), daughter('Firena', 1729, 'Tochter von Kyra')], 1722]
  ], { away: into('ackerhof', 'marriage-caeonwydd-mair-brenor') }),

  makeTownFamily('Glanfaen', district, [
    [son('Ellian', 1662, 'Pächter', 1728), daughter('Iwrin', 1667, 'Bäuerin', 1739),
      ['away', daughter('Nera', 1699, 'Pächterin')], 1694],
    ['Nera', husband(1696, 'Pflüger', null, 'Er ist in den Pachthof der Glanfaen eingeheiratet.'),
      [daughter('Ellwen', 1727, 'Tochter von Nera', null, 'Für ihre Tante Angharad legt sie jedes Jahr die ersten Ähren zurück.')], 1726]
  ], { away: { family: YSGELLFOR_FAMILY, marriage: 'marriage-madog-angharad-ysgellfor' } }),

  makeTownFamily('Glynarth', 'Gwynthor', [
    [son('Rhydan', 1669, 'Fährmann', 1735), daughter('Avelia', 1674, 'Seilerin', 1738),
      [daughter('Lleira', 1701, 'Fährfrau'), 'aelwyn'], 1700],
    ['Lleira', husband(1698, 'Bootsbauer', null, 'Lleira ist in seine Familie am anderen Ufer eingeheiratet und fährt weiterhin die Fähre.'), [], 1729, 'away'],
    ['aelwyn', wife(1705, 'Tuchhändlerin', null, 'Sie führt den Haushalt der Familie in Gwynthor, während Aelwyn Dienst in Caer Ysgellfor tut.'),
      [son('Cyrban', 1734, 'Sohn von Aelwyn'), daughter('Avelyn', 1739, 'Tochter von Aelwyn')], 1732]
  ]),

  makeTownFamily('Penhydd', district, [
    [son('Helric', 1657, 'Hofknecht', 1724), daughter('Firia', 1661, 'Schneiderin', 1731), ['maeron'], 1688],
    ['maeron', daughter('Saira', 1693, 'Bäuerin'), ['eifion', daughter('Brenia', 1725, 'Hofhilfe', null,
      'Sie lebt bei Saira. Vater und Bruder bringen ihr abwechselnd die Nachrichten aus der Burg.')], 1720]
  ]),

  makeTownFamily('Gwernddu', 'Cenyr', [
    [son('Dyran', 1681, 'Obstbauer'), daughter('Oenwen', 1685, 'Mostkelterin'), ['away', 'rhobert'], 1711]
  ], { elders: [son('Ellric', 1647, 'Gärtner', 1722), wife(1652, 'Obstbäuerin', 1732), 1679],
    away: { family: cefnlas, marriage: 'marriage-maelric-cefnlas' } }),

  cefnlas,

  makeTownFamily('Birkhavn', 'Aldrimar', [
    [son('Einar', 1686, 'Bootsbauer'), daughter('Runa', 1689, 'Segelmacherin'), ['stig', daughter('Liv', 1721, 'Segelnäherin')], 1716]
  ], { elders: [son('Haldor', 1650, 'Fischer', 1714), wife(1655, 'Netzmacherin', 1730), 1683] }),

  makeTownFamily('Maenglas', 'Cenyr', [
    [son('Lleuric', 1656, 'Steinschleifer', 1721), daughter('Ellys', 1660, 'Händlerin', 1729),
      ['firric', daughter('Maelia', 1692, 'Steinschleiferin')], 1687],
    ['firric', wife(1691, 'Schneiderin', null, 'Sie lebt mit dem Sohn im Heimatort der Maenglas.'),
      [son('Dyror', 1719, 'Steinschleifergeselle', null, 'Seine Tante Maelia hat ihn ausgebildet.')], 1717],
    ['Maelia', son('Unbekannter Vater', 1691, 'Schleifer', null, 'Er heiratete in die Werkstatt der Maenglas ein.'),
      [daughter('Nerwen', 1720, 'Schleiferin'), daughter('Kyrella', 1724, 'Lehrling')], 1719]
  ]),

  LLYNOR,

  makeTownFamily('Llysderi', 'Cenyr', [
    [son('Thalar', 1665, 'Korbmacher', 1727), daughter('Avelys', 1670, 'Weberin', 1736),
      [son('Firan', 1698, 'Korbmacher'), 'uwchban'], 1697],
    ['Firan', daughter('Unbekannte Mutter', 1699, 'Korbmacherin'), [daughter('Brenwen', 1726, 'Lehrling')], 1725],
    ['uwchban', wife(1703, 'Spinnerin', 1736), [son('Brenen', 1732, 'Sohn von Uwchban', null,
      'Seit dem Tod der Mutter lebt Brenen bei seinem Onkel Firan und seiner Cousine Brenwen.')], 1730]
  ]),

  makeTownFamily('Kaldvik', 'Aldrimar', [
    [son('Arne', 1672, 'Fischer', 1734), daughter('Signe', 1678, 'Salzerin', 1739),
      [daughter('Yrsa', 1705, 'Segelnäherin'), 'hakon'], 1704],
    ['Yrsa', husband(1703, 'Seiler', null, 'Yrsa ist an die Küste zu seiner Familie gezogen.'), [], 1734, 'away'],
    ['hakon', wife(1709, 'Händlerin', null, 'Sie und ihre Tochter leben in Aldrimar.'),
      [daughter('Inga', 1738, 'Tochter von Hakon')], 1736]
  ]),

  makeTownFamily('Graufjord', 'Aldrimar', [
    [son('Torsten', 1669, 'Schiffer', 1731), daughter('Astrid', 1673, 'Wirtin', 1737),
      ['ragnvald', son('Leif', 1707, 'Schiffer')], 1700],
    ['ragnvald', wife(1702, 'Wirtin', null, 'Mit beiden Kindern ist sie im Heimatort am Fjord geblieben.'),
      [son('Eirik', 1730, 'Sohn von Ragnvald'), daughter('Sigrid', 1736, 'Tochter von Ragnvald')], 1729],
    ['Leif', wife(1709, 'Weberin'), [son('Tore', 1739, 'Sohn von Leif')], 1737]
  ])
];

// Der zweite Zweig in jeder Herkunftsfamilie verweist auf dieselbe Hochzeit
// wie der Wohnbaum. Kinder erscheinen ausschließlich beim gemeinsamen Haushalt.
const craftBranches = new Map([
  ['haus-talwrn', ['marriage-saithor-talwrn', 'haus-nanthelyn', 'marriage-neddric-nanthelyn']],
  ['haus-cwmderi', ['marriage-brenric-cwmderi', 'haus-rhoslan', 'marriage-janric-rhoslan']],
  ['haus-coedlas', ['marriage-cyran-coedlas', 'haus-porthonnen', 'marriage-dyric-porthonnen']]
]);
const homes = new Map([...families, ...YSGELLFOR_NEW_FAMILIES.map(row => row.family)]
  .map(family => [family.document.id, family]));
export const YSGELLFOR_KIN_FAMILIES = Object.freeze(families.map(family => {
  const id = family.document.id;
  const branch = craftBranches.get(id);
  if (!branch && !['haus-nanthelyn', 'haus-rhoslan'].includes(id)) return family;
  const linked = branch ? addBirthBranch(family, branch[0], homes.get(branch[1]), branch[2]) : family;
  return Object.freeze({ ...linked, extensions: { ...linked.extensions, sourceRevision: 4 } });
}));
