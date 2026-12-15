export const spells = [
  {
    "section": "resonanz",
    "sourceId": "TO33",
    "slug": "glaeserne-note",
    "name": "Gläserne Note",
    "level": 0,
    "actions": "B",
    "role": "Resonanz",
    "summary": "Ein Trinkglas als stillen Wachposten verwenden",
    "effect": "Tippe den Rand eines Glases an und merke dir seinen Ton. Sobald jemand das Glas anhebt oder etwas hineingießt, hörst du den Ton wieder, selbst im Lärm eines Festsaals. So kannst du deinen Becher stehen lassen und erfährst, ob er in deiner Abwesenheit angerührt wurde.",
    "limits": "Der Ton verrät weder die Person noch den Inhalt. Auch der Mundschenk löst ihn aus. Du kannst nur ein Glas zugleich im Ohr behalten.",
    "range": "Berührung, danach bis 12 m",
    "duration": "Bis zum ersten Ton, höchstens zehn Minuten.",
    "requirements": "Ein frei stehendes Trinkglas mit unversehrtem Rand.",
    "manualResolution": "Merke dir das Glas. Melde der wirkenden Person den ersten Eingriff vertraulich. Bei Verlassen der Reichweite erlischt die Bindung.",
    "forms": []
  },
  {
    "section": "resonanz",
    "sourceId": "TO34",
    "slug": "sirrender-zahn",
    "name": "Sirrender Zahn",
    "level": 1,
    "actions": "A",
    "role": "Schaden",
    "summary": "2W4 Donner",
    "effect": "Ein kurzer hoher Pfiff pflanzt sich durch die Knochen fort. Ein gelungener Zauberangriff verursacht 2W4 Donnerschaden.",
    "limits": "Ein verfehlter Ton verklingt. Ohne zusammenhängenden Schallweg bleibt das Ziel unbehelligt. Keine Taubheit.",
    "range": "9 m, ein Wesen",
    "duration": "Sofort.",
    "requirements": "Einen hörbaren Pfiff und freie Wirkungslinie.",
    "manualResolution": "",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "2d4",
        "damageType": "Donner"
      }
    ],
    "forms": [
      {
        "level": 2,
        "actions": "A+R",
        "changes": "Die Schwingung verursacht 3W4",
        "summary": "3W4 Donner",
        "damage": [
          {
            "formula": "3d4",
            "damageType": "Donner"
          }
        ]
      },
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Die Schwingung verursacht 4W4",
        "summary": "4W4 Donner",
        "damage": [
          {
            "formula": "4d4",
            "damageType": "Donner"
          }
        ]
      }
    ]
  },
  {
    "section": "resonanz",
    "sourceId": "TO35",
    "slug": "saitenriss",
    "name": "Saitenriss",
    "level": 2,
    "actions": "R+B",
    "role": "Schaden",
    "summary": "2W6 Donner",
    "effect": "Die eigene Saite reißt im Gleichklang mit einem fremden magischen Gesang. Ein Treffer gegen den Sänger verursacht 2W6 Donnerschaden.",
    "limits": "Kein automatischer Abbruch des Liedes. Gewöhnliche Konzentrationsregeln gelten. Bei Fehlschlag ist die Saite trotzdem verbraucht.",
    "range": "12 m, eine hörbare Quelle",
    "duration": "Sofort.",
    "requirements": "Ein bespanntes Instrument und Sicht auf den Sänger.",
    "manualResolution": "Dem Gesang einmalig zuordnen und die verbrauchte Saite vermerken.",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "2d6",
        "damageType": "Donner"
      }
    ],
    "trigger": "Ein anderes Wesen beginnt ein hörbares magisches Lied.",
    "forms": []
  },
  {
    "section": "resonanz",
    "sourceId": "TO36",
    "slug": "sprung-in-der-schale",
    "name": "Sprung in der Schale",
    "level": 2,
    "actions": "A+R",
    "role": "Resonanz",
    "summary": "Den Boden eines Gefäßes aus der Ferne lösen",
    "effect": "Singe den Ton eines dünnwandigen Gefäßes aus Glas oder Ton. Der Boden löst sich sauber und der Inhalt läuft am Standort aus. So kannst du etwa den Wasserstand einer Wasseruhr verändern oder ein Tintenfass über einem Schriftstück auslaufen lassen.",
    "limits": "Nur frei stehende, unverzauberte Gefäße. Eine Hand am Gefäß dämpft den Ton vor dem Bruch. Es werden keine Splitter umhergeschleudert.",
    "range": "6 m, ein Gefäß bis 1 l",
    "duration": "Sofort.",
    "requirements": "Gefäß und Material sehen und den Ton ungestört halten.",
    "manualResolution": "Die Beschaffenheit vor dem Wirken prüfen. Inhalt nur am Standort auslaufen lassen.",
    "forms": [
      {
        "level": 4,
        "actions": "A+R",
        "changes": "Das Gefäß darf bis zu 5 l fassen",
        "summary": "Ein Gefäß bis 5 l",
        "range": "6 m, ein Gefäß bis 5 l"
      }
    ]
  },
  {
    "section": "resonanz",
    "sourceId": "TO37",
    "slug": "zersungener-kreis",
    "name": "Zersungener Kreis",
    "level": 4,
    "actions": "A+R+B",
    "role": "Resonanz",
    "summary": "Einen Schutzkreis aus der Ferne öffnen",
    "effect": "Richte einen scharfen Triller auf eine Stelle des Kreises. Auf einer Handbreit springen Kreide und getrocknete Tinte ab, Salz und Sand weichen auseinander. Die entstandene Lücke unterbricht einen Kreis bis Grad 3, dessen Schutz eine lückenlose Linie verlangt.",
    "limits": "In Stein geritzte, ins Metall geschlagene und unter Glas versiegelte Zeichen bleiben bestehen. Was beim Öffnen eines Bannkreises frei wird, untersteht dir nicht.",
    "range": "9 m, ein gezeichneter Kreis",
    "duration": "Sofort.",
    "requirements": "Die Stelle sehen, an der du den Kreis öffnen willst. Der Schall muss sie erreichen.",
    "manualResolution": "Prüfe Grad und Bindung des Kreises. Ein unterbrochener Schutz lässt die Lücke offen, bis jemand die Linie nachzieht. Für eine erloschene Bindung gilt die ursprüngliche Regel zum erneuten Wirken.",
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "changes": "Der Triller erreicht Schutzkreise bis Grad 5",
        "summary": "Einen Kreis bis Grad 5 öffnen",
        "effect": "Eine Handbreit Kreide oder getrocknete Tinte springt ab, Salz und Sand weichen auseinander. Die Lücke unterbricht einen Kreis bis Grad 5, dessen Schutz eine lückenlose Linie verlangt."
      }
    ]
  },
  {
    "section": "resonanz",
    "sourceId": "TO38",
    "slug": "berstender-akkord",
    "name": "Berstender Akkord",
    "level": 5,
    "actions": "A+S",
    "role": "Schaden",
    "summary": "5W6 Donner je Ziel",
    "effect": "Zwei gegenläufige Töne treffen sich am gewählten Punkt und schlagen mit je 5W6 Donnerschaden auf die bezeichneten Ziele zurück.",
    "limits": "Eine gelungene Konstitutionsrettung halbiert. Kein Versatz, keine anhaltende Dämpfung und kein Folgeschaden.",
    "range": "12 m, bis zu drei Wesen in 3 m Radius",
    "duration": "Sofort.",
    "requirements": "Zwei hörbare Töne und freier Schallweg.",
    "manualResolution": "",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "maximumTargets": 3,
    "damage": [
      {
        "formula": "5d6",
        "damageType": "Donner"
      }
    ],
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "changes": "Die Töne verursachen je 6W6",
        "summary": "6W6 Donner je Ziel",
        "damage": [
          {
            "formula": "6d6",
            "damageType": "Donner"
          }
        ]
      }
    ]
  },
  {
    "section": "resonanz",
    "sourceId": "TO39",
    "slug": "klage-des-erzes",
    "name": "Klage des Erzes",
    "level": 7,
    "actions": "A+S+R",
    "role": "Schaden",
    "summary": "7W8 Donner",
    "effect": "Der Ruf wandert durch einen zusammenhängenden metallenen Boden. Das gewählte Wesen am anderen Ende nimmt 7W8 Donnerschaden.",
    "limits": "Eine gelungene Konstitutionsrettung halbiert. Die Wirkung endet an einer unterbrochenen Fläche. Kein Übergang auf Umstehende.",
    "range": "15 m, ein Wesen auf Metall",
    "duration": "Sofort.",
    "requirements": "An beiden Enden unmittelbarer Bodenkontakt mit derselben Metallfläche.",
    "manualResolution": "Den durchgängigen Weg bis zum Ziel vorab feststellen.",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "damage": [
      {
        "formula": "7d8",
        "damageType": "Donner"
      }
    ],
    "forms": []
  },
  {
    "section": "resonanz",
    "sourceId": "TO40",
    "slug": "der-tiefe-schlussakkord",
    "name": "Der tiefe Schlussakkord",
    "level": 10,
    "actions": "A+S+R",
    "role": "Schaden",
    "summary": "10W6 Donner je gewähltem Ziel",
    "effect": "Mit dem ersten Ton stimmst du den Boden auf bis zu fünf sichtbare Wesen im Kreis ein. Beim nächsten eigenen Beitrag trifft der Grundton nur die benannten Wesen, die noch im Kreis stehen. Sie erleiden je 10W6 Donnerschaden. Andere Anwesende hören bloß ein tiefes Summen.",
    "limits": "Eine erfolgreiche Konstitutionsrettung halbiert. Wer das Gebiet verlassen hat, ist nicht betroffen. Kein Einsturz. Magische Stille am Ursprung unterbricht die Vorbereitung.",
    "range": "18 m, bis zu fünf Wesen in 5 m Radius",
    "duration": "Entladung im zweiten eigenen Beitrag.",
    "requirements": "Ein gestimmtes Instrument und freier Schallweg während beider Beiträge.",
    "manualResolution": "Mittelpunkt und Namen im ersten Beitrag festlegen. Im zweiten nur die verbliebenen Ziele auswerten. Kein Austausch der Ziele.",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "maximumTargets": 5,
    "concentration": true,
    "damage": [
      {
        "formula": "10d6",
        "damageType": "Donner"
      }
    ],
    "channelComments": 2,
    "forms": []
  }
];
