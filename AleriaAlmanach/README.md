# Aleria-Almanach

Im [Almanach](AleriaAlmanach.html) führen das Archiv und die Seitenregister
zu Modulen, Figuren und Szenen. Im [Abenteuerjournal](quests.html) lassen
sich Aufträge ansehen und Reisen fortsetzen.

## Fachhandbücher

| Aufgabe | Einstieg |
| --- | --- |
| Inhalte finden und die Startseite verstehen | [Archiv](modules/archive/README.md) und [Dashboard](modules/dashboard/README.md) |
| Modulseiten gestalten und speichern | [Vorlagen und Vorbilder](docs/module-template-layout.md) und [Modulspeicherung](modules/module-store/README.md) |
| Beiträge schreiben oder importieren | [Kommentare und Szenenbeiträge](modules/comments/README.md) |
| Aufträge öffnen und Gruppen verwalten | [Quests und Abenteuer](modules/quests/README.md) und [Gruppenkonto](modules/landing/GROUP_ACCOUNT.md) |
| Waren kaufen, verkaufen oder übergeben | [Schnellkauf](modules/catalog-purchase/README.md), [Szenenhandel](modules/scene-trade/README.md) und [Szeneninventar](modules/scene-inventory/README.md) |
| Termine und Kalenderansichten pflegen | [Kalender](modules/calendar/README.md) |

## Lokal starten

Mit installierten Abhängigkeiten im Projektstamm ausführen.

```powershell
npm --prefix AleriaAlmanach run dev
```

An die von Vite ausgegebene lokale Adresse den Pfad
`/AleriaAlmanach/AleriaAlmanach.html` oder `/AleriaAlmanach/quests.html`
anhängen. Auch eine lokal aufgerufene Seite kann Online-Dienste erreichen.
Für Buchungen und andere Schreibtests lokale Testdaten oder Emulatoren
verwenden.

## Änderungen prüfen

Je nach betroffenem Bereich den passenden Befehl im Projektstamm ausführen.
Weitere Fachtests stehen im jeweiligen Handbuch.

```powershell
npm --prefix AleriaAlmanach run test:startup
npm --prefix AleriaAlmanach run check:templates
npm --prefix AleriaAlmanach run check:quests
```

Die verfügbaren Befehle stehen in der [Paketkonfiguration](package.json).
Für die Freigabe des Einstiegs und das Verhalten bei Verbindungsproblemen
ist die [Ladeanzeige](modules/loading-screen/README.md) zuständig.
