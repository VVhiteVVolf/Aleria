# Frühere Marktseiten

Die sechs eigenständigen Oberflächen liegen hier zur lokalen Ansicht. Der öffentliche [Markt im Almanach](../../AleriaAlmanach/AleriaAlmanach.html#markt) ersetzt sie. Der Veröffentlichungsfilter in `netlify/build/publication-policy.mjs` schließt diesen Ordner aus.

| Archivierte Ansicht | Gemeinsame Daten |
| --- | --- |
| [Alchemist](Alchemist/index.html) | [Alchemie](../Alchemist/data/alchemy-data.js) |
| [Arkanist](Arkanist/index.html) | [Arkana](../Arkanist/data/arcane-data.js) |
| [Gemischtwarenhändler](Gemischtwarenhändler/index.html) | [Gemischtwaren](../Gemischtwarenhändler/data/goods-data.js) |
| [Taverne](Taverne/index.html) | [Speisen und Getränke](../Taverne/data/tavern-data.js) |
| [Zeughaus](WaffenRüstungen/index.html) | [Waffen und Rüstungen](../WaffenRüstungen/data/shop-data.js) |
| [Rossmarkt](Rossmarkt/Rossmarkt.html) | [Pferdekunde](../Rossmarkt/kontext_pferde.md) |

Die Daten bleiben in den bisherigen Marktordnern. Änderungen dort gelten auch für die lokalen Ansichten. Der Viehmarkt und der Schwarzmarkt bleiben eigenständige Seiten.

**Vor einer späteren Bereinigung** die Pferdetabellen aus `Rossmarkt/Rossmarkt.html` in eine eigene Datenquelle überführen. Das Warenregister, das Figurenarchiv und das Zuchtbuch lesen sie beim Erstellen über `readRossmarktSource()`. Auch die Quellenprüfung für Klythesia benötigt die Datei. Die Prüfung der Waffenprofile greift auf `WaffenRüstungen/scripts/shop.js` zu.
