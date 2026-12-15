import { spells as boten } from './boten.js';
import { spells as geraet } from './geraet.js';
import { spells as hueter } from './hueter.js';
import { spells as ruf } from './ruf.js';
import { spells as wege } from './wege.js';
import { spells as bindung } from './bindung.js';

export const school = {
  "id": "beschwoerung",
  "name": "Beschwörung",
  "sections": [
    {
      "id": "boten",
      "name": "Boten & Gehilfen",
      "subtitle": "Kleine Dienste zwischen zwei Händen, vom Tintenfass bis zum Pass im Gebirge"
    },
    {
      "id": "geraet",
      "name": "Geliehenes Gerät",
      "subtitle": "Dinge aus dem Zwischenraum und die Bedingungen ihrer Rückgabe"
    },
    {
      "id": "hueter",
      "name": "Hüter & Geleit",
      "subtitle": "Wer die Schwelle hütet, gibt seinen Platz nicht auf"
    },
    {
      "id": "ruf",
      "name": "Ruf & Unterhandlung",
      "subtitle": "Vom ersten Gastzeichen bis zum Geleit fremder Zeugen"
    },
    {
      "id": "wege",
      "name": "Schwellen & Wege",
      "subtitle": "Markierte Orte durch eine geliehene Tür verbinden"
    },
    {
      "id": "bindung",
      "name": "Bindung & Entlassung",
      "subtitle": "Die genaue Stunde festlegen, zu der ein Dienst endet"
    }
  ],
  "subtitle": "Eine Einladung ist noch kein Eid",
  "introduction": "Zwischen dem ersten Kreidestrich und dem letzten Wort des Rufs steht dem Gast die Rückkehr offen. Geschickte Beschwörer erkennen schon am Gewicht des Gästepfennigs, wer jenseits der Schwelle lauscht.",
  "guidance": "Gebundene Erscheinungen kennen genau den genannten Dienst. Ein neuer Dienst desselben Zaubers löst den alten ab. Selbständige Gäste behalten ihren Willen. Kein Ruf verleiht freie Kampfzüge oder überwindet einen versiegelten Weg."
};

export const spells = [
  ...boten,
  ...geraet,
  ...hueter,
  ...ruf,
  ...wege,
  ...bindung,
];
