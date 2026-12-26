# Ortskarte der Stillen Einkehr

Die [Klosterkarte](../../karte.html?map=cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis-asketenkloster-stille-einkehr) ist eine Ortskarte des Kartographen. Im Bannkreis öffnet der Pin `gwynthor-marking-065` den Plan über das Kartenbild und den Link in der Beschreibung. Die Markierungsebene verwendet die gelieferte Grundkarte.

- [Orte und Verbindungen](../../../shared/stille-einkehr/kloster-orte.mjs) enthalten die Spitzenpositionen der 16 Symbole mit Bezug zur unbeschnittenen Bildansicht sowie die Schlüssel der vorhandenen Almanach-Szenen.
- [Ortsangaben](kloster-details.mjs) liefern je acht Merkmale. Die Gebäudezuordnung folgt dem Kartenentwurf vom 23. Dezember 2026. Die Steinreihen an der Ostmauer sind als Gräber gedeutet, die kleinen Dächer auf der Südwestwiese als Bienenstände. Das Kloster ist verlassen.
- [Kartenmodell](kloster-map.mjs) erzeugt Konfiguration, Registereintrag und Ortsdaten. Die [Szenen](../../../AleriaAlmanach/modules/stille-einkehr/kloster-scenes.mjs) führen zum zugehörigen Ort. Die Klosteransicht und der Quellpfad öffnen die Übersicht. Der Quellpfad hat keinen eigenen Marker.
- Die [Bildbelege](../../../AleriaAlmanach/docs/art/stille-einkehr-ortsplan-20261223/manifest.json) dokumentieren Grundkarte, Anzeigegröße, Ortsbilder und Symbole.

Bei Änderungen der Zuordnungen beide Generatoren aus der Projektwurzel ausführen. Für eine reine Prüfung dient `--check`.

```sh
node Karten/tools/build-stille-einkehr-map.mjs --check
node AleriaAlmanach/scripts/build-stille-einkehr.mjs --check
node Karten/tools/validate-karten-structure.mjs
node --test Karten/tests/stille-einkehr-map.test.mjs AleriaAlmanach/tests/stille-einkehr.test.mjs
```
