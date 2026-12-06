# Historisches Codex-Briefing vom 8. August 2026

Dieses Briefing dokumentiert die damalige Übergabe und den Nachtrag vom
10. September 2026. Für heutige Aufträge gelten die
[Aleria-Arbeitsanweisungen](AGENTS.md). Alte Aufgabenstände und frühere
Veröffentlichungsschritte dienen als Historie.

## Aktuelle Einstiege

- **Veröffentlichung.** Freigegebene Website-Releases folgen dem
  [geprüften lokalen Releaseweg](netlify/docs/LOCAL_RELEASES.md#standardablauf).
  Dort stehen Vorbereitung, Paketprüfung, Push, Netlify-Deploy und
  Verifikation. Firebase-Functions folgen ihrem eigenen freigegebenen
  Backend-Deploy. Der [Mechanikabgleich](firebase/functions/scripts/sync-almanach-mechanics.mjs)
  erzeugt die Serverkopien aus den Almanach-Quellen.
- **Almanach-Module.** Prüfe die heutigen Quellen für
  [Szenenübergänge](AleriaAlmanach/modules/scene-transition/) und
  [Gegenstandsdatenbank](AleriaAlmanach/modules/item-database/).
  Beide Module wurden seit dem Merge der PR `codex/almanach-scenes-items`
  am 22. Juni 2026 weiterentwickelt.
- **Duncan Gafyr.** Der [aktuelle Charakterexport](Charakter%20Archiv%20Exporte/duncan-gafyr.json)
  enthält den ausgebauten Stufe-20-Bogen. Der
  [Kampfprofiltest](AleriaAlmanach/tests/duncan-gafyr-combat-profile.test.mjs)
  prüft unter anderem Stufe, Trefferpunkte, Aktionsressourcen und Waffenprofil.
- **Herausforderungen.** Für bestehende Herausforderungen, Lösungswege und
  ihre Anbindung an Kommentare siehe
  [Szenenelemente](AleriaAlmanach/modules/scene-elements/README.md)
  und [Kommentaraktionen](AleriaAlmanach/modules/comment-actions/README.md).

## Religionsquellen und dokumentierter Stand vom 10. September 2026

Der Nutzer hat `E:\Aleria\BilderRüstungen` ausdrücklich für spätere Arbeiten an Religionen, Gottheiten und Klerus vorgemerkt. Die neue Religionsseite liegt unter `Religionen/index.html`; Struktur und Erweiterung sind in [Religionen/README.md](Religionen/README.md) beschrieben.

Der göttliche Kreis ist mit 9 Göttlichen, 5 Souveränen, 5 Untergottheiten und 8 benannten Heiligen umgesetzt. Göttersymbole aus `BilderRüstungen` dienen dem Verzeichnis; die gelieferten Glasmalereien stehen groß in den Einzelartikeln unter `Religionen/gottheiten/`. Ordans vollständiges Profil wurde nachgereicht und übernommen. Inhaltsentscheidungen: [Religionen/docs/GOETTLICHER_KREIS.md](Religionen/docs/GOETTLICHER_KREIS.md).

Der neue Alerische Klerus liegt unter `Religionen/klerus/index.html` mit 19 Götterunterseiten und sechs Kasten. Zünfte ausschließlich bei Mönchen/Nonnen. Magisterium ausschließlich mit den wissenschaftlichen Bereichen Orin, Auron und Orith, unabhängig vom persönlichen Glauben. Asketenbilder für Ordan, Baldran, Maldras, Sylvana und Kharon; bei den übrigen Gottheiten kein oder kaum eigener Asketenzweig, Ausnahmen möglich. Priesterränge umfassen nach Nutzervorgabe 14 Stufen mit Kurator vor der Priesterweihe und Diakon/Pastor als Leiter einer Ortskirche. Patriarchale Stellung und Bischofsamt können sich verbinden; Erzpatriarchen können Länder oder große Orden führen. Bußgänger und Geläuterter sind genau zwei Stände; nach vollendeter Buße endet die Verpflichtung. Pflege und Architektur: [Religionen/klerus/README.md](Religionen/klerus/README.md). Die überholte `AleriaKlerus/AlerischerKlerus.html` ist nicht mehr aktiv verlinkt.

Infernus liegt unter `Religionen/pantheons/infernus/index.html`: zehn hohe Mächte, fünf Untergötter, zwei Geweihte und fünf Gefallene. 17 vollständige Profile aus den Nutzeranhängen, fünf reine Namens-/Bildregister. Auf ausdrücklichen Nutzerwunsch 23 eigene farbige SVG-Symbole; unveränderte Bildnisse groß im Artikel. Zarakhuls Fragmente und Balors Morvahr sind enthalten. Adars umstrittene Zugehörigkeit, Aroths frühere Identität und der gegenwärtige Ausschluss eigener Pakte für Zarakhul/Balor bleiben verbindlich. Der alte Neuner-Pfad leitet weiter. Quellen und Pflege: [INFERNALER_KREIS.md](Religionen/docs/INFERNALER_KREIS.md). Der gemeinsame Generator erzeugt jetzt 70 HTML-Dateien einschließlich Weiterleitung und 20 Klerusseiten.

Die vier alten Klerusdateien wurden auf Nutzerwunsch aus `AleriaKlerus/` entfernt und unverändert in [Archiv/AlerischerKlerus](Archiv/AlerischerKlerus/README.md) gesichert. ZIP und Manifest enthalten die geprüften Originale; kein aktiver Einstieg und keine aktuelle Lorequelle.

Die acht weiteren Religionen (Nordischer und Alter Pantheon, Celestische Synode, Hohe Drei, Harmonie von Mond & Sonne, Zirkel des Ewigen Waldes, Phalantischer Bund, Schwarze Sonne) sind vollständig aus den Vorlagen eingebunden: 105 Bildnisse, 79 eigene Ränge, regionale Namen und Aspektvergleiche. Pro Religion `eintrag.json`, `glaube.json` und `assets/`; gemeinsame Darstellung und Validierung in `Religionen/modules/traditions`. 90 Originalbilder und 15 generierte Bildnisse aktiv. Die fünf schwarzen Waldzirkel-Feindbilder sind vollständig durch antikisierende Figuren in Braun und Ocker ersetzt: Tethron, Baalzor, Lyrion, Gryloth sowie Aurion & Noxus. Vier dieser Bilder wurden nach ausdrücklicher Nutzerfreigabe lokal mit Pillow/NumPy freigestellt; alle fünf sind transparent eingebunden. Die alten Symbole bleiben als Quellen erhalten. Bearbeitung und Bildhashes sind dokumentiert. Verbindlicher Nutzerwunsch: **Keinen einheitlichen Bildstil erfinden.** Alter Pantheon behält seine keltischen Pergamentzeichnungen mit Tiergeistern, Celestische Synode ihre transparenten bronzenen Konturzeichnungen; die übrigen Bildfamilien bleiben ebenfalls erhalten. Hauptübersicht behält ihre farbigen Religionssymbole. Quellen und Pflege: [GLAUBENSRICHTUNGEN.md](Religionen/docs/GLAUBENSRICHTUNGEN.md). Triarchie der Eroberung wartet noch auf ihre eigene Vorlage.

## Weiterhin relevante technische Konventionen

- **Speicherbereiche getrennt halten.** Speicherpfade für Charaktere und Kreaturen
  geben `combatProfile`, `inventory` und `loot` nur mit, wenn sie diese Bereiche
  ändern. Die dedizierten Editoren vergleichen den bearbeiteten Zustand mit dem
  Schnappschuss beim Öffnen. Die
  [Revisionsprüfung](AleriaAlmanach/modules/characters/character-save-guard.js)
  und die zuständigen Firestore-Schreibpfade bleiben dafür maßgeblich.
  Erzwungene Überschreibungen sind ausdrücklich bestätigten Importen
  vorbehalten.
- **Versionierte Asset-URLs prüfen.** Bei geänderten Assets die tatsächlichen
  Ladepfade prüfen. Bereits versionierte URLs erhalten eine neue
  `?v=`-Kennung für die geänderte Datei. Betroffene Referenzen im
  [Almanach-Einstieg](AleriaAlmanach/AleriaAlmanach.html) und in ES-Modulen
  abgleichen.
- **Würfelkanäle getrennt halten.** Die
  [Kampfregeln](AleriaAlmanach/modules/combat/rules/combat-mvp-rules.js) bestimmen
  gültige Schadensformeln. Der
  [Serveradapter](firebase/functions/src/mechanics/provided-dice-adapter.js)
  verarbeitet die Schadenswürfe der Reihe nach. Mechanik mit eigenem Würfelkanal
  wie `rollWardDeflection()` verwendet den zuständigen Adapterpfad.
- **Kommentar-Metadaten an beiden Schreibpfaden prüfen.** Der
  [Serverpfad](firebase/functions/src/comments/commit-narrative-comment.js)
  baut gespeicherte Kommentare mit einer eigenen Feldliste. Änderungen an
  Metadaten im zugehörigen
  [Offline-Pfad](AleriaAlmanach/modules/comments/comments-backend.js) und in
  der Darstellung abgleichen.
