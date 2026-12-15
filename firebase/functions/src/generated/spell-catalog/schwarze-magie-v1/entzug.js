export const spells = [
  {
    "section": "entzug",
    "sourceId": "SM17",
    "slug": "bitterer-kuss",
    "name": "Bitterer Kuss",
    "level": 0,
    "actions": "B",
    "role": "Schaden",
    "summary": "1W4 Nekrotisch",
    "effect": "Ein schwarzer Lippenabdruck glimmt auf der Handfläche. Ein gelungener Zauberangriff verursacht 1W4 nekrotischen Schaden.",
    "limits": "Kein Schaden bei Fehlschlag. Die entzogene Kraft verfliegt.",
    "range": "Berührung, ein lebendes Wesen",
    "duration": "Sofort.",
    "requirements": "Eine freie Hand und Berührungsreichweite.",
    "manualResolution": "",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "1d4",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": []
  },
  {
    "section": "entzug",
    "sourceId": "SM18",
    "slug": "aderlass-der-nacht",
    "name": "Aderlass der Nacht",
    "level": 1,
    "actions": "A",
    "role": "Schaden",
    "summary": "2W6 Nekrotisch",
    "effect": "Ein dunkler Faden spannt sich zwischen zwei Herzschlägen. Bei einem Treffer verursacht er 2W6 nekrotischen Schaden.",
    "limits": "Ein Fehlschlag trennt den Faden wirkungslos. Keine Blutung und keine Heilung.",
    "range": "12 m, ein lebendes Wesen",
    "duration": "Sofort.",
    "requirements": "Sicht und freie Wirkungslinie.",
    "manualResolution": "",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "2d6",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": [
      {
        "level": 2,
        "actions": "A+R",
        "changes": "Der Faden verursacht 3W6 Schaden",
        "summary": "3W6 Nekrotisch",
        "damage": [
          {
            "formula": "3d6",
            "damageType": "Nekrotisch"
          }
        ]
      },
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Der Faden verursacht 4W6 Schaden",
        "summary": "4W6 Nekrotisch",
        "damage": [
          {
            "formula": "4d6",
            "damageType": "Nekrotisch"
          }
        ]
      }
    ]
  },
  {
    "section": "entzug",
    "sourceId": "SM19",
    "slug": "durstige-hand",
    "name": "Durstige Hand",
    "level": 2,
    "actions": "A+R",
    "role": "Entzug",
    "summary": "2W6 Nekrotisch und bis zu 3 TP zurück",
    "effect": "Gelingt der Zauberangriff, verursacht die Hand 2W6 nekrotischen Schaden. Die wirkende Person erhält die Hälfte der tatsächlich verlorenen regulären TP abgerundet zurück, höchstens 3 TP.",
    "limits": "Nur im Kampf mit einem feindlichen Wesen, einmal pro Gegner und Szene. Ohne Treffer keine Heilung. Temporäre TP zählen nicht.",
    "range": "Berührung, ein lebender Gegner",
    "duration": "Sofort.",
    "requirements": "Eine leere Hand und direkter Kontakt.",
    "manualResolution": "Nach dem Schadenseintrag die regulären TP vergleichen. Heilung auf fehlende TP begrenzen und einmal von Hand eintragen.",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "2d6",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": [
      {
        "level": 4,
        "actions": "A+R+B",
        "changes": "Der Angriff verursacht 4W6, der Rückfluss bleibt auf 3 TP beschränkt",
        "summary": "4W6 Nekrotisch und bis zu 3 TP zurück",
        "damage": [
          {
            "formula": "4d6",
            "damageType": "Nekrotisch"
          }
        ]
      }
    ]
  },
  {
    "section": "entzug",
    "sourceId": "SM20",
    "slug": "kelch-der-schmerzen",
    "name": "Kelch der Schmerzen",
    "level": 3,
    "actions": "R+B",
    "role": "Vergeltung",
    "summary": "3W6 Nekrotisch beim Gegenschlag",
    "effect": "Ein gläserner Kelch läuft über. Hat die wirkende Person durch den gewählten Angreifer gerade reguläre TP verloren, trifft ihn ein Rückstoß für 3W6 nekrotischen Schaden.",
    "limits": "Eine gelungene Konstitutionsrettung halbiert. Keine Vergeltung auf Vergeltung und keine Rücknahme des ersten Treffers.",
    "range": "9 m, ein sichtbarer lebender Angreifer",
    "duration": "Sofort.",
    "requirements": "Der ursprüngliche Schaden muss bestätigt sein.",
    "manualResolution": "Den Gegenschlag dem auslösenden Treffer einmalig zuordnen.",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "damage": [
      {
        "formula": "3d6",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "trigger": "Nach dem ersten Verlust regulärer TP durch einen direkten Angriff in diesem Beitrag.",
    "forms": []
  },
  {
    "section": "entzug",
    "sourceId": "SM21",
    "slug": "hunger-der-schatten",
    "name": "Hunger der Schatten",
    "level": 4,
    "actions": "A+R+B",
    "role": "Schaden",
    "summary": "4W6 Nekrotisch je Ziel",
    "effect": "Eine Pfütze aus Lichtlosigkeit greift nach den Schatten der gewählten Wesen und verursacht je 4W6 nekrotischen Schaden.",
    "limits": "Eine gelungene Konstitutionsrettung halbiert den jeweiligen Schaden. Bei völliger Dunkelheit fehlen die Schatten.",
    "range": "12 m, bis zu drei lebende Wesen in 3 m Radius",
    "duration": "Sofort.",
    "requirements": "Die Schatten müssen auf derselben Fläche liegen.",
    "manualResolution": "Vor der Auswertung gemeinsame Fläche und erkennbare Schatten prüfen.",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "maximumTargets": 3,
    "damage": [
      {
        "formula": "4d6",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": [
      {
        "level": 5,
        "actions": "A+S",
        "changes": "Jedes Ziel erleidet 5W6 vor seiner Rettung",
        "summary": "5W6 Nekrotisch je Ziel",
        "damage": [
          {
            "formula": "5d6",
            "damageType": "Nekrotisch"
          }
        ]
      }
    ]
  },
  {
    "section": "entzug",
    "sourceId": "SM22",
    "slug": "blutsaugerkranz",
    "name": "Blutsaugerkranz",
    "level": 5,
    "actions": "A+S",
    "role": "Entzug",
    "summary": "5W6 Nekrotisch und bis zu 6 Schutz",
    "effect": "Ein Kranz dunkler Dornen schließt sich um den Schatten des Ziels. Ein Treffer verursacht 5W6 nekrotischen Schaden. Bis zu 6 verlorene reguläre TP werden zu gleich viel Schutz gegen den nächsten Treffer auf die wirkende Person.",
    "limits": "Kein Schutz bei Fehlschlag. Nur ein Kranz zugleich. Überschuss verfällt nach dem Treffer.",
    "range": "9 m, ein lebender Gegner",
    "duration": "Schaden sofort, Schutz bis zum nächsten eigenen Beitrag.",
    "requirements": "Den Gegner und seinen Schatten sehen.",
    "manualResolution": "Verlorene reguläre TP bestimmen. Schutz einmal nach Abwehr vom folgenden Treffer abziehen, mindestens bis 0.",
    "resolutionType": "spell-attack",
    "damage": [
      {
        "formula": "5d6",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": []
  },
  {
    "section": "entzug",
    "sourceId": "SM23",
    "slug": "die-duerre-quelle",
    "name": "Die dürre Quelle",
    "level": 7,
    "actions": "A+S+R",
    "role": "Schaden",
    "summary": "7W8 Nekrotisch",
    "effect": "Ein Brunnenrand aus Salz zeichnet sich unter dem Ziel ab. Ein einziger trockener Windstoß zehrt an seiner Kraft und verursacht 7W8 nekrotischen Schaden.",
    "limits": "Bei erfolgreicher Konstitutionsrettung halber Schaden. Keine bleibende Senkung von Attributen oder TP-Maximum.",
    "range": "18 m, ein lebendes Wesen",
    "duration": "Sofort.",
    "requirements": "Freie Wirkungslinie und ein Körnchen Salz.",
    "manualResolution": "",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "damage": [
      {
        "formula": "7d8",
        "damageType": "Nekrotisch"
      }
    ],
    "targetPolicy": "living",
    "forms": [
      {
        "level": 9,
        "actions": "A+S+R",
        "changes": "Der Windstoß verursacht 9W8 Schaden",
        "summary": "9W8 Nekrotisch",
        "damage": [
          {
            "formula": "9d8",
            "damageType": "Nekrotisch"
          }
        ]
      }
    ]
  },
  {
    "section": "entzug",
    "sourceId": "SM24",
    "slug": "abendmahl-der-leere",
    "name": "Abendmahl der Leere",
    "level": 10,
    "actions": "A+S+R",
    "role": "Entzug",
    "summary": "9W6 Nekrotisch je Ziel",
    "effect": "Ein langer Tisch aus Schatten wird sichtbar. Die wirkende Person bestimmt nach dem Vorbereitungsbeitrag bis zu fünf noch auf der gewählten Fläche stehende Gegner. Jeder erleidet 9W6 nekrotischen Schaden. Für jeden Gegner mit verlorenen regulären TP erhält die wirkende Person 2 TP zurück.",
    "limits": "Eine gelungene Konstitutionsrettung halbiert den Schaden. Insgesamt höchstens 10 TP Heilung. Kein Überheilen und keine zweite Ernte in derselben Szene.",
    "range": "18 m, bis zu fünf lebende Gegner in 5 m Radius",
    "duration": "Schaden im zweiten eigenen Beitrag.",
    "requirements": "Leerer Teller, sichtbares Zentrum und ungestörte Vorbereitung.",
    "manualResolution": "Im ersten Beitrag den Bereich ankündigen. Erst im zweiten Beitrag Schaden auswerten. Nach Bestätigung aller Treffer eine gemeinsame Heilung bis zum TP-Maximum eintragen.",
    "resolutionType": "saving-throw",
    "saveAttribute": "constitution",
    "maximumTargets": 5,
    "concentration": true,
    "damage": [
      {
        "formula": "9d6",
        "damageType": "Nekrotisch"
      }
    ],
    "channelComments": 2,
    "targetPolicy": "living",
    "forms": []
  }
];
