# Aleria – Arbeitsanweisungen für Codex

## Arbeitskopie und Auftragsbeginn

- `E:\Aleria` ist die maßgebliche lokale Arbeitskopie. Zu Beginn jedes
  Aleria-Auftrags GitHub `master` prüfen und einen Rückstand gezielt
  abgleichen. Nach jeder Veröffentlichung oder gezielten Online-Änderung
  an versionierten Aleria-Daten den Abgleich vor Abschluss erneut prüfen.
  Git-Commit, lokale Arbeitsdateien und den tatsächlich ausgelieferten
  Stand getrennt betrachten.
- Lokale Entwürfe, Originale, bereits vorgemerkte Änderungen und neuere
  Datenrevisionen erhalten. Neue öffentliche Dateien und Änderungen
  gezielt übernehmen. Gleichzeitig geänderte Inhalte mit ihrer gemeinsamen
  Basis abgleichen und offene Fälle samt Pfaden festhalten. Temporäre
  Releasekopien dienen der Vorbereitung und Prüfung.
- Lies für den Auftrag die passende Anleitung unten und die Anweisungen
  des betroffenen Unterverzeichnisses. Aktuelle ausdrückliche
  Nutzerentscheidungen haben Vorrang. Historische Protokolle belegen
  ihren jeweiligen Stand. Push und Veröffentlichung brauchen die für
  den konkreten Auftrag geltende Freigabe.
- Vor Codeänderungen Zuständigkeiten, ähnliche Funktionen, Wiederverwendung
  und Seiteneffekte prüfen. Module kapseln Daten, Darstellung und Verhalten
  im zuständigen Feature. Gemeinsame Renderer, Ereignisse und
  Firebase-Zugriffe über die vorhandenen Schnittstellen verwenden.

## Neue Module oder Modulseiten

**„Nach gewohntem Schema“ bedeutet hier, pro Seitentyp zuerst ein
abgenommenes Modul in der tatsächlichen Oberfläche und seiner Quelle
zu prüfen und die Umsetzung anschließend daran abzugleichen.**

1. **Auftrag und Referenzen.** Gelieferte Quellen, Verortung und bestehende
   Akten prüfen. Für jeden benötigten Seitentyp das passende Vorbild
   bestimmen und daraus Datenfelder, Navigation, Layout und Aktionen
   ablesen. Die [Modullayout-Dokumentation](AleriaAlmanach/docs/module-template-layout.md)
   und die [tatsächliche Vorlagenregistrierung](AleriaAlmanach/modules/module-editor/module-editor-templates.js)
   öffnen. Vor der ersten Änderung dem Nutzer je Seitentyp das geöffnete
   Vorbild und den registrierten Renderer nennen. Die für den Auftrag
   geöffneten Skills kurz angeben. Fehlt eine geeignete Ansicht, den
   nächstpassenden vorhandenen Baustein und die nötige Abweichung
   kenntlich machen.
2. **Umfang festlegen.** Bei „volles Programm“ prüfen, welche Übersichts-
   und Fachseiten, Hierarchien, Figurenverweise, Angebote, interaktiven
   Szenen, Icons und Szenenbilder zur beauftragten Modulart gehören.
   Für Orte auch Bannkreis, Karte und Registerpfad abgleichen. Steht die
   Karte noch aus, den belegten Standort vormerken. Preis, Verfügbarkeit,
   Zugehörigkeit, Rang und Beziehungen aus den Quellen ableiten und
   unbelegte Felder oder Entwürfe als solche behandeln.
3. **Vorlagen und normale Einstiegspfade verwenden.** Daten im zuständigen
   Feature pflegen, registrierte Seitentypen samt ihren Renderern
   wiederverwenden und den passenden Builder anwenden. Eingebauten
   Archiveintrag und vereinbartes importierbares Modulpaket wie im
   Referenzmodul aus derselben Modulquelle erstellen. Betroffene Figuren-,
   Karten-, Bestiariums-, Quest- und Handelsprojektionen gezielt abgleichen.
   Registrierte Kennungen, bestehende Szenen- und Kommentarthreads sowie
   Spielhistorie erhalten. Gespeicherte Online-Modulakten können Vorrang
   vor eingebauten Standarddaten haben. Die tatsächliche Quelle der
   angezeigten Fassung prüfen.
4. **Prüfen und abnehmen.** Zuständigen Builder im Prüfmodus, gezielte
   Fachtests und `npm --prefix AleriaAlmanach run check:templates`
   ausführen, soweit für die Änderung einschlägig. Über den regulären
   Einstieg im echten lokalen Browser alle betroffenen Reiter und
   Seiten, Datenfelder, Aktionen, Icons und Szenenbilder auf Desktop
   und Mobil mit den Vorbildern abgleichen. Vorhandene Harnesses und
   Fixtures sowie den Skill `aleria-browserpruefung` nutzen, soweit
   verfügbar. Historische Prüfbelege erhalten und tatsächlich geöffnete
   Ansichten und Bilder von automatischen Prüfungen unterscheiden.
   Buchungen und schreibende Tests mit lokalen Fixtures oder Emulatoren
   ausführen. Im Abschluss die ausgeführten Befehle mit Ergebnis und die
   tatsächlich betrachteten Browserfälle mit Ansichten und Bildschirmgrößen
   nennen. Für die Abnahme wesentliche offene Prüfungen kenntlich machen.

### Referenzen nach Modulart

| Aufgabe | Vorbild und Übernahme |
| --- | --- |
| Gestüte und Pferdehöfe | [Gwynthorer Gestüte](AleriaAlmanach/modules/gwynthor-horse-studs/README.md) für Händlerseiten und reguläre Käufe. Caerthwyn ergänzt lokal Hofakte, Pferdepflege, Zuchtberatung, Preisblöcke und Kaufanfragen. |
| Personal und Rangordnung | `hierarchyPage` wie in der [Gwynthorer Gestütsquelle](AleriaAlmanach/modules/gwynthor-horse-studs/stud-module.mjs). Personal nach Zuständigkeit auf echte Hierarchiereiter verteilen. Führung, Ebenen und direkte Unterstellungen in den Daten abbilden. |
| Dienstleistungen | `guildServicesPage` gemäß [Dienstleistungsvorlage](AleriaAlmanach/modules/guild-services/README.md) und [Federkiel](AleriaAlmanach/modules/federkiel-gwynthor/federkiel-services.mjs). Jede angebotene Art beschreiben, belegte Bedingungen und Preise übernehmen und für die Leistungen eigene Icons im passenden Stil erzeugen. |
| Pflegetiere, Nachzucht und Pferdeangebote | `tradeCatalogPage` mit der [bestehenden Pferdekarte](AleriaAlmanach/modules/trade-catalog/horse-catalog-items.mjs) vergleichen. Bild und Status, Wesen und Erscheinung, Pferdeakte als Stichpunktliste, Herkunft und Aufzucht, Eignung, belegter Preis mit Währung und Einheit, Übergabehinweise und passende Aktion prüfen. Kauf und Anfrage folgen dem jeweiligen Angebot. Pflegetiere können reiner Bestand sein. |
| Hofanlagen und interaktive Szenen | [Tirfelyn-Hof](AleriaAlmanach/modules/tirfelyn-hof/README.md) für zusammengehörige Bereiche und [Hofszenen](AleriaAlmanach/modules/tirfelyn-hof/hof-scenes.mjs) mit eigenem passenden Szenenbild, Schauplatz, Einstieg, Besetzung und festem Kommentarthread. |
| Länder und Herrschaften | [Länder-Vorlage](Vorschau/COUNTRY_PREPARATION_TEMPLATE.md) und Aldingen als ausführbares Beispiel. Gemeinsame Logik in `Vorschau/shared` übernehmen sowie Kultur, Herrschaft, Karte und Inhalte nach Quellen ausarbeiten. Für Grafschafts- und Herrschaftsseiten die [Kontinente-Anweisungen](Kontinente/AGENTS.md) lesen. |

Die Beispiele zeigen den jeweiligen Typ und seine Bedienung. Namen, Bilder,
Preise, Rollen und Handlungsangebote folgen dem neuen Auftrag. Falls der
lokale Stand vorliegt, bei Gestüten zusätzlich die Caerthwyn-README unter
`AleriaAlmanach/modules/gestuet-caerthwyn/` mit ihrer Modulquelle öffnen.

## Neue Bilder und Bildüberarbeitungen

**Vor der Generierung den freigegebenen Prompt und die passenden vorhandenen
Bilder tatsächlich öffnen. Die ausgewählten Bilder als Referenzdateien
an ImageGen mitgeben.** Ein Dateiname oder eine Stilumschreibung im
Prompt ersetzt keine Bildreferenz.

1. **Bilder je Verwendung planen.** Die [Bildvorgaben](AleriaAlmanach/tools/authoring/BILDVORGABEN.md)
   und die [aktiven Bildstil-Presets](AleriaAlmanach/docs/art/image-style-presets.json)
   öffnen. Für jedes Motiv den passenden vollständigen Promptblock oder
   die gespeicherte Promptdatei und die dazugehörigen Freigabebilder lesen.
   Für eine Serie das Bildinventar anhand der benötigten Seiten, Figuren
   und Szenen aufstellen. Freigegebene Bestandsbilder dort weiterverwenden,
   wo sie den Auftrag bereits erfüllen. Vor der ersten Generierung Preset,
   Promptquelle und ausgewählte Referenzdateien mit ihrer jeweiligen Rolle
   nennen. Gemeinsame Vorgaben für eine Serie einmal angeben.
2. **Referenzen nach Rolle übergeben.** Die freigegebene Stilreferenz
   bestimmt Linien, Palette, Licht und Schattierung. Vorhandene Figuren-
   oder Tierbilder bestimmen Identität, Alter, Fell und individuelle
   Merkmale. Orts-, Haus-, Wappen-, Ausrüstungs- und Posenbilder liefern
   die jeweiligen Motivdetails. Diese Rollen im Prompt ausdrücklich
   zuordnen. Bei fehlender Bestandsreferenz den freigegebenen Standard
   der Bildart verwenden und offene Motivdetails anhand der Quellen klären.
3. **Erzeugen und aufnehmen.** Für Rasterbilder das eingebaute ImageGen
   und für die Aufnahme den Skill `aleria-bildaufnahme` verwenden,
   soweit verfügbar. Gelieferte Bilder und Generatororiginale sichern.
   Tatsächliche Prompts, Referenzpfade, Version und aktive Fassung im
   vorhandenen Bildbeleg oder Manifest erfassen. Formate, Zuschnitt,
   Transparenz und aktive Bilddateien über die zuständige
   Sammlungs-Pipeline pflegen. Vor großen Porträtserien repräsentative
   Motive in Einzel- und Kartengröße sichten.
4. **Bild und Einbau prüfen.** Die finalen Dateien tatsächlich ansehen
   und in der vorgesehenen Oberfläche kontrollieren. Bei einer Serie
   Vollständigkeit, Motivtreue, Stil, Ausschnitt und Lesbarkeit aller
   beauftragten Bilder prüfen. Bei freigestellten Bildern Alpha und
   Konturen kontrollieren. Treten sichtbare Abweichungen auf, die
   betreffende Fassung korrigieren und erneut sichten. Im Abschluss auf
   die fertigen Fassungen und ihre Bildbelege verweisen und nennen, welche
   Darstellungen tatsächlich geprüft wurden.

### Häufige Bildaufträge

- **Szenen und Figurenporträts.** Standard ist `anime-scene-portrait`
  mit [Kyrwyn v3](AleriaAlmanach/docs/art/portrait-experiments/2026-11-09/kyrwyn-experimental-v3.png)
  und [gespeichertem Prompt](AleriaAlmanach/docs/art/portrait-scene-approved-20261109.txt).
  Die [Bildvorgaben](AleriaAlmanach/tools/authoring/BILDVORGABEN.md#charakterporträts)
  enthalten den zweiten freigegebenen Porträtstil sowie die aktuellen
  Regeln für Blick, Haltung, Dienstausrüstung und Stammbäume. In Szenen
  bestimmen Raum und Handlung den Ausschnitt.
- **Tierporträts, auch Pflegetiere und Nachzucht.** `anime-animal-portrait`
  im Hochformat 2:3 mit Umgebung. Neddwyn und Gwaedor v4 sowie für Pferde
  Donn, Alaw und Flam als freigegebene Stilreferenzen heranziehen.
  Die [Tierprompts und Referenzpfade](AleriaAlmanach/docs/art/ysabel-bronnor-20261121/generation-prompts.json)
  zeigen, welche Bilder eingesetzt wurden. Das Bild des jeweiligen Tiers
  zusätzlich als Identitätsreferenz übergeben. Die Bildvorgaben nennen
  auch die ergänzenden lokalen Caerthwyn-Belege.
- **Dienstleistungsicons und Szenenbilder eines Moduls.** Für die
  Bildsprache die gespeicherten [Bildbelege](AleriaAlmanach/tools/authoring/BILDVORGABEN.md#modulbilder-und-bildbelege)
  und die Quellen des gewählten Vorbilds öffnen.
  Hausfiguren, Waren, Wappen, Kartenpins, Worldmap-Stamps und Klassenicons
  verwenden jeweils ihr eigenes Preset aus den Bildvorgaben.
- **Avatare.** Die [AvatarWerkstatt-Anweisungen](AleriaAlmanach/AvatarWerkstatt/AGENTS.md)
  und den dort benannten aktiven Setkatalog lesen und die vorhandenen
  Bildreferenzen des jeweiligen Sets verwenden. Die Werkstatt regelt
  Ausschnitt, Sonderposen und Ausgabeordner.

## Weitere Fachregeln und Werkstattgrenzen

- Die vier Aleria-Arbeitsabläufe stehen im Repository unter `.agents/skills/`.
  Vor der jeweiligen Arbeit den passenden Skill öffnen.
- Die [Fachregeln](AleriaAlmanach/tools/authoring/FACHREGELN.md) enthalten die
  Landes- und Namensvorgaben, Familienbäume, Kreaturen und Bestiarium,
  Kampfsystem, Play-Chronologie und Charakterentwicklung. Bei gelieferten
  Figuren-, Haus- und Lorequellen zusätzlich `aleria-quellenuebernahme`
  verwenden, soweit verfügbar.
- Private Charakterdossiers und ihre Bilder bleiben außerhalb des
  Repositorys und aller Webserver-Wurzeln. Der persönliche lokale Index
  liegt unter `%USERPROFILE%\.codex\private\aleria\index.json`. Private
  Inhalte aus öffentlichen Archiven, Suchindizes, Exporten, Tests,
  Buildpaketen und Firebase heraushalten. Die unveröffentlichten
  Fleischsammler-Inhalte bleiben ebenfalls vertraulich, einschließlich
  Bilder, Quellakten, Kartendetails und Test- oder Diagnosedaten.
  Gemischte Ausgabedateien entsprechend abgrenzen. Entwürfe und private
  Browserdaten schützen. Eine allgemeine Veröffentlichungsfreigabe
  schließt ausdrücklich geheime Inhalte nicht ein.
- Für freigegebene Releases den [lokalen Git-/Netlify-Releaseweg](netlify/docs/LOCAL_RELEASES.md)
  und, soweit verfügbar, `aleria-release` verwenden. Bei Sammelaufträgen
  die [Änderungsübersicht](netlify/release/local-changes.mjs) heranziehen.
  Reine Generatorarchive und Diagnosematerial sind Arbeitsquellen.
  Aktive Bilder und vorgesehene Originaldownloads erhalten. Temporäre
  Dateien nur über die [Bereinigungsanleitung](netlify/docs/TEMPORARY_STORAGE.md)
  gezielt prüfen und entfernen. Methoden, Vorlagen, unbekannte Originale,
  Browser-IndexedDB und private Sicherungen erhalten.
- Skyrim-/Nolvus-Arbeiten gehören nach `D:\Skyrim-Modding`. Für solche
  Aufträge die dortige `AGENTS.md` und `workspace.json` lesen.

## Frühere Projektstände

Die bisherige AGENTS.md ist auf der Hauptarbeitskopie unter
`.private-backups/agents-reorganisation-20261205/AGENTS-vor-neugliederung.md`
als lokale Sicherung mit früheren Aufträgen, Prüfbelegen und damaligen
Freigaben erhalten. Ihre ursprünglichen relativen Pfade beziehen sich auf
`E:\Aleria`.
