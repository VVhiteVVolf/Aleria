// Datum der ersten Aufnahme einer ausgearbeiteten Akte ins Projektregister.
// Bei neuen Familien ergänzen, bei Überarbeitungen den bisherigen Eintrag beibehalten.
const registeredOn = {
  'haus-brynfael': '2026-12-28',
  'haus-carn': '2026-12-20',
  'haus-clogwyn': '2026-12-20',
  'haus-corn': '2026-12-20',
  'haus-craig': '2026-12-20',
  'haus-branwydd': '2026-12-15',
  'haus-glynnaer': '2026-12-08',
  'haus-llethwyn': '2026-12-08',
  'gorwel-1': '2026-12-08',
  'tymestl': '2026-12-08',
  'angor': '2026-12-08',
  'haus-hyfryd': '2026-12-06',
  'haus-melyn': '2026-12-06',
  // Erste ausgearbeitete Familienakten aus Llysfaen
  'haus-blevis': '2026-12-05',
  'haus-brogar': '2026-12-05',
  'haus-crewe': '2026-12-05',
  'haus-glyn': '2026-12-05',
  'haus-jernigan': '2026-12-05',
  'haus-talfryn': '2026-12-05',
  // d2ac7e54 · Cenyr und Stammbaum-Updates
  'haus-clawdd': '2026-12-04',
  // def25b91 · Gwynthorer Werkstätten
  'haus-selfaen': '2026-12-02',
  // b6c4585a und 98d4c4d5 · Caer Ysgellfor
  'haus-brynlaeth': '2026-11-29',
  'haus-caeonwydd': '2026-11-29',
  'haus-gwenithen': '2026-11-29',
  'haus-haelarn': '2026-11-29',
  'haus-maesren': '2026-11-29',
  'haus-porthonnen': '2026-11-29',
  // 6f6cac21 · Familien aus Celtigerns Wacht
  'haus-caws': '2026-11-27',
  'haus-gofal': '2026-11-27',
  'haus-hwylbren': '2026-11-27',
  'haus-macrell': '2026-11-27',
  'haus-mur': '2026-11-27',
  'haus-penwaig': '2026-11-27'
};

export function getRegistryAdditionDate(familyId) {
  return Object.hasOwn(registeredOn, familyId) ? registeredOn[familyId] : '';
}
