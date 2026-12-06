# Kanzlei Hyfryd

Die bürgerliche Kanzlei liegt direkt im Spielbereich unter **Cenyr › Celtigerns Wacht › Llamreis Ankunft › Bannkreis Gwynthor › Gwynthor-Stadt**. Übersicht und Fürsprache sind Standardseiten. Das Erstgespräch ist eine offene Spielsitzung mit eigenem Kommentarthread. Die Kanzleileiterin und die beiden Fürsprecher werden aus dem Personenbestand der Hyfryd übernommen.

Der Builder erzeugt aus der Modulquelle sowohl den eingebauten Archiveintrag als auch das importierbare Modulpaket. Nach einer Quelländerung den Builder ohne `--check` ausführen und bei Änderungen an Seiten oder Kommentarthreads den Questkatalog aktualisieren.

```powershell
node AleriaAlmanach/scripts/build-gwynthor-kanzlei-hyfryd.mjs --check
node AleriaAlmanach/scripts/build-quest-catalog.mjs --check
npm --prefix AleriaAlmanach run check:templates
node AleriaAlmanach/tests/gwynthor-kanzlei-hyfryd.browser.mjs
```
