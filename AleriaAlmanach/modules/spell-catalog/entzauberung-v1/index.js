import { spells as faden } from './faden.js';
import { spells as widerspruch } from './widerspruch.js';
import { spells as bann } from './bann.js';
import { spells as fluch } from './fluch.js';
import { spells as runen } from './runen.js';
import { spells as raum } from './raum.js';

export const school = {
  "id": "entzauberung",
  "name": "Entzauberung",
  "sections": [
    {
      "id": "faden",
      "name": "Fäden & Knoten",
      "subtitle": "Nur so viel von einem Gefüge lockern, wie sich sicher lösen lässt"
    },
    {
      "id": "widerspruch",
      "name": "Widerspruch",
      "subtitle": "Einer eben gesprochenen Formel im rechten Augenblick begegnen"
    },
    {
      "id": "bann",
      "name": "Bann & Ablösung",
      "subtitle": "Bestehende Formeln nach Stärke und Wirkung lösen"
    },
    {
      "id": "fluch",
      "name": "Flüche & Nachhall",
      "subtitle": "Dem Fluch seinen Halt nehmen und den Rückweg schließen"
    },
    {
      "id": "runen",
      "name": "Runen & Artefakte",
      "subtitle": "Die Versorgung unterbrechen und einzelne Bindungen trennen"
    },
    {
      "id": "raum",
      "name": "Risse & Bannkreise",
      "subtitle": "Magische Verbindungen an Orten, Durchgängen und Grenzen lösen"
    }
  ],
  "subtitle": "Von der Kunst, eine fremde Formel zu Ende zu bringen.",
  "introduction": "Der Meister zieht einen Faden aus dem Gewebe. Die Stickerei zeigt noch jedes Blatt, nur die Schlange im Geäst hat ihre Zunge verloren. So sparsam, sagt er, soll der Bann sein.",
  "guidance": "Entscheidend ist der tatsächlich gewirkte Grad des fremden Zaubers. Vor dem Eingriff Zielwirkung und zulässige Obergrenze prüfen. Ein Zauber ohne bekannten Grad braucht eine Zuordnung durch die Spielleitung. Unterdrückte Laufzeiten verstreichen weiter. Verbrauchte Ressourcen kehren nicht zurück. Angeborene Kräfte, göttliche Bindungen und Pakte sind ausgenommen."
};

export const spells = [
  ...faden,
  ...widerspruch,
  ...bann,
  ...fluch,
  ...runen,
  ...raum,
];
