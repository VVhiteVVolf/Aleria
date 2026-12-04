const scene = (id, title, ...intro) => ({ id, title, intro });

export const CASTELL_CEIRWYN_COMPLEX = [
  {
    id: '',
    scenes: [
      scene('unterer-versorgungshof', 'Im unteren Versorgungshof',
        'Auf der tieferen Seite des Burgfelsens knickt der Fahrweg in den Versorgungshof ab. Unter dem Schuppendach können Karren abgeladen werden. Gespaltenes Holz liegt trocken an der Mauer.',
        'Die breite Küchentür öffnet sich direkt zum Hof. Neben ihr führt ein schmalerer Gang zu Backstube und Vorratskeller. Der obere Burghof bleibt vom Lieferverkehr frei.'),
      scene('waldpforte', 'An der Waldpforte',
        'Eine schmale Eichenpforte liegt unterhalb des Rundturms in der Mauer zum Wald. Nasses Laub sammelt sich auf den Stufen. Die Kurve des Hangs verdeckt die Pforte für jemanden, der von Calon heraufkommt.',
        'Außerhalb teilt sich der schmale Fußweg. Der obere Zweig hält sich an die Mauer, der untere verschwindet zwischen den Buchen des Coed Y Felin.')
    ]
  },
  {
    id: 'rundturm',
    title: 'Bergfried und Rundturm über Calon',
    scenes: [
      scene('bergfried-windfang', 'Im Windfang des Bergfrieds',
        'Zwischen Hoftür und Rundturmstiege liegt ein kurzer steinerner Windfang. Ein schwerer Wollvorhang hält den Zug von der inneren Tür ab. An den Haken neben der Bank können Mäntel hängen bleiben.',
        'Vom Hof ist die Nische rasch erreicht. Hier kann man warten, während oben jemand Nachricht erhält. Von der Stiege her sind die Schritte früher zu hören als die Stimmen.'),
      scene('aussichtskammer', 'In der Aussichtskammer des Rundturms',
        'Unter dem Dach bindet eine tiefe Fensternische den Blick an eine Flussbiegung weit unter dem Burgberg. Zur einen Seite reichen Calons Schieferdächer bis ans Wasser. Auf der anderen beginnt das kupferfarbene Dach des Waldes.',
        'Auf der steinernen Fensterbank ist Platz für zwei. Die letzten Stufen der Rundturmstiege bleiben hinter dem schweren hölzernen Türblatt im Schatten.'),
      scene('musikstube', 'In der Musikstube',
        'Dicke Wollbahnen nehmen der runden Stube den Nachhall. Eine kleine Harfe steht frei neben der Bank, auf dem Tuch daneben ist Platz für eine Laute. Das restliche Stimmwerkzeug liegt in einem Holzkästchen.',
        'Hier lassen sich ein Lied oder ein gemeinsamer Vortrag einüben. Stimmen tragen noch bis zur Stiege, aber kaum bis in den darunterliegenden Hof.'),
      scene('buchkammer', 'In der Buchkammer des Bergfrieds',
        'Flache Regale folgen dem Mauerbogen. Eingebundene Bücher liegen teils auf ihren Deckeln, andere stehen hinter einem hölzernen Gitter. An einem schrägen Pult kann ein Band aufgeschlagen werden.',
        'Das schmale Fenster gibt am Vormittag Licht auf die Pultfläche. Wer etwas daraus abschreiben möchte, kann auf dem breiten Sims Papier und Tinte abstellen.')
    ]
  },
  {
    id: 'wache-und-verlies',
    title: 'Burgwache und Verlies',
    scenes: [
      scene('torwachstube', 'In der Torwachstube',
        'Die Wachstube liegt in der Mauer neben dem inneren Tor. Durch eine seitliche Scharte lassen sich Brückenkante und Wendung des Aufstiegs erkennen. Ein schwerer Riegel ist von der Bank aus erreichbar.',
        'Auf dem einfachen Tisch können Meldungen aufgenommen werden. Wer im Hof auf die Ablösung wartet, hört von hier jedes Ausschlagen der Torflügel.'),
      scene('waffenkammer', 'In der Waffenkammer der Burgwache',
        'An der inneren Wand stehen Lanzen und Übungsstäbe in niedrigen Gestellen. Auf einer Arbeitsbank liegen Lederstreifen und stumpfe Schnallen für kleine Ausbesserungen.',
        'Im Gang zwischen Tür und Gestell können mehrere Leute ihre Ausrüstung aufnehmen. Eine schmale Fensteröffnung reicht aus, um Holz, Riemen und Metall bei Tageslicht zu prüfen.'),
      scene('verliesvorraum', 'Im Vorraum des Verlieses',
        'Eine kurze Stiege führt vom Wachbereich in den Vorraum hinunter. Vor der zweiten Tür stehen ein Tisch und ein Hocker. Neben der Lampe bleibt Platz, um eine Übergabe festzuhalten.',
        'Solange das Gitter geschlossen ist, kann man vom Vorraum aus nur die erste Biegung des Gangs sehen. Worte tragen durch das Gewölbe auch um die Ecke.'),
      scene('kerkerflur', 'Im Gang vor den Haftkammern',
        'Hinter dem Gitter fällt der Gang unter dem Fels leicht ab. Zwei tiefe Türnischen liegen vor der Biegung. An der tieferen Seite zieht ein schmaler Luftschacht nach oben.',
        'Unter dem niedrigen Gewölbe gehen zwei Personen nur knapp aneinander vorbei. Ein kaum sichtbarer Absatz markiert den Weg zurück in den Vorraum.'),
      scene('haftkammer', 'In einer Haftkammer',
        'Die kleine Kammer liegt hinter einer eisenbeschlagenen Eichentür. In der hinteren Ecke stehen eine niedrige Liege, eine Wolldecke und ein einfacher Tonbecher.',
        'Über dem Boden liegt ein Streifen Tageslicht aus dem schmalen Luftschacht. Bei geschlossener Tür sind Schritte draußen deutlich genug, um sie von Stimmen zu unterscheiden.')
    ]
  },
  {
    id: 'ratsfluegel',
    title: 'Ratsflügel und Kanzlei',
    scenes: [
      scene('kanzleivorraum', 'Im Vorraum der Kanzlei',
        'Die kurzen Zugänge zu den Schreibkammern gehen von einem hellen Vorraum ab. Eine Bank steht an der Wand, der schmale Tisch am Fenster lässt sich zum Sortieren mitgebrachter Papiere nutzen.',
        'Wer auf einen Termin wartet, kann hier bleiben, ohne die Ratsstube zu betreten. Die Tür zum Gesandtenzimmer liegt am anderen Ende des Flurs.'),
      scene('urkundenkammer', 'In der Urkundenkammer',
        'Über der Höhe des tieferen Hofes halten trockene Wände die Kammer kühl. Gebundene Urkunden, Abschriften und Pachtbriefe liegen in flachen hölzernen Fächern.',
        'Auf dem Sortiertisch lässt sich ein Bündel ausbreiten. Der Fenstersitz gibt mehr Licht, wenn man ein Siegel oder alte Knicke im Pergament genauer ansehen muss.'),
      scene('gesandtenzimmer', 'Im Gesandtenzimmer',
        'Zwei Bänke stehen sich in der schmalen Stube gegenüber. Durch den offenen Fensterladen fällt Licht aus Richtung des Waldes. Zwischen Krug und Bechern bleibt auf dem kleinen Tisch Platz für ein Schriftstück.',
        'Der Raum eignet sich für ein Gespräch im kleineren Kreis vor oder nach dem Besuch im Herrensaal. Bei geschlossener Tür wird der Kanzleiflur leise.'),
      scene('abgabenstube', 'In der Abgabenstube',
        'Am Eichenbord stehen eine kleine Waage, Messgefäße und ein Satz Gewichte bereit. Wer etwas abliefert, kann die Probe auf dem freien Ende des Bords absetzen.',
        'Quittungen und zugehörige Listen lassen sich direkt daneben vergleichen. Hinter dem Schreibtisch stehen Kästen und Säcke in getrennten Fächern. Die Tür zur Urkundenkammer liegt gegenüber.')
    ]
  },
  {
    id: 'burgwirtschaft',
    scenes: [
      scene('vorratskeller', 'Im Vorratskeller',
        'Ein paar ausgelaufene Stufen führen hinter der Küche in den kühlen Vorratskeller. Krüge und Fässer stehen auf flachen Steinsockeln. In einem niedrigen Fach liegen Herbstäpfel auf trockenen Holzleisten.',
        'Der gangbreite Platz zwischen den Vorräten reicht für Körbe. Die Lampe neben der Tür kann zur hinteren Nische mitgenommen werden, wenn etwas nachgesehen werden soll.'),
      scene('backstube', 'In der Backstube',
        'Unter dem breiten steinernen Ofenbogen glimmt die letzte Glut. Der lange Brotschieber liegt auf dem Gesims. Auf dem geöffneten Fensterbrett kühlen die ersten Laibe.',
        'Mehl und Schüsseln kommen über den kurzen Weg aus dem Vorratskeller. Die Seitentür führt unmittelbar auf den unteren Hof, wo leere Körbe entgegengenommen werden können.')
    ]
  },
  {
    id: 'hofwerkstaetten',
    title: 'Instrumenten- und Textilwerkstätten',
    scenes: [
      scene('instrumentenwerkstatt', 'In der Instrumentenwerkstatt',
        'Holz aus dem Coed Y Felin trocknet in schmalen Fächern an der Innenwand. Auf der Werkbank liegen der Korpus einer Laute, ein angepasster Steg und ein angebohrter Flötenrohling.',
        'Im freien Lichtstreifen vor dem Fenster kann man eine Reparatur begutachten oder Material aus Calon abliefern. Ein Tuch am Rand schützt fertige Instrumente vor den Spänen.'),
      scene('webstube', 'In der Webstube',
        'Ein breiter Webrahmen steht so am Fenster, dass die Spannfäden gegen das Licht zu erkennen sind. Neben dem Fußbrett liegen Wollkörbe, Leinenrollen und eine kleine Schale für hölzerne Spulen.',
        'Aus den schlichten rostfarbenen und blauen Bahnen können Decken oder Behänge werden. Auf der hellen Bank kann man eine fertige Kante ausbessern, während der Rahmen frei bleibt.')
    ]
  },
  {
    id: 'gemach-des-barons',
    title: 'Gemach des Barons',
    scenes: [
      scene('gemach-des-barons', 'Im Gemach des Barons',
        'An einer tiefen Fensternische stehen ein Lesesessel und ein kleiner Tisch. Hinter einer schlichten Holzblende ist eine Schlafstatt vorbereitet. Von der Tür aus führt ein freier Streifen zu beiden Teilen des Gemachs.',
        'Die Seite hält das bespielbare Gemach für Baron Mandon Ceirwyn bereit. Eine persönliche Ausgestaltung des Gemachs und weitere Familienzimmer sind für den späteren Ausbau vorgesehen.')
    ]
  }
];
