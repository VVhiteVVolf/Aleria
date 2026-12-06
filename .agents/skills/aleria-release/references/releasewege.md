# Gepflegte Releaseeinstiege

Alle Pfade sind relativ zur ermittelten Aleria-Projektwurzel. Vor einem Aufruf
die aktuelle Implementierung, den Arbeitsordner und die geltende Freigabe prüfen.
Dieses Verzeichnis enthält keine Kopie der Releaseimplementierung.

## Verantwortliche Dateien

| Pfad | Verantwortung |
| --- | --- |
| `AGENTS.md` | Aktuelle Freigaben, Inhaltsgrenzen und verbindliche Projektregeln; neuere Entscheidungen im jeweiligen Umfang beachten. |
| `netlify/docs/LOCAL_RELEASES.md` | Lokaler Release, kanonischer Checkout, Prüfwiederverwendung, Dependencies und Produktionskontrolle. |
| `netlify/docs/BUILD_PIPELINE.md` | Buildauswahl, Eingabe-Fingerprints, generierte Kataloge und Paketgrenzen. |
| `netlify/build/site-build-tasks.mjs` | Tatsächliche Prüfgruppen, Eingaben und Befehle. Keine feste Gruppenanzahl im Skill. |
| `netlify/release/release.mjs` | Orchestrierung für Plan, Vorbereitung, Veröffentlichung und markierte Paketbereinigung. |
| `netlify/release/canonical-source.mjs` | Schutz und Prüfung kanonischer Releasequellen. |
| `netlify/release/prepared-release.mjs` | Wiederverwendung und Inhaltsprüfung vorbereiteter Pakete. |
| `netlify/release/snapshot.mjs` | Unveränderliches Veröffentlichungspaket aus Git-Quellen und erlaubten Overlays. |
| `netlify/docs/TEMPORARY_STORAGE.md` | Enger Umfang des Altbuild-Cleaners und dessen Dateibelege. |
| `firebase/README.md` | Backendzuständigkeiten und vorhandene Emulator-/Releasewege; historische Betriebsangaben mit aktuellem Stand abgleichen. |

## Befehle und Seiteneffekte

Die folgenden relativen Befehle in der ausgewählten Projekt-/Releasewurzel
ausführen. Eine isolierte öffentliche Quelle ist vor schreibenden Releaseaufrufen
herzustellen, wenn die Hauptarbeitskopie gemischte Quellen enthält.

| Befehl | Wirkung |
| --- | --- |
| `node netlify/release/release.mjs --plan` | Lesender Releaseplan; kein Deploy. |
| `node netlify/build/run-site-build.mjs --plan` | Lesender Buildplan anhand Git-HEAD; kein Nachweis für ungeprüfte Arbeitsdateien. |
| `node netlify/release/release.mjs --prepare --full` | Lokale Vollprüfung und Paketaufbereitung mit Ausgaben; kein Push/Deploy. |
| `node netlify/release/release.mjs --prepare` | Lokale Vorbereitung mit ausschließlich vom bestehenden Verfahren erlaubter Wiederverwendung. |
| `node netlify/release/release.mjs --publish --push` | Push und Netlify-Veröffentlichung; setzt passenden geprüften Stand und Nutzerfreigabe voraus. |
| `node netlify/release/release.mjs --cleanup-stage` | Löscht eigene markierte Paketordner; keinen allgemeinen Temp-Bestand. |
| `python netlify/maintenance/clean-build-copies.py --plan .tmp/cleanup-plan.json` | Erstellt einen Plan nur für die dokumentierten Altbuilds. |
| `python netlify/maintenance/clean-build-copies.py --plan .tmp/cleanup-plan.json --apply` | Wendet den zuvor geprüften engen Löschplan an. |

Das bestehende lokale Netlify-CLI-Paket liegt unter `netlify/.cli/`. Bei isolierten
Quellen die dokumentierte CLI-/Dependency-Anbindung verwenden. Bestehende
Anmeldungen nutzen, Zugangsdaten nicht ausgeben oder in Argumente übernehmen.

## Auftragsspezifische öffentliche Projektion

Unter `diagnostics/` liegen frühere Releaseverfahren und Belege. Die in der
aktuellen `AGENTS.md` genannten Auftragsordner liefern den relevanten Kontext.
Ein datiertes `prepare-`, `publish-`, `adopt-` oder Bereinigungsskript kann feste
Zielordner, Commitstände und Live-Nebenwirkungen enthalten. Solche Skripte vor
Wiederverwendung lesen und auf den aktuellen Auftrag prüfen; keine historischen
Transaktionen oder Veröffentlichungen allein zum Testen erneut ausführen.

Inhaltlich gemischte Register und erzeugte Händler-/Charakter-/Familienkataloge
benötigen eine gezielte öffentliche Projektion aus geprüften Quellen. Ein
Dateiname, ein alter Releasebeleg oder der Ausschluss aus dem statischen Paket
beweist noch nicht, dass der Quellrepository-Commit öffentlich geeignet ist.
