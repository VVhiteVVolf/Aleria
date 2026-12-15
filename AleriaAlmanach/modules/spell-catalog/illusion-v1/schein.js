export const schein = [
  {
    "section": "schein",
    "sourceId": "IL01",
    "slug": "docht-ohne-kerze",
    "name": "Docht ohne Kerze",
    "level": 0,
    "actions": "B",
    "role": "Zeichen",
    "summary": "Ein stummes Zeichen im Dunkeln",
    "range": "6 m · ein sichtbarer Punkt",
    "duration": "1 Minute.",
    "requirements": "Die Finger wie zum Auslöschen einer Flamme schließen.",
    "effect": "Eine stecknadelkleine Flamme hängt in der Luft. Du kannst sie lautlos von Rot auf Grün und zurück wechseln lassen. So sieht der Fährmann vom anderen Ufer, wann er ablegen soll, ohne dass dein Versteck hell wird.",
    "limits": "Die Flamme bleibt am gewählten Punkt und beleuchtet nichts. Jeder mit freier Sicht kann sie sehen. In heller Sonne verblasst sie.",
    "manualResolution": "Vereinbart vorab die Bedeutung der Farben. Zum Wechseln musst du die Flamme sehen."
  },
  {
    "section": "schein",
    "sourceId": "IL02",
    "slug": "der-falsche-groschen",
    "name": "Der falsche Groschen",
    "level": 0,
    "actions": "A+B",
    "role": "Trugbild",
    "summary": "Ein scheinbarer Gegenstand",
    "range": "Berührung · eine Handfläche",
    "duration": "Bis die Hand sich schließt, höchstens 1 Minute.",
    "requirements": "Eine geöffnete Hand und die Erinnerung an eine kleine Sache.",
    "effect": "In deiner Hand liegt ein Bild von höchstens drei Fingern Breite. Die Prägung einer Münze glänzt, eine Perle schimmert oder ein Käfer reckt seine Fühler.",
    "limits": "Der erste Griff durch das Bild lässt es zerfallen. Es taugt weder als Zahlungsmittel noch als Zutat.",
    "manualResolution": "Bei einem prüfenden Blick die fehlende Unterseite berücksichtigen."
  },
  {
    "section": "schein",
    "sourceId": "IL03",
    "slug": "tinte-aus-mondschein",
    "name": "Tinte aus Mondschein",
    "level": 1,
    "actions": "A",
    "role": "Nachricht",
    "summary": "Eine verborgene Nachricht im Mondlicht hinterlassen",
    "range": "Berührung · eine glatte Fläche",
    "duration": "Eine Nacht.",
    "requirements": "Ein Tropfen Wasser und eine freie Fingerspitze.",
    "effect": "Schreibe mit Wasser eine Zeile oder zeichne ein handgroßes Zeichen. Nur im Mondlicht schimmert es silbern. Die letzte Fähre ist fort? Markiere am Anleger, wo deine Gefährten das Ruderboot finden.",
    "limits": "Auch Fremde können den Text lesen. Abwischen oder Regen tilgt ihn.",
    "manualResolution": "Notiere die Botschaft und prüfe, wann Mondlicht auf die Stelle fällt. Im Schatten bleibt sie verborgen.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "summary": "Eine Wegskizze oder vier Zeilen im Mondlicht lesen",
        "changes": "Auf derselben Fläche ist Platz für eine Wegskizze oder vier Zeilen",
        "effect": "Zeichne mit Wasser einen Wegplan von der Größe einer Buchseite oder schreibe vier Zeilen. Nur im Mondlicht schimmern die Linien silbern. Die Gefährten können etwa den Weg vom Anleger durch die Kanäle bis zur richtigen Anlegestelle verfolgen."
      }
    ]
  },
  {
    "section": "schein",
    "sourceId": "IL04",
    "slug": "flamme-im-regen",
    "name": "Flamme im Regen",
    "level": 2,
    "actions": "A",
    "role": "Ablenkung",
    "summary": "Ein scheinbares Lagerfeuer",
    "range": "18 m · ein freier Fleck",
    "duration": "10 Minuten.",
    "requirements": "Die Glut eines ausgebrannten Feuers zwischen den Fingern zerreiben.",
    "effect": "Ein Feuer lodert im Umkreis eines Schritts. Falsche Funken steigen auf, im Wind krümmt sich eine dünne Rauchsäule.",
    "limits": "Kälte, fehlendes Knistern und der unbeleuchtete Boden verraten es aus der Nähe.",
    "manualResolution": "Sichtlinien zum Feuer bestimmen. Reaktionen der Beobachter bleiben offen.",
    "concentration": true,
    "forms": [
      {
        "level": 4,
        "actions": "A+R",
        "summary": "Eine halbe Stunde Feuerschein",
        "changes": "Die Dauer steigt auf 30 Minuten",
        "duration": "30 Minuten."
      }
    ]
  },
  {
    "section": "schein",
    "sourceId": "IL05",
    "slug": "der-leere-sockel",
    "name": "Der leere Sockel",
    "level": 3,
    "actions": "A+R",
    "role": "Verhüllung",
    "summary": "Ein Gegenstand verschwindet aus dem Blick",
    "range": "9 m · ein unbewegter Gegenstand bis 1 m Höhe",
    "duration": "5 Minuten.",
    "requirements": "Eine freie Sichtlinie zum Gegenstand und seiner Rückseite.",
    "effect": "Für jeden, der durch den gewählten Durchgang blickt, setzt sich der Hintergrund lückenlos über dem Gegenstand fort. So kannst du etwa eine Truhe vor einer Kontrolle vom Türrahmen aus verbergen.",
    "limits": "Der Durchgang darf höchstens 3 m breit sein. Ein Blick von der Seite zeigt das Original. Bewegung oder Berührung hebt die Tarnung auf.",
    "manualResolution": "Blickrichtung und Durchgang vor dem Wirken bezeichnen.",
    "concentration": true
  },
  {
    "section": "schein",
    "sourceId": "IL06",
    "slug": "fenster-im-stein",
    "name": "Fenster im Stein",
    "level": 4,
    "actions": "A+R",
    "role": "Trugbild",
    "summary": "Ein falscher Ausblick verbirgt, was dahinter liegt",
    "range": "12 m · eine Wand oder Öffnung bis 2 × 2 m",
    "duration": "10 Minuten.",
    "requirements": "Eine Rahmenform in die Luft zeichnen.",
    "effect": "In der Wand erscheint ein Fenster mit einem Ausblick aus deiner Erinnerung. Legst du den Rahmen über eine echte Öffnung, sieht man von der gewählten Seite nur deine Aussicht. Hinter dem Bild eines leeren Gartens kann der ganze Hof voller Gäste stehen.",
    "limits": "Von der Rückseite bleibt der Blick frei. Wer die Hand durch das Bild steckt, sieht die Täuschung an den Fingern zerfließen. Die Wand selbst bleibt, wo sie ist.",
    "manualResolution": "Lege die Schauseite und das Motiv fest. Geräusche und Gerüche dringen ungehindert durch eine echte Öffnung.",
    "concentration": true,
    "forms": [
      {
        "level": 6,
        "actions": "A+S",
        "summary": "Ein Fenster von 4 × 4 m",
        "changes": "Die maximale Seitenlänge des Bildes steigt auf 4 m",
        "range": "12 m · eine Wand oder Öffnung bis 4 × 4 m"
      }
    ]
  },
  {
    "section": "schein",
    "sourceId": "IL07",
    "slug": "rotglut-ueber-den-daechern",
    "name": "Rotglut über den Dächern",
    "level": 6,
    "actions": "A+S",
    "role": "Großes Trugbild",
    "summary": "Eine scheinbare Feuersbrunst",
    "range": "60 m · Dächer in 12 m Radius",
    "duration": "5 Minuten.",
    "requirements": "Ein Standort mit freiem Blick auf die Dächer.",
    "effect": "Flammen schlagen über den Firsten zusammen. Der Himmel darüber färbt sich rostrot und eine schwarze Fahne steigt über den Häusern auf.",
    "limits": "Es brennt nichts. Der scheinbare Rauch verdeckt keine Ziele im Straßenkampf. Fehlende Hitze und unveränderte Räume verraten den Trug.",
    "manualResolution": "Die Spielleitung trennt die Aussicht von fern vom Befund am Haus.",
    "concentration": true
  },
  {
    "section": "schein",
    "sourceId": "IL08",
    "slug": "die-glaeserne-menagerie",
    "name": "Die gläserne Menagerie",
    "level": 8,
    "actions": "A+S+R",
    "role": "Schauspiel",
    "summary": "Sechs gläserne Wächter für einen Hof",
    "range": "24 m · ein Hof in 9 m Radius",
    "duration": "1 Stunde.",
    "requirements": "Eine geschnitzte Figur je Tier und ein abgegrenzter Spielort.",
    "effect": "Sechs gläserne Tiere wandeln auf den eingezeichneten Bahnen. Tritt etwas durch ein Tier hindurch, zerspringt es mit hellem Klirren. Seine Scherben hängen bis zum Ende des Zaubers wie ein Stern in der Luft, genau dort, wo es getroffen wurde.",
    "limits": "Ein fliegender Ball oder eine Katze genügt. Die Tiere können weder sehen noch verfolgen. Zwischen ihren Bahnen bleiben Lücken. Jedes Bild zerspringt nur einmal.",
    "manualResolution": "Zeichne die Bahnen ein. Jedes Tier durchläuft seinen Weg gemächlich hin und zurück. Nur ein tatsächlicher Kontakt löst das Klirren aus. Du musst es selbst hören oder die Scherben sehen.",
    "concentration": true,
    "ritual": "Die Figuren zehn Minuten lang auf einer Skizze des Hofs bewegen.",
    "forms": [
      {
        "level": 10,
        "actions": "A+S+R",
        "summary": "Zwölf gläserne Wächter",
        "changes": "Bis zu zwölf Tierbilder mit je einer eigenen Figur",
        "effect": "Bis zu zwölf gläserne Tiere wandeln auf den eingezeichneten Bahnen. Tritt etwas durch ein Tier hindurch, zerspringt es mit hellem Klirren. Seine Scherben hängen bis zum Ende des Zaubers wie ein Stern in der Luft, genau dort, wo es getroffen wurde."
      }
    ]
  }
];
