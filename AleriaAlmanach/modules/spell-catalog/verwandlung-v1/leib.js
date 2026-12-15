export const spells = [
  {
    "section": "leib",
    "sourceId": "VW09",
    "slug": "finger-des-siegelhebers",
    "name": "Finger des Siegelhebers",
    "level": 0,
    "actions": "A+B",
    "role": "Handwerk",
    "summary": "Verborgene Nähte und eingeprägte Zeichen ertasten",
    "range": "Selbst",
    "duration": "Eine Minute oder eine Probe.",
    "effect": "Selbst im Dunkeln kannst du den Verlauf einer haarfeinen Fuge verfolgen oder ein erhabenes Siegel Strich für Strich abtasten. Wer die Zeichen kennt, liest sie mit geschlossenen Augen. Eine Probe zur Deutung des Befunds erhält +1.",
    "limits": "Nur frei liegende Vertiefungen und Erhebungen sind fühlbar. Flache Tinte, eine unbekannte Schrift und der Raum hinter einer Fuge geben ihr Geheimnis nicht preis.",
    "requirements": "Eine bloße Hand.",
    "manualResolution": "Den Umriss oder das Zeichen beschreiben. Erst wenn die Deutung strittig ist, einmal mit dem Zuschlag würfeln.",
    "forms": []
  },
  {
    "section": "leib",
    "sourceId": "VW10",
    "slug": "haende-des-faehrmanns",
    "name": "Hände des Fährmanns",
    "level": 1,
    "actions": "A",
    "role": "Reise",
    "summary": "Ruhiges Wasser queren, +2 beim Schwimmen",
    "range": "Berührung · ein Williger",
    "duration": "Zehn Minuten oder eine Überquerung.",
    "effect": "Zwischen den Fingern wachsen Schwimmhäute. Selbst ein Nichtschwimmer kann nun bis zu 12 m durch ruhiges Wasser schwimmen, ohne eine Probe abzulegen. Strömung oder Wellengang verlangen stattdessen eine Schwimmprobe mit +2.",
    "limits": "Am ersten Halt oder nach 12 m ist die Hilfe verbraucht. Kälte und Atemnot wirken weiter. Mit „Atem unter Glas“ gilt nur der höhere Bonus.",
    "requirements": "Beide Hände frei beweglich.",
    "manualResolution": "Pro Nutzung bis zu 12 m Schwimmstrecke in gewöhnlichem Tempo zurücklegen. Die Wirkung endet nach der letzten Nutzung.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "summary": "Zwei Schwimmstrecken von je 12 m",
        "changes": "Zwei Nutzungen innerhalb von zehn Minuten",
        "effect": "Die Schwimmhäute tragen dich zweimal bis zu 12 m durch ruhiges Wasser, etwa beim Hin- und Rückweg zu einem treibenden Boot. Bei Wellengang oder Strömung erhältst du je Strecke +2 auf die nötige Schwimmprobe.",
        "duration": "Zehn Minuten oder zwei Überquerungen."
      }
    ]
  },
  {
    "section": "leib",
    "sourceId": "VW11",
    "slug": "augen-der-daemmerung",
    "name": "Augen der Dämmerung",
    "level": 2,
    "actions": "A+R",
    "role": "Sinne",
    "summary": "Dämmerungssicht auf 12 m",
    "range": "Berührung · ein Williger",
    "duration": "Zehn Minuten.",
    "effect": "Im Auge liegt das Gold der letzten Abendstunde. Auf 12 m entfällt der Nachteil durch Dämmerlicht, Farben verblassen.",
    "limits": "Völlige Dunkelheit und magischer Schatten bleiben undurchdringlich.",
    "requirements": "Ein offenes, sehendes Auge und Restlicht.",
    "manualResolution": "Nur den Lichtnachteil im angegebenen Umkreis streichen.",
    "forms": [
      {
        "level": 4,
        "actions": "A+R+B",
        "summary": "Dämmerungssicht auf 24 m",
        "changes": "Der Blick reicht 24 m weit",
        "effect": "Im Auge liegt das Gold der letzten Abendstunde. Auf 24 m entfällt der Nachteil durch Dämmerlicht, Farben verblassen."
      }
    ]
  },
  {
    "section": "leib",
    "sourceId": "VW12",
    "slug": "atem-unter-glas",
    "name": "Atem unter Glas",
    "level": 3,
    "actions": "A+R",
    "role": "Reise",
    "summary": "Kiemen und kräftige Schwimmzüge",
    "range": "Berührung · ein Williger",
    "duration": "Zehn Minuten.",
    "effect": "Hinter den Ohren öffnen sich durchscheinende Kiemen. Das Ziel atmet im Wasser ebenso leicht wie an Land. Zwischen seinen Fingern spannt sich eine feine Haut. Bei Schwimmproben erhält es +2.",
    "limits": "Druck, Kälte und Gifte wirken weiter. Unter Wasser gesprochene Worte bleiben unverständlich. Wirkt auch „Hände des Fährmanns“, gilt nur der höhere Schwimmbonus.",
    "requirements": "Das Ziel muss noch selbst atmen können.",
    "manualResolution": "Restzeit beim Tauchen angeben. Bei Ablauf gelten die üblichen Atemgrenzen.",
    "concentration": true,
    "forms": [
      {
        "level": 5,
        "actions": "A+R+B",
        "summary": "Eine halbe Stunde tauchen",
        "changes": "Die Wirkung hält dreißig Minuten",
        "duration": "Dreißig Minuten."
      }
    ]
  },
  {
    "section": "leib",
    "sourceId": "VW13",
    "slug": "haut-aus-schiefer",
    "name": "Haut aus Schiefer",
    "level": 3,
    "actions": "A+R",
    "role": "Schutz",
    "summary": "10 Punkte Schutz gegen einen Treffer",
    "range": "Berührung · ein Williger",
    "duration": "Zwei folgende Zielbeiträge oder erster Treffer.",
    "effect": "Dunkle Plättchen schieben sich unter die Haut. Sie mindern den ersten körperlichen Hieb-, Stich- oder Wuchtschaden um 10 und blättern ab.",
    "limits": "Nur der höhere gleichartige Schutz zählt. Der Schaden kann höchstens auf 0 sinken. Überschüssige Plättchen zerfallen.",
    "requirements": "Unverletzte Haut an der Berührungsstelle.",
    "manualResolution": "Einmalig den höheren Schutz anwenden und die Plättchen streichen.",
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "summary": "18 Punkte Schutz gegen einen Treffer",
        "changes": "Die Minderung beträgt bis zu 18 Punkte",
        "effect": "Dunkle Plättchen schieben sich unter die Haut. Sie mindern den ersten körperlichen Hieb-, Stich- oder Wuchtschaden um 18 und blättern ab."
      }
    ]
  },
  {
    "section": "leib",
    "sourceId": "VW14",
    "slug": "griff-der-mauerlaeufer",
    "name": "Griff der Mauerläufer",
    "level": 4,
    "actions": "A+R+B",
    "role": "Bewegung",
    "summary": "An senkrechter Wand haften",
    "range": "Selbst",
    "duration": "Drei folgende eigene Beiträge.",
    "effect": "Feine Leisten wachsen aus Handflächen und Sohlen. Bis zu 4 m einer trockenen senkrechten Fläche pro Beitrag lassen sich ohne Kletterprobe überwinden.",
    "limits": "Bewegung wird angerechnet. Nässe, bröckelnde Flächen und Überhänge lösen den Griff.",
    "requirements": "Bloße Hände, mindestens drei Gliedmaßen an der Wand.",
    "manualResolution": "Höhe und Zahl der Kontaktpunkte beim Umgreifen prüfen.",
    "concentration": true,
    "forms": []
  },
  {
    "section": "leib",
    "sourceId": "VW15",
    "slug": "glieder-aus-weidenholz",
    "name": "Glieder aus Weidenholz",
    "level": 5,
    "actions": "R+B",
    "role": "Rettung",
    "summary": "Durch eine enge Fessel schlüpfen, +4 beim Befreien",
    "range": "6 m · ein sichtbarer Williger",
    "duration": "Bis zum Ende der auslösenden Bewegung.",
    "effect": "Hand oder Fuß werden so biegsam, dass sie durch einen Ring gleiten können, der gerade das Handgelenk oder den Knöchel umfasst. Eine lockere Schlaufe lässt sich abstreifen. Gegen einen Griff oder straffe Bande erhält das Ziel +4 auf seinen Befreiungsversuch.",
    "limits": "Der Zauber löst nur ein Glied und gewährt keinen zusätzlichen Versuch. Geschlossene Behälter und magische Bande widerstehen.",
    "requirements": "Eine Öffnung, durch die das schmale Gelenk passt, oder ein körperlicher Griff.",
    "manualResolution": "Vor der Bewegung die betroffene Stelle benennen. Gegen Widerstand den gewöhnlichen Befreiungswurf mit +4 ablegen.",
    "trigger": "Unmittelbar vor einem Befreiungsversuch.",
    "forms": []
  },
  {
    "section": "leib",
    "sourceId": "VW16",
    "slug": "blick-durch-die-steinader",
    "name": "Blick durch die Steinader",
    "level": 6,
    "actions": "A+S",
    "role": "Sinne",
    "summary": "Schritte und Klopfzeichen durch 15 m Fels orten",
    "range": "Selbst",
    "duration": "Zwei folgende eigene Beiträge.",
    "effect": "Du legst die Hand auf den Fels. Innerhalb von 15 m spürst du die Richtung und ungefähre Entfernung schwerer Schritte. Klopft jemand gegen denselben Stein, fühlst du jeden Schlag einzeln. Wer die Folge kennt, kann dem Verschütteten auf demselben Weg antworten.",
    "limits": "Fugen, loses Geröll und Luft unterbrechen die Spur. Keine Identität und keine direkte Sicht zum Zaubern.",
    "requirements": "Unbewegte bloße Hand auf gewachsenem Stein.",
    "manualResolution": "Die Spielleitung gibt die tatsächliche Klopffolge oder die Zugrichtung der Schritte an. Eine Antwort muss jemand hörbar gegen den Stein klopfen.",
    "concentration": true,
    "forms": []
  }
];
