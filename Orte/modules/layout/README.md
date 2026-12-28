# Text und Begleitbild auf Ortsseiten

`place-paired-panels.css` ergänzt das Weltatlas-Raster auf `grossstadt.html` und seiner Vorlage. Einleitung, Hintergrund mit Lage und Verwaltung, Zeitungsblatt, Bezirke und Militär verwenden dieselbe Struktur.

- Die Überschrift in `orte-paired-heading` überspannt die ganze Seite. Die nächste Zeile `orte-paired-row` enthält links die Textzelle `orte-paired-copy` und rechts das Begleitbild, die Infobox oder die aktive Zeitungsausgabe.
- Oberhalb von 800 px bestimmt die rechte Spalte die Höhe. CSS-Größencontainment begrenzt den Text auf dieselbe Höhe. Nur bei Überlauf scrollt die per Tastatur erreichbare Region `orte-paired-scroll`.
- Fehlt ein Bild, nutzt der Text die ganze Breite. Ein eigenständiger Link zur Militäransicht bleibt unter dem Text erreichbar. Bis einschließlich 800 px und im Druck folgen Text und Bild untereinander im freien Textfluss.
- Absätze, Listen und aufgeklappte Händlerbeschreibungen nutzen die verfügbare Spaltenbreite. Bei kurzem Hintergrundtext kann der [Weltatlas](../../../modules/world-codex/README.md#text-neben-bild-oder-infobox) die Fakten rechts auf zwei Spalten verteilen. Die gemeinsame Unterkante und der freie Textfluss auf kleinen Bildschirmen bleiben erhalten.

Ausgeblendete Features behalten ihr natives `hidden`-Verhalten im gemeinsamen `codex-documents.css`. Die vorhandenen Ortsdaten entscheiden über Bezirke: Kleine Siedlungen haben keine; die größeren Städte führen ihre Bezirke weiter.

## Zugehörige Inhaltsmodule

`../flavor/place-flavor.mjs` stellt explizit markierte Flavorszenen als native, zunächst geschlossene `details` dar. Eine bestehende Unterüberschrift kann `flavor: true` erhalten. Die folgenden Absätze gehören bis zur nächsten strukturierten Rubrik zur Szene. Alternativ ist ein verschachtelter Block `{ type: 'scene', text: 'Titel', paragraphs: [...] }` möglich. Unmarkierte Unterüberschriften bleiben normaler Fließtext. Sprecher, Klammerhandlungen und Erzähltext zwischen deutschen Redezeichen werden hervorgehoben, ohne Text zu ersetzen.

`../merchants/merchant-ratings.mjs` erkennt die bestehende Fünferskala und zeigt Münzen (Wohlstand), Siegel (Ruf), Banner (Einfluss). Andere Bewertungen bleiben im Wortlaut erhalten. Ein eigener Tabellen-Scrollbereich schützt Symbol- und Textbreiten auch auf Mobilgeräten.

Bei Ortstypen mit der Endung „stadt“ blendet `orte-grossstadt.js` die Zeilengruppe `data-orte-feature="personalities"` einschließlich der Verweise in beiden Inhaltsverzeichnissen aus. Das ist unabhängig von der Bezirksanzeige. Bei kleineren Orten ohne Einträge erscheint ein kurzer Hinweis. Vorhandene Persönlichkeiten behalten ihre Beschreibungen, Porträts und Zeilenstruktur. `../personalities/place-personalities.css` verantwortet Kontrast, Rubriken und drei wechselnde Farben je Person.

## Prüfung

`node --test Orte/tests/*.test.mjs` prüft Daten und Inhaltslogik. `node Orte/tests/place-layout.browser.mjs` prüft neun Orte bei 1920, 1440, 1024, 801, 800, 768 und 390 px. Der Test vergleicht Textbreiten und die Kanten der Begleitelemente, prüft beide Inhaltsverzeichnisse, Bezirke und Bewertungen und kontrolliert Tastaturbedienung, Flavorszenen und Druckansicht. Er benötigt einen lokalen Server auf Port 5500 (oder `ORTE_TEST_ORIGIN`) und Playwright (`PLAYWRIGHT_MODULE`, optional `PLAYWRIGHT_EXECUTABLE`). Mit `PREVIEW_OUTPUT` werden zusätzlich Screenshots gespeichert.
