# Lokale Abnahme der Kampfkarte am 21. Dezember 2026

## Ergebnis

Alle 826 ausgewählten Tests wurden erfolgreich ausgeführt. Davon betreffen 19 gezielt die Karte, die Transaktionen und die Szenenelemente. Der Syntaxlauf erfasste 74 Dateien. Die Vorlagenprüfung bestätigte 38 Vorlagen und 41 Standardseiten. Der Gruppenabenteuer-Builder und sein Prüfmodus waren erfolgreich. Keine Veröffentlichung und keine Schreibzugriffe auf Online-Daten.

## Im lokalen Browser

Über die lokale Almanach-Oberfläche mit dem vorhandenen Browserprüfstand `openVenueBrowserPreview`, öffentlichen Figuren und einem lokalen Testthread geprüft. Die Ankündigung und die Folgezustände wurden für diese Prüfung lokal bereitgestellt. Eine zweite reale Spielsitzung mit produktiver Firebase-Verbindung war kein Teil der Abnahme.

| Fenster | Geöffnete Ansichten und Beobachtungen |
| --- | --- |
| 1440 × 940 | Übungsplatz und Aufstellung in der Kampfankündigung, Kalibrierung über zwei Feldmitten, zusätzliche Zuschauerin, animierte Flächen, Erzählelement „Am Brunnen“, neutrale Karte mit aktualisierter Position, Sitzung fortführen, Reichweitenhinweis, Gildas’ Miniprofil und Wegübernahme. |
| 1440 × 980 | Alle 15 Porträts im Raster, Feuerball mit Zielpunkt und Warnung außerhalb der Wirkungsfläche, [Aufnahme](../../docs/art/kampfkarte-20261221/Draig-Kampfkarte.mp4) der animierten Karte mit 60 % Effektstärke. |
| 390 × 844 | Kampfkarte, Regler, Bewegung und Übernahme, Beitragsfenster mit gewählter Figur und Zugang zum Schlachtfeld. |
| 320 × 680 | Schmale Kartenansicht mit Maßstab, Effektregler, Zoom und Aktionsleiste. |

Die Vorschau enthält 120 Bilder mit 966 × 556 Pixeln. Im Browser wechselte der Canvas-Inhalt zwischen zwei Messzeitpunkten. Die Stellung des Reglers blieb beim erneuten Öffnen im Tab erhalten. Eine Änderung der bestätigten Position im Testthread wurde in der offenen neutralen Karte sichtbar. Das lokale Kampfprofil von Gildas lieferte 0 von 58 TP. Die Karte verändert diesen Ausgangswert nicht.

## Ausgeführte Prüfungen

Vom Projektstamm in PowerShell. Der gezielte Testlauf ist im größeren Testlauf enthalten.

```powershell
node AleriaAlmanach/scripts/build-group-adventures.mjs
node AleriaAlmanach/scripts/build-group-adventures.mjs --check
npm --prefix AleriaAlmanach run check:templates
node --test --test-reporter=spec AleriaAlmanach/tests/battlefield.test.mjs firebase/functions/tests/battlefield.test.js
$patterns = @(
  'Magie/tests/*.test.mjs',
  'AleriaAlmanach/tests/*spell*.test.mjs',
  'AleriaAlmanach/tests/*elemente*.test.mjs',
  'AleriaAlmanach/tests/*restitution*.test.mjs',
  'AleriaAlmanach/tests/character-development*.test.mjs',
  'AleriaAlmanach/tests/combat-handbook-icons.test.mjs',
  'AleriaAlmanach/tests/schnellzauber.test.mjs',
  'AleriaAlmanach/tests/character-archive*.test.mjs',
  'AleriaAlmanach/tests/combat-resolution*.test.mjs',
  'AleriaAlmanach/tests/combat-condition*.test.mjs',
  'AleriaAlmanach/tests/combat-status*.test.mjs',
  'AleriaAlmanach/tests/combat-mounted*.test.mjs',
  'AleriaAlmanach/tests/combat-runtime-condition*.test.mjs',
  'AleriaAlmanach/tests/combat-technique-rebalance*.test.mjs',
  'AleriaAlmanach/tests/*creature*combat*.test.mjs',
  'AleriaAlmanach/tests/combat-encounter*.test.mjs',
  'AleriaAlmanach/tests/combat-effect*.test.mjs',
  'AleriaAlmanach/tests/combat-profile*.test.mjs',
  'AleriaAlmanach/tests/combat-entry-icons.test.mjs',
  'AleriaAlmanach/tests/combat-critical*.test.mjs',
  'AleriaAlmanach/tests/*vennyr*.test.mjs',
  'AleriaAlmanach/tests/combat-damage*.test.mjs',
  'firebase/functions/tests/combat-*.test.js',
  'firebase/functions/tests/*critical*.test.js',
  'firebase/functions/tests/*status*.test.js',
  'Vorschau/Regelwerkstatt/tests/icon-catalog.test.mjs',
  'firebase/functions/tests/*spell*.test.js',
  'firebase/functions/tests/restitution-catalog.test.js',
  'AleriaAlmanach/tests/*inventory-use*.test.mjs',
  'AleriaAlmanach/tests/scene-items*.test.mjs',
  'AleriaAlmanach/tests/comments-*.test.mjs',
  'AleriaAlmanach/tests/battlefield*.test.mjs',
  'firebase/functions/tests/*battlefield*.test.js',
  'firebase/functions/tests/*inventory*.test.js',
  'AleriaAlmanach/tests/scene-element*.test.mjs',
  'AleriaAlmanach/tests/herausforderung*.test.mjs',
  'firebase/functions/tests/scene-element*.test.js',
  'firebase/functions/tests/commit-combat*.test.js',
  'firebase/functions/tests/commit-undo-*.test.js',
  'firebase/functions/tests/*herausforderung*.test.js'
)
$tests = Get-ChildItem -Path $patterns -ErrorAction SilentlyContinue |
  ForEach-Object { $_.FullName } | Sort-Object -Unique
node --test --test-reporter=spec @tests
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration 'AleriaAlmanach/docs/art/kampfkarte-20261221/Draig-Kampfkarte.mp4'
```

Der zusätzliche Lauf mit `node --check` prüfte die neuen Kartendateien, die gemeinsame Serverprojektion, Kommentare, Kampf, Szenenelemente und Tests. Die [Bildbelege](../../docs/art/kampfkarte-20261221/generation-prompts.json) enthalten die aktiven Bildquellen. Die Bodeneffekte werden vollständig zur Laufzeit gezeichnet.


## Nachprüfung am 21.12.2026 · Zauberformel und Kartenwahl

Im lokalen Chrome über den Almanach und **Sitzung fortführen** geprüft, mit einer isolierten Übungsszene und nur für diesen Test ergänzten Zaubern bei Gawain. Die gespeicherten Figuren und der Online-Verlauf blieben unberührt.

- Desktop 1440 × 940. Die Zauberformel nimmt den Beitrag auf. **Kosten reservieren** öffnet die Karte. Beim Feuerball auf M7 zeigt die Karte 5 m zum Mittelpunkt und Gildas als Ziel. Näher an Gawain warnt sie vor einem Treffer der eigenen Figur. Brennende Hände zeichnet den Kegel ab Gawain. Abbrechen, erneutes Öffnen, neue Textpassage, Gradwechsel und der Rückfall auf die Zielliste ohne Karte wurden geprüft.
- Mobil 390 × 844 und 320 × 680. Kartenwahl, Neuwahl, Rückkehr und Textbreite geprüft. Die erneut geöffnete Karte zentriert den zuvor bestätigten Zielpunkt.
- Die gezielten 31 Tests umfassen Flächen, Angriffsvor- und -nachteile, Reichweiten, Bewegung und die Gegenprüfung im lokalen Transaktionstest. Der Katalogtest erfasst 756 Einträge, 162 zusätzliche Gradformen, 985 Technikdefinitionen, 35 Waffenstandards und 31 Zustandsvorlagen. Er prüft die strukturierten Angaben. Freitextbedingungen und einzelne Rollenspielentscheidungen bleiben gesondert zu beurteilen.
- Der oben dokumentierte Testlauf mit den zusätzlichen Mustern `combat-system.test.mjs`, `combat-action*.test.mjs` und `combat-phase*.test.mjs` ergab 1.008 bestandene Tests. `node --check` für 87 Dateien, `node AleriaAlmanach/scripts/build-group-adventures.mjs --check` und `npm --prefix AleriaAlmanach run check:templates` waren erfolgreich.

## Systemprüfung am 21.12.2026 · Kampfregeln und Szenenelemente

**2.155 Tests aus 277 Dateien bestanden, 0 fehlgeschlagen, 0 übersprungen.** Der Gesamtstand umfasst die gezielten Prüfungen. Die Zahlen der früheren Läufe oben dokumentieren Zwischenstände.

### Was im Zusammenspiel geprüft wurde

| Fall | Geprüftes Ergebnis |
| --- | --- |
| Distanz und Bewegung | Auf Draig scheitert Gawains Schwertangriff bei 4 m. Der Weg von H7 nach K7 kostet 3 m, lässt 6 m übrig und bringt ihn auf 1 m an Gildas heran. Das Budget gilt über mehrere Abschnitte einer Figur hinweg. Nahkampf nutzt Feldringe, Speere und Stangenwaffen erreichen den zweiten Ring. Werfen hat eine eigene Reichweite. |
| Vorteil, Nachteil und Zustände | Bedrängte Fernangriffe, Schusshöhe, gegenüberstehende Flankierer, liegende oder handlungsunfähige Figuren, Deckung, blockierte Sicht, Bewegungsverbote, schwieriger Boden und Unterstützungsreichweiten. Ein Rettungswurf übernimmt keine Positionsmodifikatoren eines Angriffswurfs. |
| Zauber und Kosten | Feuerball trifft bei gleichem Wurfergebnis den Gegner für 6 TP und den nassen Zaubernden für 3 TP. Beide Trefferreihenfolgen kosten je Ausführung insgesamt 4 Mana. Die erneute Zustellung desselben Beitrags bucht nichts nach. Eine einzelne schädliche Handlung gegen sich selbst bleibt gesperrt. Selbsttreffer setzen eine vollständig geprüfte automatische Fläche voraus. |
| Mehrere Ziele und Vorbereitung | Brennende Hände erfasst die nächsten drei Ziele im Kegel. Sammeln erlaubt eine Auswahl unter Verbündeten. Beim Großen Brandkreis belegt die Vorbereitung einen Beitrag. Die Karte prüft die vollständige Auswahl und prüft beim Abschluss die dann betroffenen Figuren erneut. |
| Auslöser | Verdeckter Draht auf dem Zwischenfeld I7, Gawain endet auf J7. Eine separate Falle mit misslungenem Geschicklichkeitsrettungswurf zieht einmal 7 TP ab. Zurückstoßen erfasst auch eine gelähmte Figur ohne eigenen Vorbeitrag und endet vor Hindernissen. Beim Nebelschritt zählt nur die Landung. |
| Untersuchen | Die Reichweite auf der Karte gilt auf dem eigenen und dem benachbarten sichtbaren Hex. Geprüft mit 0,5 m, 1 m und 2,5 m pro Hex sowie Höhenversatz. Bei einer wahlweise markierten Aufgabe bleibt die herkömmliche Untersuchung in der Szene möglich. Handlungsunfähigkeit und die Berechtigung zur Führung der Figur bei markierten Aufgaben werden auf beiden Zugangswegen geprüft. |
| Gemeinsamer Stand | Veraltete Wege und unzulässige Zielmengen werden abgewiesen. Eine normale Rücknahme kann einen ungenutzten Weg entfernen. Hängt eine bereits aufgedeckte Erzählung davon ab, bleibt der auslösende Weg geschützt. Szenenbeute, Reichweite beim Aufheben, Kampfbeitritt und Deaktivierung der Karte sind mitgeprüft. |

### Architektur und Abdeckung

Der [Abhängigkeitstest](../../tests/battlefield-architecture.test.mjs) nutzt die Importermittlung der Serverprojektion. 420 gemeinsam benötigte Regelmodule stimmten nach Vereinheitlichung der Zeilenenden überein. Unter den 460 geprüften Modulen einschließlich Kartenoberfläche fehlte kein statisch erkennbarer lokaler JavaScript-Import. Es gab keinen Importzyklus. Die Testszene blieb lokal.

Die Katalogprüfung erfasste 11 Schulen mit 756 aktuellen Zaubern und 162 zusätzlichen Gradformen, 985 Techniken, 35 Waffenstandards und 31 Zustandsvorlagen. Die Auflösungsprüfung umfasste 1.812 Zauberformen einschließlich gespeicherter Fassungen. Die Balanceprüfung rechnete 63.300 Schadensfälle durch. Die Tests trennen historische Kennungen von aktiven Zaubern und verwenden für eingeschränkte Aktionen passende Zielzustände. Die Klassenprüfung führte zum Neuaufbau der beiden Angriffskataloge Cenyr und Sirenentanz und zum Abgleich der sechs Cenyr-Archivexporte. Der Abgleich veränderte keine TP, Ausrüstungsauswahl oder Figurenbiografien.

### Lokale Browserprüfung

- **1440 × 940**. Kampfankündigung, Draig-Aufstellung und Kalibrierung, Bodenanimation, neutrale Live-Ansicht im Testthread, Miniprofil, Bewegung, Beitragsübernahme, Zauberformel, Feuerball, Brennende Hände, Abbruch, Gradwechsel und Zielwahl ohne Karte. Verdeckter Draht, Bewegung über I7 und Untersuchung des benachbarten Zeichens.
- **390 × 844**. Bewegung, Zauberübernahme, Erzählelement, zu große Entfernung zum Rätsel und Wechsel von Gawain zu Gildas. Die Lösung bleibt zunächst verborgen. Nach erfolgreicher Probe auf Nachforschungen zeigt derselbe Dialog die Lösung und den Abschluss.
- **320 × 680**. Schmale Karte mit Steuerung, Zielpunkt und Rückkehr in den Beitrag.

Der [Szenentest](../../tests/battlefield.browser.mjs) nutzt den Almanach in Chrome mit dem regulären Kommentar-Renderer und den lokalen Serverfunktionen. Der Test erzeugt Bewegung und Probe direkt über die Serverfunktionen. Kartenöffnung, Figurenwahl und Untersuchung laufen über die Oberfläche. Die Offline-Meldung des isolierten Browserprofils ist bei gesperrtem Netzzugriff erwartbar. Gildas hat im gelesenen lokalen Ausgangsprofil 0 von 58 TP. Die aktiven Proben benutzen eigene Testfiguren mit 40 TP. Die gespeicherten Spielstände wurden dafür nicht geändert.

### Prüfungen wiederholen

Vom Projektstamm aus. Der folgende Ausschnitt wiederholt die 66 gezielten Fälle, den Szenentest und die Fachprüfungen. Der Gesamtvergleich verwendete zusätzlich die Tests für Kampf, Magie, Klassen, Charaktere, Szenen, Inventar, Beiträge und Servertransaktionen mit `node --test --test-concurrency=6 --test-reporter=spec`. Die Syntaxprüfung mit `node --check` bestand für 95 Dateien.

```powershell
node --test --test-reporter=spec AleriaAlmanach/tests/battlefield-architecture.test.mjs AleriaAlmanach/tests/battlefield.test.mjs AleriaAlmanach/tests/battlefield-tactics.test.mjs AleriaAlmanach/tests/battlefield-catalog.test.mjs firebase/functions/tests/battlefield.test.js firebase/functions/tests/scene-elements.test.js firebase/functions/tests/mechanical-comment-dependencies.test.js firebase/functions/tests/commit-undo-mechanical-comment.test.js
node AleriaAlmanach/tests/battlefield.browser.mjs
node AleriaAlmanach/scripts/build-group-adventures.mjs --check
npm --prefix AleriaAlmanach run check:templates
npm --prefix AleriaAlmanach run check:magic
npm --prefix AleriaAlmanach run check:classes
npm --prefix AleriaAlmanach run check:combat-balance
```

**Grenzen.** Der Lauf nutzt lokale Testdaten und eine simulierte Transaktionsdatenbank. Betrieb mit zwei gleichzeitig angemeldeten Spielern und produktive Firebase-Auslieferung sind offen. Bei 16 Gradformen hängt die Entfernung vom Kontext ab, etwa von Sicht, Waffe oder einer gewählten anderen Wirkung. Freitext und Entscheidungen der Spielleitung sind durch die Strukturprüfung nur teilweise erfasst. [Gelegenheitsangriffe und sicheres Lösen](../../docs/combat/KAMPFKARTE_ZIELE_UND_RUECKZUG.md) bleiben in Planung. Die Warnung beim Verlassen der Reichweite verbraucht keine Reaktion und würfelt keinen Angriff.

## Nachprüfung am 21.12.2026 · Reaktionen und besondere Zauberreichweiten

Der frühere Planungsstand zu Rückzug und Reichweiten ist durch [die aktiven Regeln](../../docs/combat/KAMPFKARTE_ZIELE_UND_RUECKZUG.md) abgelöst. Die Startvorgabe lautet **Freihalten**. Eine Wahl der ersten Gelegenheit oder eines bestimmten Gegners gilt ab dem eigenen Beitrag.

- 86 gezielte Tests bestanden. Darunter sind zwei Gegner am selben Austritt, unterbrochene Wege, der zweite Speerring, die tatsächlichen Kosten, Reaktionsrückkehr, Wiederholung, Rücknahme, fremde Figuren und das Zusammenspiel mit einer versteckten Falle.
- Der erweiterte Lauf mit `node --test --test-concurrency=6 --test-reporter=spec` umfasste 278 Dateien mit 2.175 bestandenen Tests ohne Auslassungen. Der Architekturtest prüfte 423 gemeinsam verwendete Regelmodule und insgesamt 463 Module mit Kartenoberfläche.
- Der Katalogtest erfasste 756 Zauber aus 11 Schulen und 162 weitere Gradformen. Alle 16 Formen ohne feste Meterangabe haben eine ausdrücklich zugeordnete Regel. 59 automatische und 50 auswählbare Flächen- oder Ortsregeln wurden erkannt. Für eine Auswahl gibt es zusätzliche Wirkungs- und Transaktionstests.
- `node --check` für 106 Dateien, `node AleriaAlmanach/scripts/build-group-adventures.mjs --check`, die npm-Prüfungen `check:templates`, `check:magic`, `check:classes`, `check:combat-balance` und das gezielte `git diff --check` bestanden.

| Lokale Browsergröße | Kontrollierte Fälle |
| --- | --- |
| 1440 × 940 | Übungsplatz, Austritt von K7 nach J7, Reaktionswahl, Schattenhervorrufung mit Feuerball, Schutzgeist mit blockiertem und freiem Feld, Verständigung nach Zielwechsel, Meteorschwarm mit vier Punkten und Korrektur, Feuersturm, Elementarschwarm, Fabrizieren sowie aufgedeckte Falle. |
| 390 × 844 | Sicher lösen und eigene Reaktion, Rückkehr zur Zauberblase mit Ziel und Kosten sowie abgeschlossenes Rätsel. |
| 320 × 680 | Zielwahl für Feuerball auf dem kleinen Bildschirm. |

`node AleriaAlmanach/tests/battlefield.browser.mjs` prüfte die Szenenelemente. Der ergänzende lokale Browserlauf verwendete die Zauberblase mit Testfiguren und isoliertem Szenenverlauf. Die Tests schrieben ausschließlich in lokale Testdaten. Die Bestätigung von nicht gespeicherten Rollenspieltatsachen wie Vertrautheit bleibt bei den Spielenden. Ein gleichzeitiger Onlinebetrieb mit zwei Konten wurde hier nicht erprobt.

## GOD-Modus am 21.12.2026

Die [Regeln für die Kampfverwaltung](../../docs/combat/COMBAT_ENCOUNTER_LIFECYCLE.md#god-modus-für-einzelne-beteiligte) gelten mit und ohne Karte. Für den Austritt aus der Reichweite wurden beide Richtungen mit dem regulären Buchungsablauf in einer lokalen Transaktionsdatenbank geprüft. Eine geschützte Figur durchquert das Feld ohne TP-Verlust. Ein geschützter Angreifer mit vorbereiteter Reaktion stoppt den ungeschützten Gegner am Ausgangspunkt. Die Reaktion wird jeweils einmal abgezogen.

- Der Gesamtlauf mit `node --test --test-concurrency=6 --test-reporter=spec` umfasste 280 Dateien mit 2.183 bestandenen Tests ohne Auslassungen. Der anschließende gezielte Lauf bestand alle 107 Tests einschließlich des ergänzten Kreaturenfalls. 424 gemeinsame Regelmodule und 464 Module einschließlich Kartenoberfläche wurden verglichen.
- Das Szenario mit einem leeren Kampfbogen prüfte einen Treffer bei natürlicher 1 gegen 60 TP und die Rücknahme. Weitere Fälle umfassen Schild-TP, Immunität, Feuerball, Heilung, Angriffe auf Verbündete, kritische Treffer, Fallen, Blutungen, Beitritt mit 0 TP, Ausscheiden, erneuten Beitritt, Kampfende und Berechtigungen.
- Im lokalen Chrome bei 1440 × 940 wurden **Kampf eröffnen** mit Duncan Gafyr, die Suche, die Ansicht ohne Spielleitungsrechte und die Angriffsvorschau gegen Gildas geprüft. Bei 390 × 844 wurde Gawain über **Beteiligte verwalten** nachträglich aufgenommen. Der Test verwendete lokale Figuren und eine isolierte Szene. Die Spielleitung wechselte vor der Übernahme den Reiter und prüfte den Erhalt der Auswahl.
- `node --check` für 128 Dateien, `node AleriaAlmanach/scripts/build-group-adventures.mjs --check` und die npm-Prüfungen `check:templates`, `check:magic`, `check:classes` und `check:combat-balance` bestanden. Für die Transaktionen wurden lokale Fixtures verwendet. Es gab keine Onlinebuchung und keinen Test mit zwei gleichzeitig angemeldeten Spielern.

Der gezielte Lauf lässt sich vom Projektstamm aus wiederholen.

```powershell
node --test --test-reporter=spec firebase/functions/tests/combat-god-mode.test.js AleriaAlmanach/tests/combat-god-mode.test.mjs AleriaAlmanach/tests/battlefield-architecture.test.mjs AleriaAlmanach/tests/battlefield.test.mjs AleriaAlmanach/tests/battlefield-tactics.test.mjs AleriaAlmanach/tests/battlefield-catalog.test.mjs firebase/functions/tests/battlefield.test.js firebase/functions/tests/scene-elements.test.js firebase/functions/tests/mechanical-comment-dependencies.test.js firebase/functions/tests/commit-undo-mechanical-comment.test.js AleriaAlmanach/tests/battlefield-spell-reach.test.mjs firebase/functions/tests/commit-combat-encounter.test.js
```
