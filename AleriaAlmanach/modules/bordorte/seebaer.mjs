export const seebaer = {
  id: 'seebaer', title: 'Der Seebär', type: 'Schiff', category: 'Kriegskogge',
  coverPosition: 'center 30%',
  stamp: 'Haus Arth · Klaueninseln',
  symbol: '/AleriaAlmanach/assets/ship-crews/rhydians-schiffsmannschaft/der-seebaer-wappen.png',
  description: 'Rhydian Arths Kriegskogge mit dem Bären auf dem Fischschwanz.',
  captain: ['Kapitän', 'Rhydian Arth'],
  intro: 'Über der Gischt leuchtet auf dem Großsegel ein roter Bär mit einem Fischschwanz. Eigentlich wollte Rhydian seine Kogge <em>Nimues Streiter</em> nennen. Beim Umtrunk mit Ianto Pawen und Gwylim Arth geriet die geplante Meerjungfer dem Bären des Hauses Arth immer ähnlicher. Als Rhydian wieder nüchtern war, hatte sein Erster Maat die Taufe des <strong>Seebären</strong> bereits in die Wege geleitet.',
  berths: 'Die vordere Wache schläft bei der Waffenkammer. Im Logis liegen die Kojen der übrigen Seeleute in zwei Reihen an der Bordwand. Bei voller Stärke werden zehn Hängematten eingehängt. Iantos Bär Bootsmops schläft am liebsten mitten im Weg, die orange Schiffskatze Admiral Krümel auf dem weichsten Kissen.',
  quarters: [
    { room: 'kajuete', fixed: 1, residents: ['Rhydian Arth'],
      note: 'Rhydian erreicht die Pinne über den kurzen Aufgang am Heck. Sein Knappe schläft vorn bei der Wache.' },
    { room: 'maate', fixed: 2, residents: ['Ianto Pawen', 'Gwylim Arth'],
      note: 'Die Maate teilen sich eine Kammer neben der Kajüte. Der Riegel sitzt gerade hoch genug, dass Bootsmops ihn in Ruhe lässt.' },
    { room: 'kammer', fixed: 12, residents: ['Gwaeden Beryn', 'Håkon Graufels', 'Llew Dyfrgi', 'Unig Unigol', 'Padrig Eirth', 'Barry Dianc', 'Clinoch Cwingod', 'Cadyn Morgwynt'],
      note: 'Die vordere Kammer hat Platz für die Ritter, den Knappen, die beiden Meister und vier weitere Wachleute. Unter jeder Koje liegt eine niedrige Truhe.' },
    { room: 'logis', fixed: 45, extra: 10, residents: ['Uwchric Mathgraig', 'Oenric Prys', 'Helban Morgwynt', 'Saithric Derynwal', 'Saithar Morglan',
      'Thalan Bowen', 'Neddwyn Bevan', 'Perwyn Neddeth', 'Iwrban Dyger', 'Leif Nebelkind', 'Bjarne Rotsträhne',
      'Maelban Penry', 'Ellor Parry', 'Ketil Rabenzorn', 'Gwaedric Gwernhelyd', 'Cyror Cledrann', 'Pereth Halenwych'],
      note: 'Der Steuermann und die Ablösung für den Ausguck liegen am Niedergang. Die zusätzlichen Hängematten hängen mittschiffs über den Backen.' }
  ],
  decks: [
    {
      id: 'oberdeck', title: 'Oberdeck', subtitle: 'Die Wache unter dem roten Segel',
      route: 'Leif kann aus dem Mastkorb bis zur Pinne rufen. Am Fuß der Wanten führt eine Treppe ins Logis, die Ladeluke hinunter zu den Fässern.',
      scenes: [{
        id: 'oberdeck', title: 'Unter dem Seebären', imageLabel: 'Wanten',
        views: [{ id: 'ausguck', label: 'Krähennest' }, { id: 'steuerstand', label: 'Steuerstand' }],
        cast: ['Rhydian Arth', 'Ianto Pawen', 'Gwylim Arth', 'Leif Nebelkind', 'Uwchric Mathgraig', 'Bjarne Rotsträhne',
          'Helban Morgwynt', 'Cyror Cledrann', 'Gwaeden Beryn', 'Cadyn Morgwynt'],
        intro: ['Regen tropft aus den Wanten. Unter dem roten Segel streckt der Wind die letzten Falten glatt. Am Steuerstand schaukelt die Laterne und schickt mit jeder Rollbewegung einen Lichtfleck über die Pinne.',
          'Durch die nächste Regenwand dringt ein Licht. Von der Back aus sieht es aus, als stünde es still. Leif hat aus dem Krähennest einen besseren Blick.'],
        hint: 'Wandert das Licht mit der Dünung, und welchen Kurs ruft die Wache nach achtern?'
      }]
    },
    {
      id: 'kajueten', title: 'Kajüten und Kartenstube', subtitle: 'Hinter der Tür mit der Bärentatze',
      route: 'Der Gang unter dem Steuerstand führt an der Tür der Maate vorbei zu Rhydian und zur verschlossenen Schiffskasse.',
      scenes: [
        {
          id: 'kajuete', title: 'Rhydians Kajüte', cast: ['Rhydian Arth', 'Ianto Pawen', 'Gwylim Arth', 'Cadyn Morgwynt', 'Maelban Penry'],
          intro: ['Eine schwere Bärentatze aus Messing hält den Klopfring. Wenn der Wind von achtern kommt, schlägt er gegen die Tür. Cadyn hat sich angewöhnt, ein Stück Stoff dahinterzuklemmen.',
            'Auf dem Pult liegt ein Entwurf für eine Bestellung bei einem Segelmacher. Maelban hat genau dort eine Lücke gelassen, wo die Farbe des neuen Tuchs stehen soll.'],
          hint: 'Wie viel vom alten Seebären soll der Segelmacher übernehmen?'
        },
        {
          id: 'maate', title: 'Kammer der Maate', cast: ['Ianto Pawen', 'Gwylim Arth', 'Gwaeden Beryn'],
          intro: ['Ein feuchter roter Mantel tropft neben der Koje auf die Dielen. Auf dem Truhendeckel liegen zwei Schlüssel und ein paar lange rotbraune Haare.',
            'Wenn Bootsmops sich vor die Tür legt, geht sie nur eine Handbreit auf. Heute lässt sich der Riegel heben, doch auf der anderen Seite atmet etwas tief und zufrieden.'],
          hint: 'Womit lässt sich Iantos Bär für einen Platz weiter hinten gewinnen?'
        },
        {
          id: 'kartenstube', title: 'Kartenstube und Schiffskasse', imagePosition: 'center 60%',
          cast: ['Saithric Derynwal', 'Uwchric Mathgraig', 'Perwyn Neddeth', 'Maelban Penry', 'Rhydian Arth'],
          intro: ['Neben der Kompassschale hält Perwyn die Kasse unter Verschluss. Wer den Tisch zum Rechnen braucht, muss warten, bis Saithric mit der Karte fertig ist.',
            'Der Abstand zwischen zwei Buchten passt auf der Karte bequem unter den Daumen. Uwchric erinnert sich noch an die letzte Fahrt, auf der sie den ganzen Tag für diese Strecke gebraucht haben.'],
          hint: 'Welche Strömung hat Uwchric damals so viel Zeit gekostet?'
        }
      ]
    },
    {
      id: 'zwischendeck', title: 'Zwischendeck', subtitle: 'Iwrbans Fiedel und die vordere Wache',
      route: 'Links vom Niedergang liegt Ellors Kombüse. Wer über die Bänke hinweg nach vorn schaut, sieht die Türen zum Lazarett und zum Wachquartier.',
      scenes: [
        {
          id: 'logis', title: 'Mannschaftslogis', cast: ['Iwrban Dyger', 'Oenric Prys', 'Bjarne Rotsträhne', 'Leif Nebelkind', 'Cyror Cledrann', 'Gwylim Arth'],
          intro: ['Iwrbans Fiedel hängt an einer Lederschlaufe über der Back. Wenn alle zusammen am Fall ziehen müssen, gibt er ihnen oben den Takt. Hier unten kann er ein Lied zu Ende spielen.',
            'Jemand hat die Melodie der letzten Wache mit einer neuen Strophe versehen. Beim Wort „Meerjungfer“ sehen plötzlich alle zur Tür.'],
          hint: 'Wer singt weiter, wenn die Maate hereinkommen?'
        },
        {
          id: 'kammer', title: 'Wachquartier und Waffen', imagePosition: 'center 74%', imagePosition: 'center 67%',
          cast: ['Gwaeden Beryn', 'Håkon Graufels', 'Llew Dyfrgi', 'Unig Unigol', 'Padrig Eirth', 'Barry Dianc', 'Clinoch Cwingod', 'Cadyn Morgwynt'],
          intro: ['Die Kojen der Ritter liegen an der vorderen Bordwand. Gegenüber hängen Schwerter und Schilde griffbereit an einer langen Leiste. Gwaeden kann den Raum zum Appell von innen schließen.',
            'Unter einem Schild tritt langsam Wasser hervor. Die Lederschlaufen darüber sind trocken. Håkon hat den ersten Rostfleck schon mit dem Daumen blank gerieben.'],
          hint: 'Wer hat den Schild nach der letzten Wache hier abgestellt?'
        },
        {
          id: 'kombuese', title: 'Ellors Kombüse', imagePosition: 'center 65%', cast: ['Ellor Parry', 'Ketil Rabenzorn', 'Pereth Halenwych'],
          intro: ['Ellor hat den schweren Kupfertopf in die Herdstelle gesetzt. Der Dampf zieht zur Luke hoch und vom Deck fällt ein dünner Regen aus Salztropfen herein.',
            'Für die Nachtwache reicht der Eintopf noch, solange niemand ein zweites Mal kommt. Am Haken neben der Tür hängt bereits ein leerer Napf.'],
          hint: 'Wer schickt den Napf zurück, und woher kommt noch eine Portion?'
        },
        {
          id: 'lazarett', title: 'Neddwyns Lazarett', imagePosition: 'center 65%', cast: ['Neddwyn Bevan', 'Oenric Prys', 'Cadyn Morgwynt'],
          intro: ['Hinter der schweren Tür wird der Lärm aus dem Logis dumpf. Neddwyn hält die Schienen nach Länge geordnet und wärmt die Binden vor dem Anlegen in der Hand.',
            'Eine der schmalen Schienen ist frisch mit dem Messer geglättet. Daran klebt ein einzelnes orangefarbenes Haar.'],
          hint: 'Für wessen Bein hat Neddwyn eine so kurze Schiene gebraucht?'
        }
      ]
    },
    {
      id: 'unterraum', title: 'Unterraum', subtitle: 'Pökelfässer, Ballast und Pech',
      route: 'Der Gang zwischen den Fässern endet an einem weiteren Abstieg. Unter dem Boden der Last arbeiten die Handwerker am Kiel.',
      scenes: [
        {
          id: 'proviant', title: 'Fässer und Vorräte', imagePosition: 'center 69%', cast: ['Saithar Morglan', 'Ketil Rabenzorn', 'Pereth Halenwych', 'Ellor Parry', 'Perwyn Neddeth'],
          intro: ['Saithar lässt die Fässer mit den Spunden zum Gang legen. Ketil braucht nur die Hand unter den Stopfen zu halten, um zu merken, wenn eines undicht ist.',
            'Der Tropfen am vordersten Fass schmeckt salzig. Laut Kerbholz sollte hier das letzte Fass Süßwasser aus dem Hafen liegen.'],
          hint: 'Wo beginnt die Verwechslung in der Reihe?'
        },
        {
          id: 'bilge', title: 'Bilge und Kielgang', imagePosition: 'center 61%', cast: ['Thalan Bowen', 'Gwaedric Gwernhelyd', 'Cyror Cledrann', 'Helban Morgwynt'],
          intro: ['Der Geruch nach Pech hängt unter den Bodenbrettern. Auf dem schmalen Steg liegen Kalfatholz und Eisen. Zwischen den Ballaststeinen zieht ein dünner Wasserfaden nach achtern.',
            'Thalan kann die Fuge erst sehen, wenn jemand die Laterne von der anderen Seite hinhält. Beim Rollen schlägt von unten etwas gegen den Steg.'],
          hint: 'Was findet Gwaedric unter dem losen Brett?'
        }
      ]
    }
  ]
};
