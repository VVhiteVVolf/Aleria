# Figurenregister: Suchbestand und vollständige Akten

`character-directory.js` besitzt ausschließlich den lesenden Registerbestand,
Ladezustand, Wiederholung und gezieltes Nachladen. Die eingefrorene Schnittstelle
ist die Brücke für die bestehenden klassischen Skripte. Der Suchbestand wird
niemals in `_characters` oder einen Schreibweg übernommen.

`character-directory-firebase.mjs` liest mit der vorhandenen Firebase-Anmeldung
höchstens 200 Datensätze pro Antwort und einer festen Feldmaske. Inventar,
Kampfprofil, Avataralben und Biografietexte fehlen ausdrücklich in dieser
Projektion. Alle kleinen Suchdatensätze werden schrittweise vervollständigt;
währenddessen kennzeichnet die Oberfläche die noch unvollständige Suche.
Pro Dokument bleibt dies ein Firestore-Lesezugriff; es wird keine Verringerung
der berechneten Dokumentlesezugriffe behauptet.

`character-directory-local.mjs` liest den vorhandenen Index
`CharakterDatenbank/registry.json` mit einer Anfrage. Er enthält die Suchdaten und die lokale
Reiterbelegung. Der Reiter zeigt diese Figuren schon während des Online-Abgleichs.
Identische Weltpersonen werden beim Eingang der Online-Einträge über ihre
Kennungen und registrierten Aliasse zusammengeführt. Gültige Suchzeilen stehen
auch bei einem teilweise veralteten Index sofort bereit. Fehlende Suchzeilen
werden aus den betroffenen Einzelakten ergänzt. Bei einer nicht erreichbaren
Einzelakte kann der vollständige Snapshot die fehlenden Daten liefern. Ältere
Indexversionen ohne Suchzeilen verwenden den bisherigen Ladeweg. Die
Profilansicht liest ihre vollständige lokale Akte bei der ersten Anforderung.

`character-directory-fields.mjs` definiert die verfügbaren Suchfelder. Die
Figurendatenbank aktualisiert die Projektion beim Archivabgleich und beim gezielten
Import. `node CharakterDatenbank/scripts/sync-character-directory.mjs --check`
prüft den abgeleiteten Index. `--write` baut seine Suchdaten aus dem bestehenden
Snapshot neu auf.

Beim Öffnen einer Akte lädt der bisherige SDK-Gateway nur deren Kennung.
Gleichzeitige Anfragen teilen einen Vorgang. Tatsächliche Teilbereichsänderungen
während des Abrufs erhalten Vorrang, ohne die übrigen Serverfelder zu ersetzen.
Fehlende, widersprüchliche oder zyklische Hauptakten öffnen kein leeres Formular.
Szenen, Gesamtexport, Verwaltung und der ausdrücklich angewählte Beschreibungsfilter
verwenden weiterhin ihren vollständigen Datenweg. Ein Einzellesen markiert den
Gesamtbestand nicht als geladen.

Suche, Sortierung und Fachfilter gehören `character-register-views.js`.
Kategorien gehören `character-category-browser.js`: zunächst 24 Kategorien,
jeweils 36 Figuren pro Ergebnisseite. Die Suche kombiniert Wörter unabhängig von
Reihenfolge und Akzenten. Register-CSS gehört `character-register.css`,
Kategorien und Ergebniszeilen `styles/character-categories.css`; Profil-CSS bleibt
in `styles/characters.css`.

Alle 15 Register-Icons sind eigens erzeugt und über `character-register-icons.js`
zugeordnet. Aktive Dateien liegen in `IconOrdner/ReiterIcons/Charakterregister/`;
Originale, vollständige Prompts und Prüfsummen unter
`docs/art/register-navigation-20261113/`. Echte Hauswappen behalten Vorrang.

Der Stammbaum-Import gehört `../character-genealogy/`. Er startet mit einer
Baumauswahl; die Gesamtsuche wird ausdrücklich angefordert. Maximal 40 Personen
stehen gleichzeitig im DOM. Mobil wechseln Liste und Vorschau mit Rücksprung.
Der vollständige Suchbestand schützt den Dublettenabgleich; eine Verknüpfung mit
einer vorhandenen Akte lädt vor dem Schreiben deren vollständigen Zustand.

Fachprüfungen: `character-directory.test.mjs`, `character-register-views.test.mjs`,
`genealogy-import-catalog.test.mjs` und vorhandene Nachbarprüfungen. Der echte
Browserlauf `tests/register-overview.browser.mjs` verwendet 5.000 künstliche
Figuren, einen lokalen In-Memory-Schreibadapter und blockiert externe Requests.

## Figurenbögen im Handbuch

Die Register, die Aktionsleiste und das Profil gehören zu
[`character-handbook.css`](character-handbook.css). Biographie und Avatar-Sets
haben eigene Stylesheets im selben Verzeichnis. Die Fachansichten liegen bei
[`combat-sheet`](../combat-sheet/combat-handbook.css),
[`character-inventory`](../character-inventory/inventory-handbook.css) und
[`creatures`](../creatures/creature-handbook.css). Der Inventarbogen ist
in beiden Dialogen eingebettet.

Die neun [Vektorsymbole](../../public/assets/archive-handbook/werkzeuge/)
`akte-*-v1.svg` vom 18. Dezember 2026 sind direkt gezeichnete SVG-Quellen
und zugleich die Webfassungen. Profil, Chronik, Masken, Gepäck und Klingen
kennzeichnen die fünf Register. Stammbaum, Import, Export und Löschen ergänzen
die Werkzeuge. Beide Dialoge beziehen sie über die `--folio-*`-Variablen.
Die nutzenden Stylesheets liegen auf derselben Verzeichnistiefe.
Papier, Leder, Tasten, Rahmen und weitere Zeichen stammen aus dem
[Handbuch vom 15. Dezember](../../docs/art/almanach-handbuch-20261215/README.md).
Porträts und Gegenstandsbilder kommen weiterhin aus den jeweiligen Akten.

Der eigene [Registerrahmen](../../public/assets/archive-handbook/werkzeuge/akte-registerrahmen-v1.svg)
wird bei 16 Pixeln geteilt. Nur die geraden Randstücke wachsen mit der Taste.
Das Siegel der Zaubergrade und die Ressourcen stammen aus der
[Zauberzeichensammlung](../../../Magie/docs/zauberzeichen-20261218/README.md).
