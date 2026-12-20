# Personenebene

Die gemeinsame Kartenseite lädt `people-overlay.mjs`. Ohne
`KARTO_CONFIG.peopleLayer.groups` erzeugt das Feature keine Oberfläche.
Die Gruppen enthalten einen Ortsverweis (`pinId`) oder ein Wohnhaus (`home`)
sowie `members` mit stabiler Figurenkennung, Name, Rolle, Porträtpfad und
Figurenlink. Die Karte lädt dafür keinen ganzen Figurenbestand und keinen
Stammbaum.

`people-model.mjs` löst Ortsverweise auf und prüft freie Wohnkoordinaten.
Fehlende oder geheime Pins und der aktive Kategorienfilter werden beachtet.
Die Darstellung verwendet `../place-roster/`, denselben Besitzer für Linien,
Platzierung und Ortslisten wie die vorhandene Wappenanzeige.

Der Schalter **Personen** steht hinter den Rasterebenen und bleibt davon
unabhängig. Sein Zustand ist eine persönliche Browseransicht je Karte.
Im Bearbeitungsmodus ist die Ebene verborgen. Der Tirfelyn-Adapter liefert
neun Haushalte mit 28 lebenden Menschen; die Hoftiere sind eigene Tierakten
im Almanach und werden nicht als Personen eingeordnet.

Caer Ysgellfor ordnet mit `scope: 'residences'` jedes Porträt einem Wohnort
oder einer Station zu. Für Geschäfte mit Wohnräumen und die Burg verweist
`pinId` auf den bestehenden Ort. Ein Wohnhaus ohne eigenen Marker erhält
stattdessen `home` mit `id`, `title`, `cat` und normierten `x`- und `y`-Werten.
Diese Häuser erscheinen nur mit den Porträts und bieten keine Ortskarte an.
Das Familienverzeichnis und die Unterkünfte bestimmen den Wohnort. Die
Verteilung auf freie Dächer steht in `../caer-ysgellfor/ysgellfor-bewohner.mjs`.
`householdLayer: false` blendet dort die Wappenebene aus. Wappen in der Ortskarte
und die Familienzuordnung im Markereditor stehen weiterhin zur Verfügung.
