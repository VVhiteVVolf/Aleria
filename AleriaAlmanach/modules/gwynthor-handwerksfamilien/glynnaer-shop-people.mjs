import { HOUSE_GLYNNAER_FAMILY } from '../../../Stammbäume/assets/js/data/house-glynnaer-family.js';
import { buildTradingPostHierarchy, level, office } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { handwerksfamilienPortrait } from './handwerksfamilien-character-content.mjs';

export const GLYNNAER_CREST = '../Stammbäume/' + HOUSE_GLYNNAER_FAMILY.document.emblem;
const byId = new Map(HOUSE_GLYNNAER_FAMILY.persons.map(person => [person.id, person]));

export function glynnaerPerson(key) {
  const person = byId.get(key + '-glynnaer');
  if (!person) throw new Error('Unbekannte Glynnaer-Person ' + key);
  return person;
}

const familyDisplayNames = {
  'partner-cadwyn': 'Cadwyns Ehepartnerin',
  'partner-branoc': 'Branocs Ehepartnerin'
};

const staff = (key, roleId, role, detail) => ({ key, roleId, role, detail });
const vacancy = (roleId, role, detail) => ({ roleId, role, detail });
const hierarchy = [
  { id: 'leitung', label: 'Führung', parentTreeId: '', levels: [
    ['Inhaber und Stellvertretung', [
      staff('cadwyn', 'inhaber', 'Inhaber und Leiter der Bogenwerkstatt', 'Führt den Betrieb und entscheidet über größere Aufträge.'),
      staff('branoc', 'stellvertretung', 'Stellvertretung und Leiter der Pfeilwerkstatt', 'Führt die Pfeilwerkstatt und vertritt Cadwyn bei der gemeinsamen Auftragsannahme.')
    ]]
  ] },
  { id: 'verwaltung', label: 'Verwaltung', parentTreeId: 'leitung', levels: [
    ['Kontor und Bücher', [
      staff('partner-cadwyn', 'kasse', 'Bücher und Kasse', 'Hält Zahlungen, Rechnungen und Einträge zum Auftrag zusammen.'),
      staff('partner-branoc', 'termine', 'Termin- und Abholbuch', 'Führt die Abholzeiten und stimmt Änderungen mit Theke und Werkstatt ab.')
    ]],
    ['Unter der Buchführung', [
      vacancy('schreibplatz', 'Schreibplatz', 'Bereitet Abschriften vor und führt die erledigten Einträge nach.')
    ]]
  ] },
  { id: 'handwerk', label: 'Handwerk', parentTreeId: 'leitung', levels: [
    ['Bogenwerkstatt · unter Cadwyn', [
      staff('bedwyr', 'bogengeselle-1', 'Bogengeselle', 'Begleitet Maßaufträge und führt die laufende Werkstattarbeit.'),
      vacancy('bogengeselle-2', 'Zweiter Bogengesellenplatz', 'Betreut laufende Serien und hilft bei Abnahmen.')
    ]],
    ['Pfeilwerkstatt · unter Branoc', [
      staff('goron', 'pfeilgeselle-1', 'Pfeilgeselle', 'Hält Satzaufträge und Stücklisten der Werkstatt zusammen.'),
      vacancy('pfeilgeselle-2', 'Zweiter Pfeilgesellenplatz', 'Unterstützt Branoc bei den gewöhnlichen Ladenbestellungen.')
    ]],
    ['Lehrplätze · in der jeweiligen Werkstatt', [
      staff('mared', 'bogenlehrplatz-1', 'Lehrplatz Bogenwerkstatt', 'Lernt bei Cadwyn und Bedwyr.'),
      staff('ynyran', 'pfeillehrplatz-1', 'Lehrplatz Pfeilwerkstatt', 'Lernt bei Branoc und Goron.'),
      vacancy('bogenlehrplatz-2', 'Zweiter Lehrplatz Bogenwerkstatt', 'Für eine weitere Person in Cadwyns Werkstatt vorgesehen.'),
      vacancy('pfeillehrplatz-2', 'Zweiter Lehrplatz Pfeilwerkstatt', 'Für eine weitere Person in Branocs Werkstatt vorgesehen.')
    ]]
  ] },
  { id: 'verkauf', label: 'Verkauf', parentTreeId: 'leitung', levels: [
    ['Leitung der Theke', [
      staff('eirwen', 'verkaufsleitung', 'Leitung der Ladentheke', 'Koordiniert Verkauf, Bestellungen und die Übergabe an die Werkstatt.')
    ]],
    ['Beratung und Verpackung · unter Eirwen', [
      staff('partner-branoc', 'beratung-1', 'Beratung und Annahme', 'Unterstützt Eirwen beim Gespräch und nimmt zusätzliche Aufträge entgegen.'),
      vacancy('beratung-2', 'Zweite Beratung', 'Unterstützt bei mehreren gleichzeitigen Abholungen.'),
      vacancy('verpackung', 'Verpackungsplatz', 'Hält Sätze und Päckchen zur Ausgabe am Tresen bereit.')
    ]]
  ] },
  { id: 'logistik', label: 'Logistik', parentTreeId: 'leitung', levels: [
    ['Lagerleitung und Lieferhof', [
      staff('rhydan', 'lagerleitung', 'Lager und Lieferhof', 'Nimmt Sendungen an und betreut den Ponter im Hof.')
    ]],
    ['Ausgabe und Zufuhr · unter Rhydan', [
      staff('goron', 'ausgabe', 'Ausgabe und Pfeilvorrat', 'Gleicht fertige Sätze mit Bestellungen ab und prüft den gelagerten Vorrat.'),
      vacancy('lagerhand', 'Lagerhand', 'Hilft beim Erfassen und Einordnen eingehender Ware.'),
      vacancy('lieferplatz-1', 'Erster Fuhr- oder Lieferplatz', 'Bringt Sendungen zu den vereinbarten Übergabestellen.'),
      vacancy('lieferplatz-2', 'Zweiter Fuhr- oder Lieferplatz', 'Übernimmt weitere Fahrten oder hilft beim Empfang am Tor.')
    ]]
  ] }
];

export function buildGlynnaerHierarchy(asset, sign) {
  const trees = hierarchy.map(({ id, label, parentTreeId, levels }) => ({
    id, label, parentTreeId, levels: levels.map(([label, rows]) => level(label, rows.map(row => {
      const title = row.key ? familyDisplayNames[row.key] || glynnaerPerson(row.key).name : row.role;
      const subtitle = row.key ? row.role : 'Freie Stelle';
      const portrait = row.key ? handwerksfamilienPortrait(row.key + '-glynnaer') : '';
      return office('glynnaer-' + row.roleId, title, subtitle, row.detail, portrait);
    })))
  }));
  return buildTradingPostHierarchy({
    title: 'Betriebsordnung der Grünen Sehne', subtitle: 'Leitung, Kontor, Werkstatt, Verkauf und Hof',
    emblem: sign, sideImage: asset('glynnaer-shop/scenes/bogenwerkstatt'),
    motto: 'Familienwerkstatt im Marktviertel',
    description: '<p>Cadwyn führt den Betrieb. Branoc leitet die Pfeilwerkstatt und vertritt ihn. Eirwen hält die Theke zusammen, Rhydan Lager und Lieferhof. Die Kontorbücher verbinden alle Bereiche.</p>',
    details: [
      { label: 'Vorgesehene Stellen', value: '22 · davon 10 frei' },
      { label: 'Bogen- und Pfeilwerkstatt', value: 'Je zwei getrennt geführte Lehrplätze' },
      { label: 'Lieferhof', value: 'Wachhund der Rasse Ponter · betreut von Rhydan' }
    ],
    chartTitle: 'Die fünf Bereiche', chartIntro: 'Die Bogen- und Pfeilwerkstatt arbeiten mit eigenen Verantwortlichen. Verwaltung, Theke und Lager halten die Aufträge zusammen.',
    trees
  });
}
