export const spells = [
  {
    slug: "regen",
    sourceId: "D01-01",
    name: "Regen",
    section: "W",
    art: "divinity/regen",
    level: 1,
    actions: "A",
    role: "Fläche",
    summary: "Löscht Feuer und macht bis zu sechs Wesen nass",
    range: "18 m · 3 m Radius",
    duration: "2 eigene Beiträge der Betroffenen",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Ein Regenguss löscht gewöhnliche offene Flammen im Kreis. Die sechs Wesen, die der Mitte am nächsten stehen, verlieren den Zustand Brennend. Für ihre nächsten zwei Beiträge sind sie Nass und erleiden halben Feuer- und doppelten Blitzschaden.",
    limits: "Der Regen trifft auch Verbündete. Auf festem, ebenem Boden bleibt für eine Minute eine flache Wasserlache. Ein weiterer Guss erneuert die Dauer von Nass.",
    manualResolution: "Wähle die Betroffenen nach Abstand aus. Markiere die Lache für weitere Zauber.",
    maximumTargets: 6,
    effects: [
      {
        type: "remove-condition",
        target: "selected",
        on: "always",
        magical: true,
        conditionId: "burning"
      },
      {
        type: "apply-condition",
        target: "selected",
        on: "always",
        magical: true,
        condition: {
          id: "regen-wet",
          name: "Nass",
          presetId: "wet",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ]
  },
  {
    slug: "mitternachtsoel",
    sourceId: "D01-02",
    name: "Mitternachtsöl",
    section: "E",
    art: "divinity/mitternachtsoel",
    level: 0,
    actions: "A",
    role: "Gelände",
    summary: "Erzeugt eine kleine entzündliche Öllache",
    range: "9 m · 1,5 m Radius",
    duration: "1 Minute",
    requirements: "Du siehst eine feste, begehbare Bodenfläche in Reichweite.",
    effect: "Ein dünner Ölfilm bedeckt den Boden. Jeder Meter darin kostet 2 m Bewegung. Offenes Feuer oder Feuerschaden in der Lache entzündet sie. Wer dann darin steht, erleidet einmal 1W4 Feuerschaden. Das Öl verbrennt sofort.",
    limits: "Du kannst nur eine solche Lache unterhalten. Beim erneuten Wirken verflüchtigt sich die alte. Überlappendes Öl löst pro Wesen und Zündung nur den höchsten Schaden aus.",
    manualResolution: "Markiere den Kreis. Würfle den Feuerschaden erst bei der Zündung einmal für alle darin.",
    defenseNote: "Kein Wurf beim Auslegen"
  },
  {
    slug: "fossilienschlag",
    sourceId: "D01-03",
    name: "Fossilienschlag",
    section: "E",
    art: "divinity/fossilienschlag",
    level: 2,
    actions: "A",
    role: "Fläche",
    summary: "3W6 Wucht und eine entzündliche Öllache",
    range: "18 m · 2 m Radius",
    duration: "Sofort · Öl bis zu 1 Minute",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Ein Brocken ölhaltigen Gesteins zerplatzt. Die drei nächsten Wesen im Kreis erleiden 3W6 Wuchtschaden, bei gelungener Geschicklichkeitsrettung die Hälfte. Das verspritzte Öl verdoppelt die Bewegungskosten im Kreis.",
    limits: "Bei offenem Feuer oder Feuerschaden im Öl verbrennt die Lache sofort. Alle darin erleiden einmal 1W6 Feuerschaden. Bei überlappenden Lachen gilt pro Zündung nur der höchste Schaden.",
    manualResolution: "Markiere das Öl auch bei gelungener Rettung. Würfle den Feuerschaden erst beim Entzünden.",
    maximumTargets: 3,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    damage: [
      {
        formula: "3d6",
        damageType: "Wucht"
      }
    ]
  },
  {
    slug: "frostberuehrung",
    sourceId: "D01-04",
    name: "Frostberührung",
    section: "W",
    art: "divinity/frostberuehrung",
    level: 1,
    actions: "A",
    role: "Kontrolle",
    summary: "2W6 Kälte und bei misslungener Rettung Gefroren",
    range: "Berührung · ein anderes Wesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du musst das Ziel beim Wirken berühren.",
    effect: "Frost schließt sich um die Beine des Ziels. Es erleidet 2W6 Kälteschaden und ist Gefroren. Eine gelungene Konstitutionsrettung halbiert den Schaden und verhindert das Einfrieren.",
    limits: "Ein nasses oder unterkühltes Ziel hat Nachteil auf die Rettung. Gefroren sperrt die eigene Bewegung und Reaktionen, lässt aber Angriffe und Zauber zu.",
    manualResolution: "Prüfe vor der Rettung, ob das Ziel Nass oder Unterkühlt ist. Der Nachteil gilt höchstens einmal.",
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    damage: [
      {
        formula: "2d6",
        damageType: "Kälte"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "target",
        on: "save-failure",
        magical: true,
        condition: {
          id: "frostberuehrung-frozen",
          name: "Gefroren",
          presetId: "frozen",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "druckspitze",
    sourceId: "D01-05",
    name: "Druckspitze",
    section: "L",
    art: "divinity/druckspitze",
    level: 3,
    actions: "A+R",
    role: "Fläche",
    summary: "4W6 Wucht, vertreibt Wolken und löscht Feuer",
    range: "18 m · 3 m Radius",
    duration: "Sofort",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Die Luft zieht sich schlagartig zusammen. Die fünf nächsten Wesen im Kreis erleiden 4W6 Wuchtschaden, bei gelungener Stärkerettung die Hälfte. Der Druckstoß löscht offene Feuer und vertreibt Rauch, Nebel und Gas im Kreis.",
    limits: "Magischer Rauch, Nebel, Gas und Feuer verschwinden dort nur bis Grad 3. Außerhalb des Kreises bleiben sie bestehen. Anhaltende Quellen können den Bereich erneut füllen.",
    manualResolution: "Entferne die betroffenen Flächen nach dem Wurf. Der Stoß versetzt keine Wesen.",
    maximumTargets: 5,
    resolutionType: "saving-throw",
    saveAttribute: "strength",
    damage: [
      {
        formula: "4d6",
        damageType: "Wucht"
      }
    ]
  },
  {
    slug: "spontane-verbrennung",
    sourceId: "D01-06",
    name: "Spontane Verbrennung",
    section: "F",
    art: "divinity/spontane-verbrennung",
    level: 3,
    actions: "A+R",
    role: "Angriff",
    summary: "5W6 Feuer, bei Brennend zusätzlich bis zu 3W6",
    range: "18 m · ein anderes Wesen",
    duration: "Sofort",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Eine Flamme schlägt am Ziel hoch und verursacht 5W6 Feuerschaden. Brennt es bereits, verzehrt der Zauber die Flammen. Für jeden noch ausstehenden eigenen Beitrag mit Brennend kommen 1W6 Feuerschaden hinzu, höchstens 3W6.",
    limits: "Bei unbegrenzter Brenndauer zählen drei Beiträge. Mehrere Brandquellen zählen nur mit der längsten Restdauer. Eine gelungene Geschicklichkeitsrettung halbiert auch den Zusatzschaden.",
    manualResolution: "Lies die Restdauer vor dem Wirken ab. Ergänze die Zusatzwürfel nach derselben Rettung. Brennend endet in jedem Fall.",
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    damage: [
      {
        formula: "5d6",
        damageType: "Feuer"
      }
    ],
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "burning"
      }
    ]
  },
  {
    slug: "kaelteeinbruch",
    sourceId: "D01-07",
    name: "Kälteeinbruch",
    section: "W",
    art: "divinity/kaelteeinbruch",
    level: 4,
    actions: "A+S",
    role: "Fläche",
    summary: "5W6 Kälte, Unterkühlung und gefrierende Pfützen",
    range: "Selbst · 6 m Radius",
    duration: "2 eigene Beiträge der Betroffenen · Eis 1 Minute",
    requirements: "Du brauchst eine freie Wirkungslinie zu jedem gewählten Ziel.",
    effect: "Ein Froststoß trifft bis zu sechs andere Wesen deiner Wahl für 5W6 Kälteschaden und macht sie Unterkühlt. Eine gelungene Konstitutionsrettung halbiert den Schaden und verhindert den Bewegungsverlust von 2 m.",
    limits: "Offene Wasserlachen im Kreis gefrieren. Auf dem Eis kostet jeder Meter 2 m Bewegung. Feuerschaden taut die betroffene Stelle auf. Die Eisschicht trägt kein Gewicht über tiefem Wasser.",
    manualResolution: "Wähle die Ziele beim Wirken und markiere vereiste Flächen unabhängig von den Rettungen.",
    maximumTargets: 6,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    damage: [
      {
        formula: "5d6",
        damageType: "Kälte"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "kaelteeinbruch-chilled",
          name: "Unterkühlt",
          presetId: "chilled",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ]
  },
  {
    slug: "geschlossener-stromkreis",
    sourceId: "D01-08",
    name: "Geschlossener Stromkreis",
    section: "BL",
    art: "divinity/geschlossener-stromkreis",
    level: 5,
    actions: "A+S",
    role: "Fläche",
    summary: "6W6 Blitz und ein geladener Ring",
    range: "Selbst · 4 m Radius",
    duration: "Bis zum Beginn deines nächsten Beitrags",
    requirements: "Du brauchst eine freie Wirkungslinie zu jedem gewählten Ziel.",
    effect: "Ein Blitz springt von dir auf bis zu fünf andere Wesen deiner Wahl im Kreis über. Jedes erleidet 6W6 Blitzschaden, bei gelungener Geschicklichkeitsrettung die Hälfte. Am Rand bleibt ein Ring aus knisternden Wolken.",
    limits: "Wer den Rand anschließend in beliebiger Richtung überschreitet, erleidet einmal 2W6 Blitzschaden. Das gilt auch für dich. Der Ring bleibt am Ort des Wirkens.",
    manualResolution: "Markiere den Kreis. Rechne den Schaden beim Überqueren für jedes Wesen höchstens einmal ab.",
    maximumTargets: 5,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    damage: [
      {
        formula: "6d6",
        damageType: "Blitz"
      }
    ]
  },
  {
    slug: "feuerseuche",
    sourceId: "D01-09",
    name: "Feuerseuche",
    section: "F",
    art: "divinity/feuerseuche",
    level: 7,
    actions: "A+S+R",
    role: "Angriff",
    summary: "7W8 Feuer, die Flamme springt bis zu fünfmal über",
    range: "24 m · danach je 4 m",
    duration: "Sofort · Brand 2 eigene Beiträge",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Vom ersten Ziel springt die Flamme bis zu fünfmal auf ein weiteres Wesen deiner Wahl in höchstens 4 m Entfernung über. Jedes Ziel erleidet 7W8 Feuerschaden und fängt Feuer. Bei gelungener Geschicklichkeitsrettung erleidet es halben Schaden und fängt kein Feuer.",
    limits: "Jedes Wesen ist nur einmal Ziel. Eine Rettung unterbricht die Kette nicht. Frei liegendes Öl unter einem Ziel entzündet sich.",
    manualResolution: "Lege die Reihenfolge vor dem Wurf fest. Zwischen zwei Zielen muss der Weg frei sein. Brennend verursacht je eigenem Beitrag 2 Feuerschaden.",
    maximumTargets: 6,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    damage: [
      {
        formula: "7d8",
        damageType: "Feuer"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "feuerseuche-burning",
          name: "Brennend",
          presetId: "burning",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ]
  },
  {
    slug: "pyroklastischer-ausbruch",
    sourceId: "D01-10",
    name: "Pyroklastischer Ausbruch",
    section: "E",
    art: "divinity/pyroklastischer-ausbruch",
    level: 9,
    actions: "A+S+R",
    role: "Fläche",
    summary: "10W8 Wucht und bis zu acht Öllachen",
    range: "Selbst · 12 m Radius",
    duration: "Sofort · Öl bis zu 1 Minute",
    requirements: "Du stehst auf Erde oder Stein und siehst die gewählten Ziele.",
    effect: "Der Boden schleudert je einen Felsblock auf bis zu acht andere Wesen deiner Wahl. Jedes erleidet 10W8 Wuchtschaden, bei gelungener Geschicklichkeitsrettung die Hälfte. Um jeden Einschlag entsteht eine Öllache von 2 m Radius. Bewegung darin kostet das Doppelte.",
    limits: "Offenes Feuer oder Feuerschaden entzündet eine Lache. Sie verbrennt sofort und verursacht darin einmal 2W6 Feuerschaden. Überlappungen vervielfachen weder Treffer noch Bewegungskosten oder Brandschaden.",
    manualResolution: "Markiere die Einschläge. Ein Wesen erleidet durch die Zündung dieser Lachen insgesamt höchstens einmal Brandschaden.",
    maximumTargets: 8,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "dexterity",
    damage: [
      {
        formula: "10d8",
        damageType: "Wucht"
      }
    ]
  }
];
