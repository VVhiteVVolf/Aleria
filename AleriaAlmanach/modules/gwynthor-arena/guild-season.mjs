// Momentaufnahme vor dem fünften Spieltag. H = Heim, G = Gast, R = Remis.
// Ein Zeichen pro Duell in Aufstellungsreihenfolge, offene Abende ohne Ergebnis.
// Gespielte Aufstellungen bleiben bei späteren Kaderwechseln erhalten.
// Je Verein stehen zuerst die fünf Starter, dann die drei Ersatzleute.
function played(bouts, selections) {
  if (!/^[HGR]{5}$/.test(bouts)) throw new Error('Ungültige Duellfolge');
  const lineups = {};
  for (const [id, names] of Object.entries(selections)) {
    if (names.length !== 8 || new Set(names).size !== 8) throw new Error('Ungültige Meldeliste für ' + id);
    lineups[id] = { starters: names.slice(0, 5), reserves: names.slice(5) };
  }
  return { bouts, lineups };
}

export const season = {
  year: 1740,
  days: [
    { date: '9. Sternwacht', results: [
      played('HHGHH', {
        gwynthor: ['Eifion', 'Llinos', 'Nuala', 'Aygul', 'Nerys', 'Sten', 'Gethin', 'Sigrun'],
        abergwint: ['Gwenan', 'Branwen', 'Tegid', 'Enfys', 'Morgan', 'Iestyn', 'Rhun', 'Eirlys']
      }),
      played('GHGHG', {
        castellbryn: ['Ffion', 'Bleddyn', 'Gwawr', 'Idris', 'Eluned', 'Cynan', 'Meinir', 'Caradog'],
        rhosmere: ['Ifor', 'Madog', 'Eleri', 'Aneirin', 'Owain', 'Heledd', 'Nesta', 'Rhiain']
      })
    ] },
    { date: '27. Sternwacht', results: [
      played('GHHGR', {
        rhosmere: ['Heledd', 'Nesta', 'Brychan', 'Madog', 'Rhiain', 'Guto', 'Eleri', 'Owain'],
        gwynthor: ['Sten', 'Gethin', 'Carys', 'Conall', 'Sigrun', 'Deiniol', 'Rhodri', 'Geraint']
      }),
      played('HGGHG', {
        abergwint: ['Iestyn', 'Rhun', 'Osian', 'Branwen', 'Eirlys', 'Aled', 'Tegid', 'Morgan'],
        castellbryn: ['Cynan', 'Meinir', 'Taran', 'Bleddyn', 'Caradog', 'Lowri', 'Gwawr', 'Eluned']
      })
    ] },
    { date: '9. Silberglanz', results: [
      played('GHGHH', {
        gwynthor: ['Deiniol', 'Rhodri', 'Egil', 'Tito', 'Geraint', 'Cadell', 'Llinos', 'Nerys'],
        castellbryn: ['Lowri', 'Gwawr', 'Idris', 'Meinir', 'Eluned', 'Ffion', 'Taran', 'Caradog']
      }),
      played('HGGHH', {
        rhosmere: ['Guto', 'Eleri', 'Aneirin', 'Nesta', 'Owain', 'Ifor', 'Brychan', 'Rhiain'],
        abergwint: ['Aled', 'Tegid', 'Enfys', 'Rhun', 'Morgan', 'Gwenan', 'Osian', 'Eirlys']
      })
    ] },
    { date: '27. Silberglanz', results: [
      played('GHHGH', {
        gwynthor: ['Cadell', 'Llinos', 'Nuala', 'Aygul', 'Nerys', 'Rhosyn', 'Gethin', 'Sigrun'],
        rhosmere: ['Ifor', 'Brychan', 'Madog', 'Eleri', 'Rhiain', 'Heledd', 'Aneirin', 'Owain']
      }),
      played('GGHGG', {
        castellbryn: ['Ffion', 'Taran', 'Bleddyn', 'Gwawr', 'Caradog', 'Cynan', 'Idris', 'Eluned'],
        abergwint: ['Gwenan', 'Osian', 'Branwen', 'Tegid', 'Eirlys', 'Iestyn', 'Enfys', 'Morgan']
      })
    ] },
    { date: '9. Lichtkehr' },
    { date: '27. Lichtkehr' }
  ]
};

export const nextDay = season.days.filter(day => day.results).length;
export const asOf = (season.days[nextDay] ?? season.days.at(-1)).date + ' ' + season.year;

export function seasonMatches(matchdays) {
  return matchdays.flatMap((day, index) => {
    const { date, results } = season.days[index];
    if (results && results.length !== day.length) throw new Error(`Unvollständiger Spieltag am ${date}`);
    return day.map(([home, away], slot) => {
      const { bouts, lineups } = results?.[slot] || {};
      if (results && (!lineups?.[home.id] || !lineups?.[away.id])) {
        throw new Error('Spielplan und Meldeliste stimmen nicht überein am ' + date);
      }
      const score = bouts && ['H', 'G'].map(side => [...bouts].filter(result => result === side).length);
      return { index, date, home, away, bouts, score, lineups };
    });
  });
}

function record(row, won, lost) {
  row.played++;
  row.for += won;
  row.against += lost;
  row.difference += won - lost;
  if (won > lost) row.wins++;
  if (won === lost) row.draws++;
  row.points = row.wins * 3 + row.draws;
}

export function leagueTable(clubs, matches) {
  const rows = new Map(clubs.map(club => [club.id, {
    club, played: 0, wins: 0, draws: 0, for: 0, against: 0, difference: 0, points: 0
  }]));
  for (const { home, away, score } of matches) {
    if (!score) continue;
    record(rows.get(home.id), score[0], score[1]);
    record(rows.get(away.id), score[1], score[0]);
  }
  const compare = (a, b) => b.points - a.points || b.difference - a.difference || b.for - a.for;
  const sorted = [...rows.values()].sort(compare);
  return sorted.map(({ club, played, wins, draws, difference, points, ...duels }, index) => ({
    rank: String(sorted.findIndex(row => compare(row, sorted[index]) === 0) + 1),
    crest: club.sign, knight: club.name, house: club.city,
    wins: String(played), hits: `${wins} / ${draws} / ${played - wins - draws}`,
    honor: `${duels.for}:${duels.against}`, glory: String(points),
    status: (difference > 0 ? '+' : '') + difference
  }));
}