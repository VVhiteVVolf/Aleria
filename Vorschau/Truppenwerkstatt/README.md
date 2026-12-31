# Truppen und Mannschaften

Die [Werkstatt](./index.html) ist über [Vorbereitungen](../index.html#administration) → Verwaltung erreichbar. Die Projektfassung verwendet ES-Module und lädt das öffentliche Figurenverzeichnis der Werkstatt per HTTP. Beim ersten Besuch öffnet sie einen bearbeitbaren Entwurf der Adroddwr Straeon. Später öffnet sie den zuletzt ausgewählten Entwurf.

## Eine Einheit aufbauen

1. **Neuer Entwurf** öffnet einen leeren Plan, vier bestehende Schiffsbesatzungen und acht Vorschläge für Land und See. Der Federkiel beim Namen benennt den Plan um.
2. **＋ Rolle** legt eine Rolle mit Rang, Rollenzeichen, Abteilung, Aufgaben und Anforderungen an. Die Anzahl erzeugt einzelne Posten. Eine vorhandene Rolle lässt sich auswählen oder über „Weitere Posten dieser Rolle“ vervielfältigen. Das stößt keine Rekrutierung im Spiel an.
3. **Figuren** findet Personen über Namen, Familie, regionale Bezüge und ihre Rolle im offenen Entwurf. Eine Figur auf eine Karte ziehen oder zuerst den Posten, dann die Person wählen. Vor einer Ablösung oder Versetzung fragt die Werkstatt nach. „Freigeben“ lässt den Posten im Plan.
4. Über **Posten finden** lässt sich auch der dritte von sechs freien Matrosen direkt aufrufen. Felder der Rolle gelten für alle zugehörigen Posten. „Rolle für diesen Posten abtrennen“ erlaubt eigene Aufgaben und einen abweichenden Rang.
5. Mit **Entwürfe** zwischen Plänen wechseln, einen Plan kopieren oder einen Entwurf als eigene Datei sichern.

## Rollenzeichen auswählen

Auf das runde Zeichen am Porträt oder das Plus einer leeren Karte klicken. Der Katalog öffnet sich auch über das Zeichen im Rollenformular. Die Suche erfasst alle 67 Motive aus den fünf neuen Paletten und den bisherigen Amtszeichen. „Keines“ entfernt das Bild.

Bei mehreren Posten derselben Rolle gilt die Wahl standardmäßig für alle. „Nur dieser Posten“ speichert eine Ausnahme direkt auf der Karte. Aufgaben und Rang bleiben gemeinsam. Eine spätere Auswahl für alle Posten der Rolle ersetzt auch die Ausnahmen. Die Auswahlliste im Rollenformular gilt für die gesamte Rolle. Eigene Entwürfe behalten beim Laden ihre bisherigen Bilder.

Bildbelege im Quellrepository unter **AleriaAlmanach/docs/art/truppenwerkstatt-rollen-20261231**.

## Die Hierarchie ordnen

- **Reihen** öffnet die Aufteilung mit einer Vorschau. Die Eingabe `2 1 4 8` setzt bei 15 Posten zwei Karten in die erste Reihe, eine in die zweite, vier in die dritte und acht in die vierte. Für eine durchgehende Viererreihe je Zeile reicht `4`. Die letzte Zahl wiederholt sich, bis alle gewählten Karten verteilt sind. Standardmäßig zählt der Dialog sichtbare Karten. „Alle Posten aufklappen und einteilen“ schließt verborgene Zweige ein.
- **Andocken** funktioniert bei aktivem „Einrasten“. Die Karte auf die Mitte der neuen Führung oder direkt in den freien Platz darunter ziehen. Im waagerechten Aufbau liegt dieser Platz rechts. Die grüne Linie zeigt die neue Verbindung. Die Karte rastet am nächsten freien Platz ein. Ein eigener Unterposten lässt sich nicht zur Führung des Zweigs machen.
- **Loslösen** funktioniert durch Ziehen auf eine freie Fläche weiter unten. Sobald „Eigenständiger Zweig“ erscheint, lässt sich die Karte dort ohne übergeordnete Führung ablegen. Ihre Unterstellungen bleiben bestehen. Weitere Karten können an diesen neuen Anfang andocken.
- **Einreihen** funktioniert an den seitlichen Kartenrändern und im Zwischenraum der Reihen. Eine Anzeige wie „Reihe 2 · Platz 1“ zeigt den Platz vor dem Loslassen an. Die direkte Führung bleibt beim Einreihen erhalten.
- **Frei verschieben** geht ohne „Einrasten“ oder mit gedrückter Alt-Taste. Die Führung bleibt dabei auch bei größeren Abständen erhalten. „Unterstellte mitbewegen“ oder die Umschalttaste zieht den ganzen Zweig mit. Bei aktivem Einrasten rückt er an die nächste freie Kante, wenn nur wenig Platz fehlt. „Platz belegt“ warnt vor einer Überschneidung. Zum Abbrechen Escape drücken oder die Karte außerhalb der Zeichenfläche loslassen.
- **Nur die Linie ändern** geht per Maus und Touch. Eine Verbindung oder die Raute des unterstellten Postens auf die neue Führung ziehen. Zum Lösen die Linie auf einer freien Stelle der Zeichenfläche ablegen. Die Karten behalten ihre Position. Ein unzulässiges Ziel wird rot markiert.
- **Ohne Ziehen** die Linie oder Raute anklicken und anschließend die neue Führung wählen. „Aus Liste“ öffnet das Feld „Unterstellt“, „Lösen“ oder die Entf-Taste trennt die Verbindung, Esc bricht ab. Die Auswahl „Eigenständig · ohne Führung“ löst eine Unterstellung ebenfalls. Beim Entfernen einer Stelle rücken ihre direkten Unterposten eine Ebene auf.
- **Eingeklappte Zweige** bleiben beim Zuordnen geschlossen. Sichtbar werden nur die hinzugefügten Posten und gegebenenfalls der benötigte Weg zu einer verdeckten Führung. Das Plus zählt die noch verdeckten direkten Unterstellungen. In neuen Vorlagen öffnet es zunächst nur eine Ebene. Das Minus klappt die direkten Unterstellungen samt ihren Zweigen ein.
- **Kompakt** zeigt die Führung, die erste Ebene und den Weg zur ausgewählten Karte. Die Befehlskette bleibt erhalten. „Alle öffnen“ zeigt die gesamte Mannschaft. „Senkrecht“ und „Waagerecht“ berechnen die Anordnung neu.
- **Einpassen** oder ein Doppelklick auf freie Fläche zeigt alle sichtbaren Karten. Unter 50 Prozent Zoom holt ein Klick auf eine Karte diese zum Lesen heran.
- Die leere Fläche ziehen oder mit den Pfeiltasten bewegen. Das Mausrad oder die beiden Zoomtasten ändern den Maßstab. „Zum Posten“ holt die ausgewählte Stelle in die Mitte. Auf dem Handy öffnen „Figuren“ und „Posten“ die beiden Arbeitsbereiche als Seitenleisten.
- Rückgängig und Wiederholen gelten für die letzten 50 Änderungen im geöffneten Entwurf. Nach einem Sprung in eine entfernte Reihe holt „Rückgängig“ die frühere Auswahl zurück ins Bild. Ein Wechsel des Entwurfs setzt diesen Verlauf zurück.

## Daten und Austausch

Die Werkstatt speichert unter `aleria.truppenwerkstatt.v1` im jeweiligen Browser. Bei einem Konflikt mit einer Änderung aus einem zweiten Tab bleibt dessen Stand erhalten. Den eigenen Plan vor dem Neuladen als Datei sichern. Bei einem beschädigten Eintrag lassen sich die übrigen lesbaren Entwürfe einzeln exportieren. Die Werkstatt überschreibt den beschädigten Speicher dabei nicht. Eine lokal geöffnete Vorschau und eine Webadresse haben getrennte Browserspeicher.

**Entwurf exportieren** erhält Rollen, Personen, Positionen und eingeklappte Zweige. „Importieren“ fügt diese Datei als weiteren Plan hinzu. Die Werkstatt weist doppelte Besetzungen derselben Figur, fehlende Führungen und kreisförmige Unterstellungen zurück.

**Almanach-Modul** erzeugt eine Datei für den Einzelimport im Bereich Gruppen → Truppen und Mannschaften. Der bestehende Renderer `buildHierarchyPage` gliedert die Posten nach Abteilung und Ebene. Die direkte Führung steht in den Kartendetails. Die freie Position auf der Arbeitsfläche gehört zum Werkstattentwurf. Die Grenzen des Almanachs liegen bei zwölf Reitern mit je 32 Reihen zu maximal zwölf Karten. Bei Überschreitung zeigt der Export einen Hinweis. Die Werkstatt aktualisiert keine Schiffsbücher, Gruppenakten oder Onlinedaten.

Die Besetzungen der vier Schiffe stammen aus den jeweiligen Schiffsbüchern. Die Unterstellungen sind Vorschläge, soweit sie nicht ausdrücklich belegt sind. Die Personen stammen aus den beiden Verzeichnissen der Herrschaftsverwaltung und einer Ergänzung aus den Schiffsbüchern. Neue Porträtsammlungen vor der Aufnahme in `candidates.mjs` auf öffentliche Verwendbarkeit prüfen.

## Pflege und Prüfung

`build-ship-templates.mjs` übernimmt Stellen und Figuren aus den Schiffsquellen. Nach Änderungen dort den Builder ohne `--check` ausführen und die erzeugte Datei prüfen. Die Aufgabentexte und Vorschläge für die Gliederung liegen in `ship-duties.mjs` und `duty-plans.mjs`.

`scripts/build-candidates.mjs` erstellt aus den beiden Verwaltungsquellen und den zusätzlichen Bordfiguren das Suchverzeichnis der Werkstatt. Die Browseransicht lädt nur diese Auswahl. Nach Änderungen an den Quellen zuerst die Schiffsvorlagen und dann das Suchverzeichnis aktualisieren.

```powershell
node Vorschau/Truppenwerkstatt/build-ship-templates.mjs --check
node Vorschau/Truppenwerkstatt/scripts/build-candidates.mjs --check
node --test Vorschau/tests/truppen-karten.test.mjs Vorschau/tests/truppen-reihen.test.mjs Vorschau/tests/truppenwerkstatt.test.mjs Vorschau/tests/truppen-templates.test.mjs Vorschau/tests/truppen-candidates.test.mjs Vorschau/tests/preparation-overview.test.mjs Vorschau/tests/truppen-linien.test.mjs Vorschau/tests/truppen-kombinationen.test.mjs Vorschau/tests/truppen-entwuerfe.test.mjs Vorschau/tests/truppen-folgen.test.mjs
npm --prefix AleriaAlmanach run check:templates
node Vorschau/tests/truppenwerkstatt.browser.mjs
```

Der Browserlauf verwendet einen temporären lokalen Server und frische Chrome-Kontexte. Über `TRUPPENWERKSTATT_BROWSER_OUTPUT` lässt sich ein Zielordner für getrennte Prüfläufe wählen.
