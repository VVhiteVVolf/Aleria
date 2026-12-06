# Geprüfte Quelleinstiege

Alle Pfade beziehen sich auf die im Skill ermittelte Aleria-Projektwurzel. Diese Übersicht zeigt Zuständigkeiten und Nebenwirkungen, keine pauschale Freigabe zum Ausführen. Prüfe die aktuelle Implementierung, konkrete Eingaben und den Zielumfang vor jedem Aufruf.

## Regeln und Datenbesitz

| Einstieg | Verwendung |
| --- | --- |
| `AGENTS.md` | Aktuelle Nutzerentscheidungen, Quellen- und Publikationsgrenzen; neuere Festlegungen können historische Berichte ersetzen. |
| `Stammbäume/DATENPFLEGE.md` | Operativer Familienworkflow: Quellenhierarchie, Widerspruchsaudit, Weltidentitäten, Gegenakten, Portraits, Quellrevisionen und Pflichtprüfungen. Lies die relevanten Abschnitte; die lange historische Fallsammlung nur bei passender Fragestellung. |
| `Stammbäume/README.md` | Registry, lokale Entwürfe, veröffentlichte GitHub-Fassungen, bestehende Weltpersonenverknüpfung und Speicherung. |
| `Stammbäume/assets/data/family-sources/README.md` | Geprüfte Rohquellen gegenüber manuellen Exporten und verwalteten Registerfamilien. Laufzeitmodule importieren nicht unmittelbar aus manuellen Arbeitsordnern. |
| `Familien Häuser und Clans/HAUSSEITEN-VORGEHEN.md` | Gemeinsame Hausinhalte/Bios, stabile Verlinkung, Quellenpriorität und bestehender Hausseitenbuilder. |
| `Familien Häuser und Clans/README.md` | Registry-/Loaderstruktur und Verweise auf regionale Übernahmen. Historische Veröffentlichungsstopps gegen aktuelle Freigaben abgleichen. |
| `CharakterDatenbank/README.md` | Figurenakten, Online-Laufzeitquelle, Archivexporte, begrenzter Figurenimport und erhaltene lokale Felder. |
| `AleriaAlmanach/modules/character-genealogy/README.md` | Zuständigkeit von Bootstrap, Importcontroller und Identitätsfunktionen. Vor Dublettenabgleich auf wirklich geladene Figuren warten. |

## Vorhandene Methoden: Prüfung und Schreiben unterscheiden

### Begrenzter Import neuer ausgearbeiteter Figuren

`CharakterDatenbank/scripts/import-authored-characters.mjs` verwendet `lib/authored-character-import.mjs`. Er verlangt benannte `--source`-Eingaben und eine `--feature`-Kennung. Der dokumentierte Aufruf aus dem Projektstamm lautet:

```powershell
node CharakterDatenbank/scripts/import-authored-characters.mjs --feature mein-modul --source "Charakter Archiv Exporte/meine-neue-figur.json"
```

Das ist ein **schreibender** Import. Er schreibt eigene Figurenakten sowie Registry, Snapshot und Syncbericht, ohne Firestore aufzurufen. Ein zusätzliches `--check` vergleicht die erwarteten Ausgaben mit den vorhandenen Dateien **ohne Schreibzugriff**; bei einer noch nicht angelegten Figur kann diese Prüfung daher fehlschlagen. Sie ist keine Importvorschau mit Änderungsdiff.

**Identitätsgrenze:** Der begrenzte Import verwendet `buildCharacterDatabase` aus `CharakterDatenbank/lib/character-database-model.mjs` einschließlich dessen Familienabgleich. Dort gruppiert `groupArchiveCharacters` Quellen nach normalisiertem Namen und Altersverträglichkeit; die Datenbank-README beschreibt ebenfalls namensbasierte Zusammenführungen. Der begrenzte Schreibumfang garantiert deshalb keine eindeutige Identität. Prüfe bei Namensgleichen die konkret verwendeten Kandidaten und resultierenden IDs/Verknüpfungen vorab über die bestehende Modelllogik. Bei ungeklärter Zuordnung keine automatische Verschmelzung oder Verknüpfung ausführen und keine Identität durch erfundene Lebensdaten erzwingen.

### Vollständiger Charakterarchiv-Abgleich

`CharakterDatenbank/scripts/sync-character-archive.mjs` ist breiter als ein Einzelfigurenimport. `--source` wählt einen bestimmten Archivexport; ohne diese Angabe sucht das Skript den zuletzt geänderten passenden Export. Registrierte Zusatzquellen werden ebenfalls berücksichtigt. Im Schreibmodus werden Register/Projektionen aktualisiert und unter den dokumentierten Bedingungen veraltete verwaltete Datensätze entfernt.

`--check` unterdrückt das Schreiben und meldet veraltete Ergebnisse. Verwende auch bei Prüfungen eine explizite Quelle, wenn die Fragestellung einen bestimmten Export betrifft. Ein Vollabgleich ist keine Standardnebenwirkung einer begrenzten Quellenübernahme.

### Historische Familienimportstufen

`Stammbäume/scripts/family-source-import/` enthält gemeinsam verwendete Stufen wie `extract.py`, `resolve.py`, `emit.py`, `portrait_assets.py` und `portrait-bindings.mjs`; die konkreten regionalen Importverzeichnisse tragen ihre Konfigurationen und Entscheidungen.

`extract.py` schreibt Archive und Inventare, `resolve.py` schreibt `resolved.json`, `emit.py` schreibt Datenmodule/Zuordnungen und Auditdaten. Diese Stufen besitzen keinen belegten allgemeinen `--check`-Modus. Lies den zur konkreten Quelle gehörenden Ablauf und dessen Eingabe-/Ausgabeumfang; verwende einen passenden vorhandenen Import, statt historische Konfigurationen blind auf eine neue Familie anzuwenden.

### Perllan als dokumentierter Übernahmefall

`Stammbäume/assets/data/source-inventories/perllan-20261104/README.md` dokumentiert Originalerhalt, Quellinventar und die Fortführung der bereits online vorhandenen Familien-ID. Der begleitende `import-source.mjs` ist auf genau diesen Export begrenzt.

**Wichtig:** Obwohl die README den argumentlosen Aufruf als Prüfung beschreibt, kann die Implementierung über `retainBytes` fehlende Originalkopien, aktive Bilder und abgeleitete Dateien schreiben. Sie verweigert abweichende vorhandene Inhalte. Behandle sie als schreibfähige historische Methode, nicht als allgemeinen lesenden Prüfaufruf.

### Öffentliche Bibliotheksquellen

`AleriaAlmanach/tools/character-library/public-character-library-source.mjs` exportiert einen Leser für die ausdrücklich geprüfte Auswahl aus `REVIEWED_CHARACTER_TRAITS`. Er liest die zugeordneten lokalen Akten und validiert die Identität. Das ist ein begrenzter Bibliotheksquellenleser, kein vollständiger öffentlicher Datenbankprojektor. Die gemischte lokale Datenbank bleibt von der auslieferbaren Projektion getrennt; der aktuelle Releaseablauf bestimmt die öffentliche Ausgabe.

## Prüfungen auswählen

- `Stammbäume/package.json` führt die Familien-Fachprüfungen sowie `test:portrait-import`, `test:geometry` und `test:release` auf. Lies den tatsächlichen Skriptumfang, bevor du einen breiten Lauf startest.
- `AleriaAlmanach/package.json` besitzt unter anderem `check:characters`, `check:biographies` und `check:character-archive`. Der Name allein garantiert keine vollständige Side-Effect-Freiheit; lies bei neuen oder unklaren Befehlen das aufgerufene Skript.
- `Stammbäume/DATENPFLEGE.md`, Abschnitt „Pflichtprüfungen“, verlangt Quellenzählungen, Identitäts-/Graphvalidität, Gegenakten und reale Browserkontrolle. Der öffentliche Release kann weitere Prüfungen vorschreiben.

Es gibt kein vorausgesetztes `package.json` im Repository-Stamm. Führe npm-Aufrufe im zuständigen Paket aus, etwa mit `npm --prefix Stammbäume run <vorhandenes-script>`, und setze keine nicht geprüften Scriptnamen ein.
