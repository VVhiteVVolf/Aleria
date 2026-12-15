import { sinne } from './sinne.js';
import { suche } from './suche.js';
import { schrift } from './schrift.js';
import { aura } from './aura.js';
import { nachhall } from './nachhall.js';
import { fernsicht } from './fernsicht.js';

export const school = {
  "id": "erkenntnis",
  "name": "Erkenntnis",
  "subtitle": "Was eine Spur verrät und worüber sie schweigt",
  "introduction": "Ein Schlüssel lag im Fluss, ein zweiter am Gürtel des Richters. Der Lehrling fand beide vor Sonnenaufgang. Welcher die Zelle des Gefangenen öffnete, erfuhr er erst am Schloss.",
  "guidance": "Vor dem Wirken werden Frage, Suchgebiet und Vergleichsstück benannt. Die Spielleitung gibt nur Auskunft, die durch eine vorhandene Spur oder einen festgelegten Sachverhalt gedeckt ist. Eine Lücke bleibt eine Lücke. Wiederholungen am unveränderten Befund liefern keine weiteren Einzelheiten.",
  "sections": [
    {
      "id": "sinne",
      "name": "Geschärfte Sinne",
      "subtitle": "Nahe Dinge unter dem Blick einer wachen Beobachterin"
    },
    {
      "id": "suche",
      "name": "Suchen & Finden",
      "subtitle": "Von verlegten Gegenständen bis zur Fährte einer Karawane"
    },
    {
      "id": "schrift",
      "name": "Schriften & Zeichen",
      "subtitle": "Vom verblassten Rand bis zum Sinn einer fremden Handschrift"
    },
    {
      "id": "aura",
      "name": "Magische Spuren",
      "subtitle": "Der Schimmer einer Formel, ihre Grenzen und ihre Herkunft"
    },
    {
      "id": "nachhall",
      "name": "Nachhall & Erinnerung",
      "subtitle": "Was Stein, Staub und Gedächtnis von einer Stunde behalten"
    },
    {
      "id": "fernsicht",
      "name": "Fernsicht & Vorzeichen",
      "subtitle": "Ein ferner Blick und der schmale Grat zwischen Ahnung und Wissen"
    }
  ]
};

export const spells = [
  ...sinne,
  ...suche,
  ...schrift,
  ...aura,
  ...nachhall,
  ...fernsicht,
];
