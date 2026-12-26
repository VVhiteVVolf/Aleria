# Charakterbogen und Kampfauswahl · 22. Dezember 2026

Die 21 Originalbögen enthalten 325 aktive Motive. Der Siegelring von Gildas stammt aus der bestehenden Hausakte. Das [Manifest](manifest.json) nennt die Bildreferenzen, Prompts, Reihenfolge, Dateien und SHA-256-Prüfsummen. Jeder Bogen wird von links oben zeilenweise gelesen. Die drei Felder ohne Ausgabepfad sind ungenutzte Skizzen.

| Sammlung | Neue Motive | Verwendung |
| --- | ---: | --- |
| traits | 185 | Runde Comiczeichnungen für Prägungen, Berufe, Marotten und Fähigkeiten |
| attacks | 128 | Quadratische Comiczeichnungen für Kampftechniken, Angriffe und Manöver |
| spells | 12 | Zehn Feuerzeichen mit Kupferfassung und zwei Zeichen für freie Magieeinträge |

Die Originale bleiben hier im Arbeitsarchiv. Öffentlich vorgesehen sind ausschließlich die aktiven WebP-Dateien unter `AleriaAlmanach/public/assets/character-icons`. Je Motiv gibt es eine quadratische Fassung mit 256 Pixeln und ein Vorschaubild mit 96 Pixeln und der Endung `-thumb.webp`. Die technischen Schritte umfassen das Trennen an den transparenten Zwischenräumen, das Entfernen von Alpharesten außerhalb der Rahmen und die Skalierung mit cwebp bei Qualität 93 bzw. 90. Der Bildinhalt stammt aus der Generierung oder dem ursprünglichen Siegelring.

Die Zuordnung erfolgt in [character-icon-art.js](../../../modules/combat/character-icon-art.js) und [character-icon-motifs.js](../../../modules/combat/character-icon-motifs.js). Vorhandene Technikmotive werden für passende Waffenfamilien weiterverwendet. Eigene Bildzuweisungen und der Unterschied zwischen Inventarbild und Angriffsbild bleiben erhalten.

Die [Katalogprüfung](../../../tests/character-icon-coverage.test.mjs) kontrolliert Bildpaare, Prüfsummen, Zuweisungen und bekannte Altbestände. Die [Übersicht](uebersicht.png) zeigt die 325 neuen Motive in Reihenfolge der aktiven Felder.

## Basis und Fackel

Der zusätzliche [Originalbogen](originals/basis-fackel-1.png) enthält sechs neue Grundhandlungen, fünf Motive für die Fackelhandlungen und die Handauswahl. Der [Bildbeleg](manifest.json) unter `basis-fackel-1` enthält den vollständigen Prompt, beide Stilreferenzen und die SHA-256-Prüfsummen. [Ansicht der zwölf aktiven Motive](basis-fackel-icons.png)

Die zwölf Felder wurden an den transparenten Zwischenräumen getrennt und mit libwebp über FFmpeg in 256 und 96 Pixeln mit Qualität 93 und 90 aufgenommen. Die [Aktionszuordnung](../../../modules/combat/combat-action-art.js) nutzt die volle Fassung. Die Listenansicht fordert über die vorhandene Thumbnail-Funktion die kleine Fassung an. Der [Browsertest](../../../tests/combat-base-actions.browser.mjs) prüft Maße und Alpharänder aller 24 Dateien und öffnet die Auswahl auf Desktop und Mobilgeräten.

## Prüfung

Die Übersicht schließt mit dem wiederverwendeten Ring. Im [Charakterbogen von Isobel](isobel-eigenschaften.png) sind die beiden kulturellen Merkmale und der Bühnenhintergrund einzeln zu sehen. „Standfest“ behält das bestehende Motiv.

Am 22. Dezember wurden 1.999 eingebaute Einträge geprüft. Darunter waren 363 Eigenschaften, 34 Hintergrundvorlagen, 13 Fähigkeiten, 65 Waffenangriffe, 758 Techniken und 766 Zauber. Die Lernansicht umfasste 1.028 Angebote für 682 verschiedene Techniken. In den Profilen von 773 Figurenakten und 99 Kreaturenakten wurden 712 bzw. 338 einschlägige Einträge gegen die lokale Bildauflösung geprüft. Diese Mengen überschneiden sich. Die Online-Prüfung erfolgte lesend.

Chrome hat alle 652 WebP-Dateien in beiden Größen geladen. Kontrolliert wurden Transparenz, Außenränder und die Darstellung im Bogen mit 1.440 × 940 und 390 × 844 Pixeln. Im Archiv wurden „Cenyri Kultur“, „Feuerball“ und „Zerschmetternder Hieb“ geöffnet.

Die gezielte Prüfung läuft im Projektstamm über `node --test AleriaAlmanach/tests/character-icon-coverage.test.mjs`. Zusätzlich kontrollieren `node AleriaAlmanach/scripts/check-ability-icons.mjs` und `node AleriaAlmanach/tools/build-spell-attack-library.mjs --check` die bestehende Fähigkeitensammlung und die vorgelagerten Daten.
