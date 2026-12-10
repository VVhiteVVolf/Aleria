const scene = (id, title, ...intro) => ({ id, title, intro });

export const CASTELL_PENDRAG_RULER_SCENE = {
  id: 'koenigliche-gemaecher',
  title: 'Im Gemach König Tristan Pendrags',
  artVersion: 3,
  intro: [
    'Die hohen Räume des Festsaalflügels weichen hinter der privaten Tür einer wärmeren Stube. Das Himmelbett aus dunkler Eiche steht hinter indigofarbenen Vorhängen. Zwischen der Sitzecke am Kamin und dem Schreibtisch bleibt ein freier Streifen Steinboden.',
    'Am Fenster lässt sich selbst bei geschlossenem Vorhang noch lesen. Die seitliche Loggia liegt direkt über dem Abhang. Von dort sieht man zwischen den Zinnen hindurch auf die tiefer liegenden Dächer Mathragons.'
  ]
};

export const CASTELL_PENDRAG_COMPLEX = [
  {
    id: '',
    scenes: [
      scene('auffahrt-am-fels', 'Auf der königlichen Auffahrt',
        'Der gepflasterte Weg steigt in scharfen Kehren am Burgfelsen hinauf. Die Stützmauer verschwindet nach unten im Hang. Auf dem breiten Absatz vor der letzten Kurve bleibt für Wagen und Reiter ein Platz zum Warten.',
        'Über den Felsvorsprüngen steht das Königliche Hochtor. Beim Blick zurück liegen Mathragons Mauerringe schon mehrere Terrassen tiefer.'),
      scene('oberer-palastplatz', 'Auf dem oberen Palastplatz',
        'Die breite Treppe vom Ehrenhof endet auf einem hoch gelegenen Platz zwischen Bergfried und Kapelle. Hohe Pfeiler fassen den offenen Steinboden ein. Auf der Bank am Rand kann man warten, ohne die Wege zu den Türen zu versperren.',
        'Zum Palast geht es geradeaus. Neben der Kapellenwand biegt ein schmalerer, gedeckter Durchgang zu den Gärten ab.')
    ]
  },
  {
    id: 'koenigliche-gaerten',
    scenes: [
      scene('quellterrasse', 'Auf der Quellterrasse',
        'An der Bergseite der Gärten tritt Wasser aus einer gefassten Spalte im Fels in ein niedriges Becken. Hinter den Steintrögen wachsen Kräuter geschützt vor dem Wind. Der Weg ist hier schmal genug, dass sich zwei Menschen an der Brüstung ausweichen müssen.',
        'Über den unteren Pfeilern öffnet sich der Blick in die Schlucht. Das Rauschen aus dem Bergbecken trägt bis hinüber zur Terrasse.')
    ]
  },
  {
    id: 'koenigliche-stallungen',
    scenes: [
      scene('sattlerei', 'In der Sattlerei',
        'In der Werkstatt hinter den Stallungen liegen Lederriemen und Schnallen auf einer breiten Werkbank. Unter den Sparren hängen Zügel und Ersatzgeschirr. Am Fenster steht ein Sattel auf einem hölzernen Bock.',
        'Die Tür zum Stallhof ist breit genug, um beladene Sattelböcke hinauszutragen. Ein niedriger Schrank hält das Ersatzleder trocken und griffbereit.')
    ]
  },
  {
    id: 'koeniglicher-thronsaal',
    scenes: [
      scene('audienzvorhalle', 'In der Audienzvorhalle',
        'Vor den hohen Flügeltüren des Thronsaals verbreitert sich die Vorhalle. In den tiefen Fensternischen kann man warten und sprechen, während der Mittelgang für Ankommende frei bleibt.',
        'Von hier sind die Geräusche des Palasts gedämpft. Wer zur öffentlichen Audienz gerufen wird, tritt durch die große Tür am Ende der Halle.')
    ]
  },
  {
    id: 'ratskammer-des-koenigs',
    scenes: [
      scene('kronrats-vorzimmer', 'Im Vorzimmer des Kronrats',
        'Ein Sitz entlang der Wand und ein schmales Fenster genügen für die kleine Gruppe, die auf Einlass in die Ratskammer wartet. An der Innentür geht selbst ein knappes Gespräch im dicken Holz und den schweren Vorhängen unter.',
        'Der Vorraum schließt den Palastgang ab. Wer Akten aus der Kanzlei bringt, kann sie hier ablegen und wieder zur Treppe zurückkehren.'),
      scene('kartenkammer', 'In der Kartenkammer',
        'Hier können die Karten aus dem Archiv auf einem breiten Tisch ausgebreitet werden. Am Rand liegen Gewichte und Messzirkel bereit. Flache Schubladen nehmen auch die größten zusammengelegten Blätter auf.',
        'Unter den Fenstern bleibt genug Platz, um von mehreren Seiten auf dieselbe Karte zu zeigen. Aus der Ratskammer führt der Weg über wenige Schritte bis an den Tisch.')
    ]
  },
  {
    id: 'koenigliche-burgwache',
    scenes: [
      scene('torwerk', 'Im Torwerk',
        'Hoch über dem Durchlass verschwindet das Torwerk zwischen dicken Mauern. Welle, Seile und Beschläge nehmen einen großen Teil der Arbeitsbühne ein. Neben dem Geländer bleibt ein freier Durchgang zur schmalen Treppe.',
        'Von oben dringt durch die Scharte Bergwind in den Raum. Die nächste Tür führt zur Wache, die Stufen am anderen Ende führen zum Tor hinab.'),
      scene('ruestkammer', 'In der Rüstkammer der Burgwache',
        'Ein schmaler Streifen Tageslicht fällt über den Boden zwischen den Gestellen. In den unteren Fächern liegen Schilde und Gürtel, darüber hängen Ersatzstücke und Mäntel. An der Bank neben der Tür können Riemen und Schnallen instand gesetzt werden.',
        'Die Kammer liegt am Übergang von der Wachstube zur Walltreppe. Auch bei geöffneten Schrankflügeln bleibt der Gang frei.')
    ]
  },
  {
    id: 'koenigliche-kanzlei-archiv',
    scenes: [
      scene('siegelstube', 'In der Siegelstube',
        'In der kleinen Werkstube neben der Kanzlei werden beglaubigte Schriftstücke gebündelt und versiegelt. Bindfäden, Wachs und Hüllen liegen griffbereit. Das Fenster sitzt so tief in der Wand, dass sein schmales Licht direkt auf den Arbeitstisch fällt.',
        'Fertige Sendungen gehen von der inneren Tür zurück zur Kanzlei. Der Zugang von außen endet in der Botenhalle.'),
      scene('botenhalle', 'In der Botenhalle',
        'An der Botenhalle mündet ein Seitengang vom Ehrenhof ein. In den Fächern hinter der langen Bank warten verschnürte Sendungen, daneben ist Platz für Reisetaschen und Umhänge.',
        'Wer Nachrichten bringt, kann an der Bank warten. Die Kanzlei und die privaten Räume des Rats beginnen erst hinter den folgenden Türen.')
    ]
  },
  {
    id: 'koeniglicher-gaestefluegel',
    scenes: [
      scene('gesandtenzimmer', 'Im Gesandtenzimmer',
        'Neben dem Bett mit hellen Vorhängen steht eine Truhe für das Reisegepäck. Auf dem Schreibtisch am tiefen Fenster lässt sich eine Antwort verfassen, ohne den Gästeflügel zu verlassen.',
        'Von der Galerie führt der Weg zum Festsaal. Bei geschlossener Tür bleibt vom Hofbetrieb nur das leise Geräusch der Schritte vor dem Zimmer.'),
      scene('gaestegalerie', 'In der Gästegalerie',
        'Die Türen der Gästezimmer liegen hintereinander an einer überdachten Galerie. Vor einer der tiefen Fensternischen ist eine Bank eingelassen. Von der Ecke aus reicht der Blick bis in den Hof hinunter.',
        'Ein kurzer Verbindungsgang führt zum Festsaal. Die privaten Zimmer des Palasts erreicht man über eine andere Treppe.')
    ]
  },
  {
    id: 'koeniglicher-versorgungstrakt',
    scenes: [
      scene('diensthof', 'Im Diensthof',
        'Zwischen Stallungen und Küchenflügel liegt ein gepflasterter Hof für Lieferungen. Leere Wagen und Körbe stehen unter einem niedrigen Dach. Der Weg durch die Mitte bleibt für beladene Karren frei.',
        'Die gedeckten Türen trennen die Wege zu Küche, Keller und Backstube. Von hier kann das Personal die Säle erreichen, ohne durch den Ehrenhof zu gehen.'),
      scene('speisekeller', 'Im Speisekeller',
        'Die kühlen Fächer liegen an beiden Seiten des tonnengewölbten Gangs. Große Fässer stehen tief am Boden. Darüber bleiben Gefäße, eingewickelte Vorräte und Säcke sortiert und trocken.',
        'An der Treppe zur Küche schließt eine schwere Tür die warme Luft aus. Eine kleine Lüftungsöffnung über den hinteren Regalen führt nach draußen.'),
      scene('zisterne', 'An der Zisterne',
        'Unter dem Versorgungstrakt sammelt sich Regenwasser in einem gefassten Becken. In den Mauern wechseln frischer gefugte Blöcke mit offenem Burgfels. Die Lampen am Rand reichen aus, um die hohe Wölbung im Wasser wiederzuerkennen.',
        'Ein abgegrenzter Steg führt zur Entnahmestelle. Wer aus Richtung Küche kommt, muss auf den letzten nassen Treppenstufen auf den Boden achten.'),
      scene('backstube', 'In der Backstube',
        'Der tiefe Backofen sitzt in einer Wand zur Felsseite. Neben der Öffnung lehnen Brotschieber, und unter dem Fenster liegt das bemehlte Brett für die Teiglinge.',
        'Vor der Tür lässt sich Brot von der warmen Stube in den kühleren Dienstgang tragen. Auf dem Tisch zur Hofseite ist Platz für mehrere volle Körbe.'),
      scene('personalstube', 'In der Personalstube',
        'Die Stube schließt an den Dienstgang an. Ein langes Brett, Bänke und schlichtes Geschirr genügen für eine gemeinsame Mahlzeit. Auf der Fensterbank liegt ein Korb mit flickbedürftigen Tüchern.',
        'Neben der Herdnische führt eine kurze Treppe zurück in den Versorgungstrakt. Wer zwischen zwei Wegen kurz zur Ruhe kommen will, findet am Ende der Bank einen Platz.')
    ]
  },
  {
    id: 'koeniglicher-bergfried',
    title: 'Königlicher Bergfried',
    scenes: [
      scene('koenigliche-haupttreppe', 'Auf der Königlichen Haupttreppe',
        'Die breite Treppe schwingt zwischen Pfeilern und tiefen Fenstern durch mehrere Stockwerke. Beim Aufstieg ist die nächste Ebene sichtbar, lange bevor man den oberen Absatz erreicht.',
        'Am ersten Absatz zweigt der Weg zu den Audienzräumen ab. Weiter oben schließen sich Galerie und Loggia an.'),
      scene('grosse-palastgalerie', 'In der Großen Palastgalerie',
        'Die lange Galerie zieht sich an den hohen Fenstern des Bergfrieds entlang. Lichtstreifen fallen über die alten Steinplatten und die Bank entlang der Außenseite. Gegenüber hängen schwere Stoffe zwischen den Türen.',
        'An einem Ende führt die große Treppe hinab. An der gegenüberliegenden Biegung lässt sich die über dem Tal gelegene Loggia erreichen.'),
      scene('kronenschatzkammer', 'In der Schatzkammer der Krone',
        'Tief im Bergfried stehen eisenbeschlagene Truhen hinter einer schweren Tür. In den Wänden sitzen niedrige verschließbare Schränke. Ein freier Tisch mit Waage dient dazu, Übergaben einzeln zu prüfen und festzuhalten.',
        'Nur wenig Licht erreicht das Gewölbe. Die kurze Treppe bindet die Kammer an die innere Seite des Bergfrieds an.'),
      scene('palastloggia', 'Auf der Palastloggia',
        'Die offene Galerie liegt auf der Talseite des Bergfrieds. Zwischen den Pfeilern ist die Tiefe des Burgfelsens unmittelbar zu sehen. Weiter unten erkennt man die gestaffelten Mauerringe und Dächer Mathragons.',
        'Auf der Sitzbank bleibt man im Schatten der Bögen. Über den gedeckten Rückweg gelangt man wieder in die Große Palastgalerie.')
    ]
  },
  {
    id: 'koenigliches-felsverlies',
    title: 'Königliches Felsverlies',
    interiorMapId: 'koenigliches-felsverlies-untergeschoss',
    scenes: [
      scene('felsverlies-gang', 'Im Gang des Felsverlieses',
        'Die Treppe führt unter dem Bergfried zu einem langen Gang im Burgfels. An manchen Stellen tragen gemauerte Bögen die Decke, dazwischen tritt das rohe Gestein hervor.',
        'Einzelne Türen liegen in Seitennischen. Zur Wachstube hin bleibt der Gang eben und ausreichend hell, um über den Absatz zu gehen.'),
      scene('felsverlies-zelle', 'In einer Zelle des Felsverlieses',
        'Ein kleiner Lichtstreifen aus dem hoch gelegenen Fenster erreicht die Steinbank. Daneben passen ein niedriger Hocker und ein Wassereimer. Die massive Tür führt direkt in den tiefer liegenden Gang zurück.',
        'Das Gestein hält den Raum kühl. Von der Burg darüber hört man kaum etwas.'),
      scene('felsverlies-wachstube', 'In der Wachstube des Felsverlieses',
        'Am Ende des unteren Gangs stehen eine Schreibbank und ein Tisch mit dem Wachbuch. Der Schlüsselring hängt an der Wand zum Durchlass. Von der Sitzbank aus lassen sich Stufen und Gang zugleich überblicken.',
        'Die kleine Stube bleibt auch bei geschlossener Tür an der Seite des Verliesgangs erreichbar.')
    ]
  },
  {
    id: 'koenigliche-kapelle',
    title: 'Königliche Burgkapelle',
    scenes: [
      scene('kapellenvorhalle', 'In der Kapellenvorhalle',
        'Zwei Bogenöffnungen führen vom oberen Palastplatz in einen kühlen, schlichten Vorraum. Hinter der ersten Tür bleibt Platz zum Warten. Durch den inneren Durchlass fällt bereits farbiges Licht auf die Steinplatten.',
        'Neben den Sitznischen beginnt eine schmale Treppe. Sie führt auf die Galerie über dem Kapellenraum.'),
      scene('koenigliche-kapelle', 'In der Königlichen Burgkapelle',
        'Das hohe Farbfenster wirft getrennte blaue, rote und helle Lichtfelder auf den Chor. Vor dem schlichten steinernen Altar stehen Kerzen. Die seitlichen Wege bleiben zwischen Pfeilern und Bänken frei.',
        'Der Raum liegt in der geschützten Biegung des Felsens. Vom Palastplatz dringt durch die Vorhalle nur wenig Lärm bis hierher.'),
      scene('kapellengalerie', 'Auf der Kapellengalerie',
        'Von der schmalen oberen Galerie blickt man schräg hinab in den Kapellenraum. Schwere Bögen teilen die Sicht in einzelne Öffnungen. An der Brüstung fällt das Licht aus dem Farbfenster auf die Hände.',
        'Die kleine Treppe bleibt seitlich erreichbar. Der Altartisch und die Bänke unten sind durch die Bögen zu sehen.')
    ]
  },
  {
    id: 'bibliothek-und-sternterrasse',
    title: 'Königliche Bibliothek und Sternterrasse',
    scenes: [
      scene('koenigliche-bibliothek', 'In der Königlichen Bibliothek',
        'Die Regale folgen dem runden Turmmantel über zwei Ebenen. Von der Galerie aus erreicht man die oberen Fächer. Unten steht ein Lesetisch im schrägen Licht der hohen Fenster.',
        'Eine innere Treppe zieht sich zu den Räumen über der Bibliothek hinauf. Von dort führt eine wetterfeste Tür auf die Sternterrasse.'),
      scene('sternterrasse', 'Auf der Sternterrasse',
        'Auf dem hohen Austritt zwischen Turmspitzen wird der Blick zu den Bergkämmen frei. Ein kleiner Messring steht geschützt neben der Steinbrüstung. Bei klarem Wetter lässt sich von hier die Richtung heller Sterne bestimmen.',
        'Die Treppentür hält den Wind aus dem Bibliotheksturm fern. Wenn es dunkel wird, sind nur wenige Lichter weit unten in Mathragon sichtbar.')
    ]
  }
];
