import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { buildGuildCompetitionPages } from '../modules/gwynthor-arena/guild-competitions.mjs';
import { clubs as teams, matchdays, proposeLineup } from '../modules/gwynthor-arena/guild-league.mjs';
import { TEAM_NAME, guildArt } from '../modules/gwynthor-arena/guild-identity.js';

const engine = vm.createContext({ document: { addEventListener() {} }, buildNav: () => '' });
for (const file of ['core/content-safety.js', 'module-editor/module-editor-data.js', 'rendering/module-renderer.js']) {
  vm.runInContext(await readFile(new URL('../modules/' + file, import.meta.url), 'utf8'), engine, { filename: file });
}
const [league, cup] = buildGuildCompetitionPages();
const clubs = ['Abergwints Sturmsegel', 'Rhonwens Schilde', TEAM_NAME, 'Rhosmeres Silberlanzen'].sort();

test('only Gwynthor fields Celtigerns Drachen with the same emblem home and away', () => {
  assert.equal(TEAM_NAME, 'Celtigerns Drachen');
  const data = engine.sanitizeTournamentLeagueData(league.tournamentLeague);
  assert.equal(data.featuredName, TEAM_NAME);
  assert.match(data.featuredTitle, /Gwynthor/);
  assert.equal(data.featuredCrest, guildArt('gildenwappen'));
  for (const row of data.standings) {
    assert.equal(row.crest === guildArt('gildenwappen'), row.knight === TEAM_NAME);
  }
  for (const match of data.matchups) {
    for (const side of ['left', 'right']) {
      const name = match[side + 'Name'];
      const portrait = match[side + 'Portrait'];
      const crest = match[side + 'Crest'];
      if (name === TEAM_NAME) {
        assert.equal(portrait, crest);
        assert.equal(crest, guildArt('gildenwappen'));
      } else {
        assert.equal(crest, guildArt(teams.find(team => team.name === name).id));
        assert.equal(portrait, crest);
      }
    }
  }
  const entrants = cup.tournament.participants.filter(team => team.name === TEAM_NAME);
  assert.equal(entrants.length, 1);
  assert.equal(entrants[0].title, 'Gwynthor');
  assert.equal(entrants[0].avatar, guildArt('gildenwappen'));
  assert.ok(cup.tournament.candidates.some(team => team.name === TEAM_NAME));
});

test('Gwynthor has a four-club league with each pairing once at home and once away', () => {
  assert.equal(league.commentThreadKey, 'gwynthor-gilde-liga');
  assert.equal(league.tournamentLeaguePage, true);
  const data = engine.sanitizeTournamentLeagueData(league.tournamentLeague);
  assert.deepEqual(Array.from(data.standings, row => row.knight).sort(), clubs);
  assert.ok(data.standings.every(row => row.wins === '4'));
  assert.equal(data.matchups.length, 12);
  assert.equal(data.chronicle.length, 3);
  const pairs = new Set();
  for (let day = 1; day <= 6; day++) {
    const fixtures = data.matchups.filter(match => match.label.startsWith(`${day}. Spieltag · `));
    assert.deepEqual(Array.from(fixtures.flatMap(match => [match.leftName, match.rightName])).sort(), clubs);
    for (const match of fixtures) {
      pairs.add([match.leftName, match.rightName].join('/'));
      assert.equal(match.leftHouse, 'Heim');
      assert.equal(match.rightHouse, 'Gast');
      assert.ok(data.matchups.some(other => other.leftName === match.rightName && other.rightName === match.leftName));
    }
  }
  assert.equal(pairs.size, 12);
});

test('the rules disclosure uses sanitized page text and disappears without rules', t => {
  // Isolate the renderer contract from the browser's rich-text parser.
  t.mock.method(engine, 'sanitizeContentHtml', engine.escapeHtml);
  const render = description => engine.buildTournamentLeaguePage({ ...league, description }, {}, 0, 2);
  const html = render('<test>Regeltext</test>');
  assert.match(html, /<details class="tleague-rules">\s*<summary>Ligaspiel und Regeln<\/summary>/);
  assert.match(html, /&lt;test&gt;Regeltext&lt;\/test&gt;/);
  assert.doesNotMatch(render(''), /tleague-rules|<button/);
});

test('the completed quarterfinals survive repeated import without inventing finalists', () => {
  assert.equal(cup.commentThreadKey, 'gwynthor-gilde-pokal');
  assert.equal(cup.tournamentPage, true);
  const data = engine.sanitizeTournamentData(cup.tournament);
  assert.equal(data.bracketSize, 8);
  assert.match(data.participantSummary, /Neun Meister/);
  assert.match(data.prizes.join(' '), /Siegerliga/);
  const restored = engine.sanitizeTournamentData(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(structuredClone(restored), structuredClone(data));
  assert.ok(restored.scores.slice(1).flat(2).every(score => score === null));
  const scores = engine.parseTournamentScoresTextarea(engine.formatTournamentScoresTextarea(restored), data.bracketSize);
  assert.deepEqual(scores, restored.scores);
  const html = engine.buildTournamentPage({ tournament: restored }, {}, 1, 2);
  assert.ok(html.includes(`<div class="tournament-name">${TEAM_NAME}</div>`));
  assert.equal(html.match(/<div class="tournament-name">Noch offen<\/div>/g)?.length, 2);
  assert.equal(html.match(/<div class="tournament-score">-<\/div>/g)?.length, 6);
});

test('an unfinished match or a draw never advances a team, even with scores in a later round', () => {
  for (const pair of [[0, 0], [3, 3], [null, 2], [4, ''], ['  ', '0'], [false, 1], [1, 'unbekannt']]) {
    const rounds = engine.getTournamentRounds({ ...cup.tournament, scores: [[pair, [0, 1]], [[2, 1]]] });
    const final = rounds[1].matches[0];
    assert.equal(rounds[0].matches[0].winner, null);
    assert.equal(final.left.name, 'Noch offen');
    assert.equal(final.right.name, cup.tournament.participants[3].name);
    assert.equal(final.leftScore, null);
    assert.equal(final.rightScore, null);
    assert.equal(final.winner, null);
  }
});

test('decided matches advance the correct entrants and preserve a genuine zero score', () => {
  const rounds = engine.getTournamentRounds({ ...cup.tournament, scores: [[['0', '1'], [2, 0]], [[0, 1]]] });
  const final = rounds[1].matches[0];
  assert.equal(final.left.name, 'Glyndraith');
  assert.equal(final.right.name, 'Llanvane');
  assert.equal(final.leftScore, 0);
  assert.equal(final.winner, final.right);
  assert.doesNotMatch(final.left.title + final.right.title, /Heim|Gast/);
});

test('an undecided earlier round prevents a phantom winner several rounds later', () => {
  const data = engine.sanitizeTournamentData({ bracketSize: 8 });
  data.scores = [[[1, 0], [2, 2], [4, 3], [5, 6]], [[1, 2], [0, 1]], [[0, 1]]];
  const [, semifinals, final] = engine.getTournamentRounds(data);
  assert.equal(semifinals.matches[0].winner, null);
  assert.equal(final.matches[0].left.name, 'Noch offen');
  assert.equal(final.matches[0].right.name, 'Teilnehmer 8');
  assert.equal(final.matches[0].winner, null);
});

test('all teams stay within two consecutive away dates and everyone has at least one start', () => {
  const unique = new Set();
  for (const team of teams) {
    const squad = Object.values(team.ranks).flat();
    for (const name of squad) {
      assert.match(name, /^\p{L}+$/u);
      assert.ok(!unique.has(name));
      unique.add(name);
    }
    const starts = new Set();
    const travel = matchdays.map((day, i) => {
      const { starters, reserves } = proposeLineup(team, i);
      assert.equal(new Set([...starters, ...reserves]).size, 8);
      const positions = ['rekrut', 'gildenkaempfer', 'gildenkaempfer', 'gildenkaempfer', 'champion'];
      for (const [j, name] of starters.entries()) {
        assert.ok(team.ranks[positions[j]].includes(name));
        starts.add(name);
      }
      for (const [j, rank] of ['rekrut', 'gildenkaempfer', 'champion'].entries()) {
        assert.ok(team.ranks[rank].includes(reserves[j]));
      }
      return day.some(([, away]) => away === team) ? 'A' : 'H';
    }).join('');
    assert.doesNotMatch(travel, /AAA|HHH/);
    assert.deepEqual(starts, new Set(squad));
  }
  assert.equal(unique.size, 48);
});

test('match lineups survive editing as plain text with newlines and pipes', t => {
  t.mock.method(engine, 'sanitizeContentHtml', engine.escapeHtml);
  const list = structuredClone(league.tournamentLeague.matchups);
  list[0].lineup += '\n<sonderzeichen> | Ende';
  const restored = engine.parseTournamentLeagueMatchupsTextarea(engine.formatTournamentLeagueMatchupsTextarea(list));
  assert.deepEqual(structuredClone(restored), list);
  const html = engine.buildTournamentLeaguePage({ ...league, description: '', tournamentLeague: { ...league.tournamentLeague, matchups: restored } }, {}, 0, 1);
  assert.equal(html.match(/<details class="tleague-lineup">/g)?.length, 12);
  assert.match(html, /&lt;sonderzeichen&gt; \| Ende/);
});

test('the first two Aleria months yield eight scored matches and four open dates', async () => {
  const { season, asOf, seasonMatches, leagueTable } = await import('../modules/gwynthor-arena/guild-season.mjs');
  const matches = seasonMatches(matchdays);
  assert.equal(asOf, '9. Lichtkehr 1740');
  assert.equal(season.days[0].date, '9. Sternwacht');
  assert.equal(matches.filter(m => m.score).length, 8);
  assert.equal(matches.filter(m => !m.score).length, 4);
  const rows = leagueTable(teams, matches);
  assert.deepEqual(rows.map(row => [row.house, row.hits, row.honor, row.status, row.glory]), [
    ['Gwynthor', '3 / 1 / 0', '12:7', '+5', '10'],
    ['Rhosmere', '2 / 1 / 1', '10:9', '+1', '7'],
    ['Abergwint', '1 / 0 / 3', '9:11', '-2', '3'],
    ['Castellbryn', '1 / 0 / 3', '8:12', '-4', '3']
  ]);
  assert.equal(rows.reduce((sum, row) => sum + Number(row.status), 0), 0);
  for (const [i, match] of matches.entries()) {
    const card = league.tournamentLeague.matchups[i];
    if (!match.score) {
      assert.doesNotMatch(card.lineup + card.type, /Sieg für|Endstand|Remis/);
      continue;
    }
    assert.ok(card.type.includes(match.score.join(':')));
    for (const { id } of [match.home, match.away]) {
      const lineup = match.lineups[id];
      assert.equal(new Set([...lineup.starters, ...lineup.reserves]).size, 8);
      for (const name of lineup.starters) assert.ok(card.lineup.includes(name));
    }
    assert.equal(card.lineup.match(/Sieg für|Remis/g).length, 5);
  }
  assert.match(league.tournamentLeague.matchups[0].lineup, /Nuala – Tegid · Sieg für Tegid/);
  assert.match(league.tournamentLeague.matchups[2].lineup, /Rhiain – Sigrun · Remis/);
});

test('all eight other capitals have distinct badges including the qualifier, and only the semifinalists advance', async () => {
  const { capitalClubs } = await import('../modules/gwynthor-arena/guild-cenyr-clubs.mjs');
  const { tournament } = cup;
  const html = engine.buildTournamentPage(cup, {}, 1, 2);
  assert.equal(new Set(capitalClubs.map(c => c.sign)).size, 8);
  const symbols = new Set();
  for (const { city, sign } of capitalClubs) {
    const svg = await readFile(new URL('../' + sign, import.meta.url), 'utf8');
    assert.ok(svg.includes('<title>' + city));
    symbols.add(svg.match(/<text[^>]+>([A-Z]{2})<\/text>/)[1]);
    assert.ok(html.includes('src="' + sign + '"'));
    assert.ok(html.includes(city));
  }
  assert.equal(symbols.size, 8);
  const [, semifinals, final] = engine.getTournamentRounds(tournament);
  assert.deepEqual(Array.from(semifinals.matches, m => [m.left.name, m.right.name]), [
    ['Talgarth', 'Mathragon'], ['Tredegar', TEAM_NAME]
  ]);
  assert.ok(semifinals.matches.every(m => !m.winner));
  assert.equal(final.matches[0].winner, null);
  assert.match(html, /tournament-round-title">✦ Halbfinale ✦/);
});
