import { spells as male } from './male.js';
import { spells as siechtum } from './siechtum.js';
import { spells as entzug } from './entzug.js';
import { spells as flueche } from './flueche.js';
import { spells as grab } from './grab.js';
import { spells as opfer } from './opfer.js';

export const school = {
  "id": "schwarze-magie",
  "name": "Schwarze Magie",
  "sections": [
    {
      "id": "male",
      "name": "Male & Vorzeichen",
      "subtitle": "Ein Zeichen setzen, dessen Folgen erst die nächste Entscheidung offenbart"
    },
    {
      "id": "siechtum",
      "name": "Siechtum & Verfall",
      "subtitle": "Körper, Stoff und Vorräte für eine begrenzte Zeit schwächen"
    },
    {
      "id": "entzug",
      "name": "Entzug & Zehrung",
      "subtitle": "Verlorene Lebenskraft und der enge Spielraum ihrer Verwendung"
    },
    {
      "id": "flueche",
      "name": "Verwünschungen",
      "subtitle": "Mit einem Wort den Alltag aus den Angeln heben"
    },
    {
      "id": "grab",
      "name": "Grab & Nachhall",
      "subtitle": "Was an Gebein, Erde und Trauergewand zurückbleibt"
    },
    {
      "id": "opfer",
      "name": "Pfand & Opfer",
      "subtitle": "Wer den Preis trägt und wann eine Schuld fällig wird"
    }
  ],
  "subtitle": "Was ein Fluch kostet",
  "introduction": "Bei den alten Schreibern lagen zwei Bücher auf dem Pult. In eines trugen sie die Namen der Gezeichneten ein. Das zweite, schmalere Buch enthielt die Pfänder derer, die den Fluch gewirkt hatten.",
  "guidance": "Dasselbe Mal kumuliert auf einem Ziel nicht. Schulden, Opfer und Pfänder werden einzeln vermerkt. Lebensentzug heilt allein dort, wo es ausdrücklich verzeichnet ist. In Gräbern bleiben Spuren, doch keine dieser Formeln ruft eine Seele oder erweckt Tote."
};

export const spells = [
  ...male,
  ...siechtum,
  ...entzug,
  ...flueche,
  ...grab,
  ...opfer,
];
