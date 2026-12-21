export const spells = [
  {
    slug: "mueckenschwarm",
    sourceId: "D08-01",
    name: "Mückenschwarm",
    section: "entzug",
    art: "divinity/mueckenschwarm",
    level: 1,
    actions: "A",
    role: "Angriff",
    summary: "2W6 Stich und Heilung um den halben TP-Verlust",
    range: "12 m · ein anderes Lebewesen",
    duration: "Sofort",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Ein Mückenschwarm fällt über das Ziel her. Bei einem Treffer verursacht er 2W6 Stichschaden. Du erhältst die Hälfte der tatsächlich verlorenen regulären TP als Heilung zurück, abgerundet.",
    limits: "Der Schwarm heilt dich um höchstens 6 TP und nie über dein TP-Maximum. Von temporären TP aufgefangener Schaden heilt dich nicht.",
    manualResolution: "Rechne zuerst den Treffer ab und bestimme danach den tatsächlichen Verlust.",
    otherOnly: true,
    targetPolicy: "living",
    resolutionType: "spell-attack",
    damage: [
      {
        formula: "2d6",
        damageType: "Stich"
      }
    ],
    effects: [
      {
        type: "healing",
        target: "self",
        on: "hit",
        magical: true,
        amount: 6,
        scaling: "target-hit-points-lost",
        scalingFactor: 0.5
      }
    ]
  },
  {
    slug: "schmerzfesseln",
    sourceId: "D08-02",
    name: "Schmerzfesseln",
    section: "flueche",
    art: "divinity/schmerzfesseln",
    level: 4,
    actions: "A+S",
    role: "Fluch",
    summary: "Ein Gegner teilt den Schaden, den du erleidest",
    range: "12 m · ein anderes Wesen",
    duration: "Bis zum Ende des zweiten folgenden Beitrags des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Misslingt die Konstitutionsrettung, verbinden sich eure Schmerzen. Verlierst du durch einen feindlichen Treffer reguläre TP, erleidet das Ziel ebenso viel nekrotischen Schaden. Du selbst trägst deinen Schaden weiterhin vollständig.",
    limits: "Die Fesseln übertragen höchstens 15 Schaden je Treffer und insgesamt 30. Selbstverletzungen, Kosten von Zaubern und übertragener Schaden lösen sie nicht aus. Bei mehr als 18 m Abstand reißen sie.",
    manualResolution: "Notiere jeden übertragenen Betrag vor den Resistenzen des Ziels. Bei insgesamt 30 endet der Zauber.",
    concentration: true,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    halfDamageOnSave: false,
    effects: [
      {
        type: "apply-condition",
        target: "target",
        on: "save-failure",
        magical: true,
        condition: {
          id: "schmerzfesseln",
          name: "Schmerzfesseln",
          kind: "debuff",
          description: "Misslingt die Konstitutionsrettung, verbinden sich eure Schmerzen. Verlierst du durch einen feindlichen Treffer reguläre TP, erleidet das Ziel ebenso viel nekrotischen Schaden. Du selbst trägst deinen Schaden weiterhin vollständig. Die Fesseln übertragen höchstens 15 Schaden je Treffer und insgesamt 30. Selbstverletzungen, Kosten von Zaubern und übertragener Schaden lösen sie nicht aus. Bei mehr als 18 m Abstand reißen sie.",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ]
  },
  {
    slug: "blutregen",
    sourceId: "D08-03",
    name: "Blutregen",
    section: "grab",
    art: "divinity/blutregen",
    level: 2,
    actions: "A",
    role: "Fläche",
    summary: "Erzeugt eine Blutlache und lässt bis zu vier Gegner bluten",
    range: "18 m · 3 m Radius",
    duration: "Blut 1 Minute · Blutung 3 eigene Beiträge",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Blut regnet auf den Boden und löscht gewöhnliche offene Flammen im Kreis. Wähle bis zu vier Gegner im Kreis, die bluten können. Misslingt ihre Konstitutionsrettung, erhalten sie den Zustand Blutend. Zu Beginn jedes ihrer nächsten drei Beiträge verlieren sie je 1 TP.",
    limits: "Tatsächliche Heilung beendet die Blutung. Unabhängig von den Rettungen bleibt auf festem Boden eine Blutlache für Blutsauger, Elementartotem oder Griff der Verhungerten.",
    manualResolution: "Markiere den Kreis als eine zusammenhängende Lache. Wird das Blut aufgesogen oder weggespült, streiche die Fläche.",
    maximumTargets: 4,
    otherOnly: true,
    targetPolicy: "living",
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    halfDamageOnSave: false,
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "blutregen-bleeding",
          name: "Blutend",
          presetId: "bleeding",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 3
          }
        }
      }
    ]
  },
  {
    slug: "blutsauger",
    sourceId: "D08-04",
    name: "Blutsauger",
    section: "entzug",
    art: "divinity/blutsauger",
    level: 1,
    actions: "A",
    role: "Heilung",
    summary: "Heilt je verbrauchter Blutlache 1W6 + 2 TP",
    range: "12 m · ein Lebewesen",
    duration: "Sofort",
    requirements: "Du siehst das Ziel und mindestens eine handtellergroße Lache flüssigen Bluts in seiner Nähe.",
    effect: "Flüssiges Blut strömt aus bis zu drei Lachen in höchstens 2 m Entfernung zum Ziel und schließt seine Wunden. Jede aufgesogene Lache heilt 1W6 + 2 TP.",
    limits: "Eine zusammenhängende Lache zählt einmal, auch wenn mehrere Blutregen sich überlagern. Einzelne Tropfen oder Blut in Körpern zählen nicht. Das verbrauchte Blut verschwindet.",
    manualResolution: "Entferne die gewählten Lachen. Würfle je Lache einmal und heile höchstens bis zum TP-Maximum.",
    targetPolicy: "living"
  },
  {
    slug: "griff-der-verhungerten",
    sourceId: "D08-05",
    name: "Griff der Verhungerten",
    section: "grab",
    art: "divinity/griff-der-verhungerten",
    level: 8,
    actions: "A+S+R",
    role: "Fläche",
    summary: "9W8 nekrotischer Schaden und Festsetzen auf blutigem Boden",
    range: "18 m · 6 m Radius",
    duration: "Bis zum Ende des nächsten Beitrags der Betroffenen",
    requirements: "Du siehst die Ziele in einer Blutlache, etwa aus Blutregen.",
    effect: "Aus den Blutlachen im Kreis greifen bleiche Hände nach bis zu sechs anderen Wesen deiner Wahl. Jedes erleidet 9W8 nekrotischen Schaden und ist Festgesetzt. Eine gelungene Stärkerettung halbiert den Schaden und verhindert das Festsetzen.",
    limits: "Nur Ziele, die beim Wirken in flüssigem Blut stehen, sind betroffen. Mehrere Lachen verleihen keine weiteren Treffer. Die Hände hindern an der Bewegung, nicht am Angriff.",
    manualResolution: "Prüfe für jedes Ziel den Bodenkontakt. Nach dem Griff bleiben die Lachen zurück.",
    maximumTargets: 6,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "strength",
    damage: [
      {
        formula: "9d8",
        damageType: "Nekrotisch"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "griff-der-verhungerten-restrained",
          name: "Festgesetzt",
          presetId: "restrained",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "knochenkaefig",
    sourceId: "D08-06",
    name: "Knochenkäfig",
    section: "grab",
    art: "divinity/knochenkaefig",
    level: 3,
    actions: "A+R",
    role: "Schutz",
    summary: "6 temporäre TP und 4 weitere je Leichnam",
    range: "Selbst · 6 m Radius",
    duration: "3 eigene Beiträge",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Knochen legen sich wie ein Brustkorb um dich. Du erhältst 6 temporäre TP und für jeden von bis zu vier Leichnamen im Umkreis weitere 4, insgesamt höchstens 22.",
    limits: "Es zählen nur mindestens hundegroße Körper mit Knochen. Derselbe Leichnam zählt pro Wirken einmal. Es gilt nur der höhere Vorrat temporärer TP.",
    manualResolution: "Zähle die sichtbaren Leichname beim Wirken. Trage den Gesamtvorrat ein und streiche nach dem dritten Beitrag seinen Rest.",
    selfOnly: true
  }
];
