const scene = (id, title, ...intro) => ({ id, title, intro });

export const CASTELL_ARWYDD_COMPLEX = [
  {
    id: '',
    title: 'Außenanlagen auf dem Felsbogen',
    scenes: [
      scene('kliffwehrgang', 'Auf dem Kliffwehrgang',
        'Vom oberen Hof zieht sich der Wehrgang an einer steilen Felsflanke entlang. Die Brüstung folgt dem Stein in kurzen, versetzten Absätzen. Tief darunter liegen die roten Dächer der Oberstadt und die Kais des inneren Hafens.',
        'Der Wind drückt vom Wasser her in die Scharten. An der nächsten Ecke führt eine kleine Treppe zurück zum Hof.'),
      scene('brunnenhof', 'Am Brunnen im Seitenhof',
        'Ein Laufgang und die hohen Mauern schirmen den Seitenhof gegen den Seewind ab. Über dem niedrigen Brunnen hängt ein Eimer an einer glatten, vom Gebrauch dunkel gewordenen Rolle.',
        'Ein Durchgang verbindet den Brunnenhof mit dem oberen Hof. Durch die gedeckte Tür lässt sich das Wasser zur Burgwirtschaft tragen.')
    ]
  },
  {
    id: 'felsensaal-rat',
    title: 'Felsensaal und Ratsflügel',
    scenes: [
      scene('empfangsgalerie', 'In der Empfangsgalerie',
        'Tiefe Fensterbänke und Sitznischen säumen den Gang über dem Felsensaal. Besuch aus der Oberstadt gelangt hier vom Hof zum Empfang. Vom Wasser her fällt breites Licht auf den Boden.',
        'Hinter dem Felsvorsprung liegt der Zugang zum Audienzsaal. Die Tür zum Ratsflügel befindet sich weiter am Ende der Galerie.'),
      scene('audienzsaal', 'Im Audienzsaal',
        'An der schmalen Stirnseite hebt eine Stufe den Platz für den Empfang hervor. In der Mitte bleibt der Steinboden frei. Durch die hohen Fenster streicht Seelicht über das Gewölbe.',
        'Wer vortritt, kommt durch die Galerie. Eine kleine Seitentür führt in den Ratsflügel und bleibt bei größerem Andrang frei.'),
      scene('kartenkammer', 'In der Seekartenkammer',
        'In langen Fächern liegen großformatige Karten vom Hafen, den vorgelagerten Inseln und der Küste. Glatte Steine halten die Ecken eines Blatts am Tisch nieder. Durch das tiefe Fenster sieht man, wie die Boote zwischen den Kais wenden.',
        'Von der Ratskammer führt ein kurzer Durchgang zu den Karten. Abschriften und aktuelle Meldungen werden in der Schreibstube nebenan aufbewahrt.'),
      scene('schreibstube', 'In der Schreibstube des Ratsflügels',
        'Schrägpulte stehen unter der niedrigen Decke. Schmale Fächer nehmen gefaltete Meldungen auf. Neben der Tür bleibt ein Tisch frei, an dem Boten Briefe und Abschriften ablegen können.',
        'Das Fenster geht zum Hof. Wer mit einem Schreiben in die Ratskammer will, gelangt durch die innere Tür dorthin.')
    ]
  },
  {
    id: 'burganleger',
    scenes: [
      scene('lotsensteg', 'Am kleinen Lotsensteg',
        'An der geschützten Buchtseite zweigt ein schmaler Holzsteg vom Weg zum Burganleger ab. Ein kleines Boot kann hier anlegen, während der steinerne Kai daneben frei bleibt.',
        'Beim Umsteigen hält man sich an den Pfosten fest. Oberhalb der Felswand beginnt die Treppe zur Burg. Zum Stadtweg unter dem Felsbogen geht es am Anleger vorbei.'),
      scene('bootsschuppen', 'Im Bootsschuppen am Burgfelsen',
        'Der Schuppen sitzt mit seiner Rückwand direkt am Felsen. Auf Böcken lässt sich der Rumpf eines kleinen Boots ausbessern. Der freie Bahnstreifen daneben läuft über die nassen Bohlen zum Wasser hinab.',
        'Gelöstes Tauwerk kann an der trockenen Felsseite aufgehängt werden. Zwischen dem Schuppen und dem Lotsensteg bleibt der Uferweg offen.')
    ]
  },
  {
    id: 'felsversorgung',
    title: 'Burgwirtschaft im Fels',
    scenes: [
      scene('vorratsgewoelbe', 'Im trockenen Vorratsgewölbe',
        'Ein niedriges Kalksteingewölbe schließt an die Küche an. Körbe und Fässer stehen auf flachen Sockeln, wo der Fels trocken bleibt. Vom Eingang ist der kühle Raum bis zur hinteren Ablage zu überblicken.',
        'Über wenige Stufen geht es zu den Herdstellen zurück. Der Zugang zur Zisterne liegt auf der anderen Seite der Küche.'),
      scene('brotbackstube', 'In der Brotbackstube',
        'Der gemauerte Ofen reicht tief in die Wand. Neben der Schaufel liegt das freie Backbrett. Auf der gegenüberliegenden Seite lässt ein kleines Fenster Licht auf die Arbeitsfläche fallen.',
        'Zwischen Backtisch und Feuer bleibt ein Gang zur Küche. Über den gedeckten Dienstweg kann frisches Brot von hier aus in den Felsensaal gebracht werden.')
    ]
  },
  {
    id: 'bergfried',
    title: 'Bergfried',
    scenes: [
      scene('bergfried-aufgang', 'Am Bergfriedaufgang',
        'Vom oberen Burghof tritt man in den unteren Treppenraum des Bergfrieds. Die breiten Stufen liegen unter zwei offenen Absätzen. Zwischen den schweren Balken fällt das Licht von der Hafenseite ein.',
        'Auf halber Höhe zweigt ein Gang zur Schildgalerie ab. Der Weg zur oberen Warte führt über einen engeren Absatz weiter.'),
      scene('bergfried-zwischenpodest', 'Am oberen Treppenabsatz',
        'Die obere Stiege knickt an einer starken Wand ab. Zwischen den beiden Läufen bleibt gerade Platz, um anzuhalten und jemanden passieren zu lassen. Ein Lichtstreifen aus der Scharte schneidet über die Stufen.',
        'Hinter dem niedrigen Sturz geht es weiter zur Warte. Die Turmstube liegt seitlich abseits des Durchgangs.'),
      scene('schildgalerie', 'In der Schildgalerie',
        'In der gedeckten Galerie hängen einfache, gebrauchsfähige Schilde. Zwischen den schmalen Fenstern liegen Sitznischen. An einer Bank lassen sich eingerissene Riemen ersetzen und Schnallen nachsetzen.',
        'Die Galerie verbindet den großen Aufgang mit dem Gang zur Kapelle. Draußen ist der Hofwind stark. In den Nischen bleibt es still.'),
      scene('burgkapelle', 'In der Burgkapelle',
        'Schmale Lichtflecken wandern vom Hafenfenster über die Bänke. Auf einem schlichten Steinfuß steht eine flache Wasserschale, an der der Dame der See gedacht wird.',
        'Nahe der Tür hört man noch Schritte aus dem Bergfried. Am anderen Ende des kleinen Raums sind das Wasser in der Bucht und das Läuten aus der Stadt nur gedämpft zu vernehmen.'),
      scene('bergfried-turmstube', 'In der oberen Turmstube',
        'Hinter dem engen Treppenabsatz liegt eine kleine beheizbare Stube. Aus dem tiefen Fenster sieht man einen Ausschnitt der Bucht. Ein Stuhl nahe dem Kamin ist dem Windzug vom Aufgang abgewandt.',
        'Wer vor einer Ablösung zur Warte hinaufgeht, kann hier warten. Die Tür liegt seitlich des Treppenlaufs und lässt sich schließen.'),
      scene('wellenwarte', 'In der Warte über der Bucht',
        'Die oberen Öffnungen des Bergfrieds liegen über den Stadtkais. Von der Bank unter dem Balken sieht man die vorgelagerten Inseln und den Übergang von der Bucht ins freie Wasser.',
        'Aus der Warte führt dieselbe Treppe zurück zum Hof. Unter dem Dach bleibt ein Streifen trocken, auch wenn draußen Seewind und Regen auf den Stein treffen.')
    ]
  },
  {
    id: 'wache-und-verlies',
    title: 'Kliffwache und Verlies',
    scenes: [
      scene('kliffwache', 'In der Wachstube am Kliff',
        'Vom inneren Felsaufgang tritt man in eine Wachstube zwischen Mauer und gewachsenem Stein. Neben der Tür stehen ein Tisch für Meldungen und eine freie Bank. Ein schmales Fenster reicht zum unteren Anleger hinaus.',
        'Durch den seitlichen Gang geht es zur Zeugstube. Der geschützte Abgang zum Verlies liegt hinter der inneren Tür.'),
      scene('zeugstube', 'In der Zeugstube der Kliffwache',
        'Über der Arbeitsbank hängen Ersatzriemen und Werkzeuge. Trockenes Holz und schlichte Ausrüstung liegen in Gestellen. In der Mitte bleibt der Weg von der Wachstube frei.',
        'Das Fenster ist hoch genug, dass Salzwasser kaum hereingeweht wird. Neben der inneren Tür gibt es Platz, um abgelegte Ausrüstung zu prüfen.'),
      scene('verliesgang', 'Im unteren Verliesgang',
        'Unter der Wachstube senkt sich der Gang in den Fels. Von den oberen Stufen fällt wenig Licht bis zu den niedrigen Bögen. Am Gewölbe zeichnen sich dunkle Fugen ab, der Boden des Durchgangs bleibt eben.',
        'Die Türen zu den Zellen liegen an der inneren Seite. Zum Ausgang führt die Treppe bei der Wachstube.'),
      scene('verlieszelle', 'In der Zelle am Fels',
        'Hinter der schweren Tür stehen eine niedrige Pritsche und ein Wasserkrug. Eine tiefe Öffnung lässt einen schmalen Lichtstreifen herein. Von der Bucht ist manchmal das Wasser am Fels zu hören.',
        'Die Tür geht auf den unteren Verliesgang. An der trockeneren Seite bleibt zwischen Pritsche und Wand Platz zum Stehen.')
    ]
  },
  {
    id: 'ritterfuersten-gemach',
    title: 'Gemach des Ritterfürsten',
    scenes: [
      scene('gemach-des-ritterfuersten', 'Im Gemach des Ritterfürsten',
        'Das private Gemach liegt an der oberen Hafenseite der Burg. Eine Nische schützt das Bett vor Zugluft. Am Schreibtisch fällt das letzte Tageslicht durch den offenen Fensterladen auf das Holz.',
        'Der innere Gang führt zur Empfangsgalerie. Zum Gästegemach geht es über die andere Seite des Wohntrakts.')
    ]
  }
];
