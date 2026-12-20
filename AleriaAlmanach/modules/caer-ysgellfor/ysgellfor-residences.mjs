import { YSGELLFOR_CRAFT_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/craft-residents.js';
import { YSGELLFOR_LODGERS as lodgers, townPerson } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/town-residents.js';
import { householdId } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-names.js';
import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';

const withFamily = p => ({ ...p, ...townPerson(p.key), familyId: householdId(p.key) });
export const YSGELLFOR_LODGERS = lodgers.map(withFamily);
export const YSGELLFOR_CRAFT_RESIDENTS = YSGELLFOR_CRAFT_FAMILIES.map(withFamily);

// Einzelwohnungen außerhalb der Palisade. Die Kartenpositionen gehören zum Ortsplan.
export const YSGELLFOR_CABINS = [
  { resident: 'gwaedan-o-cenyr', title: 'Gwaedans Holzhütte am Bach',
    summary: 'Jenseits der Ostpalisade steht Gwaedans Hütte zwischen dem Bachweg und der Feldhecke.' },
  { resident: 'kyror', title: 'Kyrors Holzhütte hinter dem Friedhof',
    summary: 'Kyror wohnt allein in der ersten Hütte am Waldweg südöstlich des Gräberfelds.' },
  { resident: 'uwchban', title: 'Uwchbans Holzhütte am Waldweg',
    summary: 'Hinter Kyrors Hütte führt der Weg weiter nach Süden zu Uwchbans eigener Holzhütte.' }
];

export function ysgellforHouseholdAt(roomKey) {
  return YSGELLFOR_NEW_FAMILIES.find(household => household.roomKey === roomKey);
}

export function ysgellforResidentKeys(roomKey) {
  return [
    ...ysgellforHouseholdAt(roomKey).residents.map(person => person.key),
    ...YSGELLFOR_LODGERS.filter(person => person.residence === roomKey).map(person => person.key)
  ];
}
