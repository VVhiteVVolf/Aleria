export const spells = [
  {
    slug: "schlachtruf",
    sourceId: "D09-01",
    name: "Schlachtruf",
    section: "stimme",
    art: "divinity/schlachtruf",
    level: 2,
    actions: "A",
    role: "Heilung",
    summary: "Heilt stärker, wenn Verbündete oder Totems beim Ziel stehen",
    range: "12 m · ein Lebewesen",
    duration: "Sofort · temporäre TP für 2 eigene Beiträge",
    requirements: "Das Ziel muss deinen Ruf hören können und in Reichweite sein.",
    effect: "Dein Ruf gibt dem Ziel 1W6 + 2 TP zurück. Zähle bis zu vier seiner Verbündeten oder verbündeten Elementartotems im Umkreis von 3 m um das Ziel. Für jedes davon erhält es weitere 2 TP und 2 temporäre TP.",
    limits: "Das Ziel zählt sich nicht selbst. Die Heilung endet am TP-Maximum. Nur der höhere Vorrat temporärer TP gilt. Die vom Ruf verliehenen Punkte verfallen nach zwei eigenen Beiträgen des Ziels.",
    manualResolution: "Zähle die Helfer beim Ruf. Rechne Heilung und bis zu 8 temporäre TP getrennt ab.",
    targetPolicy: "living"
  },
  {
    slug: "entsetzensschrei",
    sourceId: "D09-02",
    name: "Entsetzensschrei",
    section: "stimme",
    art: "divinity/entsetzensschrei",
    level: 4,
    actions: "A+S",
    role: "Kontrolle",
    summary: "Bis zu fünf Gegner fliehen vor deinem Schrei",
    range: "Selbst · 6 m Radius",
    duration: "Bis zum Ende des nächsten Beitrags der Betroffenen",
    requirements: "Du kannst laut schreien und die Ziele können dich hören.",
    effect: "Bis zu fünf Gegner, die deinen Schrei hören, sind bei misslungener Weisheitsrettung Verängstigt. Sie haben Nachteil auf Angriffe und müssen mit ihrer nächsten Bewegung auf sicherem Weg möglichst weit von dir fortlaufen.",
    limits: "Niemand muss dafür seine Aktion opfern oder in Feuer, einen Abgrund oder eine andere erkennbare Gefahr laufen. Wer nicht fliehen kann, bleibt an Ort und Stelle.",
    manualResolution: "Prüfe für jedes Ziel Gehör und Fluchtweg. Die übrigen Handlungen bleiben möglich.",
    maximumTargets: 5,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "wisdom",
    halfDamageOnSave: false,
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "entsetzensschrei-fear",
          name: "Verängstigt",
          presetId: "fear",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  }
];
