# Magiecodex

Statische Almanach-Seite: `Magie/index.html`. Erreichbar über das bestehende Seitenregister und den Weltpfad **Magie**. Vite bindet die Seite als eigenen Eingang ein; Netlify liefert sie auch direkt aus dem Repository aus.

## Verantwortung

- `index.html`: redaktionelle Kapitel und Schuleinträge; der markierte Domänenbereich wird aus den Fachmodulen erzeugt. Auch ohne JavaScript lesbar; Details werden nativ geöffnet.
- `modules/book-shell`: Rahmen, Navigation, Titelseite und responsive Grundstruktur.
- `modules/book-shell/magic-ornaments.css`: rein dekorative Schriftornamente; verwendet die bestehenden Fontpakete von Arcana und Nharazim. Die Zeichen sind für Screenreader ausgeblendet und stehen außerhalb von Überschriften und Fließtext.
- `modules/catalog`: lokale Suche, Filter, Ankerauflösung und Druckzustand. Suchbegriffe kommen aus dem Inhalt und optionalen `data-keywords`; kein zweiter Inhaltskatalog.
- `modules/lore`: Darstellung der erklärenden Kapitel.
- `modules/domains`: Domänenzuordnung und Vorlage. Namen, Gruppen, Verweise und die Symbole aller 38 celestialen und infernalen Gottheiten stammen über das bestehende Inhaltsrepository aus `Religionen`; nur die magische Zuordnung gehört diesem Modul. Geweihte und Gefallene werden nicht als Haupt- oder Untergottheiten umgedeutet.
- [Gebundene Magie](docs/gebundene-magie-20261222/README.md) umfasst die [celestiale Basis](celestial/index.html) und die [infernale Basis](infernal/index.html) sowie je 19 Domänen. Übernommene Zauber teilen ihre Kennung, ihre Regeln und ihr Bild mit dem ursprünglichen Eintrag.
- Die elf gelehrten Schulen enthalten [756 erlernbare Zauber bis Grad 10](docs/divinity-20261221/README.md#bestand-nach-der-erweiterung). Davon entfallen 477 auf Grad 1 bis 5. Die Schule Elemente umfasst 174 Zauber. Auf den [Ausbau um 256 Zauber](docs/zauberausbau-20261221/README.md) folgen [48 Zauber aus den beiden Original-Sin-Spielen](docs/divinity-20261221/README.md). Die [71 Schnellzauber](docs/schnellzauber-20261220/README.md) und [125 Grundzauber der Grade 1 bis 4](docs/grundzauber-20261220/README.md) bleiben erhalten. Gelernte Zauber der [ersten Fassung](docs/gelehrte-schulen-20261215.md) sowie die 16 ausgesonderten Elementarzauber sind über Kennung und Revision weiter erreichbar.
- `elementarismus/index.html`: gekennzeichnete Archivfassung der früheren 72 Zauber für bereits gelernte Charakterzauber; kein druidisches Verzeichnis.
- `modules/spell-list`: Darstellung, Suche, Filter und Direktlinks der Zauberlisten. Die Daten stammen aus `AleriaAlmanach/modules/spell-catalog`; Archiv, Charakterbogen und Kampf verwenden denselben versionierten Katalog. Die ursprüngliche Balance der zweiten Fassung, Kompatibilität und Mini-Tests stehen in [docs/elemente/README.md](docs/elemente/README.md), der ursprüngliche PDF-Abgleich in [docs/elementarismus/README.md](docs/elementarismus/README.md).
- Zu den [626 Zeichen der ursprünglichen Serie](docs/zauberzeichen-20261215/README.md) kommen je 32 neue Bilder für [Schnellzauber](docs/schnellzauber-20261220/README.md) und [Zauber der Grade 1 bis 4](docs/grundzauber-20261220/README.md) sowie [80 neue Zeichen für die Erweiterung bis Grad 10](docs/meisterzauber-20261221/README.md#bildnachweise). Der [weitere Ausbau](docs/zauberausbau-20261221/README.md#bildnachweise) ergänzt 256 eigene Zeichen. Für die [Divinity-Zauber](docs/divinity-20261221/README.md#bildnachweise) kommen 48 weitere hinzu. Die Bilder für die druidischen und gebundenen Wege bleiben in ihren bisherigen Sammlungen.
- `docs`: übergebene Altquelle und dokumentierte redaktionelle Entscheidungen.

Die Hauptseite bleibt ein Weltkundecodex. Die Zauberverzeichnisse teilen ihre Daten mit dem vorhandenen Charakterbogen-Archiv und Kampfresolver; sie besitzen keinen eigenen Firebase-Zugriff. Bestehende Charakterzauber werden nicht anhand ihrer Namen überschrieben.

## Pflege und Prüfung

Neue Einträge als `<details data-magic-entry>` innerhalb des passenden `data-tradition`-Kapitels ergänzen. Stabile IDs erlauben direkte Links wie `index.html#cogniturgie`. Kapitel- und Titelzahlen bei Erweiterungen aktualisieren. Alle Icons und Verweise lokal halten.

Domänen in `modules/domains/magic-domain-assignments.mjs` pflegen und `npm --prefix AleriaAlmanach run build:magic` ausführen. `check:magic` prüft den Abgleich; der Produktionsbuild führt ihn automatisch aus. Der Domänengenerator aktualisiert den markierten Bereich in `index.html` und die Zuordnung in `gebundene-magie/patrons.js`. `build-spell-lists.mjs` erzeugt die elf gelehrten Bände, die Archivfassung, beide Basisbände und alle Domänen aus dem gemeinsamen Katalog. Neue Gottheiten ohne Zuordnung oder verwaiste Domänen führen zu einem Fehler.

Suche und Direktlinks öffnen benötigte Domänenregister. Nach dem Zurücksetzen der Suche und nach dem Drucken wird der vorherige Öffnungszustand wiederhergestellt.

Vom Workspace aus: `node --test Magie/tests/*.test.mjs AleriaAlmanach/tests/dashboard-rendering.test.mjs`.
Vollständiger Build: `npm --prefix AleriaAlmanach run build`.
