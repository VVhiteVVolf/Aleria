# Kartenwerkstatt

Der reguläre Einstieg im Almanach führt über **Vorbereitungen → Konzepte → Kartenwerkstatt**. Im lokalen Webprojekt ist die Seite über [index.html](index.html) erreichbar. Die HTML-Quelldatei braucht den lokalen Webserver für ES-Module, Schrift, Stamps und Güterkatalog. Eine separat gepackte Offline-Ausgabe lässt sich direkt als lokale HTML-Datei öffnen.

## Drei Dungeons

Unter **Öffnen → Drei Dungeons** findest du [Krypta, Höhlensystem und Heiligtum](index.html?projekt=dungeons). Die Werkstatt speichert diesen Entwurf im Browser getrennt vom normalen Projekt. Über **Öffnen → Zur Kartenwerkstatt** kehrst du zurück. Die drei Karten enthalten Gelände, Lichtquellen, Einstiege und sichtbare Behälter. Die Spielleitung kann Inhalte in ihrer eigenen Kopie ergänzen. Das Öffnen startet keine Szene und keine Begegnung.

## Freie Bewegung

Wähle auf der Grundebene unter **Eigenschaften → Bewegung** den Spielmodus für diese Ebene. Werkstattkarten werden standardmäßig frei exportiert. Bei **Hexfelder** bleiben Bewegungen an Feldmitten gebunden. Das einblendbare Hilfsraster dient im freien Modus der Orientierung.

Im Almanach beginnen neue Karten frei. Gespeicherte Kampfpläne ohne Modus behalten ihre bisherigen Regeln. Die Spielleitung kann die Bewegungsart im Kartenentwurf umstellen. Prüfe vor dem Speichern die Aufstellung. Der Wechsel zurück zu Hexfeldern setzt Figuren auf Feldmitten. Die Karte weist überlappende Aufstellungen zurück.

- Ziehe die aktive Figur oder klicke für einzelne Wegpunkte. Ein Klick auf eine Figur wählt sie als Ziel. Ziehen bis zu einem Gegner plant eine Annäherung. Das Porträt lässt sich unabhängig von der Standfläche skalieren.
- Die Weglinie zeigt Kosten in Metern. Gelb weist auf Spurten hin. Das verbucht erst die gewählte Aktion. Orange warnt vor möglichen Reaktionen. Der Server prüft jeden Abschnitt und ermittelt Kosten, Auslöser und Reichweiten neu.
- Die Kampfdatei verwendet `movement: "free"`. Positionen haben normierte Bildkoordinaten `u,v` und einen geprüften Index `x,y` für bestehende Gelände-, Nebel- und Ereignismasken. Fehlt der Bildpunkt, gilt die Feldmitte. Der Maßstab folgt der Bildbreite. `geometry` enthält Wände und Hindernisse in Metern, `traced` verhindert eine zweite Kollision mit ihrer Rasterprojektion. Ändere nachgezeichnete Wände in der Werkstatt und übernimm die Ebene neu.

## Laufprobe

Gawain startet in einer neuen Probe mit 18 m pro Beitrag. Einmal Spurten ergibt 36 m. Die berittene Vergleichsfigur nutzt 30 m. Gespeicherte Einstellungen und eigene Werte unter **Bewegung · m** bleiben erhalten. Die Geschwindigkeiten der Kreaturen werden separat gepflegt.

Öffne eine Karte und wähle **Laufprobe** neben **Spieleransicht**. Die Probe beginnt am ersten verfügbaren Gruppeneingang oder in der Kartenmitte. Wähle **Start**, um die Figur zu versetzen. **Arbeitslicht** ist anfangs an. Zum Prüfen der Beleuchtung kannst du es ausschalten.

Für Wege und Ziele verwendet die Laufprobe die Geländefelder und Hindernisse der Kampfkarte. **Arbeitslicht** ändert nur die Darstellung. Beim Zielen zählt die normale Sicht der Testfigur. Geländekanten und Giftwolken erscheinen in der Schusslinie als Hindernisse. Liegt eine Fläche für Höhe, Wasser oder Schatten zwischen allen Feldmitten, erscheint ein Hinweis in der Laufprobe und beim Export. Vergrößere die Fläche oder richte das Raster am Kartenbild aus.

1. Ziehe die Figur im Werkzeug **Weg** oder tippe nacheinander Wegpunkte an. Die Linien zeigen Gehen in Grün, Spurten in Gelb und Überschreitung in Rot. Blau markiert Mehrkosten durch Gelände. **Bewegen** beziehungsweise **Spurten** übernimmt den Weg in die Probe. **Neuer Zug** erneuert das Budget. **Frei erkunden** hebt die Begrenzung auf. **Hand** oder die Leertaste verschiebt den Ausschnitt.
2. Vergleiche denselben Weg mit **Frei**, **Frei + Hex** und **Hex**. Die ersten beiden verwenden dieselbe Geometrie, das Hilfsraster dient der Orientierung. Ein Wechsel zwischen freier und hexgebundener Wegsuche setzt verbrauchte Bewegung und Rücknahmen der Probe zurück. Im Hexmodus besetzt die Figur wie im Spiel ein Feld.
3. Probiere einen Engpass mit unterschiedlichen Figuren aus. **Standfläche** gibt den Durchmesser in Metern an, **Porträt** ändert allein die Anzeige. **Hindernisse zeigen** legt die Kollisionslinien und die Standfläche über die Karte. Nur als Hindernisse erfasste Zeichnungen wirken. Die Wegsuche nähert Bögen durch gerade Segmente an und prüft jedes Segment gegen den ganzen Körper. Sie optimiert die Weglänge. Bei hohen Geländekosten oder einer unpassierbaren Höhenkante kannst du den Verlauf durch Wegpunkte ändern.
4. Über **Gegner** setzt du Gildas von Hand. Orange markiert seinen Bedrohungsbereich und den möglichen Gegenangriff. Vergleiche den Austritt mit **Sicher lösen**. **Zielen** prüft die gewählte Reichweite ab dem geplanten Endpunkt. Wähle eine Waffe, die Mitte eines Feuerballs oder die Richtung für Brennende Hände. Der Übungsgegner und die Aktionsvorschau lösen keine Würfe, Kosten, Fallen oder Ereignisse aus.
5. Mit Fokus auf der Karte schaltet **G** das Hilfsraster um, **H** wechselt zwischen Hand und Weg, **Enter** bestätigt den Weg und **Rücktaste** nimmt den letzten Schritt zurück. **Esc** beendet die Probe. Ein Kartenwechsel beginnt eine neue Probe. Auf schmalen Bildschirmen findest du weitere Optionen durch Scrollen unter der Karte.
6. **Als Vorgabe** übernimmt nur Modus, Figur, Maße, Geschwindigkeit, Porträtgröße, Waffenauswahl und Einrasten für diese Karte. Das optionale Feld `maps[].walkPreview` steht im Projektarchiv. Wege und Positionen bleiben flüchtig. Für den Spielmodus der Karte gilt die Einstellung auf der Grundebene.

Die Probe folgt im Hexmodus der Projektion des Kampfsystems. Freie Bewegungen verwenden für beide Achsen denselben Maßstab aus Bildbreite und Kartenbreite. Bereits mit dem Gebietspinsel markierte Felder behalten ihre Lage im Raster. Die Werte der Vergleichsfiguren sind anpassbare Probegrößen. Für Reichweiten und Flächen dienen Waffenfamilien und Zauberformen aus dem Kampfsystem.

### Begegnung prüfen

Öffne in der **Laufprobe** den Abschnitt **Begegnung prüfen**. Wähle **Start** und **Gegner** auf der Karte oder über die vorhandenen Eintrittsmarker. **Wege vergleichen** prüft die Annäherung an Gildas ab dem gewählten Start für einen neuen Beitrag. Die Wegpunkte und bereits verbrauchte Bewegung der laufenden Probe bleiben dabei außen vor.

- Die erste Zeile verwendet deine Figur mit den eingestellten Werten, die übrigen Zeilen verwenden die sechs anderen Vergleichsfiguren mit ihren Musterwerten. Wähle unter **Reichweite** eine Nahkampfwaffe. Bei Fernkampf oder Magie wird zum Vergleich das Schwert verwendet.
- Gold markiert den geprüften Weg bis in Nahkampfreichweite. Die Tabelle zeigt, ob die normale Bewegung oder einmaliges Spurten genügt. Die Angriffskosten kommen hinzu. Türkis markiert die erste gefundene Schussposition mit dem Kurzbogen. Die Zahlen in beiden Waffenspalten geben verbrauchte Bewegung in Metern an. Prüfe Beleuchtung und individuelle Sicht separat.
- Das rote Kreuz zeigt, wo eine größere Standfläche auf der goldenen Route erstmals anstößt. Ein Umweg kann dennoch möglich sein. Grün markierte Nummern zeigen Gruppeneingänge, von denen aus die gewählte Figur sofort im Nahkampf angreifen könnte. Bei einem blockierten Start steht die Nummer in Rot.
- Die Prüfung verwendet die Bewegung und Sichtlinien der Kampfkarte. In freier Bewegung werden mögliche Nahkampfpositionen in 30°-Schritten am Gegner und die Schusslinie entlang der gefundenen Route stichprobenartig geprüft. „Kein Zugang gefunden“ lässt andere Annäherungen offen. Im Hexmodus werden erreichbare Felder geprüft. Änderungen an der Probe verwerfen den Vergleich. Vorbereitete Gegner und laufende Sitzungen bleiben unverändert.

## Planung → Kartenregeln & Räume

- **Auswahl** sammelt Stamps per Klick und Rahmen. Umschalt erweitert, Strg + Klick entfernt. Eine Gruppe lässt sich gemeinsam ziehen. Strg + C kopiert die Auswahl, Strg + V und ein Klick setzen die Kopie am Ziel ab. Ein Rahmen nimmt auch die gemalten Regelfelder mit. Interne Schaltungen bekommen neue Kennungen.
- **Gebiete** zeichnet Kollision, Deckung, Übergänge, schwierigen Boden und Gefahren direkt in den Plan. Die Pinselbreite zählt Hexfelder. Die Füllfunktion bearbeitet ein zusammenhängendes Gebiet. **Durchgang freilegen** überstimmt auch erkannte Hindernisse. Für Feuer, Giftwolke und Elektrizität gilt die gewählte Schadensregel jeweils auf der ganzen Karte.
- **Prüfen** markiert abgetrennte Felder rot und unerreichbare Ziele gelb. Auch Außenflächen zählen als abgetrennt. Prüfe zuerst die Eingänge. Die Sichtprobe verwendet eine gewählte Startposition oder einen Klickpunkt und die eingestellte Nachtsicht. Für Schüsse, Kreise, Linien und Kegel Ausgangspunkt und Ziel anklicken. Den Sichtmodus für die Spielsitzung hier separat einstellen.
- **Verknüpfen** weist dem ausgewählten Objekt eine Funktion, einen Auslöser und bei Bedarf ein Ziel auf derselben oder einer anderen Karte zu. **Schaltung testen** dient der Probe. Für die spätere Szene braucht echte Beute eine Zuordnung zum Szeneninventar. Geheime Aufgaben in der Erzählerwerkstatt anlegen. Ebenenwechsel bleiben bei der Spielleitung.
- **Verlauf** legt einen lokalen Speicherstand mit Bildern und Karten an. Vor der Wiederherstellung wird der aktuelle Entwurf gesichert. Für andere Geräte das Projekt separat als ZIP exportieren.

## Arbeiten am Kartentisch

Der Katalog enthält 36 Stamps. Ältere Projekte erhalten die fehlenden Standardmotive beim Öffnen. **Natur & Ruinen** enthält unter anderem die gestürzte Säule, das Steinbecken und den Baumstamm mit einstellbarer halbhoher Deckung. Unter **Planung → Kartenregeln & Räume → Verknüpfen** lässt sich einem Objekt eine Funktion geben. Fallen und Rätsel lassen sich separat unter **Planung** vormerken.

1. **Öffnen** lädt ein Projekt-ZIP. Bilder lassen sich auch direkt auf die Kartenfläche ziehen. **+** ergänzt weitere Karten als Reiter. Direkte Bildlinks müssen den Abruf im Browser erlauben. Die Werkstatt übernimmt die Bilddaten und verwirft den Link.
2. Unter **Eigenschaften → Karteneinstellungen** das Hexraster an das Seitenverhältnis anpassen. Mit dem Lineal zwei Punkte anklicken. Wähle **Hexmittelpunkte** für ein Rastermaß oder **Bildpunkte · exakt** für die tatsächlich angeklickten Stellen und gib den Abstand in Metern an. Das ändert den Maßstab beider Bewegungsarten. Der Ausgangswert ist 1,5 m je Hex. Mit dem Mausrad oder zwei Fingern zoomen.
3. Im Katalog ein Motiv wählen und auf die Karte klicken oder direkt hineinziehen. **Eigene Stamps** liest weitere Bilder ins aktuelle Projekt ein. Freigestellte PNGs eignen sich besonders gut. **Ebenen** zeigt auch überlagerte, gesperrte und ausgeblendete Elemente. Dort lassen sich Ebenen direkt auswählen und zentrieren.
4. Über **Beim Setzen anzünden** den Startzustand wählen. Wandfackel und Feuerschale wechseln dabei schon im Katalog das Motiv. Nach dem Platzieren schaltet der Regler in **Eigenschaften** pro Objekt zwischen brennender und erloschener Grafik um. Halterung und Schalenrand bleiben an Ort und Stelle. Licht, Farbe, Flackern und Größe lassen sich einzeln ändern. Fackeln brennen bis zum Löschen. Andere Lichtquellen können eine Brenndauer haben. Die Lichtregel unter dem Regler nennt die festen Radien der Kampfkarte. **Freies Licht** kennt auch Zauberlicht und Blitze. Lediglich die grafische Darstellung reagiert auf die Regler für Leuchtkraft und Schein.
5. Mit **Schattenwand** eine Kante ziehen. Für bereits gemalte Säulen gibt es den runden **Schattenkörper**. Beide werfen Schatten und werden als Wände ins Kampfraster übernommen. **Schattenzone** legt eine dunkle Grundfläche an, die von Lichtquellen erhellt werden kann. **Arbeitslicht** erleichtert die Bearbeitung dunkler Bereiche.
6. Unter **Planung → Gemalter Behälter** einen bereits gezeichneten Fundort markieren. An platzierten Behältern und Gegenständen direkt **Gegenstand hinzufügen** wählen. Es gibt Projektbeute, das Güterverzeichnis und frei benannte neue Funde. Ein eigener Eintrag ist ein Auftrag für die spätere Ausarbeitung.
7. Unter **Planung** lassen sich Fallen, Herausforderungen, Rätsel, Gefahren, Erzählungen und Notizen am vorgesehenen Ort vormerken. Auslöser, Radius, Geheimhaltung, Bearbeitungsstand und Notiz ausfüllen. Die Spieleransicht zeigt zugelassene Begegnungshinweise als Fragezeichen. Sie simuliert Lichtschalter auf einer Kopie. Ein Wechsel der Karte beendet den jeweiligen Lichtversuch. Das Ausführen der geplanten Ereignisse erfolgt erst nach ihrer Umsetzung in der Szene.
8. **Speichern** hält einen Arbeitsstand in IndexedDB. Der Browser speichert Änderungen auch automatisch. Vor dem Wechsel von Browser, Port, Offline-Datei oder Projekt eine ZIP sichern. **Öffnen → Leeres Projekt beginnen** trennt neue Projekte von bisherigen Karten, Beutetabellen und eigenen Stamps. Die Originaldateien bleiben erhalten.

## Hexraster an der Zeichnung ausrichten

**Ausrichten** neben **Hex** öffnet die Vorschau für die aktuelle Karte. Ziehe das Raster mit Maus oder Finger oder tippe auf die Mitte einer gemalten Säule. Der goldene Ring zeigt die eingerastete Feldmitte. Für eine bereits markierte Säule kannst du **Auf ausgewähltes Objekt ausrichten** verwenden.

- Die Pfeiltasten und die Schaltflächen − und + verschieben das Raster um einen Bildpixel, **Umschalt + Pfeiltaste** um zehn. Die Regler zeigen den Versatz im Originalbild. Damit alle Feldmitten auf der Karte bleiben, reicht der Versatz bis zur halben Feldbreite bzw. -höhe in jede Richtung.
- Mit dem Mausrad oder den Zoomtasten kannst du eine Stelle vergrößern. **Karte bewegen**, Ziehen mit gedrückter Umschalttaste oder die mittlere Maustaste bewegen den Bildausschnitt. **Versatz auf null** stellt den Ursprung wieder her. **Zurücksetzen** verwirft auch Größenänderungen seit dem Öffnen.
- **Übernehmen** speichert die Ausrichtung pro Karte. **Esc** verwirft die Vorschau, **Strg+Z** nimmt die Übernahme zurück. Die Stamps und Markierungen bleiben am Bild verankert. Kontrolliere neu zugeordnete Felder an schmalen Durchgängen und Wänden. Feldgröße und Meter pro Hex bleiben beim Verschieben erhalten.
- Falls Startpunkte nach der Verschiebung auf ein Hindernis oder dasselbe Hex fallen, zeigt die Vorschau unten den betroffenen Feldnamen. Korrigiere den Versatz oder verschiebe den Startpunkt in der Werkstatt. Im Projekt bleiben alle Markierungen erhalten.
- Der Projekt- und Kampfexport speichern den Versatz als `gridOffset` in Einheiten des Feldmittenabstands. Positive Werte gehen nach rechts und unten. Ältere Projekte beginnen bei null.

## Maßstab mit Vergleichsfiguren

**Maßstab** oben am Kartentisch oder **Eigenschaften → Hexraster → Vergleichsfiguren** öffnet die Vorschau. Auf dem Handy startet Gawain allein. **Alle fünf anzeigen** stellt die Figuren nebeneinander.

- Barbas misst als kleine Figur 0,6 Hex, Gawain als Mensch 1 Hex, der Bär 1,5 Hex, der Troll 2 Hex und der Riese 3 Hex. Das sind Vergleichsbreiten für die Kartenplanung. Die Figuren erhalten dadurch keine neuen Kampfwerte.
- Ziehe eine Figur neben eine gemalte Tür, einen Tisch oder einen Durchgang. Ziehe den goldenen Griff nach links, um Figur und Hexfelder gemeinsam zu verkleinern. Nach rechts werden beide größer. Es gehen auch der Schieberegler, die Tasten − und + oder Alt mit dem Mausrad.
- Das normale Mausrad und die Schaltflächen auf der Karte zoomen nur die Ansicht. Ziehe den Hintergrund zum Verschieben. **Einpassen** zeigt die ganze Karte, **Zentrieren** holt die Vergleichsfiguren zurück.
- **Übernehmen** ändert Spalten und Reihen dieser Karte und belässt die Meter pro Hex. Das Seitenverhältnis des Bildes bestimmt die mögliche Feldzahl bis maximal 96 × 72. Die Werkstatt erhält die Bildpositionen der Stamps und berechnet die zugehörigen Hexfelder neu. Wände und enge Durchgänge im Raster nachprüfen. Mit **Strg+Z** lässt sich der gesamte Maßstabswechsel zurücknehmen. **Abbrechen** oder **Esc** verwirft die Vorschau. Die Vergleichsfiguren erscheinen weder im Projekt noch im exportierten Bild oder in der Kampfliste.
- In der Szene gibt es dieselbe Vorschau unter **Kartenbild & Maßstab → Hexgröße mit Vergleichsfiguren**. Dort behalten bestehende Einträge ihre Hexkoordinaten. Prüfe deshalb ihre Lage auf dem Bild. Eine Verkleinerung der Feldzahl darf keine belegten Felder abschneiden. Bei einer vorbereiteten Karte am besten vor der Platzierung von Begegnungen kalibrieren.

## Stamps direkt bearbeiten

Das gewählte Motiv folgt dem Mauszeiger. Über der Karte lassen sich Winkel und Größe schon vor dem Setzen einstellen. Nach einem normalen Klick bleibt der neue Stamp ausgewählt. Zum erneuten Auswählen mit **V** auf das Motiv klicken oder **Ebenen** verwenden. Bei gesperrten oder ausgeblendeten Ebenen zuerst die Sperre lösen bzw. die Ebene einblenden.

- **Ziehen** verschiebt den Stamp. Der runde Griff dreht ihn frei, mit Umschalt in 15°-Schritten. Der Eckgriff ändert die Größe proportional. Für exakte Werte die Grad- und Meterfelder verwenden. Auf Touchscreens zeigt **Bearbeiten** weitere Eigenschaften.
- **Serie** übernimmt das gewählte Motiv, seine Größe, Drehung und Spiegelung. Die Beleuchtung folgt **Beim Setzen anzünden**. Beute und Notizen bleiben beim Original. Für eine vollständige Kopie Alt beim Ziehen halten.
- **Einrasten** setzt den Mittelpunkt beim Platzieren und Ziehen auf die nächstgelegene Hexmitte. Die Pfeiltasten erlauben weiterhin Feinkorrekturen. **Hex** in der oberen Ansichtsauswahl zeigt das Raster unabhängig davon an.
- Ein Klick auf das kleine Motiv mit Lupe vergrößert die Auswahl. **?** neben dem Zoom öffnet die Bedienhilfe. **Esc** während einer Geste verwirft die Vorschau. Erst das Loslassen übernimmt die Bewegung als einen Schritt.

| Taste | Funktion |
| --- | --- |
| V, H, Leertaste | Auswählen, Verschieben oder vorübergehend schieben |
| B, W | Gemalten Behälter markieren, Wand ziehen |
| F, G, P | Einpassen, Hexraster, Spieleransicht |
| Q, E oder R | 15° nach links, 15° nach rechts. Umschalt+R dreht nach links |
| Umschalt+Mausrad, Alt+Mausrad | Drehen, Größe ändern |
| − / +, M, S | Größe ändern, horizontal spiegeln, Einrasten umschalten |
| I, Umschalt+Klick | Serie umschalten oder das Setzen für weitere Klicks aktiv halten |
| Z, F | Auswahl vergrößern, ganze Karte einpassen |
| Pfeiltasten | Um einen Bildpixel verschieben, mit Umschalt um zehn |
| Alt+Ziehen | Eigenständige Kopie mit Licht, Beute und Notizen am Ziel ablegen |
| Strg+D, Entf | Duplizieren, Löschen |
| Strg+Z, Strg+Y, Strg+S | Rückgängig, Wiederholen, lokal speichern |
| Esc | Werkzeug beenden oder Spieleransicht verlassen |

## Licht, Wetter und Gelände

- Wähle eine Fackel, eine Laterne oder ein freies Licht. Unter **Lichtquelle → Lichtform** reichen die Öffnungen von 15° bis zum Rundumlicht. **Richtung am Motiv** dreht den Lichtkegel zusätzlich zur Drehung des Stamps. Bei 0° zeigt das ungedrehte Licht nach oben, bei 90° nach rechts. Ältere Quellen strahlen rundum.
- Unter **Planung → Wände suchen** markiert die Werkstatt gerade Kontrastkanten. Prüfe die goldenen Vorschläge vor der Übernahme. Auch Möbel, Schatten und Bildränder können erkannt werden. Einzelne Linien lassen sich anschließend verschieben und löschen. **Strg+Z** nimmt die Übernahme zurück. Mit **W** ziehst du selbst eine Wand von Punkt zu Punkt. Für eine Lichtöffnung die Wand in getrennte Abschnitte gliedern und dem mittleren Abschnitt **Lichtöffnung** zuweisen. Für einen begehbaren Durchgang mindestens ein Hex freilassen.
- **Licht und Deckung** steuert die Wirkung. Massiv sperrt Weg, Sicht und Licht. Eine Lichtöffnung lässt Licht durch und sperrt Weg und Schüsse. Eine halbhohe Blockade wie ein Säulenstumpf wirft Halbschatten und gibt +2 RK gegen Fernangriffe. Eine spiegelnde Wand wirft einen schwachen Lichtschein zurück. Die Reflexion endet nach einem Rückwurf.
- Klicke ins Leere für **Atmosphäre**. Wähle die Helligkeit des Originalbildes und die gewünschte Tageszeit getrennt. Das Nachtprofil dunkelt ein bei Nacht gemaltes Bild nur leicht ab. **Arbeitslicht** und **Nachtsicht testen** dienen der Vorschau. Die echte Sicht hängt von der aktiven Figur und den Hexfeldern ab. Nebel folgt der Windrichtung. Regen und Windstreifen erscheinen im Freiland. Das Wetter beeinflusst keine Würfe.
- Für Schatten, Wasser und Höhen gibt es Kreise, Ellipsen und Rechtecke. Größe und Drehung bestimmen die erfassten Feldmitten. Positive Höhen markieren Erhebungen und negative Werte Senken. Wasser erzeugt Nässe mit den bestehenden Feuer- und Blitzregeln. Vor dem Export im Hexraster besonders schmale Türen, Wände und Wasserläufe überprüfen.

## Drei Ebenen vorbereiten und spielen

1. Jede Ebene als eigene Karte im Projekt bearbeiten. Unter **Planung** den Gruppeneingang **E** und freie Gegnereintritte **G** setzen. Für eine genaue Aufstellung je Figur ein eigenes Feld vorsehen. Der optionale Parteiname muss zur Seite in der Kampfliste passen. Namen, Identitäten und Aufträge für spätere Gegner nur in die private Notiz schreiben.
2. **Projekt für Codex** sichert alle Ebenen und Aufgaben zusammen. Für das Schlachtfeld pro Ebene **Schlachtfeld · Regeldaten** und **Schlachtfeld · Grundbild** exportieren. Das Grundbild enthält sichtbare Stamps. Geheime Figuren vorher ausblenden. Die JSON-Datei enthält Gelände und leere Eingänge. Keine geheimen Texte in Karten- oder Parteinamen schreiben.
3. Pro Ebene eine eigene interaktive Szene verwenden, damit die Wege, Beute und Ereignisse getrennte Verläufe behalten. Unter **Karte einrichten → Vorbereitete Karte übernehmen** die Regeldaten einlesen. Anschließend unter **Kartenbild & Maßstab** den freigegebenen Bildlink oder Projektpfad des Grundbilds eintragen. Private lokale Dateien bleiben bis zur Freigabe offline. Importe erzeugen keine Inventargegenstände, Fallen, Kämpfer oder automatischen Szenenwechsel. Geplante Inhalte über das Szeneninventar und die Szenenelemente der jeweiligen Ebene verknüpfen.
4. Zum Erkunden unter **Aufstellung** eine Figur wählen und **Gewählte Figur am Eingang einsetzen** verwenden. Bei einer Kampfankündigung bleiben die zuletzt erreichten Felder erhalten. Neue Kämpfer werden im Entwurf der Kampfliste aufgestellt. Wenn du Eintrittsfelder erst in der Kampfliste einzeichnest, wähle danach **Neue Kämpfer an Eingängen aufstellen**. Unter **Versetzen** lässt sich die Position korrigieren. Erst die bestätigte Ankündigung oder das bestätigte Hinzufügen übernimmt die Kämpfer in die Szene.

## Übergabe

**Exportieren → Projekt für Codex** enthält private Spielleitungsinformationen. Das ganze ZIP ist wieder einlesbar. Für das Teilen eines einzelnen Bildes **Aktuelle Karte als PNG** verwenden. Dieses Bild zeigt die Beleuchtung ohne Bedienoberfläche, Raster und Hinweiszeichen. Sichtbare Objekte bleiben erkennbar. Vertrauliche Requisiten vorher unter **Ebenen** ausblenden.

- `manifest.json` enthält den bearbeitbaren Stand im Format `aleria.kartenwerkstatt`, Version 1. `rotation` speichert den Winkel in Grad im Uhrzeigersinn, `size` die Größe in Metern und das optionale `flipX` die horizontale Spiegelung vor der Drehung. `maps/` enthält unveränderte Hintergründe, `stamps/` den Grundkatalog und die Grafiken, `tokens/` eigene Motive und `items/` eingebettete Beutebilder.
- `stamps/catalog.json` enthält für Wandfackel und Feuerschale das erloschene Bild unter `src` und das brennende unter `litSrc`. Der Schalter `on` entscheidet über das aktive Bild. Bei älteren Projekten ergänzt die Werkstatt die beiden fehlenden PNGs aus ihrem Katalog. Sie liegen beim nächsten Speichern und Exportieren bei.
- `CODEX.md` erläutert die Lage und Zuordnung. `aufgaben.json` sammelt offene, aktive Vormerkungen. `preview/` enthält beleuchtete Momentaufnahmen. Die Animation wird beim Öffnen neu berechnet.
- `kampfkarte/` enthält pro Karte über `readField` geprüfte Entwürfe. `zuordnung/` verbindet IDs, Schalter, Regelwerte, Beutezeilen und Notizen. Hexkoordinaten beginnen in Dateien bei 0 und in der Anzeige bei 1. Die Hintergrundgrafik bleibt separat erhalten. Die späteren Szenengegenstände und Trigger werden beim Einbau verknüpft.
- Bei mehr als 128 aktiven Lichtquellen oder 300 Beutezeilen pro Karte bleibt der vollständige Entwurf im Archiv. Die betroffene Kampfprojektion entfällt mit einem Hinweis. Grenzen des lokalen Imports sind 100 MB pro Bild, insgesamt 650 MB für Manifest und Bilddaten, 80 Karten und 200 eigene Stamps.
- Es gibt keine automatische Veröffentlichung, keine Buchung und keinen Schreibzugriff auf Spielstände. Unveröffentlichte Projekte, Offline-Pakete und Prüfbelege außerhalb von Repository und Webserver ablegen.

## Zuständigkeiten und Prüfung

`movement/` kapselt die Laufprobe. `world.mjs` übersetzt die Karte in Meter, `navigation.mjs` prüft freie Wege, `hex-course.mjs` bindet die Kampfregeln ein und `trial.mjs` verwaltet den flüchtigen Probezustand. `session.mjs` und `storage.mjs` kapseln Verlauf, Assets und den privaten Entwurf. `catalog.mjs` definiert den Katalog. `field.mjs` übernimmt Geometrie, Sicht und Validierung aus dem Kampfsystem. `lighting.mjs` berechnet die Lichtpolygone. `scene.mjs` rendert Bild und Ebenen. `stage.mjs` steuert den Ausschnitt und die Zeigereingaben. `workbench.mjs`, `inspector.mjs`, `controls.mjs` und `app.mjs` verbinden Oberfläche und Aktionen. `project.mjs` definiert das Archiv. `transfer.mjs` betreut den Dateiaustausch. JSZip kommt aus der vorhandenen lokalen Bibliothek.

```powershell
node --test --test-reporter=spec Vorschau/tests/preparation-overview.test.mjs Vorschau/tests/kartenwerkstatt.test.mjs Vorschau/tests/kartenwerkstatt-bewegung.test.mjs AleriaAlmanach/tests/battlefield-environment.test.mjs AleriaAlmanach/tests/battlefield-light.test.mjs AleriaAlmanach/tests/combat-torch.test.mjs AleriaAlmanach/tests/battlefield.test.mjs AleriaAlmanach/tests/battlefield-architecture.test.mjs
node Vorschau/tests/kartenwerkstatt-bewegung.browser.mjs
npm --prefix AleriaAlmanach run check:templates
```
