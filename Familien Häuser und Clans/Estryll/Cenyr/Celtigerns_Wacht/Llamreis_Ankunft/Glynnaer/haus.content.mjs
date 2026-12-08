import { HOUSE_GLYNNAER_FAMILY } from '../../../../../../Stammbäume/assets/js/data/house-glynnaer-family.js';
import { createHandwerksfamilienHouseContent } from '../../../../../modules/house-content/gwynthor-handwerksfamilien-content.mjs';

// Die Familienakte belegt die Verwandtschaft. Die drei Almanach-Ortsmodule belegen die Betriebe und Aufgaben.
export const HOUSE_CONTENT = createHandwerksfamilienHouseContent(HOUSE_GLYNNAER_FAMILY, {
  overview: 'Haus Glynnaer ist eine Bürgerfamilie aus Gwynthor. Cadwyn und Branoc führen im Marktviertel die Grüne Sehne mit einer Bogen- und einer Pfeilwerkstatt. Elgans Zweig arbeitet am Holzhof am Eschenrain, Rheons Zweig im Jagdhaus am Stillen Horst.',
  history: 'Aelwen und Ceredan sind die frühesten namentlich überlieferten Glynnaer. Ceredan wurde als zuverlässiger Zulieferer der Gwynthorer Stadtwerkstätten bekannt. Cadwyn und Branoc richteten später eine gemeinsame Auslage im Marktviertel ein. Elgan setzte die Holzarbeit fort, Rheon übernahm das Jagdhaus.',
  holdings: 'Die Grüne Sehne vereint Laden, Bogenwerkstatt, Pfeilwerkstatt, Kontor, Trockenlager und Lieferhof. Der Holzhof am Eschenrain liefert ausgewähltes Holz. Zum Jagdhaus am Stillen Horst gehört ein Falkenhof.',
  work: 'Cadwyn leitet die Bogenwerkstatt, in der auch sein Sohn Bedwyr arbeitet. Branoc führt die Pfeilwerkstatt und vertritt Cadwyn bei der gemeinsamen Auftragsannahme. Eirwen nimmt an der Ladentheke Aufträge für beide Werkstätten entgegen. Rhydan betreut das Lager und den Lieferhof.',
  values: 'Die Werkstätten führen Aufträge und Abholtermine im gemeinsamen Buch. Vor der Ausgabe prüfen sie fertige Sätze auf Vollständigkeit. Elgans Linie sortiert das Holz am Eschenrain für die Lieferungen zur Stadt.',
  relations: 'Bei einzelnen Werkstattaufträgen stimmen sich Cadwyn und die Gofrann von der Schmiede Zum Dritten Funken ab.',
  lines: 'Vier Kinder Ceredans führen eigene Linien fort. Cadwyn, Branoc, Elgan und Rheon sind mit den heutigen Betrieben verbunden. Neryssas Heirat ist in der Familienakte als Wegheirat erfasst.',
  members: [
    { personId: 'ceredan-glynnaer', role: 'Ältere Generation · Lieferant der Stadtwerkstätten' },
    { personId: 'cadwyn-glynnaer', role: 'Inhaber der Grünen Sehne und Leiter der Bogenwerkstatt' },
    { personId: 'branoc-glynnaer', role: 'Leiter der Pfeilwerkstatt' },
    { personId: 'elgan-glynnaer', role: 'Holzhof am Eschenrain' },
    { personId: 'rheon-glynnaer', role: 'Jagdhaus am Stillen Horst' },
    { personId: 'eirwen-glynnaer', role: 'Leitung der Ladentheke' },
    { personId: 'bedwyr-glynnaer', role: 'Bogengeselle' },
    { personId: 'rhydan-glynnaer', role: 'Lager und Lieferhof' }
  ],
  workshops: [
    { id: 'glynnaer-gruene-sehne', title: 'Zur Grünen Sehne', text: 'Bogen- und Pfeilwerkstatt im Gwynthorer Marktviertel' },
    { id: 'glynnaer-holzhof-eschenrain', title: 'Holzhof am Eschenrain', text: 'Holzauswahl, Trocknung und Lieferung' },
    { id: 'glynnaer-jagdhaus-stiller-horst', title: 'Jagdhaus am Stillen Horst', text: 'Jagdhaus und Falkenhof' }
  ],
  illustration: { path: 'glynnaer-shop/portraits/ladenbio.webp', entry: 'glynnaer-gruene-sehne', alt: 'Zwei Glynnaer in der Werkstatt der Grünen Sehne.' }
});
