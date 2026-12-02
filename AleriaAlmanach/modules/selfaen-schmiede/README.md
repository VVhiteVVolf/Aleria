# Kirchenschmiede Sêlfaen

Die Werkstatt liegt in Gwynthor-Stadt nahe dem Kathedralbezirk. Die Haushaltsakte der Sêlfaen und die Hausakte der Eneiniog belegen Familienrollen und Dienstverhältnis. Der allgemein beschriebene Standort und die Werkstattszenen konkretisieren den neuen Almanacheintrag.

Die fünf Werkstattleute der Familie werden in `shared/selfaen/selfaen-family.mjs` geführt. `selfaen-characters.mjs` projiziert sie mit unveränderten Weltpersonen-IDs und ihren vorhandenen Familientexten ins Almanach-Figurenarchiv. Sechs Angestellte sind über ihre Aufgaben eingeordnet und bleiben unbenannt. Aufträge für Waffen und Harnische verwenden vorhandene Standardausrüstung. Die acht eigenen Werkstücke sind erzählerische Handelswaren.

Originale, Bildreferenzen und die verwendeten Prompts für Wappen, vierzehn
Familienporträts, Szenen, Waren und Dienstsymbole stehen im
[Bildmanifest](../../docs/art/gwynthor-forges-20261202/generation.json).
Die acht Hauswaren sowie Kettenrüstung und Brigantine verwenden quadratische
Katalogbilder mit echtem PNG-Alphakanal. Preise und Spielwerte der beiden
Rüstungen stammen aus ihren unveränderten Standardvorlagen im Güterregister.

```powershell
node AleriaAlmanach/scripts/build-selfaen-schmiede.mjs
node AleriaAlmanach/scripts/build-selfaen-schmiede.mjs --check
node AleriaAlmanach/scripts/build-selfaen-characters.mjs --plan
node AleriaAlmanach/scripts/build-selfaen-characters.mjs --write
node AleriaAlmanach/scripts/build-selfaen-characters.mjs --check
node --test AleriaAlmanach/tests/selfaen-schmiede.test.mjs
```

Der Figurenbuilder nutzt den begrenzten Import der Charakterdatenbank. Er prüft die Weltpersonen und überprüft die unveränderten fremden Registerzeilen, Snapshotprofile, Prüfberichtzeilen und Einzelakten vor und nach einem Schreibdurchlauf. Die fünf Einzelexporte stehen unter `Charakter Archiv Exporte/Kirchenschmiede Sêlfaen/`. Das vollständige Modul liegt unter `Charakter Archiv Exporte/Module/Kirchenschmiede Sêlfaen/`. Beide Builder arbeiten lokal.
