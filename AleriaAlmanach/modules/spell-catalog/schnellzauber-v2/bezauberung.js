export const spells = [
  {
    slug: "einnehmender-blick",
    sourceId: "ZT11-1",
    name: "Einnehmender Blick",
    section: "gunst",
    art: "bezauberung/bz01",
    actions: "B",
    role: "Sympathie",
    summary: "Stimmt ein Gegenüber freundlicher",
    range: "Sichtweite · eine Person",
    duration: "30 Sekunden",
    requirements: "Richte den Spruch auf dein Gegenüber.",
    effect: "Die Person begegnet dir für kurze Zeit mit größerem Wohlwollen. Eine Bitte, die sie gewöhnlich kühl abweisen würde, hört sie sich eher an.",
    limits: "Sie behält ihre Entscheidungsfreiheit. Der Zauber erzwingt weder Gehorsam noch ein Geständnis.",
    manualResolution: "Berücksichtige die verbesserte Haltung während des Gesprächs. Nach Ablauf gilt wieder die bisherige Einstellung der Person."
  },
  {
    slug: "beruhigende-beruehrung",
    sourceId: "ZT11-2",
    name: "Beruhigende Berührung",
    section: "gunst",
    art: "bezauberung/bz02",
    actions: "B",
    role: "Besänftigung",
    summary: "Dämpft die Angriffslust",
    range: "Berührung · ein Wesen bis Stufe 2",
    duration: "15 Sekunden",
    requirements: "Du musst das aufgebrachte Wesen berühren.",
    effect: "Die Angriffslust des Wesens sinkt. Es stellt seine Angriffe für kurze Zeit ein und lässt dir Gelegenheit, Abstand zu gewinnen oder zu sprechen.",
    limits: "Ein Wesen über Stufe 2 bleibt unbeeinflusst. Die Ursache des Streits bleibt bestehen.",
    manualResolution: "Prüfe die Stufe und den Kontakt. Nach Ablauf kann das Wesen den Kampf wieder aufnehmen.",
    maxTargetLevel: 2
  },
  {
    slug: "heldenmut",
    sourceId: "ZT11-3",
    name: "Heldenmut",
    section: "mut",
    art: "bezauberung/bz21",
    actions: "A+B",
    role: "Ermutigung",
    summary: "Verhindert Flucht und stärkt den Körper",
    range: "Sichtweite · ein Gefährte",
    duration: "1 Minute",
    requirements: "Wähle einen Gefährten, den du sehen kannst.",
    effect: "Der Gefährte flieht eine Minute lang nicht aus Furcht. Er erhält 2 temporäre TP und einen Bonus von 2 auf Proben gegen körperliche Erschöpfung.",
    limits: "Der höhere Vorrat an temporären TP gilt. Die zusätzlichen Punkte lassen sich nicht durch wiederholtes Wirken ansammeln.",
    manualResolution: "Der Kampf trägt die temporären TP ein. Entferne bei Ablauf nur die verbliebenen Punkte dieses Spruchs. Berücksichtige Mut und Ausdauer bei den jeweiligen Proben.",
    outcomeKind: "temporary-hit-points",
    effects: [
      {
        type: "temporary-hit-points",
        amount: 2,
        target: "target",
        magical: true,
        on: "always"
      }
    ]
  },
  {
    slug: "eiskalter-blick",
    sourceId: "ZT11-4",
    name: "Eiskalter Blick",
    section: "mut",
    art: "schnellzauber/eiskalter-blick",
    actions: "B",
    role: "Einschüchterung",
    summary: "Eine Person meidet dich",
    range: "1 m · eine Person mit geringer Willenskraft",
    duration: "1 Stunde",
    requirements: "Die Person muss deinen Blick sehen. Ihr Weisheitsmodifikator beträgt höchstens +2.",
    effect: "Dein Gegenüber hält dich für gefährlich und sich selbst für deutlich unterlegen. Solange die Wirkung anhält, geht es dir aus dem Weg.",
    limits: "Bei höherer Willenskraft bleibt der Blick wirkungslos. Du kannst der Person keine Befehle erteilen.",
    manualResolution: "Prüfe die Willenskraft vor dem Wirken. Die Person hält Abstand, soweit ihre Lage es erlaubt."
  },
  {
    slug: "wiegenlied",
    sourceId: "ZT11-5",
    name: "Wiegenlied",
    section: "bann",
    art: "bezauberung/bz12",
    actions: "A+B",
    role: "Schläfrigkeit",
    summary: "Schwächt Aufmerksamkeit und Widerstand gegen Schlaf",
    range: "33 m · 3 m Radius um den Zielpunkt",
    duration: "Konzentration und 1 weitere Runde",
    requirements: "Stimme und Geste. Bestimme den Mittelpunkt des Wirkungsbereichs.",
    effect: "Jedes lebende Wesen im Bereich, dem die Weisheitsrettung misslingt, wird schläfrig. Es erhält −5 auf Wahrnehmungsproben für Sehen und Hören und −2 auf Rettungen gegen Schlafmagie.",
    limits: "Das Lied allein versetzt niemanden in Schlaf. Auch Gefährten im Wirkungsbereich können schläfrig werden.",
    manualResolution: "Wähle alle lebenden Wesen im Bereich. Prüfe jede Rettung einzeln und halte die Abzüge bis eine Runde nach dem Ende deiner Konzentration fest.",
    concentration: true,
    resolutionType: "saving-throw",
    saveAttribute: "wisdom",
    maximumTargets: 20
  },
  {
    slug: "erzuernende-beruehrung",
    sourceId: "ZT11-6",
    name: "Erzürnende Berührung",
    section: "gunst",
    art: "bezauberung/bz11",
    actions: "B",
    role: "Provokation",
    summary: "Steigert die Angriffslust",
    range: "Berührung · eine humanoide Person",
    duration: "10 Sekunden",
    requirements: "Berühre die Person, die du reizen willst.",
    effect: "Eine bereits gereizte Person lässt sich leichter zum Angriff hinreißen. Bei einer drohenden Auseinandersetzung reagiert sie für kurze Zeit aggressiver.",
    limits: "Du bestimmst weder, wen sie angreift, noch welche Handlung sie wählt. Die Wirkung greift bei Tieren und Untoten nicht.",
    manualResolution: "Bei einer knappen Entscheidung zwischen Drohung und Angriff fällt die Wahl auf den Angriff. Nach Ablauf verfliegt der magische Zorn. Die Folgen der Tat bleiben."
  },
  {
    slug: "benommenheit",
    sourceId: "ZT11-7",
    name: "Benommenheit",
    section: "bann",
    art: "bezauberung/bz10",
    actions: "A+B",
    role: "Kontrolle",
    summary: "Eine Runde handlungsunfähig",
    range: "7,5 m + 1,5 m je zwei Stufen · eine humanoide Person bis Stufe 4",
    duration: "1 Runde",
    requirements: "Zeige auf die Person und halte eine Prise Wolle bereit.",
    effect: "Bei misslungener Weisheitsrettung ist die Person für eine Runde betäubt. Sie kann weder Aktionen noch Bonusaktionen oder Reaktionen ausführen.",
    limits: "Ab Stufe 5 bleibt die Person unbeeinflusst. Sie behält ihre normale Abwehr. Der Zauber verleiht Angreifern keinen Vorteil.",
    manualResolution: "Prüfe, ob das Ziel humanoid ist. Bei misslungener Rettung erhält die Person den Zustand „Betäubt“ bis zum Ende ihres nächsten eigenen Beitrags.",
    resolutionType: "saving-throw",
    saveAttribute: "wisdom",
    maxTargetLevel: 4,
    effects: [
      {
        type: "apply-condition",
        on: "save-failure",
        target: "target",
        condition: {
          id: "benommenheit",
          presetId: "stunned",
          name: "Betäubt",
          kind: "debuff",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  }
];
