# Gemeinsames Modullayout

Die registrierten Vorlagen verwenden die gemeinsame Papier- und Schriftpalette.
Ihre charakteristischen Karten, Dossiers, Tabellen und Diagramme bleiben
erhalten. Kapitelreiter stehen sichtbar unter der Hauptnavigation. Zusätzliche
Aktionen liegen im Menü `…`.

## Vorlagen und Vorbilder

Die [Vorlagenregistrierung](../modules/module-editor/module-editor-templates.js)
legt Seitentypen, Typmarker, Editor-, Vorschau- und Renderer-Anbindungen fest.
Wähle für eine neue oder überarbeitete Seite den vorhandenen Seitentyp und
prüfe ein ausgearbeitetes Beispiel in der Leseransicht, in den Editoren und
in der Datenquelle. Aus dem Beispiel folgen Felder, Navigation und Aktionen.
Inhalte, Bilder und Bedingungen folgen den Quellen des neuen Auftrags.
Nenne vor der ersten Änderung je Seitentyp das geöffnete Beispiel, den
registrierten Renderer und die verwendeten Skills für den Auftrag.
Den vollständigen Arbeitsablauf beschreiben die [Projektanweisungen](../../AGENTS.md).

| Verwendung | Vorhandene Vorlage und Vorbild |
| --- | --- |
| Personal, Rang und Unterstellung | `hierarchy` mit `hierarchyPage`. Die [Gwynthorer Gestüte](../modules/gwynthor-horse-studs/README.md) zeigen echte Reiter, Ebenen und direkte Unterstellungen. |
| Dienste und Zuchtangebote | `guild-services` mit `guildServicesPage`. Das [Service-Template](../modules/guild-services/README.md) dokumentiert die Felder und die gemeinsame Bearbeitung in beiden Editoren. [Federkiels Dienste](../modules/federkiel-gwynthor/federkiel-services.mjs) zeigen Dienstkarten mit eigenen Icons. |
| Waren und Pferdeangebote | `goods` für das Warenverzeichnis. `trade-catalog` mit `tradeCatalogPage` für katalogisierte Angebote. Die [Pferdekartenquelle](../modules/trade-catalog/horse-catalog-items.mjs) zeigt die Felder und Aktionen beim Kauf. Für Bestand und Anfragen dieselben geeigneten Güterkartenfelder nutzen und die Aktion nach dem tatsächlichen Angebot wählen. |
| Szenen und interaktive Spielsitzungen | `scene` für Szenenseiten. `session` mit `sessionPage` für interaktive Spielsitzungen. Der [Tirfelyn-Hof](../modules/tirfelyn-hof/README.md) zeigt Schauplätze, Szenenbilder und fest zugeordnete Kommentarthreads. |
| Weitere Fachseiten | Die Registry umfasst auch `economy-calculation`, `family-directory`, `newspaper`, `notice-board-embed`, `organization-network`, `rank-directory` und `theatre-program`. Das [Theaterrepertoire](../modules/theatre-program/README.md) dokumentiert einen ausgearbeiteten Beispieltyp. |

Das lokal ausgearbeitete Gestüt Caerthwyn ergänzt die Vorbilder um
Zuchtberatung, Pflegebestand und Nachzucht mit Kaufanfragen. Wenn es in der
Arbeitskopie vorhanden ist, unter `AleriaAlmanach/modules/gestuet-caerthwyn/`
die README und die Quellen `caerthwyn-rosters.mjs`, `caerthwyn-services.mjs`,
`caerthwyn-horse-goods.mjs` und `caerthwyn-scenes.mjs` heranziehen.

## Eine Garnitur mit mehreren Bildern

Im Template „Handelsgut & Tiere“ (`trade-catalog`) hat die komplette Garnitur
einen Eintrag in `tradeCatalog.items`. Seine Kennung entspricht der Set-Kennung.
Die einzelnen Itembilder bleiben in der Bildsammlung separat zugeordnet.
Einheit, Beschreibung, Preis und Kaufaktion gehören zur Garnitur.

Das Feld „Bild“ enthält das Hauptbild (`image`). Unter „Weitere Bilder“
lassen sich im Modul- und im Inline-Editor der Name des Hauptbilds
(`imageTabLabel`) und zusätzliche Ansichten (`imageTabs`, jeweils `label`
und `image`) eintragen. Für Kleidung zuerst den Torso zeigen, dann
Kopfbedeckung und Handschuhe, soweit vorhanden, zuletzt das Paar Schuhe
oder Stiefel. Ausgelassene Teile brauchen keine leeren Einträge.

Ab zwei gültigen Bildern erscheinen die nummerierten Reiter unter dem Bild.
Ein Klick auf das Bild öffnet die Itemkarte mit der ausgewählten Ansicht.
Die Katalogsuche berücksichtigt die Bildnamen. Die Auswahl ist lokal und
ändert weder das Hauptbild des Angebots noch den Kaufgegenstand.

## Zuständigkeiten

- `modules/modal/modal-navigation.{js,css}`: Navigation und Aktionsmenü für Leseransicht und Inline-Bearbeitung. Bereits behandelte Tastaturereignisse eines Templates werden vom Modal nicht erneut verarbeitet.
- `modules/modal/modal-surface.css` regelt den Lesefluss von Bild und Text, den äußeren Dialog und die Bearbeitungsfelder.
- [Handbook-Seiten](../modules/modal/handbook/pages.css) verwenden die Schriften, Texturen, Symbole und Rahmen aus [shared/handbook](../../shared/handbook/) in Leseransicht, Inline-Vorschau, Modul-Editor und Kommentarvorschau. Die Navigation wählt das Kapitelsymbol am direkt folgenden Seitenelement.
- [Dossiers](../modules/modal/handbook/dossiers.css) gestalten Akten, Personen und Hierarchien. [Handel](../modules/modal/handbook/trade.css) umfasst Waren, Dienstleistungen, Wirtschaft, Gäste und Theater. [Register](../modules/modal/handbook/registers.css) umfasst Verzeichnisse, Sprachen, Karten, Wettkämpfe, Zeitungen, Einbettungen und die klassische Einstiegsseite.
- Die interaktive Szene, das Inventar und das Abenteuerbuch verwenden weiterhin ihre eigenen Handbook-Stile. Diagrammfarben, Schriftzeichen einer Sprache und Inhalte eingebetteter Anwendungen bleiben beim jeweiligen Feature.
- `modules/module-editor/module-preview.css`: Rahmen und Container für Inline-, Voll- und eingebettete Vorschauen. Diese Regeln gehören nicht mehr zum Artefakt-/Rezept-Stylesheet.
- `styles/module-page-*.css`, `styles/session*.css` und `styles/scene-blocks.css`: Darstellung und responsive Regeln des jeweiligen Templates.
- `styles/archive.css`: ausschließlich Archivoberfläche. Der Archivkopf verwendet `.almanach-header`, der Hauptbereich `#main-content`; keine globalen `header`-/`main`-Selektoren für diese Gestaltung.

`module-shell` misst die äußere Modulbreite für die Navigation. `module-content` misst den verfügbaren Platz einer Seite, Vorschau oder Bearbeitungsspalte. Inhaltslayouts verwenden benannte Container-Abfragen, damit eine schmale Vorschau auf einem großen Bildschirm ebenso umbricht wie eine schmale Leseransicht. Regeln für bildschirmfüllende Overlays bleiben an die Fensterbreite gebunden.

Die Vorschau rendert in der verfügbaren Breite und Höhe, unter Berücksichtigung der gewählten Modulgröße. Lange Inhalte scrollen innerhalb der Seite und verkleinern nicht mehr den gesamten Text. Schmale Dossiers verwenden natürlichen vertikalen Inhaltsfluss; Turnierbäume und andere breite Diagramme behalten ihre eigenen Scroll- bzw. Verschiebebereiche.

Bei neuen Vorlagen die Wurzel der gerenderten Seite in der zuständigen Stilgruppe berücksichtigen. Verwende für eine eingebettete Tabelle die Breite ihres eigenen Containers. Im Warenverzeichnis erscheinen beispielsweise die vorhandenen Spaltenbezeichnungen auf kleinen Flächen direkt an den Werten. Die Tabellenzeilen und ihre Aktionen bleiben dieselben.

## Verhalten der gemeinsamen Oberfläche

- Sprachzitate und ihre Urheber bleiben beim Einsammeln und Speichern der großen Editorform erhalten; beide Felder sind auch inline bearbeitbar und löschbar.
- Pfeiltasten zum Wechsel der Alphabetebene wechseln nicht gleichzeitig die Modulseite.
- Überlappungen und abgeschnittene Inhalte in schmalen Biografie-, Bestiarium-, Quest-, Artefakt-, Rezept-, Kasten- und Kopfgeldansichten sind korrigiert.
- Turnierfußzeilen und Session-Bedienelemente brechen bei wenig Platz um.

## Prüfung im aktuellen Arbeitsstand

Beginne mit den in der README des betroffenen Moduls dokumentierten
Buildern im Prüfmodus und nutze die passenden Fachtests des Moduls.
`npm --prefix AleriaAlmanach run check:templates` prüft vom Projektstamm
aus die aktiven Almanach-Assets, Registry-Verträge und Laufzeitabhängigkeiten
sowie JSON-Rundläufe, Typmarker und Referenzintegrität. Am 5. Dezember 2026
zählte der Asset-Check 38 registrierte Vorlagen und 108 Laufzeitabhängigkeiten.
Die Prüfausgabe liefert die Zahlen für den jeweiligen Stand der Registry.

Gezielte Regressionstests im Ordner `AleriaAlmanach/`

```sh
node tests/modal-navigation.test.mjs
node tests/standard-page-comments.test.mjs
node tests/language-module-editor.test.mjs
node tests/module-preview.test.mjs
node tests/module-handbook.browser.mjs
```

Der Handbook-Browsertest öffnet die Standardseiten der Registry bei 1500 × 960 und 390 × 844 Pixeln in einem isolierten lokalen Browser. Am Tirfelyn-Hof prüft er zusätzlich den Seitenwechsel, das Menü, den Lesemodus, die Szenenwerkzeuge, eine lange lokale Questliste und die Hierarchie. Filter und Kartenreiter werden an den jeweiligen Vorlagen bedient.

Wähle aus den Modulakten die betroffenen Beispielseiten und prüfe sie mit
dem passenden lokalen Browser-Harness auf Desktop und Mobil. Öffne
Leseransicht, beide Editoren und Vorschauen, soweit die Änderung diese
betrifft. Gleiche die sichtbaren Felder, Reiter und Aktionen mit der Vorlage
ab und prüfe bei Änderungen der Bearbeitung das Speichern, Wiederöffnen
und den JSON-Rücklauf. Der [Editor-Leitfaden](module-editor-coverage.md)
beschreibt die Felder und Prüfschritte im Detail. Halte zum Abschluss die
ausgeführten Befehle und ihre Ergebnisse sowie die tatsächlich geöffneten
Browserfälle mit Ansichten und Bildschirmgrößen fest. Gib bei Bedarf die
Prüfbelege und die für die Abnahme noch offenen Prüfungen an.

## Browser- und Prüfnachweis vom 9. September 2026

Der damalige Stand umfasste 30 Registry-Verträge, 87
Laufzeitabhängigkeiten und 33 Defaultseiten. Die folgenden Browserzahlen
und Beobachtungen beziehen sich auf diesen Durchlauf.

Lokaler Edge-Durchlauf: 186 Ansichten bei 1440 und 390 Pixeln Fensterbreite. Alle Defaultseiten wurden lesend geprüft; für jede Vorlage zusätzlich die erste Seite in Inline- und Vollvorschau sowie der Datenrücklauf der vollständigen Editorform. Keine JavaScript-Fehler, fehlenden lokalen Ressourcen, erkannten unbeabsichtigten horizontalen Überläufe oder verlorenen bestehenden Defaultwerte. Bildvergleiche ergänzten die Geometrieprüfung.

Geprüfte Registry-IDs: `story`, `profiles`, `wanted`, `character-inventory`, `guest-register`, `bounty-file`, `goods`, `trade-catalog`, `map-template`, `language`, `name-list`, `script-table`, `landing`, `artifact`, `recipe`, `scene`, `session`, `hierarchy`, `family-tree`, `family`, `object-profile`, `bestiary`, `quest-file`, `tournament`, `tournament-league`, `caste`, `court`, `house-warriors`, `houses`, `guild`.

Zusätzlicher Bedienungstest mit dem bestehenden Drachentanz-Modul bei 1440, 900, 640, 390 und 320 Pixeln: sichtbare Kapitel, Zurück/Weiter, Aktionsmenü, Fokusmodus, flächiges Titelbild, Textbreite, Kommentarformular, Export, Live-Vorschau, Spaltenteiler, Seiten hinzufügen/verschieben/löschen, Abbrechen und lokales Speichern. Session-Fokus, kompakte Modulabmessungen und Alphabetwechsel per Tastatur wurden ebenfalls geprüft.

Die Browserprüfungen liefen in isolierten lokalen Sitzungen. Firebase-Synchronisation und externe Bild-/Kartenanbieter waren nicht Teil dieses Durchlaufs; Online-Daten wurden nicht verändert. Die Ergebnisse beziehen sich auf die genannten Vorlagen und Testdaten, nicht auf sämtliche möglichen benutzerdefinierten Inhalte.
