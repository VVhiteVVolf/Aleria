import { YSGELLFOR_NEW_FAMILIES } from '../../../Stammbäume/assets/js/data/caer-ysgellfor/resident-families.js';

export const YSGELLFOR_LODGERS = [
  {
    key: 'cyrwen', name: 'Cyrwen', title: 'Stellmacherlehrling', sex: 'female', birth: '1724', residence: 'schmiede',
    notes: 'Cyrwen lernt bei Celyn, Speichen einzupassen und Räder auf ihren Lauf zu prüfen. Sie schläft in der Werkstattunterkunft und trifft nach Feierabend oft Brenwyn und Elen Gwenithen in der Ährengarbe.'
  },
  {
    key: 'avelin', name: 'Avelin', title: 'Hilfe für Milchwirtschaft und Futter', sex: 'female', birth: '1718', residence: 'viehhof',
    notes: 'Avelin übernimmt das Melken, spült die Gefäße und hält Futter für die nächste Runde bereit. Sie wohnt in der Hofunterkunft und ist mit Guto und Nerys befreundet.'
  },
  {
    key: 'thalen', name: 'Thalen', title: 'Wagen- und Ladehilfe', sex: 'male', birth: '1721', residence: 'vorratshof',
    notes: 'Thalen stellt Wagen an der Remise bereit und trägt Säcke und Kisten von der Waage zum Speicher. Er wohnt in der Unterkunft am Hof. Mit Iorwerth und Tegan verabredet er sich, wenn die letzte Fuhre abgefertigt ist.'
  }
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
