import { outposts } from './gwynthor-outposts.mjs';

// Karten/Cenyr/celtigerns-wacht/llamrais-ankunft/gwynthor-bannkreis/data.json
// Only the selected public pins, normalized against GwynthorBannkreis.jpg.
// A house seat identifies the owning family, not the location of each workshop.
const map = '../Karten/karte.html?map=cenyr-celtigerns-wacht-llamrais-ankunft-gwynthor-bannkreis';
const entry = id => `../AleriaAlmanach/AleriaAlmanach.html?entry=${id}`;
const family = id => `../Familien%20H%C3%A4user%20und%20Clans/kleinehaeuser.html?haus=${id}`;

function site(id, x, y, name, kind, facts) {
  return { id, x, y, name, kind, href: `${map}&pin=${id}`, ...facts };
}

const businesses = [
  site('muos3qam395u', 0.36528312042065786, 0.455033583102403, 'Gwynthor · Castell Draig', 'Stadt', {
    detail: 'Castell Draig markiert den Sitz der Grafen in Gwynthor. Auf dem Stadtmarkt wechseln Gemüse, Brot, Käse und Fisch den Besitzer. Über den Hafen gelangen Waren aus dem Ausland ins Landesinnere. Die Stadt bezieht Holz, Eisenerz, Wild, Glas, Bier, Vieh und Getreide aus dem Bannkreis.',
    actors: ['Haus Draig', 'Markt der Fortuna', 'Klingende Münze'],
    buys: ['holz', 'erz', 'wild', 'glas', 'fisch', 'bier', 'rinder', 'schafe', 'ziegen', 'pferde', 'getreide', 'gemuese'],
    sells: ['gemuese', 'fisch', 'brot', 'milch'],
    source: 'Stadtakte Gwynthor · Wirtschaft und Handelshäuser, Marktplatz · Marktstände',
    href: './grossstadt.html?id=gwynthor'
  }),
  site('gwynthor-marking-041', 0.526123046875, 0.18236190476190478, 'Penrudd-Hof', 'Hof', {
    detail: 'Tudur und Bethan bewirtschaften den Hof. Meurig führt die tägliche Arbeit. Die Herberge Zum Roten Tor bezahlt Milch, Butter, Käse, Eier, Geflügel, Gemüse, Heu und Hafer aus dem Familienbetrieb. Gelegentlich verarbeitet ein örtlicher Fleischer Schlachtvieh vom Hof.',
    actors: ['Familie Penrudd', 'Tudur Penrudd', 'Bethan Penrudd', 'Meurig Penrudd'],
    produces: ['milch', 'eier', 'gefluegel', 'gemuese', 'heu', 'getreide', 'rinder', 'schafe'],
    sells: ['milch', 'eier', 'gefluegel', 'gemuese', 'heu', 'getreide'],
    source: 'Bannkreiskarte 041 · Erzeugnisse und Abnehmer',
    href: family('haus-penrudd')
  }),
  site('gwynthor-marking-080', 0.4755859375, 0.382, 'Zum Roten Tor', 'Gasthof', {
    detail: 'Carwyn und Olwen führen die Herberge vor dem Nordtor. Sie rechnen die Lieferungen des Penrudd-Hofs getrennt ab. Olwen serviert Hofbrot, Eier, Huhn und Eintöpfe. Reisende kaufen Wegzehrung und bekommen einen Platz für Pferd und Wagen.',
    actors: ['Familie Penrudd', 'Carwyn Penrudd', 'Olwen Penrudd'],
    buys: ['milch', 'eier', 'gefluegel', 'gemuese', 'heu', 'getreide'],
    sells: ['brot', 'eier', 'milch', 'fleisch', 'gefluegel', 'bier', 'wein'],
    source: 'Bannkreiskarte 080 · Versorgung, Zum Roten Tor · Hauskarte',
    href: entry('zum-roten-tor')
  }),
  site('gwynthor-marking-071', 0.4814453125, 0.3314660670534092, 'Afelwyn-Obstplantage', 'Obstbau', {
    detail: 'An der nördlichen Straße baut die Familie vor allem Äpfel und Birnen für die Märkte Gwynthors an. Ihre Imkerei liefert Honig. Zu den Abnehmern gehört Haus Gafyr.',
    actors: ['Familie Afelwyn'], produces: ['obst', 'honig'], sells: ['obst'],
    source: 'Bannkreiskarte 071 · Hofakte Afelwyn, Besitz und Abnehmer',
    href: family('haus-afelwyn')
  }),
  site('gwynthor-marking-058', 0.4716796875, 0.25283809523809525, 'Gwerfil-Hof', 'Hof', {
    detail: 'Auf den Äckern der Gwerfil wachsen Weizen und Futterpflanzen. Die Familie hält Ziegen, Schafe und Rinder. Sie versorgt Gwynthor und benachbarte Höfe.',
    actors: ['Familie Gwerfil'], produces: ['getreide', 'ziegen', 'schafe', 'rinder'],
    source: 'Bannkreiskarte 058 · Hofakte Gwerfil, Felder und Herden',
    href: family('haus-gwerfil')
  }),
  site('gwynthor-marking-042', 0.61669921875, 0.18553650793650794, 'Hof Caehelyg', 'Hof', {
    detail: 'Die Caehelyg bewirtschaften die Felder um ihren Hof und sind Haus Draig unmittelbar verpflichtet. Die Hofakte lässt offen, welche Feldfrüchte sie anbauen und an wen die Ernte geht.',
    actors: ['Familie Caehelyg'], typical: ['getreide', 'gemuese', 'heu'], source: 'Bannkreiskarte 042 · Hofakte Caehelyg, Ackerbau',
    href: family('haus-caehelyg')
  }),
  site('gwynthor-marking-169', 0.08203125, 0.896647619047619, 'Cyffiniau-Hof', 'Hof', {
    detail: 'Die Familie baut Flachs und Futterpflanzen an, hält Schweine und dreht aus den Flachsfasern einfache Seile. Haus Draig erhält Flachs, Seile, Tierfutter und Schweine. Ein Teil der Ernte bleibt auf dem Hof.',
    actors: ['Familie Cyffiniau'], produces: ['flachs', 'seile', 'schweine'],
    source: 'Bannkreiskarte 169 · Hofakte Cyffiniau, Erzeugnisse und Abnehmer',
    href: family('haus-cyffiniau')
  }),
  site('gwynthor-marking-157', 0.17822265625, 0.7861714285714286, 'Hof Maesglas', 'Hof', {
    detail: 'Geraint und Bethan Pert führen den Hof. Sioned betreut Milchvieh und Milchwirtschaft, Donnchadh die Pferde und Stallungen. Auf den umliegenden Flächen betreibt die Familie Ackerbau. Feste Abnehmer sind unbekannt.',
    actors: ['Familie Pert', 'Geraint Pert', 'Bethan Pert', 'Sioned Pert', 'Donnchadh'],
    produces: ['rinder', 'milch'], typical: ['getreide', 'heu'], source: 'Bannkreiskarte 157 · Hof Maesglas, Bewirtschaftung und Erzeugnisse',
    href: family('pert')
  }),
  site('gwynthor-marking-003', 0.670654296875, 0.020273015873015873, 'Bradrhith-Hof', 'Gestüt', {
    detail: 'Die Bradrhith züchten und handeln mit Pferden für Feldarbeit, Alltag und Krieg. Nach einem Überfall wird das Gestüt wiederaufgebaut. Die Leitung und das aktuelle Angebot sind offen.',
    actors: ['Haus Bradrhith'], produces: ['pferde'],
    source: 'Bannkreiskarte 003 · Gewerbe und Wiederaufbau'
  }),
  site('gwynthor-marking-048', 0.468017578125, 0.1986857142857143, 'Owains Pferdehof', 'Gestüt', {
    detail: 'Sir Owain Draig züchtet auf seinem Anwesen hochwertige Rösser für die Grafschaft. Welche Tiere er zum Verkauf anbietet, geht aus der Hofakte nicht hervor.',
    actors: ['Sir Owain Draig', 'Haus Draig'], produces: ['pferde'],
    source: 'Bannkreiskarte 048 · Gestüt und Pferdezucht', href: entry('owains-anwesen')
  }),
  site('gwynthor-marking-066', 0.9814453125, 0.3023619047619048, 'Halenrhyd-Futterhof', 'Hof', {
    detail: 'Odrig und Rhaenna bauen Futterpflanzen, Getreide und Gemüse an, bringen Heu ein und halten Hofvieh. Ihr Haushalt liefert an das Landgestüt und an den Stadtbetrieb Zum Silberhalm.',
    actors: ['Familie Halenrhyd', 'Odrig Halenrhyd', 'Rhaenna Halenrhyd'],
    produces: ['heu', 'getreide', 'gemuese'],
    source: 'Bannkreiskarte 066 · Futterhof, Zum Silberhalm · Familienbetriebe',
    href: entry('zum-silberhalm-halenrhyd')
  }),
  site('gwynthor-marking-063', 0.943603515625, 0.2844, 'Halenrhyd-Landgestüt', 'Gestüt', {
    detail: 'Bryndor und Melyssa ziehen die Fohlen auf und bereiten geeignete Pferde vor. Das Futter liefert Odrigs Hof. Gorweth und Eirfena verkaufen die Pferde im Stadtgestüt Zum Silberhalm.',
    actors: ['Familie Halenrhyd', 'Bryndor Halenrhyd', 'Melyssa Halenrhyd'], produces: ['pferde'],
    source: 'Bannkreiskarte 063 · Rosszucht, Zum Silberhalm · Stadtverkauf',
    href: entry('zum-silberhalm-halenrhyd')
  }),
  site('gwynthor-marking-079', 0.6094970703125, 0.2662380952380952, 'Holzhof am Eschenrain', 'Holzhof', {
    detail: 'Elgan Glynnaer wählt das Holz für die Pfeil- und Bogenmacherei Zur Grünen Sehne aus. Gwennan führt das Lagerbuch. Die Familie bringt das Holz mit dem Karren nach Gwynthor und nimmt weitere Holzarbeiten an.',
    actors: ['Familie Glynnaer', 'Elgan Glynnaer', 'Gwennan Glynnaer'],
    produces: ['holz'], transports: ['holz'],
    source: 'Bannkreiskarte 079 · Schlaggebiet, Transport und Abnehmer',
    href: entry('glynnaer-holzhof-eschenrain')
  }),
  site('gwynthor-marking-073', 0.63946533203125, 0.32834761904761905, 'Jagdhaus am Stillen Horst', 'Jagdhaus', {
    detail: 'Rheon Glynnaer betreut Jagdhaus und Falkenhof am Waldrand. Hier treffen sich Besucher auf dem Weg ins Revier. Ein Verkauf von Wildbret ist bisher nicht verzeichnet.',
    actors: ['Familie Glynnaer', 'Rheon Glynnaer'],
    source: 'Bannkreiskarte 073 · Jagdrevier, Stiller Horst · Falkenhof',
    href: entry('glynnaer-jagdhaus-stiller-horst')
  }),
  site('gwynthor-marking-138', 0.9609375, 0.6537460317460319, 'Twyllod-Hof', 'Fischerei', {
    detail: 'Meirion und Anest fahren mit ihrer Familie von einem eigenen Steg zum Fischfang aus. Ihren Fang verkaufen sie frisch oder geräuchert an Höfe, Tavernen, Reisende und Händler im Umland. Gwynthor hat eine eigene große Fischerei.',
    actors: ['Familie Twyllod', 'Meirion Twyllod', 'Anest Twyllod'], produces: ['fisch'], sells: ['fisch'],
    source: 'Bannkreiskarte 138 · Fischfang, Verarbeitung und Abnehmer',
    href: family('haus-twyllod')
  }),
  site('gwynthor-marking-141', 0.222900390625, 0.6695238095238095, 'Dyfgraig-Hof', 'Brauerei', {
    detail: 'Prinz Tudwal Draig verwaltet den Brauer- und Brennerhof. Haus Penderyn beteiligt sich am Ausbau. Böttcher liefern Fässer, Glaser fertigen Glaswaren. Auch Händler und eine Taverne gehören zum Hof.',
    actors: ['Prinz Tudwal Draig', 'Haus Penderyn'], produces: ['bier', 'brand', 'faesser', 'glas'],
    source: 'Bannkreiskarte 141 · Gewerbe, Ressourcen und Ausbau'
  })
];

const seats = [
  site('muosoghjijjg', 0.18061484589422944, 0.0703724739598968, 'Castell Awenor', 'Rittersitz', {
    detail: 'Ffraid Awenor führt das Haus. Aus eigenen Minen und Schmieden kommen Erz, Waffen und Werkzeuge für den Nachschub. Das Castell ist der Sitz der Familie.',
    actors: ['Haus Awenor', 'Ffraid Awenor'], produces: ['erz', 'waffen', 'werkzeug'],
    source: 'Castell Awenor · Versorgung und Einkünfte', href: family('haus-awenor')
  }),
  site('muosoi8jiiyc', 0.36478578028317765, 0.08795671981670641, 'Castell Awenydd', 'Rittersitz', {
    detail: 'Die Awenydd unter Derfel beziehen Pacht von mehreren Höfen und unterhalten ein traditionsreiches Gestüt. Dessen genaue Lage verzeichnet die Burgakte nicht.',
    actors: ['Haus Awenydd', 'Derfel Awenydd'], produces: ['pferde'],
    source: 'Castell Awenydd · Versorgung und Einkünfte', href: family('haus-awenydd')
  }),
  site('muosoo81765w', 0.4320083815118327, 0.3238777587678859, 'Castell Tlawd', 'Rittersitz', {
    detail: 'Eine Erzmine trägt zum Wohlstand des Hauses bei. Die Tlawd unterhalten Handwerker und Schmiede, die Waffen und Rüstungen für die eigene Ausrüstung herstellen.',
    actors: ['Haus Tlawd'], produces: ['erz', 'waffen'],
    source: 'Castell Tlawd · Ausrüstung und Erzmine', href: family('haus-tlawd')
  }),
  site('muoshxrtfdti', 0.6926933284380321, 0.6118194820416212, 'Castell Eneiniog', 'Rittersitz', {
    detail: 'Das Haus von Maredog Eneiniog bezieht Einkünfte aus Minen, Werkstätten und Schmieden. Zu den Handwerkern gehören Gold- und Schmuckschmiede.',
    actors: ['Haus Eneiniog', 'Maredog Eneiniog'], produces: ['schmuck'],
    source: 'Castell Eneiniog · Versorgung und Einkünfte', href: family('haus-eneiniog')
  }),
  site('muoshr0dxkjs', 0.502664591393866, 0.5320422295396546, 'Castell Gostyn', 'Rittersitz', {
    detail: 'Eifion Gostyns Haus verpachtet Mühlen und Bäckereien. Die Betriebe mahlen Getreide und backen Brot. Die Gostyn kümmern sich auch um Bedürftige.',
    actors: ['Haus Gostyn', 'Eifion Gostyn'], produces: ['mehl', 'brot'],
    source: 'Castell Gostyn · Einkünfte aus Mühlen und Bäckereien', href: family('haus-gostyn')
  }),
  site('gwynthor-marking-097', 0.54296875, 0.4557396825396825, 'Anwesen der Balchder', 'Stadtsitz', {
    detail: 'Die Balchder verbinden den Dienst in der gräflichen Verwaltung mit der Buchbinderei. Die zum Haus gehörenden Betriebe stellen Papier und Tinte her.',
    actors: ['Haus Balchder', 'Dalvin Balchder'], produces: ['papier'],
    source: 'Bannkreiskarte 097 · Buchbinderei und Papierherstellung', href: family('haus-balchder')
  }),
  site('gwynthor-marking-127', 0.38427734375, 0.5969650793650794, 'Anwesen der Loer', 'Stadtsitz', {
    detail: 'Die Loer handeln mit Edelsteinen und lassen Edelmetalle zu Schmuck verarbeiten. Zum Haus gehören Bergwerke, Juweliere und Schmieden. In Gwynthor wohnt die Familie bei Besuchen am Grafenhof.',
    actors: ['Haus Loer', 'Eurgain Loer'], produces: ['edelsteine', 'erz', 'schmuck'], sells: ['edelsteine'],
    source: 'Bannkreiskarte 127 · Wirtschaft und Besitz', href: family('haus-loer')
  }),
  site('gwynthor-marking-151', 0.46044921875, 0.7423619047619048, 'Anwesen der Gwyllach', 'Stadtsitz', {
    detail: 'Rhovan Gwyllachs Familie verdient an der Kutscher- und Fuhrmannszunft sowie am Bau und an der Reparatur von Wagen und Kutschen. Welche Fracht die Fuhrleute übernehmen, bleibt offen.',
    actors: ['Haus Gwyllach', 'Rhovan Gwyllach'],
    source: 'Bannkreiskarte 151 · Einkünfte und Fuhrwesen', href: family('haus-gwyllach')
  })
];

// The symbol identifies the trade, but establishes no contracts or family ties.
// Descriptive locations distinguish otherwise identically named markers.
const inferred = {
  Salzmine: { typicalNeeds: ['werkzeug'] },
  Steinbruch: { typicalNeeds: ['werkzeug'] },
  Köhlerei: { typicalNeeds: ['holz'] },
  Holzfällerlager: { typicalNeeds: ['werkzeug'] },
  Jägerlager: { typical: ['felle', 'fleisch'] },
  Fischerhütte: { typicalNeeds: ['salz', 'seile'] }
};

function workplaces(kind, product, pins) {
  return pins.map(([number, x, y, location]) =>
    site(`gwynthor-marking-${number}`, x, y, `${kind} ${location}`, kind, {
      actors: [], produces: [product], ...inferred[kind],
      detail: `Die Karte weist den Standort ${location} aus. Wer den Betrieb führt und die Ware abnimmt, bleibt offen.`,
      source: `Bannkreiskarte ${number} · ${kind}`
    })
  );
}

const workplacesByTrade = [
  ...workplaces('Salzmine', 'salz', [
    ['084', 0.328125, 0.39097777777777776, 'oberhalb von Castell Draig']
  ]),
  ...workplaces('Steinbruch', 'stein', [
    ['078', 0.049560546875, 0.3625015873015873, 'im Westgebirge'],
    ['085', 0.010498046875, 0.4063111111111111, 'am Westrand']
  ]),
  ...workplaces('Köhlerei', 'kohle', [
    ['087', 0.61016845703125, 0.37315396825396824, 'nördlich des Flusses'],
    ['105', 0.134521484375, 0.48939047619047615, 'am westlichen Flussarm'],
    ['129', 0.072998046875, 0.6005015873015873, 'westlich der Brücke'],
    ['139', 0.1337890625, 0.6592761904761905, 'im Südwestwald']
  ]),
  ...workplaces('Holzfällerlager', 'holz', [
    ['004', 0.208984375, 0.021453968253968253, 'nordöstlich von Castell Awenor'],
    ['006', 0.46258544921875, 0.013719047619047619, 'am Nordrand'],
    ['010', 0.322265625, 0.03506031746031746, 'nordwestlich von Castell Awenydd'],
    ['039', 0.833740234375, 0.026215873015873015, 'im Nordosten'],
    ['047', 0.877685546875, 0.19068253968253968, 'nördlich des Landgestüts'],
    ['056', 0.3826904296875, 0.23576190476190476, 'westlich von Owains Hof'],
    ['064', 0.548095703125, 0.28585396825396825, 'östlich des Gwerfil-Hofs'],
    ['116', 0.7071533203125, 0.2895714285714286, 'am See'],
    ['140', 0.052734375, 0.6614539682539682, 'im Südwestwald']
  ]),
  ...workplaces('Jägerlager', 'wild', [
    ['005', 0.5166015625, 0.022819047619047617, 'im Nordwald'],
    ['033', 0.84814453125, 0.11805714285714286, 'westlich des Handelskontors'],
    ['040', 0.29241943359375, 0.18336349206349206, 'im Nordwestwald']
  ]),
  ...workplaces('Obstplantage', 'obst', [
    ['103', 0.905029296875, 0.47334603174603174, 'im Osten'],
    ['134', 0.8125, 0.6301714285714286, 'westlich des Twyllod-Hofs'],
    ['164', 0.3466796875, 0.8263619047619047, 'am südlichen Küstenweg']
  ]),
  ...workplaces('Fischerhütte', 'fisch', [
    ['161', 0.4169921875, 0.8083047619047619, 'am südlichen Steg']
  ]),
  site('gwynthor-marking-035', 0.948974609375, 0.13538412698412697, 'Handelskontor', 'Kontor', {
    detail: 'Am Weg im Nordosten liegt ein Handelskontor. Seine Waren und die zuständigen Kaufleute sind noch unbekannt.',
    actors: [], source: 'Bannkreiskarte 035 · Handelskontor'
  }),
  site('gwynthor-marking-154', 0.4345703125, 0.7556063492063492, 'Kutscherstation', 'Transport', {
    detail: 'Südlich der Stadtmauer liegt eine Kutscherstation. Die Karte nennt weder Betreiber noch feste Frachtrouten.',
    actors: [], typicalNeeds: ['pferde', 'heu'], source: 'Bannkreiskarte 154 · Kutscherstation'
  })
];

export const sites = [...businesses, ...seats, ...workplacesByTrade, ...outposts];
