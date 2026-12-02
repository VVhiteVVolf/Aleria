# Coeddu-Auftragsschmiede

Das Modul liegt unter Gwynthor-Stadt. Maelyrs Zweig fertigt Schwerter und
Plattenharnische nach Auftrag. Regulärer Draig-Hausdienst und Leibgarde haben
Vorrang und eigene Auftrags- und Abnahmewege. Andere Ritterhäuser können
Anfertigungen anfragen. Das Coeddu-Muster ist dem Eigenbedarf der Familie
vorbehalten.

`coeddu-people.mjs` verbindet die Werkstattrollen mit den bestehenden Personen.
Rhydian betreut das Auftragsbuch, Thalor Material und Übergaben. Die fünf
unbenannten Hierarchiekarten beschreiben Werkstattposten und Auftragskontakte.
`coeddu-services.mjs` besitzt die acht Auftragsleistungen. `coeddu-module.mjs`
bindet die Hausbio, Maelyrs Profil, die vier Hierarchiegruppen und die drei
bespielbaren Räume ein. Die Raumkennungen sind für Kommentare und Szenen stabil.

Originale, tatsächlich verwendete Prompts und Bildreferenzen stehen im
[Bildmanifest](../../docs/art/gwynthor-forges-20261202/generation.json).
Der Builder erzeugt die Archivregistrierung und das lokale Modul-Importpaket.

```powershell
node AleriaAlmanach/scripts/build-coeddu-schmiede.mjs
node AleriaAlmanach/scripts/build-coeddu-schmiede.mjs --check
node --test --experimental-test-isolation=none AleriaAlmanach/tests/coeddu-schmiede.test.mjs
```
