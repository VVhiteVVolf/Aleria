import { YSGELLFOR_WORKSITES } from '../../../shared/caer-ysgellfor/worksites.mjs';

const buildingTeam = [
  ['Bauaufsicht aus Gwynthor', ['cyran-craigddu']],
  ['Leitung der Zimmerleute', ['brenan-cefnlas']]
];

const operations = {
  gestuet: {
    type: 'Burgstall und Gestüt',
    history: 'Am Gatter lassen sich die Pferde für eine Fuhre in Ruhe zusammenstellen. Janric geht den Weg bis zur Remise mit, wenn zwei Tiere zum ersten Mal nebeneinander ziehen. Drückt das Geschirr, kommt Oenella aus der Sattlerei dazu. Die Gastpferde der Ährengarbe bleiben bei Ifan Penllan.',
    stats: [['Eigentümer', 'Burg Caer Ysgellfor'], ['Lage', 'Neben dem Hundezwinger'], ['Bestand', 'Reitpferde, Zugpferde und Fohlen'], ['Unterkunft', 'Stube der Rhoslan am Stall']],
    related: [['sattlerei', 'Sattlerei der Rhoslan'], ['herberge', 'Gaststall der Ährengarbe']],
    levels: [['Gestütsleitung', ['janric']], ['Stall und Fohlenpflege', ['thalyn']]],
    hierarchyNote: 'Janric teilt die Gespanne ein und weist Thalyn in die Pflege der Jungtiere ein. Bei der Fütterung arbeiten Vater und Tochter zusammen.',
    scene: ['Am Fohlengatter', 'Thalyn hält das Gatter halb offen. Die Stute ist schon am Trog, ihr Fohlen bleibt vor dem Schatten des Querbalkens stehen. Draußen rasselt eine leere Karre heran. Janric hebt die Hand und bittet euch, den Fuhrmann kurz aufzuhalten.']
  },
  sattlerei: {
    type: 'Lederwerkstatt',
    history: 'Am Fenster hängen die Zäume immer paarweise. Jeder gehört zu einem der Gespanne, die Celyn für die Warenfahrt zur Burg braucht. Oft bringt sie das Pferd gleich mit, damit Oenella das Geschirr unter Zug prüfen kann. Zum Anpassen der Reitsättel geht Oenella selbst hinüber zum Gestüt.',
    stats: [['Werkstatt', 'Zwischen Fuhrstelle und nordöstlichem Zollhaus'], ['Kundschaft', 'Gestüt, Fuhrleute und Reisende'], ['Arbeiten', 'Maßnehmen, Nähen, Ausbessern'], ['Wohnort der Familie', 'Am Gestüt der Burg']],
    related: [['gestuet', 'Gestüt der Burg'], ['schmiede', 'Schmiede und Stellmacherei']],
    levels: [['Sattlermeisterin', ['oenella']], ['Riemen und Zaumzeug', ['helian']]],
    hierarchyNote: 'Oenella beurteilt Sattellage und Passform. Helian bereitet das Leder vor, näht die Zäume und erneuert verschlissene Zugriemen.',
    scene: ['An der Sattlerbank', 'Ein Zugriemen liegt längs über der Werkbank. Helian biegt das Leder unter der Schnalle und ein zweiter Riss öffnet sich. Oenella schiebt den Sattel beiseite. „Zeigt mir den Riemen von der anderen Seite. Wie weit soll der Wagen heute noch?“']
  },
  baeckerei: {
    type: 'Backstube mit Verkauf',
    history: 'Noch im Dunkeln gehen Gwenia und Peren von der Windmühle durch das Südwesttor. Die erste Ofenhitze gehört den großen Laiben. Wenn Eluned das Brot für die Burgküche geholt hat, schiebt Peren die flachen Stücke Reisebrot zum Trocknen nach.',
    stats: [['Lage', 'Hauptstraße östlich des Schafotts'], ['Mehl', 'Windmühle der Nanthelyn'], ['Abgabe', 'Burgküche und Verkauf am Backtisch'], ['Wohnort der Familie', 'An der Windmühle']],
    related: [['muehle', 'Windmühle der Familie'], ['kraemerladen', 'Maesrens Reisebedarf']],
    levels: [['Meisterin und Inhaberin', ['gwenia']], ['Ofen und Reisebrot', ['peren']]],
    hierarchyNote: 'Gwenia legt mit Eluned den Bedarf der Küche fest, setzt den Teig an und bedient am Tisch. Ihr Sohn Peren heizt den Ofen und verantwortet das Reisebrot.',
    scene: ['Am heißen Backofen', 'Die Krusten der frischen Laibe knacken noch. Peren bricht ein Stück Reisebrot und legt die beiden Hälften auf das Leinentuch. „Probiert einmal.“ Gwenia zeigt auf den Korb neben der Tür. „Der geht zur Burgküche. Wie viele Tage seid ihr unterwegs?“']
  },
  muehle: {
    type: 'Verpachtete Windmühle',
    history: 'Neddric kannte den Mahlgang schon als Junge, als sein Vater Maelor hier als Müllerknecht arbeitete. Heute pachtet er die Mühle von der Burg. Bei gutem Wind gehen die ersten Mehlsäcke noch am selben Tag mit den Wagen der Fuhrstelle durch das Südwesttor zu Gwenia und Peren.',
    stats: [['Lage', 'Westlich der Palisade, jenseits des Bachs'], ['Verpächter', 'Burg Caer Ysgellfor'], ['Antrieb', 'Windflügel'], ['Herkunft des Korns', 'Ackerhöfe im Umland'], ['Wohnstube', 'Neddric, Gwenia, Peren und Sairin']],
    related: [['ackerhof', 'Ackerhof bei den Feldern'], ['baeckerei', 'Backstube von Gwenia'], ['vorratshof', 'Annahme und Waage']],
    levels: [['Pacht und Mahlgang', ['neddric']], ['Annahme und Sackzeichen', ['sairin']]],
    hierarchyNote: 'Neddric prüft das Korn und stellt die Steine ein. Unter seiner Anleitung lernt Sairin, die Lieferungen bis zur Rückgabe des Mehls auseinanderzuhalten.',
    scene: ['Vor der Mühlentür', 'Die Flügel drehen sich wieder. Neddric zieht einen Sack unter das Vordach, während Sairin zwei hölzerne Zeichen nebeneinanderlegt. Die Einkerbungen stimmen überein. „Wem gehört denn der zweite Sack? Der Wagen vom Ackerhof ist gerade erst fort.“']
  },
  kueferei: {
    type: 'Küferei und Fassbinderei',
    history: 'Dyric lernte am Hafen von Gwynthor, wie man ein Fass auch nach einer langen Fahrt dicht hält. Hier kommen die schadhaften Gebinde vom unteren Lagerhof zurück. Lleuar zeigt seinem Bruder die undichten Stellen. Erst nach der Wasserprobe nimmt Briallen ein repariertes Fass wieder an.',
    stats: [['Lage', 'An der nördlichen Palisade'], ['Material', 'Dauben, Fassböden und Reifen'], ['Abnahme', 'Briallen Porthonnen am Lagerhof'], ['Haushalt', 'Dyric, Avelena und Tochter Gwenys']],
    related: [['vorratshof', 'Lagerhof und Warenannahme'], ['lagerhaus-bau', 'Das neue Lagerhaus']],
    levels: [['Gemeinsame Werkstattleitung', ['dyric', 'avelena'], 2]],
    hierarchyNote: 'Dyric und Avelena führen die Küferei gemeinsam. Er bindet die großen Transportfässer und erneuert Böden und Reifen. Sie wählt die Dauben aus und fertigt die kleineren Bottiche.',
    scene: ['Bei der Wasserprobe', 'Am unteren Reifen des frisch gefüllten Fasses sammelt sich ein Tropfen. Avelena fährt mit dem Finger eine Fuge entlang. Dyric legt den Schlegel ab und sieht zur Tür. „Wann fährt der Wagen? Wenn ihr den Bottich dort mitnehmt, bekomme ich den Boden bis zur Rückfahrt wieder dicht.“']
  },
  zimmerei: {
    type: 'Werkplatz der Burg',
    history: 'Auf dem Abbundplatz passen Vater und Sohn die Verbindungen am Boden ein. Zu jedem Balken gehört ein Gegenstück auf der Baustelle. Erst wenn die Kerben zusammenpassen, geht das Holz auf die andere Straßenseite. Die Bauleute reisen für diesen Auftrag an.',
    stats: [['Bauaufsicht', 'Cyran Craigddu aus Gwynthor'], ['Werkplatz', 'Helles Gebäude südöstlich der Hauptstraße'], ['Auftrag', 'Tragwerk und Dach des großen Lagerhauses'], ['Bauherr', 'Burg Caer Ysgellfor']],
    related: [['lagerhaus-bau', 'Baustelle des Lagerhauses']],
    levels: [...buildingTeam, ['Abbund und Holzverbindungen', ['cyrwyn-cefnlas']]],
    hierarchyNote: 'Cyran gibt die Maße frei. Brenan teilt die Arbeit am Holz ein und prüft zusammen mit seinem Sohn Cyrwyn die Verbindungen vor dem Aufrichten.',
    scene: ['Auf dem Abbundplatz', 'Cyrwyn legt den Winkel ein zweites Mal an. Der Zapfen stimmt, doch das Zeichen auf dem Holz gehört zum nächsten Binder. Brenan hält den Wagen an. Cyran breitet seinen Riss auf der Werkbank aus und bittet euch, die Kerbe am anderen Balkenende zu beschreiben.']
  },
  'lagerhaus-bau': {
    type: 'Baustelle der Burg',
    history: 'Über dem steinernen Sockel stehen die ersten hölzernen Rahmen. Durch die breite Einfahrt soll sich später auch ein voller Erntewagen entladen lassen. Angharad und Briallen führen Annahme und Ausgabe bis zur Fertigstellung weiter an der Waage unterhalb der Herberge.',
    stats: [['Lage', 'Nordwestlich des Schafotts'], ['Bauherr', 'Burg Caer Ysgellfor'], ['Stand', 'Sockel und Tragwerk im Bau'], ['Künftiges Lagergut', 'Getreide und weitere Erzeugnisse der Höfe'], ['Anlieferung heute', 'Unterer Lagerhof bei der Herberge']],
    related: [['zimmerei', 'Abbundplatz der Zimmerleute'], ['vorratshof', 'Derzeitige Warenannahme']],
    levels: [...buildingTeam, ['Holz und Auflager aus Stein', ['cyrwyn-cefnlas', 'dyror-maenglas'], 2]],
    hierarchyNote: 'Cyran nimmt die Bauabschnitte für Gwynthor ab. Unter Brenans Leitung richtet Cyrwyn die Balken auf. Dyror bearbeitet die steinernen Auflager, bis die Schwellen eben aufliegen.',
    scene: ['Unter dem ersten Binder', 'Die Leiter lehnt am ersten Rahmen. Dyror klopft den Steinstaub von der Schwelle, Cyrwyn legt die Messschnur an. Am Durchlass hält Brenan die nächste Fuhre auf. Cyran blickt über den Wagen. „Bauholz oder Korn? Zur Waage geht es drüben unter der Herberge.“']
  },
  schafott: {
    type: 'Richtstätte und Ausrufplatz',
    history: 'Wer die Hauptstraße entlangkommt, kann den Platz kaum umgehen. An Tagen der Verkündung drängen sich die Leute vor der Treppe, um jedes Wort zu hören. Ist eine Strafe angeordnet, hält die Wache den Zugang frei. Nach dem Dienst zieht sich Gwaedan in seine Holzhütte am Bach außerhalb der Palisade zurück.',
    stats: [['Lage', 'Mitten auf der Hauptstraße'], ['Aufsicht', 'Wachvogt Maeron Penhydd'], ['Verkündungen', 'Burgschreiberin Rhewella Penrhos'], ['Aushänge', 'Anzeigetafel am Brunnen im Innenhof']],
    related: [['burg', 'Burg und Wache'], ['innenhof', 'Anzeigetafel am Brunnen']],
    levels: [['Aufsicht über den Platz', ['maeron']], ['Verkündungen', ['rhewella'], 1, true], ['Vollzug', ['gwaedan-o-cenyr'], 1, true]],
    hierarchyNote: 'Die Aufgaben sind getrennt. Maeron sichert mit der Wache die Straße. Rhewella verliest die Anordnung der Burg. Ausschließlich Gwaedan ist mit Pranger und Vollstreckung betraut.',
    scene: ['Vor den Stufen des Schafotts', 'Maeron lässt in der Menge einen Weg für die Karren frei. Das Prangerholz steht offen. Gwaedan tritt von der Treppe zurück, als Rhewella das Pergament entrollt. Der Wind verschluckt die ersten Worte. Neben euch fragt eine Frau leise, ob es um die morgige Fuhre ging.']
  }
};

function relatedId(key) {
  if (key === 'burg') return 'caer-ysgellfor';
  if (key === 'innenhof') return 'castell-ysgellfor';
  return 'caer-ysgellfor-' + key;
}

export const YSGELLFOR_WORK_LOCATIONS = YSGELLFOR_WORKSITES.map(site => {
  const { key, title, marker, family, text, steward, use } = site;
  const { type, history, stats, related, levels, hierarchyNote, scene } = operations[key];
  return {
    key, id: relatedId(key), title, type, symbol: marker, family, summary: use,
    history: [text, history], stats: [['Zuständig', steward], ['Aufgabe', use], ...stats],
    relatedPlaces: related.map(([target, label]) => [relatedId(target), label]),
    hierarchyNote, hierarchy: [{ id: key, label: title, levels }],
    scene: { id: key, title: scene[0], intro: scene[1], people: levels.flatMap(([, keys]) => keys) }
  };
});
