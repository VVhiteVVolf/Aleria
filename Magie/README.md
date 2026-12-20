# Magiecodex

Statische Almanach-Seite: `Magie/index.html`. Erreichbar über das bestehende Seitenregister und den Weltpfad **Magie**. Vite bindet die Seite als eigenen Eingang ein; Netlify liefert sie auch direkt aus dem Repository aus.

## Verantwortung

- `index.html`: redaktionelle Kapitel und Schuleinträge; der markierte Domänenbereich wird aus den Fachmodulen erzeugt. Auch ohne JavaScript lesbar; Details werden nativ geöffnet.
- `modules/book-shell`: Rahmen, Navigation, Titelseite und responsive Grundstruktur.
- `modules/book-shell/magic-ornaments.css`: rein dekorative Schriftornamente; verwendet die bestehenden Fontpakete von Arcana und Nharazim. Die Zeichen sind für Screenreader ausgeblendet und stehen außerhalb von Überschriften und Fließtext.
- `modules/catalog`: lokale Suche, Filter, Ankerauflösung und Druckzustand. Suchbegriffe kommen aus dem Inhalt und optionalen `data-keywords`; kein zweiter Inhaltskatalog.
- `modules/lore`: Darstellung der erklärenden Kapitel.
- `modules/domains`: Domänenzuordnung und Vorlage. Namen, Gruppen, Verweise und die Symbole aller 34 celestialen und infernalen Gottheiten stammen über das bestehende Inhaltsrepository aus `Religionen`; nur die magische Zuordnung gehört diesem Modul. Geweihte und Gefallene werden nicht als Haupt- oder Untergottheiten umgedeutet.
- Die elf gelehrten Schulen enthalten 316 Grundzauber. Zu 120 Elementarzaubern und 71 [Schnellzaubern](docs/schnellzauber-20261220/README.md) kommen [125 neue Zauber der Grade 1 bis 4](docs/grundzauber-20261220/README.md). Bereits gelernte Zauber der [ersten Fassung](docs/gelehrte-schulen-20261215.md) bleiben über ihre gespeicherte Kennung und Revision erhalten.
- `elementarismus/index.html`: gekennzeichnete Archivfassung der früheren 72 Zauber für bereits gelernte Charakterzauber; kein druidisches Verzeichnis.
- `modules/spell-list`: Darstellung, Suche, Filter und Direktlinks der Zauberlisten. Die Daten stammen aus `AleriaAlmanach/modules/spell-catalog`; Archiv, Charakterbogen und Kampf verwenden denselben versionierten Katalog. Aktuelle Balance, Kompatibilität und Mini-Tests stehen in [docs/elemente/README.md](docs/elemente/README.md), der ursprüngliche PDF-Abgleich in [docs/elementarismus/README.md](docs/elementarismus/README.md).
- Zu den [626 Zeichen der ursprünglichen Serie](docs/zauberzeichen-20261215/README.md) kommen je 32 neue Bilder für [Schnellzauber](docs/schnellzauber-20261220/README.md) und [Zauber der Grade 1 bis 4](docs/grundzauber-20261220/README.md). Die Bilder für die druidischen und gebundenen Wege bleiben in ihren bisherigen Sammlungen.
- `docs`: übergebene Altquelle und dokumentierte redaktionelle Entscheidungen.

Die Hauptseite bleibt ein Weltkundecodex. Die Zauberverzeichnisse teilen ihre Daten mit dem vorhandenen Charakterbogen-Archiv und Kampfresolver; sie besitzen keinen eigenen Firebase-Zugriff. Bestehende Charakterzauber werden nicht anhand ihrer Namen überschrieben.

## Pflege und Prüfung

Neue Einträge als `<details data-magic-entry>` innerhalb des passenden `data-tradition`-Kapitels ergänzen. Stabile IDs erlauben direkte Links wie `index.html#cogniturgie`. Kapitel- und Titelzahlen bei Erweiterungen aktualisieren. Alle Icons und Verweise lokal halten.

Domänen in `modules/domains/magic-domain-assignments.mjs` pflegen und `npm --prefix AleriaAlmanach run build:magic` ausführen. `check:magic` prüft den Abgleich; der Produktionsbuild führt ihn automatisch aus. Der Domänengenerator ändert ausschließlich den markierten Bereich in `index.html`; `build-spell-lists.mjs` erzeugt die elf aktuellen Bände und die Archivfassung aus dem gemeinsamen Katalog. Neue Gottheiten ohne Zuordnung oder verwaiste Domänen führen zu einem Fehler.

Suche und Direktlinks öffnen benötigte Domänenregister. Nach dem Zurücksetzen der Suche und nach dem Drucken wird der vorherige Öffnungszustand wiederhergestellt.

Vom Workspace aus: `node --test Magie/tests/*.test.mjs AleriaAlmanach/tests/dashboard-rendering.test.mjs`.
Vollständiger Build: `npm --prefix AleriaAlmanach run build`.
