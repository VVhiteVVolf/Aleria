const scene = (id, title, ...intro) => ({ id, title, intro });

export const CASTELL_GWEFRYDD_COMPLEX = [
  {
    id: '', title: 'Außenanlagen und Höfe der Altstadtburg', scenes: [
      scene('innenzwinger', 'Im Zwinger zwischen den Mauerringen',
        'Vom Torhaus steigt der Weg zwischen der niedrigeren Außenmauer und dem Rundturm an. Die nächste Kehre verdeckt die Hoftür. Über eine kurze Seitentreppe erreicht die Wache ihren Gang.',
        'Raum für einen Wagen bleibt nur auf der flacheren Hälfte. Für Leute zu Fuß öffnet sich hinter dem Schilddach ein eigener Zugang zum Hof.'),
      scene('brunnenhof', 'Am Brunnenhof der Altstadtburg',
        'Der kleinere Hof liegt hinter dem Rundturm. Zwischen Brunnen und Trog bleibt ein breiter Weg für Krüge und Körbe. Die Burgküche liegt hinter der niedrigen Tür am Treppenabsatz.',
        'Wer vom Anleger Vorräte hinaufbringt, kann sie direkt am gedeckten Zugang abstellen. Das Wasser aus dem Fluss kommt hier nicht in den Brunnen.')
    ]
  },
  {
    id: 'bergfried', title: 'Bergfried am alten Mauerring', scenes: [
      scene('bergfried-vorhalle', 'In der Vorhalle des Bergfrieds',
        'Die Vorhalle zieht sich halbkreisförmig um den tragenden Kern des Turms. Nach einem Empfang sammeln sich die Gäste am trockenen Ende. Aus dem Hof dringen Schritte und das Klappern der Türflügel herauf.',
        'Die Haupttreppe führt in die oberen Geschosse. Der Gang hinter der inneren Bank verbindet Vorhalle, Empfangskammer und den großen Saal.'),
      scene('bergfried-haupttreppe', 'Auf der Haupttreppe des Bergfrieds',
        'Die breite Treppe dreht sich über mehrere Stockwerke im Rundbau. In den tiefen Absätzen stehen Bänke und schräge Fensterbretter. Der Fluss erscheint in jedem Fenster aus einem anderen Winkel.',
        'Auf der mittleren Ebene führt eine Tür zur Hochgalerie. Wer weiter hinaufgeht, erreicht die Hausbibliothek und den Übergang zur Ostloggia.'),
      scene('empfangskammer', 'In der Empfangskammer des Barons',
        'Die kleinere Kammer dient für Empfänge, bei denen der große Saal zu offen wäre. Am flachen Sitzpodest stehen zwei Stühle, und auf der gegenüberliegenden Bank können wenige Besucher warten.',
        'Seitlich fällt Wasserlicht durch zwei tiefe Fenster. Eine Innentür führt in den Ratsflügel, ohne dass Gäste die Haupttreppe erneut benutzen müssen.'),
      scene('hochgalerie', 'Auf der Hochgalerie des Bergfrieds',
        'Die Galerie folgt dem inneren Bogen des Rundturms. Durch die Steinbrüstung fällt der Blick hinunter in die Durchgangshalle. Tücher mit Flusslandschaften dämpfen den Hall der Schritte.',
        'Die Treppe zum Saal liegt hinter einem Holzschirm. Eine Flügeltür am anderen Ende öffnet sich zur Ostloggia.'),
      scene('hauskapelle', 'In der Hauskapelle am Bergfried',
        'Die Kapelle ist in die breite Turmwand eingebunden. Tiefes Fensterlicht fällt auf den Altar. Im längeren Schatten liegen die Bänke und eine Nische für Votivgaben.',
        'Man erreicht den Raum von der oberen Treppe aus. Die hintere Tür bleibt bei Andachten geschlossen und führt in den stilleren Gang zur Bibliothek.'),
      scene('schatzkammer', 'In der Schatzkammer hinter dem Saalgang',
        'Die Kammer dient für hinterlegte Wertstücke und die gesicherten Bestände der Burg. Fest beschlagene Schränke stehen an mehreren Wänden. Über dem Prüftisch hängt nur eine kleine Lampe.',
        'Der Zugang führt über einen eigenen Absatz unter der Hochgalerie. Wer von der Siegelkammer kommt, gibt die Stücke an der Schwelle ab.'),
      scene('ostloggia', 'Auf der Ostloggia über den Flussarmen',
        'Von der Loggia aus liegt die größere Hafeninsel auf der anderen Seite des Stroms. Die Speicher und Kräne reichen bis zum Dunst an der Mündung. Unten sind die kurze Burgmauer und die seitliche Treppe zum Anleger zu erkennen.',
        'Die tiefe Arkade hält Regen vom Laufgang ab. Nach innen gelangt man zurück in die Galerie, nach oben zur kleinen Hausbibliothek.'),
      scene('hausbibliothek', 'In der Hausbibliothek im Rundturm',
        'An der geschwungenen Wand sind Bücher und gebundene Abschriften untergebracht. Nahe der Fensterbank steht ein geneigtes Lesepult. Ein kleines Verzeichnisfach an der Tür hält die ausgeliehenen Bände zusammen.',
        'Die Hausbibliothek ist eine stille Stube über den täglichen Amtsgeschäften. Handelsregister liegen separat im Archiv am Fluss.')
    ]
  },
  {
    id: 'saal-und-rat', title: 'Großer Saal und Ratsflügel', scenes: [
      scene('ratsvorzimmer', 'Im Vorzimmer des Ratsflügels',
        'Vor der Ratsstube verläuft eine lange Bank unter den hohen Fenstern. Wer eine Eingabe gebracht hat, kann sie am kleinen Tisch an der Tür ablegen.',
        'Eine zweite Tür führt zur Empfangskammer. Hinter der schmaleren Treppe liegen die Räume der Amtsleute.'),
      scene('rechenstube', 'In der Rechenstube',
        'Auf breiten Tischen lassen sich Lieferlisten, Brückengebühren und Abgaben gegeneinander prüfen. Rechenbretter und einfache Gewichte sind griffbereit. Die tiefen Fenster beleuchten jede Tischreihe zu einer anderen Tageszeit.',
        'Der Raum liegt nahe am Handelsarchiv. Eilige Abschriften gehen über den Seitengang zur Siegelkammer.'),
      scene('siegelkammer', 'In der Siegelkammer',
        'Hinter der Rechenstube sitzt eine kleinere, geschlossene Arbeitskammer. Nur die fertigen Abschriften gelangen auf den Tisch bei der Wachsschale.',
        'Die Schränke reichen tief in das alte Mauerwerk. Durch die kurze Hintertür kommt man zum gesicherten Absatz an der Schatzkammer.'),
      scene('kartenstube', 'In der Kartenstube über dem Kai',
        'Zwischen den Fenstern am Stadtufer lassen sich großformatige Blätter auf einem schrägen Tisch ausbreiten. Wege zu den Weiden, Flussufer und Liegeplätze stehen in verschiedenen Mappen.',
        'Vom Fenster aus sieht man den Teil der Hafeninsel, an dem die großen Warenlager beginnen. Der innere Gang führt zurück zum Ratsvorzimmer.')
    ]
  },
  {
    id: 'hauswache', title: 'Hauswache am inneren Mauerring', scenes: [
      scene('torwache', 'In der Torwache der Hausgarde',
        'Die Stube der Hausgarde sitzt neben dem alten Brückentor. Vom Seitenfenster aus ist der Ansatz der Brücke sichtbar, ehe jemand unter das Tor tritt.',
        'Vom Tisch aus führen zwei kurze Wege weiter. Der eine steigt zum Wehrgang, der andere reicht zur Zeugkammer am Zwinger.'),
      scene('wehrgang', 'Auf dem gedeckten Wehrgang',
        'Der gedeckte Gang folgt der Rundung nach Westen. Aus seinen Öffnungen sieht man den niedrigeren Wall und die Schilfflächen stromaufwärts. Unter den Sparren ist der Wind schwächer als auf dem offenen Absatz.',
        'An der nächsten Kehre verbreitert sich der Boden für Ablösungen. Dahinter führt eine Treppe zur Torwache zurück.'),
      scene('zeugkammer', 'In der Zeugkammer der Hauswache',
        'In der rund gemauerten Kammer trocknen Regenumhänge und Decken. Laternen und Werkzeug stehen auf den höheren Borden, wo das Holz trocken bleibt.',
        'Die kurze Tür zur Torwache bleibt bei der Übergabe offen. Aus dem unteren Lager kommt man hierher, ohne den Hof zu überqueren.')
    ]
  },
  {
    id: 'burgverlies', title: 'Burgverlies im alten Rundbau', scenes: [
      scene('verliesvorraum', 'Im Wachvorraum des Verlieses',
        'Unter der Treppe aus dem Zwinger endet der offene Zugang. Durch eine dicke Tür gelangt man in den Wachvorraum mit steinerner Bank und einem kleinen Tisch. Die Scharte zum Hof liegt so hoch, dass nur gedämpftes Licht hereinkommt.',
        'Die alte Mauerkurve führt nach innen zum Zellenflur. Hinter der schmaleren Tür liegt die Stube für Befragungen.'),
      scene('verliesgang', 'Im Verliesgang',
        'Der Gang bleibt oberhalb der Wasserlinie. Die alten Steine filtern Stimmen und Schritte durch mehrere versetzte Bögen. Ab und zu ist im oberen Schacht eine Bö vom Fluss zu hören.',
        'Hinter der Biegung liegen die Zellentüren. Zum Wachvorraum zurück genügen wenige Schritte, auch wenn man vom Ende des Flurs aus keinen Blick auf ihn hat.'),
      scene('arrestzelle', 'In der Arrestzelle am Rundgang',
        'Eine tiefe Scharte lässt einen schmalen Lichtstreifen auf den Boden fallen. Neben der Bank stehen Wasserkrug und Hocker. Der Rundbau lässt der Zelle kaum einen rechtwinkligen Winkel.',
        'Vor der Tür weitet sich der Gang zu einem Absatz. Stimmen aus dem Wachvorraum dringen bis hierher, wenn beide Türen offenstehen.'),
      scene('befragungsstube', 'In der Befragungsstube des Verlieses',
        'Zwei Stühle und ein schmaler Tisch nehmen einen großen Teil der Stube ein. Der Wachvorraum liegt jenseits der Bogenöffnung, der Zellenflur weiter um die Ecke.',
        'Die schlichte Stube hält Befragungen vom Hofgeschehen getrennt. Durch den hohen Schacht fällt abends das letzte Licht auf die leere Steinablage.')
    ]
  },
  {
    id: 'burgwirtschaft', title: 'Burgküche und Vorratskeller', scenes: [
      scene('burgkueche', 'In der Burgküche am Brunnenhof',
        'Den Rauch der breiten Herdnischen führt ein dicker Zug am Turm vorbei. Im kühleren Teil an der Hofseite stehen Bretter, Schalen und Körbe. Der Durchgang zum Brunnen bleibt auch bei viel Betrieb frei.',
        'Die Stufen hinter der Mehlbank führen in den Vorratskeller. Für die Speisen zum großen Saal gibt es einen eigenen gedeckten Weg.'),
      scene('vorratskeller', 'Im trockenen Vorratskeller',
        'Dicke Wände halten die Vorräte kühl. Fässer ruhen auf Steinschwellen und die kleineren Körbe stehen in den oberen Nischen. Das Gewölbe liegt auf der Flussinsel knapp über dem alten Sockel.',
        'Licht fällt vom oberen Treppenabsatz herein. Neue Lieferungen kommen vom Brunnenhof, und für leere Gefäße ist daneben ein eigener Stellplatz frei.')
    ]
  },
  {
    id: 'gemach-des-barons', title: 'Gemach von Baron Stennis', scenes: [
      scene('gemach-des-barons', 'Im Gemach von Baron Stennis Gwefrydd',
        'Am stilleren Ende des oberen Gangs liegt das Gemach des Barons. Der Fenstersitz blickt über den Strom. Ein geschnitzter Schirm trennt die Schlafnische von der vorderen Stube.',
        'Das Gemach fasst den privaten Wohnbereich der Herrschaft vorläufig in einer Szene zusammen. Über den oberen Gang erreicht man die Hofseite des Bergfrieds.')
    ]
  }
];
