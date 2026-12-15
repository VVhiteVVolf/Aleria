export const spells = [
  {
    "section": "geraet",
    "sourceId": "BE09",
    "slug": "bettlerlicht",
    "name": "Bettlerlicht",
    "level": 0,
    "actions": "B",
    "role": "Gerät",
    "summary": "Einen Arbeitsplatz freihändig beleuchten",
    "effect": "Eine kleine Laterne folgt der ausgestreckten Hand. Tippt man von unten gegen ihren Boden, bleibt sie an dieser Stelle schweben. Im Umkreis von 3 m spendet sie genug Licht, um eine Karte zu lesen oder einen Verband anzulegen.",
    "limits": "Ein zweites Antippen löst die Laterne aus ihrem Halt. Sie gibt keine Wärme ab und erlischt, sobald sich ihr Besitzer mehr als 2 m entfernt.",
    "range": "2 m um die wirkende Person",
    "duration": "Zehn Minuten.",
    "requirements": "Ein leerer Lampendocht.",
    "manualResolution": "Die Laterne am gewählten Punkt oder bei der führenden Hand verorten. Ihr Licht fällt auch anderen auf.",
    "forms": []
  },
  {
    "section": "geraet",
    "sourceId": "BE10",
    "slug": "haken-aus-mondglas",
    "name": "Haken aus Mondglas",
    "level": 1,
    "actions": "A",
    "role": "Gerät",
    "summary": "Ein Halt für ein Seil",
    "effect": "Ein gläserner Haken fasst das lose Ende des Seils in der Hand des Beschwörers und trägt es hinauf zu einer sichtbaren Kante. Dort hakt er sich fest und trägt bis zu 100 kg.",
    "limits": "Der Untergrund bleibt unverändert. Eine Überlast lässt den Haken sofort zerspringen.",
    "range": "6 m, eine sichtbare Kante",
    "duration": "Drei eigene Beiträge.",
    "requirements": "Ein eigenes Seilende in der Hand.",
    "manualResolution": "Die Länge des Seils, die Tragfähigkeit der Kante und die verbleibenden Beiträge vor dem Aufstieg prüfen.",
    "concentration": true,
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Der Haken hält zehn eigene Beiträge",
        "summary": "Zehn Beiträge Halt",
        "duration": "Zehn eigene Beiträge."
      }
    ]
  },
  {
    "section": "geraet",
    "sourceId": "BE11",
    "slug": "wunschschluessel",
    "name": "Wunschschlüssel",
    "level": 2,
    "actions": "A+R",
    "role": "Gerät",
    "summary": "Einen Schlüssel für einen einzigen Schließvorgang verleihen",
    "effect": "Ein kalter Zwilling des Schlüssels fällt in die offene Hand eines sichtbaren Gefährten. Dieser kann damit ein passendes Schloss einmal öffnen oder verschließen. Ein Gitter zwischen den beiden hindert den Ruf nicht.",
    "limits": "Die Kopie zerfließt nach dem Schließvorgang oder wenn sie die Hand wechselt. Magische Berechtigungen bleiben am Original. Eine versiegelte Schwelle hält den Ruf auf.",
    "range": "9 m, eine sichtbare und einwilligende Person",
    "duration": "Eine Minute.",
    "requirements": "Den Schlüssel mit Einwilligung des Besitzers in der Hand halten. Die empfangende Hand muss sichtbar sein.",
    "manualResolution": "Vorlage und Schloss abgleichen. Der Besitzer behält das Original, die Kopie wird nach Gebrauch gestrichen.",
    "forms": []
  },
  {
    "section": "geraet",
    "sourceId": "BE12",
    "slug": "der-leere-becher",
    "name": "Der leere Becher",
    "level": 2,
    "actions": "A",
    "role": "Gerät",
    "summary": "Eine Flüssigkeitsprobe aus der Ferne holen",
    "effect": "Ein Schälchen aus milchigem Glas schöpft an der bezeichneten Stelle bis zu einem halben Liter aus einem offenen Gefäß oder Gewässer. Auf Wunsch fängt es stattdessen Tropfen auf. Auf Zuruf kehrt es in die ausgestreckte Hand zurück.",
    "limits": "Nur eine Füllung. Das Schälchen reinigt die Flüssigkeit nicht. Sein Inhalt fällt beim Vergehen zu Boden.",
    "range": "6 m, eine sichtbare Flüssigkeit oder Tropfstelle",
    "duration": "Zehn Minuten.",
    "requirements": "Freier Rückweg und eine offene Hand.",
    "manualResolution": "Quelle und Menge festhalten. Vor Ablauf kann der Inhalt in ein eigenes Gefäß umgefüllt werden.",
    "forms": [
      {
        "level": 4,
        "actions": "A",
        "changes": "Das Schälchen fasst bis zu zwei Liter",
        "summary": "Bis zu zwei Liter schöpfen",
        "effect": "Ein Schälchen aus milchigem Glas schöpft an der bezeichneten Stelle bis zu zwei Liter aus einem offenen Gefäß oder Gewässer. Auf Wunsch fängt es stattdessen Tropfen auf. Auf Zuruf kehrt es in die ausgestreckte Hand zurück."
      }
    ]
  },
  {
    "section": "geraet",
    "sourceId": "BE13",
    "slug": "spindel-ohne-ende",
    "name": "Spindel ohne Ende",
    "level": 3,
    "actions": "A+R",
    "role": "Gerät",
    "summary": "Einen Rückweg für Nachzügler auslegen",
    "effect": "Vom Ausgangspunkt her rollt die Spindel hinter ihrem Träger einen silbernen Faden ab. An jeder Weggabelung knüpft sie einen Knoten. Wer ihn anfasst, fühlt den Zug zum Ausgang. In Gegenrichtung lässt sich der Gruppe folgen, selbst durch dichten Nebel.",
    "limits": "Der Faden reicht 600 m weit. Ist er ausgesponnen, bleibt die Spindel am Ende der Spur liegen. Der Faden trägt kein Gewicht. Jeder kann ihn sehen und durchtrennen.",
    "range": "Selbst, eine Spindel",
    "duration": "Zwei Stunden.",
    "requirements": "Ein Fadenrest vom Ausgangspunkt.",
    "manualResolution": "Den Ausgang und den Weg bis zum letzten Knoten festhalten. Hinter einer Schnittstelle fehlt der Zug zum Ausgang, die Spur selbst bleibt sichtbar.",
    "forms": []
  },
  {
    "section": "geraet",
    "sourceId": "BE14",
    "slug": "atlasfalt",
    "name": "Atlasfalt",
    "level": 4,
    "actions": "A+R",
    "role": "Gerät",
    "summary": "Ein tragbares Geländemodell",
    "effect": "Ein Faltbuch erhebt die sichtbare Landschaft als Relief aus seinen Seiten. Zieht man eine Fingerspitze über einen Weg, geben Kerben am Buchrand die Länge des Weges und den Höhenunterschied zwischen Anfang und Ende in Metern an.",
    "limits": "Das Relief zeigt die Oberfläche im Augenblick des Rufs. Verdecktes bleibt glatt. Führt der Finger über eine solche Lücke, verschwinden die Kerben.",
    "range": "Sicht bis 120 m",
    "duration": "Eine Stunde.",
    "requirements": "Erhöhter Standpunkt und zwei freie Hände.",
    "manualResolution": "Die sichtbaren Wegstücke einzeln vermessen. Die Spielleitung nennt nach der Karte die Länge und den Höhenunterschied, bei grober Karte als Schätzung.",
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "changes": "Sichtbare Formen werden bis 300 m erfasst",
        "summary": "Relief bis 300 m",
        "range": "Sicht bis 300 m"
      }
    ]
  },
  {
    "section": "geraet",
    "sourceId": "BE15",
    "slug": "bruecke-aus-bein",
    "name": "Brücke aus Bein",
    "level": 5,
    "actions": "A+S",
    "role": "Gerät",
    "summary": "Ein Steg über 9 m",
    "effect": "Helle Bögen aus geschnitztem Bein legen einen 1 m breiten Steg zwischen die bis zu 9 m entfernten Ufer. Bis zu zwei Personen können zugleich hinübergehen.",
    "limits": "Kein Halt im freien Raum. Bei Konzentrationsverlust knackt der Steg und schwindet am Ende des laufenden Beitrags.",
    "range": "12 m, zwei feste Ufer",
    "duration": "Fünf eigene Beiträge.",
    "requirements": "Beide Auflagen sehen und eine Knochenscheibe brechen.",
    "manualResolution": "Belegung festhalten und das Knacken hörbar ankündigen.",
    "concentration": true,
    "forms": [
      {
        "level": 7,
        "actions": "A+S",
        "changes": "Die freie Spannweite wächst auf 12 m",
        "summary": "Steg über 12 m",
        "effect": "Helle Bögen aus geschnitztem Bein legen einen 1 m breiten Steg zwischen die bis zu 12 m entfernten Ufer. Bis zu zwei Personen können zugleich hinübergehen."
      }
    ]
  },
  {
    "section": "geraet",
    "sourceId": "BE16",
    "slug": "der-wandernde-turm",
    "name": "Der wandernde Turm",
    "level": 8,
    "actions": "A+S+B",
    "role": "Gerät",
    "summary": "Einen Wachturm mit Zuflucht und Wegfeuer rufen",
    "effect": "Ein dunkler Holzturm setzt seine Wanderschaft aus. Hinter seiner Tür finden zwölf Reisende mit Gepäck trockenen Unterschlupf. Vier können auf die 18 m hohe Plattform steigen. Dort brennt ein blaues Wegfeuer. Bis zu vier vor dem Ruf benannte Reisende sehen es auf 5 km selbst durch Nebel und Schneetreiben.",
    "limits": "Fels und Gemäuer verdecken das Feuer. Bei klarer Sicht ist es für alle sichtbar. Der Turm bleibt ortsfest und lässt sich wie ein gewöhnlicher Holzturm betreten. Eine Minute vor dem Verschwinden läutet die Glocke. Ein Bann beendet den Ruf sofort.",
    "range": "9 m, freie Bodenfläche von 4 × 4 m",
    "duration": "Eine Stunde.",
    "requirements": "Ebener Grund unter freiem Himmel, ein Turmmodell und vier gekennzeichnete Eckpunkte.",
    "manualResolution": "Standort und die Namen der Gesuchten festlegen. Das Feuer weist die Richtung. Den Abstieg von der Plattform nach dem Glockenzeichen ausspielen.",
    "ritual": "Viertelstündiger Rundgang um den künftigen Fuß des Turms.",
    "forms": []
  }
];
