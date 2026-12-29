// IDs follow the place registry. Only named goods in the district records
// belong here. Individual sellers and their stock come from the directory.
export const districts = {
  rhosmere: {
    produces: ['pferde', 'rinder', 'schafe', 'ziegen', 'gefluegel', 'getreide', 'heu', 'gemuese', 'obst'],
    sells: ['pferde', 'rinder', 'schafe', 'ziegen', 'gefluegel'],
    transports: ['pferde', 'rinder', 'schafe', 'ziegen', 'gefluegel', 'heu'],
    detail: 'Rhosmeres Gestüte züchten Reit-, Arbeits-, Turnier- und Kriegspferde. Die Höfe liefern Hafer, Gerste und Heu. Auf den Viehmärkten kaufen Händler aus der Grafschaft und dem Ausland ein. Drei Häfen schlagen Tiere und Futter um.',
    source: 'Ortsakte Rhosmere · Viehhandel, Rosszucht, Seehandel und Landwirtschaft'
  },
  abergwint: {
    produces: ['schiffe', 'fisch', 'seile', 'holz'],
    detail: 'Die Werften bauen und reparieren Schiffe. Segelmacher und Ausrüster versorgen die Mannschaften mit Segeln und Tauwerk. Fischer verarbeiten ihren Fang zu Salzfisch. Holz liefern die Betriebe des Umlands.',
    source: 'Ortsakte Abergwint · Hafenwirtschaft und Ressourcen'
  },
  castellbryn: {
    produces: ['fisch', 'salz', 'holz', 'flachs', 'seile', 'schiffe'],
    detail: 'Ein großer Teil des Fangs wird geräuchert, gesalzen oder eingelegt und bleibt auf den Inseln. Seiler und Segelmacher verarbeiten heimischen Flachs. Die Werften bauen und reparieren Fischerboote und Handelsschiffe für den Inselverkehr.',
    source: 'Ortsakte Castellbryn · Inselhandel, Fischfang und weitere Gewerbe'
  },
  lysfaen: {
    produces: ['pferde', 'rinder', 'schafe', 'ziegen', 'schweine', 'wolle', 'milch', 'fleisch', 'leder', 'getreide', 'gemuese'],
    sells: ['getreide'],
    detail: 'Die Jernigan züchten Pferde, die Blevins versorgen andere Höfe mit Futterpflanzen. Fleisch, Wolle und Leder gehen an Städte und Burgen. Gerste, Hafer und Dinkel tauschen die Bauern mit den Nachbarsiedlungen.',
    source: 'Ortsakte Llysfaen · Bauernfamilien, Viehzucht und Ackerwirtschaft'
  },
  craithglyn: {
    produces: ['erz', 'metall', 'edelsteine', 'schmuck', 'heu'],
    sells: ['metall', 'edelsteine'],
    detail: 'Bergleute fördern Erz und Edelsteine. Die Juweliere und Goldschmiede der Tynged verarbeiten und vertreiben Edelmetalle und Edelsteine. Den Tarw gehören die meisten Höfe und Handelsgeschäfte.',
    source: 'Ortsakte Craithglyn · Bürgerfamilien, Bergbau und Ressourcen'
  },
  'cor-cwmfaen': {
    produces: ['kraeuter'],
    detail: 'Die Klostergemeinschaft zieht Küchen- und Heilkräuter in geschützten Beeten auf der Felsterrasse. Am Passweg versorgt sie Reisende.',
    source: 'Ortsakte Côr Cwmfaen · Kräuteranbau und Versorgung'
  },
  'twr-brynmawr': {
    transports: ['holz'],
    detail: 'Für den Wiederaufbau des Turms schaffen die Arbeiter Holz zur Baustelle. Händler und Versorgungsboote laufen die Anlegestelle an. Die Taverne versorgt Arbeiter, Soldaten und Seeleute.',
    source: 'Ortsakte Tŵr Brynmawr · Wiederaufbau und Versorgung'
  }
};
