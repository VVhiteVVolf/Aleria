import { buildTradingPostHierarchy, level, office as makeOffice } from '../guild-trading-post/trading-post-hierarchy.mjs';
import { GUILD_RANKS } from './guild-roster.mjs';
import { TEAM_NAME, guildArt } from './guild-identity.js';

const emblem = guildArt('gildenwappen');
const silhouette = '../IconOrdner/Siluetten/Unbekannt.png';
const office = (id, title, subtitle, text, portrait = silhouette) => makeOffice(id, title, subtitle, text, portrait);
const separateLevel = (label, nodes) => ({ ...level(label, nodes), startsGroup: true });

function hierarchyPage(commentThreadKey, pageTitle, { detailsTitle, ...content }) {
  return {
    schemaVersion: 1, pageTitle, commentThreadKey, hierarchyPage: true,
    hierarchy: {
      ...buildTradingPostHierarchy({ emblem, eyebrow: 'Kämpfergilde · Gwynthor', ...content }),
      detailsTitle, portraitScale: 100,
    },
  };
}

function arenaOperations() {
  return [
    { id: 'arenaleitung', label: 'Arenaleitung', parentTreeId: 'kaempfergilde', levels: [
      level('Leitung der Arena von Gwynthor', [
        office('schlachtpatronat', 'Schlachtpatron oder Schlachtmatrone', 'Leitungsamt der örtlichen Kämpfergilde',
          'Wer dieses Amt innehat, verantwortet die Verträge der Kämpfer, setzt die Begegnungen an und wacht über die Einhaltung der Gildenordnung.', silhouette),
      ]),
      level('Aufgaben der Leitung', [
        office('vertraege', 'Gladiatorenverträge', 'Aufnahme und Einsatz',
          'Die Arena wirbt neue Talente an. Die Leitung regelt vertraglich, wer für Gwynthor in den Sand tritt.'),
        office('kampfplanung', 'Kampfplanung', 'Heim- und Auswärtskämpfe',
          'Die Leitung stimmt die Begegnungen der Stadtvereine auf den Ligaplan ab. Wer den festgesetzten Termin versäumt, zahlt ein Bußgeld.'),
      ]),
    ] },
    { id: 'arenabetrieb', label: 'Am Kampftag', parentTreeId: 'arenaleitung', levels: [
      level('Unter den Rängen', [
        office('ausruestung', 'Ausrüstungsausgabe', 'Rüstung und Waffen',
          'Vor dem Aufruf erhalten die Kämpfer eine unverzauberte Arenarüstung und Waffen aus dem gemeinsamen Vorrat. Eigene Waffen bleiben draußen.'),
        office('vorbereitung', 'Kämpferräume', 'Aufruf und Einzug',
          'Heimkämpfer und Gäste bereiten sich getrennt vor. Nach dem Aufruf betreten sie den Sand durch die gegenüberliegenden Tore.'),
      ]),
      separateLevel('Am Rand der Kampffläche', [
        office('versorgung', 'Heiler und Alchemisten', 'Versorgung der Verletzten',
          'Verletzte bekommen am Rand des Runds Hilfe. In den Kämpferräumen stehen eine Liege, Wasser und saubere Tücher bereit.', silhouette),
      ]),
    ] },
  ];
}

function guildOversight() {
  return [
    { id: 'kaempfergilde', label: 'Kämpfergilde', parentTreeId: 'hochbund', levels: [
      level('Verband', [
        office('verband', 'Kämpfergilde', 'Untergilde des Hochbundes',
          'Die Gilde gibt den Arenen eine gemeinsame Wettkampfordnung. Sie regelt die Rangduelle und richtet das jährliche Großmeister-Turnier aus.', emblem),
      ]),
      level('Landesgilde', [
        office('landesgilde', 'Landesgilde von Cenyr', 'Arenen des Landes',
          'Die Landesgilde koordiniert Turniere und Rangaufstiege. Am Saisonende nominiert sie die besten Kämpfer für die Siegerliga.'),
      ]),
      level('Stadtverein', [
        office('stadtverein', 'Kämpfergilde von Gwynthor', TEAM_NAME,
          'Die Gilde stellt den Kader der Stadt, nimmt Rekruten auf und tritt mit ihren Kämpfern in der Liga an.'),
      ]),
    ] },
    { id: 'hochbund', label: 'Hochbund des Herion', parentTreeId: '', levels: [
      level('Oberste Wettkampfaufsicht', [
        office('konklave', 'Wettstreitskonklave', 'Dreizehn Stimmen im Hochbund',
          'Unter dem Vorsitz des Hochmeisters entscheidet das Konklave vierteljährlich über Regeln, Ehrenkodex und Disziplinarverfahren. Drei Richter der Wolken der Dämmerung wachen über die Reinheit der Regeln.', silhouette),
      ]),
      level('Regionale Turnierkammer', [
        office('kapitelmeister', 'Kapitelmeister', 'Kapitelhaus des Hochbundes',
          'Der Kapitelmeister verantwortet die Durchführung, Prüfung und Weihe regionaler Wettkämpfe. Er betreut die Untergilden, die Prüfung der Talente und das Turnierpersonal.', silhouette),
      ]),
    ] },
    { id: 'kampfaufsicht', label: 'Unabhängige Aufsicht', parentTreeId: 'hochbund', levels: [
      level('Auf dem Sand', [
        office('schiedsrichter', 'Schiedsrichter', 'Unabhängig von der Arenaleitung',
          'Die Schiedsrichter des Hochbundes wachen über den Kampf und sind unantastbar. Sobald ein Kämpfer aufgibt, endet der Kampf.', silhouette),
      ]),
      separateLevel('Weitere Aufgaben des Kapitels', [
        office('kaempferpruefung', 'Kämpferprüfer', 'Einstufung',
          'Sie prüfen die Talente im Auftrag des Kapitels und entscheiden über die Aufnahme in den regulären Kader.', silhouette),
        office('herolde', 'Herolde', 'Aufruf der Begegnungen',
          'Die Herolde rufen die Kämpfer auf und verkünden die Begegnungen vor den Rängen.', silhouette),
      ]),
    ] },
  ];
}

export function buildArenaAdministrationPage() {
  return hierarchyPage('gwynthor-gilde-verwaltung', 'Arenaverwaltung', {
    title: 'Arenaverwaltung', subtitle: 'Leitung und Aufsicht', sideImage: './assets/gwynthor-arena/scenes/aussenansicht.png',
    motto: 'Kampfarena von Gwynthor',
    description: '<p>Die Stadt Gwynthor und das Haus Draig haben der Kämpfergilde die Arena für Training und Wettkämpfe überlassen. Das Haus richtet hier auch eigene Turniere aus.</p>',
    detailsTitle: 'Zuständigkeiten',
    details: [
      { label: 'Eigentum', value: 'Stadt Gwynthor und Haus Draig' },
      { label: 'Betrieb', value: 'Örtliche Kämpfergilde' },
      { label: 'Aufsicht', value: 'Hochbund des Herion' },
    ],
    chartTitle: 'Wer entscheidet in der Arena?',
    chartIntro: 'Die Arenaleitung setzt die Kämpfe an. Auf dem Sand entscheiden die Schiedsrichter des Hochbundes.',
    trees: [...arenaOperations(), ...guildOversight()],
    footerNote: 'Offizielle Turniere tragen das Siegel des Hochbundes des Herion.',
  });
}

const rankDuties = {
  champion: ['Höchster Rang', 'Die Champions stehen gemeinsam an der Spitze des Stadtkaders. Verliert ein Champion im Rangduell, übernimmt der Herausforderer den Titel.'],
  gildenkaempfer: ['Regulärer Kader', 'Gildenkämpfer vertreten die Stadt bei Heim- und Auswärtskämpfen. Sie dürfen einen der Champions zum Rangduell fordern.'],
  rekrut: ['Einstieg', 'Die Rekruten üben mit den Waffen der Gilde, lernen die Regeln und bereiten sich auf ihre Prüfung zum Gildenkämpfer vor.']
};

function rankLevel({ id, title, capacity, members }) {
  const [label, duty] = rankDuties[id];
  const count = `${members.length} Aktive · ${capacity - members.length} Plätze frei`;
  const card = office(id, title, count, duty, guildArt(`kader-${id}`));
  return level(label, [{
    ...card, details: members.map(member => ({ label: member.name, value: member.weapon }))
  }]);
}

function localRanks() {
  return { id: 'stadtraenge', label: 'Ränge in Gwynthor', levels: GUILD_RANKS.map(rankLevel) };
}

function competitionRoles() {
  return { id: 'kampffarben', label: 'Rangduell', levels: [
    level('Zwei Rollen für die Dauer des Rangduells', [
      office('aufsteiger', 'Aufsteiger', 'Herausforderer',
        'Ein Gildenkämpfer fordert einen Champion heraus. Gewinnt er, übernimmt er dessen Rang.', guildArt('kader-gildenkaempfer')),
      office('verteidiger', 'Verteidiger', 'Ranginhaber',
        'Der Champion verteidigt seinen Platz. Verliert er, kehrt er zu den Gildenkämpfern zurück.', guildArt('kader-champion')),
    ]),
  ] };
}

function competitionsBeyondGwynthor() {
  return { id: 'meisterschaften', label: 'Überregionale Titel', levels: [
    level('Nationale Meisterschaft', [
      office('landestitel', 'Landesgilde von Cenyr', 'Landeschampion und Herions Champion',
        'Die Landesgilde vergibt diese Titel bei ihren Meisterschaften. Zum Saisonende wählt sie die Kämpfer aus, die Cenyr auf dem Kontinent vertreten.'),
    ]),
    separateLevel('Kontinentaler Wettbewerb', [
      office('siegerliga', 'Siegerliga', 'Jährlich',
        'Die besten Kämpfer der Landesgilden treten als Vertreter ihrer Länder gegen die übrigen Auswahlen des Kontinents an.'),
    ]),
    separateLevel('Weltweiter Wettbewerb', [
      office('weltmeisterschaft', 'Weltmeisterschaft', 'Alle vier Jahre',
        'Unter dem Banner des Hochbundes treffen die besten Kämpfer aller Kontinente aufeinander. Der Sieger trägt den Titel „Champion der Welt“.'),
    ]),
  ] };
}

export function buildGuildRanksPage() {
  return hierarchyPage('gwynthor-gilde-raenge', 'Ränge der Kämpfergilde', {
    title: 'Gwynthors Stadtkader', subtitle: 'Rangordnung der Kämpfer', sideImage: './assets/gwynthor-arena/scenes/kampfflaeche.png',
    motto: TEAM_NAME,
    description: '<p>Wer in die Arena von Gwynthor aufgenommen wird, beginnt als Rekrut. Die Gilde prüft, wer bereit für die Ligakämpfe ist. Über den Aufstieg zum Champion entscheidet das Rangduell.</p>',
    detailsTitle: 'Aktive nach Rang',
    details: GUILD_RANKS.map(({ title, members }) => ({
      label: title, value: members.map(member => member.name).join(', ')
    })),
    chartTitle: 'Die drei Ränge der Arena',
    chartIntro: 'Unter „Details“ stehen die Kämpfer jedes Rangs und ihre bevorzugten Waffen.',
    trees: [localRanks(), competitionRoles(), competitionsBeyondGwynthor()],
    footerNote: 'Aufsteiger und Verteidiger bezeichnen die Rollen im Rangduell. Titel der Landesgilde und internationale Wettbewerbe stehen außerhalb der örtlichen Rangfolge.',
  });
}
