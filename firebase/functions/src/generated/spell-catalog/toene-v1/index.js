import { spells as stimme } from './stimme.js';
import { spells as echo } from './echo.js';
import { spells as stille } from './stille.js';
import { spells as takt } from './takt.js';
import { spells as resonanz } from './resonanz.js';
import { spells as nachklang } from './nachklang.js';

export const school = {
  "id": "toene",
  "name": "Töne",
  "sections": [
    {
      "id": "stimme",
      "name": "Stimme & Botschaft",
      "subtitle": "Die eigene Stimme tragen, teilen und über weite Entfernungen senden"
    },
    {
      "id": "echo",
      "name": "Echo & Ortung",
      "subtitle": "Den antwortenden Klang messen und den Raum daraus lesen"
    },
    {
      "id": "stille",
      "name": "Stille & Dämpfung",
      "subtitle": "Vom gedämpften Schritt bis zum stillen Stadtviertel"
    },
    {
      "id": "takt",
      "name": "Takt & Zusammenspiel",
      "subtitle": "Die Bewegungen einer Gruppe am selben Schlag ausrichten"
    },
    {
      "id": "resonanz",
      "name": "Resonanz & Bruch",
      "subtitle": "Den Eigenton eines Körpers treffen und seine Spannung lösen"
    },
    {
      "id": "nachklang",
      "name": "Speicher & Nachklang",
      "subtitle": "Einmal gesprochene Worte für spätere Hörer verwahren"
    }
  ],
  "subtitle": "Die Welt als Resonanzkörper",
  "introduction": "Schlägt man im leeren Saal die Stimmgabel an, antwortet der Saal in seiner eigenen Tonart. Ein Lehrling hört den Nachhall. Ein Meister hört die verborgene Galerie und zählt die Schritte hinter der Wand.",
  "guidance": "Eine hörbare Übertragung braucht einen offenen Schallweg. Wo ein Stoff die Schwingung leitet, muss er zusammenhängend sein. Ein Takt gibt keine zusätzlichen Aktionen. Gleichartige Zuschläge gelten pro Probe nur einmal."
};

export const spells = [
  ...stimme,
  ...echo,
  ...stille,
  ...takt,
  ...resonanz,
  ...nachklang,
];
