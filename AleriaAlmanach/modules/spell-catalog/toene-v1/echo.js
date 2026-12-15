export const spells = [
  {
    "section": "echo",
    "sourceId": "TO09",
    "slug": "tropfenklang",
    "name": "Tropfenklang",
    "level": 0,
    "actions": "B",
    "role": "Ortung",
    "summary": "Schachttiefe und Wasserstand ausloten",
    "effect": "Schnippe über den Rand eines Schachts. Du hörst, wie ein unsichtbarer Tropfen fällt. Für jeden Meter Tiefe klingt ein Schlag. Ein helles Platschen verrät Wasser, ein trockener Schlag festen Grund. So erfährst du im Dunkeln, ob dein Seil reicht.",
    "limits": "Das Echo endet an der ersten Fläche. Wie tief das Wasser ist oder ob ein morscher Boden dich trägt, bleibt offen.",
    "range": "Vom Rand einer Öffnung bis 12 m senkrecht hinab",
    "duration": "Sofort.",
    "requirements": "Über eine offene Kante schnippen.",
    "manualResolution": "Gib die Tiefe auf volle Meter aufgerundet und die Art des Aufpralls an. Bleibt der letzte Schlag aus, geht es tiefer als 12 m hinab.",
    "forms": []
  },
  {
    "section": "echo",
    "sourceId": "TO10",
    "slug": "antwort-der-wand",
    "name": "Antwort der Wand",
    "level": 1,
    "actions": "A",
    "role": "Ortung",
    "summary": "Einen Hohlraum aufspüren",
    "effect": "Ein Klopfen kehrt als Doppelton zurück, wenn bis 30 cm tief in der Wand ein mindestens faustgroßer Hohlraum liegt. Am Punkt direkt vor dem Hohlraum vibriert der Stein unter deinen Fingern. Dort kannst du nach einer Fuge suchen.",
    "limits": "Unregelmäßiger Schutt erzeugt unlesbare Antworten. Keine Kenntnis über Zugang, Inhalt oder Zweck.",
    "range": "Berührung, eine Wandfläche von 1 m²",
    "duration": "Ein Atemzug.",
    "requirements": "Die freie Hand an eine feste Wand legen.",
    "manualResolution": "Zeige die Stelle vor dem nächsten Hohlraum. Massiver Stein antwortet einfach, Schutt mit wirrem Nachhall.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Die Prüfung reicht 1 m tief in die Fläche",
        "summary": "Hohlräume bis 1 m Tiefe",
        "effect": "Ein Klopfen kehrt als Doppelton zurück, wenn bis 1 m tief in der Wand ein mindestens faustgroßer Hohlraum liegt. Am Punkt direkt vor dem Hohlraum vibriert der Stein unter deinen Fingern. Dort kannst du nach einer Fuge suchen."
      }
    ]
  },
  {
    "section": "echo",
    "sourceId": "TO11",
    "slug": "die-hohle-diele",
    "name": "Die hohle Diele",
    "level": 2,
    "actions": "A+R",
    "role": "Ortung",
    "summary": "Einen Weg hinter Wänden über die Dielen verfolgen",
    "effect": "Lege die Hand auf die Dielen und spüre den Schritten auf der anderen Seite der Wand nach. Du spürst den Weg eines einzelnen Fußgängers, seine Pausen und die Stelle, an der er den Boden verlässt. Das verrät etwa den Zugang zu einer verborgenen Treppe.",
    "limits": "Du erfährst weder, wer dort geht, noch was sich unter den Dielen befindet. Wo der Boden unterbrochen ist, endet die Spur. Im Gedränge vermischen sich die Schritte.",
    "range": "Selbst, 9 m über einen durchgehenden Boden",
    "duration": "Eine Minute.",
    "requirements": "Die Hand auf demselben Boden ruhen lassen.",
    "manualResolution": "Wähle eine hör- oder spürbare Schrittfolge. Zeichne ihren Verlauf auf dem Grundriss nach, solange sie in Reichweite bleibt. Wände auf diesem Boden stören die Ortung nicht.",
    "concentration": true,
    "forms": []
  },
  {
    "section": "echo",
    "sourceId": "TO12",
    "slug": "fussfall-im-dunkeln",
    "name": "Fußfall im Dunkeln",
    "level": 2,
    "actions": "R",
    "role": "Reaktive Ortung",
    "summary": "Eine hörbare Bewegung verorten",
    "effect": "Die Ferse beantwortet ein fremdes Auftreten mit einem kurzen Ton. Die wirkende Person erfährt den Ort dieses Schrittes auf etwa 1 m genau.",
    "limits": "Keine fortlaufende Verfolgung, keine Aufhebung von Unsichtbarkeit. Verkehrslärm kann den ersten Schritt verdecken.",
    "range": "9 m, ein hörbares Wesen",
    "duration": "Bis zum nächsten Schritt.",
    "requirements": "Den auslösenden Schritt tatsächlich gehört haben.",
    "manualResolution": "Die Stelle des Geräusches markieren, dann beim Weitergehen streichen.",
    "trigger": "Ein fremder Fuß setzt in Hörweite auf.",
    "forms": [
      {
        "level": 4,
        "actions": "R+B",
        "changes": "Ein Schritt in bis zu 18 m lässt sich einordnen",
        "summary": "Ortung bis 18 m",
        "range": "18 m, ein hörbares Wesen"
      }
    ]
  },
  {
    "section": "echo",
    "sourceId": "TO13",
    "slug": "gesang-der-tiefe",
    "name": "Gesang der Tiefe",
    "level": 3,
    "actions": "A+R",
    "role": "Ortung",
    "summary": "Eine Fahrrinne finden oder eine Furt prüfen",
    "effect": "Halte eine Muschel ins Wasser und singe hinein. Auf einer 30 m langen Linie gibt dir der Klang alle 5 m die Tiefe bis zum ersten festen Hindernis an. Wo der Ton abreißt, liegen mehr als 12 m Wasser. Du kannst die Linie quer durch den Fluss legen, um eine Furt zu prüfen, oder vor dem Bug nach Untiefen suchen.",
    "limits": "Das Echo unterscheidet einen versunkenen Karren nicht vom Grund. Strömung und Tragfähigkeit des Bodens musst du selbst beurteilen.",
    "range": "Berührung, 30 m lange Linie im Wasser",
    "duration": "Eine Minute.",
    "requirements": "Muschel und Hand im Wasser halten.",
    "manualResolution": "Nenne die sechs Tiefen und markiere, wo Kiel oder Füße auf Grund treffen würden. Die Linie bleibt nach der Wahl fest.",
    "concentration": true,
    "forms": [
      {
        "level": 5,
        "actions": "A+S",
        "changes": "Die Lotung reicht bis 30 m Tiefe",
        "summary": "Sechs Messpunkte bis 30 m Tiefe",
        "effect": "Halte eine Muschel ins Wasser und singe hinein. Auf einer 30 m langen Linie gibt dir der Klang alle 5 m die Tiefe bis zum ersten festen Hindernis an. Wo der Ton abreißt, liegen mehr als 30 m Wasser. Auch tief liegende Wracks heben sich so vom Grund ab."
      }
    ]
  },
  {
    "section": "echo",
    "sourceId": "TO14",
    "slug": "horchmuschel",
    "name": "Horchmuschel",
    "level": 4,
    "actions": "A+R",
    "role": "Ortung",
    "summary": "Ein Gespräch durch eine Wand mitverfolgen",
    "effect": "Drücke eine Muschel an die Wand und drehe sie, bis eine der Stimmen dahinter hervortritt. Du hörst sie, als säßest du neben ihr. Beim Verhör im Nachbarzimmer kannst du von der fragenden zur antwortenden Stimme wechseln, selbst wenn andere gleichzeitig reden.",
    "limits": "Du hörst immer nur eine Stimme. Eine zweite Wand, eine dicke Lage Wolle oder magische Stille sperrt den Klang. Du hörst die Worte in der gesprochenen Sprache.",
    "range": "Berührung, eine Wand bis 50 cm Dicke und Stimmen bis 6 m dahinter",
    "duration": "Fünf Minuten.",
    "requirements": "Eine hohle Muschel an die Wand legen und das Ohr daran halten.",
    "manualResolution": "Gib die Äußerungen der gewählten Person wörtlich wieder. Beim Wechsel geht der gerade gesprochene Satz der neuen Stimme verloren.",
    "concentration": true,
    "forms": []
  },
  {
    "section": "echo",
    "sourceId": "TO15",
    "slug": "blindenchor",
    "name": "Blindenchor",
    "level": 6,
    "actions": "A+S",
    "role": "Orientierung",
    "summary": "Eine Gruppe durch Rauch oder völlige Dunkelheit führen",
    "effect": "Bis zu vier Gefährten stimmen einen langsamen Wechselgesang an. Mit jedem Ton hören sie, wo Wände, Stufen und Abgründe liegen und an welcher Seite jemand vorbeigeht. Im Schritttempo gelangen sie selbst durch einen völlig dunklen Gang, ohne sich entlangtasten zu müssen.",
    "limits": "Der Chor ist weithin hörbar. Er verrät weder Gesichter noch Schrift, feine Drähte oder die genaue Lage eines Gegners. Für gezielte Angriffe gelten die üblichen Sichtbedingungen.",
    "range": "6 m um dich, bis zu vier Willige einschließlich deiner Person",
    "duration": "Zehn Minuten.",
    "requirements": "Jeder Beteiligte muss die anderen hören und ihnen summend antworten.",
    "manualResolution": "Beschreibe jeder Person den gangbaren Weg und grobe Bewegung im Umkreis von 6 m. Für gewöhnliche Wege entfällt die Orientierungsprobe wegen fehlender Sicht. Wer aussetzt, verliert den Sinn.",
    "maximumTargets": 4,
    "concentration": true,
    "forms": []
  },
  {
    "section": "echo",
    "sourceId": "TO16",
    "slug": "grundriss-aus-klang",
    "name": "Grundriss aus Klang",
    "level": 8,
    "actions": "A+S+B",
    "role": "Ortung",
    "summary": "Offene Räume in 60 m Umkreis vermessen",
    "effect": "Ein aufsteigender Dreiklang zeichnet Wände, größere Durchgänge und Treppen als zitternde Linien auf eine Tafel. Jede Linie folgt nur Wegen, die der Klang tatsächlich zurückgelegt hat.",
    "limits": "Geschlossene Türen, weiche Vorhänge und magische Stille bilden blinde Enden. Keine Personen oder Gegenstände. Der Gesang ist im Gebiet hörbar.",
    "range": "Selbst, zusammenhängende Räume bis 60 m Schallweg",
    "duration": "Zehn Minuten.",
    "requirements": "Eine Schiefertafel und ein Ort mit ungestörtem Nachhall.",
    "manualResolution": "Eine grobe Karte anhand des offenen Schallwegs zeichnen. Nach Ablauf verschwinden die Linien.",
    "ritual": "Zehn Minuten lang die Tafel am gleichen Ort anschlagen.",
    "forms": [
      {
        "level": 10,
        "actions": "A+S+B",
        "changes": "Der Schallweg darf 120 m lang sein",
        "summary": "Offene Räume bis 120 m",
        "range": "Selbst, zusammenhängende Räume bis 120 m Schallweg"
      }
    ]
  }
];
