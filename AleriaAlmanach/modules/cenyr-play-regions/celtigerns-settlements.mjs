// Public settlement descriptions follow the county map and the territory pages.
// Tower settlements and castle sites are the main places of their Bannkreise.
export const CELTIGERNS_SETTLEMENTS = [
  {
    region: 'Gwendolyns Ufer',
    places: [
      {
        id: 'castell-rhewglyn', name: 'Castell Rhewglyn',
        description: 'Grenzburg am Fluss zur Sonnenküste. Sie sichert die Übergänge und überwacht den Flussverkehr.',
        bannkreisDescription: 'Höfe und Orte im Umland von Castell Rhewglyn.'
      },
      {
        id: 'cor-mynyddfaen', name: 'Côr Mynyddfaen',
        description: 'Kirchsiedlung mit einem Nimue geweihten Kloster. Seeleute und Entdecker suchen hier den Segen für ihre Fahrt.'
      },
      {
        id: 'morddyn', name: 'Morddyn', ortId: 'morddyn',
        description: 'Hafensiedlung mit Myrddin Draigs Anwesen, Magierläden und örtlicher Lehensverwaltung durch Haus Penwyn.',
        bannkreisDescription: 'Gebiet um den Hafen und die Siedlung von Morddyn an Gwendolyns Ufer.'
      },
      {
        id: 'twr-morlan', name: 'Tŵr Morlan', crestFileName: 'Twr Morlan',
        description: 'Befestigte Leuchtturmsiedlung. Das Feuer weist Schiffen den Weg, während der Wachposten die umliegende Küste sichert.'
      }
    ]
  },
  {
    region: 'Llamreis Ankunft',
    places: [
      { id: 'lynthor', name: 'Lynthor', description: 'Hügelstadt nahe Gwynthor mit einer Universität und einer Bardenakademie.' },
      { id: 'twr-rhewgorn', name: 'Tŵr Rhewgorn', description: 'Standort eines Wachturms am Zugang zum Gebirge.' },
      { id: 'twr-gwyntstorm', name: 'Tŵr Gwyntstorm', historicPlaceName: 'Tŵr Gwyntstorm', ortId: 'twr-gwyntstorm', description: 'Turmsiedlung an einem gräflichen Gebirgsposten, der die Ebene und die umliegenden Siedlungen überwacht.' },
      {
        id: 'twr-traethlan', name: 'Tŵr Traethlan', ortId: 'twr-traethlan',
        placeCrest: './assets/cenyr-play-regions/territory-icons/twr-traethlan-wappen-v1.webp',
        description: 'Turmsitz des Hauses Cymrath O’Traethlan auf einer kleinen Insel vor Gwynthor. Der heutige Bauzustand ist offen.',
        bannkreisDescription: 'Die Insel vor Gwynthor mit dem Turmsitz von Tŵr Traethlan.'
      },
      { id: 'cor-ffynnonfaen', name: 'Côr Ffynnonfaen', description: 'Kirchsiedlung um ein Eldryn geweihtes Kloster. Pilger suchen dort den Rat seiner Orakelpriester.' },
      {
        id: 'cor-cwmfaen', name: 'Côr Cwmfaen', ortId: 'cor-cwmfaen',
        placeCrest: './assets/cenyr-play-regions/territory-icons/cor-cwmfaen-wappen-v1.webp',
        description: 'Klostersiedlung auf einer Felsterrasse am Bergweg. Sie ist für ihren Kräuteranbau bekannt und bietet Reisenden Rast.'
      },
      {
        id: 'twr-craigffordd', name: 'Tŵr Craigffordd', ortId: 'twr-craigffordd',
        placeCrest: './assets/cenyr-play-regions/territory-icons/twr-craigffordd-wappen-v1.webp',
        description: 'Turmsiedlung an der südlichen Engstelle des Bergwegs. Die Wache warnt Reisende vor Steinschlag und Wetterumschwüngen.'
      },
      { id: 'mwynfaen', name: 'Mwynfaen', description: 'Bergbausiedlung bei Nyth-Conraich unter direkter gräflicher Verwaltung.' },
      {
        id: 'nyth-conraich', name: 'Nyth-Conraich', ortId: 'nyth-conraich',
        placeCrest: './assets/cenyr-play-regions/territory-icons/nyth-conraich-wappen-v1.webp',
        description: 'Ruine einer Stadt der Crannath hoch im Gebirge. Die Ruinenpforte untersucht ihre Überreste.',
        bannkreisDescription: 'Gebiet um die Bergbastion und ehemalige Stadt Nyth-Conraich.'
      },
      {
        id: 'lycath', name: 'Lycath', ortId: 'lycath',
        placeCrest: './assets/cenyr-play-regions/territory-icons/lycath-wappen-v1.webp',
        description: 'Fundamente einer antiken Festung der Crannath.',
        bannkreisDescription: 'Gebiet um die ehemalige Festung Lycath.'
      },
      {
        id: 'brawneth', name: 'Brawneth', ortId: 'brawneth',
        placeCrest: './assets/cenyr-play-regions/territory-icons/brawneth-wappen-v1.webp',
        description: 'Fundamente einer ehemaligen Crannath-Siedlung, die wahrscheinlich vom Bergbau geprägt war.',
        bannkreisDescription: 'Gebiet um die ehemalige Siedlung Brawneth.'
      },
      {
        id: 'conbryn', name: 'Conbryn', ortId: 'conbryn',
        placeCrest: './assets/cenyr-play-regions/territory-icons/conbryn-wappen-v1.webp',
        description: 'Ruine eines antiken Wachtturms der Crannath.',
        bannkreisDescription: 'Gebiet um den ehemaligen Vorposten Conbryn.'
      },
      { id: 'carregdrag', name: 'Carregdrag', description: 'Gräfliche Bergbausiedlung mit Stollen für Edelmetalle und andere Erze.' },
      { id: 'tan-maelfa', name: 'Tân Maelfa', crestFileName: 'Tan Maelfa', description: 'Küstendorf am Leuchtturm der Abendschilde des Ordens der Lilie. Es versorgt den Außenposten und seine Schiffe.' }
    ]
  },
  {
    region: 'Llamreis Ankunft', lordship: 'Herrschaft der Wyrm',
    places: [
      { id: 'llysfaen', name: 'Llysfaen', description: 'Bauernsiedlung mit Pferde- und Viehzucht sowie Anbau von Futterpflanzen.' },
      { id: 'bronhir', name: 'Bronhir', description: 'Bauernsiedlung, deren Äcker im kühlen Klima besonders für den Kartoffelanbau geeignet sind.' },
      { id: 'mwyncreig', name: 'Mwyncreig', description: 'Handwerkssiedlung zwischen Wald und Gebirge. Holzverarbeitung und Steinabbau prägen die Arbeit vor Ort.' },
      { id: 'craithglyn', name: 'Craithglyn', description: 'Bergbausiedlung am Gebirgsfuß mit Edelmetall- und Erzabbau.' },
      { id: 'twr-brynmawr', name: 'Tŵr Brynmawr', crestFileName: 'Brynmawr', historicPlaceName: 'Tŵr Brynmawr', ortId: 'twr-brynmawr', description: 'Turmsiedlung am ehemaligen Wachposten der Wyrm. Eine kleine Garnison und Arbeiter begleiten den Wiederaufbau.' }
    ]
  },
  {
    region: 'Llamreis Ankunft', lordship: 'Herrschaft der Gafyr',
    places: [
      { id: 'bronfelen', name: 'Bronfelen', description: 'Bauernsiedlung, die die nördlichen Grenzorte mit Erzeugnissen aus Viehhaltung und Ackerbau versorgt.' },
      { id: 'gwaulwyn', name: 'Gwaulwyn', description: 'Siedlung mit Ziegenhaltung und Molkereien, die den Ziegenkäse der Gafyr herstellen.' },
      { id: 'morddwr', name: 'Morddwr', description: 'Fischersiedlung an der Nordküste mit Fang und Verarbeitung von Meeresfrüchten.' },
      { id: 'mwyncairn', name: 'Mwyncairn', description: 'Bergbau- und Holzsiedlung mit Schmieden für Waffen und Rüstungen.' },
      { id: 'carregfael', name: 'Carregfael', description: 'Bergbausiedlung an bewaldeten Hängen mit Erzabbau und Holzgewinnung.' }
    ]
  },
  {
    region: 'Llamreis Ankunft', lordship: 'Herrschaft der Saethwyr',
    places: [
      { id: 'llysfael', name: 'Llysfael', description: 'Bauernsiedlung mit Flachsanbau für Segel und Tauwerk.' },
      { id: 'morfaen', name: 'Morfaen', description: 'Hafensiedlung an einer geschützten Bucht. Seehandel, Fischfang und Schiffbau greifen hier ineinander.' },
      { id: 'glastraeth', name: 'Glastraeth', description: 'Hafensiedlung mit Werften und Werkstätten für Segel, Tauwerk und Schiffsausrüstung.' },
      { id: 'craithllyn', name: 'Craithllyn', description: 'Bergsiedlung mit Erzabbau, Köhlerei und Holzgewinnung.' },
      { id: 'caer-gwaunhir', name: 'Caer Gwaunhir', crestFileName: 'Tŵr Gwaunhir', description: 'Burgsiedlung mit einer befestigten Inselanlage der Saethwyr.' }
    ]
  },
  {
    region: 'Artus Streben',
    places: [
      { id: 'twr-coedlorn', name: 'Tŵr Coedlorn', historicPlaceName: 'Tŵr Coedlorn', ortId: 'twr-coedlorn', description: 'Turmsiedlung am Wachturm auf einem Hügel an der Grenze zu Llamreis Ankunft.' },
      { id: 'llyswynfa', name: 'Llyswynfa', description: 'Bauernsiedlung mit Anbau von Nahrungs- und Futterpflanzen.' },
      { id: 'gwaulhir', name: 'Gwaulhir', description: 'Bauernsiedlung, die Pferde, Maultiere, Esel und Ochsen züchtet.' },
      { id: 'ffyncairglyn', name: 'Ffyncairglyn', description: 'Waldsiedlung, die für Kräutersammlung und Heilpflanzen bekannt ist.' },
      { id: 'braichwaun', name: 'Braichwaun', description: 'Waldsiedlung mit Harzgewinnung und Pechherstellung.' },
      { id: 'ffynnonbrynn', name: 'Ffynnonbrynn', description: 'Waldsiedlung mit Jagd und Fellhandel.' },
      { id: 'caorthdar', name: 'Caorthdar', description: 'Waldsiedlung, in der Holz geschlagen und zu Holzkohle verarbeitet wird.' },
      { id: 'cor-bronwen', name: 'Côr Bronwen', description: 'Befestigte Siedlung um das Waldkloster der Aelrith.' },
      { id: 'cor-glasfaen', name: 'Côr Glasfaen', description: 'Befestigte Siedlung um das Waldkloster der Sylvanaeth.' },
      { id: 'nantaur', name: 'Nantaur', description: 'Bergbausiedlung der Baronie Artus Streben.' },
      { id: 'rhuddor', name: 'Rhuddor', description: 'Bergbausiedlung der Baronie Artus Streben.' },
      { id: 'castell-rhoswen', name: 'Caer Rhoswen', historicPlaceName: 'Castell Rhoswen', ortId: 'castell-rhoswen', description: 'Burg und Hauptort des Bannkreises Caer Rhoswen in der Baronie Artus Streben.' },
      { id: 'broncelyn', name: 'Broncelyn', description: 'Von der Gilde Rhosmeres Rösser gepachtete Siedlung und ihr Hauptstandort für die Pferdezucht.' }
    ]
  },
  {
    region: 'Rhonwens Tränen',
    places: [
      { id: 'tan-gwaelon', name: 'Tân Gwaelon', description: 'Hafensiedlung mit einem Leuchtturm an der Südküste der größten Insel.' },
      { id: 'morfael', name: 'Morfael', description: 'Fischersiedlung im Hinterland von Castellbryn.' },
      { id: 'traethgwen', name: 'Traethgwen', description: 'Küstensiedlung mit Seehandel und Fischerei.' },
      { id: 'glasfryn', name: 'Glasfryn', description: 'Küstensiedlung mit Fischerei und Perlentauchern.' },
      { id: 'cor-llynfael', name: 'Côr Llynfael', description: 'Befestigte Siedlung um ein Templerkloster mit Gefängnis.' },
      { id: 'cor-erynddwyn', name: 'Côr Erynddwyn', description: 'Befestigte Siedlung um ein Orinorkloster mit Buchdruck und Holzhandwerk.' },
      { id: 'ffynnoncoed', name: 'Ffynnoncoed', description: 'Waldsiedlung auf der größten Insel mit Holzgewinnung und Holzverarbeitung.' },
      { id: 'talheli', name: 'Talheli', description: 'Hafensiedlung der Inselherrschaft Rhonwens Tränen.' },
      { id: 'twr-bryncarw', name: 'Tŵr Bryncarw', historicPlaceName: 'Tŵr Bryncarw', ortId: 'twr-bryncarw', description: 'Turmsiedlung an der Ruine eines Wachturms.' },
      { id: 'caer-creigfryn', name: 'Caer Creigfryn', historicPlaceName: 'Caer Creigfryn', ortId: 'twr-creigfryn', description: 'Inselburg und Hauptort des Bannkreises Caer Creigfryn. Haus Merek erhielt die Burg zu Lehen.' },
      { id: 'twr-gwaunfaen', name: 'Tŵr Gwaunfaen', historicPlaceName: 'Tŵr Gwaunfaen', ortId: 'twr-gwaunfaen', description: 'Turmsiedlung an der Ruine eines Leuchtturms.' },
      { id: 'twr-caerlan', name: 'Tŵr Caerlan', historicPlaceName: 'Tŵr Caerlan', ortId: 'twr-caerlan', description: 'Turmsiedlung der Inselherrschaft Rhonwens Tränen.' },
      { id: 'twr-tidemor', name: 'Tŵr Tidemor', historicPlaceName: 'Tŵr Tidemor', ortId: 'twr-tidemor', description: 'Turmsiedlung der Inselherrschaft Rhonwens Tränen.' },
      { id: 'twr-draethmor', name: 'Tŵr Draethmor', historicPlaceName: 'Tŵr Draethmor', ortId: 'twr-dreathmor', description: 'Turmsiedlung an einer Wachturmruine auf einer kleinen Insel.' }
    ]
  }
];
