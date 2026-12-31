import { escapeHtml } from '../shared/country-workbench/render.mjs';
import { readFormation } from './draft-format.mjs';
import { branches, descendants } from './formation-layout.mjs';
import { badgePath, createDraft, newId, postBadge, postNames, roleOf } from './formation.mjs';

// The classic editor bounds these lists in sanitizeHierarchyData. Never silently lose a post on import.
const maxTrees = 12;
const maxLevels = 32;
const maxCards = 12;
const image = path => path ? '../' + path : '';
const detail = (label, value) => ({ icon: '', label, value });

function card(post, role, labels) {
  const details = [detail('Posten', labels.get(post.id))];
  if (post.parentId) details.push(detail('Unterstellt', labels.get(post.parentId)));
  if (role.rank) details.push(detail('Rang', role.rank));
  if (role.requirements) details.push(detail('Voraussetzungen', role.requirements));
  return {
    portrait: image(post.person?.portrait),
    title: role.title, subtitle: post.person?.name || 'VAKANT',
    text: escapeHtml(role.description).replace(/\r?\n/g, '<br>'), details
  };
}

function hierarchyTrees(formation) {
  const labels = postNames(formation);
  const roles = new Map(formation.roles.map(role => [role.id, role]));
  const divisions = [...new Set(formation.roles.map(role => role.division || 'Allgemein'))];
  const trees = new Map();
  const depths = new Map();
  // Traverse every branch, including those folded on the workshop canvas.
  for (const post of descendants(branches(formation.posts), '')) {
    const role = roles.get(post.roleId);
    const division = role.division || 'Allgemein';
    if (!trees.has(division)) {
      if (trees.size >= maxTrees) throw Error(`Der Almanach unterstützt höchstens ${maxTrees} Bereiche pro Hierarchieseite. Bitte Bereiche zusammenlegen.`);
      trees.set(division, { id: 'bereich-' + (trees.size + 1), parentTreeId: '', label: division, levels: [] });
    }
    const depth = post.parentId ? depths.get(post.parentId) + 1 : 1;
    depths.set(post.id, depth);
    const levels = trees.get(division).levels;
    const label = `Ebene ${depth}`;
    let level = levels.at(-1);
    if (!level || level.label !== label || level.nodes.length >= maxCards) {
      if (levels.length >= maxLevels) throw Error(`„${division}“ braucht mehr als ${maxLevels} Reihen mit je bis zu ${maxCards} Posten. Bitte diesen Bereich vor dem Export teilen.`);
      level = { label, nodes: [] };
      levels.push(level);
    }
    level.nodes.push(card(post, role, labels));
  }
  return divisions.filter(name => trees.has(name)).map(name => trees.get(name));
}

export function buildAlmanachModule(input) {
  const formation = readFormation(input.id ? input : createDraft(input));
  if (!formation.posts.length) throw Error('Bitte vor dem Export mindestens einen Posten anlegen.');
  const trees = hierarchyTrees(formation);
  const { name, posts } = formation;
  const occupied = posts.filter(post => post.person).length;
  const lead = posts.find(post => !post.parentId);
  const symbol = image(postBadge(lead, roleOf(formation, lead)) || badgePath('command'));
  const sideImage = image(lead.person?.portrait);
  const hierarchy = {
    layoutMode: 'vertical', treeDisplayMode: 'tabs', cardFontScale: 92, portraitScale: 100, chartScale: 83,
    eyebrow: 'Truppen und Mannschaften', organizationTitle: name, centerLabel: 'Befehlskette',
    subtitle: `${occupied} von ${posts.length} Posten besetzt`, motto: 'Dienstplan', emblem: symbol, sideImage,
    description: 'Die Karten zeigen besetzte und freie Stellen. In den Details jeder Karte steht die direkte Unterstellung.',
    detailsTitle: 'Stellenplan',
    details: [detail('Posten', String(posts.length)), detail('Besetzt', String(occupied)), detail('Vakant', String(posts.length - occupied))],
    chartTitle: 'Aufbau und Ränge', chartIntro: 'Die Ebenen zählen von der obersten Führung aus über alle Bereiche hinweg.',
    trees, levels: trees[0].levels, quote: '', quoteLabel: 'Wahrspruch', footerNote: '',
    backLabel: 'Zurück zur Übersicht', printLabel: 'Akte drucken'
  };
  // Only workshop IDs receive the stable export prefix. Never use an existing ship or group ID.
  const sourceId = /^id-[0-9-]{1,60}$/.test(formation.id) ? formation.id : newId();
  return {
    type: 'aleria-module', version: 2,
    section: { tab: 'Gruppen', key: 'Truppen und Mannschaften', path: ['Truppen und Mannschaften'], desc: '' },
    entry: {
      schemaVersion: 1, id: 'truppe-' + sourceId, title: name, subtitle: hierarchy.subtitle,
      type: 'Hierarchie', category: 'Truppen und Mannschaften', symbol, image: sideImage || symbol,
      moduleWidth: 100, moduleHeight: 100, multipage: true, appendCommentsPage: false, enablePageComments: false,
      pages: [{ schemaVersion: 1, hierarchyPage: true, pageTitle: name, commentThreadKey: 'hierarchie',
        image: sideImage || symbol, enableComments: false, hierarchy }]
    }
  };
}
