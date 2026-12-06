---
name: aleria-bildaufnahme
description: "Erzeuge, überarbeite oder integriere Aleria-Bilder, darunter Dienstleistungsicons, Tierporträts, Wappen, Figuren und Szenenbilder. Nutze gespeicherte Prompts, echte Bildreferenzen und die vorhandene Aufnahme mit Originalen, Manifest und Sichtprüfung."
---

# Aleria-Bildaufnahme

Integriere die beauftragten Bilder in ihre bestehende Sammlung und erhalte eine nachvollziehbare Verbindung von Quelle, aktiver Fassung und Darstellung.

## Projekt und Verantwortung bestimmen

- Ermittle die aktive Aleria-Projektwurzel anhand von `AGENTS.md`, `AleriaAlmanach/` und `Vorschau/`. Löse Projektpfade gegen diese Wurzel auf.
- Lies die aktuellen Projektregeln und die zuständige Sammlungsdokumentation. Neuere ausdrückliche Nutzerentscheidungen haben Vorrang vor historischen Abschlussberichten.
- Ermittle die betroffenen Asset-IDs, Generatororiginale, Produktionsfassungen, Vorschauen, Datenmodule und Manifestdateien. Verwende den vorhandenen Katalogbesitzer; lege keine parallele Registrierung an.
- Lies den zum Motiv passenden [Bildweg](references/bildwege.md). Prüfe vor einem Skriptaufruf die aktuelle Implementierung und ihre Schreibziele.

## Bilder erzeugen oder übernehmen

- Öffne vor der Generierung oder inhaltlichen Überarbeitung `AleriaAlmanach/tools/authoring/BILDVORGABEN.md`, `AleriaAlmanach/docs/art/image-style-presets.json` und den vollständigen gespeicherten Prompt für die Bildart. Sieh die ausgewählten Referenzen an und übergib sie als tatsächliche Bildeingaben an ImageGen. Weise ihnen im Prompt ihre Rollen zu, zum Beispiel Stil, Identität, Ausstattung oder Ort.
- Übernimm gelieferte Originale bytegleich. Erfasse Herkunft, Dateiname, SHA256 und Maße mit dem vorhandenen Quelleninventar. Erhalte Generatororiginale und ältere Fassungen gemäß den Projektregeln.
- Verwende für Rastergenerierung und inhaltliche Bildbearbeitung die verfügbare `imagegen`-Skill und ihr eingebautes Bildwerkzeug. Lade lokale Bearbeitungsziele zuvor zur Sichtprüfung. Fordere echte Transparenz an, wenn der Auftrag sie verlangt; wechsle nicht still zu einer API- oder CLI-Erzeugung.
- Dokumentiere tatsächlichen Prompt, verwendete Referenzen, Ausgabepfad und Versionszuordnung im vorhandenen Art-Direction-/Receiptformat der Sammlung. Sammle für einen gemeinsamen Auftrag die einzelnen Bildbelege, ohne öffentliche Darstellungskataloge mit Generatorprompts zu füllen.
- Bei gelieferten Bildern unbekannte Generatorprompts als unbekannt festhalten; für die reine Aufnahme weder einen Prompt erfinden noch eine Neuerzeugung verlangen.
- Speichere ausgewählte Projektbilder im Projekt. Ein temporärer Generatorpfad ist kein dauerhafter Assetverweis. Ersetze aktive Fassungen nur im beauftragten Umfang; nutze für Varianten die bestehende Versionskonvention.

## Technische Aufnahme und Einbindung

- Nutze für eine beauftragte rein technische Aufbereitung die bestehende Sammlungspipeline. Übernimm deren Größen, Padding, Alpha-Transferfunktion und Vorschauformat; ändere RGB und Motive nicht mit einer eigenen Nachbearbeitung.
- Übertrage Alpha-Regeln nicht zwischen Bildarten: geschlossene Wappensilhouetten, offene Banner und feine Sehnen, Netze oder Saiten brauchen ihre jeweils dokumentierte Behandlung. Lies aktuelle assetbezogene Overrides aus der zuständigen Quelle, statt Schwellenwerte aus alten Aufträgen zu übernehmen.
- Begrenze schreibende Builds auf die beauftragten IDs und das richtige Manifest. Klassen-, Haus- und Landesfiguren können getrennte Namespaces besitzen. Führe keinen unbeschränkten Sammelbuild aus, um ein einzelnes Bild aufzunehmen.
- Aktualisiere aktive Bildverweise, Vorschauen und Manifeste zusammen. Erhalte stabile Personen-, Haus- und Itemkennungen. Eine Bildaufnahme vergibt keine Inventargegenstände und erzeugt keine neuen genealogischen oder politischen Festlegungen.

## Prüfen und abschließen

- Prüfe Originalhashes, Existenz und Maße der aktiven Dateien, Manifestzuordnung und die vorgesehenen Alpha-/RGB-Invarianten mit den vorhandenen Fachprüfungen. Beachte, dass auch ein `audit` lokale Diagnosebelege schreiben kann.
- Öffne die tatsächlichen Bilder oder Kontaktbögen zur Sichtprüfung: Motiv, zugesagte Merkmale, vollständige Konturen, transparente Außenfläche, dünne Details und mögliche Schleier. Technische Kennzahlen ersetzen diese Prüfung nicht.
- Prüfe geänderte Ansichten mit den vorhandenen lokalen Browser-Fixtures: Thumbnail, Großansicht, vollständige Darstellung und bei betroffenem Layout Desktop/Mobil. Trenne ausgeführte Funktionstests von tatsächlich angesehenen Bildern. Nenne eine verhinderte Sichtprüfung ausdrücklich als offen.
- Berichte aktive Dateien, zugehörige Originale/Prompts, Prüfergebnis und verbleibende Abweichungen knapp. Übernimm bereits bestehende Veröffentlichungsfreigaben innerhalb ihres Umfangs; dieser Skill erteilt selbst keine neue Freigabe und verändert den Hostingweg nicht.
