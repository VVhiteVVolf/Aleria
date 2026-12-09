// Editorial estimates, rounded to the closest five-year cohort of each
// recorded spouse. The family sources give neither birth nor marriage years.
const estimatesByPerson = Object.freeze({
  'person-5cf9ab4b': 1670,
  'person-e8745d7e': 1675,
  'person-04a3d3c6': 1690,
  'person-3cfd5871': 1700,
  'person-cced3426': 1705,
  'person-3496e98c': 1700,
  'person-833721c9': 1700
});

export function morfaenSpouseBirthFields(person) {
  const estimate = estimatesByPerson[person.id];
  if (!estimate || person.familyRole !== 'married' || person.birth) return {};
  return {
    birth: `um ${estimate}`,
    notes: [person.notes, 'Geburtsjahr redaktionell nach der Generation des Ehepartners geschätzt.'].filter(Boolean).join(' ')
  };
}
