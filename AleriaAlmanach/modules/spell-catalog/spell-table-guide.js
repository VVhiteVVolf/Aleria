// Editorial notes for the printed second edition. Keep the learned rules intact.
// Summaries without base-form numbers also describe the upgraded forms.
const elemente = {
  F02: ['Wasser erwärmen oder ein Kleidungsstück trocknen', 'Der Bote kommt durchnässt zum Empfang. Er kann den Mantel vor der Tür trocknen lassen oder die Wärme für das Wasser im Waschkrug nutzen.'],
  F03: ['Ein bestehendes Feuer teilen oder verlagern', 'Der Saum eines Wandteppichs brennt. Ziehe die Flammen auf den kahlen Steinboden, wo sie ohne Brennstoff erlöschen. Prüfe, ob noch Glut im Gewebe sitzt.'],
  F19: ['Vor Winterkälte schützen', 'Du kannst eine Person aus dem eisigen Fluss bis zur Hütte begleiten. Lege fest, wo ihr nach zehn Minuten Schutz findet, falls die Hütte zu weit entfernt ist.'],
  F11: ['Trockenes Gestrüpp kontrolliert abbrennen', 'Brenne einen Streifen Stoppelfeld zwischen dem Waldbrand und den Scheunen ab. Miss vorher aus, ob der Streifen bis zum Bach reicht. Wo noch trockenes Gras steht, kann das Feuer weiterlaufen.'],
  F20: ['Einen Weg durch Bodenfeuer öffnen', 'Zeichne den freien Streifen durch die brennende Scheune. Wer führt die Pferde hinaus, wer bleibt am Tor? Der Rauch unter dem Dach bleibt gefährlich.'],
  W01: ['Offenes Wasser versetzen', 'Ziehe das Wasser aus der flachen Mulde vor dem Grabmal in den Abfluss. Jetzt lässt sich prüfen, ob der Stein darunter eine Inschrift trägt.'],
  W03: ['Süßwasser schaffen oder jemanden durchnässen'],
  W04: ['Verschmutztes Wasser reinigen', 'Am versandeten Brunnen kann die Gruppe sauberes Wasser für die Weiterreise gewinnen. Zählt die gefüllten Schläuche und legt fest, wo der Rückstand bleibt.'],
  W06: ['Nassen Boden zur Rutschbahn machen'],
  W07: ['Unter Wasser atmen', 'Zwei Taucher können gemeinsam nach dem verlorenen Fährseil suchen. Sprecht vorher Handzeichen ab. Der Zauber gibt euch Luft, aber keine gemeinsame Sprache unter Wasser.'],
  W08: ['Über ruhiges Wasser laufen', 'Über den Mühlteich erreichst du das abgetriebene Boot. Vergleiche die Strecke mit deiner Bewegung, bevor du den Steg verlässt.'],
  W10: ['Mit der Strömung ein Wesen versetzen'],
  W12: ['Eine Eiswand mit einzeln brechenden Abschnitten errichten'],
  W20: ['Einen Steg über ruhiges Wasser legen', 'Die Träger können eine Bahre über den Kanal bringen. Rechnet das Gewicht der Träger mit ein. Vielleicht müssen die Gepäckstücke auf dem Rückweg geholt werden.'],
  W14: ['Den Wasserstand eines Flussabschnitts ändern', 'Senke den Pegel so weit, dass der Eingang unter der alten Brücke freiliegt. Markiert am Ufer die frühere Wasserlinie. Wer im Gang bleibt, wenn das Wasser steigt, muss einen anderen Ausgang finden.'],
  L01: ['Einen losen Gegenstand bewegen', 'Hinter dem Gitter liegt eine Liste mit Namen. Der Wind kann die Seite umblättern oder das ganze Heft näher heranschieben. Entscheide vorher, welche Seite danach oben liegen soll.'],
  L02: ['Einen Satz an einem entfernten Ort hörbar machen', 'Flüstere den Namen des Gastwirts an das offene Küchenfenster. Wer dort steht, hört den Ruf ebenfalls. Für eine vertrauliche Warnung an eine einzige Person eignet sich „Wort am Ohr“.'],
  L03: ['Die Folgen eines Sturzes abmildern'],
  L05: ['Eine Person vor einem Geschoss schützen'],
  L06: ['Rauch vertreiben oder Wesen zurückdrängen'],
  L07: ['Eine Person oder Last senkrecht anheben', 'Ein Korb mit Vorräten erreicht das Fenster im ersten Stock. Dort muss ihn jemand hereinziehen, bevor der Aufwind nachlässt.'],
  L08: ['Einen Vorrat sauberer Atemluft mitnehmen', 'Fülle die Kugel im Hof, bevor du den verrauchten Gang betrittst. Wer den Rückweg versperrt findet, kann die übrige Zeit bis zum nächsten Fenster nutzen.'],
  L14: ['Einen weiten Sprung unterstützen', 'Miss die Lücke zwischen den Dächern und bestimme die Landestelle. Der zusätzliche Aufwind nützt wenig, wenn dort nur ein loses Vordach wartet.'],
  L09: ['Fliegend statt zu Fuß vorankommen', 'Über dem Hof ist die Luft frei. Plane den Weg über die Mauer bis zur nächsten sicheren Landestelle und zähle die Beiträge bis dorthin.'],
  L16: ['Eine Schneise durch Rauch oder dünnen Nebel halten', 'Ziehe die Schneise zwischen dem Steg und dem Leuchtfeuer. Nun kann die Besatzung die verabredeten Lichtzeichen sehen und selbst Antwort geben.'],
  L10: ['Windrichtung bestimmen und Fliegende abdrängen'],
  DN04: ['Hohlräume und oberflächennahe Risse entdecken', 'Lege die beschlagnahmte Schatulle auf den Tisch und berühre ihren Boden. Bis zu einem Gewicht von 10 kg kannst du sie so prüfen. Ein hohler Klang gibt Anlass, nach einem zweiten Boden zu suchen. Ob dort Briefe oder bloß ein alter Einsatz liegen, zeigt sich erst beim Öffnen.'],
  DN09: ['Die Hörweite von Gesprächen begrenzen', 'Markiere den Rand der Dämpfung im Schankraum. Der Wirt am Nebentisch sitzt womöglich noch nah genug, um die Namen zu verstehen.'],
  DN12: ['Mehrere Treffer mit Donnerschaden abfangen'],
  BL04: ['Lose Spuren und Papierfetzen bergen', 'Ein Brief wurde zerrissen und zwischen die Dielen gekehrt. Fahre mit einer geladenen Münze an den Fugen entlang. Die erreichbaren trockenen Fetzen haften daran. Legt die Stücke zusammen und lest, welche Namen und Zahlen erhalten sind.'],
  BL11: ['Mehrere Treffer mit Blitzschaden abfangen'],
  E01: ['Die Richtung schwerer Schritte erspüren', 'An einer Weggabelung kannst du feststellen, aus welchem Gang sich der beladene Karren nähert. Sobald er hält, bleibt dir nur die zuletzt gespürte Richtung.'],
  E03: ['Die Füße eines Wesens festsetzen'],
  E04: ['Erde zu Stufen, Rinnen oder Mulden formen', 'Unter dem Zelt sickert Regenwasser hervor. Ziehe eine Rinne zum Hang und häufe den Aushub an der Wetterseite an. Wohin fließt das Wasser jetzt?'],
  E07: ['Einen Geröllweg räumen oder unwegsam machen', 'Über den Geröllhang muss eine Trage. Markiere den geräumten Streifen und entscheide, wohin die losen Steine rollen sollen.'],
  E18: ['Mehrere leichte körperliche Treffer abfangen'],
  E09: ['Körperlichen Schaden aus einem Schutzvorrat mindern'],
  E10: ['Eine Öffnung, Treppe oder Stütze aus Stein formen', 'Im eingestürzten Keller klopft jemand hinter dem Schutt. Lass eine Öffnung für Wasser und Licht entstehen. Wo der Stein die Decke trägt, wäre ein breiter Durchgang riskant.'],
  E19: ['Aus der Entfernung einen Absatz im Fels formen', 'Die unterste Stufe der Felsentreppe ist weggebrochen. Forme aus dem losen Stein am Fuß der Treppe eine Rampe von höchstens einem Meter Höhe. Können die Träger mit der Bahre jetzt hinauf?'],
  E12: ['Eine Steinwand aus einzelnen Abschnitten errichten'],
  E20: ['Eine Öffnung mit einer Steinplatte verschließen', 'Setze die Platte in den leeren Türrahmen und markiere, wer auf welcher Seite steht. Verfolge die Strukturpunkte, bis die Platte zerbricht oder die Konzentration endet.'],
  E13: ['Gelände abtragen oder aufschütten', 'Leitet den nächsten Regenguss über einen neuen Graben am Lager vorbei. Zeichnet ein, wo ihr den Aushub aufschüttet und wessen Feld das Wasser danach erreicht.'],
  Z01: ['Wesen durchnässen oder ein Beet bewässern'],
  Z02: ['Sichtlinien mit Nebel unterbrechen', 'Will die Gruppe im Nebel unbemerkt an der Wache vorbei, braucht sie selbst eine Orientierung. Eine Hand am Geländer hält die Gefährten auf dem Steg.'],
  Z04: ['Den Boden aufweichen und Wesen festsetzen'],
  Z12: ['Einen windarmen Zufluchtsort schaffen', 'Wirke den Zauber auf dem Steg. Während die letzten Passagiere von Bord gehen, treibt das Schiff bereits ab. Das Auge bleibt am Steg. Wo gerät das Schiff wieder in den Sturm?'],
  Z13: ['Das örtliche Wetter allmählich verändern', 'Ein beladener Kahn wartet auf Wind. Legt fest, ob aus der herrschenden Flaute eine Brise werden kann. Die Mannschaft muss das Ablegen auf den Wetterwechsel abstimmen.'],
  Z15: ['Einen Landstrich heben oder senken', 'Die alte Straße liegt unter Wasser. Legt zuerst den Verlauf des künftigen Damms fest und zeigt, woher die Erde kommt. Die neue Senke kann einen anderen Hof vom Weg abschneiden.'],
  Z16: ['Wetter und Boden eine Woche lang stabilisieren', 'Die Obstbäume stehen in Blüte, für die Nacht ist Frost angekündigt. Bestimmt, welche Gärten innerhalb der vier Anker liegen. Das Dorf muss die Steine und die Wasserzufuhr für die Dauer der Kälte bewachen.']
};

const restitution = {
  R01: 'Auf dem Karren liegen mehrere reglose Reisende. Untersuche sie einzeln und erfahre, wer noch lebt. Ist eine auffällige Stelle erkennbar, zeige sie dem Heiler. Die Ursache bleibt offen.',
  R17: 'Noch mit der Tasse in der Hand kann der Gast die anderen vor dem Tee warnen. Für seine nächsten zwei Beiträge, höchstens zehn Minuten lang, ruhen die Folgen des Gifts. Was in dieser Zeit ausgefallen ist, wird später nicht nachgeholt.',
  R18: 'Sind zwei Gifte im Spiel, wähle in der Grundform eines davon aus. Streiche nur die an diese Quelle gebundenen Folgen. Schon verlorene Trefferpunkte bleiben verloren.',
  R20: 'Die Fähre legt erst am Morgen ab. Notiere, wie lange es bis zum nächsten Krankheitsschub dauert. Nach den sechs Stunden läuft genau diese Restzeit weiter. Die anderen Reisenden können sich weiterhin anstecken.',
  R21: 'Eine Gelähmte kann mit den Augen antworten, aber ihre Hand gehorcht ihr nicht. Löst sich die körperliche Blockade, kann sie selbst auf einen Verdächtigen zeigen. Eine Verletzung der Hand bleibt bestehen.',
  R22: 'Nach dem Glockenschlag hört der Lotse auf einem Ohr nur Pfeifen. Ist die Störung vorübergehend, kann er die Rufe vom Kai wieder unterscheiden. Ein zerstörtes Ohr verlangt eine andere Behandlung.',
  R25: 'Die Schreiberin hat eine verletzte Hand. Wählt die Probe, mit der sie ihre Unterschrift unter den Vertrag setzt. Verringert nur den vermerkten Abzug durch Schmerzen. Wie die Unterschrift gelingt, entscheidet weiter der Wurf.',
  R26: 'Der erschöpfte Schwimmer muss noch bis zur Leiter gelangen. Notiert den Abzug für die Anstrengung und die beiden Beiträge, in denen er geringer ausfällt. Die Entfernung bleibt dieselbe.',
  R27: 'Wecke den eingeschlafenen Ausguck, ohne über das ganze Deck zu rufen. Wer nahe bei dir steht, kann deine Formel hören. Der Ausguck entscheidet selbst, ob er Alarm schlägt.',
  R34: 'Dem Boten droht eine Lähmung. Sag vor seiner Konstitutionsrettung an, dass du ihm beistehst. Muss er zugleich einem Gift widerstehen, gilt der Bonus nur gegen die Lähmung. Die erste Fassung nennt zusätzlich Berührung. Nach dem ursprünglichen Regelplan spielt ihr die Reaktion auf Distanz. Eine freie Hand und Sicht auf den Boten in bis zu 9 m Entfernung genügen.',
  R35: 'Trenne bei einem vergifteten Treffer die Verletzung vom Gift. Nur der Giftanteil wird halbiert. Andere Folgen der Vergiftung benötigen weiterhin eine Behandlung.',
  R39: 'Eine Gefährtin auf dem Nachbardach wird getroffen. Ordne die Reaktion zu, bevor ihr den Schaden bestätigt. Teile den Schutz einmal auf die körperlichen Schadensanteile dieses Treffers auf. Die erste Fassung nennt zusätzlich Berührung. Nach dem ursprünglichen Regelplan spielt ihr die Reaktion auf Distanz. Eine freie Hand und Sicht auf die Gefährtin in bis zu 6 m Entfernung genügen.'
};

// The same source numbers also exist in the historical Elementarismus book.
// Keep presentation copy separate from versioned combat rules and saved spells.
export function spellTableGuide(entry) {
  if (!entry) return {};
  const { catalog, revision, sourceId } = entry;
  if (entry.id === 'toene-botschaft' && revision === 2) {
    return { example: 'Am Tor flüsterst du der Kundschafterin auf der Mauer zu, dass alle bereit sind. Nur du hörst ihre Antwort, wann sich das Fallgatter hebt.' };
  }
  if (catalog === 'elemente' && revision === 2 && Object.hasOwn(elemente, sourceId)) {
    const [summary, example] = elemente[sourceId];
    return { summary, example };
  }
  if (catalog === 'restitution' && revision === 1 && Object.hasOwn(restitution, sourceId)) {
    return { example: restitution[sourceId] };
  }
  return {};
}
