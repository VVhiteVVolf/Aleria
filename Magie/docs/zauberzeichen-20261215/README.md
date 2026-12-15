# Bildbelege für die gelehrten Schulen · 15. Dezember 2026

Die aktive Ausgabe enthält 626 verschiedene transparente WebP-Dateien unter [assets/zauberzeichen](../../assets/zauberzeichen/). Zu jeder der 16 Vorlagen im Ordner [originals](originals/) gehört eine gleichnamige JSON-Datei ohne den Versionszusatz. Sie enthält den tatsächlich verwendeten ImageGen-Prompt, die Stilreferenzen, das Raster, den Pfad und SHA-256 des Originals sowie Motiv, Ausschnitt, Dateiname und SHA-256 je aktivem Zeichen.

Als Stilvorlage dienten [Eigene Symbole im Oblivion-Stil](../../assets/schools/image-prompts.json), die drei früheren Zeichen für Blitz, Bannen und Bezaubern sowie das bisherige Aleria-Zeichen der Entzauberung. Die Dateipfade stehen in jedem Bildbeleg unter `styleReferences`. Die neuen Motive verwenden eigene Bildkompositionen. Für die Spielansicht sind nur die WebP-Dateien erforderlich.

| Art | Ausgabe | Bildbelege |
| --- | --- | --- |
| Codex und elf Schulen | 12 × 320 px | [Schulen](schulen.json) |
| Aktionen, Mana, Reichweite, Dauer, Abwehr, Würfel, Konzentration und Ritual | 16 × 192 px | [Zeichen](zeichen.json) |
| Elemente | 120 × 168 px | [I](elemente-1.json), [II](elemente-2.json), [III](elemente-3.json) |
| Restitution | 46 × 168 px | [Restitution](restitution.json) |
| Neun weitere Schulen | je 48 × 168 px | [Verwandlung](verwandlung.json), [Entzauberung](entzauberung.json), [Beschwörung](beschwoerung.json), [Illusion](illusion.json), [Verzauberung](verzauberung.json), [Schwarze Magie](schwarze-magie.json), [Töne](toene.json), [Erkenntnis](erkenntnis.json), [Bezauberung](bezauberung.json), [Ersatzreihe](werkstatt-und-wille.json) |

Alle Ausgaben sind quadratisch. Der W12 steht in der Bildübersicht zur Verfügung. Die jetzigen Grundkarten verwenden die übrigen 15 Spielsymbole. Der Bildpfad eines Zaubers folgt seiner Schule und der stabilen gedruckten Kennung. Ältere Fassungen der Elemente verwenden dieselben Motive wie ihre aktuellen Entsprechungen. Die beiden unbesetzten Plätze in Restitution haben keine aktive Grafik. Die unteren Reihen der ersten Tafeln für Verzauberung und Bezauberung waren am Rand angeschnitten. Die letzten acht Zeichen beider Schulen stammen aus der neuen Tafel „Werkstatt und Wille“. Die ungekürzten Generatororiginale bleiben erhalten.

Die Zuordnung und die Prüfsummen der aktiven Dateien prüft [learned-schools.test.mjs](../../tests/learned-schools.test.mjs). Frühere Bildbelege bleiben als historische Quellen bestehen.
