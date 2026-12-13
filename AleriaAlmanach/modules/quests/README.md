# Quests & Abenteuer

Im [Abenteuerjournal](../../quests.html) lassen sich öffentliche Aufträge
finden, Reisen beginnen und laufende Abenteuer fortsetzen. Die Berichte zum
[Questsystem](../../docs/quests/QUEST_SYSTEM_2026-11-01.md) und zur
[ersten bebilderten Quest](../../docs/quests/TROETZLI_QUEST_2026-11-01.md)
dokumentieren den Stand vom 1. November 2026.

## Öffnen und Aufbrechen

Die Anleitung zu Gastreisen und Direkteinstiegen gilt für den lokalen
Entwicklungsstand vom 13. Dezember 2026.

Eine öffentliche Questakte ist ohne Konto und Rolle lesbar. Titel,
Aushangtext und Einladung sind sichtbar. Vorbereitung und Begegnungen sind
anfangs eingeklappt. Das gilt auch für Ziele und Reiseverlauf, außer bei
lokalen Reisen, für die Spielleitung sowie für die Person, die eine Reise
gestartet hat oder mit eigenen Figuren beteiligt ist. Das Einklappen schützt
vor versehentlichem Lesen von Spoilern. Die Inhalte öffentlicher Akten
bleiben zugänglich. Ob ein Aushang heute zum Aufbruch einlädt, bestimmt
das Aleria-Datum.

Mit **Als Gast beginnen** ist keine Figur nötig. Voreingestellt ist ein
lokales Journal in IndexedDB. Der Link mit `?localRun=` gilt nur im selben
Browserprofil auf derselben Website. Beim Löschen der Websitedaten geht
dieser Stand verloren. Die Reise enthält eine Kopie des Auftrags. Sie
bleibt bei einem Katalogausfall lesbar, sofern die Seite selbst lädt.
Sie gehört weder zur Online-Sicherung noch zur automatischen Synchronisation.

Wer ausdrücklich das **gemeinsame Journal** wählt, veröffentlicht Gastnamen
und Reiseeinträge. Erst dafür verwendet der Client eine vorhandene Sitzung
oder fordert eine anonyme Firebase-UID an. Bei einer anonymen Reise kann
nach Verlust dieser Sitzung nur die Spielleitung den Verlauf fortschreiben.
Bei Verbindungsfehlern wechselt der Speicherort nie automatisch. Öffentliche
Gastreisen erfordern die aktualisierte Funktion `commitQuest` und für Gäste
ohne aktive Sitzung die anonyme Anmeldung im Firebase-Projekt.

Gastreisen haben ein eigenes Journal ohne Figurenbuchungen und Auszahlungen.
Für **Mit Figuren beginnen** ist eine aktive Sitzung erforderlich. Wer eigene
Figuren oder Kreaturen besitzt, kann sie anmelden. Die Spielleitung darf
auch Gruppen aus fremden Figuren zusammenstellen. Sie bestätigt den Abschluss
und die Verteilung von Belohnungen. Bei einem regulären Abschluss ohne
Belohnung ist eine ausdrückliche Bestätigung nötig. Ohne auswählbare Figuren
bietet die Seite den Gaststart an.

## Direkteinstiege

- `?quest=` öffnet die Auftragsakte. Eine zusätzliche `group`-Kennung aus
  der Landingpage wählt die Gruppe für den Figurenstart vor.
- `?run=` öffnet einen Durchlauf im gemeinsamen Journal. Eine Gastreise
  führt aus der Szene direkt dorthin. Die Standortpflege für reale Figuren
  bleibt getrennt.
- `?board=…&notice=…` verbindet Tafel und Veröffentlichung. Bei mehreren
  Blättern erkennt das Journal die Gruppenkennung und die IDs der einzelnen
  öffentlichen Blätter. Der Rückweg öffnet ein tatsächlich vorhandenes Blatt.

Wenn das ursprüngliche Hauptblatt aus einem Stapel gelöst wird, können
zwei Aufträge dieselbe Kennung behalten. In diesem Fall verweist die Tafel
auf den ursprünglichen Auftrag und kennzeichnet die geteilte ID. Die
Belohnungen und Zeiträume beider Veröffentlichungen bleiben getrennt. Nur
wenn das Hauptblatt selbst keinen Auftrag enthält, wird die verbleibende
Gruppe unter der bisherigen Kennung geführt.

## Zuständigkeiten

- `quest-run-model.js` und `quest-guest-model.js` erzeugen den gemeinsamen Startzustand für Browser und Functions.
- `quest-guest-controller.js` und `quest-guest-form.js` verwalten Speicherwahl und Gastaktionen.
- `quest-local-journal.js` speichert Reise und Verlauf gemeinsam mit Revisionsprüfung.
- `quest-model.js`: reiner, gemeinsam mit den Functions verwendeter Vertrag.
- `quest-sources.js` / `quest-catalog.json`: Projektion öffentlicher Quellen.
- `quest-board-availability.js`: datierte Sichtbarkeit der Tafelaushänge, aus der vorhandenen Tafelarchiv- und Kalenderlogik.
- `quest-firebase.js` / `quest-client.js`: gekapselte Firebase-Schnittstelle.
- `quest-store.js`: lokaler State, Quellenabgleich und Seitencursor.
- `quest-controller.js`: Seiten- und Dialoglebenszyklus, delegierte Aktionen.
- `quest-view.js`, `quest-forms.js`, `quest-reward-editor.js`: Darstellung und Eingabe.
- `quest-journal.js`: bestehende Mechanikbelege projizieren, keine Neuauflösung.
- `quest-context-bridge.js`: Rückwege und Deep Links für gemeinsame Karten/Tafeln.
- `quest-backup-client.js`: Abschnitt der vollständigen Almanachsicherung.
- `quest-dossier-model.js`, `quest-authored-dossiers.js`: optionale redaktionelle Vorbereitung.
- `quest-dossier-view.js`, `quest-book.css`, `quest-story.css`: bebildertes Abenteuerbuch.
- `quest-scene-tracker.js`: gekapselte Standortpflege innerhalb verknüpfter Szenen.
- `quest-route-map.js`: explizite Reisevorschau ohne automatische Veröffentlichung.
- `quest-area-model.js`, `quest-area-view.js`, `quest-area.css`: kreisförmige
  Gebietsübersichten und örtliche Familien als Informationsquellen.
- `quest-preparations/`: getrennte öffentliche Vorbereitungen je Abenteuer;
  `quest-authored-dossiers.js` führt ihre Ausgaben zusammen.

Die spoilerfreie Fleischsammler-Vorbereitung und ihre sieben benannten Orte:
[FLEISCHSAMMLER_QUEST_2026-11-02.md](../../docs/quests/FLEISCHSAMMLER_QUEST_2026-11-02.md).

Die Landingpage lädt den öffentlichen Katalog und den Live-Stand unabhängig
voneinander. Bei fehlender Verbindung bleiben die im Katalog verknüpften
Aufträge über `../landing/landing-quest-journal.js` erreichbar. Der
Szenentracker liest die gemeinsamen Durchläufe auch bei einem Katalogausfall.
Er lädt den Katalog erst zum Bearbeiten eines Figurenverlaufs.

Servervorgänge liegen unter `firebase/functions/src/quests`. Kein UI-Bereich
schreibt direkt in Quest-, Inventar-, Geld- oder Kampfdokumente.

Katalog erzeugen: `npm run build:quests`. Prüfen: `npm run check:quests` und
`npm run test:quests`. Nach Änderungen am reinen Vertrag den bestehenden
Functions-Mechaniksync ausführen. Weder Tests noch Kataloggenerator benötigen
Produktionszugang oder private Charakterdossiers.

## Datierte Aushänge

Der Quellenkatalog bewahrt das Erscheinungsdatum und die Archivintervalle jedes
öffentlichen Blatts. Er legt keinen heutigen Abschlussstatus zur Bauzeit fest.
Katalog und Online-Tafelabgleich spielen redaktionelle Archivvorlagen durch
denselben reinen Tafelarchiv-Abgleich ein; spätere Rückholungen, Änderungen und
bewusste Löschungen bleiben erhalten.

Die Auswahl „Der nächste Aufbruch“ und ihr Startknopf folgen dem gemeinsamen
Weltdatum (`almanach_settings/current-date`). Vor dem Erscheinen und während
eines Archivintervalls wird ein Aushang dort nicht als neuer Auftrag angeboten.
Seine Akte bleibt über bestehende Verweise lesbar; die Landingpage kennzeichnet
abgelegte oder noch nicht ausgehängte Quellen. Nach einer Rückholung ist der
Auftrag ab dem Rückholdatum wieder verfügbar. Manuelle und modulgebundene
Quests sowie bereits laufende oder abgeschlossene Gruppendurchläufe werden
davon nicht umgeschrieben. Dies ist eine Angebotsprojektion, keine zusätzliche
serverseitige Beitrags- oder Queststart-Sperre.

## Begrenzte Kontextansichten

Landingpages und Szenentracker lesen eigene Vorschaufenster je verknüpftem
Modul, Szenenthread oder Teilnehmer-Batch: bis zu 50 aktive Durchläufe nach
`updatedAt` und unabhängig davon bis zu 50 abgeschlossene/abgebrochene nach
`endedKey`, jeweils absteigend. Ein großes Archiv verdrängt damit keine aktive
Quest. Die Landingpage zeigt daraus höchstens zwölf Karten je Reiter; ihre
Chronik sortiert nach dem Aleria-Abschlussdatum. Eine spätere Auszahlung ändert
diese Reihenfolge nicht. Weitere Einträge bleiben über die vorhandene
Seitennavigation im vollständigen Abenteuerjournal erreichbar.

Ein Kontext berücksichtigt höchstens zwölf unterschiedliche Szenenthreads und
180 unterschiedliche Teilnehmerschlüssel. Die Schlüssel werden in 15er-Batches
abgefragt: Die beiden Archivstatus ergeben damit höchstens 30 Disjunktionen
zusammen mit `array-contains-any`, entsprechend den
[Firestore-Abfragegrenzen](https://firebase.google.com/docs/firestore/query-data/queries#query_limitations).
Treffer aus mehreren Kontexten werden nach Kennung zusammengeführt; die
Gesamtmenge kann deshalb größer als ein einzelnes 50er-Fenster sein. Ausdrücklich
eingetragene Quest- und Durchlaufkennungen werden zusätzlich direkt gelesen
(Konfiguration jeweils auf 40 begrenzt). Die Modulprojektion von Questakten bleibt
auf 50 Treffer begrenzt. Diese Kontextansichten ersetzen keine vollständige
Registerzählung oder eigene Archivpagination.

Die sechs kombinierten Indizes für `quest_runs` aus
`firebase/firestore.indexes.json` (Module/Szenen/Teilnehmer × aktiv/Archiv) müssen
vor beziehungsweise mit der Oberfläche bereitgestellt und fertig aufgebaut
sein. Die lokale Regression prüft ihre Abdeckung, ersetzt aber keinen
Produktiv-Indexaufbau. Es wurde hier kein Index deployt.
