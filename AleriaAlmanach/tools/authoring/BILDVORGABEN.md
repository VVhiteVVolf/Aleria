# Bildvorgaben für Aleria

Vor dem ersten Motiv die aktuelle Sammlung, ihren Verwendungszweck und den
passenden Block in den [Bildstil-Vorlagen](../../docs/art/image-style-presets.json) öffnen.
Den vollständigen gespeicherten Prompt aus dem Preset oder seiner Promptdatei
lesen und mit den konkreten Motivangaben verwenden. Die referenzierten Bilder
vorher ansehen und die ausgewählten Dateien dem Generator tatsächlich als
Bildeingaben mitgeben. Im Prompt jede Referenz ihrer Aufgabe zuordnen.
Freigegebene Beispiele bestimmen den Stil. Figuren-, Tier-, Orts-, Wappen-
und Posenreferenzen bestimmen die jeweils belegten Motivmerkmale.

| Verwendung | Aktive Vorlage und Referenzen |
| --- | --- |
| Szenen, Storybilder und passende Stillleben | `anime-scene-portrait`, Kyrwyn v3 im Format 2:3. [Prompt](../../docs/art/portrait-scene-approved-20261109.txt) und [Stilbild](../../docs/art/portrait-experiments/2026-11-09/kyrwyn-experimental-v3.png). Handlung und Raum bestimmen den Ausschnitt. Umgebung, Ausstattung und Beleuchtung folgen dem mittelalterlichen Ort. |
| Charakterporträt, Standard | `anime-scene-portrait` im Format 2:3. [Kyrwyn v3](../../docs/art/portrait-experiments/2026-11-09/kyrwyn-experimental-v3.png) und [freigegebener Vergleich für Stil 1](../../docs/art/portrait-experiments/2026-11-12/cenyr-tavern-three-styles-v1/cenyr-tavern-style-01.png). |
| Charakterporträt, zweite Variante | `anime-portrait-alternative-2` im Format 2:3 mit präziserer Lineart und differenzierterem Cel-Shading. [Prompt](../../docs/art/portrait-prompt-alternative-2.txt) und [freigegebener Vergleich für Stil 2](../../docs/art/portrait-experiments/2026-11-12/cenyr-tavern-three-styles-v1/cenyr-tavern-style-03.png). |
| Eigenständiges Tierporträt | `anime-animal-portrait`, 2:3 mit ausgearbeiteter Umgebung. Details und Beispiele stehen unter [Tierporträts](#tierporträts). |
| Hausfigur, Kriegergalerie und passende Berufsfiguren in Ganzkörperansicht | `fantasy-rpg-character`, 2:3 und transparent. [Freigabe vom 12. November](../../docs/art/character-style/approved-style.json), [Hausfigur](../../docs/art/character-style/2026-11-12-approved-house-figure.png) und [vollständiger Prompt](../../docs/art/character-style/house-figure-approved-20261112.txt). |
| Waffen, Rüstungen, Ausrüstungsschilde und freigestellte Waren | `fantasy-inventory-item`, quadratisch, handgemalt mit klarer Kontur und echtem Alphakanal. Dazu zählen auch Speisen und Getränke in Güterkarten. |
| Dienstleistungsicons | Sammlung und Darstellungsform aus dem Referenzmodul übernehmen. [Federkiel und Coeddu](#modulbilder-und-bildbelege) zeigen eigene freigestellte Dienstleistungsicons. |
| Vereinfachte Klassenicons | `fantasy-class-icon`, transparente flache 2D-Comicfigur nach den [Morgorn-Referenzen](../../docs/art/class-icon-style/). Große matte Farbflächen, kräftige Konturen und höchstens zwei flache Tonwerte je Material. |
| Orts- und Kartenpins | `fantasy-map-pin`, Tropfenform, dunkler Rand, warme Pergamentfläche, gemaltes Ortsmotiv und transparente Außenfläche. [Freigegebene Pin-Beispiele](../../docs/art/tirfelyn-hof-20261115/map-pin-style.json). |
| Freistehende Kartenarchitektur | `fantasy-worldmap-stamp` v2. Kurzen gespeicherten Prompt und das [freigegebene Bauernhaus](../../../Karten/assets/images/worldmap-stamps/style-tests/01-gaelic-farmhouse-approved.png) verwenden. [Erfolgreicher Testprompt](../../../Karten/assets/images/worldmap-stamps/style-tests/approved-style.json). |
| Eigenständige Familien-, Clan- und Hauswappen | `fantasy-heraldic-emblem`, quadratische Datei mit exakt kreisrundem Wappen, innen vollständig deckend und außen transparent. Den universellen Wappen-Prompt im Preset und die Wappen der passenden Kultur aus der Stammbaum-Liste verwenden. |
| Charakteravatare | [AvatarWerkstatt-Anweisungen](../../AvatarWerkstatt/AGENTS.md) und dort benannten aktiven Promptkatalog lesen. Werkstattformat, Referenzausschnitt und setbezogene Sonderregeln anwenden. |

Die beiden nummerierten Charakterporträtstile sind die aktiven Varianten.
Historische Stilversuche sind als Quellen erhalten. Der verworfene
experimentelle Porträtstil und alte Kriegerstilvarianten dürfen weder als
Auswahl noch als Fallback verwendet werden. Bereits freigegebene Bestandsbilder
nur im beauftragten Umfang ersetzen. Menschen und Alben haben anatomisch
menschliche, abgerundete Ohren. Abweichende Anime-Referenzen ändern diese
Anatomie bei Hausfiguren, Szenen und Porträts nicht.

## Charakterporträts

Vom Nutzer am 1. Dezember 2026 für künftige Porträts bestätigt. Die
Ergänzungen vom 2. und 5. Dezember 2026 präzisieren Bestandsbilder, Anime-Stil,
Blick und Haltung, Hintergründe, Ausrüstung und Serienprüfungen.

- Vor jeder Porträtgenerierung passende bestehende Bilder der Figur, ihrer
  Familie oder derselben Porträtreihe ansehen. Ausgewählte Bilder als
  tatsächliche Bildreferenzen mitgeben. Neue Bilder an Zeichenstil und
  Energie des Bestands anpassen. Dazu gehören Linienführung, Farbpalette,
  Licht, Bildstimmung, Mimik und Körpersprache. Im Prompt jede Referenz
  ihrer Aufgabe zuordnen. Das bisherige Figurenbild bestimmt Identität,
  Alter und erkennbare Merkmale. Ein freigegebenes Charakterporträt
  bestimmt Linienführung, Textur und Schattierung. Anonyme Hausillustrationen
  liefern Kleidung, Palette und Milieu. Fehlt ein passendes Bestandsbild,
  gilt der freigegebene Standard des Auftrags.
- Der feine matte Kyrwyn-v3-Stil braucht erkennbare Anime-Konturen,
  klar abgegrenzte matte Cel-Schatten und sparsame Materialtextur.
  Augen, Gesicht und Haare bleiben auch auf der kleinen Stammbaumkarte
  lesbar. [Kyrwyn v3](../../docs/art/portrait-experiments/2026-11-09/kyrwyn-experimental-v3.png)
  ist eine direkte Stilvorlage. [Anwen Brynial](../../../Stammbäume/assets/images/portraits/haus-brynial/anwen-brynial-v1.webp)
  zeigt altersgerechte kindliche Mimik im selben Stil.
- In einer Blutlinie ähneln sich Haar- und Augenfarben. Überlieferte
  Personenmerkmale haben Vorrang. Pro Figur eine Haarfarbe verwenden, bei
  älteren Personen sind Grau und Weiß möglich. Gesichtsform, Frisur und Mimik
  sichtbar variieren. Ohne Vorlagen gelten für Cenyri braunes oder rotes Haar
  und grüne, blaue, orangefarbene, braune oder bernsteinfarbene Augen. Frauen
  etwas attraktiver gestalten und Alter, Individualität und Wiedererkennbarkeit
  erhalten.
- Einzelporträts im Hochformat 2:3, möglichst ruhig stehend, mit vollständiger
  Frisur und gut lesbarem Gesicht. Schultern und Oberkörper zeigen überwiegend
  zur Kamera. Der Kopf ist frontal oder leicht gedreht. Die Kamera liegt auf
  Augenhöhe und die Figur schaut zum Betrachter. Eine leichte Neigung oder
  Gewichtsverlagerung gibt der Haltung Eigenart. Andere Blickrichtungen
  folgen einem konkreten Motivauftrag. Bei vergleichbarem Alltag dürfen die
  Hintergründe innerhalb einer Familie dezent variieren. Bei einer deutlich
  anderen Tätigkeit, etwa als Stadtwache, Gardist oder Ritter, darf die Figur
  eine ganz andere, zu ihrem Dienst passende Kulisse erhalten. Gegenstände
  und Artefakte sparsam einsetzen. Auch mit einer Waffe bleibt die Haltung
  im Porträt gelassen. Menschen und Alben haben
  menschlich abgerundete Ohren. Die beiden freigegebenen
  [Porträtstile](../../docs/art/image-style-presets.json) sind die
  feine matte Kyrwyn-v3-Animezeichnung als Standard und Tales of Xillia meets
  Frieren mit präziserer Lineart und differenzierterem Cel-Shading als
  zweite Variante.
- Den Ausdruck je Person aus Rolle, Alter und Charakter ableiten und im
  Prompt als sichtbaren Moment beschreiben. Eine prüfend angehobene Braue,
  ein wach abwägender Blick oder ein wissender Mundwinkel geben auch einer
  still stehenden Figur Eigenart. In Serien die Mimik, Gesichtsformen und
  kleinen Haltungsunterschiede nebeneinander prüfen.
- Vor einer großen Serie einige repräsentative Motive als Maßstab sichten.
  Stil, Wiedererkennbarkeit, Ausdruck und Haltung im Einzelbild und in
  Stammbaumkartengröße prüfen. Technische Zuschnittprüfung und
  Sichtprüfung gehören beide zur Abnahme.
- Kleidung und Ausrüstung richten sich nach Familiengeschichte, Beruf, Stand
  und Dienstherr. Bei den Draig und in Gwynthor gilt die jeweilige Dienstrolle.
  - **Draig-Waffenknecht** trägt die reguläre Draig-Rüstung nach
    [Treforid Brândyddyn](../../../Stammbäume/assets/images/portraits/haus-brandyddyn/treforid-brandyddyn-v2.png).
    Dieselbe reguläre Rüstung ist die Referenz für Draig-Ritter im Hausdienst.
  - **Draig-Gardist** trägt die
    [Gardistenrüstung der Draig-Leibgarde](../../public/assets/draig-leibgarde/drachengarde-krieger.png).
  - **Cochllamwyr-Stadtwache** trägt die
    [Cochllamwyr-Rüstung](../../../Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/assets/cochllamwyr-v1.png).
  - **Einfache Wache** im Gwynthorer Wachdienst trägt die
    [Wachrüstung der Gwynthor-Seite](../../../Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Gwynthors_Bannkreis/Gwynthor/assets/gwynthor-stadtwache.png).
  - **Ortswache von Llysfaen** trägt das Kettenhemd und den gelben Waffenrock
    mit Pferdekopfzeichen aus der
    [Militärdarstellung der Ortsakte](../../../Orte/Koenigreich_Cenyr/Grafschaft_Celtigerns_Wacht/Baronie_Llamreis_Ankunft/Herrschaft_Haus_Wyrm/Lysfaens_Bannkreis/Lysfaen/assets/militaer.webp).
    Etwa 1–2 % der benannten Angehörigen der sechs Llysfaener Familien dürfen
    im Ortswachdienst stehen. Zivil- und Dienstbild können als eigene Fassungen
    derselben Figur in der Personenakte geführt werden.
- Für männliche und weibliche Kriegerdarstellungen passende Nutzervorlagen
  aus `D:\0-KI Generierte\01 Bilder\Posen` ansehen und als tatsächliche
  Posenreferenz mitgeben, wenn gewünscht. Die Silhouette bestimmt Haltung und
  Körpersprache. Kleidung, Rüstung und Ausrüstung folgen der Figur und
  Dienstrolle. Für Stammbaumporträts die Vorlage an ruhige, frontnahe Haltung
  und freien Blick aufs Gesicht anpassen.

Welche Personen dargestellt werden, welche Altersfassung sie zeigen und ob
die Familienakte zusätzlich ausgebaut wird, richtet sich nach dem jeweiligen
Auftrag.

## Tierporträts

Das Preset `anime-animal-portrait` gilt für individuelle Tiere im
Kreaturenregister und in Modulen, einschließlich Pflegepferden und Nachzucht.
Verwende feine Anime-Konturen, kontrolliertes mattes Cel-Shading,
artspezifische Anatomie und eine räumlich ausgearbeitete Umgebung im
Hochformat 2:3. Übernimm Fell, Abzeichen, Gefieder, Ausrüstung und Wappen aus
dem konkreten Motiv. Lies die artspezifischen Hinweise im Preset.

- Die bestätigten Stilbilder Neddwyn und Gwaedor v4 liegen in
  [Ysabels Bildsammlung](../../assets/ysabel-bronnor/). Für Pferde Donn,
  Carys’ Alaw und Gwendolyns Flam ansehen, für Vögel Olwen, Skuggi und
  Agravaine. Die [Tierprompts und Referenzpfade](../../docs/art/ysabel-bronnor-20261121/generation-prompts.json)
  führen zu den tatsächlich verwendeten Bildern.
- Für Gestütspferde die gelieferten Aufnahmen als Identitätsvorlage zusätzlich
  zu den freigegebenen Stilbildern mitgeben. Die aktuellen Caerthwyner Belege
  für Pflegetiere und Nachzucht sind unter [Modulbildern](#modulbilder-und-bildbelege)
  benannt. Frühere Pflegepferd-Varianten sind Historie.
- Individuelles Tierbild, allgemeines Rasseangebot und freigestelltes
  Warenmotiv jeweils für ihren Verwendungszweck wählen. Für die Zuchtakte
  Fell, Abzeichen und Statur des konkreten Tiers gegen die Quelle prüfen.

## Ausrüstung, Wappen und Kartenmotive

- **Hausfiguren.** Die freigegebene Ganzkörperfigur liefert Proportionen,
  Anime-/Comicgesicht, organische Tuschelinien und matte Aquarelltextur
  innerhalb der Silhouette. PNG-Hintergrund und offene Zwischenräume bleiben
  transparent. Rüstung, Helm, Waffen, Schild und Kleidung folgen Kultur,
  Stand, Dienst, Witterung und der belegten Hausgeschichte. Helmtypen und
  Ausrüstung innerhalb einer Reihe variieren. Schilde sind optional.
  Bei einer passenden gelieferten Darstellung die Originale erhalten und
  einbinden, ausdrücklich auch bei Fiachraoin. Fehlende Motive ergänzen.
  Die lokal vorhandenen Helmreferenzen unter
  `AleriaAlmanach/docs/art/references/warrior-helmets/README.md` unterstützen
  die Auswahl der Silhouette, Visiere, Kämme und Verzierungen.
- **Inventarbilder.** Referenzen aus `D:\0-KI Generierte\01 Bilder\01 - Items\Beispiele`
  und passende Haus-Harnische ansehen. Für Haus-Harnische gilt der
  gespeicherte `houseTorsoPrompt`: leerer hüftlanger Torso mit offenen Hals-
  und Armausschnitten. Teller, Schüssel und enthaltene Beilagen gehören zum
  Speise-Item. Tisch und Raum gehören zur Szene.
- **Rundwappen.** Die regionale Heraldik vor Entwürfen tatsächlich ansehen.
  Für Aldrimar hilft der [lokale Clanwappenbestand](../../../Stammbäume/assets/images/houses/Aldrimar/).
  Zuerst Symbol, Farben, Rahmenmaterial und Verzierungen vorschlagen und den
  ausgewählten Entwurf erstellen. Die Äußere Kontur bleibt auch bei anderer
  kultureller Ornamentik exakt kreisrund. Das Wappen frontal, mittig und mit
  etwa 85–90 Prozent Bildbreite zeigen. Außerhalb der Kontur Alpha 0,
  innerhalb einschließlich aller Zwischenräume Alpha 255. Äußere Schatten,
  Halos und überstehende Teile sind zu vermeiden.
- **Kartenstamps.** Wenige große rundliche, leicht schiefe Formen, kräftige
  dunkelbraune Konturen, wenige Materialstriche und flache matte
  Aquarellflächen mit zwei Tonwerten. Große Arbeitsflächen behalten die
  einfache Lesbarkeit eines kleinen Kartenzeichens. Außerhalb der Silhouette
  und in offenen Zwischenräumen Alpha 0. Die ersten vier Bilder der Serie
  `set-01` und der alte lange Prompt sind verworfene Stilversuche.
  Für Pins gelten der eigene Pin-Rahmen und die Referenzen in der Tabelle.

## Modulbilder und Bildbelege

- **Dienstleistungsicons.** Die [Abholung bei Federkiel](../../assets/federkiel-gwynthor/services/abholung-v1.webp)
  und die [Passform bei Coeddu](../../assets/coeddu-schmiede/services/passform.webp)
  zeigen die freigestellten Icons. Die [Federkiel-Belege](../../docs/art/federkiel-gwynthor-20261122/generation-receipts.json)
  enthalten verwendete Prompts und Bildreferenzen. Für neue Leistungen den
  Gegenstand oder die Handlung aus dem neuen Angebot ableiten.
- **Szenenbilder.** Vorhandene Orts- und Szenenbilder zur Übereinstimmung von
  Bauwerk, Zeit, Einrichtung und Blickrichtung ansehen. Benötigte Bilder
  pro Seite und Szene festlegen. [Tirfelyns Szenenprompts](../../docs/art/tirfelyn-hof-20261115/scene-generation-prompts.json)
  zeigen die Bildsprache einer Hofanlage. Ein modernes oder ortsfremdes
  Detail aus einer Stilreferenz ist kein Motivbeleg.
- **Lokales Zusatzbeispiel Caerthwyn.** Falls das Bildarchiv unter
  `AleriaAlmanach/docs/art/gestuet-caerthwyn-20261205/` vorliegt, die
  tatsächlichen Prompts und Referenzen dort öffnen.
  `generation-receipts-services-and-offspring.json` belegt Dienstleistungsicons
  und Nachzucht, `generation-receipts-pflegepferde-tierportraitstil.json`
  die freigegebenen Pflegepferde und `generation-receipts.json` die
  Szenenbilder, das Hofschild und den Kartenpin.

## Bilder aufnehmen und prüfen

Nutze für Rastergenerierung und inhaltliche Überarbeitung das eingebaute
ImageGen sowie für die Aufnahme den Skill `aleria-bildaufnahme`, soweit
verfügbar. Originale, tatsächliche Prompts, Referenzpfade, Bildversionen und
aktive Dateiverweise gemeinsam im Sammlungsformat festhalten. Gelieferte
Originale bytegleich sichern. Bei unbekanntem Generatorprompt den Beleg als
unbekannt kennzeichnen. Die Sammlungs-Pipeline für Formate, Größen, Zuschnitt,
Alpha und Manifeste verwenden. Stabile Kennungen und frühere Fassungen
erhalten. Prüfe erforderliche Transparenz, Zuschnitte und die Darstellung
der aktiven Bilder im vorgesehenen Ziel, einschließlich Karten-, Listen-
und Großansicht, soweit betroffen. Öffne und betrachte die tatsächlichen
Bilder. Ein bestehender Bildbeleg dokumentiert den Auftrag seiner Entstehung.
