import { TEAM_NAME, guildArt } from './guild-identity.js';
import { arenaPlan } from './arena-map.js';
import { clubs, gwynthor, leagueFixtures, leagueRules, matchdays } from './guild-league.mjs';
import { season, asOf, nextDay, seasonMatches, leagueTable } from './guild-season.mjs';
import { capitalClubs } from './guild-cenyr-clubs.mjs';

function localLeague() {
  const matches = seasonMatches(matchdays);
  const standings = leagueTable(clubs, matches);
  return {
    schemaVersion: 1, pageTitle: 'Lokale Liga', commentThreadKey: 'gwynthor-gilde-liga',
    tournamentLeaguePage: true, enableComments: false, image: gwynthor.sign,
    description: leagueRules,
    tournamentLeague: {
      archiveLabel: 'Stadtvereine in Celtigerns Wacht', season: `Lokale Liga ${season.year}`,
      cycle: `Saisonbeginn am ${season.days[0].date}`,
      round: nextDay === matchdays.length ? 'Saison beendet' : `${nextDay + 1}. von ${matchdays.length} Spieltagen`,
      nextDate: asOf, rulesLabel: 'Ligaspiel und Regeln',
      tableTitle: `Stand nach dem ${nextDay}. Spieltag`,
      tableHeaders: {
        rank: 'Platz', crest: 'Zeichen', knight: 'Verein', house: 'Stadt',
        wins: 'Spiele', hits: 'S / U / N', honor: 'Duelle', glory: 'Punkte', status: 'Diff.'
      },
      standings, registeredNote: 'Drei Punkte für einen Sieg, einer für ein Remis. Die Duelle zeigen Siege und Niederlagen im Einzel.',
      matchupTitle: 'Ergebnisse und kommende Begegnungen', matchupVersusLabel: 'gegen',
      matchups: leagueFixtures(matches),
      chronicleTitle: 'Die ersten beiden Monate',
      chronicle: [
        { title: '9. Sternwacht · Auftakt', text: 'Vier Siege für die Drachen. Nur Nuala muss sich Tegid geschlagen geben.', icon: gwynthor.sign },
        { title: '27. Sternwacht · Remis', text: 'In Rhosmere gehen Sigrun und Rhiain beim Stand von 2:2 in den Sand. Beide stehen noch, als die Zeit abläuft.', icon: guildArt('rhosmere') },
        { title: '27. Silberglanz · Rückspiel', text: 'Diesmal entscheidet Nerys das letzte Duell gegen Rhiain für Gwynthor. Die Drachen führen mit drei Punkten Vorsprung.', icon: guildArt('kader-champion') }
      ],
      featuredTitle: 'Stadtverein von Gwynthor', featuredName: TEAM_NAME,
      featuredPortrait: './assets/gwynthor-arena/scenes/kampfflaeche.png', featuredCrest: gwynthor.sign,
      featuredComment: 'Heute sind die Drachen zu Gast in Abergwint. Mit einem Sieg können sie den Ligatitel vorzeitig sichern, falls Rhosmere gegen Castellbryn Punkte lässt.',
      combatTypesTitle: 'Die fünf Duelle',
      combatTypes: [
        { title: 'Erster Aufruf', text: 'Ein Rekrut aus jeder Stadt eröffnet den Abend.', icon: guildArt('kader-rekrut') },
        { title: 'Hauptkämpfe', text: 'Drei Gildenkämpfer je Verein treten nacheinander an.', icon: guildArt('kader-gildenkaempfer') }
      ],
      injuriesTitle: 'Schlusskampf',
      injuries: [{ title: 'Die Champions', text: 'Auch bei einem klaren Vorsprung zählt das letzte Duell für die Bilanz.', icon: guildArt('kader-champion') }],
      topHitsTitle: 'Wertung',
      topHits: [{ title: 'Drei Punkte für den Sieg', text: 'Bei Gleichstand erhalten beide Städte je einen Punkt.', icon: guildArt('schiedsrichter') }],
      rumorsTitle: 'Letzter Spieltag',
      rumors: [{ title: season.days.at(-1).date, text: 'Castellbryn empfängt die Drachen. Die Silberlanzen reisen nach Abergwint.', icon: guildArt('castellbryn') }],
      weatherTitle: 'Landespokal', weatherText: 'Der Meister qualifiziert sich für den nächsten Pokal von Cenyr.',
      locationTitle: 'Arena in Gwynthor', locationImage: arenaPlan,
      footer: `Kämpfergilde · Celtigerns Wacht · Stand vor den Abendkämpfen am ${asOf}`
    }
  };
}

function cenyrCup() {
  const cities = new Map(capitalClubs.map(club => [club.city, club]));
  const qualifier = cities.get('Aberon');
  const bracket = [cities.get('Talgarth'), cities.get('Glyndraith'), cities.get('Llanvane'), cities.get('Mathragon'),
    cities.get('Tredegar'), cities.get('Cerrigarth'), gwynthor, cities.get('Penbryn')];
  return {
    schemaVersion: 1, pageTitle: 'Pokal von Cenyr', commentThreadKey: 'gwynthor-gilde-pokal',
    tournamentPage: true, enableComments: false,
    tournament: {
      bracketSize: bracket.length, host: 'Landesgilde von Cenyr', location: 'Cenyr',
      date: `Stand am ${asOf}`, rules: 'Fünf Einzelduelle je Begegnung. Bei Gleichstand entscheidet ein Stichkampf der Champions.',
      participantSummary: 'Neun Meister der Vorsaison · Halbfinale am 18. Lichtkehr',
      participants: bracket.map(({ name, city, county, sign }) => ({
        name, title: county || city, avatar: sign
      })),
      scores: [[[4, 1], [2, 3], [3, 1], [3, 2]]],
      candidates: [
        { name: 'Talgarth', detail: 'Der Favorit von der Klaueninsel trifft im Halbfinale auf Mathragon.', image: cities.get('Talgarth').sign },
        { name: TEAM_NAME, detail: 'Im zweiten Halbfinale wartet Tredegar auf die Drachen aus Gwynthor.', image: gwynthor.sign }
      ],
      heraldName: 'Qualifikation · 18. Sternwacht', heraldAvatar: qualifier.sign,
      heraldText: 'Glyndraith 3:2 Aberon. Der Außenseiter von der Sonnenküste holte zwei Duelle auf. Erst im Kampf der Champions sicherte sich Glyndraith den letzten Platz im Viertelfinale.',
      highlights: [
        '18. Silberglanz · Talgarth ließ Glyndraith im Viertelfinale nur einen Duellsieg.',
        'Gegen Penbryn mussten die Drachen bis zum letzten Aufruf zittern. Erst das fünfte Duell brachte das 3:2.'
      ],
      prizes: ['Die Sieger der Halbfinale kämpfen am 9. Himmelsbogen um den Pokal von Cenyr.', 'Für die kontinentale Siegerliga stellt die Landesgilde eine eigene Auswahl zusammen.'],
      bottomImage: './assets/gwynthor-arena/scenes/tribuenen.png'
    }
  };
}

export function buildGuildCompetitionPages() {
  return [localLeague(), cenyrCup()];
}