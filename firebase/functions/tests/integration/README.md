# Kampfprüfung mit Firestore-Emulator

Diese Tests führen die produktiven Callable-Handler mit echter Firestore-Speicherung aus. Die Würfelbelege kommen aus dem Frontend-Kampfsystem; die Handler berechnen sie mit den Servermodulen erneut. Profile sind Kopien der vorhandenen Charakterbogen-, Inventar- und Kreaturendaten. Firebase-Login und produktive Sicherheitsregeln werden hier nicht getestet: Die Testaufrufe erhalten explizite lokale Spieleridentitäten.

Die Kampftests verwenden einen separaten Firestore-Emulator für **demo-aleria-combat-checkup**, standardmäßig auf **127.0.0.1:8180**. Die gemeinsame Testumgebung akzeptiert über `ALERIA_COMBAT_TEST_PORT` auch einen anderen lokalen Port von 1024 bis 65535. `FIRESTORE_EMULATOR_HOST` muss exakt zu `127.0.0.1` und dem gewählten Port passen. Beim Zurücksetzen der Szene leeren die Tests ausschließlich diese feste Demo-Datenbank.

Den bereits installierten Emulator beispielsweise in einem eigenen Terminal starten:

```powershell
$combatEmulatorJar = Join-Path $env:USERPROFILE '.cache/firebase/emulators/cloud-firestore-emulator-v1.19.8.jar'
java -jar $combatEmulatorJar --host 127.0.0.1 --port 8180 --project_id demo-aleria-combat-checkup --single_project_mode true
```

Die folgenden npm-Befehle führen zuerst `sync:mechanics` aus. Dabei wird der Handelskatalog aus den öffentlichen Quellen von Git `HEAD` erstellt und `src/generated` aus den aktuellen Almanach-Modulen ersetzt. Ein lokaler Testlauf kann deshalb auch Dateien in der Arbeitskopie ändern.

Die Beispiele laufen in PowerShell aus `firebase/functions` bei bereits laufendem Emulator auf dem Standardport.

```powershell
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180'
npm run test:combat-integration
# Danach die zwölf vollständigen Gruppenkämpfe mit festen Zufallsfolgen:
$env:COMBAT_PARTY_REPORT = '1'
npm run test:combat-simulation
```

Die Integrationstests laufen bewusst separat vom normalen `npm test`. Sie prüfen Start/Sperren, atomare Handlungen und Rücknahmen, zwei gleichzeitige Testspieler, einmalige EP-Vergabe, veraltete Entwürfe, abhängige Beiträge, Aktion plus Bonusaktion, ausgeschiedene Figuren, ein vollständiges Duell bis 0 TP und die Zuordnung persistenter Profile. Gruppentests ergänzen Magie, Schutz, Eigenschaden, Hochwirken, Aura, Folgeattacken und voneinander unabhängige Kreaturinstanzen.

Die beiden Befehle dürfen nicht gleichzeitig laufen, weil sie dieselbe wegwerfbare Demo-Datenbank verwenden. Innerhalb von `test:combat-integration` erzwingt `--test-concurrency=1` die getrennte Ausführung der Testdateien.

Die Drachentanz-/Wyrmtanz-Klassenrevision besitzt eine zusätzliche Prüfung:

```powershell
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180'
$env:CLASS_FORM_REPORT = '1'
npm run test:class-forms
```

Auch dieser Lauf verwendet dieselbe Demo-Datenbank und muss getrennt von den anderen Emulatorprüfungen stattfinden. Die Testcharaktere entstehen über die regulären Pfad- und Attackenwahlen. 43 Klassen-/Form-/Grundausbildungskombinationen prüfen Speicherung und Rücknahme, zehn vollständige Kämpfe prüfen das Zusammenspiel bis zum Kampfabschluss. Schutz ohne Schaden, Ablauf und die Ablehnung entfernter Attacken ergänzen den Lauf. `CLASS_FORM_REPORT=1` schreibt die Ergebnisse samt Kampfverläufen nach `combat-class-form-results.json`; die Einordnung steht in [CLASS_FORM_CHECKUP.md](CLASS_FORM_CHECKUP.md).

`combat-loadout.integration.mjs` prüft zusätzlich kostenlose Startausrüstung, zwei aktive Waffen, kostenpflichtige Wechsel im selben Angriffsabschnitt, Rücknahme, manipulierte Ausrüstungsangaben und einmalige Kosten bei mehreren Zielen. Temporäre Fähigkeiten entstehen nur in der lokalen Testdatenbank.

`combat-test-actions.mjs` verwendet dieselbe Auflösung und Regelhäufigkeit wie die Vorschau; `combat-test-context.mjs` verwendet dieselbe Komprimierung der Mechanikdaten wie der Client. `combat-party-context.mjs` verwaltet Gruppen und prüft nach jeder Speicherung Vorschau, Serverergebnis, Szenen-Replay und persistente TP. `combat-party-simulation.mjs` enthält Szenarien und die begrenzte automatische Zugstrategie.

Mit `COMBAT_PARTY_REPORT=1` wird `combat-party-results.json` nach dem Simulationslauf erneuert. Darin stehen Würfelfolge, Runden, Sieger, Endzustände und die einzelnen Zielauswertungen. Die Einordnung des geprüften Standes steht im [Kampfprüfbericht](COMBAT_PARTY_REPORT.md).
