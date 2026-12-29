# Kampfarena und Kämpfergilde von Gwynthor

Die dreizehn Reiter gehören zu einem einzigen Archiveintrag unter `gwynthor-kampfarena`.

## Aufbau und Quellen

`arena-module.mjs` setzt die Übersicht, die drei Szenen aus `arena-scenes.mjs` und die neun Gildenseiten aus `guild-pages.mjs` zusammen. Die bisherigen Szenen behalten ihre Position und ihre Kommentarschlüssel. Einleitungen lassen sich einklappen, ohne den Kommentarbereich neu zu laden. Vorhandene gespeicherte Modulakten haben weiter Vorrang vor den eingebauten Daten.

Die beiden unveränderten HTML-Tabellen unter `sources/` beschreiben die Kämpfergilde und den Hochbund des Herion. Alle Vereine behalten ihre Rüstung und ihren Wappenrock. Die Heimkämpfer betreten die Arena rechts, die Gäste links. Der Schlüssel `gwynthor-gilde-farben` bleibt beim Reiter „Kämpfer“ für bestehende Kommentare erhalten. Die Verwaltung ist als Ämterfolge angelegt, die Stelleninhaber sind offen.

Die Hauschronik des [Hauses Draig](../../../Familien%20Häuser%20und%20Clans/Estryll/Cenyr/Celtigerns_Wacht/Haus_Draig/haus.content.mjs) und Celtigerns Porträt liefern die Motive des Vereinszeichens. Name, Kader, Rivalen und Spielplan sind lokale Ausgestaltung. Rhonwens Schilde greifen die verschleierte Frau aus dem [Herrschaftsbanner](../../../Stammbäume/assets/images/regions/rhonwens-traenen.png) auf. Der [Bildbeleg der Vereine](../../docs/art/gwynthor-kaempfergilde-20261228/generation-receipts.json) dokumentiert die aktiven WebP-Dateien. Die Originale, Referenzen und Prompts bleiben im lokalen Bildarchiv.

## Kader und Wettbewerb

- `guild-roster.mjs` enthält die Rufnamen der 18 Drachen nach Rang und die zwölf freien Plätze. `guild-hierarchy.mjs` liest dieselben Mitglieder für die Rangübersicht und die Waffendetails.
- `guild-rivals.mjs` enthält die drei weiteren Vereine und deren Aufstellungen. Die vier Vereine teilen sich das Ligaregister. Sie erhalten keine weiteren Archivkarten.
- `guild-league.mjs` erzeugt sechs Spieltage und zwölf Begegnungen. Fünf Kämpfer treten pro Verein in Einzelduellen an. Drei weitere reisen als Ersatz mit, je einer pro Rang. Die Vorschläge rotieren innerhalb des Rangs. Sie legen keine Kampfakte oder Spielstände an.
- `guild-gallery.mjs` zeigt alle vier Vereine. Nur Nerys hat ein freigeschaltetes Porträt. `guild-identity.js` ordnet allen übrigen Kämpfern und freien Plätzen die jeweilige Vereins- und Rangsilhouette zu.
- `guild-season.mjs` führt die Einzelduelle der ersten vier Spieltage. Der Builder berechnet Endstände und Tabelle nach Punkten, Differenz und Duellsiegen. Der Stand vom 9. Lichtkehr 1740 vor den Abendkämpfen ist eine feste Simulation. Die Chronik in `guild-competitions.mjs` bei Änderungen der Ergebnisse mitprüfen.
- Der aktuelle Pokal läuft parallel mit neun Meistern der Vorsaison. Die Qualifikation ist im Heroldsbericht festgehalten. Der Turnierbaum ab dem Viertelfinale übernimmt Sieger erst bei entschiedenen Duellen. Die vorläufigen Vereinszeichen der acht anderen Hauptstädte stammen aus `guild-cenyr-clubs.mjs`. Die Siegerliga auf dem Kontinent ist ein eigener Wettbewerb.

## Kampfkarte

In **Die Arena · Sand und Tore** öffnet **Kampfkarte ansehen** oben links im Szenenbild die leere Arena. Auf dem Handy das Kartensymbol rechts im Bild antippen. Im Lesemodus steht es links in der oberen Leiste. Das Anschauen allein speichert nichts. Solange kein Kampf läuft, können angemeldete Spieler unter **Deine Figur** eine eigene Figur wählen und **Karte betreten** drücken. Beim ersten Eintritt übernimmt die Szene die vorbereitete Arena. Die Figur erscheint am rechten Tor oder auf einem freien Platz in der Nähe. Auf dem Sand ein Ziel antippen und **Jetzt bewegen** wählen. Die Karte bleibt für weitere Wege offen.

Die aktive Karte öffnet sich über **Schlachtfeld**. **Weiter erkunden** führt zum letzten bestätigten Standort. Beim Kommentieren nach der Figurenwahl **Karte ansehen** oder bei bereits platzierter Figur **Karte erkunden** wählen. Der Beitragsentwurf bleibt erhalten. Die [Regeln für Erkundung und Entdeckungen](../battlefield/README.md#in-einer-interaktiven-szene) gelten auch in der Arena.

Die Spielleitung kann über **Karte einrichten** oder in einer Kampfankündigung einen Entwurf anlegen. Vorhandene und deaktivierte Felder behalten Vorrang. Während eines Kampfes wird die Bewegung im Beitrag geplant.

Der [Bildbeleg der Arena](../../docs/art/gwynthor-arena-20261228/generation-receipts.json) dokumentiert die [aktive zweite Fassung](../../assets/kampfkarte/gwynthor-arena-v2.webp). Der anfängliche Spielmaßstab beträgt zwei Meter pro Feldabstand. Der gesamte Ausschnitt misst etwa 79 × 52,67 m, die freie Sandfläche etwa 67 × 34 m. Die Bewegungsgrenzen folgen der Mauer und der Loge. Bei Änderungen des Bildausschnitts die Geometrie und die Tore in `arena-map.js` prüfen.

## Bauen und prüfen

Der Arena-Builder erzeugt `arena-data.js` und das [Importpaket](../../../Charakter%20Archiv%20Exporte/Module/Kampfarena%20Gwynthor/kampfarena-gwynthor-2026-10-17.json) aus derselben Quelle. Das Vereinszeichen im Stadtregister ist in `../gwynthor-geography/gwynthor-city-sidebar-icons.mjs` hinterlegt.

```powershell
node AleriaAlmanach/scripts/build-gwynthor-arena.mjs
node AleriaAlmanach/scripts/build-gwynthor-arena.mjs --check
node AleriaAlmanach/scripts/build-gwynthor-geography.mjs --check
node --test AleriaAlmanach/tests/gwynthor-arena-field.test.mjs AleriaAlmanach/tests/gwynthor-guild-roster.test.mjs AleriaAlmanach/tests/gwynthor-guild-competitions.test.mjs
node AleriaAlmanach/tests/gwynthor-arena.browser.mjs
node AleriaAlmanach/tests/gwynthor-guild.browser.mjs
npm --prefix AleriaAlmanach run check:templates
```
