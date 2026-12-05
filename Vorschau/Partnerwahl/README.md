# Partnerwahl

Die Werkstatt ist über die Vorbereitungsübersicht, den Stammbaum-Einstieg und das Stammbaumregister erreichbar. Vier Kategorien führen zu den sieben Beziehungsarten. Die Suche wertet Wohnort, Bannkreis, weitere Gebietsebenen, gemeinsame Hausmerkmale und die verfügbaren Angaben der Figuren aus. Die Detailansicht zeigt die Gründe und führt zu beiden Stammbaumprofilen.

## Familien finden

Die Familienauswahl gruppiert die Treffer nach Wohnort. Die Suche nach Name oder Sitz lässt sich mit Filtern für Gebiet, Grafschaft, Baronie, Ort und Hausrang kombinieren. Der Ortsfilter für einen Bannkreis schließt seine untergeordneten Orte ein. Dieselbe Auswahl steht für das Herkunftshaus einer Gründung oder Abzweigung zur Verfügung. Beim Wiederöffnen auf derselben Seite hat jeder Einstieg seine eigene Suche und Filterauswahl.

## Auswahl

Ehe und Verlobung schlagen eine Frau und einen Mann mit entsprechendem Eintrag in den Familienakten vor. Ehe setzt auf beiden Seiten mindestens 18 Jahre voraus, Verlobung mindestens 26. Beide Modi berücksichtigen Personen mit einem bestehenden anonymen Partnerplatz. Mündel sind minderjährig, ihre vorgeschlagenen Bezugspersonen erwachsen. Der Hausentwurf kann belegte historische sowie gegenwärtige Personen aus dem Herkunftshaus verwenden.

## Planungsmappe

Beziehungen, Hausentwürfe und ergänzte Hausmerkmale sind lokale Browserentwürfe. Eine Hausgründung erfasst Herkunftshaus, Gründerfigur, Hausname und neuen Sitz. Bei einer Abzweigung lässt sich zusätzlich festhalten, wer die ursprüngliche Linie fortführt.

Der JSON-Export speichert alle drei Entwurfsarten in `aleria-partnerwahl-planung.json`. Vor dem Import zeigt die Werkstatt die enthaltenen und die hinzukommenden Einträge. Nach Bestätigung bleiben bereits vorhandene Entwürfe mit identischer Kennung maßgeblich. Ergänzende Hausmerkmale werden vereinigt.

## Merkmale und Bilder

140 auswählbare Hausmerkmale stehen in zwölf durchsuchbaren Themenbereichen. Aus 816 Familienakten ergeben sich 1.465 belegte Zuordnungen für 346 Häuser. Beispiele sind Imkerei und Obstbau bei Afelwyn, Schiffsbau und Küstenschutz bei Saethwyr sowie Grenzwacht und ein ausgewanderter Familienzweig bei Wolfshorn. Die Herkunft der belegten Merkmale steht im Formular. Eigene Ergänzungen fließen in Vorschläge dieses Browsers ein.

`node Vorschau/Partnerwahl/scripts/build-family-traits.mjs --check` prüft die generierte Merkmalsprojektion. Die fünf Symbole, der Rahmen und das Titelbild liegen als WebP-Dateien in [assets](assets/).
