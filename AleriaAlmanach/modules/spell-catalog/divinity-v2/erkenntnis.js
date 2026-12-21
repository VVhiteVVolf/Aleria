export const spells = [
  {
    slug: "glitzerstaub",
    sourceId: "D10-01",
    name: "Glitzerstaub",
    section: "suche",
    art: "divinity/glitzerstaub",
    level: 0,
    actions: "A",
    role: "Ortung",
    summary: "Glitzerstaub verrät die Umrisse eines Ziels trotz Unsichtbarkeit",
    range: "9 m · ein sichtbares Wesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Bei misslungener Geschicklichkeitsrettung bleibt Goldstaub am Ziel haften. Seine Umrisse bleiben auch dann sichtbar, wenn es unsichtbar wird. Der nächste Angriff gegen das bestäubte Ziel erhält +1.",
    limits: "Feste Deckung und Dunkelheit versperren weiterhin die Sicht. Der Staub verrät keine bereits unsichtbaren Wesen und endet spätestens nach dem nächsten Beitrag des Ziels.",
    manualResolution: "Streiche den Angriffsbonus nach dem ersten Versuch. Die Umrisse bleiben für die restliche Dauer sichtbar.",
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    halfDamageOnSave: false,
    effects: [
      {
        type: "apply-condition",
        target: "target",
        on: "save-failure",
        magical: true,
        condition: {
          id: "glitzerstaub",
          name: "Glitzerstaub",
          kind: "debuff",
          description: "Bei misslungener Geschicklichkeitsrettung bleibt Goldstaub am Ziel haften. Seine Umrisse bleiben auch dann sichtbar, wenn es unsichtbar wird. Der nächste Angriff gegen das bestäubte Ziel erhält +1.",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "weitsicht",
    sourceId: "D10-02",
    name: "Weitsicht",
    section: "sinne",
    art: "divinity/weitsicht",
    level: 2,
    actions: "A",
    role: "Stärkung",
    summary: "Erhöht die Reichweite von Fernangriffen um 3 m",
    range: "12 m · ein williges Wesen",
    duration: "Bis zu 1 Minute",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Das Ziel sieht Entfernungen und Flugbahnen genauer. Die normale Reichweite seiner Fernwaffen und die Reichweite seiner gezielten Fernzauber steigen um 3 m.",
    limits: "Berührung, Selbst, Flächenradien und Sprungweiten bleiben gleich. Die maximale Reichweite einer Fernwaffe steigt nur, wenn sie keine gesonderte Fernreichweite hat. Mehrere Anwendungen addieren sich nicht.",
    manualResolution: "Miss die zusätzliche Strecke vom Schützen oder Zaubernden zum ersten Ziel. Deckung gilt weiterhin.",
    concentration: true
  },
  {
    slug: "geistersicht",
    sourceId: "D10-03",
    name: "Geistersicht",
    section: "sinne",
    art: "divinity/geistersicht",
    level: 3,
    actions: "A+R",
    role: "Wahrnehmung",
    summary: "Sieht und hört anwesende Geister",
    range: "Selbst · 12 m Radius",
    duration: "1 Minute",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Du siehst und hörst im Umkreis die Geister Verstorbener, die noch an diesem Ort verweilen. Du kannst sie ansprechen und ihre Antworten hören, auch wenn sie für andere unsichtbar bleiben.",
    limits: "Der Zauber ruft keine Toten herbei. Ein Geist entscheidet selbst, ob und wie er antwortet. Wände behindern den Blick und fremde Sprachen bleiben fremd.",
    manualResolution: "Die Spielleitung bestimmt, welche Geister bereits am Ort sind und was sie wahrgenommen haben.",
    selfOnly: true
  }
];
