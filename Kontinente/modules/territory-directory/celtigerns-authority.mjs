import { geographicKey } from '../../../shared/world-directory/geographic-key.mjs';

// Local offices and named operators only. A house's seat, service, possessions
// or traditional right to nominate an officer do not establish local rule.
const county = 'grafschaft-celtigerns-wacht';
const gafyr = 'herrschaft-gafyr';
const wyrm = 'herrschaft-wyrm';
const saethwyr = 'herrschaft-saethwyr';
const gwendolyn = 'baronie-gwendolyns-ufer';
const arthus = 'baronie-arthus-streben';
const rhonwen = 'herrschaft-rhonwens-traenen';

// The territorial vassal lists are checked against OFFICE_CAST in the tests.
// Only this small selection is needed in the public directory.
const entries = [
  [gafyr, 'Morddwr', [
    { label: 'Hauptmann', name: 'Haus Clogwyn', familyId: 'haus-clogwyn', person: 'Madryn Clogwyn' },
  ]],
  [gafyr, 'Gwaulwyn', [
    { label: 'Bürgermeister', name: 'Familie Caws', familyId: 'haus-caws', person: 'Goronvy Caws' },
    { label: 'Lehenswart', name: 'Haus von Hochreuth', familyId: 'haus-von-hochreuth', person: 'Ruprecht von Hochreuth',
      crest: '/Stammbäume/assets/images/houses/Goldmund/haus-von-hochreuth.png',
      href: '/Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=haus-von-hochreuth' },
  ]],
  [gafyr, 'Bronfelen', [
    { label: 'Lehenswart', name: 'Haus Gostyn', familyId: 'haus-gostyn', person: 'Eifion Gostyn' },
  ]],

  // The town files under Orte/…/Herrschaft_Haus_Wyrm also name the second
  // office in Bronhir and the captains in Craithglyn and Llysfaen.
  [wyrm, 'Craithglyn', [
    { label: 'Bürgermeister', name: 'Familie Tynged', familyId: 'haus-tynged', person: 'Hywel Tynged' },
    { label: 'Hauptmann', name: 'Sir Dwynarth Lloer' },
  ]],
  [wyrm, 'Llysfaen', [
    { label: 'Bürgermeister', name: 'Haus Argall', familyId: 'haus-argall', person: 'Brinthan Argall' },
    { label: 'Hauptmann', name: 'Haus Rhyddid', familyId: 'haus-rhyddid', person: 'Gwydion Rhyddid' },
  ], ['Lysfaen']],
  [wyrm, 'Bronhir', [
    { label: 'Lehenswart', name: 'Haus Cludwyr', familyId: 'haus-cludwyr', person: 'Rhain Cludwyr' },
    { label: 'Bürgermeister', name: 'Trachmyr Trevandir' },
  ]],
  [wyrm, 'Mwyncreig', [{ label: 'Bürgermeister', name: 'Pendaran Maelorin' }], ['Mwyncraig']],
  [wyrm, 'Tŵr Brynmawr', [
    { label: 'Hauptmann', name: 'Haus Wyrm', familyId: 'haus-wyrm', person: 'Sion Wyrm' },
  ]],
  [saethwyr, 'Caer Gwaunhir', [
    { label: 'Lehenswart auf Lebenszeit', name: 'Haus Angor', familyId: 'angor', person: 'Kynwrig Angor' },
  ], ['twr-gwaunhir']],
  [saethwyr, 'Glastraeth', [
    { label: 'Lehenswartin', name: 'Haus Chwedonol', familyId: 'haus-chwedlonol', person: 'Morgaine Chwedonol' },
  ]],
  [saethwyr, 'Llysfael', [
    { label: 'Hauptmann', name: 'Haus Clawdd', familyId: 'haus-clawdd', person: 'Meurig Clawdd' },
  ]],

  // Gwendolyns Ufer, supplemented by the house biographies of Annwyl, Daran,
  // Edmy and Taranvyr and the public town record for Morddyn.
  [gwendolyn, 'Côr Mynyddfaen', [
    { label: 'Oberin', name: 'Gwenydd Anghof' },
    { label: 'Hauptmann', name: 'Haus Annwyl', familyId: 'haus-annwyl', person: 'Cennyn Annwyl' },
  ]],
  [gwendolyn, 'Glasdraeth', [
    { label: 'Lehenswart', name: 'Haus Taranvyr', familyId: 'haus-taranvyr', person: 'Rhon Taranvyr' },
  ]],
  [gwendolyn, 'Tŵr Morlan', [
    { label: 'Hauptmann und Verwalter', name: 'Haus Trydar', familyId: 'haus-trydar', person: 'Cadfan Trydar' },
  ]],
  [gwendolyn, 'Castell Rhewglyn', [
    { label: 'Lehenswart', name: 'Haus Taranvyr', familyId: 'haus-taranvyr', person: 'Brendan Taranvyr' },
  ]],
  [gwendolyn, 'Garwfaen', [
    { label: 'Lehenswart', name: 'Haus Rhuddgar', familyId: 'haus-rhuddgar', person: 'Caderyn Rhuddgar' },
    { label: 'Hauptmann', name: 'Haus Daran', familyId: 'haus-daran', person: 'Maelgwyn Daran' },
  ]],
  [gwendolyn, 'Traethfael', [
    { label: 'Hauptmann', name: 'Haus Edmy', familyId: 'haus-edmy', person: 'Digain Edmy' },
  ]],
  [gwendolyn, 'Traethgorn', [{ label: 'Bürgermeister', name: 'Rhunlas Llon' }]],
  [gwendolyn, 'Carregmawr', [
    { label: 'Lehenswart', name: 'Haus Trydar', familyId: 'haus-trydar', person: 'Pryce Trydar' },
  ]],
  [gwendolyn, 'Craithfael', [
    { label: 'Bürgermeister', name: 'Iddon Haearn' },
    { label: 'Hauptmann', name: 'Haus Taranvyr', familyId: 'haus-taranvyr', person: 'Alestan Taranvyr' },
  ]],
  [gwendolyn, 'Morddyn', [
    { label: 'Lehenswart', name: 'Haus Penwyn', familyId: 'haus-penwyn', person: 'Rhys Penwyn' },
  ]],

  // Camruisge's council, Rhonwens Tränen's current land grant, the Gelyn
  // house record and the explicit authority in Twr_Traethlan/ort.data.js.
  ['insel-camruisge', 'Aberllan', [
    { label: 'Lehenswart', name: 'Haus Garrael', familyId: 'haus-garrael', person: 'Lyonnel Garrael' },
  ]],
  [rhonwen, 'Caer Creigfryn', [
    { label: 'Lehen', name: 'Haus Merek', familyId: 'haus-merek' },
  ], ['twr-creigfryn']],
  [county, 'Tŵr Gwyntstorm', [
    { label: 'Lehenswart', name: 'Haus Gelyn', familyId: 'haus-gelyn' },
  ], ['Tŵr Gwynstorm', 'Tŵr Gwynthstorm', 'Gwynthstorm']],
  [county, 'Tŵr Traethlan', [
    { label: 'Herrschaft', name: 'Haus Cymrath O’Traethlan', familyId: 'haus-cymrath-o-traethlan' },
  ]],

  // County geography §7.b and js/world-content/celtigerns-wacht-places.js.
  [county, 'Tan Maelfa', [{ label: 'Zugehörigkeit', name: 'Abendschilde' }]],
  [county, 'Tŵr Dragwyn', [{ label: 'Zugehörigkeit', name: 'Arkanum von Avallorn' }]],
  [county, 'Lynthor', [{ label: 'Zugehörigkeit', name: 'Bewahrer von Avallorn' }]],
  [rhonwen, 'Ath Fynach', [{ label: 'Orden', name: 'Achatorden' }]],
  [arthus, 'Broncelyn', [{ label: 'Gestüt', name: 'Rhosmeres Rösser' }]],
  [arthus, 'Maesglann', [{ label: 'Gestüt', name: 'Rhosmeres Rösser' }]],

  // AleriaAlmanach/modules/roter-drache/roter-drache-house.mjs distinguishes
  // ownership of the business from the land leased near Morddwr.
  [gafyr, 'Zum roten Drachen', [
    { label: 'Eigentümer', name: 'Egan Gochwyr', href: '/AleriaAlmanach/AleriaAlmanach.html?entry=zum-roten-drachen-taverne' },
    { label: 'Innenbetrieb', name: 'Mairead Gochwyr' },
  ]],
];

const byPlace = new Map();
for (const [territory, name, roles, aliases = []] of entries) {
  for (const key of [name, ...aliases]) byPlace.set(geographicKey(key), { territory, roles });
}

export function celtigernsAuthority(pageId, domain, place) {
  const entry = byPlace.get(geographicKey(place?.id || place?.name));
  if (!entry || (pageId !== county && pageId !== entry.territory)) return [];
  const scope = domain?.territoryId;
  if (scope && scope !== county && scope !== entry.territory) return [];
  return entry.roles.map(role => ({ ...role }));
}
