import { gunst } from './gunst.js';
import { ruhe } from './ruhe.js';
import { mut } from './mut.js';
import { schrecken } from './schrecken.js';
import { bann } from './bann.js';
import { wille } from './wille.js';

export const school = {
  "id": "bezauberung",
  "name": "Bezauberung",
  "subtitle": "Von der ersten Regung bis zur Freiheit des Willens",
  "introduction": "Als der Gelehrte den Markt betrat, ließen die Händler ihre Waagen sinken. Einer hielt ihm eine Birne hin. Erst bei der Rückkehr fragte er sich, ob der Mann ihm auch ohne den Zauber etwas geschenkt hätte.",
  "guidance": "Für fremde Regungen braucht es ein empfindendes Gegenüber. Unwillige Ziele dürfen widerstehen. Zustimmung zu Handel, Schwur oder Geheimnis bleibt eine eigene Entscheidung. Dieselbe Regung verstärkt sich durch erneutes Wirken nicht. Nach einem gelungenen Rettungswurf bleibt das Ziel für den Rest der Szene gegen dieselbe Formel desselben Wirkenden gefeit.",
  "sections": [
    {
      "id": "gunst",
      "name": "Gunst & Gespräch",
      "subtitle": "Wer die erste Tür öffnet, steht noch nicht im Haus"
    },
    {
      "id": "ruhe",
      "name": "Besänftigung & Schlaf",
      "subtitle": "Wie Wogen sich legen und schwere Lider zufallen"
    },
    {
      "id": "mut",
      "name": "Mut & Zuversicht",
      "subtitle": "Der Funke im Herzen und der Mut einer ganzen Schar"
    },
    {
      "id": "schrecken",
      "name": "Furcht & Zweifel",
      "subtitle": "Ein Frösteln, ein Zaudern, der jähe Wunsch nach Abstand"
    },
    {
      "id": "bann",
      "name": "Aufmerksamkeit & Bann",
      "subtitle": "Wem ein Blick gehört und wie er sich wieder löst"
    },
    {
      "id": "wille",
      "name": "Wille & Widerstand",
      "subtitle": "Vom kleinen Vorsatz bis zum Bruch eines fremden Banns"
    }
  ]
};

export const spells = [
  ...gunst,
  ...ruhe,
  ...mut,
  ...schrecken,
  ...bann,
  ...wille,
];
