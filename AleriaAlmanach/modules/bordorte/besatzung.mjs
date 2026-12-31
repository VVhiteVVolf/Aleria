import lynne from '../group-adventures/source/lynnes-schiffsmannschaft-2026-11-01.json' with { type: 'json' };
import rhydian from '../group-adventures/source/rhydians-schiffsmannschaft-2026-11-01.json' with { type: 'json' };
import { collectGroupRoster } from '../landing/group-landing-roster.js';
import { ARIAN_SHIP_PAGE } from './arians-mannschaft.mjs';

// A family-tree ID alone does not identify a selectable Almanach character.
const characters = new Map([
  ['Arian Saethwyr', 'bFUmD1snc4TSIGLRPuSx'],
  ['Nerys Macrell', 'person--haus-macrell--nerys-macrell']
]);
const shipAnimals = new Set(['Nuppi', 'Sir Schmusefuß', 'Bootsmops', 'Admiral Krümel']);

function arthCrewPage(source) {
  const page = structuredClone(source.entry.pages.find(item => item.hierarchyPage));
  // The Cwingod inventory records this local copy of the exact linked portrait.
  for (const tree of page.hierarchy.trees) for (const level of tree.levels) for (const node of level.nodes) {
    if (node.portrait === 'https://i.imgur.com/OeayK8h.jpeg') {
      node.portrait = '/Stammbäume/assets/images/portraits/haus-cwingod/updated-2026-10-08/arianrhod-cwingod.jpg';
    }
  }
  return page;
}

const crewPages = new Map([
  ['leere-flasche', () => arthCrewPage(lynne)],
  ['seebaer', () => arthCrewPage(rhydian)],
  ['arians-schiff', () => structuredClone(ARIAN_SHIP_PAGE)]
]);

export function crewOf(id) {
  const buildPage = crewPages.get(id);
  if (!buildPage) throw Error(`Unbekannte Schiffsbesatzung: ${id}`);
  const hierarchyPage = { ...buildPage(), commentThreadKey: 'mannschaft', enableComments: false };
  const members = collectGroupRoster({ pages: [hierarchyPage] })
    .filter(member => !shipAnimals.has(member.name))
    .map(({ name, role, portrait }) => ({ name, role, portrait, characterId: characters.get(name) || '' }));
  return { hierarchyPage, members };
}
