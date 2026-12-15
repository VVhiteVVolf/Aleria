import { spells as last } from './last.js';
import { spells as leib } from './leib.js';
import { spells as mass } from './mass.js';
import { spells as stoff } from './stoff.js';
import { spells as bau } from './bau.js';
import { spells as grenze } from './grenze.js';

export const school = {
  "id": "verwandlung",
  "name": "Verwandlung",
  "sections": [
    {
      "id": "last",
      "name": "Last & Auftrieb",
      "subtitle": "Den Zug der Tiefe lösen und den unsicheren Tritt festigen"
    },
    {
      "id": "leib",
      "name": "Leib & Sinne",
      "subtitle": "Dem Körper für eine Weile andere Werkzeuge verleihen"
    },
    {
      "id": "mass",
      "name": "Maß & Gestalt",
      "subtitle": "Die Proportionen eines Ganzen ändern, ohne es zu teilen"
    },
    {
      "id": "stoff",
      "name": "Stoff & Gefüge",
      "subtitle": "Biegsamkeit, Härte und Durchlässigkeit der Stoffe wandeln"
    },
    {
      "id": "bau",
      "name": "Fugen & Baukunst",
      "subtitle": "Das Vorhandene zu Stufen, Bögen und Durchlässen legen"
    },
    {
      "id": "grenze",
      "name": "Grenzen der Gestalt",
      "subtitle": "Den Übergang zwischen festem Leib und flüchtiger Form meistern"
    }
  ],
  "subtitle": "Vom Eigengewicht einer Feder bis zum Gang einer ganzen Halle.",
  "introduction": "Die erste Aufgabe des Lehrlings ist leicht zu stellen. Er soll das Wasser betreten, ohne dass sein Saum nass wird. Die zweite besteht darin, den Weg ans Ufer noch vor dem Ende der Formel zu finden.",
  "guidance": "Wandel verlangt Platz. Wo der ursprünglichen Gestalt bei der Rückkehr Raum fehlt, kehrt das Ziel auf der letzten passenden freien Fläche desselben Weges zurück. Durch eine geschlossene Grenze führt dieser Rückweg nie. Freiwilligkeit, Gewicht und Zeit vor dem Wirken festhalten. Gleiche Veränderungen addieren sich nicht."
};

export const spells = [
  ...last,
  ...leib,
  ...mass,
  ...stoff,
  ...bau,
  ...grenze,
];
