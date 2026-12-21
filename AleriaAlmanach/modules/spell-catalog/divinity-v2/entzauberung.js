export const spells = [
  {
    slug: "beschwoerung-vernichten",
    sourceId: "D04-01",
    name: "Beschwörung vernichten",
    section: "widerspruch",
    art: "divinity/beschwoerung-vernichten",
    level: 3,
    actions: "A+R",
    role: "Bann",
    summary: "Löst eine herbeigerufene Kreatur aus der Bindung",
    range: "18 m · eine Beschwörung",
    duration: "Sofort",
    requirements: "Du siehst eine Kreatur, deren Anwesenheit von einem laufenden Beschwörungszauber abhängt.",
    effect: "Du trennst eine beschworene Kreatur von der Magie, die sie hier hält. Bis einschließlich Grad 4 verschwindet sie sofort. Bei stärkerer Beschwörung gelingt der Bann mit einer Probe auf dein Zauberattribut gegen SG 10 + Wirkungsgrad.",
    limits: "Der Bann trifft nur die gewählte Kreatur. Andere Wesen desselben Rufs und selbstständig existierende Tiere, Geister oder Untote bleiben. Getragene fremde Gegenstände fallen zu Boden.",
    manualResolution: "Prüfe den Grad des Rufs. Entferne bei Erfolg die Kreatur und ihre ausstehenden Handlungen.",
    defenseNote: "Zauberprobe ab Grad 5"
  },
  {
    slug: "laeuterndes-feuer",
    sourceId: "D04-02",
    name: "Läuterndes Feuer",
    section: "bann",
    art: "divinity/laeuterndes-feuer",
    level: 4,
    actions: "A+S",
    role: "Reinigung",
    summary: "Löst schädliche Zauber und magische Schilde gemeinsam",
    range: "12 m · ein Wesen",
    duration: "Sofort",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Eine weiße Flamme streift über das Ziel, ohne es zu verletzen. Brennend, Gefroren und Betäubt enden. Sie löst außerdem Bezauberungen, Versteinerungen, magische Schilde und laufende Heilzauber bis einschließlich Grad 4.",
    limits: "Die Flamme unterscheidet bei diesen Zaubern nicht zwischen Freund und Feind. Bereits geheilte TP bleiben. Mit einem Schild verfallen sein RK-Bonus und seine übrigen temporären TP.",
    manualResolution: "Prüfe nach der Zustandsreinigung die Grade aller betroffenen Zauber. Entferne nur die zugehörigen anhaltenden Wirkungen.",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "burning"
      },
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
      }
    ]
  },
  {
    slug: "frostruestung",
    sourceId: "D04-03",
    name: "Frostrüstung",
    section: "widerspruch",
    art: "divinity/frostruestung",
    level: 2,
    actions: "A",
    role: "Schutz",
    summary: "8 temporäre TP, löst Feuer, Gift und Frost",
    range: "12 m · ein Wesen",
    duration: "2 eigene Beiträge des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Eine Eisschicht umgibt das Ziel. Brennend, Vergiftet, Gefroren und Unterkühlt enden sofort. Die Rüstung gewährt 8 temporäre TP.",
    limits: "Die Reinigung wirkt auch dann, wenn das Ziel bereits mehr temporäre TP besitzt. Es gilt nur der höhere Vorrat. Gegen eine erneute Vergiftung hilft die Rüstung nicht.",
    manualResolution: "Entferne die vier Zustände beim Wirken. Nur verbliebene TP der Frostrüstung verfallen nach dem zweiten Beitrag.",
    effects: [
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "burning"
      },
      {
        type: "remove-condition",
        target: "target",
        on: "always",
        magical: true,
        conditionId: "poisoned"
      },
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
        conditionId: "chilled"
      },
      {
        type: "temporary-hit-points",
        amount: 8,
        target: "target",
        on: "always",
        magical: true,
        condition: {
          id: "frostruestung-vorrat",
          name: "Frostrüstung · temporäre TP",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 2
          }
        }
      }
    ],
    outcomeKind: "protection"
  }
];
