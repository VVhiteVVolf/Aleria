# Kartenebenen und Infotabellen

Die Kartenebene beantwortet, **wo** sich jemand orientiert. Die Pinvorlage
bestimmt, **was** an dieser Stelle zu sehen ist. Derselbe Hof steht im
Bannkreis als einzelner Marker mit Haus, Bewirtschaftung und Erzeugnissen.
Seine Ortskarte zeigt Wohnhaus, Ställe und Werkplätze. Ein Innenplan zeigt
die Räume eines einzelnen Gebäudes.

## Maßstab und Inhalt

| Ebene | Kartenausschnitt und Marker | Infotabelle und Weiterführung |
| --- | --- | --- |
| Welt oder Kontinent, optional | Länder, große Gewässer und wichtige Übergänge | Land, Herrschaftsform, Hauptstadt und Link zur Landeskarte |
| Land | Grobe Landeskarte mit Grenzen, Verwaltungseinheiten, Hauptstadt und größeren Städten | Land oder Gebiet, Hauptort, Verwaltung und Links zur Herrschaftsseite und Gebietskarte |
| Herrschaft | Grafschaft, Jarltum oder vergleichbare Verwaltungseinheit mit regionalen Grenzen. Haupt- und wichtige Nebenorte, Burgen, größere Übergänge und bedeutende POIs | Bestehende Ortsakte mit Wappen und Bannern, Ortstyp, Untertan, Führung und Kartenlinks |
| Bannkreis | Landschaft um den Hauptort. Weiler, Einzelhöfe, Werkstätten im Umland, kleine Burgen, Furten, Brücken, Ruinen und entdeckbare POIs | Zugehörigkeit, Bewohner, Produktion oder Funktion, Versorgung und Zugang. Aktive Orts- oder Detailkarten direkt öffnen |
| Ort oder Anlage | Straßen, Viertel, Tore und Gebäude einer Stadt, eines Dorfs, einer Burg oder eines Hofgeländes | Ortsabhängige Vorlagen für Werkstatt, Laden, Gilde, Wohnhaus, Herberge oder Amt. Bei vorhandenem Innenplan führt ein Link zum Gebäude |
| Kleiner POI | Grundriss oder eng begrenzter Geländeausschnitt. Räume, Eingänge, Treppen, Mietzimmer, Engstellen und entdeckbare Bereiche | Raum- oder objektspezifische Tabelle. Folgepläne, belegte Szenen und Angebote direkt öffnen |

Eine Baronie, ein Lehen oder eine andere Untergliederung kann eine eigene
Herrschaftskarte bekommen, wenn das Gebiet eine Übersicht braucht. Sie
verwendet dasselbe Profil für Herrschaftskarten. Die Geschosse eines
Gebäudes oder die Ebenen eines Dungeons gehören zu dessen Detailkarte.
Mehrere Gebäude auf einem Hofgelände bleiben eine Ortskarte.

Leitheach ist die Referenz für das Land. Die Übersicht enthält sechs
Gebietsflächen und Pins für die Hauptstadt und weitere Städte. Tir na
Sleagh zeigt den nächsten Verwaltungsmaßstab. Celtigerns Wacht bleibt
das Vorbild für die Grafschaftskarte. [Kartenregistry](../karten.registry.js)

## Bannkreis

- **Orientierung.** Der Hauptort trägt das große beschriftete Stadtzeichen.
  Wege, Übergänge und die nächstgelegenen Orte sind direkt auffindbar.
  Die Karte übernimmt die Pins aus der Konzeptkarte auf eine markerfreie
  Grundkarte. Ungeklärte Markierungen heißen „Unbekannter POI“.
- **Hof, Gut und Weiler.** Die Tabelle stellt Besitzer oder zugeordnetes
  Haus, Lehnskette, ansässige Familien und Bewirtschaftung nach vorn.
  Danach folgen Erzeugnisse, Abnehmer, Versorgung und Zugang, soweit
  diese für den Ort belegt sind.
- **Übergang, Naturort oder Ruine.** Die jeweilige Vorlage hebt
  Zuständigkeit, Zugang, Zustand, Nutzung oder Gefahren hervor. Eine
  Familientabelle erscheint bei belegter Ansässigkeit. Die Ruine einer
  ehemaligen Siedlung behält ihre eigene Ortsakte und ihre zugehörige
  Heraldik, sofern diese vorliegt.

Llysfaen dient als Pilot für Hauptort und Umland. Gwynthor liefert die
breitere Auswahl an Höfen, Pachtorten, Jagdhäusern und Gewerbe. Bronhir
eignet sich für eine Karte mit wenigen ausgearbeiteten Markern.
[Kartenregistry](../karten.registry.js) · [Konzeptkarten und Markerebene](../README.md#markerebene-aus-einer-konzeptkarte)

## Ort und Anlage

- **Werkstatt oder Laden.** Besitzer, Betreiber beziehungsweise
  Handwerksmeister, Angebot und Öffnungszeiten bleiben eigene Angaben.
  Preise und Verfügbarkeit kommen bei verknüpften Angeboten aus der
  zuständigen Fachseite.
- **Gilde, Zunft oder Amt.** Träger, Leitung, Aufgaben, Zugang und
  gegebenenfalls Mitgliedschaft zeigen, was an diesem Gebäude passiert.
- **Wohnhaus, Burg oder Hofanlage.** Die Ansicht zeigt die Funktion des
  Gebäudes, dort tatsächlich ansässige Personen, Zuständigkeit und
  Zugänge. Die vorhandene Personenebene bleibt zuschaltbar und verwendet
  ausdrückliche Zuordnungen zu Häusern.

Llysfaens Stadtkarte ist der Pilot für Handwerk, Versorgung, Dorfleben
und Verwaltung. Tirfelyn-Hof ist das Vorbild für Wohnhäuser, Arbeitsstätten
und Personenlayer. Caer Ysgellfor liefert ein Beispiel für Tore, Zoll,
Versorgung und Gebäude in einer Burganlage.
[Kartenregistry](../karten.registry.js) · [Tirfelyn-Hof](../../AleriaAlmanach/modules/tirfelyn-hof/README.md)

## Detailkarte eines kleinen POI

| Vorlage | Angaben auf dem Marker |
| --- | --- |
| Hausraum | Nutzung, zugeordnete Bewohner, Zugang, Verbindung zum nächsten Raum und belegte Szene |
| Gastbetrieb und Mietzimmer | Raumtyp oder Zimmername, Etage, Kapazität, belegter Preis, Buchungsstelle und Link zum Angebot |
| Dungeonraum | Raumname oder Nummer, erkennbare Merkmale, Durchgänge, mögliche Interaktion und nach der Entdeckung sichtbare Angaben |
| Falle, verborgener Zugang oder Fundstelle | Position und Auswirkung im Spiel, Hinweise und Entdeckungsstand. Die Spielleitungsfassung enthält die vollständige Spielinformation |

Die Detailkarte erhält bei Bedarf eine Geschossauswahl mit eigenem
Grundriss pro Geschoss. Treppen und Übergänge verlinken gezielt auf
Geschoss und Zielmarker. Die üblichen Rasterüberlagerungen für Regionen
oder Markierungen bleiben innerhalb ihres Kartenausschnitts einsetzbar.
Für die Spieleransicht werden geheime Marker, ihre Geometrie und
verräterische Teile der Grundkarte bereits vor der Auslieferung
ausgesondert. Die Spielleitungsansicht erhält diese Daten und
Rastergrafiken über ihre eigene Datenquelle.

„Zum Roten Drachen“ liefert belegte Gastangebote und Zimmer als Vorbild.
Das Königliche Felsverlies liefert öffentliche Raum- und
Szenenreferenzen wie Gang, Zelle und Wachstube. Konkrete Raumpositionen,
Geschosse und Übergänge folgen dem jeweiligen Grundriss.
[Zum Roten Drachen](../../AleriaAlmanach/modules/roter-drache/roter-drache-data.js) · [Königliches Felsverlies](../../AleriaAlmanach/AleriaAlmanach.html?entry=castell-pendrag-koenigliches-felsverlies)

Die öffentlichen Piloten liegen in der normalen Kartenschale. Die Räume und
Angebote folgen den Quellen. Die Positionen und Raumaufteilungen sind
schematisch. Die Gästeetage zeigt Beispiele für Kammerarten. Das Felsverlies
zeigt das belegte Untergeschoss.

- [Zum Roten Drachen – Erdgeschoss](../karte.html?map=roter-drache-erdgeschoss)
- [Zum Roten Drachen – Gästeetage](../karte.html?map=roter-drache-gaesteetage)
- [Königliches Felsverlies – Untergeschoss](../karte.html?map=koenigliches-felsverlies-untergeschoss)

`Karten/Innenplaene/raeume.source.mjs` pflegt die öffentlichen Marker und ihre
Szenen- und Übergangsziele. `tools/build-innenplan-grafiken.py` baut die
Grundrisse, Pin-Icons und Anker. `tools/build-innenplaene.mjs` prüft die Anker
und schreibt die öffentliche Konfiguration und Kartendaten. Beide Werkzeuge
unterstützen `--check`. Die Kartenveröffentlichung weist ausdrücklich als
geheim oder privat markierte Innenplandaten vor dem Schreiben zurück. Eine
eigene Spielleitungsfassung mit geschützten Assets ist ein separater
Datenbestand.

## Technischer Aufbau und Umsetzung

1. **Kartenprofil und Pinvorlage getrennt wählen.** Die Registry führt
   bereits stabile Kartenkennungen und Links. Das Profil definiert
   Maßstab, sichtbare Sektionen, Filter und verfügbare Folgekarten.
   `templateId` bestimmt die Infotabelle aus dem vorhandenen
   Vorlagenkatalog. Der Registry-Typ `region` umfasst heute Land,
   Teilregion und Bannkreis. `local` umfasst Stadt, Hof und Burganlage.
   Bestehende Karten werden deshalb nur anhand ihrer dokumentierten
   Funktion einem neuen Profil zugeordnet.
2. **Detailansichten pilotieren.** Llysfaens Bannkreis und seine
   Stadtkarte bekommen zuerst getrennte Darstellungen. Anzeige und
   Editorvorschau verwenden dasselbe Profil und dieselben Tabellenregeln.
   Bestehende Bezeichnungen, Pin-IDs, Koordinaten und Verweise bleiben
   gültig. Nachbaransichten mit bestehendem Profil dienen als Vergleich.
3. **Innenpläne ergänzen.** Die öffentlichen Piloten prüfen die
   Navigation zu Zimmern, Szenen und Angeboten sowie den Geschosswechsel.
   Eine Spielleitungsfassung benötigt eigene Daten und Rastergrafiken.
   Öffentliche Suche, Direktlinks, Einbettung und veröffentlichte Dateien
   müssen dieselbe Sichtbarkeit respektieren.
4. **Gezielt auf weitere Karten übertragen.** Pro Karte eine
   dokumentierte Grundkarte und bei neuen Markern eine Konzeptvorlage
   verwenden. Im Browser werden Kartenwechsel, Zurücknavigation, Zoom,
   Marker, Editorvorschau, mobile Bedienung und Geheimdaten anhand der
   passenden Kartenebene geprüft.

[Kartenprofil](../assets/js/map/map-profiles.js) · [Vorlagenkatalog](../assets/js/pins/pin-template-catalog.js) · [Kategoriebezogene Tabellen](../assets/js/pins/pin-table-presets.js) · [Pin-Editor](PIN_EDITOR.md)

## Rahmen, Bilder und Icons

Projektweit bleibt der bestehende Kartenrahmen nutzbar. Der Bannkreis
erhält als erstes eine Variante mit sichtbarer Heraldik und mehr Platz
für die Zugehörigkeit. Die Ortsansicht verwendet denselben Rahmen
leichter und gibt dem Gebäude, seiner Nutzung und den Personen den
Vorrang. Innenpläne brauchen einen zurückhaltenden Planrahmen mit gut
lesbaren Ein- und Ausgängen. Bildmaterial, das den Ort bereits korrekt
zeigt, wird weiterverwendet.

Die beiden Piloten verwenden einen schmalen Planrahmen und sechs eigene
Symbole für Türen, Treppen, Mietzimmer, Räume, Wachstuben und Zellen. Die
belegten Szenenbilder erscheinen in den Raumkarten. Markierungen für
verborgene Durchgänge und Fallen gehören zur Spielleitungsfassung. Für
Bannkreis und Ort decken die bestehenden Orts-, Handwerks- und Hausmarker
den Pilot ab.
