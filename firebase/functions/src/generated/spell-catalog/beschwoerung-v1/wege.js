export const spells = [
  {
    "section": "wege",
    "sourceId": "BE33",
    "slug": "faden-nach-hause",
    "name": "Faden nach Hause",
    "level": 0,
    "actions": "A+B",
    "role": "Rückruf",
    "summary": "Einen Faden durch eine enge Öffnung führen",
    "effect": "Ein winziger roter Wurm trägt das lose Fadenende in eine Ritze, ein Rohr oder eine hohle Naht. Er folgt dem Gang bis zum ersten Ausgang und legt dort das Ende ab. Nun kann jemand auf der anderen Seite mit dem Faden etwa eine stärkere Schnur nachziehen.",
    "limits": "Der Wurm braucht einen durchgehenden, mindestens fadendicken Weg. An einer Gabelung kehrt er um. Er bewegt keine Last und schlüpft nicht durch versiegelte Fugen.",
    "range": "Berührung, bis zu 6 m Fadenweg",
    "duration": "Sofort.",
    "requirements": "Ein Ende des Fadens an die Öffnung legen und das andere festhalten.",
    "manualResolution": "Die Spielleitung prüft den Verlauf. Fehlt ein erreichbarer Ausgang, bringt der Wurm das leere Fadenende zurück. Was durchpasst, lässt sich anschließend von Hand nachziehen.",
    "forms": []
  },
  {
    "section": "wege",
    "sourceId": "BE34",
    "slug": "taschentausch",
    "name": "Taschentausch",
    "level": 1,
    "actions": "A",
    "role": "Versatz",
    "summary": "Zwei Kleinigkeiten zwischen geschlossenen Taschen tauschen",
    "effect": "Die beiden Besitzer legen je einen vereinbarten Gegenstand in eine Tasche und halten die Hand darüber. Auf ihr Zeichen wechseln beide Stücke mit leisem Klirren den Platz, auch wenn ein Gitter zwischen den Taschen liegt. Jedes darf bis zu 100 g wiegen.",
    "limits": "Beide müssen zustimmen. Nur lose, unbelebte Stücke, die in die jeweils andere Tasche passen. Keine Flüssigkeiten, aktiven Zauber oder versiegelten Schwellen.",
    "range": "3 m, zwei sichtbare Taschen",
    "duration": "Sofort.",
    "requirements": "Beide Gegenstände und das gemeinsame Zeichen vorher vereinbaren.",
    "manualResolution": "Den Tausch gleichzeitig ausführen. Fehlt eines der vereinbarten Stücke oder passt es nicht, behalten beide ihren Einsatz.",
    "forms": [
      {
        "level": 3,
        "actions": "A+R",
        "changes": "Jeder Gegenstand darf 1 kg wiegen",
        "summary": "Zwei Stücke bis je 1 kg",
        "effect": "Die beiden Besitzer legen je einen vereinbarten Gegenstand in eine Tasche und halten die Hand darüber. Auf ihr Zeichen wechseln beide Stücke mit leisem Klirren den Platz, auch wenn ein Gitter zwischen den Taschen liegt. Jedes darf bis zu 1 kg wiegen."
      }
    ]
  },
  {
    "section": "wege",
    "sourceId": "BE35",
    "slug": "schritte-durch-kreide",
    "name": "Schritte durch Kreide",
    "level": 2,
    "actions": "A+R",
    "role": "Versatz",
    "summary": "Über eine Lücke von bis zu 4 m treten",
    "effect": "Die wirkende Person tritt auf den eigenen Kreideabdruck und steht im selben Schritt auf der sichtbaren Gegenmarke. Als Gegenmarke genügt auch die helle Spur eines zuvor hinübergeworfenen und dort zerbrochenen Kreidestücks. Beide Zeichen verwischen.",
    "limits": "Der Luftraum dazwischen muss frei sein. Kein Entkommen aus Fesseln und kein weiterer Passagier.",
    "range": "Selbst, sichtbare Kreidemarke bis 4 m",
    "duration": "Sofort.",
    "requirements": "Zwei eigene Kreidezeichen auf festem Boden. Der Wurf des Kreidestücks gehört zur Vorbereitung.",
    "manualResolution": "Vor dem Wirken die Landestelle, die Sichtlinie und den Abstand prüfen. Misslingt der Wurf des Kreidestücks, fehlt die Gegenmarke.",
    "forms": [
      {
        "level": 4,
        "actions": "A+R",
        "changes": "Die Marken dürfen 8 m voneinander entfernt sein",
        "summary": "Ein Schritt über 8 m",
        "range": "Selbst, sichtbare Kreidemarke bis 8 m"
      }
    ]
  },
  {
    "section": "wege",
    "sourceId": "BE36",
    "slug": "tausch-der-plaetze",
    "name": "Tausch der Plätze",
    "level": 4,
    "actions": "A+R+B",
    "role": "Versatz",
    "summary": "Mit einem Gefährten tauschen",
    "effect": "Auf ein gemeinsam gesprochenes Wort tauschen beide Beteiligten samt getragenem Gepäck ihre Standorte. Es entsteht kein zusätzlicher Angriff.",
    "limits": "Beide müssen frei stehen und am Ziel Platz finden. Eine feste Trennwand verhindert den Austausch.",
    "range": "9 m, ein williger Verbündeter",
    "duration": "Sofort.",
    "requirements": "Gegenseitige Sicht und dasselbe verabredete Wort.",
    "manualResolution": "Beide Standorte zugleich austauschen. Bei einem Hindernis bleiben beide bestehen.",
    "forms": []
  },
  {
    "section": "wege",
    "sourceId": "BE37",
    "slug": "schrank-mit-zwei-tueren",
    "name": "Schrank mit zwei Türen",
    "level": 5,
    "actions": "A+S",
    "role": "Versatz",
    "summary": "Eine Sendung bis 10 kg",
    "effect": "Die erste Schranktür schließt sich über einer Sendung von höchstens 10 kg. Im zweiten Schrank klopft es dreimal. Öffnet jemand binnen einer Minute das Fach, liegt die Sendung dort und das erste Fach ist leer.",
    "limits": "Nur eine unbelebte Sendung, die in beide Fächer passt. Bleibt die Tür geschlossen oder wird der Übergang gebannt, erscheint das Stück im ersten Fach wieder.",
    "range": "Berührung, zwei eigene Schränke bis 1 km",
    "duration": "Eine Minute.",
    "requirements": "Zwei leere, vorab gemeinsam gezeichnete Fächer.",
    "manualResolution": "Nur einen Übergabeort buchen. Die Tür am Ziel muss jemand öffnen.",
    "ritual": "Die Sendung fünf Minuten in das Zeichen der beiden Fächer einschlagen.",
    "forms": [
      {
        "level": 7,
        "actions": "A+S",
        "changes": "Bis zu 40 kg dürfen versandt werden",
        "summary": "Eine Sendung bis 40 kg",
        "effect": "Die erste Schranktür schließt sich über einer Sendung von höchstens 40 kg. Im zweiten Schrank klopft es dreimal. Öffnet jemand binnen einer Minute das Fach, liegt die Sendung dort und das erste Fach ist leer."
      }
    ]
  },
  {
    "section": "wege",
    "sourceId": "BE38",
    "slug": "faehrmann-im-nebel",
    "name": "Fährmann im Nebel",
    "level": 6,
    "actions": "A+S",
    "role": "Geleit",
    "summary": "Eine Überfahrt für vier",
    "effect": "Ein grauer Fährmann nimmt bis zu vier willige Reisende in seinen Nachen. Selbst gegen die Strömung eines Hochwassers rudert er auf das sichtbare andere Ufer zu. Der Nachen kentert weder im Wellengang noch im Strudel.",
    "limits": "Riffe und geschlossene Sperren muss er umfahren. Bei Abbruch setzt er die Reisenden am nächsten erreichbaren Ufer innerhalb von 30 m ab. Liegt keines so nah, treibt der Nachen noch einen Beitrag lang ohne Fährmann weiter, ehe er vergeht.",
    "range": "An einem Ufer, anderes Ufer bis 300 m",
    "duration": "Bis zu zehn Minuten.",
    "requirements": "Ein sichtbares Ziel und eine Münze pro Fahrgast.",
    "manualResolution": "Ablegestelle, Zielufer und Hindernisse festlegen. Pro Ruf ist eine Überfahrt möglich. Vom Nachen aus kann keine weitere Fähre gerufen werden.",
    "maximumTargets": 4,
    "concentration": true,
    "forms": []
  },
  {
    "section": "wege",
    "sourceId": "BE39",
    "slug": "reise-im-tuerrahmen",
    "name": "Reise im Türrahmen",
    "level": 8,
    "actions": "A+S+R",
    "role": "Versatz",
    "summary": "Ein Durchtritt für drei",
    "effect": "Das Licht des zweiten Raumes fällt in den ersten. Bis zu drei willige Personen gehen einzeln und nur in Richtung des Ziels durch den Rahmen.",
    "limits": "Die Einfassung muss an beiden Orten unversehrt und frei sein. Eine versiegelte Schwelle oder ein blockierter Ausgang schließt den Weg für alle Verbliebenen.",
    "range": "Berührung, zwei eigene Rahmen bis 5 km",
    "duration": "Ein eigener Beitrag.",
    "requirements": "Beide Rahmen vor Ort paarweise kennzeichnen und die Erlaubnis der Hausherren einholen.",
    "manualResolution": "Jeden Übertritt einzeln bestätigen. Nach dem letzten zugelassenen Gast endet die Verbindung.",
    "maximumTargets": 3,
    "concentration": true,
    "ritual": "Beide Rahmen vor dem ersten Gebrauch je eine Stunde lang einmessen. Zum Öffnen zehn Minuten sprechen.",
    "forms": [
      {
        "level": 10,
        "actions": "A+S+R",
        "changes": "Bis zu fünf Personen dürfen hindurch",
        "summary": "Fünf Durchtritte",
        "maximumTargets": 5,
        "effect": "Licht verbindet die beiden Rahmen. Bis zu fünf Willige gehen einzeln und nur zum Ziel. Nach dem fünften Durchtritt schließt sich der Weg."
      }
    ]
  },
  {
    "section": "wege",
    "sourceId": "BE40",
    "slug": "prozession-der-heimkehr",
    "name": "Prozession der Heimkehr",
    "level": 10,
    "actions": "A+S+B",
    "role": "Rückruf",
    "summary": "Sechs Reisende an einen Heimstein rufen",
    "effect": "Bis zu sechs Namen leuchten auf einem Stein am Ziel. Die beim Ritual anwesenden Träger dieser Namen treten gleichzeitig auf den freien Platz um den Heimstein.",
    "limits": "Nur zuvor persönlich Eingeschriebene, mit Zustimmung und ohne Fesseln. Beschädigter Stein, versiegelter Zielort oder fehlender Platz verhindern die ganze Reise.",
    "range": "6 m, Heimstein bis 100 km",
    "duration": "Sofort nach dem Ritual.",
    "requirements": "Den Stein bei Tageslicht am Ziel errichten und jeden Namen eigenhändig eintragen lassen.",
    "manualResolution": "Vor dem Übergang Namen und Zielraum prüfen. Der Stein zerbricht nach einem erfolgreichen Ruf.",
    "maximumTargets": 6,
    "ritual": "Eine Stunde gemeinsam um ein Abbild des Heimsteins schreiten.",
    "forms": []
  }
];
