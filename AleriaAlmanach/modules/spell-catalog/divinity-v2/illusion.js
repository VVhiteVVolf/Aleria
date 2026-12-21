export const spells = [
  {
    slug: "gesegneter-rauch",
    sourceId: "D06-01",
    name: "Gesegneter Rauch",
    section: "schleier",
    art: "divinity/gesegneter-rauch",
    level: 5,
    actions: "A+S",
    role: "Tarnung",
    summary: "Rauch macht jedes Wesen in der Wolke unsichtbar",
    range: "18 m · 3 m Radius",
    duration: "Bis zu 3 eigene Beiträge",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Blasser Rauch steigt auf. Wer in der Wolke steht, wird samt Ausrüstung unsichtbar und bleibt es auch beim Angreifen oder Zaubern. Angriffe gegen ein ungesehenes Ziel haben Nachteil. Wer einen Gegner sieht, der ihn nicht sieht, greift mit Vorteil an.",
    limits: "Auch Feinde werden unsichtbar. Der Rauch selbst versperrt die Sicht nicht. Wer ihn verlässt, wird sofort sichtbar. Starker Wind vertreibt die Wolke.",
    manualResolution: "Markiere die ortsfeste Wolke. Prüfe bei jedem Angriff, wer wen sehen kann.",
    concentration: true
  },
  {
    slug: "blendender-glanz",
    sourceId: "D06-02",
    name: "Blendender Glanz",
    section: "schein",
    art: "divinity/blendender-glanz",
    level: 2,
    actions: "A",
    role: "Fläche",
    summary: "2W6 Blitz und Blendung aus nächster Nähe",
    range: "Selbst · 3 m Radius",
    duration: "Bis zum Ende des nächsten Beitrags der Betroffenen",
    requirements: "Du und jedes gewählte Ziel müssen einander sehen können.",
    effect: "Du hüllst dich in gleißendes Licht. Bis zu drei andere Wesen deiner Wahl erleiden 2W6 Blitzschaden und sind Geblendet. Eine gelungene Konstitutionsrettung halbiert den Schaden und verhindert die Blendung.",
    limits: "Die Blendung erschwert Angriffe und verhindert Handlungen mit Sichtvoraussetzung. Wesen, die dich beim Aufleuchten nicht sehen, sind keine gültigen Ziele.",
    manualResolution: "Wähle die sichtfähigen Ziele beim Aufleuchten. Später eintretende Wesen bleiben verschont.",
    maximumTargets: 3,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    damage: [
      {
        formula: "2d6",
        damageType: "Blitz"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "blendender-glanz-blinded",
          name: "Geblendet",
          presetId: "blinded",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  }
];
