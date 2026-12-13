# Modulspeicherung im Browser und online

Die Hinweise zum Paketimport und zur Online-Transaktion beschreiben den
lokalen Entwicklungsstand vom 13. Dezember 2026.

Die Archivansicht führt jede Modul-ID nur einmal. Wird ein früher gespeichertes
Modul später mit der Anwendung ausgeliefert, gilt dieselbe Priorität wie beim
Öffnen und Bearbeiten: eingebautes Modul mit etwaigem `entryOverrides`-Eintrag,
danach ausschließlich gespeicherte Module. Gespeicherte Altstände werden dabei
nicht gelöscht oder online überschrieben. Eigene Kopien mit anderer ID bleiben
sichtbar, auch wenn sie denselben Titel haben. Verschieben, Ausblenden und
Löschbestätigung verwenden dieselbe Zuordnung.

`module-store-local.js` besitzt ausschließlich den lokalen Modulcache und seine
Synchronisationsbelege. Die Datenbank `aleria-module-store` (IndexedDB, Version 1)
enthält einen Object Store `records`. Bei verfügbarer IndexedDB speichert der
Almanach dort die vollständigen Modulstände. Ohne IndexedDB dient der kleinere
`localStorage` als Ersatz.

Der Start wartet auf `ready()` und die Anwendung des lokalen Standes, bevor das
Archiv bereitgemeldet oder mit Firebase abgeglichen wird. Die bisherigen beiden
localStorage-Einträge werden gemeinsam übernommen und erst nach erfolgreichem
Transaktionsabschluss entfernt. Fremde Speichereinträge bleiben erhalten.
Abweichende Einträge aus alten Tabs werden als `legacy-recovery:*` aufbewahrt und
im Vollbackup unter `moduleStoreLocalRecovery` mit exportiert.

Editoren lesen einen synchronen Snapshot. `write()` aktualisiert diesen sofort
und liefert eine Promise für den tatsächlichen Transaktionsabschluss. Schreib-
operationen werden geordnet; abgebrochene Transaktionen behalten den Entwurf im
Speicher und verhindern eine erfolgreiche `flush()`. Änderungen anderer Tabs
werden mit einem Vergleich des zuletzt gelesenen Datenbankstands geschützt.
Vor dem Verlassen bei noch ungesicherten Änderungen erscheint die Browserwarnung.

Der Tabvergleich ignoriert bei der aktuellen Modulschemaversion ausschließlich
den äußeren `updatedAtClient`-Wert und die Reihenfolge von Objektfeldern.
Arrayreihenfolgen, unbekannte Inhaltsfelder und echte Änderungen bleiben
geschützt; ungültige oder fremde Schemaversionen werden strikt verglichen.
Synchronisationsbelege mit derselben gültigen Signatur dürfen verschiedene
Zeitstempel besitzen. Ein später vorgemerkter Schreibvorgang bleibt bis zu
seinem eigenen Commit ungesichert, auch wenn vorher derselbe Text geschrieben
wurde.

Normale Szenenbeiträge speichern ihr automatisches Startdatum als
`sceneStartDateAleria` am Beitrag. Sie verändern weder die Modulseite noch den
gesamten Modulspeicher. Der Datumsresolver bevorzugt ein ausdrücklich gesetztes
Seitendatum und danach die Kommentarhistorie. Narrative, Fertigkeits-, Kampf-
und Gegenstandsbeiträge übernehmen das validierte Datum serverseitig. Ein
wiederholter Gegenstandsvorgang behält den zuerst gespeicherten Beitrag samt
Datum; vorhandene Vorgangsbelege werden nicht umgeschrieben.

Bei `saveModuleStore()` bedeutet `true`, dass der Speicher die Änderung
angenommen hat. Mit `{ awaitCommit: true }` kann der Import zusätzlich auf den
lokal gesicherten Modulstand warten. Die Statusanzeige bestätigt die lokale
Sicherung erst nach Abschluss des Schreibvorgangs. Die Editoren warten auf
`flush()`, bevor sie Wiederherstellungsdaten entfernen oder schließen. Auch
die Online-Übertragung wartet auf die lokale Sicherung. Bei einem lokalen
Speicherfehler fordert die Oberfläche zum JSON-Export auf.

Synchronisationsbelege verwenden SHA-256 über den bereits vorhandenen kanonischen
Inhaltsvergleich. Alte JSON-Belege werden weiterhin erkannt und ohne Veränderung
ihres Basisstands oder Synchronisationsdatums migriert. Asynchrone Vergleiche
prüfen erneut, ob während der Prüfsumme eine Bearbeitung stattgefunden hat.

Die Speicheranzeige bewertet den größten einzelnen Online-Eintrag einschließlich
der Bereichsmetadaten. Eine eigene Kopie und eine Überschreibung mit derselben
ID teilen sich ein Dokument und zählen gemeinsam.

## Modulpakete importieren und Fehler beheben

Beim direkten Import gilt zunächst die ID aus der Datei. Eine neue Ziel-ID
legt eine eigene Kopie an, sofern sie frei ist. Ein geänderter Titel allein
erzeugt keine Kopie. Die Bestätigung zeigt die ursprüngliche und die gewählte
ID, den Zielbereich und gegebenenfalls das Modul, das ersetzt wird.

Der Import sichert zunächst die Module im Browser. Bei einem Masterpaket
oder eingebetteten Kommentaren wartet er anschließend auf den Online-Abgleich,
sofern der lokale Kommentarersatz nicht aktiv ist. Erst danach ergänzt er
[Kommentare und Redestab-Stände](../comments/README.md#kommentare-und-redestab-importieren).
Im lokalen Ersatzbetrieb kennzeichnet die Oberfläche den Import als
**nur lokal**. Für eine Online-Übernahme der Kommentare die unveränderte
Datei nach der Wiederverbindung erneut in dasselbe Ziel importieren.

Eine Fehlermeldung nach der lokalen Sicherung nennt den unvollständigen
Schritt. Bereits ergänzte Beiträge bleiben bei einer Wiederholung erhalten.
Der Modul-Editor merkt sich ausstehende Kommentare im Wiederherstellungsentwurf.
Reicht der Platz dafür nicht, weist die Wiederherstellung darauf hin, dass
die Kommentare erneut aus der Datei geladen werden müssen. Änderungen, die
während des Speicherns im Editor eingegeben wurden, bleiben als neuer Entwurf
offen.

## Online-Speicherung

`module-store-firebase.js` liest den Stand über den bestätigten Serverpfad.
Nach dem Lesen der Einträge prüft es das Manifest erneut. Ein Wechsel während
des Lesens, fehlende Einträge, unlesbares JSON und Einträge aus einer neueren
Revision verhindern die Übernahme. Ältere Revisionen einzelner unveränderter
Dokumente bleiben gültig. Erst nach der lokalen Übernahme bestätigt
`acknowledgeModuleStore` die Bearbeitungsgrundlage.

`module-store-split.js` verwendet dieselben `split-v1`-IDs wie die bestehenden
Cloud Functions. In `entryJson` steht die wirksame Fassung. Falls eine frühere
eigene Kopie und eine Überschreibung gleichzeitig existieren, erhält
`customEntryJson` die eigene Fassung mitsamt ihren ursprünglichen Verweisen.

Die Transaktion prüft die übernommene Basis und die betroffenen Dokumente.
Sie schreibt die Änderungen und das Manifest gemeinsam. Das Entfernen einer
Zuordnung ersetzt das zugehörige Feld vollständig. Charakterreiter und fremde
Konfigurationsfelder bleiben erhalten. Nur dokumentierte Einträge der
übernommenen Fassung kommen für Löschungen infrage. Eine unerwartete Kollision
mit einer unzugeordneten ID bricht den Vorgang ab.

Bei Verbindungsfehlern, Konflikten oder Überschreiten der
[Firestore-Grenzen](https://firebase.google.com/docs/firestore/quotas)
bleibt die lokale Sicherung verfügbar. Automatische Teilveröffentlichungen und
ein Wechsel in das alte Einzeldokumentformat entfallen. Die Online-Aktualisierung
ist erst nach dem erfolgreichen Commit bestätigt.

Seit dem 4. November 2026 wird beim Start und bei bestätigten Live-Änderungen
immer der Online-Stand geladen. Ein Browsercache wird dabei niemals allein
wegen seines Datums automatisch online veröffentlicht. Abweichende ungesendete
Fassungen werden vor der Übernahme nach ihrem Inhalts-Hash unter
`sync-recovery:*` aufbewahrt und im bestehenden Vollbackup mit exportiert.
Eine fehlgeschlagene Sicherung verhindert die Ersetzung des Entwurfs.
Auch Änderungen während einer asynchronen Prüfsumme oder Sicherung bleiben
erhalten. Es gibt keinen automatisch geöffneten Konfliktdialog und keine
Auswahl zwischen Lokal und Online mehr.

`module-store-online-source.js` akzeptiert ausschließlich vom Server bestätigte
Snapshots. Browsercache- und noch nicht bestätigte Schreib-Snapshots lösen
keine Übernahme aus; Metadaten-Bestätigungen werden mit abonniert. Die
Sequenzprüfung verwirft ältere asynchrone Ladevorgänge, sobald eine neuere
Serverrevision empfangen wurde. Direkte Modul-Lesezugriffe verwenden die
Server-Varianten des vorhandenen Firebase-SDKs.

`module-store-server-loader.js` teilt den bestätigten Split-Lesevorgang zwischen
Startabfrage, gleichzeitigem Zugriff und dem ersten Live-Snapshot. Der Schlüssel
enthält die positive Modulrevision, das kanonische Manifest und den vollständigen
Serverzeitstempel einschließlich Nanosekunden. Die Konfiguration wird weiterhin
frisch vom Server gelesen beziehungsweise bestätigt; nur die dazugehörige bereits
bestätigte Eintragsabfrage wird im Arbeitsspeicher wiederverwendet. Eine geänderte
Konfiguration, fehlende Revision, ein fehlendes Dokument oder ein Altformat
verhindert die Wiederverwendung. Fehlgeschlagene Abfragen bleiben wiederholbar;
ein älterer Fehler verwirft keine neuere laufende Abfrage. Der bestehende
Sequenz- und Abmeldeschutz des Live-Abonnements bleibt maßgeblich.

Eine laufende Inline-Bearbeitung erhält ihren Entwurf und merkt sich die
neueste Online-Fassung. Speichern, Abbrechen und Schließen melden das Ende
über `almanach:inline-module-edit-ended`; danach wird der neueste Online-Stand
übernommen. Der gegebenenfalls gespeicherte Entwurf bleibt im Vollbackup.
Überholte Speicher-Timer werden beim Empfang einer Online-Fassung verworfen;
nach asynchronen Wartezeiten wird vor dem Schreiben erneut geprüft.

Die kompakte, grün pulsierende Online-Anzeige öffnet ihre Details erst nach
einem bewussten Klick oder der Tastaturbetätigung ihres echten Buttons.
Fehler bleiben erkennbar; reduzierte Bewegung wird berücksichtigt.

## Prüfung

Die folgenden Befehle im Verzeichnis `AleriaAlmanach` ausführen.

```powershell
node --test tests/module-import-persistence.test.mjs
node --test --experimental-test-isolation=none tests/module-store-revision.test.mjs tests/module-store-online-source.test.mjs tests/module-store-server-loader.test.mjs tests/firebase-module-storage.test.mjs tests/firebase-module-transaction.test.mjs
node tests/module-store-local.browser.mjs
```

Der Browsertest benötigt Playwright.
Optional setzen `PLAYWRIGHT_MODULE` und `PLAYWRIGHT_EXECUTABLE` dessen Modulpfad
und den Browser. Er arbeitet mit isolierten Browserprofilen und blockiert alle
externen Netzwerkanfragen.
