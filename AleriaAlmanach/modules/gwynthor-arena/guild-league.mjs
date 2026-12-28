import { TEAM_NAME, guildArt } from './guild-identity.js';
import { GUILD_RANKS } from './guild-roster.mjs';
import { seasonMatches, nextDay } from './guild-season.mjs';
import { RIVALS } from './guild-rivals.mjs';

export const gwynthor = {
  id: 'gwynthor', city: 'Gwynthor', name: TEAM_NAME, sign: guildArt('gildenwappen'),
  ranks: Object.fromEntries(GUILD_RANKS.map(({ id, members }) => [id, members.map(m => m.name)]))
};

const { abergwint, castellbryn, rhosmere } = RIVALS;
export const clubs = [gwynthor, abergwint, castellbryn, rhosmere];

const firstLeg = [
  [[gwynthor, abergwint], [castellbryn, rhosmere]],
  [[rhosmere, gwynthor], [abergwint, castellbryn]],
  [[gwynthor, castellbryn], [rhosmere, abergwint]]
];

export const matchdays = [
  ...firstLeg,
  // Change the return order so no club travels three times in a row.
  ...[1, 0, 2].map(i => firstLeg[i].map(([home, away]) => [away, home]))
];

// Rotate through each rank independently. Selection is a proposal, never a saved combat party.
const places = [['rekrut', 1], ['gildenkaempfer', 3], ['champion', 1]];
export function proposeLineup(club, dayIndex) {
  const starters = [], reserves = [];
  for (const [rank, count] of places) {
    const pool = club.ranks[rank];
    if (pool.length <= count) throw new Error(`${club.name} fehlt Ersatz im Rang ${rank}.`);
    const start = (dayIndex * count) % pool.length;
    const rotated = pool.slice(start).concat(pool.slice(0, start));
    starters.push(...rotated.slice(0, count));
    reserves.push(rotated[count]);
  }
  return { starters, reserves };
}

function lineupText(home, away, dayIndex, bouts, lineups) {
  const left = lineups?.[home.id] ?? proposeLineup(home, dayIndex);
  const right = lineups?.[away.id] ?? proposeLineup(away, dayIndex);
  const bout = i => {
    const pair = left.starters[i] + ' – ' + right.starters[i];
    if (!bouts) return pair;
    if (bouts[i] === 'R') return pair + ' · Remis';
    const winner = bouts[i] === 'H' ? left : right;
    return pair + ' · Sieg für ' + winner.starters[i];
  };
  return [
    'Rekruten', bout(0), '', 'Gildenkämpfer', bout(1), bout(2), bout(3), '', 'Champions', bout(4),
    '', 'Ersatz in Rangfolge', `Heim · ${left.reserves.join(', ')}`, `Gast · ${right.reserves.join(', ')}`
  ].join('\n');
}

export function leagueFixtures(matches = seasonMatches(matchdays)) {
  return matches.map(({ home, away, date, index, bouts, score, lineups }) => ({
    label: `${index + 1}. Spieltag · ${date}`, time: home.city,
    leftName: home.name, leftHouse: 'Heim', leftPortrait: home.sign, leftCrest: home.sign,
    rightName: away.name, rightHouse: 'Gast', rightPortrait: away.sign, rightCrest: away.sign,
    type: (index < firstLeg.length ? 'Hinrunde' : 'Rückrunde') + ' · ' +
      (score ? 'Endstand ' + score.join(':') : index === nextDay ? 'Heute Abend' : 'Ausstehend'),
    lineup: lineupText(home, away, index, bouts, lineups)
  }));
}

export const leagueRules = [
  '<strong>Sechs Spieltage.</strong> Jeder Stadtverein empfängt alle drei Rivalen und reist einmal zu jedem von ihnen. Zwischen zwei Spieltagen liegen zwei Wochen für Überfahrt, Erholung und Training. Bei Sturm verlegt die Gilde den betroffenen Kampf.',
  '<strong>Acht reisen, fünf kämpfen.</strong> Beide Vereine melden dem Kampfgericht vorab verdeckt einen Rekruten, drei Gildenkämpfer und einen Champion. Je ein Ersatz pro Rang darf vor dem Aufruf einspringen. Niemand kämpft zweimal am selben Abend. Fehlt auch der Ersatz, geht dieses Duell an die andere Stadt.',
  '<strong>Fünf Einzelduelle.</strong> Die Rekruten eröffnen, dann folgen die Gildenkämpfer in der gemeldeten Reihenfolge. Die Champions schließen den Abend ab. Die Aufstellungen für ausstehende Abende sind Vorschläge. Jeder Verein trägt seinen Wappenrock zu Hause und auswärts. Rang und Titel bleiben bei Ligakämpfen unangetastet.',
  '<strong>Wertung.</strong> Aufgabe oder Kampfunfähigkeit entscheidet das Duell. Nach Ablauf der Kampfzeit entscheidet das Kampfgericht auf Sieg oder Remis. Jeder Sieg zählt einmal, ein Remis für keine Seite. Alle fünf Duelle zählen zur Bilanz, auch wenn der Abend bereits entschieden ist.',
  '<strong>Tabelle.</strong> Mehr Duellsiege bringen drei Punkte, Gleichstand beiden Vereinen einen Punkt, eine Niederlage keinen. Bei Punktgleichheit entscheidet die Differenz aus gewonnenen und verlorenen Duellen, danach die Zahl der Duellsiege. Bleibt die Pokalqualifikation offen, entscheidet eine Begegnung auf neutralem Sand. Bei erneutem Gleichstand fällt das Kampfgericht den Stichentscheid.',
  '<strong>Gildenordnung.</strong> Unverzauberte Arenarüstung bleibt angelegt. Die Waffen stammen aus dem Gildenvorrat. Aura ist erlaubt, Magie und Wetten der Aktiven sind verboten. Eine Aufgabe beendet das Duell sofort. Niemand darf den Gegner töten oder das Kampfgericht angreifen.'
].map(text => `<p>${text}</p>`).join('');