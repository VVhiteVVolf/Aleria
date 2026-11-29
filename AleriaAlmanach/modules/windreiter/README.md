# Windreiter und ihre Unterverbände

Die Registrierung verwendet den vorhandenen Archivbaum:

```text
Söldner
├─ Die Windreiter                     vorhandene Kategorie
│  ├─ Die Windreiter                  Modul, 11 Seiten
│  └─ Estryll Banden                  vorhandene regionale Kategorie
│     └─ Die Schwarzen Fische         vorhandene Kategorie
│        ├─ Die Schwarzen Fische      bestehendes Modul, 4 Seiten
│        ├─ Die Schwarzfische – Hierarchie (online angelegtes Modul)
│        └─ bestehende und spätere Unterkategorien, beliebig verschachtelbar
└─ Drakenschluck Söldner              Kategorie
   └─ Drakenschluck Söldner           bestehendes Modul, unveränderte ID
```

Die genannten späteren Verbände sind keine leeren Platzhaltermodule. Sie werden
mit ihren Inhalten und einem längeren `path` ergänzt. Der vorhandene
Kategorienmanager kann weitere Ebenen anlegen. Das vorhandene Modul
`schwarzfische-windreiter` wird verschoben; Cynwrig, seine Gefährten, die
Standorte, alle vier Seiten und die Kommentarzuordnung bleiben erhalten.

## Seitenplan

| Seite | Inhalt | Vorlage |
| --- | --- | --- |
| I | Einführung und Schutzauftrag | Story mit Anime-Szene |
| II | Herkunft, Wesen und Beziehungen | Gildenbio |
| III | Hintergrund in Aislearneach | Story für längere Texte |
| IV | Fünf Dienstleistungen, Auftraggeber, Umfang und Bedingungen | Neues Service-Template |
| V | Gildenrat, Verwaltung und Fachrollen | Dienstgrade · Dienstweg |
| VI | Blutstadt, Gildenführung und Kettensprenger | Dienstgrade · Führungsbaum |
| VII | Militärische Dienstgrade | Dienstgrade · Rangpyramide |
| VIII | Bannerstandorte, administrative Niederlassungen und Lone Wolves | Story mit Anime-Szene |
| IX | Fünf Hauptbanner, kleinere Verbände und Anlaufstellen | Dienstgrade · Parallele Bereiche |
| X | Regulärer Windreiter mit geschlossenem Helm | Story mit RPG-Kriegerillustration |
| XI | Ehre, Pflicht und Sold | Story |

## Quellen und Ergänzungen

`sources/windreiter.html` bewahrt die Nutzervorlage vom 7. Oktober 2026 bytegetreu.
`sources/windreiter.json` enthält ihre 38 gehaltvollen Textblöcke sowie Herkunft
und Prüfsummen der 17 lokal übernommenen Wappen. Wiederholte namenlose
Porträtplatzhalter, leere Tabellenfelder und erfundene Jahreszahlen werden nicht
in das Modul übernommen.

Die [Gildenordnung vom 29. November 2026](sources/gildenordnung-2026-11-29.md)
bestimmt die heutigen Zuständigkeiten und Ränge. Die Gildenführung und das
weltweite Oberkommando sitzen in der Blutstadt auf Lothir. Der Rat orientiert
sich an höfischen Vorbildern und in seiner Fachgliederung an den Schwarzfischen.
Estryll, Lothir, Aldervan Nord, Aldervan Süd und Tirnara haben je ein Hauptbanner.
Nesseltal dient zur Erklärung administrativer Niederlassungen als fiktiver Ort.

## Zuständigkeiten

- `windreiter-model.mjs`: Module, Storytexte, Gildenbio und konkrete Service-Daten.
- `windreiter-hierarchy.mjs`: Daten der vier Seiten zur Gildenordnung.
- `../rank-directory/`: wiederverwendbare Dienstgrad-Vorlage mit vier Ansichten.
- `../guild-services/`: wiederverwendbare Service-Vorlage mit eigenem Sanitizer,
  Renderer, CSS und gemeinsamem Editor für Voll- und Inline-Bearbeitung.
- `../archive/archive-section-registration.mjs`: gemeinsame Registrierung zur
  Buildzeit; beliebige Pfadtiefe, stabile IDs, bestehende Inhalte bleiben erhalten.
- `../../scripts/build-windreiter.mjs`: erzeugt `windreiter-data.js`.

Das ältere Schwarzfisch-Modul steht in `data/sections.js`. Seine vier Illustrationen
und das Wappen sind unverändert lokal gespeichert. Ihre Herkunft und Prüfsummen
stehen in `sources/schwarzfische-images.json`. Die neuere Organisationsakte
steht in `../schwarzfische/`. Beide Texte verwenden die neue Abfolge von Cynwrigs
Dienst bei den Kettensprengern, Bannergründung und Übernahme von Estryll.

Die Standardpfade entsprechen dem vorhandenen Online-Baum, einschließlich der
regionalen Ebene „Estryll Banden“. Redaktionelle Überschreibungen, eigene Module,
Unterkategorien und Kommentar-IDs bleiben erhalten. `windreiter-section-migration.js`
führt nur die versehentlich hinzugefügten Kategorien „Windreiter“ und
„Windreiter > Schwarzfische“ aus dem ersten Release in diesen Baum zurück.
Der Abgleich erfolgt beim Anwenden des Stores im Arbeitsspeicher. Er verändert
weder die Synchronisationssignatur eines gespeicherten Caches noch den
Firebase-Inhalt automatisch; reguläres Speichern übernimmt den korrigierten Baum.

## Bilder und Prüfung

`image-prompts.json` dokumentiert die acht Bilder der integrierten Bildgenerierung
mit vollständigen Prompts und Originalpfaden. Enddateien liegen unter
`public/assets/windreiter/`: fünf quadratische Service-Icons mit geprüftem echtem
PNG-Alphakanal, zwei Anime-Szenen in 2:3 und eine Aquarell-/Gouache-/Tuschefigur
in 2:3. Vorhandene Gildenwappen bestimmen Farben und Motive.

Die Dienstgradseiten verwenden 24 eigene Abzeichen in Petrol, Elfenbein und
Messing. Die Abzeichen stehen unter `public/assets/windreiter/hierarchy-icons/`.
Die überlieferten Wappen der Kettensprenger und Hauptbanner zeigen weiterhin die
jeweiligen Verbände. Der [Kontaktbogen](../../docs/art/windreiter-hierarchy-icons-20261129/kontaktbogen.png)
zeigt die Abzeichen in zwei Anzeigegrößen. Das [Manifest](../../docs/art/windreiter-hierarchy-icons-20261129/manifest.json)
verknüpft die aktiven PNGs mit den Generatororiginalen und den tatsächlichen Prompts.

```sh
npm run build:windreiter
npm run check:windreiter
npm run test:windreiter
npm run check:house-retinues
npm run check:templates
```

Am 7. Oktober 2026 bestanden 23 gezielte Tests und die Prüfung aller 32
Template-Verträge samt JSON-Rücklauf. Der isolierte lokale Browserdurchlauf
prüfte 50 Seitenansichten bei 1600 und 390 Pixeln, die Kategoriennavigation,
sämtliche Hierarchiereiter, Bildladung, Textüberlauf, vollständigen Editor-Rücklauf
sowie Hinzufügen, Bearbeiten, Vorschau und Entfernen von Servicezeilen in beiden
Editoren. Keine JavaScript-Fehler oder fehlenden lokalen Bilder. Externe Dienste
waren während dieses Durchlaufs blockiert; es wurden keine Online-Daten geändert.
