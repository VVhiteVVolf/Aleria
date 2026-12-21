export const spells = [
  {
    slug: "stierhoerner",
    sourceId: "D03-01",
    name: "Stierhörner",
    section: "leib",
    art: "divinity/stierhoerner",
    level: 1,
    actions: "B",
    role: "Verwandlung",
    summary: "Hörner für einen Sturmangriff mit 2W6 Stich",
    range: "Selbst",
    duration: "Bis zum Ende deines nächsten Beitrags",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Dir wachsen Stierhörner. Wenn du dich mindestens 4 m gerade auf ein Wesen zubewegst, kannst du es mit deiner Aktion und einem Nahkampfzauberangriff rammen. Ein Treffer verursacht 2W6 Stichschaden und stößt es 2 m zurück.",
    limits: "Die Strecke zählt zu deiner Bewegung. Du kannst einmal je eigenem Beitrag rammen. Nur Wesen bis zu deiner Größenklasse werden verschoben, höchstens bis zum nächsten Hindernis.",
    manualResolution: "Ziehe den Anlauf ab und würfle den Angriff erst mit der eingesetzten Aktion.",
    selfOnly: true,
    defenseNote: "Zauberangriff gegen RK beim Rammen"
  },
  {
    slug: "huehnerkralle",
    sourceId: "D03-02",
    name: "Hühnerkralle",
    section: "leib",
    art: "divinity/huehnerkralle",
    level: 2,
    actions: "A",
    role: "Kontrolle",
    summary: "Verwandelt ein Lebewesen für einen Beitrag in ein Huhn",
    range: "Berührung · ein anderes Lebewesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du musst das Ziel beim Wirken berühren.",
    effect: "Misslingt die Konstitutionsrettung, wird das Ziel zu einem Huhn. Es kann bis zu 6 m laufen und gackern, aber weder angreifen noch zaubern, Gegenstände benutzen oder reagieren.",
    limits: "TP und RK bleiben gleich. Die Ausrüstung verwandelt sich mit und ist bis zur Rückverwandlung unzugänglich. Bei gelungener Rettung geschieht nichts.",
    manualResolution: "Bei gelungener Verwandlung darf das Ziel 6 m laufen. Am Ende des Beitrags kehrt die ursprüngliche Gestalt mit der Ausrüstung zurück.",
    otherOnly: true,
    targetPolicy: "living",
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
          id: "huehnerkralle",
          name: "Hühnerkralle",
          kind: "debuff",
          description: "Das Huhn kann bis zu 6 m laufen und gackern. Es kann weder handeln noch reagieren.",
          mechanics: {
            blocksActions: true
          },
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          },
          physicalHarm: true
        }
      }
    ]
  },
  {
    slug: "tentakelhieb",
    sourceId: "D03-03",
    name: "Tentakelhieb",
    section: "leib",
    art: "divinity/tentakelhieb",
    level: 2,
    actions: "A",
    role: "Angriff",
    summary: "3W6 Wucht und ein Beitrag ohne Waffenangriff",
    range: "6 m · ein anderes Wesen",
    duration: "Bis zum Ende des nächsten Beitrags des Ziels",
    requirements: "Du brauchst freie Sicht und eine freie Wirkungslinie zum Ziel.",
    effect: "Dein Arm schnellt als Tentakel vor und schlägt für 3W6 Wuchtschaden zu. Die Waffenarme des Getroffenen erschlaffen. Bis zum Ende seines nächsten Beitrags kann er keine Waffenangriffe ausführen.",
    limits: "Es behält seine Waffen. Zauber, Ausweichen und waffenlose Angriffe sind weiterhin möglich. Dein Arm nimmt sofort wieder seine alte Form an.",
    manualResolution: "Prüfe bei einem Treffer vor dem nächsten Angriff des Ziels, ob es dafür eine Waffe braucht.",
    otherOnly: true,
    resolutionType: "spell-attack",
    damage: [
      {
        formula: "3d6",
        damageType: "Wucht"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "target",
        on: "hit",
        magical: true,
        condition: {
          id: "tentakelhieb",
          name: "Tentakelhieb",
          kind: "debuff",
          description: "Keine Waffenangriffe bis zum Ende des nächsten Beitrags.",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          },
          physicalHarm: true
        }
      }
    ]
  },
  {
    slug: "medusenhaupt",
    sourceId: "D03-04",
    name: "Medusenhaupt",
    section: "leib",
    art: "divinity/medusenhaupt",
    level: 6,
    actions: "A+S+R",
    role: "Kontrolle",
    summary: "6W6 Wucht und ein versteinernder Blick",
    range: "Selbst · 4 m Radius",
    duration: "Bis zum Ende des nächsten Beitrags der Betroffenen",
    requirements: "Du und jedes gewählte Ziel müssen einander sehen können.",
    effect: "Schlangen wachsen aus deinem Haar. Bis zu vier andere Wesen, die deinen Blick erwidern, erleiden 6W6 Wuchtschaden. Misslingt die Konstitutionsrettung, versteinern sie außerdem. Bei Erfolg halbiert sich der Schaden.",
    limits: "Wer dich nicht sehen kann, bleibt verschont. Versteinerte können nicht handeln, sich bewegen oder reagieren. Die Versteinerung zerfällt am Ende ihres nächsten Beitrags.",
    manualResolution: "Wähle nur Wesen mit Sichtkontakt. Der Blick wirkt einmal beim Wirken.",
    maximumTargets: 4,
    otherOnly: true,
    resolutionType: "saving-throw",
    saveAttribute: "constitution",
    damage: [
      {
        formula: "6d6",
        damageType: "Wucht"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        target: "selected",
        on: "save-failure",
        magical: true,
        condition: {
          id: "medusenhaupt-petrified",
          name: "Versteinert",
          presetId: "petrified",
          durationModel: {
            kind: "actor-comments",
            remainingActorComments: 1
          }
        }
      }
    ]
  },
  {
    slug: "spinnenbeine",
    sourceId: "D03-05",
    name: "Spinnenbeine",
    section: "leib",
    art: "divinity/spinnenbeine",
    level: 3,
    actions: "A+R",
    role: "Verwandlung",
    summary: "Spinnenbeine und ein Netz von 2 m Radius",
    range: "Selbst · Netz bis 9 m",
    duration: "Bis zu 1 Minute",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Dir wachsen Spinnenbeine. Du ignorierst klebrige Netze am Boden. Mit deiner Aktion kannst du ein Netz von 2 m Radius auf festen Boden schießen. Wer dort steht oder es erstmals betritt, ist bei misslungener Geschicklichkeitsrettung Festgesetzt.",
    limits: "Eine erfolgreiche Stärkeprobe gegen deinen Zauber-SG befreit als Aktion. Feuer zerstört das Netz. Ein neues Netz ersetzt das alte. Flügel entfalten und Spinnenbeine schließen einander aus.",
    manualResolution: "Markiere den Kreis. Jedes Wesen würfelt pro Netz nur einmal. Beim Ende des Netzes kommen alle frei.",
    concentration: true,
    selfOnly: true,
    defenseNote: "Geschicklichkeit beim Kontakt"
  },
  {
    slug: "fluegel-entfalten",
    sourceId: "D03-06",
    name: "Flügel entfalten",
    section: "leib",
    art: "divinity/fluegel-entfalten",
    level: 4,
    actions: "A+R",
    role: "Verwandlung",
    summary: "Flügelschläge über Hindernisse und Bodenflächen",
    range: "Selbst",
    duration: "Bis zu 1 Minute",
    requirements: "Du wirkst den Zauber auf dich selbst.",
    effect: "Zwei Flügel wachsen aus deinem Rücken. Du kannst mit deiner normalen Bewegung fliegen. Überflogene Flächen wie Öl, Eis oder brennender Boden wirken erst, wenn du dort landest.",
    limits: "Du musst jeden Beitrag auf einer tragfähigen Fläche beenden. Sonst stürzt du. In Rauch, Wolken und andere Gefahren in der Luft kannst du weiterhin geraten. Spinnenbeine enden beim Wirken.",
    manualResolution: "Miss die Flugstrecke einschließlich des Aufstiegs. Die Landung beendet die Flugbewegung, der Zauber bleibt bestehen.",
    concentration: true,
    selfOnly: true
  }
];
