import { spells as zeichen } from './zeichen.js';
import { spells as speicher } from './speicher.js';
import { spells as reise } from './reise.js';
import { spells as gewand } from './gewand.js';
import { spells as hueter } from './hueter.js';
import { spells as werkstatt } from './werkstatt.js';

export const school = {
  "id": "verzauberung",
  "name": "Verzauberung",
  "sections": [
    {
      "id": "zeichen",
      "name": "Zeichen & Auslöser",
      "subtitle": "Kleine Formeln an Wort, Berührung und Zeit knüpfen"
    },
    {
      "id": "speicher",
      "name": "Fassungen & Ladungen",
      "subtitle": "Edelstein und Fassung auf eine endliche Quelle abstimmen"
    },
    {
      "id": "reise",
      "name": "Reisegerät",
      "subtitle": "Den Weggefährten mit eigens gebundenen Geräten dienen"
    },
    {
      "id": "gewand",
      "name": "Schmuck & Gewänder",
      "subtitle": "Schutz an einem getragenen Stück bereithalten"
    },
    {
      "id": "hueter",
      "name": "Hüter & Schwellen",
      "subtitle": "Eine Regel an den Ort binden, der sie bewahren soll"
    },
    {
      "id": "werkstatt",
      "name": "Werkstatt & Meisterstücke",
      "subtitle": "Eine Arbeit über mehrere Träger hinweg vollenden"
    }
  ],
  "subtitle": "Von der ersten leuchtenden Letter bis zum Werk vieler Hände.",
  "introduction": "Ein Ring hält, was ihm der Goldschmied anvertraut. Eine Rune hält, was ihr der Magier zusagt. Oft entscheidet ein Haarbreit zwischen beiden, ob das Werk die Nacht übersteht.",
  "guidance": "Jede Bindung braucht einen geeigneten Träger. Vor dem Wirken Quelle und Vorrat eintragen. Das Manapaket bezahlt die beschriebene Bindung. Zusätzlich genannte Steinladungen werden getrennt geführt. Ein Träger hält nur eine dieser Bindungen gleichzeitig. Verbrauch, Bruch oder Ablauf lösen sie. Kein Zeichen verleiht freie Zauber oder neue Aktionen."
};

export const spells = [
  ...zeichen,
  ...speicher,
  ...reise,
  ...gewand,
  ...hueter,
  ...werkstatt,
];
