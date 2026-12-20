import { makeTownFamily } from './family-builder.js';

import { son, daughter } from './generation-records.js';

// Die beiden Ehepaare sind unter denselben Kennungen in ihren Geburtsbäumen zu finden.
export const PENLLAN = makeTownFamily('Penllan', 'Caer Ysgellfor', [
  [son('Peric', 1677, 'Fuhrmann', 1735), daughter('Maela', 1681, 'Pferdepflegerin', 1738), ['ifan', 'idwal'], 1708],
  ['ifan', 'llinos', [daughter('Ellyn', 1740, 'Tochter von Ifan und Llinos', null,
    'Ellyn lebt mit den Eltern im Haus neben der Ährengarbe.')], 1739],
  ['idwal', 'perdwen', [], 1740]
]);
