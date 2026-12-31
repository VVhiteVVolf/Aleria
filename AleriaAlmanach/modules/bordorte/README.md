# Die Schiffe von Lynne, Arian und Rhydian

Unter **Spielbereich → Mobile Orte → Schiff** steht jedes Schiff neben der [Tiefenwyrm](../tiefenwyrm/README.md) in seinem eigenen Ordner. Jedes Schiff hat ein Schiffsbuch mit Deckplan, Kojenplan und Hierarchie sowie vier Ortsmodule. Die Mannschaftsakten und die dort gespielten Szenen bleiben eigenständig. Die Schiffe haben keinen festen Kartenpunkt.

| Schiff und Quelle | Menschen mit Namen | Kojen im Spiel | Szenen | Sammelimport |
| --- | ---: | --- | ---: | --- |
| [Die Leere Flasche](../group-adventures/source/lynnes-schiffsmannschaft-2026-11-01.json) · Lady Lynne Arth | 18 | 50 feste und 10 Hängematten | 10 | [JSON](../../docs/art/bordorte-20261230/leere-flasche/module-import.json) |
| [Adroddwr Straeon](arians-schiff.mjs) · Arian Saethwyr | 5 | Nur Zuordnung zu Räumen | 8 | [JSON](../../docs/art/bordorte-20261230/arians-schiff/module-import.json) |
| [Der Seebär](../group-adventures/source/rhydians-schiffsmannschaft-2026-11-01.json) · Rhydian Arth | 28 | 60 feste und 10 Hängematten | 10 | [JSON](../../docs/art/bordorte-20261230/seebaer/module-import.json) |

## Räume und Quellen

Das Oberdeck hat je Schiff **einen Gesprächsverlauf**. Bei Lynne und Arian wechselt die Ansicht zwischen Reling, Krähennest und Fallreep. Bei Rhydian sind es Wanten, Krähennest und Steuerstand. Ein Bildwechsel lässt Eingabe, Besetzung und Gespräch geöffnet. Für eine geschlossene Tür oder einen Deckwechsel gibt es ein eigenes Ziel mit Rückweg. Der Kojenplan führt direkt zur Szene des jeweiligen Raums.

Die Mannschaftsquellen nennen 50 bis 60 Personen bei Lynne und 60 bis 70 bei Rhydian. Die Aufteilung in Kojen und Hängematten folgt dem Vorbild der Tiefenwyrm. Zimmeraufteilung, Schlafplätze und die offenen Einstiege ins Spiel sind für dieses Modul ausgearbeitet. Die vier Bordtiere bei Lynne und Rhydian bleiben in der Hierarchie.

**Adroddwr Straeon** ist der am 31.12.2026 festgelegte Schiffsname. Der alte Registerpfad „Arians Schiff“ führt weiter zum Schiff. Modulkennungen und Gesprächsverläufe bleiben erhalten. Schiffsklasse und Besatzungsstärke bleiben offen. [Arians Mannschaft](arians-mannschaft.mjs) ist die gemeinsame Hierarchie für das Schiffsbuch und Anarauts Gefolge. Die [Nutzertabelle vom 31.12.2026](../../docs/art/bordorte-20261230/arians-schiff/besatzung-20261231.json) präzisiert den [älteren Quellenstand](../../docs/art/bordorte-20261230/besatzung.json). Nerys Macrell ist Erster Maat, Gethin Tymestl Zweiter Maat, Saithyr Penwaig Quartiermeister und Elidyr Gorwel Navigator. Gethin und Elidyr sind Ritter. Wie bei Idwal sind 16 Stellen unter „Führung“, 16 unter „Kämpfer“ und 22 unter „Besatzung“ einzeln angelegt. 49 sind vakant, darunter der Steuerposten und sechs Matrosen. Nur die fünf benannten Personen erscheinen in der Mannschaftsliste und im Kojenplan. Saithyrs Porträt kommt aus der erweiterten Fassung des Penwaig-Stammbaums. Seine Koje im Logis ist eine Spielzuordnung. Lokale Prüfung vom 31.12.2026.

Die [Besatzung](besatzung.mjs) verbindet Arian Saethwyr und Nerys Macrell mit ihren bestätigten Almanach-Akten. Die 49 weiteren Menschen erhalten pro Szene den passenden Eintrag unter „Gäste dieser Szene · manuell“. Die Auswahl füllt die vorhandene manuelle Eingabe mit Name, Rolle und Porträt. Sie legt keine Charakterakte an. Bekannte Figuren und ihre Namensvarianten haben Vorrang. Beim Import und im Szeneneditor bleibt das optionale Feld `sessionGuests` erhalten.

## Aufbau und Pflege

- [Die Leere Flasche](leere-flasche.mjs), [Adroddwr Straeon](arians-schiff.mjs) und [Der Seebär](seebaer.mjs) beschreiben die Räume und ihr Spiel. [bordorte-module.mjs](bordorte-module.mjs) ordnet Besetzung und Wege zu und prüft die Belegung der Kojen.
- [Schiffsregister](schiffsregister.mjs), [Bordwege](schiffswege.mjs), [Schiffsbuch](schiffsbuch.mjs) und [Bildzuordnung](schiffsbilder.mjs) werden gemeinsam mit der Tiefenwyrm verwendet. Die Kennungen der Tiefenwyrm und ihre bisherigen Weiterleitungen bleiben bestehen. Die bereits registrierten Renderer sind `buildSceneBlocksPage`, `buildHierarchyPage` und `buildSessionPage`.
- `node AleriaAlmanach/scripts/build-bordorte.mjs` schreibt aus der Projektwurzel die Registrierung, die drei Sammelimporte und Einzelpakete für [Lynne und Rhydian](<../../../Charakter Archiv Exporte/Module/Bordorte/2026-12-30/>) sowie [Arian](<../../../Charakter Archiv Exporte/Module/Bordorte/2026-12-31/>). `--check` vergleicht diese Ausgaben sowie die Bildquellen. Die Pakete verwenden die im Projekt installierten Medien. Die lokale Oberfläche lädt den Bestand direkt.

## Bilder

Die drei Hauptbilder übernehmen den Dreimaster der Tiefenwyrm als Gestaltungsvorgabe. Beim Rumpf diente die [Kieler Hansekogge](https://www.sy-tongji.de/Segelschiffe/Kieler_Hanse-Kogge/kieler_hanse-kogge.html) als Vorlage, bei der Takelung das [Schiffsmodell des Museu Marítim de Barcelona](https://www.mmb.cat/en/colleccions/model-ships/model-carrack-santa-maria/). Die [Bildstudien](../../docs/art/tiefenwyrm-20261228/referenzen/schiffbau-20261230.json) dokumentieren die Referenzen. Tageslicht, Segel- und Holzfarben sind gestalterische Entscheidungen. Für die Räume genügen einzelne Ausschnitte am Mast, im Licht einer Luke oder am Arbeitstisch.

Die [37 Illustrationen und 15 Symbole](../../assets/bordorte/manifest.json) sind in vier Belegen mit Originalen, Referenzen, Prompts und Versionen erfasst.

| Beleg | Kennzeichen |
| --- | --- |
| [Die Leere Flasche](../../docs/art/bordorte-20261230/generation-receipts-leere-flasche.json) | Helle Segel, grüner Wimpel und die Flasche am Bug |
| [Adroddwr Straeon](../../docs/art/bordorte-20261230/generation-receipts-arians-schiff.json) | Schwarzer Drache, goldene Säume und Morgennebel |
| [Der Seebär](../../docs/art/bordorte-20261230/generation-receipts-seebaer.json) | Rote Segel und das Bärenwappen mit Fischschwanz |
| [Handbuchsymbole](../../docs/art/bordorte-20261230/generation-receipts-sidebar.json) | Je Schiff fünf eigene transparente Symbole, im Register als WebP eingebunden |

Die Archivkarten benutzen [eigene Ausschnitte](../../docs/art/bordorte-20261230/card-previews.json). Die verworfenen Bildfassungen bleiben im Quellenarchiv. Prüfung und Bildschirmaufnahmen dokumentieren die lokale Fassung.
