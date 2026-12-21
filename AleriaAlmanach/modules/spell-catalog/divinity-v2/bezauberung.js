export const spells = [
  {
    slug: "seelenfrieden",
    sourceId: "D11-01",
    name: "Seelenfrieden",
    section: "mut",
    art: "divinity/seelenfrieden",
    level: 1,
    actions: "A",
    role: "Stärkung",
    summary: "Beendet Furcht und schärft den Geist",
    range: "12 m · ein williges Wesen",
    duration: "2 eigene Beiträge des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Das Ziel verliert Verängstigt. Es erhält +1 auf seine Angriffswürfe und +2 auf Weisheitsrettungen.",
    limits: "Der Zauber verhindert keine spätere Furcht. Erneutes Wirken erneuert die Dauer, die Boni addieren sich nicht.",
    manualResolution: "Entferne Verängstigt sofort. Nach dem zweiten eigenen Beitrag entfallen beide Boni.",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "fear"
      },
      {
        type: "apply-condition",
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "seelenfrieden",
          name: "Seelenfrieden",
          kind: "buff",
          mechanics: {
            attack: 1,
            saveAttributeModifiers: [
              {
                attributeKey: "wisdom",
                bonus: 2
              }
            ]
          },
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ]
  },
  {
    slug: "kampfrausch",
    sourceId: "D11-02",
    name: "Kampfrausch",
    section: "mut",
    art: "divinity/kampfrausch",
    level: 3,
    actions: "A+R",
    role: "Stärkung",
    summary: "Der erste Waffentreffer wird kritisch, das Ziel verstummt",
    range: "12 m · ein williges Wesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Das Ziel schüttelt Furcht ab und ist Verstummt. Sein nächster erfolgreicher Waffenangriff während der Dauer ist ein kritischer Treffer. Den Angriffswurf muss es wie gewohnt schaffen.",
    limits: "Ein ohnehin kritischer Treffer wird nicht doppelt verstärkt. Auch nach dem Treffer bleibt das Ziel bis zum Ende der Dauer verstummt und kann keine Zauber mit Sprachvoraussetzung wirken.",
    manualResolution: "Markiere den ersten Waffentreffer als kritisch und streiche den Vorteil. Ein Fehlschlag verbraucht ihn nicht.",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "fear"
      },
      {
        type: "apply-condition",
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "kampfrausch-silenced",
          name: "Verstummt",
          presetId: "silenced",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "seelenverwandtschaft",
    sourceId: "D11-03",
    name: "Seelenverwandtschaft",
    section: "gunst",
    art: "divinity/seelenverwandtschaft",
    level: 4,
    actions: "A+S",
    role: "Stärkung",
    summary: "Teilt Heilung und temporäre TP mit einem Verbündeten",
    range: "12 m · ein anderes williges Lebewesen",
    duration: "Bis zum Ende deines dritten folgenden Beitrags",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Dein Gegenüber verliert Gefroren, Betäubt und Liegend. Wenn du anschließend TP zurückerhältst oder neue temporäre TP gewinnst, erhält es jeweils die Hälfte deines tatsächlichen Zuwachses, abgerundet.",
    limits: "Du behältst den vollen Betrag. Beim Ziel gilt für temporäre TP nur der höhere Vorrat. Geteilte Heilung und geteilte temporäre TP lösen keine weitere Teilung aus. Bei mehr als 12 m Abstand endet die Verbindung.",
    manualResolution: "Rechne erst deinen eigenen Zuwachs aus. Übertrage insgesamt höchstens 30 Punkte. Verbliebene geteilte temporäre TP verfallen bei Ende der Verbindung.",
    concentration: true,
    otherOnly: true,
    targetPolicy: "living",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "frozen"
      },
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "stunned"
      },
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "prone"
      }
    ]
  }
];
