---
name: aleria-quellenuebernahme
description: "Übernimm oder korrigiere gelieferte Familien-, Figuren-, Haus- und Lorequellen im bestehenden Aleria-Projekt mit Quelleninventar und Identitätsabgleich. Für inhaltliche Quellenarbeit; reine Layoutänderungen und allgemeine Programmieraufgaben benötigen diesen Ablauf nicht."
---

# Aleria: Quellenübernahme

## Projekt und Auftrag bestimmen

Ermittle die Aleria-Projektwurzel aus dem aktuellen Arbeitsverzeichnis und seinen Vorfahren. Erkenne sie an `AGENTS.md`, `Stammbäume/` und `AleriaAlmanach/`; auf diesem Rechner liegt sie unter `E:\Aleria`. Löse alle folgenden Projektpfade gegen diese Wurzel auf, nicht gegen den Installationsordner des Skills. Fehlt die erwartete Struktur, kläre den Projektpfad, bevor du Quellen schreibst.

Lies die aktuelle `AGENTS.md` und die für das Ziel geltenden Unteranweisungen. Bestimme gelieferte Quellen, betroffene Personen/Häuser, gewünschten Endzustand und geltende Veröffentlichungsfreigaben. Neuere ausdrückliche Nutzerentscheidungen haben Vorrang vor älteren Importberichten und Standardvorlagen. Eine ausgeschlossene Altquelle erhält durch diesen Skill keine neue Evidenzpriorität.

Lies vor Familienänderungen `Stammbäume/DATENPFLEGE.md`, bei Hausseiten zusätzlich `Familien Häuser und Clans/HAUSSEITEN-VORGEHEN.md`, bei Figuren `CharakterDatenbank/README.md`. Nutze [die geprüften Quelleinstiege](references/quelleinstiege.md), um zuständige Module und vorhandene Methoden gezielt zu finden.

## Bestand und Belege sichern

- Suche vor einer Neuanlage nach bestehenden Familien-, Haus-, Personen-, Weltpersonen-, Beziehungs- und Laufzeitkennungen. Beziehe registrierte und bereits veröffentlichte Gegenakten ein. Ein fehlender lokaler Treffer beweist nicht, dass keine Online-Fassung existiert.
- Ordne Namensgleiche über Lebensdaten, Angehörige und belastbare Identitätsbelege zu. Weder gleicher Name noch gleiches Portrait allein erlaubt eine Zusammenführung. Unbekannte Daten sind kein Widerspruch und keine Aufforderung zur Ergänzung.
- Halte unveränderte Originale mit Herkunft, Dateipfad und bei Dateiübernahmen SHA-256 fest. Erfasse benannte Personen, Beziehungen, Sonderknoten und Bildzuordnungen zuerst als Inventar. Erfasse leere Platzhalter ausdrücklich als solche; mache daraus keine benannten Figuren.
- Trenne belegte Aussage, Quellenperspektive, offene Frage, Nutzerentscheidung und neuen Vorschlag. Dokumentiere Konflikte und ihre Behandlung so, dass spätere Korrekturen möglich bleiben. Übertrage religiöse Überlieferung oder fremde Landesbeschreibungen nicht still in heutiges Recht oder Tatsachen.

## Gezielt in das bestehende Modell übernehmen

Erhalte bestehende IDs, unabhängige Namensgleiche, Beziehungen und nicht beauftragte Daten. Verwende die vorhandenen Normalisierer, Identitätsfunktionen, Datenmodule und begrenzten Importer. Erzeuge keine zweite Parser-, Sanitizer- oder Registry-Logik und ändere erzeugte Dateien über ihre zuständige Quelle.

Prüfe vor jedem Import den tatsächlichen Schreibumfang. Ein vorhandenes Skript mit historischem Dateinamen ist kein allgemeiner Importer; auch ein argumentloser Aufruf kann schreiben. Bevorzuge einen belegten `--check`-Modus, wenn nur geprüft werden soll. Wähle bei neuen Einzelfiguren den begrenzten Import statt eines unbeauftragten Vollabgleichs.

Prüfe bei Namensgleichen außerdem die automatische Identitäts- und Familienzuordnung des gewählten Importers. Ein begrenzter Dateiumfang beweist keine sichere Personenauflösung. Schließe bei ungeklärten Fällen eine automatische Verschmelzung oder Familienverknüpfung vor dem Schreiben aus; bearbeite unabhängige Quellen weiter.

Bei Stammbaumänderungen bleiben Darstellung und Fachmodell getrennt: Mehrfachkarten erzeugen keine zweite Weltperson; Zeitsprünge keine erfundenen biologischen Generationen; Pflege, Adoption und biologische Abstammung behalten ihre Typen. Prüfe betroffene Gegenakten zusammen. Erhöhe Quellrevisionen bewusst und erhalte lokale Ergänzungen sowie nicht verwaltete Felder gemäß dem vorhandenen Upgradevertrag.

Bei Hausinhalten pflege gemeinsame Texte in der zuständigen `haus.content.mjs` und erzeuge die Hausseite und Bio mit dem vorhandenen Builder. Übernimm ausgeschlossene Altstammbäume oder Militärstatistiken nicht über Begleittexte erneut. Neue Länderansichten folgen dem bestehenden Länder-Vorbereitungsablauf; die Quellenaufnahme ersetzt dessen Seitenarchitektur nicht.

Bei Figuren bleibt Firestore die Laufzeitquelle für Online-Bearbeitungen. Eine lokale Quellenübernahme schreibt keine produktiven Inventare oder Spielwerte. Bereits erfolgte Vergaben und einmalige Claims werden nicht erneut ausgeführt. Löse erforderliche Online-Inhaltsänderungen nur im tatsächlich beauftragten Umfang über den dafür vorgesehenen Ablauf.

## Öffentlichkeit und Abschluss

Halte lokale Vollquellen und öffentliche Projektion getrennt. Eine technische Snapshot- oder Registerdatei ist nicht automatisch veröffentlichbar. Wende die aktuellen Ausschlüsse auch auf neue Testdaten, Diagnosekopien und Suchindizes an; sichere Originalquellen am vorgesehenen lokalen Ort. Erweiterte öffentliche Freigaben übernehmen keine geheimen Identitäten oder privaten Fallinformationen.

Prüfe Quellenvollständigkeit, stabile Identitäten, Gegenbeziehungen, Revisionen und betroffene Nachbarfelder mit den vorhandenen Fachprüfungen. Bei geänderter Darstellung sind reale lokale Browser- und Bildkontrollen nötig; Modelltests ersetzen sie nicht. Erfülle die aktuell vorgeschriebenen Prüfungen, ohne historische Erfolgszahlen als neue Ergebnisse auszugeben.

Die Quellenübernahme allein löst keinen Push oder Deploy aus. Liegt dafür bereits eine gültige Freigabe vor, führe den bestehenden isolierten Releaseablauf aus, ohne dieselbe Zustimmung erneut zu verlangen. Ist eine inhaltliche Entscheidung für die korrekte Umsetzung unverzichtbar und unbelegt, frage gezielt danach; unabhängige Arbeit läuft weiter.

Berichte knapp: übernommene Inhalte, erhaltene Identitäten/Originale, konkrete Konflikte oder offene Entscheidungen, tatsächlich ausgeführte Prüfungen und Veröffentlichungsstand. Vollständige Belege bleiben im zum Auftrag gehörenden Quelleninventar und Diagnoseordner.
