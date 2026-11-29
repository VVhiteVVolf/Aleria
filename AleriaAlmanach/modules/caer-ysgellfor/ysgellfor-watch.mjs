const localWatchPortrait = 'ortswache-silhouette';

const watchDuties = [
  ['Torwache Südwest', 'Behält die Straße nach Gwynthor im Blick und gleicht Abfahrtsvermerke mit den Papieren der Fuhrleute ab.'],
  ['Torwache Nordost', 'Nimmt die Fuhren aus dem Nordosten in Empfang und weist Lieferwagen zur Annahme oder zur Durchfahrt.'],
  ['Burghofwache', 'Hält den Zugang zu Amtsstube und Unterkunft frei. Begleitet auf Maerons Anordnung Übergaben an Firic im Arrest.'],
  ['Straßenstreife', 'Geht zwischen den Zollstationen und den Gewerben an der Durchfahrt. Meldet Schäden und Vorfälle in der Wachstube.'],
  ['Meldedienst', 'Nimmt Anliegen in der Wachstube auf und übergibt offene Einträge und ausstehende Rückmeldungen der nächsten Ablösung.']
];

export const YSGELLFOR_ARMS_STAFF = ['selydr', 'aerwych', 'eifion', 'rhobert', 'rhunon', 'stig'];

const namedGateWatch = ['nerys', 'idwal'];
const watchRows = ['Frühdienst', 'Tagesdienst', 'Spätdienst', 'Nachtdienst'].map((label, row) => [label, watchDuties.map(([title, text], duty) => {
  const person = row === 0 ? namedGateWatch[duty] : undefined;
  if (person) return { person, portraitKey: localWatchPortrait };
  const number = row * watchDuties.length + duty + 1;
  return { id: `ortswache-${String(number).padStart(2, '0')}`, title,
    subtitle: 'Ortswache unter Wachvogt Maeron', portraitKey: localWatchPortrait, text };
}), watchDuties.length]);

export const YSGELLFOR_WATCH_TREES = [
  { id: 'waffenknechte', label: 'Waffenknechte', parentTreeId: 'obrigkeit',
    levels: [['Unter dem Waffenmeister', YSGELLFOR_ARMS_STAFF, 3]] },
  { id: 'ortswache', label: 'Ortswache', parentTreeId: 'obrigkeit',
    levels: watchRows }
];
