# Vorhandene Prüfwege

Alle folgenden Pfade sind relativ zum bestätigten Aleria-Projektstamm. Sie wurden bei Erstellung am 5. November 2026 gelesen; vor späterer Ausführung die aktuelle Datei und ihre Seiteneffekte prüfen. Historische Zählwerte, Ports und Browserpfade sind keine dauerhaften Vorgaben.

## Schnelle funktionale Vorprüfung

Im Projektstamm gibt es derzeit keine `package.json`. Verwende das passende Unterpaket oder gezielte Node-Aufrufe. Beispielsweise sind diese Dateien vorhanden:

```powershell
node --test --experimental-test-isolation=none AleriaAlmanach/tests/scene-trade-ui.test.mjs AleriaAlmanach/tests/scene-trade-layout.test.mjs
node --test --experimental-test-isolation=none AleriaAlmanach/tests/scene-transition-rendering.test.mjs AleriaAlmanach/tests/scene-transition-target-picker.test.mjs
```

Diese Aufrufe sind Fach-/Regressionstests, keine echte Browser-Sichtprüfung. `AleriaAlmanach/package.json` enthält unter anderem `test:startup`; ein Aufruf erfolgt aus diesem Paket, beispielsweise mit `npm --prefix AleriaAlmanach run test:startup`. Lies bei anderen npm-Aufrufen auch zugehörige Vor-/Nachläufe: `prebuild` und `pretest` können Dateien erzeugen.

## Szenenhandel

- Ownership und Bedienung: `AleriaAlmanach/modules/scene-trade/README.md`.
- Echter Controller im Browser: `AleriaAlmanach/tests/scene-trade-layout.browser.mjs`.
- Fixture: `AleriaAlmanach/tests/fixtures/scene-trade-layout-fixture.mjs`.
- Verwendet `esbuild`, vorhandenes `playwright-core` aus `Stammbäume/` und `Stammbäume/tools/chart-quality-server.mjs`.
- Das Harness ersetzt den Handelsservice durch einen Fixtureadapter; Checkout wirft ausdrücklich einen Fehler. Nur lokale GET-Anfragen sind erlaubt. Es prüft unter anderem Suche, erhaltenen Fokus/Warenkorb, Dialogbreite, Personenauswahl, Überläufe und Bestellvorschau.
- **Ausgabefalle:** schreibt ohne Ausgabeparameter nach `diagnostics/scene-trade-window-20261104/`. Dort entstehen Bundle, Fixture-HTML, PNG-Dateien und JSON-Bericht. Vor Wiederholung einen separaten Zielbereich sicherstellen; keine vorhandenen Belege überschreiben. Der derzeit fest eingetragene Chrome-Pfad muss lokal existieren.
- Für einen neuen Lauf den bestehenden Einstieg mit `--output=diagnostics/<auftrag>/szenenhandel` ausführen. Das Harness leitet die Fixture-URL aus diesem Ausgabeordner ab. Der Ordner muss innerhalb des Projekts liegen.
- Der vorhandene Lauf deckt mehrere Bildschirmbreiten ab, führt die ausführliche Suchsequenz derzeit aber nur nach Rückkehr auf 1680 Pixel aus. Für einen Auftrag mit mobilem Fokus-/Warenkorberhalt den Suchfall im mobilen Warenmodus gezielt ergänzen und anschließend auch die mobile Bestellung prüfen. Mehrere Viewports allein beweisen nicht, dass jeder Bedienfall auf allen Viewports ausgeführt wurde.

## Szenenübergänge

- `AleriaAlmanach/tests/scene-transition-layout.browser.mjs`: Ereigniskarten in langen Kommentarlisten, Desktop/Mobil, Geometrie und Screenshots.
- `AleriaAlmanach/tests/scene-transition-picker.browser.mjs`: lokaler Auswahldialog aus tatsächlichen UI-/Statequellen.
- Beide verwenden frische Playwright-Kontexte, blockieren sämtliche Browser-Netzwerkanfragen und besitzen einen fest eingetragenen Chrome-Pfad.
- **Ausgabefalle:** beide schreiben ohne frei wählbares Ausgabeziel in `diagnostics/scene-transition-20261104/`. Isolierte Ausgabe vorbereiten, bevor der jeweilige Node-Einstieg ausgeführt wird.

## Stammbaum

- `Stammbäume/tests/browser-layout-audit.mjs` prüft gerendertes DOM/SVG über einen bereits gestarteten Chromium-DevTools-Endpunkt. Es startet selbst weder Server noch Browser und wählt einen vorhandenen Debugging-Tab. Daher nur einen eigens angelegten lokalen Debugging-Browser verwenden.
- Unterstützte Argumente umfassen `--base`, `--debug`, `--families`, `--all`, `--start`, `--limit`, `--summary`, `--screenshot`, `--viewport-width` und `--viewport-height`. Boolesche Optionen benötigen hier Werte wie `true`. Für einen kleinen Auftrag gezielte vorhandene Familien-IDs statt `--all true` verwenden.
- `--base` muss auf die isolierte lokale Stammbaumansicht zeigen; `--debug` auf den dazugehörigen Loopback-Endpunkt. Der Screenshotpfad muss neu und im eigenen Diagnoseordner sein. Das Audit schreibt den JSON-Bericht auf stdout.
- `Stammbäume/tests/chart-quality-fixture.html` und `Stammbäume/tools/chart-quality-server.mjs` sind vorhandene Fixture-/Serverbausteine. Der Serverhelfer exportiert `startChartQualityServer(root)` und bindet einen freien Loopback-Port; er ist kein allein startbares CLI.
- `Stammbäume/tools/prepare-release-dependencies.mjs` enthält die vorhandene Prüfung von Manifest, Lockfile, Installation und Browserstart. Es exportiert Funktionen und ist ebenfalls kein beliebiges Installations-CLI. Seine aufrufende Releaseprüfung und den aktuellen Modulvertrag lesen.
- `Stammbäume/tests/registry-browser.test.js` ist trotz des Namens ein Node-Fachtest des Registermodells und seiner Darstellung, kein gerenderter Browserlauf.

## Moduloberflächen

- Für neue Module die README und den Browser-Einstieg des passenden Vorbilds lesen. Die [Modul-Prüfung](../../../../AleriaAlmanach/docs/module-template-layout.md#prüfung-im-aktuellen-arbeitsstand) beschreibt die Prüfwege. Wenn der lokale Caerthwyn-Bestand vorliegt, dokumentiert `AleriaAlmanach/modules/gestuet-caerthwyn/README.md` Fachtests und Browserprüfung. Das zugehörige Harness `AleriaAlmanach/tests/gestuet-caerthwyn.browser.mjs` prüft Navigation, Hierarchiereiter, Leistungen, Pferdeakten, Szenen und Assets. Für einen isolierten Lauf den Zielordner über `CAERTHWYN_BROWSER_OUTPUT` setzen.
- Für die Archivnavigation und lokale Modulzustände dienen `AleriaAlmanach/tests/gwynthor-navigation.browser.mjs` und `AleriaAlmanach/tests/module-store-local.browser.mjs` als vorhandene Einstiege. Je Modul die zuständige Fixture und den tatsächlichen Ausgabeparameter am Harness prüfen. Screenshots und Berichte getrennt von älteren Prüfläufen speichern.

## Länder und weitere Almanachansichten

- Lies zunächst die README und Prüfquellen der betroffenen Seite unter `Vorschau/`; verwende die aktuelle Länderstruktur und deren Manifest-IDs.
- Ein vorhandenes Beispiel ist `diagnostics/klythesia-expansion-20261104/browser-review.mjs`: Desktop/Mobil, Kartenbedienung, Dialoge, lokale Entwürfe und Import/Export. Es benutzt eine besondere vorhandene Playwright-Runtime, einen fest eingetragenen Loopback-Port und historische Ausgabeordner. Es ist ein nachvollziehbares Verfahren, kein unverändert auf jedes Land übertragbarer Starter. Seine Netzwerkabschottung vor einer Wiederverwendung prüfen und nötigenfalls im isolierten Lauf ergänzen.
- Weitere domänenspezifische Harnesses liegen unter `AleriaAlmanach/tests/`, etwa `goettliche-eleganz.browser.mjs`, `gwynthor-navigation.browser.mjs` und `module-store-local.browser.mjs`. Auswahl gezielt über `rg --files AleriaAlmanach/tests -g '*browser*.mjs'`; danach das zuständige Programm lesen. Diese weiteren Dateien sind Einstiegshinweise, keine pauschale Zusicherung ihres aktuellen Verhaltens.
