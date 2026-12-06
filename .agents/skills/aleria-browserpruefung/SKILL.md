---
name: aleria-browserpruefung
description: "Prüfe neue und geänderte Almanach-Module sowie andere Aleria-Oberflächen im lokalen Browser auf Desktop und Mobil. Nutze die vorhandenen Fixtures und Harnesses für Navigation, Dialoge, Handel und visuelle Kontrolle. Reine Daten- und Backendprüfungen laufen über die zuständigen Fachtests."
---

# Aleria: Browserprüfung

## Projekt und Prüfumfang

- Ermittle den Aleria-Projektstamm aus dem aktuellen Workspace und dessen Vorfahren. Bestätige die Arbeitskopie anhand von `AGENTS.md`, `AleriaAlmanach/` und `Stammbäume/`. Verwende Projektpfade ab diesem Stamm, keine relativen Verweise vom installierten Skill ins Repository.
- Lies die aktuelle `AGENTS.md`, gegebenenfalls untergeordnete Anweisungen und die Dokumentation des betroffenen Features. Übernimm aktuelle Nutzerfreigaben und Beschränkungen aus der Sitzung. Dieser Skill erteilt keine eigenständige Veröffentlichungsfreigabe.
- Leite die Fälle aus der Änderung ab: betroffene Ansichten, Zustandswechsel, Bildschirmgrößen und schützenswerte Nachbarfunktionen. Verwende den tatsächlichen aktuellen Quellenstand. Ein alter Prüfbericht belegt keine neue Änderung.
- Ermittle den vorhandenen Einstieg mit [Prüfwege](references/pruefwege.md). Wähle gezielt; starte keine pauschale Sammlung historischer Browserprogramme.

## Isoliert ausführen

1. Lies vor dem Start Imports, Argumentauswertung, Server-/Browserstart, Netzwerkregeln und Schreibziele des gewählten Harnesses. Ein Dateiname mit `browser` kann auch einen reinen Node-Test bezeichnen. Manche Browserprogramme überschreiben datierte Belege und unterstützen kein frei wählbares Ausgabeziel.
2. Verwende vorhandene Fixtures und Tests der echten Controller. Neue Fälle ergänzen die zuständige Prüfung; baue keine zweite Implementierung des Features im Test nach. Erhalte frühere Screenshots, Messungen und Berichte. Verwende einen eigenen Diagnoseordner oder eine isolierte Arbeitskopie des aktuellen Quellenstands, wenn ein vorhandenes Harness sonst historische Belege überschreiben würde. Prüflogik wiederverwenden; Ausgabe- und Laufzeitkonfiguration nur gezielt anpassen.
3. Nutze die vorhandene passende Browserinstallation. Viele Harnesses importieren `Stammbäume/node_modules/playwright-core/index.mjs`, andere verwenden eine vorhandene Runtime. Prüfe Manifest, Lockfile und tatsächlichen Browserpfad. Verwende erforderlichenfalls die bestehende Dependency-Vorbereitung; installiere keine zweite Testumgebung als spontane Ausweichlösung.
4. Starte lokale Vorschauen auf Loopback und Browser mit einem eigenen frischen Kontext beziehungsweise Profil. Verbinde DevTools-Audits ausschließlich mit einem für diese Prüfung gestarteten Browser. Bestehende Anmeldung, laufende Benutzertabs, Browserentwürfe und gespeicherte Arbeit bleiben erhalten.
5. Verwende Fixtures oder lokale Emulatoren statt produktiver Buchungen. Unterbinde externe Netzwerkzugriffe im Testkontext beziehungsweise erlaube nur ausdrücklich benötigte lokale GET-Ressourcen. Decke Firebase-Adapter bei UI-Fixtures über die vorhandenen Testadapter ab. Inventare, Live-Ressourcen und historische Spielbelege dienen nicht als Testmaterial; Produktionskontrolle bleibt lesend.

## Belegen und beurteilen

- Prüfe die betroffene Bedienfolge tatsächlich: beispielsweise Öffnen/Schließen, Suche, Fokus, Scrollen, Auswahl, Bestätigung, Abbruch und Wiederöffnung. Ergänze Persistenz, Drag/Touch oder Import/Export nur, wenn sie betroffen sind.
- Prüfe Desktop und Mobil mit passenden Viewports. Untersuche Konsolenfehler, fehlgeschlagene Ressourcen, Überläufe, verdeckte Inhalte und unbeabsichtigte Zustandsänderungen. Bei Änderungen am Tastaturverhalten auch Fokusführung und Escape prüfen.
- Öffne und betrachte die erzeugten Screenshots beziehungsweise Browseransichten. Automatische DOM-/Geometrieassertionen und visuelle Sichtprüfung sind getrennte Belege. Reine Quelltests, erfolgreicher HTTP-Abruf oder gespeicherte PNG-Dateien ersetzen keine Sichtprüfung.
- Dokumentiere Aufruf, Quellenstand, Fixture/Adapter, Viewports, Fälle und Ergebnis im eigenen Diagnoseordner. Benenne ausgefallene oder nicht betrachtete Prüfbereiche ausdrücklich. Ein CUA-/Browserstartfehler bleibt eingeschränkt oder fehlgeschlagen; ein anderer tatsächlich ausgeführter Browserweg kann den fehlenden Bereich abdecken.
- Kennzeichne Fixturelaufzeiten als solche; leite daraus keine gemessene Produktionslatenz ab. Führe nach bestandener Prüfung nur bei neuen Änderungen oder offenen Befunden weitere Durchläufe aus.
- Beende die eigenen Browser und Server. Bewahre Methoden und Nachweise; bereinige nur die eigenen nachweislich entbehrlichen temporären Dateien. Berichte knapp: geprüfte Fälle, bestandene Funktionstests, tatsächliche Sichtprüfung und verbleibende Grenzen.
