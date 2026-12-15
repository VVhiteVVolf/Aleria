export const spells = [
  {
    "section": "hueter",
    "sourceId": "BE17",
    "slug": "wachmotte",
    "name": "Wachmotte",
    "level": 0,
    "actions": "A+B",
    "role": "Wache",
    "summary": "Ein lautloser Warnflug",
    "effect": "Eine papierne Motte kauert am Rand einer Öffnung. Sobald dort eine Hand, Pfote oder Schnauze hindurchgreift, fliegt sie lautlos in die Hand ihres Beschwörers. Auf den Flügeln trägt sie das Zeichen, das er auf das Papier gemalt hat.",
    "limits": "Nur der erste Griff löst den Flug aus. Die Motte braucht einen offenen Rückweg und erreicht ihren Herrn nur im Umkreis von 9 m.",
    "range": "Berührung, eine Öffnung bis 1 m",
    "duration": "Zehn Minuten.",
    "requirements": "Ein gefalteter Papierstreifen mit einem eigenen Zeichen.",
    "manualResolution": "Dem Spieler bei Ankunft der Motte das Zeichen nennen. Die Motte verrät nichts über den Eindringling.",
    "forms": []
  },
  {
    "section": "hueter",
    "sourceId": "BE18",
    "slug": "hund-an-der-schwelle",
    "name": "Hund an der Schwelle",
    "level": 1,
    "actions": "A+R",
    "role": "Wache",
    "summary": "Ein Warnruf bei Annäherung",
    "effect": "Ein Hund aus Herdrauch hebt die Ohren. Beim ersten hörbaren Schritt im Umkreis von 3 m bellt er so laut wie ein Hofhund und zerfällt zu Asche.",
    "limits": "Auch die Schritte eines Freundes wecken ihn. Wer lautlos vorbeikommt, löst die Wache nicht aus. Magische Stille verschluckt das Bellen.",
    "range": "3 m, ein fester Standort",
    "duration": "Eine Stunde.",
    "requirements": "Eine Spur Asche auf dem Boden.",
    "manualResolution": "Den ersten hörbaren Schritt im Wachkreis bestimmen.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Der Hund wartet bis zu acht Stunden",
        "summary": "Eine Nachtwache",
        "duration": "Acht Stunden."
      }
    ]
  },
  {
    "section": "hueter",
    "sourceId": "BE19",
    "slug": "waechters-hand",
    "name": "Wächters Hand",
    "level": 2,
    "actions": "R",
    "role": "Reaktiver Schutz",
    "summary": "8 Schutz gegen einen Treffer",
    "effect": "Eine fremde Hand schiebt eine Messingplatte vor den Verbündeten. Der körperliche Schaden des angekündigten Treffers sinkt nach der Abwehr um 8.",
    "limits": "Mindestens 0 Schaden. Nur der stärkste gleichartige Schutz zählt. Kein Schutz gegen Flächen oder Zustände.",
    "range": "6 m, ein sichtbarer Verbündeter",
    "duration": "Ein Treffer.",
    "requirements": "Sicht auf die bedrohte Person und eine freie Hand.",
    "manualResolution": "Schutz einmal nach Abwehr abziehen und die Hand entlassen.",
    "trigger": "Nach dem Treffer und vor der Schadensbestätigung.",
    "forms": [
      {
        "level": 4,
        "actions": "R+B",
        "changes": "Die Platte fängt 12 Schadenspunkte auf",
        "summary": "12 Schutz gegen einen Treffer",
        "effect": "Eine fremde Hand schiebt eine Messingplatte vor den Verbündeten. Der körperliche Schaden des angekündigten Treffers sinkt nach der Abwehr um 12."
      }
    ]
  },
  {
    "section": "hueter",
    "sourceId": "BE20",
    "slug": "mantel-der-tuerhueterin",
    "name": "Mantel der Türhüterin",
    "level": 3,
    "actions": "A+R",
    "role": "Geleit",
    "summary": "Einen erzwungenen Schritt abfangen",
    "effect": "Ein Mantel aus Schlüsseln legt sich um die Schultern. Er kürzt die nächste erzwungene Bewegung des Trägers um bis zu 3 m.",
    "limits": "Hilft nur bei festem Stand. Fall, Teleport und freiwillige Bewegung bleiben unverändert.",
    "range": "Berührung, ein williges Wesen",
    "duration": "Drei Beiträge des Trägers.",
    "requirements": "Ein Schlüssel an einem Band.",
    "manualResolution": "Den ersten passenden Versatz kürzen, dann den Mantel ablegen.",
    "forms": [
      {
        "level": 5,
        "actions": "A+R",
        "changes": "Die erste Verschiebung sinkt um bis zu 6 m",
        "summary": "Bis 6 m Standfestigkeit",
        "effect": "Ein Mantel aus Schlüsseln legt sich um die Schultern. Er kürzt die nächste erzwungene Bewegung des Trägers um bis zu 6 m."
      }
    ]
  },
  {
    "section": "hueter",
    "sourceId": "BE21",
    "slug": "eiserner-herold",
    "name": "Eiserner Herold",
    "level": 4,
    "actions": "A+R",
    "role": "Geleit",
    "summary": "Deckung auf einem kurzen Weg",
    "effect": "Ein Herold trägt ein breites Banner neben dem Reisenden. Gegen den ersten Fernangriff aus einer beim Ruf bestimmten Richtung erhält dieser +3 RK.",
    "limits": "Nur ein Angriff, auch bei Fehlschlag. Ein Wechsel der festgelegten Seite ist ausgeschlossen.",
    "range": "6 m, ein williger Reisender",
    "duration": "Zwei Beiträge des Reisenden.",
    "requirements": "Blick auf die zu deckende Richtung.",
    "manualResolution": "Den Zuschlag vor dem Wurf eintragen und danach entfernen.",
    "concentration": true,
    "forms": []
  },
  {
    "section": "hueter",
    "sourceId": "BE22",
    "slug": "schar-der-schirmtraeger",
    "name": "Schar der Schirmträger",
    "level": 5,
    "actions": "A+S",
    "role": "Geleit",
    "summary": "6 Schutz je Verbündetem",
    "effect": "Über bis zu drei Köpfen entfalten sich Schirme aus Perlmutt. Jeder mindert den Schaden der nächsten gemeinsamen Flächenwirkung nach der Abwehr um 6.",
    "limits": "Mindestens 0 Schaden pro Person. Der Boden und bleibende Gefahren bleiben unverändert.",
    "range": "9 m, bis zu drei Verbündete in 3 m Radius",
    "duration": "Eine Flächenwirkung bis zum nächsten eigenen Beitrag.",
    "requirements": "Die Verbündeten und den Mittelpunkt ihrer Gruppe sehen.",
    "manualResolution": "Die Schirme vor dem Eintreffen der Gefahr verteilen. Bei der nächsten gemeinsamen Flächenwirkung pro betroffenem Schirmträger einmal bis zu 6 Schaden abziehen.",
    "maximumTargets": 3,
    "forms": [
      {
        "level": 7,
        "actions": "A+S+R",
        "changes": "Bis zu fünf Schirme im gleichen Radius",
        "summary": "6 Schutz für bis zu fünf",
        "maximumTargets": 5,
        "range": "9 m, bis zu fünf Verbündete in 3 m Radius",
        "effect": "Über bis zu fünf Köpfen entfalten sich Schirme aus Perlmutt. Jeder mindert den Schaden der nächsten gemeinsamen Flächenwirkung nach der Abwehr um 6."
      }
    ]
  },
  {
    "section": "hueter",
    "sourceId": "BE23",
    "slug": "der-schweigende-riese",
    "name": "Der schweigende Riese",
    "level": 7,
    "actions": "A+S",
    "role": "Wache",
    "summary": "Einen Durchgang versperren",
    "effect": "Ein Riese aus Schiefer kniet im Durchgang. Wer vorbei will, darf einmal je eigenem Beitrag mit einer Aktion eine Stärkeprobe gegen den Zauber-SG ablegen. Erfolg öffnet eine Lücke für genau diesen Versuch.",
    "limits": "Er greift niemanden an. Seitliche Wege oder Flug umgehen die Wache. Wer die Tafel am Boden mit einer Aktion zerbricht, entlässt den Riesen.",
    "range": "12 m, freie Öffnung bis 4 m Breite",
    "duration": "Drei eigene Beiträge.",
    "requirements": "Eine Schiefertafel am Fuß der Öffnung.",
    "manualResolution": "Platz für den Riesen prüfen. Das Zerschlagen der Tafel entlässt ihn.",
    "concentration": true,
    "forms": []
  },
  {
    "section": "hueter",
    "sourceId": "BE24",
    "slug": "kastellan-der-letzten-pforte",
    "name": "Kastellan der letzten Pforte",
    "level": 10,
    "actions": "A+S+R",
    "role": "Geleit",
    "summary": "24 Schutz über eine Zuflucht verteilt",
    "effect": "Während eines eigenen Beitrags schließt die wirkende Person den Namenskreis. Danach tritt ein Kastellan mit bronzenen Schlüsseln in seine Mitte. Seine Gäste teilen 24 Schutzpunkte. Vor Bestätigung eines Treffers dürfen sie bis zu 8 Punkte daraus aufwenden.",
    "limits": "Nur im Kreis. Keine Aufstockung, keine Wirkung auf Zustände. Ein neuer Ruf ersetzt das restliche Guthaben.",
    "range": "12 m, bis zu sechs Willige in 6 m Radius",
    "duration": "Drei eigene Beiträge ab Abschluss des Rufs.",
    "requirements": "Die Namen der Gäste am Anker niederschreiben.",
    "manualResolution": "Im ersten Beitrag den Kreis vorbereiten. Im zweiten beginnt der Dienst. Den gemeinsamen Rest führen und nach Abwehr abziehen, höchstens bis auf 0 Schaden.",
    "maximumTargets": 6,
    "concentration": true,
    "channelComments": 2,
    "forms": []
  }
];
