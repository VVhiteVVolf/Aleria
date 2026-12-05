# Almanach-Startseite

Die Übersicht verwendet die vorhandenen Archivdaten, den lokalen Leseverlauf,
die Szenenaktivität und die gespeicherten Archivfunken. Sie legt keinen eigenen
Inhalts- oder Navigationszustand an.

Die erste Übersicht erzeugt nur ihre sichtbaren Inhalte. Modulkarten sowie
Charakter- und Kreaturenregister werden beim jeweiligen Reiteraufruf aufgebaut;
die ausdrückliche Archivsuche durchsucht weiterhin alle Bereiche. Direkte
Wechsel aus der Seitenleiste verwenden denselben bedarfsweisen Renderpfad.
Dashboard und Seitenleiste teilen auch bei fehlendem Aktivitätsindex einen
kurzzeitig gehaltenen Kommentarüberblick. Vollständige Export- und
Sicherungsabfragen lesen weiterhin ihren eigenen frischen Datenstand.

## Gestaltung und Zuständigkeiten

- `dashboard.css` gestaltet ausschließlich die Übersicht: Einstieg, Bestandszahlen,
  Leseverlauf, Weltpfade, Szenenchronik, Tagesfundstück und Archivfunken. Container-
  Abfragen richten sich nach der tatsächlichen Inhaltsbreite zwischen den Registern.
- `../archive/archive-shell.css` enthält Kopfbereich, Grundgestaltung der Reiter und Archivsuche.
  `../archive/archive-navigation.js` und `.css` ergänzen Scrollpfeile und die
  vollständige Bereichsauswahl mit denselben Weltpfadicons wie die Startseite.
  Die `--almanach-*`-Farben gehören zur Seitenhülle; die Theme-Variablen der bestehenden
  Modulansichten und Editoren bleiben davon unabhängig.
- `../../styles/layout-sidebar.css` verantwortet die Seitenaufteilung und Register.
  Die Datumsanzeige und ihr natives `details`-Menü liegen in `../../styles/world-date.css`.
  Die drei bisherigen Datumsaktionen behalten ihre Ereigniszuordnung. Der aktuelle
  Tag und Synchronisierungsstatus bleiben auch bei geschlossenem Menü sichtbar.
- `../archive/archive-dashboard.js` erzeugt weiterhin die Übersicht; `archive-view.js`
  verwaltet Suche und Reiterwechsel. Die sichtbare Bezeichnung „Übersicht“ verwendet
  weiterhin den internen Reiter `Alle`.

Alle Weltpfade bleiben erreichbar, einschließlich noch leerer Kategorien. Titel
werden an Wortgrenzen umbrochen. Das Tagesfundstück bevorzugt Einträge mit echten
Illustrationen; in einem Archiv ohne Bilder bleiben Textfundstücke möglich.
Die dekorative Kompassrose liegt als SVG in `public/assets/dashboard/compass.svg`.

## Handbuch und klassische Ansicht

Die Hauptseite `AleriaAlmanach.html` öffnet im Handbuchstil. Bisherige Links
mit `?ansicht=handbuch` zeigen dieselbe Gestaltung. Über **Klassische Ansicht**
im Seitenkopf lässt sich das vorherige Layout wählen. `?ansicht=klassisch`
speichert die Auswahl in der Adresse und lässt sich als direkter Link öffnen.
**Handbuch-Ansicht** führt zurück zur Standardansicht. Der Wechsel erhält
weitere Adressparameter, die Sprungmarke und die laufende Archivansicht.
`handbook-view.js` setzt das Darstellungsattribut am Almanach.
Die Schrift- und Farbwerte stammen aus `shared/handbook/handbook-foundation.css`.
`handbook-shell.css` gestaltet Seitenkopf, Register und Suche.
`handbook-dashboard.css` gestaltet Titelblatt und Übersicht.
Die Farbgebung verbindet weinrotes Buchleder, Messing und warmes Pergament.
Die bestehenden Archivcontroller besitzen weiterhin Inhalte, Suche und Aktionen.

Auf breiten Bildschirmen wachsen in der Handbuch-Übersicht die Buchseite und
beide Seitenleisten. Die Übersichtssuche behält diese Breite. Die Kapitelansichten
nutzen die normale Buchbreite. In beiden Gestaltungen passen sich die Szenenkacheln
der verfügbaren Inhaltsbreite an und ergeben auf breiten Ansichten vier oder sechs
Spalten für bis zu zwölf Szenen.

Die ausgelieferten Illustrationen, Kapitelzeichen und OFL-Schriften liegen in
`public/assets/archive-handbook/`. Generatororiginale, Prompts und Prüfsummen
liegen unter [Bildquellen](../../docs/art/almanach-handbuch-20261127/).

## Prüfung

Die vorhandenen Dashboard- und Weltdatumtests sowie die Vorlagenprüfung
(`npm run check:templates`) sichern Datenherkunft, Bildauswahl, Kalenderverhalten und
Vorlagenkompatibilität. Der lokale Browsertest vom 10. September 2026 prüfte:

- 320, 390, 768, 1024, 1440 und 1920 Pixel: alle Weltpfade sichtbar, Titel ohne
  Abschneiden und kein horizontaler Seitenüberlauf, auch bei geöffneter Werkzeugleiste.
- 390 und 1440 Pixel: Suche, keine Treffer, Leeren/Escape, Navigation,
  Weiterlesen an derselben Modulseite, Verlauf und Öffnen/Abbrechen eines neuen Moduls.
- Datumsmenü per Tastatur, Datum bearbeiten und abbrechen; Tageswechsel und
  Synchronisationsaktion mit einer lokalen Testattrappe ohne Backend-Schreibzugriff.
- Bestehende mehrseitige Leseansicht, Seitenkommentare, Inline-Bearbeitung und
  verlustfreie Übernahme der Seiten im vollständigen Editor.
