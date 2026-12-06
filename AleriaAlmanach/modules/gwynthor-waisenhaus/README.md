# Rhoslyn-Draig-Haus

Das Stadtwaisenhaus ist im Spielbereich unter **Cenyr › Celtigerns Wacht › Llamreis Ankunft › Bannkreis Gwynthor › Gwynthor-Stadt** zu finden. Der Hafenrand ist in der Ortsakte genannt. Die genaue Position für einen Kartenpin ist offen.

- [Stiftung und Hausleitung](waisenhaus-history.mjs) enthält Ortsakte, Geschichte und die beiden Hausvorsteher.
- [Hausgemeinschaft](waisenhaus-hierarchy.mjs) enthält Leitung, Verwaltung, Lehrstube, Waisenpflege, Waisenkinder, Abgänger und bekannte Waisen. Unter Kontakte in Gwynthor stehen mögliche externe Ansprechpartner.
- Die [Belegung](waisenhaus-children.mjs) hält zehn Kinderprofile mit eigenem Porträt und zehn freien Plätzen. Die neuen Profile sind Teil des Ortsmoduls.
- [Pforte und Hof, Lehrstube und Schreibstube](waisenhaus-scenes.mjs) sind offene Spielszenen mit eigenen Kommentarthreads.

[Quellen und Redaktionsentscheidungen](sources/README.md) · [Bildmanifest und Originale](../../docs/art/gwynthor-waisenhaus-20261206)

Der Builder erzeugt aus derselben Modulquelle den eingebauten Archiveintrag und das [Importpaket](../../../Charakter%20Archiv%20Exporte/Module/Rhoslyn-Draig-Haus/). Nach einer Änderung zuerst den Modulbau und anschließend den Questkatalog aktualisieren. Die folgenden Prüfungen laufen vom Projektstamm aus.

```powershell
node AleriaAlmanach/scripts/build-gwynthor-waisenhaus.mjs --check
node AleriaAlmanach/scripts/build-quest-catalog.mjs --check
npm --prefix AleriaAlmanach run check:templates
node AleriaAlmanach/tests/gwynthor-waisenhaus.browser.mjs
```
