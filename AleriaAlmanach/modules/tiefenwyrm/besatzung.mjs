import crew from '../group-adventures/source/idwals-schiffsmannschaft-2026-11-01.json' with { type: 'json' };
import { collectGroupRoster } from '../landing/group-landing-roster.js';

// The existing crew file owns the chart, including empty posts and the ship's cats.
// Scene assignments refer only to confirmed Almanach characters.
const chart = crew.entry.pages.find(page => page.hierarchyPage);
const roles = new Map(collectGroupRoster(crew.entry).map(member => [member.name, member.role]));
const actors = new Map([
  ['Idwal Draig', 'kJss0DGF1RLuVrrVCBQT'],
  ['Trevor Gwyvern', '0Sku8euk5jhlWebdsskI'],
  ['Cederic Chwedonol', '03d4RFlsrtZmobcmryW5'],
  ['Ifor Beryn', 'person--haus-beryn--ifor-beryn'],
  ['Sindre Brandstolz', 'tiefenwyrm--sindre-brandstolz'],
  ['Llewarch Tonnarth', 'Wrp54tDjahx8Re77rweq'],
  ['Cadell Ysgrif', 'person--haus-ysgrif--cadell-ysgrif'],
  ['Rhy Dyger', 'tiefenwyrm--rhy-dyger'],
  ['Cenric Scandyn', 'Dud4fyF7ds8veV555aq3'],
  ['Rhodri Aelmor', 'person--haus-aelmor--rhodri-aelmor'],
  ['Afan Gwyntog', 'person--haus-gwyntog--afan-gwyntog'],
  ['Talon Trydar', 'UGyqVN0iIIHlrLeQaMT6'],
  ['Caradog Tonnarth', 'person--haus-tonnarth--caradog-bastard-tonnarth'],
  ['Murdo Marlòn', 'tiefenwyrm--murdo-marlon'],
  ['Angus Lònan', 'tiefenwyrm--angus-lonan']
]);

export function crewHierarchyPage() {
  return { ...structuredClone(chart), commentThreadKey: 'mannschaft', enableComments: false };
}

export function sceneCast(names) {
  const sessionCastDetails = names.map(name => {
    const id = actors.get(name);
    const role = roles.get(name);
    if (!id || !role) throw Error(`Unklare Besetzung der Tiefenwyrm: ${name}`);
    return { schemaVersion: 1, id, role };
  });
  return { sessionCastDetails, sessionCast: sessionCastDetails.map(detail => detail.id) };
}

// Each assigned berth is also part of the capacity of its room.
export const quarters = [
  {
    room: 'idwals-kajuete', fixed: 1, residents: ['Idwal Draig'],
    note: 'Hier kann der Kapitän die Tür schließen, wenn ein Befehl für zwei Ohren bestimmt ist.'
  },
  {
    room: 'trevors-kammer', fixed: 1, residents: ['Trevor Gwyvern'],
    note: 'Die kleine Kammer liegt zwischen Kapitän und Wache. Wer Idwals Stellvertreter wecken muss, braucht nur einmal anzuklopfen.'
  },
  {
    room: 'wachkammer', fixed: 4, residents: ['Cederic Chwedonol', 'Ifor Beryn', 'Sindre Brandstolz', 'Llewarch Tonnarth'],
    note: 'Zweiter Maat, Steuermann, Bootsmann und Quartiermeister schlafen am Niedergang. Jede Koje hat ihren eigenen Vorhang.'
  },
  {
    room: 'bordwache', fixed: 8, residents: ['Rhodri Aelmor', 'Afan Gwyntog', 'Talon Trydar'],
    note: 'Die vordere Wache teilt sich das Quartier mit den Kämpfern. Für die Ablösung führt der kürzeste Weg direkt hinauf zur Waffenkammer.'
  },
  {
    room: 'logis', fixed: 36, extra: 10,
    residents: ['Cadell Ysgrif', 'Caradog Tonnarth', 'Rhy Dyger', 'Cenric Scandyn', 'Murdo Marlòn', 'Angus Lònan'],
    note: 'Schiffsmeier, Schreiber, Barde, Ausguck, Koch und Proviantmeister schlafen bei den Seeleuten, Handwerkern, Pagen und Schiffsjungen. Kommt Verstärkung an Bord, hängen über den hochgeklappten Tischen je fünf Hängematten an Backbord und Steuerbord.'
  }
];
