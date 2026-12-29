import { element } from './directory-elements.mjs?v=20261229';

export function seal(src, label = '') {
  if (!src) {
    const symbol = element('span', 'settlement-symbol');
    symbol.setAttribute('aria-hidden', 'true');
    return symbol;
  }
  const image = element('img', 'settlement-seal');
  image.src = src;
  image.alt = label;
  image.loading = 'lazy';
  return image;
}

export function rulerSeal(ruler) {
  if (!ruler.coRulers?.length) return seal(ruler.crest);
  const pair = element('span', 'settlement-seals');
  for (const coRuler of ruler.coRulers) pair.append(seal(coRuler.crest, coRuler.house));
  return pair;
}

function areaCaption(area) {
  const { ruler, own, internal, center, title } = area;
  if (own) return ['Eigendomäne', center].filter(Boolean).join(' · ');
  if (internal) return center || area.path.at(-1)?.center || title;
  return ruler.name || title;
}

function treeNode(area, interactive = true) {
  const node = element(interactive ? 'button' : 'div', 'settlement-node');
  const { ruler } = area;
  if (interactive) {
    node.type = 'button';
    node.dataset.domain = area.id;
    node.dataset.action = 'filter-domain';
    node.setAttribute('aria-pressed', 'false');
    node.title = 'Orte filtern · ' + area.title;
  }
  const copy = element('span', 'settlement-node-copy');
  const caption = areaCaption(area);
  const title = ruler.house || area.title;
  if (ruler.rank && ruler.rank !== title) copy.append(element('span', 'settlement-rank', ruler.rank));
  copy.append(element('strong', '', title));
  if (caption !== title) copy.append(element('span', 'settlement-location', caption));
  node.append(rulerSeal(ruler), copy);
  return node;
}

// Link-only subdivisions have their own registers. A navigation link must
// never inflate the number of local places or appear as a second place card.
export function renderSubterritories(links, ruler) {
  const section = element('section', 'settlement-subterritories');
  const top = element('div', 'settlement-apex');
  top.append(treeNode({ title: ruler.name, ruler: { ...ruler, rank: ruler.type } }, false));
  section.append(top, links);
  return section;
}

function branch(label, children) {
  const group = element('div', 'settlement-branch');
  group.append(element('span', 'settlement-branch-label', label));
  for (const child of children) group.append(treeNode(child));
  return group;
}

// A barony and its vassals stay in one branch even when an unrelated house
// shares their seat. Detached possessions do not acquire an invented parent.
export function renderSettlementTree({ root, areas }) {
  const tree = element('nav', 'settlement-tree');
  tree.setAttribute('aria-label', 'Orte nach Herrschaft filtern');
  const apex = areas.find(area => area.own) || root;
  if (apex) {
    const top = element('div', 'settlement-apex');
    top.append(treeNode(apex, areas.includes(apex)));
    tree.append(top);
  }
  const groups = new Map();
  for (const area of areas) {
    if (area === apex) continue;
    const parent = area.path.at(-1);
    let label;
    if (area.internal) label = 'In der Eigendomäne' + (parent?.center ? ' · ' + parent.center : '');
    else if (!parent) label = 'Weitere Gebiete';
    else if (parent === root || parent === apex) label = /^Graf|^König|^Herzog|^Fürst|^Kaiser/.test(apex?.ruler.rank)
      ? 'Eigene Gebiete der Vasallen' : parent.title;
    else label = [parent.title, parent.ruler.house].filter(Boolean).join(' · ');
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(area);
  }
  const branches = element('div', 'settlement-branches');
  for (const [label, children] of groups) branches.append(branch(label, children));
  tree.append(branches);
  return tree;
}

export function mountSettlementFilters(root, select) {
  const tree = root.querySelector('.settlement-tree');
  if (tree && select) {
    tree.addEventListener('click', event => {
      const button = event.target.closest('[data-action="filter-domain"]');
      if (!button) return;
      select.value = select.value === button.dataset.domain ? '' : button.dataset.domain;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      // Reposition after the landmark panel has left the layout. The selected
      // territory and reset control stay in view even under the fixed masthead.
      select.focus({ preventScroll: true });
      requestAnimationFrame(() => root.scrollIntoView({ block: 'start', behavior: 'instant' }));
    });
  }
  return (query, group) => {
    if (tree) {
      tree.hidden = Boolean(query || group === 'poi' || group === 'site');
      tree.classList.toggle('has-selection', Boolean(group));
      for (const button of tree.querySelectorAll('button[data-domain]')) {
        button.setAttribute('aria-pressed', String(group === button.dataset.domain));
      }
    }
    for (const section of root.querySelectorAll('[data-directory-section]:not([hidden])')) {
      const count = section.querySelector('.directory-place-count');
      const matches = section.querySelectorAll('[data-directory-entry]:not([hidden])').length;
      if (count) count.textContent = matches + (matches === 1 ? ' Ort' : ' Orte');
      const disclosure = section.querySelector('.settlement-landmarks');
      if (disclosure && (query || group)) disclosure.open = true;
    }
  };
}
