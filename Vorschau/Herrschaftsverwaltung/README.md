# Herrschaftswerkstatt von Cenyr

Die [Königreichsübersicht](./Cenyr/) führt zum Königlichen Rat, den neun
Grafschaften und den erfassten Baronien und Ritterfürstentümern.
Die Suche findet auch Hausnamen. In der Werkstatt bestimmt `grafschaft`
den Einstieg und `haus` die konkrete Herrschaft. Links mit einer bestehenden
Haus- und Amtskennung bleiben gültig. Der Königliche Rat und die
Grafschaftsverwaltung von Vortigerns Ruh führen getrennte Ämter. Haus
Pendrag hat einen gemeinsamen Hof unter der Krone.

Die neuen Vorbereitungen verwenden die Ratsgruppen, territorialen Ortslisten,
Hausämter und Dienstbindungen aus den bestehenden Registern. Am Grafenhof
werden die Orte seiner direkten Domäne verwendet. Belegte Personen bilden
den Ausgangsstand. Die Stammbaumsuche startet in der ausgewählten Grafschaft.
Die Suche nach freien Posten kann über „Gebiet“ auf ganz Cenyr erweitert
werden. Version 12 speichert auch geplante Hausunterordnungen. Der Import
einer früheren lokalen Fassung lässt inzwischen angelegte Entwürfe der
weiteren Herrschaften bestehen.

## Dyarchie von Camruisge

Eine eigenständige Vorbereitung in der Übersicht von Celtigerns Wacht
führt zu den beiden Leitungen. Aberllan steht unter Celtigerns Wacht,
Oilean unter Tír na Sleagh in Leitheach. Beide Seiten haben eigene
besetzbare Amtsfenster, wiederholbare Amts- und Hofposten sowie einen
gemeinsamen Bereich für Absprachen. In Aberllan sind die Stadtwache und
das Aufgebot des Hauses Garrael getrennt. Die
[Ortsvorbereitung Aberllan](./Cenyr/aberllan.html) verlinkt die Leitungsstelle
und beide Aufgebote. Die bisherige Draig-Verknüpfung zum Lehenswart führt
in diese eigenständige Verwaltung. Gespeicherte Besetzungen und auf
Aberllan bezogene Zusatzposten werden mit übernommen.

## Rats- und Hofämter von Celtigerns Wacht

Die Werkstatt steht unter „Verwaltung und Ratsämter“ in der
[Vorbereitungsübersicht](../index.html). Die Baronien Arthus Streben und
Gwendolyns Ufer sowie das Ritterfürstentum Rhonwens Tränen haben eigene
Direkteinstiege. Die Auswahl umfasst außerdem Draig, Saethwyr, Gafyr und Wyrm.
Die regulären Rats- und Hofansichten nutzen dieselben Amtspläne. Über
„Besetzung in der Werkstatt bearbeiten“ gelangt man vom offiziellen Amtsfenster
direkt zur bearbeitbaren Stelle. Die Vikariate sind vom Patriarchat aus erreichbar.

Der Amtsstand vom 27. November 2026 übernimmt 64 Besetzungen in Saethwyr,
Gafyr, Wyrm und Draig. Die Spionageleitung der Saethwyr ist frei. Zwei
freie Zusatzstellen wurden gestrichen. Gespeicherte eigene Einträge zu
diesen Stellen lassen sich weiter bearbeiten. In Gwaulwyn führt Ruprecht
von Hochreuth das Lehensamt und Goronvy Caws das Bürgermeisteramt.
[Quellenabgleich](../../diagnostics/celtigerns-wacht-aemter-20261127/source-inventory.json)

## Ortsregierungen und Räte

„Ortsämter und Lehen“ führt von der Ortsleitung in das Amtsfenster des Ortes.
Die Ortsseite und die Werkstatt verwenden `settlement-government.mjs` als
gemeinsame Vorlage. Militär, Glaube, Justiz, Finanzen, Geheimdienst, Diplomatie
und Unterhaltung sind die sieben Bereiche der weltlichen Siedlungen.
Hauptmann, Diakon, Landrichter, Rentmeister und Zellenführer erscheinen mit
derselben Besetzung wie in der zuständigen Herrschaft, wenn es dort bereits
eine entsprechende Stelle gibt. Eine Garnison, eine geistliche Gemeinschaft
und eine Gildenpacht haben eigene, kürzere Strukturen und jeweils einen Rat.

Die Orts- und Stadträte stehen unter den regierenden Ämtern. Acht Plätze sind
die Vorgabe für weltliche Orte. Llysfaen behält die fünf belegten Familiensitze,
Brinthan Argall als Bürgermeister und Gwydion Rhyddid als Hauptmann. Ratssitze
lassen sich hinzufügen, besetzen und entfernen. Herrschaftssitze mit eigener
Verwaltung und die Dyarchie von Camruisge verwenden ihre eigenen Einstiege.

## Besetzung und Entwurf

- Rats- und Hofämter öffnen jeweils ihre eigene Hierarchie. Die Amtsleitung
  lässt sich ebenso besetzen wie ein Unterposten. Figuren können per Maus
  oder Touch am Griff gezogen oder anschließend auf einen Posten gewählt
  werden. Beim Besetzen ändert sich nur der gewählte Posten. Bisherige
  Stellen bleiben besetzt, bis sie neu besetzt oder über „Freigeben“ geleert
  werden. Kleine Links führen von der Amtskarte zu den weiteren Posten
  derselben Figur, etwa von Odyars Kämmerei zu seinem Schatzmeisteramt.
  „Ämter nach Personen finden“ zeigt die aktuellen Ämter und das persönliche
  Gefolge einer Figur über die Herrschaften hinweg. Links öffnen die Amtskarte.
  Im Amtsfenster bleiben Kandidatensuche und Filter beim Wechsel in eine
  Unterstruktur erhalten. Amtslinie und Abschnittsauswahl zeigen den Weg.
- „Ortsämter und Lehen“ zeigt den erfassten Ortstyp und eine Leitungsstelle je
  Siedlung, befestigtem Ort oder überliefertem Lehenssitz. Die Amtsform lässt
  sich passend zum Ort wählen. Für Kirchen und Klöster gibt es geistliche
  Leitungen, für Burgen und Festungen Kommandant, Hauptmann und Burgverwalter.
  Bürgerlich geprägte Siedlungen führen Bürgermeister oder Lehenswarte. Eine
  allgemein oder als befestigt bezeichnete Siedlung bietet beide Gruppen.
  Belegte Amtsinhaber und ihre Quellentitel bilden den Ausgangsstand.
  Hauptmann und Verwalter von Tŵr Morlan ist eine gemeinsame Stelle in
  den Ortsämtern und bei den Ortswachen des Marschalls.
  Gildenpachten werden am jeweiligen Ort geplant. Gilde und Amtsbezeichnung
  können frei eingetragen werden.
- Über den Federkiel lässt sich ein Amt, eine wiederholbare Rolle oder ein
  einzelner Posten im Entwurf umbenennen. Der Rollenname gilt für alle
  zugehörigen und später hinzugefügten Stellen. Ein eigener Postentitel
  hat Vorrang. „Standardtitel verwenden“ setzt die jeweilige Änderung zurück.
- Die Kandidatenliste zeigt den direkten Dienstkreis. Freie Bürgerliche sind
  optional. „+ Aus Stammbäumen“ startet mit lebenden Figuren aus Celtigerns
  Wacht. Über „Weitere Regionen einblenden“ werden die übrigen Stammbäume
  einbezogen. Die Bewerberliste bestätigt, welche Figur hinzugefügt oder
  ausgewählt wurde. Suchbegriffe, Geschlecht, Familienstand, Alter und
  Besetzungsstatus lassen sich in der Bewerberliste kombinieren.
  „Freie Posten finden“ durchsucht alle Herrschaften nach Stelle, Haus und
  Standort und verlinkt jeden Treffer direkt. Stellen mit ausstehender
  Nachbesetzung erscheinen ebenfalls in der Suche.
- Bei Gafyr sind die zehn bekannten Angehörigen von Mur, Gofal und Caws
  direkt auswählbar. Bei Saethwyr sind es die zehn Angehörigen von Penwaig,
  Macrell und Hwylbren. Die Kandidaten stammen aus den neuen Familienakten
  und können auch bei offenem Lebensstatus als Entwurf ausgewählt werden.
  Der Filter „Aus Familienakte“ findet die Personen mit offenen Aufgaben.
  Die fünf belegten Hofdienste sind in der Hausmacht, in der Hofküche und
  beim Vogt verankert. Mared Gofals Vogtamt bleibt offen. Nerys Macrells
  Dienstbezug führt zu Arian Saethwyrs Schiff. Ihr genauer Bordposten ist offen.
- Wiederholbare Dienste haben ihre eigene Gruppe und die Schaltfläche
  „+ Weitere Posten“. Je Vorgang können bis zu 1.000 Stellen angelegt werden.
  Weitere Vorgänge ergänzen die Gruppe. Jeder wiederholbare Posten lässt
  sich einzeln entfernen. Ein Dienstort ordnet die Stelle dem zuständigen
  örtlichen Amt zu. Eigene Titel und Aufgaben sind ebenfalls möglich.
- Die Werkstatt speichert browserlokal unter `aleria.herrschaftsverwaltung.v1`.
  Der JSON-Gesamtentwurf enthält alle sieben Verwaltungen, Umbesetzungen,
  entfernte und neue Stellen, Ortsämter, Titeländerungen und ergänzte Bewerber. Der Import akzeptiert
  auch frühere Versionen. Eine damals ausdrücklich geplante Umbesetzung hat
  beim Einlesen Vorrang vor neu erfassten Ausgangsbesetzungen. Frühere
  Amtsinhaber, die aus dem Kandidatenkreis gefallen sind, bleiben unter
  „Nachbesetzung nötig“ mit ihrer bisherigen Kennung sichtbar. Version 9
  speichert beim Export auch bekannte Namen. Verschiedene alte Besetzungen
  für Wache und Ortsamt von Tŵr Morlan erscheinen am gemeinsamen Posten.
  In Entwürfen bis Version 6 können bekannte Stammbaumfiguren aus einem
  später korrigierten Dienstkreis wieder als Bewerber erscheinen. Bei älteren Militärentwürfen
  werden Hausmacht-Besetzungen mit ihren Standorten übernommen.
  Besetzungen des aufgehobenen Wachtmarschalls oder der Pagen der Hofdame
  werden freigegeben. Besetzte frühere Rüstkammerdienste erscheinen bei den
  niederen und sonstigen Stellen des Waffenmeisters. Besetzte überzählige
  Flottenkommandos aus alten Entwürfen bleiben als übrige Rollen erhalten. Import,
  Zurücksetzen und einzelne Änderungen lassen sich rückgängig machen.

## Häuser unterordnen

In der Werkstatt des künftigen Lehnshauses öffnet „Häuser unterordnen“ die
Suche. Die Treffer zeigen Haus oder Familie und die zugehörige Grafschaft.
Beim Öffnen stehen Häuser aus der gewählten Grafschaft zuerst.
Die Auswahl stellt den bisherigen und den neuen Lehnsherrn gegenüber.
Nach dem Übernehmen erscheint die Zuordnung unter „Geplante Unterordnungen“
im browserlokalen Entwurf der gewählten Herrschaft. Eine bereits geplante
Unterordnung lässt sich einem anderen Lehnshaus zuteilen oder zurücknehmen.
Die Änderung ist rückgängig zu machen.

Der Gesamtentwurf sowie Grafschafts- und Herrschaftsauszüge enthalten die
geplanten Zuordnungen zusammen mit den übrigen Änderungen des gewählten
Bereichs. Der JSON-Abschnitt `houseSubordinations` nennt Haus, bisherigen
und geplanten Lehnsherrn. Reine Amtsauszüge umfassen die Amtsplanung.

## Teilentwürfe

Die Auswahl „Entwurfsbereich“ am Kopf der Werkstatt umfasst ganz Cenyr,
die ausgewählte Grafschaft und die ausgewählte Herrschaft. Über die Schriftrolle
im Amtsfenster lassen sich zusätzlich das offene Amt und seine übergeordneten
Amtsbereiche übertragen. Ein Hofexport enthält die Hofämter und deren
Unterstrukturen. Ein Ortsratexport enthält den ausgewählten Ort, seine
Fachämter und die dortigen Entwurfsänderungen. Im einzelnen Ortsamt lässt
sich auch nur dessen Hierarchie exportieren. Der Amtsweg führt über die
Ortsübersicht zurück zu den Lehenswarten und übernimmt die Kandidatenfilter.

Die Datei enthält die Auswahl und kann auch über den allgemeinen Import geladen
werden. Für einen Import in eine engere Auswahl werden nur deren Stellen
übernommen. Weitere Entwürfe bleiben erhalten. Gemeinsame Stellen wie die
Ortswache von Llysfaen behalten in beiden Ansichten dieselbe Besetzung.
Das persönliche Gefolge wird über „Dienst zuteilen“ an den Dienstposten
beim Vogt erfasst und im Entwurf mitgespeichert.

## Gestaltung

`workbench.css` ordnet Häuser, Amtsregister und Porträts. `workbench-materials.css`
verwendet die Texturen und Einfassungen aus
[`shared/cenyr-administration/administration-materials.css`](../../shared/cenyr-administration/administration-materials.css).
Dieselben Bilder gehören auch zu den regulären Verwaltungsfenstern,
Hofämtern, Ortsräten und zum Cenyr-Ämterverzeichnis. Der Bildrahmen skaliert
die vier Seiten getrennt, damit seine Eckornamente bei schmalen Fenstern
erhalten bleiben.

Die gemeinsame CSS-Datei verankert ihre Bildpfade am eigenen Ordner. Die
Dateivorschau löst Bild- und Seitenpfade aus den Amtsdaten über
preview-url.mjs zum Projektordner auf. Statische Links zwischen den
Vorbereitungsseiten verwenden relative Dateipfade.

[Bildoriginale, Prompts und Webfassungen](../../AleriaAlmanach/docs/art/cenyr-administration-textures-20261126/manifest.json)

## Aufbau und Quellen

- **Räte und Kandidaten.** `scripts/build-roster.mjs` projiziert die
  Amtsinhaber aus den bestehenden Rats-, Familien- und Hausquellen.
  `scripts/roster-sources.mjs` belegt persönlichen Dienst und Ausnahmen.
  Der Stammbaumindex führt Weltpersonen zusammen, die in mehreren
  Familienakten vorkommen. Die Suche erhält diese Akten als Suchwege.
  Für jeden Eintrag enthält der Index Name, Porträt, Alter, öffentlich
  belegten Familienstand und die vorhandene Stammbaumverknüpfung. Der Generator
  prüft Amtsporträts und nutzt verfügbare Bilder derselben Weltpersonenkennung
  aus dem Stammbaum oder Almanach. Archivierte Bildadressen führen zu lokalen
  Webfassungen. Die Originale sind im Bildmanifest des Verwaltungskatalogs belegt.
  Tegyr und Torri sind als Amtsfiguren belegt. Arawn steht als ehemaliger
  Schatten in der Bewerberliste der Saethwyr. Ihre Familienzuordnung ist offen.
- **Grafschaft.** `shared/cenyr-administration/county-reference.mjs` bindet die acht redaktionellen
  Quellen aus `Kontinente/modules/administration/data/celtigerns-*.mjs` ein.
  Der Identitätsabgleich vom 7. November 2026 steht unter
  `diagnostics/brenric-kriegswart-20261107/administration-identity-audit.json`.
  `county-office-plans.mjs` übernimmt die neun Prälaten und die
  persönlichen Stäbe aus der Hierarchie der Gwynthorer Kathedrale.
  In Gwynthor selbst liegt die örtliche geistliche Leitung beim Patriarchen.
  Direkt verwaltete Orte folgen dem Kartenregister. Ruinen, Höhlen,
  Tavernen und Wracks erhalten keine örtlichen Amtsvorsteher.
- **Zusätzliche Besetzungen aus dem Almanach.** `scripts/almanac-appointments.mjs`
  weist 26 aktuelle Dienste für Draig anhand der Figurenkennungen aus. Die
  vier persönlichen Zofen und drei Kammerdiener stehen unter dem Vogt.
  Die elf belegten aktiven Gardefiguren folgen der bestehenden Gardeübersicht
  und dem gemeinsamen Personenregister unter
  `Stammbäume/assets/js/data/draig-garde-people.js`. Brona ist zusätzlich als
  Hofdame belegt. Gwerfyl leitet die Hofküche, Rhiain Pert die Brotvorräte.
  Kevan Pert dient in der Hausmacht auf Castell Draig, Cai Taflu direkt im
  Gefolge des Marschalls. Rhydric und Perwyn Argall bilden die belegte Wache
  von Caer Ysgellfor. Glendower gehört als Paladin zum persönlichen Stab des
  Patriarchen. Für Llysfaen, Gwaulhir, Morcarryn und Traethgwen sind die
  jeweiligen Diakone belegt. Llewarch Tonnarth ist Quartiermeister der
  Tiefenwyrm. Unbenannte Almanach-Rollenvorlagen bleiben freie Stellen.
- **Ritterfürsten.** Module für die Fächer, den persönlichen Vikariatsstab und
  die örtlichen Stellen stehen in `office-plans.mjs`, `vicariate-plan.mjs` und
  `local-offices.mjs`. Gafyr und Saethwyr haben je fünf Diakone. Caer
  Gwaunhir ist eine Burgsiedlung. Wyrm hat vier Diakone und den Turm Brynmawr.
  Landrichter, Rentmeister und Zellenführer haben einen Sitz je Ort.
  Die Vikariate erhalten einen Dechanten, einen kleinen Schutzdienst mit
  Schwurrittern und Schwurknechten sowie persönliche Büßer unter
  unmittelbarer geistlicher Leitung.
- **Weitere Herrschaften.** Die Baronien Arthus Streben unter Haus Gwefrydd
  und Gwendolyns Ufer unter Haus Gwyvern führen die Titel „des Barons“.
  Rhonwens Tränen unter Haus Arwydd führt „des Ritterfürsten“. Die Rats-,
  Lehens- und Ortsakten liefern 13, 14 beziehungsweise 15 örtliche
  Vorsteherstellen mit 11, 11 beziehungsweise 9 Diakonen. Rhosmere,
  Abergwint und Castellbryn sind als Hauptorte einbezogen. Die
  ältere Verwaltung von Gwendolyns Ufer bleibt als Amtstafel im regulären
  Fenster zugänglich. Cadfan Trydar ist für Tŵr Morlan belegt.
- **Hofämter.** `court-plan.mjs` und `court-departments.mjs` verwenden
  dieselben Hofdefinitionen für alle sieben Häuser. Vogt, Schatzmeister und
  Kommandant der Hausmacht stehen zuoberst. Der Hofmeister vermittelt
  zwischen Zöglingen und Fachlehrern. Zofen und Kammerdiener stehen unter
  dem Vogt. Gafyr beginnt mit acht Zofenstellen. Unter dem Kommandanten
  stehen sein persönlicher Adjutant, der Hauptmann der Leibgarde und die
  Hauptleute der Hausmacht. Hauptleute führen Abteilungen ihres Adelshauses.
  Für Hausmacht-Posten kann ein Standort eingetragen werden. Die Hauptleute
  der Ortswachen stehen beim zuständigen Marschall.
- **Fachzweige am Hof.** Der Waffenmeister gehört zu „Lehre und Mentorat“.
  Er leitet den Unterricht der Hauskinder, seinen Stellvertreter und Nachfolger,
  vier Lehrmeister sowie den Rüst- und Waffenwart. Beim Handwerksmeister
  steht die Schmiede mit einem Schmiedemeister, vier Gesellen und zwei
  Lehrlingsstellen vor den allgemeinen Handwerksdiensten. Die Kaplanei
  enthält je nach Herrschaft einen bis vier Heiler und zwei bis vier Akolythen
  sowie Stellvertretung, Schreiber, Seelsorger, Sakristan und Kapellendienst.
- **Ergänzende Ämterquelle.** „Ämter in Cenyr“, Nutzeranlage
  `94fbc30f-3130-4510-a7ba-fdb70ef5eddd/Eingefügter Text.txt`, SHA-256
  `D827D211F43DF9980D45AC492E33593B5AA571AD7FD1CEA1A4B7AA45401B3CC0`.
  Übernommen wurden Amtszeichen, ergänzende Aufgaben und Unterrollen,
  die königlichen und magischen Titeltraditionen,
  Ratskanzler, Regentschaft sowie die seltenen Hofämter. Die jüngeren
  Festlegungen zu Vikariat, Hofmeister, Vogt und Hausmacht bestimmen die
  Struktur. Für die militärischen Dienstwege gilt die Nutzerkorrektur
  vom 24. November 2026.

Die gemeinsame Ordnung der fünf Streitkräfte steht in
`shared/cenyr-administration/military-organization.mjs`. Der Marschall
befehligt die Wachen seiner Herrschaft und führt das Heer mit den ihm nach
Lehnsrang unterstellten Hausmachtkommandanten. Bei Banneraufgeboten stellen
die Vasallen eigene Hausmächte. Kirchliche und externe Aufgebote folgen
ihrer jeweiligen kirchlichen oder vertraglichen Leitung.

Die Grafschaft beginnt mit fünf Flottillenkommandos. Die Admiralität einer
Baronie beginnt mit bis zu drei Flottillen, die eines Ritterfürstentums mit bis zu zwei.
Explizite Häfen haben bei der Standortwahl Vorrang vor Hafensiedlungen.
Für Rhonwens Tränen sind Tân Gwaelon und Talheli vorgesehen. Arwydds bestehendes
Küstenkommando mit seiner Adjutantur ist der Admiralität untergeordnet. Die
Ritterfürsten führen ihre Flottillen direkt über den Vizeadmiral.
Flottillenadmiräle, Schiffskapitäne und wiederholbare Borddienste können
in Gruppen ergänzt und einzeln entfernt werden. Ein Standort lässt sich
bei diesen Rollen unabhängig vom Kommando eintragen.

Die Amtsmodelle, Ränge und Hofpläne liegen unter `shared/cenyr-administration/`.
`official-office-model.mjs` führt sie mit vorhandenen Amtsprofilen und
Hausseiteneinträgen zusammen. `office-plan-assembly.mjs` baut die gemeinsame
Struktur. `office-roles.mjs` verwaltet die wiederholbaren Rollen.
`assembly-state.mjs` speichert und prüft den Entwurf.
`office-dialog.mjs` steuert die Amtsfenster und verwendet die gemeinsame
Maus- und Touchbedienung aus `Vorschau/shared/placement-drag.mjs`.

### Aktualisieren und prüfen

```powershell
node Vorschau/Herrschaftsverwaltung/scripts/build-roster.mjs
node Vorschau/Herrschaftsverwaltung/scripts/build-roster.mjs --check
node --test --experimental-test-isolation=none Vorschau/tests/herrschaftsverwaltung.test.mjs Vorschau/tests/preparation-overview.test.mjs Vorschau/tests/placement-controls.test.mjs
node --test Vorschau/tests/cenyr-territories.test.mjs
node Vorschau/tests/herrschaftsverwaltung.browser.mjs
```

Der Generator schreibt `roster.generated.json` für die Werkstatt und
`shared/cenyr-administration/office-cast.generated.mjs` für die regulären
Amtsseiten. `kingdom.generated.json` ergänzt die Vorbereitung mit den
weiteren Grafschaften, Herrschaften und Amtsträgern. Die Amtsprojektion
enthält nur die relevanten Namen, Porträts
und Verweise. Die Generatorquellen bleiben im Repository, die Oberflächen
verwenden ihre erzeugten Projektionen. Der Browserlauf
verwendet einen eigenen Loopback-Server und erstellt Aufnahmen und
Bericht in einem neuen Verzeichnis unter `diagnostics/`.
