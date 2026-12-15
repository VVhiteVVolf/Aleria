export const suche = [
  {
    "section": "suche",
    "sourceId": "ER09",
    "slug": "das-verlorene-paar",
    "name": "Das verlorene Paar",
    "level": 0,
    "actions": "A",
    "role": "Ortung",
    "summary": "Das verlorene Gegenstück aufspüren",
    "range": "Selbst · 3 m Radius",
    "duration": "Sofort.",
    "requirements": "Einen Gegenstand aus einem zusammengehörenden Paar in der Hand halten.",
    "effect": "Der Handschuh zieht dich sanft zum zweiten aus demselben Paar. Ebenso weist dir die eine Hälfte einer zerbrochenen Münze den Weg zu dem Stück, dessen Bruchkante genau an ihre passt.",
    "limits": "Nur ein wirkliches Paar oder ein in zwei Hälften zerbrochener Gegenstand. Getragene und hinter einer verschlossenen Tür liegende Gegenstücke antworten nicht.",
    "manualResolution": "Zeige, auf welche Kiste, welches Regal oder welche Stelle am Boden der Zug weist. Ein bloß ähnliches Stück bleibt ohne Wirkung.",
    "forms": [
      {
        "level": 2,
        "actions": "A+R",
        "summary": "Das verlorene Gegenstück im Umkreis von 9 m finden",
        "changes": "Der Suchradius steigt auf 9 m",
        "range": "Selbst · 9 m Radius"
      }
    ]
  },
  {
    "section": "suche",
    "sourceId": "ER10",
    "slug": "schluesselblick",
    "name": "Schlüsselblick",
    "level": 1,
    "actions": "A",
    "role": "Ortung",
    "summary": "Einen losen Schlüssel in der Nähe finden",
    "range": "Selbst · 6 m Radius",
    "duration": "Sofort.",
    "requirements": "Die Hand wie um einen Schlüssel schließen.",
    "effect": "Ein kühler Strich in deiner Handfläche weist zum nächsten losen Schlüssel aus Metall. Berührst du beim Wirken ein Schloss, weist er nur zu einem Schlüssel, der zu diesem Schloss passt.",
    "limits": "Getragene Schlüssel sind ausgenommen. Mehr als eine Lage Holz, Metall oder Stein zwischen dir und dem Schlüssel unterbricht das Zeichen. Ein festsitzendes Schloss bleibt festsitzend.",
    "manualResolution": "Zeige die Richtung zur nächsten passenden Stelle. Bei gleichem Abstand entstehen zwei Striche. Ein stummes Zeichen lässt offen, wo der Schlüssel geblieben ist.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "summary": "Schlüsselsuche in 12 m",
        "changes": "Der Suchradius steigt auf 12 m",
        "range": "Selbst · 12 m Radius"
      }
    ]
  },
  {
    "section": "suche",
    "sourceId": "ER11",
    "slug": "unter-der-diele",
    "name": "Unter der Diele",
    "level": 2,
    "actions": "A",
    "role": "Raumprüfung",
    "summary": "Einen Hohlraum unter dem Boden erkennen",
    "range": "Berührung · 2 m Bodenstrecke",
    "duration": "1 Minute.",
    "requirements": "Einen trockenen Halm langsam über den Boden führen.",
    "effect": "Der Halm krümmt sich über dem ersten Hohlraum von mindestens einer Handspanne Tiefe. Die Deckschicht darf höchstens 30 cm stark sein.",
    "limits": "Er verrät keine Füllung, keinen Zugang und keinen Zweck. Durch Metall bleibt der Halm gerade.",
    "manualResolution": "Die erste auffällige Stelle der vorgezeichneten Strecke markieren.",
    "concentration": true
  },
  {
    "section": "suche",
    "sourceId": "ER12",
    "slug": "puls-im-gemaeuer",
    "name": "Puls im Gemäuer",
    "level": 3,
    "actions": "A+R",
    "role": "Lebenssuche",
    "summary": "Ein Lebenszeichen jenseits der Mauer",
    "range": "Berührung · 6 m hinter einer Wand",
    "duration": "1 Runde.",
    "requirements": "Die Hand auf eine Wand aus Holz oder Stein bis 50 cm Stärke legen.",
    "effect": "Du fühlst einen zweiten Puls, falls jenseits der Wand wenigstens ein lebendes Wesen von Katzengröße oder größer atmet.",
    "limits": "Keine Anzahl oder Wesenart. Atemlose, abgeschirmte und untote Wesen bleiben ohne Antwort. Der eigene Puls ist immer fühlbar.",
    "manualResolution": "Nur den zweiten Puls oder dessen Ausbleiben mitteilen.",
    "concentration": true
  },
  {
    "section": "suche",
    "sourceId": "ER13",
    "slug": "faden-zum-gepaeck",
    "name": "Faden zum Gepäck",
    "level": 4,
    "actions": "A+R",
    "role": "Ortung",
    "summary": "Besitz in 300 m Umkreis finden",
    "range": "Selbst · 300 m Radius",
    "duration": "10 Minuten.",
    "requirements": "Du hast den einzelnen Gegenstand selbst mindestens eine Woche genutzt.",
    "effect": "Ein dünner Faden zwischen Daumen und Zeigefinger weist in gerader Linie zu einem vertrauten Gegenstand. Seine Richtung folgt deinem Standort.",
    "limits": "Bleibt bei einem fremden Träger, magischer Abschirmung oder außerhalb der Reichweite lose. Kein Wegweiser um Wände.",
    "manualResolution": "Bei jedem Ortswechsel die Richtung prüfen. Der Grund eines stummen Fadens bleibt offen.",
    "concentration": true,
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "summary": "Ortung im Umkreis von 1 km",
        "changes": "Der Suchradius steigt auf 1 km",
        "range": "Selbst · 1 km Radius"
      }
    ]
  },
  {
    "section": "suche",
    "sourceId": "ER14",
    "slug": "der-fehlende-stein",
    "name": "Der fehlende Stein",
    "level": 5,
    "actions": "A+R+B",
    "role": "Bauprüfung",
    "summary": "Zugemauerte Durchgänge und spätere Reparaturen finden",
    "range": "Berührung · 12 m Wandlänge",
    "duration": "10 Minuten.",
    "requirements": "Ein Stück ursprünglichen Mörtels und eine ununterbrochene Wand.",
    "effect": "Alle Fugen, die jünger sind als der Mörtel in deiner Hand, treten golden hervor. Aus den Linien lässt sich der Bogen eines vermauerten Tors oder das Rechteck einer nachträglich eingesetzten Platte ablesen. Die jüngste Ausbesserung glänzt am hellsten.",
    "limits": "Auch gewöhnliche Reparaturen zeichnen sich ab. Das Leuchten verrät weder den Grund des Umbaus noch, was hinter dem Stein liegt.",
    "manualResolution": "Skizziere die Umrisse der Änderungen und kennzeichne die jüngste. Wo sich das Alter nicht vergleichen lässt, bleiben die Fugen grau.",
    "concentration": true,
    "ritual": "Die untersuchte Wand zehn Minuten mit der Probe abschreiten."
  },
  {
    "section": "suche",
    "sourceId": "ER15",
    "slug": "kompass-des-heimkehrers",
    "name": "Kompass des Heimkehrers",
    "level": 6,
    "actions": "A+S",
    "role": "Wegfindung",
    "summary": "Heimwärts finden und den Rückweg aufzeichnen",
    "range": "Selbst · 10 km Radius",
    "duration": "1 Stunde.",
    "requirements": "Ein Splitter der gesuchten Schwelle, die du selbst überschritten hast.",
    "effect": "Die Nadel zeigt zur gesuchten Schwelle und wird wärmer, wenn du dich ihr näherst. Legst du sie auf eine Karte der Gegend, zeichnet die Spitze euren tatsächlich gegangenen Weg seit Beginn des Zaubers nach. So findet ihr auch zur letzten Abzweigung zurück.",
    "limits": "Die Nadel kennt weder sichere Wege noch Höhenunterschiede. Bei Zerstörung, Verlegung oder Abschirmung der Schwelle kreist sie hilflos und die Linie bricht ab.",
    "manualResolution": "Nur den bereits gegangenen Weg eintragen. Du kannst die Linie mit Tinte nachziehen, ehe sie am Ende der Stunde verblasst.",
    "concentration": true,
    "ritual": "Die Nadel fünf Minuten auf dem Splitter ruhen lassen.",
    "forms": [
      {
        "level": 8,
        "actions": "A+S+R",
        "summary": "Heimkehr aus 30 km",
        "changes": "Der größte Abstand steigt auf 30 km",
        "range": "Selbst · 30 km Radius"
      }
    ]
  },
  {
    "section": "suche",
    "sourceId": "ER16",
    "slug": "zug-der-karawane",
    "name": "Zug der Karawane",
    "level": 9,
    "actions": "A+S+R",
    "role": "Spurensuche",
    "summary": "Drei Rastplätze samt Abfahrtsrichtung ermitteln",
    "range": "Berührung · ein verlassener Rastplatz",
    "duration": "Einmaliger Befund.",
    "requirements": "Ein Stück der Ladung und belegte Spuren von mindestens drei gemeinsam reisenden Wagen.",
    "effect": "Auf deiner Karte glimmen bis zu drei Rastplätze auf, an denen das Gepäck in den letzten sieben Tagen ruhte. Radspuren weisen jeweils vom Lager fort. Ein kleines Bild zeigt, ob die Wagen bei Tageslicht oder im Dunkeln aufbrachen. Die letzte Spur kann euch zum richtigen Pass führen.",
    "limits": "Der Blick endet am Rand jedes Lagers. Abgeschirmte Orte und fehlende Spuren hinterlassen Lücken. Die Karte verrät weder Namen noch den heutigen Standort der Reisenden.",
    "manualResolution": "Trage die letzten drei belegten Rastplätze in zeitlicher Folge ein, an denen die Ladung selbst war. Zeige an jedem die tatsächliche Abfahrtsrichtung und die Lichtverhältnisse.",
    "ritual": "Eine halbe Stunde lang die Karte am Rastplatz zwischen drei Radspuren ausrichten."
  }
];
