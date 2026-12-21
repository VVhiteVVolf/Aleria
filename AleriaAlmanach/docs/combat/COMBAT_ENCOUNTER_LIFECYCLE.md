# Kampfankündigung und Abschluss

Die Ablaufbeschreibung stammt vom 5. September 2026. Die lokale Darstellung der Kampfberichte wurde am 20. Dezember 2026 überarbeitet.

## Kampfbericht im Handbuch

Die Ankündigung zeigt die Aufstellung je Partei mit den beim Eintritt erfassten TP. Die Leiste des laufenden Kampfs lässt sich über den Titel aufklappen. Verwaltung und Abschluss sind auch bei geschlossener Liste erreichbar.

Im Fazit gehört jede Figur zu einer Zeile. Die Spalten Figur, Handlungen und Schaden lassen sich sortieren. Auf schmalen Bildschirmen stehen die Werte untereinander. Der Balken zeigt die verbliebenen TP relativ zum letzten bekannten Maximum. Die Differenz bezieht sich auf den Eintritt der jeweiligen Figur. Die Summe des verursachten Schadens stammt aus den erfassten Handlungen. Sie kann von den verlorenen TP abweichen. Wirkungen aus Herausforderungen werden gesondert ausgewiesen.

„Bilanz je Partei“ erscheint bei Gruppen mit eindeutiger Zuordnung aller Zeilen. „Kampfstände vergleichen“ stellt die gespeicherten Werte bei Eintritt und Abschluss gegenüber. Dazu gehören auch temporäre TP, längerfristige Vorräte, Zustände, Konzentration und Kanalisierung. Bei einer Änderung des Ausgangs bleiben Sortierung und aufgeklappte Abschnitte in der Vorschau desselben Kampfes erhalten.

Die Darstellung verwendet die [Kampfzeichen](../art/kampfbogen-20261220/generation-prompts.json) und die gemeinsamen Zeichen für Kampfwerte, Ressourcen und Zaubergrade. Die Anzeige liest ausschließlich die vorhandenen Kampfbelege. Der Regressionstest liegt in [combat-encounter-report.test.mjs](../../tests/combat-encounter-report.test.mjs).

## Ablauf

- **Eröffnen:** Titel, optionaler Erzählertext, regulärer Kampf/Duell/Übungskampf, Beteiligte und Seiten. Die Figuren der Szene stehen zuerst; eine Suche durchsucht das gesamte Register. Ausgewählte Figuren erhalten zunächst eigene Seitennamen. Gleiche Namen bilden eine Partei.
- **Laufender Kampf:** Eine Leiste über der Beitragsliste und Schaltflächen an der ursprünglichen Ankündigung öffnen die Verwaltung oder den Abschluss. Start und Ende bleiben getrennte Beiträge derselben Kampfkennung.
- **Abschließen:** Kampfstände prüfen, Sieg/Unentschieden/Abbruch und einen Grund angeben, optional Erzählertext schreiben, Vorschau prüfen und veröffentlichen. Ein eindeutiger Kampfstand kann einen Sieger vorschlagen. Kampfunfähigkeit löst keinen automatischen Abschluss aus.
- **Fazit:** Ergebnis, Grund, TP bei Eintritt und Abschluss, ausgewertete Handlungen, verursachter Schaden, dokumentierte Handlungs- und Reaktionskosten, besondere Treffer/Kampfunfähigkeit und EP. Eine Mehrzielhandlung zählt als eine Handlung. Frühere Ankündigungen ohne Eintrittssnapshot zeigen unbekannte Anfangswerte ausdrücklich als „nicht erfasst“.
- **EP:** Übungskämpfe ohne EP als Vorgabe; bewusst aktivierbar. Unentschieden und Abbruch vergeben keine Sieg-EP. Die Vorschau verwendet dieselbe Aufteilung wie der Server. Der Server ermittelt Profilwerte und das endgültige Fazit selbst.

## GOD-Modus für einzelne Beteiligte

Die Spielleitung kann unter **Kampf eröffnen** oder **Beteiligte verwalten → Kämpfer hinzufügen** bei einer Figur oder Kreatur **GOD-Modus** ankreuzen. Das wählt die Figur mit aus. Die Auswahl ist freiwillig und unabhängig von Stufe, Karte und Vollständigkeit des Kampfbogens. Ohne hinterlegte Waffe steht der gewöhnliche Nahkampf zur Verfügung.

- Angriffe gegen die Gegenseite treffen auch bei einer natürlichen 1. Bei einem Schadenszauber verhindert eine erfolgreiche Rettung den Treffer ebenfalls nicht. Der erste Treffer setzt reguläre und temporäre TP auf 0 und markiert das Ziel als besiegt. Über den Tod entscheidet weiterhin die Spielleitung.
- GOD-Figuren verlieren durch Angriffe, Fallen oder laufende Schadenseffekte keine TP. Der Schutz hat Vorrang, wenn zwei GOD-Figuren gegeneinander antreten. Auch eine Figur mit 0 TP kann in diesem Modus antreten.
- Bei Flächen zählt die Seite jedes einzelnen Ziels. Für Verbündete gelten die gewöhnlichen Wirkungen. Heilung bleibt Heilung. Reichweite, Sicht, Bewegung, Aktionskosten und Reaktionsbereitschaft bleiben erhalten. Das gilt auch für [Gelegenheitsangriffe](KAMPFKARTE_ZIELE_UND_RUECKZUG.md).
- Der Modus endet beim Ausscheiden oder mit dem Kampfabschluss. Beim erneuten Beitritt ist eine neue Wahl erforderlich. Das Charakterprofil behält seine eigenen Werte.

Die Serverfunktion prüft die Rolle der Spielleitung bei der Eröffnung und beim Beitritt. Nur `admin` und `moderator` dürfen den Modus vergeben. Der Beitrag bezieht die Entscheidung aus der bestätigten Kampfliste. Die Regeln liegen in [combat-god-mode.js](../../modules/combat/combat-god-mode.js). Die [Regeltests](../../tests/combat-god-mode.test.mjs) und [Transaktionstests](../../../firebase/functions/tests/combat-god-mode.test.js) decken auch die Rücknahme und manipulierte Angaben im Wurfergebnis ab.

## Zuständigkeiten

`modules/combat/combat-encounter-model.js` besitzt Ereignisse, Parteizugehörigkeit und Replay. `combat-encounter-lifecycle.js` validiert Übergänge und übernimmt Teilnehmerdaten aus ihren autoritativen Quellen. `combat-encounter-summary.js` erstellt begrenzte, deterministische Snapshots und Statistiken; `combat-encounter-outcome.js` besitzt Ergebnisbegriffe und Vorschläge.

`modules/combat-encounter/` besitzt Dialog, lokale Entwürfe, Kandidatenauswahl, Fazitdarstellung und Szenenleiste. Der Kommentar-Renderer übergibt nur Host, Szene und vollständige Historie an die Leiste. Firebase-Zugriffe bleiben im vorhandenen Backend. Die gemeinsamen Mechanikmodule werden über `firebase/functions/scripts/sync-almanach-mechanics.mjs` synchronisiert.

## Behobene Fehler

- Normalisierte Statusformulare überschreiben gespeicherte EP-Werte, Profilquellen, Namen und Anfangswerte nicht mehr.
- Das Ende bereinigt kampfgebundene Zustände nur bei Beteiligten bzw. der betreffenden Aura. Außenstehende behalten ihre Zustände. Trefferpunkte und verbrauchte Ressourcen werden nicht aufgefüllt.
- Sieger werden nicht mehr ohne Anhaltspunkt als erste Partei vorausgewählt. Aufgabe ist ein eigener Teilnehmerstatus.
- Verdeckte Abschlussfelder bleiben bei der Eröffnung auch unter den Dialog-CSS-Regeln verborgen.
- Suchfilter, Seitennamen und Statusentwürfe bleiben beim Wechsel der Verwaltung erhalten. Die Speichern-Schaltfläche wird beim erneuten Öffnen freigegeben.
- Neue bestätigte Szenenbeiträge machen eine offene Vorschau ungültig. Die Aktualisierung erhält Titel und Erzählertext und lädt die Kampfstände erneut. Der Server prüft die mitgesendete Revision innerhalb der Transaktion.
- Ein bereits beendeter Kampf kann nicht erneut abgeschlossen oder mit derselben Kennung eröffnet werden. Persistente Profile dürfen nicht mehrfach unter verschiedenen Akteurkennungen teilnehmen; eigenständige Kreaturinstanzen bleiben erlaubt.
- Der Server hängt Kampfereignisse hinter die ausgewertete Historie. Ein zurückdatierter Abschluss kann dadurch den Kampf nicht nachträglich wieder aktiv erscheinen lassen.
- Die Kämpferliste behält im hohen Abschlussdialog ihre Höhe. Das Fazit passt sich der verfügbaren Breite des Dialogs oder der Szene an.

## Frühere Prüfung vom 5. September 2026

- Frontend: **440/441 Tests bestanden**. Unveränderter, bereits vorher bestehender Fehler in `tests/dashboard-rendering.test.mjs:64`: Erwartung „Die Chronik von Cenyr“ passt nicht zur gerenderten Archivübersicht.
- Backend: **84/84 Tests bestanden**.
- Zwölf neue Frontend-Regressionstests für Übergänge, EP-Daten, Außenstehende, Mehrzielhandlungen, Reaktionskosten, spätere Beitritte, sichere Textdarstellung und echte Profile von Gildas Gafyr/Gawain Draig. Zwei neue Backend-Prüfungen für Reihenfolge und veraltete/doppelte Abschlüsse.
- Browser: temporäre lokale Szene mit echten Charakterexporten und lokalem Speicherersatz. Eröffnung, eindeutiger Siegvorschlag, 1100-EP-Vorschau für Gawains Profil, standardmäßig 0 EP im Übungskampf, Entwurfserhalt, veraltete Vorschau, Aktualisierung, Doppelklick, Abschlussbeitrag, Unentschieden und Abbruch geprüft. Darstellung bei 1280×1000 und 390×844 geprüft.
- Produktionsbuild erfolgreich; vorhandene Warnung zu großen Bundles bleibt bestehen.
- Temporäres Szenenmodul, Browserprofil, Testskripte und Screenshots entfernt; Testserver beendet. Keine Firebase-Testbeiträge oder Profiländerungen vorgenommen.

Für den gemeinsamen Betrieb müssen Frontend und aktualisierte Firebase-Funktion `commitCombatEncounter` veröffentlicht werden. Die bisherigen Live-Daten werden durch diese lokale Änderung nicht migriert.
