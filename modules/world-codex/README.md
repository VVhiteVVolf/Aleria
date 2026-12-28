# Weltatlas: Atlas & Chronik

Länder, Grafschaften, Herrschaften, Orte, Städte, Zünfte sowie große und kleine Häuser verwenden die Handbuchgestaltung. Einband, Papier, Rahmen, Schriften, Tasten und Symbole stammen aus [den gemeinsamen Handbuchmaterialien](../../shared/handbook/handbook-ornaments.css). Bestehende Karten, Wappen und Porträts bleiben die Bildquellen. Die Verwaltung behält ihre eigene Gestaltung.

## Einbindung und Zuständigkeit

Die aktiven HTML-Einstiege einschließlich ihrer Vorlagen laden `world-codex.css?v=20261018c` und `codex-navigation.mjs?v=20261018c` über dokumentrelative Pfade, damit die Ressourcen auch unter einem Vorschau-Unterpfad erreichbar sind. Die Body-Klasse `world-codex` aktiviert die Gestaltung. Da die vorhandenen Register weiterhin dieselben Vorlagen öffnen, erhalten auch bestehende und künftige Dateneinträge das Design. Die Hausvorlagen unter `_template/` leiten bereits auf die gemeinsam gestalteten Hausseiten weiter. Kontinentübersichten behalten ihre eigene kompakte Atlasgestaltung in `Kontinente/assets/css/kontinente-overview.css`.

- `codex-foundation.css`: Farben, Schrift, Papier, Überschriften, Seiteneinfassung, Kapitelnavigation und Druckansicht.
- `codex-territories.css` gestaltet Länder und Herrschaften. `codex-territory-registers.css` ergänzt die Register und ihre Suchfelder.
- `codex-documents.css` stellt das gemeinsame Dokumentlayout für Orte, Zünfte und Häuser einschließlich der Infotabellen und des seitlichen Inhaltsverzeichnisses bereit.
- `codex-places.css`, `codex-houses.css` und `codex-guilds.css` gestalten die Fachansichten des jeweiligen Seitentyps. Historische Hausporträts und Beschreibungen stehen bei schmalen Ansichten untereinander.
- Die eigenständigen Hofchroniken verwenden [court-chronicles.css](../../Kontinente/modules/kingdom-court/court-chronicles.css). Die Ämterverzeichnisse sind davon ausgenommen. Die Ortsansicht der Streitkräfte lädt [military-view.css](../../Orte/modules/military/military-view.css).
- `codex-navigation.mjs`: zusätzliche Kapitelnavigation außerhalb des bearbeitbaren Inhalts. Native Links und `details`, lokale Listener, keine neuen globalen Zustände.
- `codex-territory-headings.mjs`: erkennt die bereits im Inhaltsverzeichnis benannten Kapitel älterer Exporte auch nach asynchroner Inhaltsaktualisierung. Ergänzt ausschließlich Klassen, Anker und Überschriftensemantik.
- `Kontinente/modules/territory-directory/reference-tables.mjs` und `.css`: eigenständige Basisdarstellung sichtbarer Reichs-, Verwaltungs-, Institutions- und Ahnentabellen. Der Landesadapter übernimmt die Aktualisierung, unabhängig von der zusätzlichen Codex-Navigation. Statisch markierte Tabellen sind bereits vor der Skriptausführung lesbar. Haus-, Siedlungs- und Verwaltungsquellen sind ausdrücklich ausgenommen: deren Inline-Merkmale bleiben Metadaten für ihre zuständigen Adapter.

Die Quelldokumente behalten alle Inhalte und Datenbindungen. Nur die äußeren Layouttabellen werden über CSS als Raster dargestellt; fachliche Tabellen und Komponenten behalten ihre Aufgaben. Bestehende Listener und alle Firebase-Zuständigkeiten bleiben erhalten. Die wenigen `!important`-Deklarationen ersetzen explizite Pixelmaße und erzwungene Altformatierungen oder sichern das native `hidden`-Verhalten. Die gemeinsame Verwaltungszeile und ihre Dialoge behalten ihr eigenes Modul.

Auf großen und kleinen Hausseiten stehen Übersicht und Geschichte/Traditionen neben Bild und Infobox. Auf ausdrücklichen Nutzerwunsch vom 18. Oktober 2026 begrenzen gekoppelte Lesespalten den langen Text auf die Höhe der rechten Seite. Kapitel 4 und 5 bleiben anschließend eigene Abschnitte außerhalb dieser Scrollflächen. Abschnittsschlüssel, Texte, Nummern und Anker bleiben erhalten. Das Herrschaftsbanner nutzt weiterhin die ganze innere Breite und seine natürliche Höhe ohne Beschnitt.

Städte und Herrschaften nutzen dieselben Hauskarten unter `Kontinente/modules/territory-directory/`. Die separate Stadt-Häusertabelle, deren Mobilstyles sowie die alten Beispielzeilen in beiden Ortsvorlagen sind entfernt. `Orte/assets/js/orte-place-houses.js` übersetzt nur die vorhandenen Ortsdaten. Ab acht Einträgen ergänzt `directory-browser.mjs` eine lokale Suche, bei mehreren Gruppen auch einen Gruppenfilter. Text-, Wappen- und Linkquellen bleiben bei den jeweiligen Adaptern. Filterzustände überstehen asynchrone Ansichtsaktualisierungen; Druckansichten zeigen das vollständige Register.

Ortsbeschreibungen neben Karten und Infoboxen haben eigene Scrollflächen, damit lange Texte keine Leerflächen unter dem Begleitbild erzeugen. Komplexe Tabellen können auf kleinen Displays innerhalb ihres Abschnitts scrollen. Bilder behalten ihr Seitenverhältnis; für das große Hausmotiv wird eine feste Bildfläche mit `object-fit: contain` genutzt. Der vorhandene Inhaltsknopf bleibt erreichbar und liegt unten links. Die zusätzliche Kapitelnavigation bleibt am oberen Rand und ist mit der Tastatur sowie Escape bedienbar. Die Ortsmodule für Flavorszenen, Händlerbewertungen, Persönlichkeiten und Textflächen sind unter [Ortslayout](../../Orte/modules/layout/README.md) dokumentiert.

## Sicherung und Prüfung

Originale: [Old Design](../../Old%20Design/2026-09-18-Weltatlas/README.md). Das Design kann über die drei Einbindungen (zwei Ressourcen, eine Body-Klasse) pro Einstieg wieder entfernt werden.

`tests/codex.browser.mjs` startet selbst einen lokalen statischen Server. Playwright kann wie bei den bestehenden Kontinente-Tests über `PLAYWRIGHT_MODULE` und optional `PLAYWRIGHT_EXECUTABLE` bereitgestellt werden:

```sh
node modules/world-codex/tests/codex.browser.mjs
```

Der Test vergleicht 18 Ansichten mit den archivierten Originalen; mit `CODEX_BASELINE=HEAD` stattdessen mit dem Git-Ausgangsstand der aktuellen Änderungen. Geprüft werden vollständiger Text, Linkziele, Bildquellen/Bildbeschreibungen und bisherige Bedienelemente. Neue Register-Bedienelemente werden getrennt behandelt; Stadt-Hausdaten werden vollständig mitverglichen. Er prüft 1440, 768 und 390 Pixel, Kapitelsprünge, Fokus, Escape, den vorhandenen Ortsindex, Zeitungswechsel und Zunftdetails. Externe Bilddienste werden in diesen Tests blockiert; vorhandene Ersatzbilder werden vor dem Vergleich vollständig geladen.

`tests/register-refinement.browser.mjs` benötigt einen lokalen statischen Server (standardmäßig Port 5500). Er prüft die acht Referenzseiten und Haus Wyrm bei 1440, 1024, 768 und 390 Pixeln. Zusätzlich: vollständige Stadt-Hausdaten, keine verdeckten Kapitel 4/5, Suche, Gruppenfilter, Leerzustand, Zurücksetzen, unabhängige Register, Filtererhalt nach Inhaltsaktualisierung, Tastaturfokus und vollständige Druckausgabe. Optional speichert `DIRECTORY_SCREENSHOTS` Vergleichsbilder.

`tests/preview-tables.browser.mjs` prüft die gemeldeten VS-Code-Vorschaufehler zusätzlich ohne Designressourcen, ohne Skriptausführung und unter einem Vorschau-Unterpfad. Alle Referenzzellen benötigen lesbaren Textkontrast; rote Altflächen und die alte farbige Markierung von Kapitelnummern dürfen nicht erscheinen. Leere Tabellenstreifen bleiben als Quellen erhalten, sind aber ausgeblendet. Die Basisgestaltung gehört deshalb nicht ausschließlich in die optionale Codex-Schicht.

Zusätzlich erfolgreich geprüft: `Kontinente/tests/territory-directory.browser.mjs` (alle acht Herrschaften, Hausregister, Ränge, Personenlinks und Vorlagen) und `Kontinente/tests/administration-dialog.browser.mjs` (alle 16 Verwaltungsansichten einschließlich ihrer 316 Personenkarten).

Stand 18. Oktober 2026: Der Vergleich der 18 Ansichten mit dem Git-Ausgangsstand sowie sämtliche neuen Registerprüfungen bestehen. Die fachliche Suite für Kontinente, Orte und Häuser ergibt 89 erfolgreiche Prüfungen und elf ältere Fehler (unter anderem veraltete Familienzahlen, Bio-Fingerprints und Ortsdaten-Erwartungen). Eine zusätzliche schreibgeschützte HEAD-Ansicht derselben Testeingaben ergibt exakt dieselben elf Fehler. Die Designüberarbeitung verändert diese Daten nicht.

## Text neben Bild oder Infobox

Die Breite der Lesespalte bestimmt den Umbruch ihrer Absätze und Listen. Der äußere Papierbogen wächst bis zur gemeinsamen Aktenbreite. Der Rand hält die seitlichen Navigationstasten frei.

Bei Häusern, Orten und Zünften vergleicht `codex-fact-sheets.mjs` im vorhandenen Messdurchlauf die Höhe des Textes mit der Höhe seiner Infobox. Ab 68 rem verfügbarer **Zeilenbreite** und unter 45 % belegter Höhe verteilt `codex-documents.css` die Zeilen der Infobox auf zwei Spalten. Beschriftung und Wert bleiben zusammen. Der Vergleich erfolgt bei einspaltiger Infobox. Die Wahl bleibt bis zu einer Änderung von Inhalt, Breite oder Schrift bestehen, damit die verkürzte Infobox keinen ständigen Layoutwechsel auslöst. Druck und schmale Ansichten behalten die einfache Tabelle.

Die Nutzervorgabe vom 18. Oktober 2026 gilt für sämtliche parallelen Textspalten:
Langer Text erhält eine Scrollfläche, deren Unterkante mit dem rechts stehenden
Bild beziehungsweise der Infobox abschließt. Für Haus-, Landes- und ältere
Textspalten sind `codex-reading-panels.mjs` und `codex-reading-panels.css`
verantwortlich. Die bereits gekoppelten Stadtspalten (`orte-paired-copy`)
behalten ihr vorhandenes CSS-Containment aus `Orte/modules/layout/`.

- Die vorhandenen zweispaltigen Dokumentzeilen werden verwendet; Inhalte werden
  weder verschoben noch kopiert. `ResizeObserver` gleicht Bild-, Schrift- und
  Größenänderungen ab. Es gibt keine seitenweise festgeschriebenen Texthöhen.
- Scrollbare Spalten sind per Tastatur erreichbar. Kapitelanker öffnen auch
  Abschnitte innerhalb einer Scrollfläche. Maus-/Touch-Scrolling verwendet das
  native Browserverhalten und geht am Ende wieder in das Dokument über.
- Bei untereinander stehenden Spalten und beim Drucken gilt der vollständige
  normale Textfluss. Vorhandene innere Stadt-Lesepanels erhalten keine zweite
  Scrollfläche innerhalb derselben Spalte.
- Hauskapitel 4 und 5 bleiben eigene Zeilen außerhalb der Lesespalten. Die
  ausführliche Geschichte und die Traditionen behalten ihre Texte und Anker.

## Quellen und Register

Die Darstellung der Häuser und Orte gehört zu
`Kontinente/modules/territory-directory/`. Beschriftungen wie „Einordnung“ dürfen
nicht innerhalb des Wortes umbrechen. Nach dem Erzeugen eines Registers blendet
der Tabellenadapter dessen alte Quelltabelle ausdrücklich mit `hidden` aus;
dies darf nicht davon abhängen, ob vorher ein Scroll-Wrapper vorhanden war.

`tests/reading-panels.browser.mjs` prüft die gemeldeten vier Fehler einschließlich
Tastatur, Erreichbarkeit des Textendes, dynamischer Bildhöhe, Kapitelankern,
Mobil- und Druckansicht sowie verzögertem Aufbau der Herrschaftsseiten.

## Lesemenüs und Stammbäume

Auf Orts- und Zunftseiten hat jedes Inhaltsverzeichnis seinen eigenen Auslöser.
Ein Klick außerhalb schließt das offene Menü. Escape gibt den Fokus an den
Auslöser zurück. Bei fehlenden Orts- oder Hausdaten zeigt die Seite das Register
ohne Kapitelmenü. Die Ortsliste wählt die Vorlage nach dem Typ des Eintrags.

Bei Hausakten setzt der Renderer den Parameter `embed=1` nur für den eingebetteten
Stammbaum in der Leseansicht. Der Link unter dem Baum öffnet dieselbe Familie in
der vollständigen Ansicht. Die Quellakten behalten ihre ursprünglichen URLs.
Die Browserprüfung in `tests/codex.browser.mjs` vergleicht Familienziele und
Ansichtsmodi sowie die Beschriftung der ersten historischen Figurengruppe.
