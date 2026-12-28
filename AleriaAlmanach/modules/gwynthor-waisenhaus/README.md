# Rhoslyn-Draig-Haus

Das Stadtwaisenhaus ist im Spielbereich unter **Cenyr › Celtigerns Wacht › Llamreis Ankunft › Bannkreis Gwynthor › Gwynthor-Stadt** zu finden. Der Hafenrand ist in der Ortsakte genannt. Die genaue Position für einen Kartenpin ist offen.

- [Stiftung und Hausleitung](waisenhaus-history.mjs) enthält Ortsakte, Geschichte und die beiden Hausvorsteher.
- [Hausgemeinschaft](waisenhaus-hierarchy.mjs) enthält Leitung, Verwaltung, Lehrstube, Waisenpflege, Waisenkinder, Abgänger und bekannte Waisen. Unter Kontakte in Gwynthor stehen mögliche externe Ansprechpartner.
- Unter **Hausgemeinschaft → Waisenkinder** führt **Figurenakte öffnen** vom Porträt jedes der [zehn Kinder](waisenhaus-children.mjs) zu seiner Akte. Die [Figurenkennung](waisenhaus-characters.mjs) leitet sich aus dem festen Schlüssel des Kindes ab. So bleibt etwa Cyror aus dem Waisenhaus von gleichnamigen Figuren anderer Orte und Familien getrennt. Die zehn freien Schlafplätze haben keine Figurenakte.
- [Pforte und Hof, Lehrstube und Schreibstube](waisenhaus-scenes.mjs) sind offene Spielszenen mit eigenen Kommentarthreads. Beim Schreiben eines Beitrags stehen die Kinder in der Figurenauswahl des Hauses an erster Stelle. Wer gerade anwesend ist, entscheidet die Spielrunde.

Quellen und Redaktionsentscheidungen (nur lokal verfügbar) · Bildmanifest und Originale (nur lokal verfügbar)

Der Builder erzeugt aus derselben Modulquelle den eingebauten Archiveintrag und das [Importpaket](../../../Charakter%20Archiv%20Exporte/Module/Rhoslyn-Draig-Haus/). Nach einer Änderung zuerst den Modulbau und anschließend den Questkatalog aktualisieren. Die folgenden Prüfungen laufen vom Projektstamm aus.

```powershell
node AleriaAlmanach/scripts/build-gwynthor-waisenhaus.mjs --check
node --test AleriaAlmanach/tests/gwynthor-waisenhaus.test.mjs
node AleriaAlmanach/scripts/build-quest-catalog.mjs --check
npm --prefix AleriaAlmanach run check:templates
node AleriaAlmanach/tests/gwynthor-waisenhaus.browser.mjs
```

Die Browserprüfung nutzt den lokalen Figurenbestand und blockiert externe Anfragen. Sie prüft beide Bildschirmgrößen, alle zehn Aktenlinks sowie die Figurenauswahl in allen drei Szenen. Sie öffnet Helygwens Akte am Desktop und Cyrors Akte in der mobilen Ansicht. Die Screenshots und der Prüfbericht liegen pro Lauf in einem neuen Ordner unter `.tmp/gwynthor-waisenhaus/`.
