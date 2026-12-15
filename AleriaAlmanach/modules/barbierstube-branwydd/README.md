# Zum langen Kamm

Die Barbierstube der Brânwydd gehört in den Almanach unter **Völker & Kulturen → Cenyr → Celtigerns Wacht → Llamreis Ankunft → Bannkreis Gwynthor → Gwynthor-Stadt**. Der [Direkteinstieg](../../AleriaAlmanach.html?entry=branwydd-barbierstube) verwendet die vorhandene Standortkennung `branwydd-barbierstube`. Das Bild in der Hausakte führt dorthin. Im Händlerverzeichnis von Gwynthor steht der Betrieb unter Handwerk.

## Quellen und Gestaltung

Die [Hausakte](../../../Familien%20Häuser%20und%20Clans/Estryll/Cenyr/Celtigerns_Wacht/Llamreis_Ankunft/Haus_Branwydd/haus.content.mjs) belegt den alten Kamm über der Bank, die beiden Gründer, die Sitte der warmen Tücher, das Rosenwasser und die drei Arbeitsbereiche. Auf den Kamm gehen der für das Modul gewählte Name und die Krähe auf dem Ladenschild zurück. Das Familienwappen mit drei Krähen im kahlen Baum bleibt davon getrennt.

Die [Familienakte Brânwydd](../../../Stammbäume/assets/js/data/house-branwydd-family.js) liefert Personen, Lebensdaten, Porträts und Identitäten. Die [Aufgabenverteilung am Hof](../../../Kontinente/modules/administration/data/celtigerns-spionage.mjs) ordnet Rhovan und Anelen ein. Die Familienbiografie erzählt an einem Fall, wie Alwen, Arianell und Elenid für Rhovan arbeiten. Sie ist für Leser des Moduls zugänglich. Der Betrieb zeigt in den Dienstplänen, Szenen und exportierten Berufsprofilen die alltäglichen Tätigkeiten. Eine eigene Zugriffsregel für das Familiengeheimnis gibt es nicht.

Die Ausgestaltung der Räume, die Gespräche und die einzelnen Arbeitsabläufe sind erzählerische Ergänzungen. Die sechs Preise sind Vorschläge in Anlehnung an die Dienstleistungen des Badehauses Fontani. Ruf und Wohlstand im Stadtverzeichnis sind unbelegt und bleiben offen.

## Aufbau und Datenpflege

| Seiten | Vorlage | Zuständig |
| --- | --- | --- |
| 1–3 | `story`, `guild`, `object-profile` | [Geschichte, Zunft und Familie](barbierstube-pages.mjs) |
| 4 | `hierarchy` | [Leitung und drei Arbeitsbereiche](barbierstube-staff.mjs) |
| 5 | `guild-services` | [Angebot, Leistungsumfang und Preise](barbierstube-services.mjs) |
| 6–10 | `session` | [Einstiegstexte, Besetzung und Szenensprünge](barbierstube-scenes.mjs) |
| 11 | `economy-calculation` | [Wochenrechnung](barbierstube-economy.mjs) |

[Modul und Registrierung](barbierstube-module.mjs) liefern sowohl die eingebaute Fassung als auch das [Importpaket](../../../Charakter%20Archiv%20Exporte/Module/Barbierstube%20Branwydd/branwydd-barbierstube-2026-12-15.json). Das Paket verweist wie der Archiveintrag auf Bilder und Figuren der Arbeitskopie. Der [Figurenexport](barbierstube-characters.mjs) verwendet die 20 Weltpersonen der Besetzung. Iorath, Emlyn und Owain behalten ihre schon bei den Gwyllach vergebenen Kennungen. Die drei Bereichsleiter sind auf zwei Reitern sichtbar und erhalten jeweils einmal Lohn.

Die fünf Gespräche haben dauerhafte Schlüssel. Bei Textänderungen bleiben `branwydd-bank`, `branwydd-fenster`, `branwydd-rosenhof`, `branwydd-fuhrhof` und `branwydd-hinterstube` erhalten. Das Spieldatum ist anfangs offen. Die Geschichte verlinkt über die gemeinsamen Szenenverweise auf die zugehörigen Threads.

Beim Bau liest die Rechnung die Preise aus den Dienstkarten und die Lohnempfänger aus der Hierarchie. Nachfrage, Verbrauch, Löhne, Pacht, Abgaben und Rücklagen sind Modellwerte. Änderungen im Rechner wirken auf die Vorschau. Die Rechnung löst keine Zahlung aus. Für eine dauerhafte Preisänderung die Dienstquelle pflegen und die betroffenen Daten neu erzeugen.

## Pflege und Prüfung

Die folgenden Befehle gelten ab dem Projektstamm. Der Figurenbau ohne Prüfoption schreibt die 20 Exporte und gleicht die lokale Charakterdatenbank ab. Vor Änderungen zuerst die betreffenden Akten prüfen. Für einen Neubau der jeweiligen Ausgabe die Option `--check` weglassen.

```powershell
node AleriaAlmanach/scripts/build-barbierstube-branwydd.mjs --check
node AleriaAlmanach/scripts/build-barbierstube-branwydd-characters.mjs --check
node AleriaAlmanach/scripts/build-gwynthor-geography.mjs --check
node "Familien Häuser und Clans/scripts/build-house-content.mjs" --houses=haus-branwydd --check
node AleriaAlmanach/scripts/build-economy-calculator.mjs --check
node AleriaAlmanach/scripts/build-economy-price-review.mjs --check
node AleriaAlmanach/scripts/build-quest-catalog.mjs --check
node --test --experimental-test-isolation=none AleriaAlmanach/tests/barbierstube-branwydd.test.mjs
npm --prefix AleriaAlmanach run check:templates
```

Die 14 aktiven Bilder sind im [Bildmanifest](../../assets/barbierstube-branwydd/manifest.json) mit ihren Prüfsummen erfasst. Originale, Bildbelege und Browserprotokolle verbleiben in der lokalen Werkstatt.
