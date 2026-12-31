# Gruppen als Abenteuerfolio

Die Featureprojektion ergänzt sieben ausdrücklich angeforderte Gruppen, ohne
Bestände, Charakterbögen oder laufende Szenen zu schreiben. Die beiden
Modulnormalisierungen verwenden `AleriaGroupAdventures.upgradeEntry(entry)`.
Die Fassade komponiert dieses Feature mit dem eigenständigen
`withGawainDuncanContent` aus `modules/gawain-duncan`.

Der Builder löst Gawains öffentliche Biografie samt geprüften Eigenschaften
bereits beim Erzeugen der Browserdatei auf. Bei Änderungen an diesen Daten
ebenfalls `node AleriaAlmanach/scripts/build-group-adventures.mjs` ausführen.
Mit `--check` lässt sich die Aktualität ohne Schreibzugriff prüfen.

`group-adventure-content.mjs` besitzt die bekannte ID-Liste und den einmaligen
Versionsmarker. Nach einer ausdrücklich gespeicherten Übernahme gewinnen
spätere Nutzeränderungen; ein Neuladen setzt weder Folioauswahl noch Lage,
Mitgliederauswahl oder neue Hierarchien zurück. Die vorhandenen
`commentThreadKey` bleiben erhalten. Alte Seiten ohne Schlüssel werden vor
Einfügen einer Landingseite durch die bestehende Gruppenmigration verankert.

`anaraut-content.mjs` ergänzt den belegten Kontext als Erbe von Celtigerns Wacht
und Adjutant des Marschalls. Die bisherige Gefolgehierarchie behält sämtliche
Rangplätze, Titel, Namen und Porträts; nur leere Beschreibungen bekommen ihren
Dienstzweck. Die Seite `anaraut-arian-ship-hierarchy` verwendet dieselbe
[Schiffshierarchie](../bordorte/arians-mannschaft.mjs) wie das Schiffsbuch der **Adroddwr Straeon**.
In der Führung stehen Arian Saethwyr, Nerys Macrell und Gethin Tymestl
sowie Saithyr Penwaig und Elidyr Gorwel. Die
[Belegung vom 31.12.2026](../../docs/art/bordorte-20261230/arians-schiff/besatzung-20261231.json)
unterscheidet die bestätigten Posten von den 49 Vakanzen. Wie bei Idwal sind
16 Karten für die Führung, 16 für die Kämpfer und 22 für die Besatzung reserviert.
In die Gruppenliste gelangen nur die fünf benannten Personen. Die Gruppenansicht
behält ihren eigenen Seitenschlüssel. Die vorhandene Versionsprüfung schützt
gespeicherte Nutzerauswahlen. Der Builder übernimmt nur die fertige
Hierarchieseite aus den Stammbaumquellen in die Browserdatei.

Idwals fertige Inhaltsseiten und Schiffskatzenbaum bleiben unangetastet.
Auch bei Skalli und den drei Arth-Mannschaften wird ausschließlich die
Landingdarstellung aktiviert. Draigs Leibgarde kommt aus ihrer vorhandenen
öffentlichen authored Modulquelle.

## Quellen und Prüfung

`source/*-2026-11-01.json` enthält ausschließlich öffentliche lokale bzw.
öffentlich lesbare Splitstore-Module. Die sechs Remotequellen wurden am
1. November per lesendem Firestore-REST-GET abgefragt; ihr `updateTime` ist
beigefügt. Für `draig-leibgarde` gab es keinen Splitstore-Datensatz (404),
weshalb ausschließlich die lokale authored Quelle aufgenommen wurde.
Private Dossiers und Browserentwürfe wurden nicht eingelesen.

Arians bestehende Identität ist `bFUmD1snc4TSIGLRPuSx`
(`person--haus-saethwyr--arian-saethwyr`). Die fünf Porträts folgen den
zugeordneten Stammbaumeinträgen. Die Browserprüfung
zeigt beide Aufrufwege.

Der Gruppenbuilder erzeugt die öffentliche Seite `arian-ship.generated.mjs`
und das Browserpaket `group-adventures.global.js`. Die gemeinsame Gruppen-API
liest die fertige Seite auch in den Functions. So bleiben Stammbaumquellen
und nicht benötigte Schiffsbereiche außerhalb der Serverprojektion. Nach
Änderungen an der Seite auch die gemeinsame Kopie aktualisieren.

```powershell
node AleriaAlmanach/scripts/build-group-adventures.mjs
node firebase/functions/scripts/sync-almanach-mechanics.mjs --only group-adventures/anaraut-content.mjs --only group-adventures/arian-ship.generated.mjs
node AleriaAlmanach/scripts/build-group-adventures.mjs --check
node --test --experimental-test-isolation=none AleriaAlmanach/tests/group-adventure-content.test.mjs
```

Reviewausgaben und eine ID-/Threadübersicht liegen unter
`diagnostics/group-adventures-2026-11-01/`. Eine Veröffentlichung oder
produktive Persistierung fand durch dieses Feature nicht statt. Gruppenkonto,
Belohnungsverteilung und Kreaturgäste gehören zu den gemeinsamen Fachmodulen
und werden hier nicht nachgebaut.
