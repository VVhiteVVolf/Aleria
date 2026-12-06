# Geprüfte Bildwege im Aleria-Projekt

Alle Projektpfade sind relativ zur bestätigten Projektwurzel. Diese Einstiege wurden am 5. November 2026 gelesen; aktuelle Quellkonfiguration und Nutzerauftrag bestimmen die tatsächlichen IDs, Parameter und Schreibziele. Historische Auftragsberichte sind Methodenbelege, keine dauerhaft gültigen Publikationsstopps.

## Krieger und Standesdarstellungen

- `Vorschau/shared/warrior-artifacts/README.md` und `pipeline.py` besitzen den gemeinsamen Kriegerablauf. Die Realm-Wrapper legen Projektwurzel, Schema, QA-Verzeichnis, erlaubte `asset_ids`, optional `processing_overrides` und Manifestnamen fest.
- Die aktuelle gemeinsame Kriegerpipeline erwartet Generator-PNGs unter `assets/warriors/generated/` und erzeugt getrennte Produktions-PNGs und WebP-Vorschauen. Sie erhält Originale und Produktions-RGB; transparente Quelllücken bleiben offen. Wende diese Vorgaben nicht pauschal auf andere Bildsammlungen an.
- `Vorschau/Klythesia/scripts/prepare-warriors.py` liest Klassenzuordnung und Alpha-Overrides aus `sources/warrior-art-direction.json` und `sources/warrior-alpha-processing.json`.
- `Vorschau/Klythesia/scripts/prepare-house-warriors.py` verwendet die Haus-ID-Menge und `house-manifest.json`; `prepare-realm-warrior.py` begrenzt sich auf die Landesfigur und `realm-manifest.json`. Andere Länder besitzen eigene Wrapper und Bestände.

Der Haus-Wrapper lädt derzeit keine Klassen-Overrides. Die gemeinsame `build`-Methode übernimmt auch nicht automatisch die `processing`-Werte des bisherigen Manifesteintrags: maßgeblich sind die aktuellen Aufrufparameter und die expliziten Overrides des gewählten Wrappers. Vergleiche bei einem Ersatzbild deshalb vor dem Neubuild die bisherige Verarbeitung mit den neuen feinen Details. Dokumentiere und verwende erforderliche Parameter genau für die beauftragte Haus-ID über den vorhandenen Mechanismus; keine Myrmex- oder sonstigen Klassenwerte ungeprüft übertragen.

Die verfügbaren Modi der gemeinsamen Pipeline haben unterschiedliche Wirkungen:

| Modus | Wirkung |
| --- | --- |
| `build --ids <beauftragte IDs>` | Schreibt Produktionsbilder, Vorschauen und das konfigurierte Manifest. Aktuelle Overrides gelten pro Asset. |
| `audit` | Prüft die Manifestbilder einschließlich Hashes, RGB und Alpha; schreibt `audit.json` in das konfigurierte QA-Verzeichnis. |
| `contact` | Schreibt einen Kontaktbogen der Manifestbilder ins QA-Verzeichnis. |
| `review <ID>` | Schreibt einen Original-/Produktionsvergleich für eine vorhandene Manifest-ID ins QA-Verzeichnis. |

Bestimme vor Ausführung das zuständige Wrapper-Skript; kopiere weder eine Länder-ID-Menge noch ein `--expected-count` aus einem fremden Auftrag. Auch `build` ohne `--ids` kann bei älteren Wrappern alle vorhandenen Generatorbilder erfassen.

## Wappen, Banner und übrige Landesassets

- `Vorschau/Goldmund/scripts/README.md` dokumentiert getrennte Quellen-, Generator- und Produktionsinventare sowie den Unterschied zwischen geschlossenen Wappen und offenen Bannern.
- `Vorschau/Goldmund/scripts/prepare_assets.py` besitzt dort die Aufnahme. `source`, `generated` und `pending` können Bilder und Inventare schreiben; `circle-probe` und die Vorschaumethode schreiben Diagnosebilder. Prüfe den jeweils aktuellen Befehlszweig, statt ihn als rein lesend anzunehmen.
- `AleriaAlmanach/scripts/heraldic_emblem_alpha.py` und `Vorschau/Goldmund/scripts/alpha_cleanup.py` sind vorhandene technische Implementierungen. Ihre Behandlung geschlossener Flächen und freigegebener Kreisrahmung ist kein allgemeiner Freistellungsalgorithmus für Figuren oder Waren.

## Kleidung und Warenbilder

- `diagnostics/eleganz-expansion-20261104/README.md` dokumentiert den bereits verwendeten Aufnahme- und Prüfablauf für transparente Kleidungsbilder. Es beschreibt die vorhandenen Auftragsbelege, `inspect-art.py`, `alpha-review.json` und Browserbelege.
- `AleriaAlmanach/assets/goettliche-eleganz/kleidung/image-prompts.json` ist der dort dokumentierte Grundpromptsatz; die tatsächlichen Aufträge und ausgewählten Originalpfade gehören zu den Auftragsbelegen.
- Die Warenbilder wurden mit dem eingebauten Bildwerkzeug erzeugt und technisch geprüft. Wende auf sie keine Krieger- oder Wappen-Alpha-Normalisierung an, nur weil beide PNG verwenden.

## Dienstleistungsicons, Tierporträts und Szenenbilder

- Aktive Bildstile, freigegebene Referenzen und Prompts nach Verwendungszweck stehen in `AleriaAlmanach/tools/authoring/BILDVORGABEN.md` und `AleriaAlmanach/docs/art/image-style-presets.json`.
- Die Bildvorgaben verlinken Federkiels Dienstleistungsicons und Tirfelyns Szenenbelege. Falls der lokale Caerthwyn-Bestand vorliegt, dessen Modul-README und Bildarchiv zusätzlich heranziehen. Im Bildarchiv `AleriaAlmanach/docs/art/gestuet-caerthwyn-20261205/` dokumentiert `generation-receipts-services-and-offspring.json` die passenden Dienstleistungsicons und Nachzuchtbilder. `generation-receipts.json` enthält die Szenenbilder. Für Pflegetiere gilt die korrigierte Reihe in `generation-receipts-pflegepferde-tierportraitstil.json`.
- `AleriaAlmanach/docs/art/ysabel-bronnor-20261121/generation-prompts.json` führt zu den freigegebenen Tierbildern und den dafür verwendeten Prompts. Für ein individuelles Pferd zusätzlich seine konkreten Identitätsbilder verwenden. Bei einer anderen Sammlung ihre eigene Vorlage und Aufnahme-Pipeline bestimmen.

## Sichtprüfung und Release

`Vorschau/Klythesia/README.md` zeigt die Trennung von Art Direction, Generatororiginal, Produktionsbild, Vorschau, getrennten Manifesten und tatsächlicher Browserprüfung. Nutze die entsprechenden aktuellen Stellen der betroffenen Sammlung. Die vorhandene Projektfreigabe und der öffentliche Releaseweg bleiben maßgeblich; publiziere keine lokalen Originalquellen oder Diagnoseverzeichnisse pauschal als Bildpaket.
