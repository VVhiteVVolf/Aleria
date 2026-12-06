# Gestüt Caerthwyn

Das Gestüt steht im Spielbereich unter **Cenyr › Celtigerns Wacht › Gwendolyns Ufer › Bannkreis Castell Rhewglyn**. Die Lage zwischen der Burg und Llysbryn ist für die künftige Bannkreiskarte vorgemerkt. Der Kartenlink im Modul öffnet den bestehenden Burgpin auf der Grafschaftskarte.

Die Hofakte enthält Geschichte, Lehnsverhältnis, Hofalltag und Stammbaum. Das Personal ist in sechs Hierarchiereitern mit verlinkten Figurenakten organisiert. „Zucht & Angebot“ zeigt fünf Zuchtgruppen sowie Pferdepflege, Beratung und Ausbildung mit eigenen Icons. Die Güterregister enthalten vier Pflegetiere und sechs Nachzuchtpferde mit Pferdeakte, Herkunft und Eignung. Alle zehn Pferde haben Anime-Tierporträts nach den gelieferten Bildern. Belegte Preisspannen stehen im Kaufpreisblock, Anfragen führen in den Hauptstall. Für die sieben Szenen verwendet der Almanach eigene, feste Kommentarthreads mit ortsbezogener Besetzung.

- Redaktion, Originalvorlage und Bildherkunft stehen in [sources](sources).
- Die 27 gelieferten Motive liegen bytegleich unter [source-art](../../assets/gestuet-caerthwyn/source-art). Die neun bestehenden Stammbaumporträts werden direkt wiederverwendet.
- Die Szenenbilder, das Hofschild, der Kartenpin, die acht Dienstleistungsicons und die zehn Tierporträts wurden mit dem eingebauten ImageGen erstellt. Originale, tatsächliche Prompts und Bildreferenzen stehen im [Bildarchiv](../../docs/art/gestuet-caerthwyn-20261205).
- Das [Modulpaket](../../../Charakter%20Archiv%20Exporte/Module/Gest%C3%BCt%20Caerthwyn/gestuet-caerthwyn-2026-12-05.json) und der eingebaute Archiveintrag stammen aus derselben Modulquelle.

## Lokal prüfen

Die folgenden Befehle vom Projektstamm aus ausführen. Die Builder vergleichen
im Prüfmodus die vorhandenen Projektionen mit den Quellen.

```powershell
node AleriaAlmanach/scripts/build-gestuet-caerthwyn.mjs --check
node AleriaAlmanach/scripts/build-caerthwyn-characters.mjs --check
node AleriaAlmanach/scripts/build-quest-catalog.mjs --check
node AleriaAlmanach/scripts/admit-gestuet-caerthwyn-art.mjs --check
node AleriaAlmanach/tests/gestuet-caerthwyn.test.mjs
```

Der lokale Browserlauf schreibt Screenshots und einen Prüfbericht. Setze
`CAERTHWYN_BROWSER_OUTPUT` für jede Wiederholung auf einen eigenen
Diagnoseordner. Die vorhandenen Prüfläufe bleiben dadurch als Belege erhalten.

```powershell
$env:CAERTHWYN_BROWSER_OUTPUT = 'diagnostics/caerthwyn-nachpruefung'
node AleriaAlmanach/tests/gestuet-caerthwyn.browser.mjs
```

## Lokale Projektionen neu erzeugen

Nach einer Änderung der Modul- oder Questquellen die betroffene Projektion
gezielt neu erzeugen und anschließend im Prüfmodus abgleichen. Der Modulbau
schreibt Archiveintrag und Export. Der Questkatalog-Build schreibt den
gemeinsamen Katalog.

```powershell
node AleriaAlmanach/scripts/build-gestuet-caerthwyn.mjs
node AleriaAlmanach/scripts/build-quest-catalog.mjs
```
