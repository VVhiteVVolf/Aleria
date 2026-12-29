# Gebiete und Wappen auf Länderseiten

Im Geographieabschnitt verbindet `realmNavigationMarkup` aus
[`territory-navigation-template.mjs`](territory-navigation-template.mjs)
das Gebiet mit seinen Häusern. Banner, Titel und Sitz öffnen die Gebietsseite.
Darunter haben Wappen und Name eines Hauses ein gemeinsames Ziel. Ein Haus
ohne Akte erscheint ohne Link. Die Gestaltung in
[`realm-navigation.css`](realm-navigation.css) nutzt die Handbuchmaterialien
des Weltatlas. Unterhalb der Landesebene bleibt die kompakte Navigation
für die unmittelbar unterstellten Herrschaften erhalten.

## Datenquellen

- Auf strukturierten Länderseiten bestimmt das Gebiet im Kartenkatalog
  die Zuordnung. `territory-data.mjs` übernimmt die `familyId`.
  `realmEntries` sucht über diese Kennung das Linkziel im geladenen
  Hausregister. Für ehemalige Gebiete außerhalb des heutigen Registers
  liefert der zuständige Katalog bei Bedarf `houseHref`.
- Statische Seiten übergeben pro Gebiet `title`, `href`, `imageSrc`,
  `imageAlt`, gegebenenfalls `seat` und ein Array `houses`. Die
  Build-Funktion `realmHouse` liest Wappen und Ziele anhand der
  Familienkennung. Eine vorhandene Hausseite hat Vorrang vor der Familienakte.
  `minor: true` verkleinert das Wappen nur in dieser Ansicht.
- [Cenyrs Grafschaften](../cenyr-navigation/counties.source.json) führen
  die Häuser in Anzeigereihenfolge. Blodyn O'Llyndor steht neben Arth
  O'Talgarth. Cenyrs alte Tabelle bleibt für die Bildreihenfolge des
  Inline-Exports verborgen erhalten. Die neu erzeugten Wappengruppen sind
  vom Export ausgenommen.
- Aldrimar verwendet die Jarltümer aus `kingdom.clans`. Der Schild von
  Ailith verwendet [die Fürstentümer](../alben/principalities.source.json)
  mit getrennten heutigen und historischen Gruppen und eigenen Kartenlinks.

## Prüfung

Im Projektstamm prüft der jeweilige Builder die statische Ausgabe.
Ohne `--check` schreibt er seine Seiten neu.

```sh
node Kontinente/scripts/build-cenyr-navigation.mjs --check
node Kontinente/scripts/build-aldrimar.mjs --check
node Kontinente/scripts/build-alben.mjs --check
node --test Kontinente/tests/territory-navigation.test.mjs Kontinente/tests/territory-heraldry.test.mjs Kontinente/tests/aldrimar.test.mjs Kontinente/tests/alben.test.mjs
node Kontinente/tests/territory-navigation.browser.mjs
```
