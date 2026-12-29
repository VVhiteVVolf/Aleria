# Handelsbuch der Orte

Die Stadtseite öffnet `/Orte/handel.html?id=gwynthor` über das Wappen und den Abschnitt Wirtschaft. Stadt- und Bannkreiskarten verweisen in ihrer Werkzeugleiste auf dieselbe Ansicht. Das Buch verwendet den Ortslader und das Kartenregister. Der angezeigte Ort kommt aus dem aufgelösten Registereintrag, auch für Aliase wie Llysfaen.

## Pflege

- `trade-links.mjs` bestimmt geeignete Ortstypen und die Kennung aus der Kartenhierarchie. Der Kartenlink erscheint nur außerhalb eingebetteter Ansichten.
- `trade-profile.mjs` stellt das jeweilige Buch zusammen. Für neue Orte genügen zunächst die Ortsakte und, bei bekannten Warengruppen, ein Eintrag in `other-districts.mjs`. Für umfangreiche Gebiete können eigene Datenmodule wie für Gwynthor geladen werden. Die Ortsakte liefert das Wappen und die Einwohnerzahl.
- `gwynthor-sites.mjs` enthält benannte Betriebsstätten, Haus- und Rittersitze sowie eindeutig beschriftete Rohstoffplätze. Ein Sitz lokalisiert die Familie. Die einzelnen Werkstätten können anderswo liegen. Castell Draig dient als Bezugspunkt für die Stadt. Für Cyffiniau gilt der Standort des Kartenpins, weil die Richtungsangabe in der Hofakte davon abweicht.
- In `*-outposts.mjs` liegen die freigegebenen Kennungen und Koordinaten der unbeschriebenen Standorte. Die Werte beziehen sich auf das normale Kartenbild mit Ursprung links oben und reichen von 0 bis 1. `trade-outposts.mjs` trennt typische Erzeugnisse (`typical`) und Bedarf (`typicalNeeds`). Bei einer neuen Betriebsakte den betreffenden Punkt aus der Typgruppe herausnehmen und unter derselben Kennung präzisieren.
- `gwynthor-actors.mjs` nennt Betriebe, Gilden, Familien und Adelshäuser. `produces` steht für Erzeugung, `buys` für Bezug oder Materialbedarf, `sells` für Verkauf und `transports` für benannte Frachten. `logistics` erfasst Fuhrwesen und Frachtvermittlung auch bei unbekannter Ladung.
- `gwynthor-routes.mjs` nennt bekannte Stationen in Reiserichtung. Die Angaben zu Einfuhr, Absatz und Weitergabe gelten aus Sicht Gwynthors. Herkunft oder Partner allein legen keinen Weg fest. Die Stationen sind schematisch und geben keine vermessene Wegführung vor.
- `gwynthor-imports.mjs` verknüpft Fernwaren mit Betrieben und Handelswegen. Eine abweichende Kennung `key` erlaubt mehrere Liefergeschichten zur gleichen Ware. Einfuhr, alter Bestand, früherer Handel, unbekannte Herkunft und mögliche neue Einfuhren sind separat filterbar. Vorschläge begründen keinen laufenden Warenstrom.
- `gwynthor-supply.mjs` beschreibt die Versorgung qualitativ. Aus der Zahl der Betriebe lassen sich weder Erntemengen noch Fehlmengen bestimmen. Das Buch ändert keine Preise, Spielbestände oder Buchungen.

## Bilder

`resources.mjs` ordnet den Waren feste Plätze in sechs transparenten Bildbögen zu. Die Reihenfolge läuft je Bild von links nach rechts und anschließend von oben nach unten. Jeder Bogen umfasst vier Spalten und drei Zeilen. Die Dateien in `art/` haben 160 Pixel pro Feld. Die [Bildbelege](../../../AleriaAlmanach/docs/art/gwynthor-handelsbuch-20261228/generation-receipts.json) dokumentieren Originale, Referenzen, Prompts und Prüfsummen. Die SVG-Skizze im Bildarchiv ist eine Arbeitsvorlage.

## Prüfung

`node --test "Orte/tests/*.test.mjs"` prüft unter anderem die Kartenverweise, Ortstypen, Fernwaren und die Rollenfilter. Im Browser eignet sich zum Beispiel der Weg von der Handelskarte über die Minen zu Erz oder über Seide zur Stoffroute der Veltrane. Über den Zurück-Knopf des Browsers bleibt die vorige Auswahl erreichbar.