export const spells = [
  {
    slug: "botschaft",
    sourceId: "ZT09-1",
    name: "Botschaft",
    section: "stimme",
    art: "toene/to03",
    actions: "B",
    role: "Verständigung",
    summary: "Vertrauliche Nachricht und Antwort",
    range: "36 m · ein Wesen",
    duration: "1 Runde",
    requirements: "Zeige mit einem Stück Kupferdraht zum Empfänger und flüstere deine Nachricht.",
    effect: "Nur der gewählte Empfänger hört deine Worte. Er kann sofort flüsternd antworten. Diese Antwort hörst nur du.",
    limits: "Hinter einem Hindernis erreichst du jemanden, den du kennst und dort weißt. Magische Stille, eine dünne Bleischicht oder mindestens 30 cm Holz, Metall oder Stein blockieren die Übertragung.",
    manualResolution: "Übermittle eine Botschaft und die Antwort vertraulich. Für einen weiteren Austausch ist ein neuer Zauber nötig."
  },
  {
    slug: "geraeuschschutz",
    sourceId: "ZT09-2",
    name: "Geräuschschutz",
    section: "stille",
    art: "toene/to23",
    actions: "B",
    role: "Gehör",
    summary: "Schaltet das eigene Gehör aus",
    range: "Selbst",
    duration: "Bis zu 2 Stunden",
    requirements: "Du richtest den Zauber auf dein eigenes Gehör.",
    effect: "Du bist taub. Du kannst den Zauber jederzeit beenden und hörst dann sofort wieder wie zuvor.",
    limits: "Auch Warnrufe, Schritte und andere akustische Hinweise entgehen dir. Die Umgebung bleibt unverändert laut.",
    manualResolution: "Solange die Wirkung anhält, kannst du keine Probe bestehen, die allein vom Hören abhängt. Der Spruch verhindert keinen körperlichen Schallschaden.",
    selfOnly: true
  },
  {
    slug: "ohrwurm",
    sourceId: "ZT09-3",
    name: "Ohrwurm",
    section: "stille",
    art: "schnellzauber/ohrwurm",
    actions: "B",
    role: "Störung",
    summary: "Stört das Zaubern durch Lärm",
    range: "Sichtweite · ein Wesen",
    duration: "5 Sekunden",
    requirements: "Richte den Spruch auf das Ziel.",
    effect: "Nur das Ziel hört den verwirrenden Lärm. Würfle 1W6 + 2. Um so viele Prozentpunkte sinkt seine Chance, während der Wirkung einen Zauber erfolgreich zu wirken.",
    limits: "Der Lärm beendet keine bereits gewirkten Zauber. Andere Handlungen bleiben möglich.",
    manualResolution: "Bei einer neuen Formel würfelt das Ziel 1W100. Ist das Ergebnis höchstens so hoch wie der Störwert, misslingt die Formel. Sonst wird sie regulär abgewickelt."
  },
  {
    slug: "begleitmusik",
    sourceId: "ZT09-4",
    name: "Begleitmusik",
    section: "takt",
    art: "toene/to25",
    actions: "B",
    role: "Musik",
    summary: "Musik ohne Instrumente",
    range: "16 m Radius um dich",
    duration: "5 Minuten",
    requirements: "Wähle ein Musikstück, das zur Umgebung passt.",
    effect: "Um dich herum erklingt die gewählte Musik. Alle im Umkreis hören sie, auch wenn niemand ein Instrument spielt.",
    limits: "Das Stück schafft eine angenehme Atmosphäre. Es zwingt niemanden zu tanzen oder dir zuzuhören.",
    manualResolution: "Der hörbare Bereich bewegt sich mit dir. Die Anwesenden entscheiden selbst, wie sie auf die Musik reagieren.",
    selfOnly: true
  },
  {
    slug: "instrument-beschwoeren",
    sourceId: "ZT09-5",
    name: "Instrument beschwören",
    section: "takt",
    art: "toene/to38",
    actions: "A+B",
    role: "Instrument",
    summary: "Ruft ein tragbares Musikinstrument",
    range: "Selbst · in deine Hände oder vor deine Füße",
    duration: "1 Minute je Stufe",
    requirements: "Nenne das Instrument und vollende die Beschwörung innerhalb einer Runde.",
    effect: "Ein gewöhnliches Musikinstrument deiner Wahl erscheint. Du entscheidest, ob du es in den Händen hältst oder ob es zu deinen Füßen liegt. Nur du kannst es spielen.",
    limits: "Du musst es mit beiden Händen tragen können. Der Zauber vermittelt dir keine musikalischen Fertigkeiten.",
    manualResolution: "Wähle etwa Laute, Flöte oder Trommel. Für die Qualität des Vortrags zählt dein eigenes Können. Bei Ablauf verschwindet das Instrument.",
    selfOnly: true
  },
  {
    slug: "boshafter-spott",
    sourceId: "ZT09-6",
    name: "Boshafter Spott",
    section: "stimme",
    art: "schwarze-magie/sm29",
    actions: "A+B",
    role: "Spott",
    summary: "1W6 psychisch und Nachteil beim nächsten Angriff",
    range: "18 m · ein Wesen, das du siehst oder hörst",
    duration: "Bis zum Ende des nächsten Zuges des Ziels",
    requirements: "Sprich einen Spottvers gegen das Ziel.",
    effect: "Misslingt dem Ziel die Weisheitsrettung, erleidet es 1W6 psychischen Schaden. Es hat Nachteil auf seinen nächsten Angriffswurf während der Wirkungsdauer.",
    limits: "Bei erfolgreicher Rettung verpufft der Spott. Der Nachteil betrifft nur einen Angriffswurf.",
    manualResolution: "Bei misslungener Rettung verbucht der Kampf den Schaden und den Nachteil. Der Nachteil verfällt nach dem ersten Angriffswurf oder am Ende des nächsten eigenen Beitrags des Ziels.",
    resolutionType: "saving-throw",
    saveAttribute: "wisdom",
    halfDamageOnSave: false,
    damage: [
      {
        formula: "1d6",
        damageType: "Psychisch"
      }
    ],
    effects: [
      {
        type: "apply-condition",
        on: "save-failure",
        target: "target",
        condition: {
          id: "boshafter-spott",
          name: "Boshafter Spott",
          kind: "debuff",
          description: "Nachteil auf den nächsten Angriffswurf bis zum Ende des nächsten eigenen Beitrags.",
          conditionalMechanics: {
            attackRollMode: "disadvantage"
          },
          usage: {
            scope: "attack",
            remaining: 1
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
    slug: "thaumaturgie",
    sourceId: "ZT09-7",
    name: "Thaumaturgie",
    section: "stimme",
    art: "toene/to06",
    actions: "B",
    role: "Kundgebung",
    summary: "Verstärkte Stimme oder ein kleines Wunder",
    range: "9 m · je nach Wirkung du selbst oder ein Ort",
    duration: "Sofort oder 1 Minute",
    requirements: "Sprich die Formel hörbar.",
    effect: "Wähle eine Wirkung. Eine Minute lang kannst du deine Stimme bis zur dreifachen Lautstärke verstärken, deine Augen verändern, Flammen beeinflussen oder den Boden leicht beben lassen. Alternativ erzeugst du ein einzelnes Geräusch oder schlägst eine unverschlossene Tür oder ein Fenster auf oder zu.",
    limits: "Das Beben ist harmlos. Nur die verstärkte Stimme gibt dir Vorteil auf Charismaproben zum Einschüchtern.",
    manualResolution: "Pro Anwendung wählst du einen Effekt. Bis zu drei der einminütigen Wirkungen können gleichzeitig bestehen."
  }
];
