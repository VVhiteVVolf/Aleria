import { HOUSE_LLETHWYN_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-llethwyn-family.js';
import { createHandwerksfamilienHouseContent } from '../../../../../modules/house-content/gwynthor-handwerksfamilien-content.mjs';

// Die Familienakte belegt die Verwandtschaft. Die beiden Almanach-Werkstattmodule belegen die Betriebe und Aufgaben.
export const HOUSE_CONTENT = createHandwerksfamilienHouseContent(HOUSE_LLETHWYN_FAMILY, {
  overview: 'Haus Llethwyn ist eine Bürgerfamilie aus Gwynthor. Anarawd führt die Instrumentenmacherei Zu den Drei Saiten und Elidyr die Spielzeugmacherei Bunte Stube. Serens Zweig widmet sich der Bühnenkunst.',
  history: 'Mit Iorwerin setzt 1657 die namentlich überlieferte Familie ein. Seine Kinder Anarawd, Seren und Elidyr begründen die drei im Stammbaum fortgeführten Linien. Elain und Eirian sind mit ihren Wegheiraten verzeichnet.',
  holdings: 'Zu den Drei Saiten gehören ein Laden, die Instrumentenwerkstatt und eine eigene Anspielstube. In der Bunten Stube liegen Schnitzbank, Zinnwerkstatt und Nähstube hinter dem Verkaufsraum.',
  work: 'Anarawd führt die Instrumentenmacherei. Seine Tochter Lleucu leitet die Werkstatt und spielt fertige oder reparierte Stücke zur Abnahme an. Elidyr führt die Bunte Stube. Seine Ehepartnerin kümmert sich um Stoffarbeiten, Kasse und Aufträge. Seren und Tegwen gehören zum Künstlerzweig.',
  values: 'Die Instrumentenmacherei prüft neue und reparierte Stücke in der Anspielstube. Die Bunte Stube fertigt Spielsachen aus Holz, Zinn und Stoff und bessert auch ältere Stücke aus.',
  relations: 'Anarawd stimmt Lieferungen und Sonderaufträge mit Gerallt Sgrechiwr von der Instrumentenwerkstatt in Lynthor ab. Der Künstlerzweig steht für mögliche Gastspiele mit dem Gwynthorer Theater in Kontakt.',
  lines: 'Anarawds Hauptlinie umfasst unter anderem seine Tochter Lleucu und ihren Sohn Emrys. Seren und Elidyr führen die beiden weiteren Zweige der Familie fort.',
  members: [
    { personId: 'iorwerin-llethwyn', role: 'Älteste namentlich überlieferte Generation' },
    { personId: 'anarawd-llethwyn', role: 'Inhaber der Instrumentenmacherei Zu den Drei Saiten' },
    { personId: 'seren-llethwyn', role: 'Künstlerzweig' },
    { personId: 'elidyr-llethwyn', role: 'Inhaber der Spielzeugmacherei Bunte Stube' },
    { personId: 'lleucu-llethwyn', role: 'Leitung der Instrumentenwerkstatt und Auftragsabnahme' },
    { personId: 'tegwen-llethwyn', role: 'Künstlerzweig' },
    { personId: 'ioan-llethwyn', role: 'Lehrplatz in der Instrumentenmacherei' }
  ],
  workshops: [
    { id: 'llethwyn-drei-saiten', title: 'Zu den Drei Saiten', text: 'Instrumentenmacherei, Anspielstube und Reparaturen' },
    { id: 'llethwyn-bunte-stube', title: 'Bunte Stube', text: 'Spielzeug und Spiele aus Holz, Zinn und Stoff' }
  ],
  illustration: { path: 'llethwyn-instruments/portraits/ladenbio.webp', entry: 'llethwyn-drei-saiten', alt: 'Zwei Llethwyn in der Werkstatt Zu den Drei Saiten.' }
});
