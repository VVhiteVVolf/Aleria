import { schein } from './schein.js';
import { spur } from './spur.js';
import { masken } from './masken.js';
import { schleier } from './schleier.js';
import { spiegel } from './spiegel.js';
import { buehne } from './buehne.js';

export const school = {
  "id": "illusion",
  "name": "Illusion",
  "subtitle": "Vom Licht an der Fingerspitze bis zur Stadt aus Glas",
  "introduction": "Auf dem Lehrpult liegt ein Apfel. An seiner Schale haftet Tau, in seinem Schatten sitzt eine Fliege. Erst wenn die Schülerin hineinbeißt, begreift sie, weshalb der Meister sie hungrig zum Unterricht bestellt hat.",
  "guidance": "Jede Erscheinung erreicht nur die genannten Sinne. Wer sie prüft, kann einen Widerspruch entdecken. Ein entlarvtes Trugbild bleibt für andere sichtbar, bis der Zauber endet. Auf einer Waage hat es kein Gewicht. Welche Schlüsse ein Betrachter zieht, bleibt ihm überlassen.",
  "sections": [
    {
      "id": "schein",
      "name": "Licht & Trugbilder",
      "subtitle": "Von winzigen Lichtern und Dingen, die sich nicht greifen lassen"
    },
    {
      "id": "spur",
      "name": "Schall, Duft & Spuren",
      "subtitle": "Zeichen, die das Ohr oder die Nase auf eine falsche Fährte locken"
    },
    {
      "id": "masken",
      "name": "Masken & Gestalten",
      "subtitle": "Von geborgten Mienen, prächtigen Gewändern und falschen Gefährten"
    },
    {
      "id": "schleier",
      "name": "Tarnung & Unsichtbarkeit",
      "subtitle": "Wo sich der Saum im Mauerwerk verliert"
    },
    {
      "id": "spiegel",
      "name": "Spiegel & Doppelgänger",
      "subtitle": "Bilder, die einen Schritt zu früh oder zu spät gehen"
    },
    {
      "id": "buehne",
      "name": "Trugräume & große Bühnen",
      "subtitle": "Schauplätze für einen Abend und Städte aus geborgtem Licht"
    }
  ]
};

export const spells = [
  ...schein,
  ...spur,
  ...masken,
  ...schleier,
  ...spiegel,
  ...buehne,
];
