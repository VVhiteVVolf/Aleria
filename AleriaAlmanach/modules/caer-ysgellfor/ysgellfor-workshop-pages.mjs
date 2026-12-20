import { buildStudSaddleryCatalog } from '../gwynthor-horse-studs/stud-catalog.mjs';
import { buildHonigtoertchenCatalog } from '../zum-honigtoertchen/honigtoertchen-catalog.mjs';
import { ysgellforTravelBread } from './ysgellfor-store-trade.mjs';
import { goodsPage, servicesPage } from './ysgellfor-trade.mjs';

// Die Vergleichsangebote liefern dieselben Einheiten, Warenbilder und Preise.
// Verkäufer, Abholung und Auswahl gehören jeweils zur Ortsakte.
function bakeryGoods() {
  const loaves = buildHonigtoertchenCatalog().items.filter(item => ['landbrot', 'roggenlaib'].includes(item.id));
  const items = [...loaves, ysgellforTravelBread()].map(item => ({
    ...item, id: 'nanthelyn-' + item.id, category: 'brot', subtitle: 'Brot aus Caer Ysgellfor',
    badge: 'Backstube Nanthelyn', tags: ['Brot', 'Nanthelyn'],
    origin: 'Gwenia und Peren Nanthelyn · Mehl von der Windmühle vor der Palisade',
    priceNote: 'Für die angegebene Menge am Backtisch.', conditions: 'Nach Tagesvorrat. Größere Mengen mit Gwenia absprechen.'
  }));
  return goodsPage('baeckerei', 'Brot und Reiseproviant', 'Aus der Backstube der Nanthelyn', items[0].image,
    [{ id: 'brot', label: 'Brot' }], 'Am Backtisch',
    'Gwenia stellt die bestellten Laibe für die Küche der Burg beiseite. Peren packt das hart gebackene Brot für die Reise in Leinen.', items);
}

function saddleryGoods() {
  const catalog = buildStudSaddleryCatalog({ key: 'ysgellfor', title: 'Rhoslan' });
  const items = catalog.items.filter(item => /-zubehoer-(reitsattel|zaumzeug|sattelgurt)$/.test(item.id))
    .map(item => ({ ...item, origin: 'Werkstatt der Rhoslan zwischen Fuhrstelle und Zollhaus',
      usageTags: ['Reiten', 'Ausrüstung'], priceNote: 'Für die angegebene Einheit. Änderungen nach Absprache.',
      conditions: 'Vor der Übergabe prüft Oenella Größe und Sitz am Pferd.' }));
  return goodsPage('sattlerei', 'Sättel und Zaumzeug', 'Handarbeit von Oenella und Helian', items[0].image,
    catalog.categories, 'Anprobe', 'Bringt für die Anprobe das Pferd mit. Zuggeschirre werden am jeweiligen Wagen angepasst.', items);
}

function stableCare() {
  return servicesPage('gestuet', 'Stall und Aufzucht', 'Janric und Thalyn betreuen den Pferdebestand der Burg.', [
    { id: 'pflege', icon: './assets/gestuet-caerthwyn/services/pflege-v1.png', title: 'Versorgung der Burgpferde',
      description: 'Thalyn bringt Heu und Wasser, striegelt die Tiere und prüft nach einer Fahrt mit Janric die Stellen unter dem Geschirr.',
      scope: 'Reit- und Zugpferde der Burg', terms: 'Im Burgdienst · Einteilung durch Janric' },
    { id: 'fohlenpflege', title: 'Fohlenpflege',
      description: 'Janric führt Stute und Fohlen gemeinsam auf die Koppel. Thalyn gewöhnt das Jungtier an Stimme und Berührung.',
      scope: 'Jungtiere bei ihren Mutterstuten', terms: 'Aufzucht im eigenen Bestand' }
  ], 'Janric stimmt die Auswahl der Zugtiere mit der Fuhrstelle ab. Oenella prüft bei Bedarf das Geschirr.',
  'Die Burg behält ihre Pferde. Für einen Standplatz über Nacht wenden sich Reisende an Ifan in der Ährengarbe.');
}

function leatherwork() {
  return servicesPage('sattlerei', 'Anprobe und Riemenarbeit', 'Mit dem Pferd kommt ihr an das Tor zum Werkhof.', [
    { id: 'sattelprobe', title: 'Sattel anpassen', description: 'Oenella prüft Rückenlage, Polster und Gurt und passt den Sitz nach einer kurzen Probe an.',
      scope: 'Ein Sattel am zugehörigen Pferd', terms: 'Umfang und Preis nach der Anprobe' },
    { id: 'zugriemen', title: 'Zuggeschirr instand setzen', description: 'Helian trennt die schadhafte Naht auf und setzt einen neuen Riemen ein. Oenella prüft die Länge am Gespann.',
      scope: 'Zugriemen, Schnallen und Nähte', terms: 'Nach Lederbedarf und Arbeitsaufwand' }
  ], 'Bringt beide Seiten des Geschirrs mit, damit der neue Riemen zum Gegenstück passt.',
  'Für die letzte Probe am Wagen vereinbart Oenella einen Termin mit der Fuhrstelle.');
}

function milling() {
  return servicesPage('muehle', 'Korn und Mahlgang', 'Die Höfe bringen ihr Getreide in Säcken zur Mühlentür.', [
    { id: 'mahlgang', title: 'Korn mahlen', description: 'Neddric prüft das angelieferte Korn und stellt die Mühlsteine für das Mehl der Backstube ein.',
      scope: 'Eine Lieferung des Hofes', terms: 'Mahllohn nach Absprache mit Neddric' },
    { id: 'sackmarken', title: 'Säcke kennzeichnen und ausgeben', description: 'Sairin ordnet der Fuhre das Zeichen des Hofes zu. Vor der Abfahrt gleicht sie jeden Mehlsack mit dem Fuhrmann ab.',
      scope: 'Annahme und Rückgabe derselben Lieferung', terms: 'Mit dem Mahlauftrag vereinbaren' }
  ], 'Gebt bei der Abgabe an, wer das Mehl abholt und welche Säcke zur Backstube gehen.',
  'Bei Flaute ruht der Mahlgang. Den Abholtag bestätigt Neddric, sobald der Wind wieder trägt.');
}

function cooperage() {
  return servicesPage('kueferei', 'Fässer und Bottiche', 'Dyric und Avelena fertigen Gebinde für Vorräte und Warenfahrten.', [
    { id: 'fassbindung', title: 'Ein neues Gebinde binden', description: 'Avelena wählt die Dauben und fertigt die kleinen Bottiche. Dyric passt den Fassboden ein und treibt die Reifen auf.',
      scope: 'Fass oder Bottich nach Maß', terms: 'Preis und Abholung nach Größe und Holzbedarf' },
    { id: 'fassreparatur', title: 'Undichte Fässer ausbessern', description: 'Dyric prüft Boden und Dauben, ersetzt schadhaftes Holz und zieht die Reifen nach. Vor der Rückgabe folgt die Wasserprobe.',
      scope: 'Ein leeres Gebinde', terms: 'Nach Prüfung der schadhaften Stellen' }
  ], 'Bringt ein Muster oder die Maße des vorhandenen Fasses mit. Für eine Reparatur zeigt der Fuhrmann, wo das Holz Feuchtigkeit durchlässt.',
  'Gebinde für den unteren Lagerhof gehen nach der Probe zurück an Briallen.');
}

export const workshopPages = {
  gestuet: () => [stableCare()],
  sattlerei: () => [saddleryGoods(), leatherwork()],
  baeckerei: () => [bakeryGoods()],
  muehle: () => [milling()],
  kueferei: () => [cooperage()]
};
