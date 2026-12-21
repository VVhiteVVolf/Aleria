export const spells = [
  {
    slug: "heilende-traenen",
    sourceId: "D02-01",
    name: "Heilende Tränen",
    section: "versorgung",
    art: "divinity/heilende-traenen",
    level: 2,
    actions: "A",
    role: "Heilung",
    summary: "Drei Tränen heilen je 1W6 + 3 TP",
    range: "Selbst · 1,5 m Radius",
    duration: "Bis zu 1 Minute",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Drei schimmernde Tropfen kreisen um dich. Wenn sich ein verwundeter Verbündeter aus eigener Bewegung auf 1,5 m nähert, fällt eine Träne auf ihn und heilt 1W6 + 3 TP.",
    limits: "Jede Träne heilt ein anderes Lebewesen. Du selbst löst keine aus. Wenn du an jemandem vorbeiläufst, bleiben die Tränen bei dir.",
    manualResolution: "Streiche beim Eintritt jeweils eine Träne ab. Nach der dritten Heilung endet der Zauber.",
    concentration: true,
    selfOnly: true
  },
  {
    slug: "heilritual",
    sourceId: "D02-02",
    name: "Heilritual",
    section: "versorgung",
    art: "divinity/heilritual",
    level: 4,
    actions: "A+S",
    role: "Heilung",
    summary: "2W8 + 4 TP für bis zu vier miteinander verbundene Ziele",
    range: "12 m · danach je 4 m",
    duration: "Sofort",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Ein grüner Lichtbogen heilt ein Lebewesen um 2W8 + 4 TP. Er kann danach bis zu dreimal auf ein anderes Lebewesen in höchstens 4 m Entfernung überspringen und es ebenso heilen.",
    limits: "Die Ziele dürfen bei 0 TP sein. Jedes kommt nur einmal an die Reihe. Zwischen ihnen muss eine freie Wirkungslinie bestehen.",
    manualResolution: "Lege die Reihenfolge der Ziele vor der Heilung fest und prüfe jede Teilstrecke.",
    maximumTargets: 4,
    targetPolicy: "living",
    outcomeKind: "healing",
    previewFormula: "2d8+4",
    effects: [
      {
        type: "healing",
        formula: "2d8+4",
        target: "selected",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "kryostase",
    sourceId: "D02-03",
    name: "Kryostase",
    section: "koerper",
    art: "divinity/kryostase",
    level: 5,
    actions: "A+S",
    role: "Schutz",
    summary: "4W8 + 6 TP und ein Beitrag in unverwundbarer Starre",
    range: "12 m · ein williges anderes Lebewesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Ein Eiskristall schließt das Ziel ein und heilt 4W8 + 6 TP. Im Eis ist es gegen Schaden immun, kann sich aber weder bewegen noch handeln oder reagieren.",
    limits: "Die Hülle endet mit dem nächsten eigenen Beitrag des Ziels. Bereits bestehende Zustände laufen weiter. Das Eis kann durch einen Bann vorzeitig brechen.",
    manualResolution: "Rechne die Heilung beim Einschließen ab. Entferne bei einem vorzeitigen Bann nur die Starre samt Schadensschutz.",
    otherOnly: true,
    targetPolicy: "living",
    outcomeKind: "healing",
    previewFormula: "4d8+6",
    effects: [
      {
        type: "healing",
        formula: "4d8+6",
        target: "target",
        magical: true,
        on: "always"
      },
      {
        type: "apply-condition",
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "kryostase",
          name: "Kryostase",
          kind: "buff",
          blocksMovement: true,
          mechanics: {
            blocksActions: true,
            damageAffinities: [
              {
                damageType: "all",
                response: "immune"
              }
            ]
          },
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "reinigendes-wasser",
    sourceId: "D02-04",
    name: "Reinigendes Wasser",
    section: "reinigung",
    art: "divinity/reinigendes-wasser",
    level: 2,
    actions: "A",
    role: "Genesung",
    summary: "Beendet Blutung, Blendung und Verstummen",
    range: "Berührung · ein Wesen",
    duration: "Sofort",
    requirements: "Du musst das Ziel beim Wirken berühren.",
    effect: "Klares Wasser spült Blut aus der Wunde, klärt den Blick und löst die Stimme. Beim Ziel enden Blutend, Geblendet und Verstummt.",
    limits: "Abgetrennte Gliedmaßen, zerstörte Augen und dauerhafte Verletzungen heilt das Wasser nicht. Eine fortbestehende Quelle kann erneut einen Zustand auslösen.",
    manualResolution: "Entferne die drei Zustände. Die aktuellen TP bleiben gleich.",
    targetPolicy: "living",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "bleeding"
      },
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "blinded"
      },
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "silenced"
      }
    ]
  },
  {
    slug: "wasser-des-lebens",
    sourceId: "D02-05",
    name: "Wasser des Lebens",
    section: "koerper",
    art: "divinity/wasser-des-lebens",
    level: 3,
    actions: "A+R",
    role: "Stärkung",
    summary: "10 temporäre TP und +2 auf Konstitutionsrettungen",
    range: "12 m · ein Lebewesen",
    duration: "3 eigene Beiträge des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Das Ziel erhält 10 temporäre TP. Bis zum Ende seines dritten folgenden Beitrags erhält es zusätzlich +2 auf Konstitutionsrettungen.",
    limits: "Es gilt nur der höhere Vorrat temporärer TP. Der Rettungsbonus bleibt auch erhalten, wenn der Vorrat verbraucht ist. Mehrere Anwendungen addieren sich nicht.",
    manualResolution: "Bei Ablauf verfallen nur die übrigen temporären TP dieses Zaubers.",
    targetPolicy: "living",
    effects: [
      {
        type: "temporary-hit-points",
        amount: 10,
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "wasser-des-lebens-vorrat",
          name: "Wasser des Lebens · temporäre TP",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 3
          }
        }
      },
      {
        type: "apply-condition",
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "wasser-des-lebens",
          name: "Wasser des Lebens",
          kind: "buff",
          mechanics: {
            saveAttributeModifiers: [
              {
                attributeKey: "constitution",
                bonus: 2
              }
            ]
          },
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 3
          }
        }
      }
    ],
    outcomeKind: "protection"
  }
];
