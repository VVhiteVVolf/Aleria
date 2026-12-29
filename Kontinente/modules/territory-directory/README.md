# Gemeinsames Häuser- und Siedlungsregister

Die sichtbare Darstellung gehört diesem Modul. Bestehende Tabellenparser und strukturierte Herrschaftsdaten liefern normalisierte Einträge an dieselben Renderer. Das verhindert unterschiedliche Layouts zwischen Altseiten, neuen Herrschaften und Vorlagen.

## Zuständigkeiten

- `house-directory.mjs` stellt die lokale Spitze und die Zweige mit Wappen und Lehnsfolge dar. `renderFamilySections` erhält zusammen alle Gruppen der aktuellen Seite, damit die Folge über Rang- und Gebietsgrenzen hinweg aufgelöst werden kann. Einzelabschnitte wie bei Aldrimar können weiterhin `renderFamilySection` verwenden.
- `house-lineage.mjs` bildet die Lehnsfolge ausschließlich aus eindeutigen örtlichen Verweisen. Mehrdeutige Namen, Kreise und auswärtige Lehnsherren erzeugen keine zusätzlichen Karten. Die geografische Zuordnung erfolgt vorher in [shared/world-directory](../../../shared/world-directory/README.md).
- `house-outline.mjs` zeigt den Ortskopf, steuert die aufklappbaren Abschnitte und öffnet Suchtreffer. `house-register.css` gestaltet Ortskopf, Gruppen, Wappen und Lehnsfolge im Handbook-Stil.
- `settlement-directory.mjs` baut Wegmarken, Gebietsabschnitte und Einzelorte mit Hauswappen, Amtsträgern und Ortslinks. `settlement-tree.mjs` verbindet die Wappenauswahl mit dem Gruppenfilter und zeigt die übergeordnete Herrschaft bei Verweisen auf Unterseiten.
- `settlement-model.mjs` ordnet das Register nach den territorialen Eltern aus dem Kartenkatalog. `settlement-kind.mjs` unterscheidet Siedlungen, Einzelorte und herrschaftsfreie Wegmarken.
- `celtigerns-domains.mjs` verbindet die historische Tabelle mit dem öffentlichen Ortsregister. `celtigerns-authority.mjs` enthält die belegten örtlichen Ämter, Betriebe und Zugehörigkeiten.
- `directory-elements.mjs`: kleine gemeinsame DOM-Bausteine für Namen, Links und Definitionslisten. Ausschließlich lokale Verwendung innerhalb dieses Features.
- `directory.css`: vollständige Styles für diese Register und ihre Kartenansicht der Gebietskarte; eingebunden durch `assets/css/koenigreich.css`.
- `house-rank.mjs`: Beschriftung belegter Rangangaben; ein unbekannter Rang bleibt „Offen“.
- `directory-browser.mjs` bietet die lokale Suche für alle Ortsregister und ab acht Einträgen für Häuser an. `mountDirectoryBrowser(root, { kind, state })` arbeitet innerhalb des übergebenen Registers. `directoryState(root)` erhält Suchtext, Gruppe und die ausdrücklich gewählte Ansicht bei einer Neuerstellung. Die Suche benötigt keine Speicherung oder globalen Listener.
- `directory-view.mjs` und `directory-view.css` steuern die Detailliste und die große Kartenansicht für Häuser, auch in Städten. Mehr als zehn Einträge im gesamten Register starten als Detailliste, bis einschließlich zehn als Karten. Suchen verändert diese Vorgabe nicht. Nur eine ausdrückliche Nutzerwahl übersteuert den Standard bei späteren Datenaktualisierungen. Hervorgehobene Häuser bleiben auf ihrer eigenen Ebene. Beide Ansichten verwenden dieselben DOM-Einträge und Links.
- Die Detailliste zeigt pro Abschnitt ein durchgehendes Raster mit höchstens zwei Karten nebeneinander. Sitz, Lehnsherr und Rang haben feste Spalten. Auf schmalen Bildschirmen stehen Beschriftung und Wert jeweils in einer Zeile. Die große Ansicht und die Textsuche zeigen zusätzlich die Lehnsfolge über den jeweiligen Zweigen.
- `council-directory.mjs` und `council.css`: gemeinsame Portraitübersicht für den Rat und seine Amtsträger, einschließlich vorhandener Navigationszeilen.
- `legacy-council.mjs`: liest alte Politikstabellen und aktualisiert deren erzeugte Ansicht mit einem Observer je Tabelle. Quelle und Bildreihenfolge bleiben erhalten.
- `infobox.mjs` und `infobox.css`: klassifizieren bestehende Infoboxzellen, entfernen deren alte visuelle Inline-Formatierung und gestalten die Tabelle an ihrer bisherigen Position.
- `reference-tables.mjs` und `reference-tables.css`: lesbare Referenztabellen auch ohne Codex-Gestaltung oder Skriptausführung in Editor-Vorschauen. `kingdom-reference-table` markiert die bekannten Tabellen bereits im HTML. Leere Streifen erhalten `is-reference-spacer`, ihre Quellzeilen bleiben erhalten. Inline-Farben aus Alt-Exporten werden gezielt ersetzt; Haus-/Ortsquellen und Verwaltungsraster sind ausgeschlossen.

`assets/js/koenigreich.js` behält die Verantwortung für Hausseiten-Auflösung, Quellenzuordnung und Aktualisierung nach Inhaltsänderungen. Es steuert auch den gekapselten Adapter für alte Ratsübersichten. `assets/js/herrschaft-page.js` übergibt strukturierte Siedlungs- und Ratsdaten und meldet nach dem Aufbau der Seite `aleria:kontinente:content-ready`. Die reinen Renderer besitzen weder Registerzugriffe noch globalen Zustand, Observer oder eigene Firebase-Zugriffe.

Auch `Orte/assets/js/orte-place-houses.js` nutzt `renderFamilySections` und dieselben Styles. Der Ortsadapter behält seine eigenen Daten, Wappen-Platzhalter und Linkauflösung. Die Ortsgeschichte steht außerhalb der Einwohnersuche und zählt nicht zu den heutigen Familien.

Die bestehenden `kingdom-family-*`, `kingdom-domain-*` und `kingdom-place-*` Klassen bleiben für die Unterscheidung zwischen erzeugter Ansicht und bearbeitbarer Quelle erhalten. Der Hausregister-Container erhält zusätzlich `territory-directory`; Siedlungssektionen bringen diese Klasse selbst mit. Alte Inline-Exporte dürfen weiterhin ausschließlich ihre ursprünglichen Quellen und Bildnummern bearbeiten.

Quelltabellen für Häuser, Orte, Rat und Verwaltung tragen bereits im HTML
`hidden`. Sie sind ausschließlich Inhaltsquellen und erscheinen auch vor dem
Start der Renderer oder bei deren Ladefehlern nicht als alte Oberfläche.
Das gilt ebenfalls für die Königreichs- und Grafschaftsvorlagen.
Die Verwaltungsansicht behält ihre ursprüngliche Tabelle an derselben Stelle
und markiert ihr neues Raster mit `data-kontinente-generated-view`.
Auch der Lade-Fallback nach drei Sekunden darf keine Quelle entfernen:
Ein später eintreffender Inline-Export muss dieselben Tabellen-, Text- und
Bildnummern vorfinden. Wiederholte Inhaltsereignisse erzeugen kein zweites Raster.

## Datenübergabe

`renderFamilySection(section, { resolveHref })` erwartet `title`, optional `variant` und `cards`. Ein Haus enthält `id`, `name`, ein bereits erzeugtes Bild-DOM-Element als `image`, `seat`, `liege`, `rank` und `href`. `resolveHref(card)` bleibt optional und erlaubt dem Adapter, ein vorhandenes Hausseitenregister zu nutzen. Der Seitenadapter ergänzt einen nicht gesetzten Rang aus der vom Hausseiten-Build erzeugten `house-ranks.generated.mjs`.

`featured: true` hebt das Haus auf eine eigene zentrierte Ebene. `featuredLabel` ergänzt den Rang, zum Beispiel „Grafenhaus“. Beide Angaben gehören in die jeweiligen Seitendaten; der Renderer enthält keine Sonderbehandlung für bestimmte Familien. Die unmittelbaren Lehnsherren werden ausdrücklich in den Daten angegeben und nicht aus der visuellen Position abgeleitet.

`renderSettlementRegister(domains, { pageId, ruler, familySections, catalog })` erhält alle Gebiete der aktuellen Seite gemeinsam. Ein Gebiet enthält `territoryId`, `title`, `href`, `crest` (Banner als DOM-Knoten), `center`, `centerHref`, `centerImage`, `ruler` und `places`. Die Gebietsakte in `ruler` liefert die territoriale Zuordnung über `id` und `parentId` sowie das Haus und sein Wappen. Ein übereinstimmender Wohnsitz allein begründet keine Unterstellung. Die lokale Häuserliste ergänzt Rang, Wappen und Links über eindeutige Familienkennungen.

Orte tragen `group`, `name`, `type`, `image` oder `iconSrc` sowie vorhandene Links, Beschreibungen und Herrschaftsangaben. Der Ortstyp aus dem Ortsregister hat Vorrang vor älteren Pins. Wegmarken stehen vor der Hierarchie und erhalten keine Hauszuweisung. Nicht vergebene Siedlungen bleiben bei ihrer belegten Oberherrschaft. Verwaltungen unterhalb der Ritterfürsten erscheinen mit ihrem Amt direkt am Ort. Eine Taverne zählt einmal und lässt sich über ihre Kategorie oder ihr Gebiet filtern. Mehrere belegte Herrscher behalten ihre eigenen Wappen und Ziele. Für fehlende Wappen steht die Schriftrolle aus dem Handbook.

Beide Renderer geben ein neues DOM-Element zurück und fügen es nicht selbst in das Dokument ein. Alle Textwerte werden über `textContent` eingesetzt. Die übergebenen Bildknoten müssen neue Elemente oder Klone sein, damit die bearbeitbare Quelle unverändert bleibt.

`renderCouncilGroups(groups)` erwartet Gruppen mit `title` und `members`. Mitglieder enthalten `office`, `name`, `image` (neuer DOM-Knoten), `href` sowie optional `featured`, `seat` und `note`. Gruppen können außerdem `links` mit `label`, `href` und `image` enthalten. Die erzeugte Ansicht erhält `data-kontinente-generated-view`; `kontinente-content.js` überspringt sie bei der Zuordnung gespeicherter Tabellen, Texte und Bilder.

## Prüfung

Die beiden Datenprüfungen lassen sich ohne zusätzliche Abhängigkeiten ausführen:

```powershell
node Kontinente/tests/celtigerns-wacht-families.test.mjs
node Kontinente/tests/house-territory-scope.test.mjs
node Kontinente/tests/territory-ranks.test.mjs
node --test Kontinente/tests/settlement-kind.test.mjs Kontinente/tests/settlement-model.test.mjs Kontinente/tests/celtigerns-authority.test.mjs
```

Der Browsertest benötigt einen lokalen statischen Server und ein vorhandenes Playwright:

```powershell
node Kontinente/tests/territory-directory.browser.mjs
node Kontinente/tests/territory-loading.browser.mjs
node Kontinente/tests/settlement-register.browser.mjs
```

Optionale Umgebungsvariablen: `DIRECTORY_TEST_ORIGIN` (standardmäßig `http://127.0.0.1:5500`), `PLAYWRIGHT_MODULE` (Paketname oder Modul-Datei-URL), `PLAYWRIGHT_EXECUTABLE` (vorhandener Chromium-Pfad) und `DIRECTORY_SCREENSHOTS` (Ausgabeordner). Der Test prüft acht Herrschaftsseiten in drei Fensterbreiten, lokale Registerbilder, gleiche Kartenhöhen, die Grafenebene, direkte Links, Tastaturfokus und die alte Grafschaftsvorlage. Externe Ressourcen werden dafür nicht benötigt.

`territory-loading.browser.mjs` startet seinen eigenen lokalen Server und prüft
die fünf Quellseiten ohne JavaScript sowie beide Lade-Reihenfolgen mit einem
gezielt verzögerten Inline-Export. Es sichert die ursprünglichen Tabellen- und
Bildzuordnungen, eindeutige Verwaltungsraster und den tatsächlichen Klick von
der Grafschaft nach Gwynthor einschließlich dessen Anzeigetafel-Link ab.
- Ortskarten können eine Hauszuordnung mit Familienlink und eine aufklappbare
  Beschreibung aus der verantwortlichen Ortsquelle anzeigen. Die gemeinsame
  Komponente rendert Quelltexte als Text; es entstehen keine lokalen Sonderrenderer.
- Referenzbilder in Einzelzellen (auch `colspan="1"`) verwenden einheitliche
  110×110-Pixel-Flächen mit `object-fit: contain`. Nur ausdrücklich vollbreite
  Zellen mit `colspan="5"` erhalten die größere Karten-/Abbildungsfläche.
