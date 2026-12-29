# Kommentare und Szenenbeiträge

## Fremde Stimme innerhalb eines Beitrags

`comments-foreign-voice.js` besitzt den festen Silhouettenkatalog und die
Normalisierung von `foreignVoiceName` (optional, höchstens 80 Zeichen) und
`foreignVoiceAvatarId`. Der Katalog enthält 23 Silhouetten: je drei Jungen,
Mädchen, Frauen und Männer, zehn Rollen sowie eine neutrale Person. Die Rollen
sind Alte Frau, Alter Bürger, Dirne, Diener, Stadtwache, Ritter, Söldner,
Räuber, Ritter Variante und Söldner Variante. Die ursprünglichen IDs
`boy`, `girl`, `woman`, `man` behalten ihre Bilder; die zwei Varianten je Gruppe
tragen die Endungen `-2` und `-3`. `person` bleibt die letzte Auswahl und der
Standard für fehlende oder unbekannte IDs. Alle Namen und Bildpfade werden
aus diesem gemeinsamen Katalog abgeleitet.
Ein leerer Name erscheint als **Fremde/r**. `comments-foreign-voice-ui.js` liefert
die gemeinsamen Erstellen-/Bearbeiten-Steuerelemente; Eingaben laufen durch die
bestehende Abschnittsdelegation. Der State bleibt im jeweiligen Abschnitt.

Die Beitragsfigur bleibt Autorin des gesamten Posts. Ein Abschnitt der Art
`foreignvoice` ist eine beiläufige andere Stimme ohne eigene Figurenakte und
ohne Profil- oder Kampfzuordnung. Eigene Bildsets und Emotes stehen dort nicht
zur Auswahl. Speichern, Entwürfe und Bearbeiten erhalten nur die feste Auswahl;
die Anzeige leitet Bild und Namen immer aus diesen Feldern ab, auch bei älteren
oder von außen importierten abweichenden Portrait-/Identitätsfeldern.
Die Charakterauswahl sowie normale Nachbarabschnitte behalten ihre bisherige
Verantwortung. Die Aktivitätsvorschau verwendet dieselbe feste Darstellung.

Auch im Erzähler-Modus stehen `foreignvoice` und `secretaction` beim Erstellen
und Bearbeiten zur Verfügung. Der gesamte Beitrag bleibt ein Erzählerbeitrag;
die beiden Abschnittsarten behalten ihre eigene Darstellung und Links-/Rechtswahl.
Eine Erzähler-Geheimaktion trägt am Abschnitt `commentMode: 'narrator'` und
erscheint als **Unbekannte Gestalt** ohne Porträt- oder Profilzuordnung. Der
Renderer ignoriert geerbte Figurenfelder und Emotemarker in diesem Kontext.
Normale Handlungen und das bestehende Einfügen von Szenengegenständen bleiben
Erzählerabschnitte mit ihrem bisherigen Verhalten. Figuren-Geheimaktionen
verwenden weiterhin ihre bestehende Darstellung.

Die Fachregression liegt in `tests/comment-foreign-voice.test.mjs`.

## Verbindung und Wiederanbindung

`comments-backend.js` besitzt den lokalen Ersatzspeicher und die Wiederverbindung.
Ein Starttimeout sperrt den später verfügbaren Onlineadapter nicht. Wartende
Bereitschaftslistener und Timer werden nach ihrem Abschluss entfernt.

Offene Lesequellen werden getrennt als `comments`, `turn` und `sidebar` verfolgt;
`backend` bezeichnet andere vorübergehend auf lokale Bereitschaft angewiesene
Aufrufer. Ein erfolgreicher Redestab darf keine noch ausstehende Kommentarladung
quittieren. Die Leseaufrufe übergeben dafür `getCommentBackend({ source })`.

## Ereignisse und Verantwortung

- `aleria:comment-backend-reconnect` auf `document`, `detail.sources`: fordert nur
  die betroffenen Leser zur erneuten Anbindung auf. Mehrere `fb-ready`-/`online`-
  Impulse werden zusammengefasst.
- `aleria:comment-backend-connected`, `detail.source`: bestätigt einen tatsächlich
  erfolgreichen Lesevorgang des Firebase-Adapters. Die Existenz von `window._fb`
  genügt nicht; ein offline verfügbarer Cache hebt die Offlineanzeige nicht auf.
- `comments-thread.js` erneuert ausschließlich den aktuellen sichtbaren,
  gebundenen Thread. Ein gesunder Kommentarlistener wird weiterverwendet; ein
  allein gescheiterter Redestab erneuert nur seine eigene Bindung.
- `sidebar-feed.js` besitzt seinen eigenen Abruf. Veraltete Antworten und Fehler
  dürfen weder DOM noch Verbindungsstatus verändern. Sein Remoteabruf verwendet
  `loadRecentComments(limit, { throwOnError: true })`, damit ein Ladefehler nicht
  als erfolgreicher leerer Bestand erscheint. Andere Aufrufer behalten den
  bisherigen Fehlervertrag.

Temporäre Fehler erhalten höchstens fünf automatische Versuche mit wachsenden
Abständen. Offline wird nicht weiter abgefragt; ein späteres Online-/Ready-Ereignis
kann eine neue Episode starten. Berechtigungs-, Authentifizierungs- und andere
ausdrücklich terminale Fehler erzeugen keinen automatischen Wiederholungssturm.

Bereits geladene Beiträge bleiben während einer Unterbrechung sichtbar. Bei der
Wiederverbindung liest `comments-thread.js` die mit `localOnly` markierten
Beiträge erneut aus dem lokalen Speicher. Damit erscheinen auch nachträgliche
lokale Änderungen. Bei gleicher ID zeigt die Ansicht die Online-Fassung einmal
an. Lokale Beiträge und Entwürfe bleiben im Browser und werden bei diesem
Abgleich nicht automatisch versendet.

Der Leserbereich wird aktualisiert, ohne das Kommentarformular neu aufzubauen.
Ein bestehendes Abonnement für denselben Thread bleibt nach dem Speichern
aktiv. Verspätete Antworten einer verlassenen Szene oder eines geschlossenen
Dialogs werden verworfen.

## Kommentare und Redestab importieren

Der ergänzende Import ist im lokalen Entwicklungsstand vom 13. Dezember 2026
dokumentiert. Online müssen Oberfläche und Importfunktion zusammenpassen.

Einzelne Kommentarbereiche und [Modulpakete](../module-store/README.md)
verwenden denselben ergänzenden Import in `comment-import.mjs`. Bei einem
anderen Ziel werden die Threadverweise angepasst und die Kommentar-IDs um
eine Zielkennung ergänzt. Ältere Beiträge ohne ID erhalten eine Kennung aus
Inhalt und Position in der Datei. Für einen erneuten Versuch dieselbe Datei
und dasselbe Ziel verwenden.

Der Import überspringt vorhandene Kommentar-IDs auch dann, wenn sie zu
einem anderen Thread gehören. Ein vorhandener Redestab bleibt ebenfalls
erhalten. Doppelte IDs innerhalb derselben Importliste führen zu einer
Fehlermeldung. Die Zusammenfassung zählt ergänzte und übersprungene Datensätze.

Online dürfen `admin` und `moderator` diesen Import ausführen. Die Function
`importBackupRecords` prüft jeden Abschnitt innerhalb einer Transaktion und
legt nur fehlende Datensätze an. Dazu muss sie `preserveExisting` und
`missingRecords` unterstützen. Bei einer älteren Version bricht der Import ab.
Die ausdrückliche Wiederherstellung eines Vollbackups ist ein eigener Vorgang
und kann bestehende Daten ersetzen.

## Prüfungen

Die Regressionen zur Verbindung liegen in `AleriaAlmanach/tests/comment-connection-recovery.test.mjs`
und sind in der bestehenden Prüfgruppe `almanach-runtime` eingebunden. Ergänzende
Prüfungen schützen Kommentartransaktionen, Abonnementwiederverwendung, die
Aktivitätsprojektion und den kompakten Synchronisationsstatus. Der lokale
Browserablauf samt synthetischen Daten und Sichtbelegen liegt für diesen Fix unter
`diagnostics/comments-loading-20261105/fix-browser/`.

Die Importtests lassen sich vom Projektstamm aus getrennt ausführen.

```powershell
node --test AleriaAlmanach/tests/module-import-persistence.test.mjs
node --test firebase/functions/tests/import-missing-comment-records.test.js
```

## Fazit als Szenenbericht

`comments-fazit-render.js` normalisiert weiterhin das bestehende Fazitformat.
Alte Berichte bleiben ohne Migration les- und bearbeitbar. Gespeicherte Berichte
und die Vorschau verwenden denselben Renderer; nur die Vorschau bekommt
Bearbeitungssprünge. Die Berichtsgestaltung liegt in
`styles/comments-fazit-report.css`, die Werkbank in `styles/comments-fazit.css`.

Die Werkbank bietet Schreiben, Nebeneinander und Vorschau; auf kleinen
Bildschirmen Schreiben oder Vorschau. Ihre Ansicht bleibt am Dialog,
nicht in den Kommentardaten. Die vier Abschnittsvorlagen ergänzen jeweils eine
Überschrift und den passenden Inhalt als einen rückgängig machbaren Schritt.
Freie Absätze, Listen, Icons, Personen, Verbindungssymbole und vorhandene
Darstellungsoptionen bleiben verfügbar. Entwürfe, Verlauf, Verschieben und
Speicheradapter behalten ihre bisherigen Verantwortlichkeiten.
Das Menü zum Hinzufügen von Abschnitten startet mobil eingeklappt. Sein
Öffnungszustand bleibt bei den laufenden Editoraktualisierungen erhalten.

## Optionale gemalte Sprechblasen

Der persönliche Haken **Frames** sitzt direkt neben dem Würfel in interaktiven
Szenen und schaltet die experimentelle Darstellung sofort um. Er startet aus.
`comment-bubble-preference.js` kapselt den Zustand und speichert die Wahl unter
`aleria-comment-bubble-art-enabled-v1` im Browser; sie gilt auch beim Szenenwechsel
und wird zwischen Tabs synchronisiert. Ohne verfügbaren Speicher funktioniert
das Umschalten für die aktuelle Ansicht weiter. Derselbe persönliche Haken steht
zusätzlich in beiden Moduleditoren und in den Schreib-/Bearbeitungsdialogen.
`data-comment-bubble-control` markiert deren statische Einfügepunkte;
`data-comment-bubble-surface` markiert die synchronisierten Vorschauflächen.
Alte `sessionAnimatedBubbles`-Felder bleiben als Daten erhalten, steuern die
persönliche Ansicht aber nicht mehr. Keine dieser Auswahlen wird im Modul gespeichert.

`comments-page.js` setzt die Eigenschaft am lokalen Szenencontainer;
`styles/comment-bubble-art.css` besitzt die davon abhängigen Regeln.
Zwölf transparente Rasterrahmen decken sämtliche normalen Kommentarblasen ab:
Rede (auch Fremdsprache/Fremde Stimme), Gedanken, Flüstern, Rufen, Schauspiel,
Handlungen (auch Geheim-/Kampfhandlungen und kompakte Interaktionen), Flirt,
Gebet, Gesang, Tiersprache, Telepathie/Zauberformeln und Wahnsinn.
Die gemeinsame Basis besitzt einen neutralen Redeframe; neue Arten bekommen
dadurch ebenfalls eine neue Kontur. Erzähler und strukturierte Ereigniskarten
behalten ihre eigene Lesedarstellung. Inhalt und Beschriftung
bleiben HTML. Die Animation betrifft nur das dekorative Leuchten; reduzierte
Bewegung wird berücksichtigt. Quellen und Bildmanifest liegen unter
`assets/speech-frame-lab`, Prompts unter `docs/art/speech-frame-lab`.

## Benannte Kommentarseiten

Unter jedem normalen Szenenkommentar steht „Kommentare davor bündeln“.
Der Dialog nennt die Anzahl und bündelt standardmäßig die noch ungebündelten
Kommentare vor dieser Grenze. Der Grenzkommentar und frühere benannte Seiten
können ausdrücklich mit einbezogen werden. Eine benannte Seite unterliegt
nicht der normalen 75-Kommentare-Aufteilung. Umbenennen und Auflösen stehen
an der Seitennavigation sowie in der Seitenverwaltung; Kommentare werden dabei
weder verschoben noch gekürzt oder gelöscht.

`comment-page-bundles-model.mjs` besitzt Grenzauflösung und Mutation, der
Controller die lokale Ansicht und Abonnements, `comment-page-bundles-ui.mjs`
ausschließlich den Dialog und `comment-page-bundles-firebase.mjs` den Adapter.
Der vorhandene Paginator verwendet diese Gruppen und behält außerhalb davon
seine bisherigen Tagesgrenzen und Seitengröße. IDs sind primäre Anker;
gespeicherte Reihenfolge/Zeit dienen bei gelöschten Grenzen als Rückfall.
Unauflösbare importierte Grenzen bleiben in der Verwaltung bearbeitbar,
während ihre Kommentare normal angezeigt werden.

Die gemeinsame Darstellung liegt ausschließlich unter
`comment_turns/<threadId>.commentPageBundles`. Bestehende Szenensicherungen
und deren Import erhalten dieses Metadatenfeld. Der authentifizierte Callable
`commitCommentPageBundle` schreibt nur dieses Feld, auch nach Sitzungsende;
Redestab, Sicherungen, Kommentare und Spielwerte bleiben unverändert. Er verlangt
keine Admin- oder Besitzerrolle. Eigene Revision und Auftragskennung mit
Inhaltshash verhindern doppelte Bestätigungen und das Überschreiben einer
gleichzeitigen Änderung. Fehler lassen den eingegebenen Titel im Dialog stehen;
„Einteilung aktualisieren“ lädt die aktuelle Fassung vor einem neuen Versuch.
Es gibt keine stille rein lokale Speicherung und keine Lockerung der Regeln.

Fachprüfungen: `comment-page-bundles.test.mjs` und das gleichnamige Backendtest,
ergänzt um die isolierte Firestore-/Zweibrowser-Integration unter
`diagnostics/frame-fit-comment-bundles-20261113/`. Die Quellenprüfung läuft in
`scene-presentation`, das Backend im regulären Functions-Predeploy.

Die Seitenverwaltung stellt die Zahl der Kommentare pro regulärer Seite für
die jeweilige Szene ein (1–1000, Standard 75). Reguläre Seiten lassen sich
benennen. „Neue Seite“ legt eine dauerhafte Grenze nach dem letzten Kommentar
an; beim Bündeln kann dieselbe Folgeseite atomar mit angelegt werden. Sie bleibt
auch leer erreichbar und nimmt nachfolgende Kommentare auf. Seitengrenzen
lassen sich aufheben, ohne Kommentare zu löschen. Namen und Seitengrenzen
bleiben auch bei einer späteren Änderung der regulären Seitengröße erhalten.

Optional tragen reguläre Seitengrenzen ein Aleria-Datum mit Uhrzeit. Der Adapter
`comment-page-time.mjs` bindet dies in die bestehende Szenenuhr ein, einschließlich
der zunächst leeren Folgeseite. Ohne Zeitanker läuft die vorherige Zeit weiter.
Es entstehen weder künstliche Kommentare noch Regenerations-/Kampftransaktionen.
Metadatenschema 2 liest Schema 1 vollständig; alte Clients können Schema 2 nicht
bearbeiten und dadurch dessen neue Felder nicht versehentlich verwerfen.

## Kompakte Szenenbedienung

`styles/session-controls-compact.css` besitzt die kleinere Szenennavigation,
Uhr-/Werkzeugbuttons, Suche, Redestab- und Einfügeleisten. Die Einleitung startet
eingeklappt. Auf schmalen Ansichten wird das Szenenbild als kleinerer Streifen
gezeigt. Die bisherige Mindesthöhe des Kommentarbereichs wird innerhalb einer
Szene aufgehoben, damit Header und Footer im verfügbaren Raum bleiben.
Schrift- und Avatarregler behalten ihre Bedeutung; Dialogtexte werden
dadurch nicht verkleinert. Andere Modulseiten sind nicht betroffen.

Fachprüfungen: `fazit-block-editor.test.mjs`, `scene-presentation.test.mjs` und
`comments-controls.test.mjs`, gemeinsam in der nativen Gruppe
`scene-presentation`. Der lokale Browserbeleg für diesen Ausbau liegt unter
`diagnostics/fazit-redesign-20261112/`.

## Begrenzte Optimierung der Szenendarstellung

Die Ungelesen-Zusammenfassung wird in `scene-read-state.js` einmal je
Kommentar-Render aus dem aktuellen sichtbaren Bestand berechnet. Der Renderer
reicht sie an die einzelnen Beitragszeilen weiter. Es gibt keinen dauerhaften
Historiencache; Bearbeitung, Löschung, neue Beiträge und Szenenwechsel werden
weiterhin unmittelbar aus dem aktuellen Bestand ausgewertet. Technische
Regenerationsereignisse bleiben aus der sichtbaren Ungelesen-Anzeige entfernt.

`comments-pagination.js` verwendet die bereits ermittelte Seiteneinteilung zur
Auswahl der aktuellen Seite. Sie wird nicht ein zweites Mal berechnet. Die
Seitengrenzen, Megaseiten, leeren Folgeseiten, Namen, Zeitanker und Größen bleiben
unverändert.

`character-data.js` behält die Reihenfolge der Szenenbesetzung bei. Im
Charaktermodus und für Zwillingsdialoge entfällt die Aufbereitung des
Kreaturenkatalogs. Bei direkter Kennung hat eine Charakterakte Vorrang. Für
eine einzelne Kreatur erzeugt `getSceneActorById` nur die benötigte Ansicht
aus dem aktuellen Bestand. Die vollständige Liste bleibt für gemischte
Auswahl und die Auflösung historischer Verweise verfügbar.

Beim Erstellen und Bearbeiten gehört der normalisierte Suchtext zu jeder
Auswahloption. Er enthält Name, Titel, Bildsätze und Ausdrucksbezeichnungen.
Ein Neuaufbau der Auswahl ersetzt auch die Suchtexte. Während des Ladens
übernimmt der reguläre erste Aufbau die Markierung bereits aktiver Figuren.
Unveränderte Markierungen und verspätete Ergebnisse anderer Module lösen
keinen zusätzlichen Aufbau aus.

Im Dialog zum Erstellen eines Beitrags gibt die verfügbare Höhe die Größe
der Scrollbereiche vor. Die direkte Kindbeziehung in der Statusregel von
`styles/scene-time.css` entspricht den beiden am Dokumentkörper eingehängten
Dialogen für Kampf und Szenenelemente. Bei Änderungen am Zeichenzähler muss
der Browser dadurch die Bedingung für die Meldungsposition nicht erneut im
gesamten Dokument prüfen.

`tests/comment-render-performance.test.mjs` prüft die Arbeit bei langen
Megaseiten, Ungelesen-Werte, Seiteneinteilung, Besetzung, direkte Kennungen,
Suche und Aktualisierungen. Browserprüfungen mit synthetischen Daten liegen
in `diagnostics/scene-performance-20261113/` und
`diagnostics/scene-composer-20261227/`.

## Persönliche Avatargrößen im Editor

`comment-editor-appearance.js` kapselt zwei lokale Größenregler für Vorschau und
Abschnittsauswahl. Beide Dialoge verwenden dieselben Browserpräferenzen; Standard
sind 120 px und 80 px. Die Wahl wird unter
`aleria-comment-editor-avatar-sizes-v1` gespeichert und zwischen Tabs abgeglichen.
Die Vorschau behält die Porträt-/Textanordnung der Szenen; schmale Spalten begrenzen
das Porträt auf 40 % ihrer Breite. Maximieren gibt großen Porträts mehr Raum.
Größen bleiben außerhalb von Entwürfen, Kommentaren und Modulakten.

## Kommentiereditor und Pergamentansicht am 19. November 2026

Abschnitte lassen sich an jeder Lücke einfügen, am Cursor teilen, verschieben
und nach dem Entfernen im offenen Editor zurückholen. Der Ziehgriff und die
Pfeiltasten verwenden dieselbe Reihenfolge. Beim Teilen bleiben Dauer und
Auswertung am ersten Teil. Der zweite Teil übernimmt den übrigen Text.

**+ Handlung und Rede** fügt das Paar auch mitten im Entwurf ein. Mehrere
markierte Abschnitte lassen sich gemeinsam in ihrer bisherigen Reihenfolge
verschieben.

Drei Schaltflächen fügen leere Abschnitte ein. Eine Vorlage ersetzt den leeren
Startabschnitt oder wird an vorhandene Abschnitte angehängt.

- **Kurze Antwort** enthält genau vier Paare `Handlung → Rede`.
- **Lange Antwort** beginnt mit acht Paaren `Handlung → Rede`. Weitere Paare
  lassen sich an jeder Lücke ergänzen.
- **Kampf Template** verwendet genau diese Reihenfolge:

  ```text
  Handlung
  Rede
  Handlung
  Kampfbeschreibung
  Handlung
  Rede
  Handlung
  Kampfbeschreibung
  Handlung
  Rede/Gedanke
  Handlung
  Kampfbeschreibung
  Handlung
  Rede/Gedanke
  ```

**Entwurf im Browser speichern** legt eine eigene Kopie an. Gespeicherte
Entwürfe lassen sich einzeln laden und löschen. Der beim Öffnen gewählte
Antwortpunkt bestimmt die Einfügestelle. Beim Szenenwechsel gehen Text,
Figur und Aufbau mit. Ziele, Szeneninstanzen und Bodenfunde werden im neuen
Kontext gewählt. Beim Laden wird ein bereits beschriebener aktueller Entwurf
bei Bedarf ebenfalls abgelegt. Der automatische Entwurf gehört zur Szene.

Unterbricht die Karte einen Weg, liegt die ungespielte Fortsetzung in
**Gespeicherte Entwürfe → Fortsetzung · Figur** im absendenden Browser.
Der Entwurf enthält die ursprünglichen Blasen und ihren Text. Die Person
wählt Weg, Ziel, Kosten und gegebenenfalls eine neue Probe beim Fortsetzen
wieder selbst. Bei gesperrtem oder vollem Browserspeicher bleibt diese Kopie
bis zum Neuladen im Tab verfügbar. Der Hinweis beim Absenden nennt diesen Fall.

Die Transaktion ermittelt die abgebrochenen Abschnitte je Figur in
`firebase/functions/src/mechanics/interrupted-contribution.js`. Die Antwort
enthält für die Wiederherstellung nur Abschnittsnummern der ursprünglichen
Eingabe. Schon abgerechnete Handlungen, Wegbelege und andere Stimmen bleiben
in der Szene. Ausgefallene Folgeabschnitte verbrauchen keine Szenenzeit.

Neue Kampf- und Fertigkeitsbeiträge behalten den Text der Spielenden. Die
Auswertung zeigt den Regelbeleg. Unter **Würfe und Regeln** lassen sich
die Einzelheiten aufklappen. Frühere Erzählungen bleiben erhalten.
Unterstützung für eine Probe wird erst durch ausdrückliche Auswahl aktiv.

In der Zauberblase steht **Umstände festhalten** für gemeinsame Absprachen
zur Verfügung. **Zusatzwirkung gemeinsam klären** markiert eine offene
Frage im Beitrag. Beide Angaben sehen die Beteiligten der Szene. Sie ändern
weder Würfe noch Kosten und ersetzen keine Voraussetzung für das Ziel.

`comments-section-editor.js` besitzt Reihenfolge, Auswahl und Vorlagen.
`comments-draft-library.js` verwendet die reguläre Entwurfsserialisierung.
Mechanische Speicherversuche werden pro Entwurf und Szene gehalten. In
derselben Browser-Registerkarte kann ein vorbereiteter Versuch nach einem
Neuladen mit denselben Daten fortgesetzt werden. Beim Eintragen gelten die
serverseitigen Prüfungen der aktiven Szene.

Vorlagen stehen im Schreibdialog oberhalb der Abschnittsliste. Die Werkzeuge
zum Verschieben, Markieren und Teilen stehen unter dem jeweiligen Schreibfeld.
Die Entwurfsablage sitzt bei der Entwurfsanzeige am Ende des Editors. Szene,
Schreibdialog und Bearbeitungsdialog verwenden ihre bisherige Anordnung der
Schaltflächen und Optionen. Im Schreibdialog verwenden aktive Schaltflächen
einen warmbraunen Akzent, die zusätzlichen Bedienelemente die vorhandenen
Pergamentfarben.

## Zwillingsmodus

Im Charaktermodus ergänzt ein Haken die reguläre Figurenwahl um die rechte
Figur. Für jede Seite lässt sich der **Blasentyp** unabhängig einstellen.
Über **Avatar wählen** stehen die Avatare und Bildersets der jeweiligen Figur
im Schreibdialog und beim regulären Bearbeiten zur Auswahl. Die Wahl gilt
für die jeweilige Dialogzeile und bleibt im Entwurf, in der Vorschau und
im gespeicherten Beitrag erhalten.
Ein leeres Feld ist eine Pause. Ein Handlungsabschnitt dazwischen gilt beiden.
Vorlagen und **+ Handlung und Rede** fügen bei einer vollständigen Paarung
Zwillingsdialoge für ihre Redepositionen ein. Fertige Dialoge bleiben beim
Abschalten in der Abschnittsliste und lassen sich gemeinsam verschieben.

`comments-twins-editor.js` verwaltet Auswahl und Eingaben. Die Figurenauswahl
und beide Stimmen gelangen in die bestehende lokale Entwurfsablage.
`comments-twin-dialogue.js` verpackt eine Dialogzeile als neutralen Textabschnitt
mit Zeitdauer und optionalem Darstellungsfeld `twinDialogue`. Der zusammengefügte
Abschnittstext bleibt lesbar. Die Vorschau und der Verlauf verwenden denselben
Renderer. Beim Bearbeiten eines gespeicherten Beitrags werden beide Stimmen
wieder getrennt geladen. Als Beitragsfigur zählt die regulär gewählte Figur.
Kampfhandlungen verwenden ihre bestehende Zuordnung und eigene Abschnitte.

## Gemeinsame Kommentarbearbeitung

**Bearbeiten** öffnet den Beitrag direkt. Die reguläre Kommentarbearbeitung
verwendet die vorhandene Anmeldung und lässt Beiträge anderer Verfasser zu.
Die Autorenschaft bleibt beim Speichern erhalten.

Bei ausgewerteten Rollenspielbeiträgen zeigt der Dialog die Textfelder,
einschließlich beider Stimmen eines Zwillingsdialogs. Für diese Texte prüft
`commitCommentProseEdit` die ursprüngliche Fassung jedes geänderten Abschnitts
in einer Transaktion. Er übernimmt Text, die Trennposition eines Zwillingsdialogs
und die Aktivitätszeit. Zuordnung, Dauer, Auswertungen und Spielzustand bleiben
in den bestehenden Daten. Der gleiche Textabgleich unterstützt ältere
Online-Beiträge ohne Verfasserfeld.

## Kampfdaten am Beitrag

Ein Klick auf den Namen oder das Porträt öffnet den Szenenbogen aus
`speaker-profile/speaker-profile.js`. Die Übersicht zeigt die sechs Attribute
mit ihren wirksamen Werten und Modifikatoren. Inventar und Arsenal sind
durchsuchbare Leseansichten desselben Szenenstands. Suchbegriffe, Gruppenfilter
und offene Einträge gehören zum jeweiligen Reiter und verfallen beim Schließen.
Unter dem Porträt öffnet „Charakterprofil öffnen“ (schmal „Profil“) die
vollständige Akte. Zauberwirker sehen ihr verbleibendes Mana direkt unter
den Lebenspunkten. Beide Leisten bleiben auf allen drei Seiten sichtbar,
solange der Kopf des Bogens im Blick ist.
Kreaturen führen zum Kreaturenbogen.
Fremdstimmen und verdeckte Aktionen bieten keinen Einstieg in die Akte.

`comments-combat-scene-sheet.js` verbindet beide Einstiege mit dem
aktuellen Szenenstand. Die Quellen-ID bestimmt den Bogen, die Instanz-ID
den Akteur im Kommentarthread. Beim Nachladen bleiben offene Abschnitte
und die Leseposition erhalten. Das Öffnen benötigt keinen Archivabruf.
Die Browserprüfungen stehen in `tests/speaker-profile.browser.mjs` und
`tests/combat-scene-profile.browser.mjs`.

Der Schwertknopf am Porträt öffnet die breite Kampfleiste mit Lebenspunkten,
Kampfwerten, Aktionsvorräten und Szenenzuständen. Arsenal, Attribute und
Fertigkeiten lassen sich bei vorhandenen Einträgen aufklappen. Der Knopf
unter dem Schließen-Symbol wechselt zwischen Breitbild und Kompaktansicht.
Auf schmalen Bildschirmen liegt das Profil in einem eigenen Dialog.
Die Vorschau auf dem Schlachtfeld verwendet die kompakte, schreibgeschützte
Ansicht. Beide beziehen ihre Werte vom Kampfprofil. Die Aktionszähler
zeigen den aktuellen Stand. Änderungen der Szenenzustände laufen weiterhin
über die Zustandsverwaltung des Kampfeditors.

Die Rauten unter den Beiträgen folgen dem aktuellen Szenenverlauf.
`comments-combat-status-strip.js` wertet den Verlauf einmal je Darstellung
aus und zeigt je Figur im Beitrag eine eigene Zeile. Unterschiedliche
Kreatureninstanzen behalten ihre Zustände auch bei derselben Vorlage.
`combat-status/combat-condition-icons.js` ordnet wiedererkennbare Motive zu.
Eigene Zustandsnamen erscheinen mit der neutralen Raute.
