# Regelwerkstatt

Die [Regelwerkstatt](index.html) ist im lokalen Aleria-Webprojekt über **Almanach → Vorbereitungen → Konzepte → Regelwerkstatt** erreichbar. Wie die Entwurfswerkstatt lädt sie ES-Module über den Projektserver. Das direkte Öffnen per Dateipfad ist in vielen Browsern eingeschränkt.

## Einen Entwurf vorbereiten

1. Eine Vorlage oder ein bearbeitbares Beispiel wählen. Die Art legt den vorgesehenen Katalog fest. Unter „Zuordnung“ die Schule, die Kampfform oder die Eigenschaftsgruppe wählen. Eigene Zuordnungen und Klassen sind als Text möglich.
2. Unter „Proben & Kosten“ Aktivierung, Zusatzaktionen, Ressourcen, Würfe, Ereignisse und Zeiten festlegen. „Eine Minute“ wird als 60 Sekunden Szenenzeit angezeigt. Für weitere Angaben die Abschnitte zu Ressourcen sowie Ereignissen aufklappen.
3. Unter „Wirkungen“ beliebig viele Folgen nacheinander anlegen. Ein Zauber kann etwa bei misslungener Rettung Schaden auslösen und den Zustand „Nass“ für eine Minute verleihen. Jede Folge hat einen eigenen Auslöser, Empfänger und Zeitrahmen. Die Würfelknöpfe ergänzen eine Formel. Die Spanne und der Mittelwert beziehen sich auf den reinen Wurf einschließlich fester Boni.
4. Unter „Spielpraxis“ Voraussetzungen, Grenzen, Szenenbeispiel, Entwicklung und Notizen ergänzen. Die Lesefassung fasst die aktiven Angaben zusammen. Die Prüfhilfen blockieren weder das Speichern noch den Export.

## Sicherung und Austausch

Die Speicherung erfolgt bei der Eingabe im Browser unter `aleria.preparation.rules.v1`. Wer an einem anderen Gerät, mit einem anderen Browserprofil oder unter einer anderen Serveradresse arbeitet, kann die Entwürfe per JSON mitnehmen. Vor dem Löschen von Browserdaten die Mappe exportieren. Bei einem Speicherfehler das Fenster offen lassen und die Mappe als Datei sichern.

„Einzeln exportieren“ und „Mappe exportieren“ verwenden dasselbe Dateiformat `aleria.preparation.rules` in Version 1. Die Datei enthält eine Liste von Entwürfen mit stabiler Kennung, Zielkatalog, Zuordnung, Icon-Kennung, Regeln, Wirkungen und Freitexten einschließlich Notizen. Inaktive Formularfelder bleiben im Export enthalten. Bilder werden über den lokalen Katalog aufgelöst. Bei fehlenden Zeichen erscheint ein Platzhalter.

Der Import zeigt eine Vorschau. Identische Einträge derselben Kennung werden übersprungen, abweichende Fassungen als Kopie angelegt. Dateien über 32 MB lassen sich über die Dateiauswahl nicht einlesen. Große Sammlungen bei Bedarf einzeln sichern. Eine unlesbare oder parallel geänderte lokale Mappe wird vor Überschreiben geschützt.

Der Austausch gilt für die Regelwerkstatt. Die Zuordnung dokumentiert den gewünschten Zielort. Die Einträge werden weder freigeschaltet noch in bestehende Figuren, die aktiven Kataloge oder Firebase geschrieben. Planungstypen wie „Wert verändern“ sind Beschreibungen für die spätere Regelumsetzung.

## Wartung

- `entries.mjs`, `editing.mjs`, `draft-store.mjs` und `draft-file.mjs` trennen Modell, Bearbeitung, lokale Ablage und Dateiformat.
- `rules.mjs` stellt die Aktions- und Probendaten bereit. `effects.mjs` beschreibt die einzelnen Folgen. Die Bausteine nutzen die Kampf-, Zeit-, Attributs-, Zustands- und Fertigkeitskataloge des Almanachs. `dice.mjs` verwendet dessen Würfelparser.
- `scripts/build-destinations.mjs` und `scripts/icon-index.mjs` erstellen die kompakten Verzeichnisse aus den öffentlichen Projektquellen. Nach Änderungen an Klassen, Schulen oder Bildbeständen ohne `--check` ausführen und die erzeugten Dateien mit prüfen.
- Vor der Abnahme im Projektstamm ausführen.

```powershell
node Vorschau/Regelwerkstatt/scripts/build-destinations.mjs --check
node Vorschau/Regelwerkstatt/scripts/icon-index.mjs --check
node --test Vorschau/Regelwerkstatt/tests/*.test.mjs Vorschau/tests/preparation-overview.test.mjs Vorschau/tests/figurenwerkstatt.test.mjs
node Vorschau/Regelwerkstatt/tests/workshop.browser.mjs
```

Der Browserlauf erstellt je Durchgang einen eigenen Unterordner für lokale Testdateien. Ein abweichendes Ausgabeziel kann als erstes Argument angegeben werden. Die lokale Chrome-Installation kann über `CHROME_PATH` eingestellt werden.
