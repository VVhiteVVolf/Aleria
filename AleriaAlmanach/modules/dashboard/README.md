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

## Handbuch

`AleriaAlmanach.html` trägt `data-almanach-design="handbook"` direkt am
`body`. Auch ältere Lesezeichen mit `ansicht=klassisch` oder
`ansicht=handbuch` öffnen das Handbuch. Die Archivnavigation wertet
die Angaben zum Reiter, Archivpfad und zur Szene weiterhin aus.

Die Reiterleiste gehört `archive-navigation.js`. Beim Suchen bleibt
dieselbe Leiste samt Scrollposition erhalten, solange Reiter und
Bereichsauswahl gleich bleiben. Der äußere Container bestimmt den Platz
für die Scrollpfeile. Dadurch bleibt die Messung unabhängig von der
Breite, die die Pfeile selbst beanspruchen.

Die Schrift- und Farbwerte stammen aus `shared/handbook/handbook-foundation.css`.
`handbook-shell.css` gestaltet Seitenkopf, Register und Suche.
`handbook-dashboard.css` gestaltet Titelblatt und Übersicht.
Die Farbgebung verbindet weinrotes Buchleder, Messing und warmes Pergament.
Die bestehenden Archivcontroller besitzen weiterhin Inhalte, Suche und Aktionen.

Auf Breitbildschirmen wachsen die Handbuchseite und ihre beiden Register in
der Übersicht, in der Suche und in den Kapiteln gemeinsam. Der Verzeichnisbaum
in den Kapiteln erhält eine begrenzte Breite, damit zusätzliche Karten daneben
Platz finden. Die Reiter und die Bereichsauswahl folgen
der verfügbaren Inhaltsbreite. Suchfeld und Lesetext haben eine eigene
Zeilenbreite. Die Szenenkacheln passen sich an und ergeben auf breiten Ansichten
vier oder sechs Spalten für bis zu zwölf Szenen. Geöffnete Spielszene und
Bearbeitung können die zusätzliche Arbeitsbreite nutzen. Die Seitenbreiten
und Zeilenlängen verwenden `shared/layout/responsive-widths.css`.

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
