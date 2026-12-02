import { cardRectangle, cardStepForAxis, FAMILY_CHART_CARD_GAP, rectanglesOverlap, shiftNodeAlongCrossAxis } from './family-chart-collision-geometry.js';

const idOf = node => node.data?.id;
const kindOf = node => node.data?.data?.nodeKind;
const parentsOf = node => node.data?.rels?.parents || [];
const childrenOf = node => node.data?.rels?.children || [];
const hasOnlyChild = (node, id) => childrenOf(node).length === 1 && childrenOf(node)[0] === id;

/** Align a self-contained founding block over its first documented branches. */
export function alignFamilyChartSerialOrigin({ tree, family, orientation = 'vertical' }) {
  const axis = orientation === 'horizontal' ? 'y' : 'x';
  const nodes = (tree?.data || []).filter(node => Number.isFinite(node.x) && Number.isFinite(node.y));
  const cardsById = new Map(nodes.filter(node => !node.spouse).map(node => [idOf(node), node]));
  const crest = nodes.find(node => kindOf(node) === 'house-crest');
  if (!crest || childrenOf(crest).length !== 1) return;
  if (family?.lineage?.founderPartnershipId && crest.data.data.aleria?.sourcePartnershipId !== family.lineage.founderPartnershipId) return;
  const jump = cardsById.get(childrenOf(crest)[0]);
  if (!jump || !['time-jump', 'time-gap'].includes(kindOf(jump))
      || parentsOf(jump).length !== 1 || parentsOf(jump)[0] !== idOf(crest)) return;
  const jumpId = jump.data.data.aleria?.timeJumpId;
  if (family?.timeJumps?.some(entry => entry.id === jumpId && entry.sharedParentPartnershipIds?.length)) return;

  const founderIds = parentsOf(crest);
  const founders = nodes.filter(node => founderIds.includes(idOf(node)));
  if (founders.length !== 2 || new Set(founders.map(idOf)).size !== 2
      || founders.some((node, index) => parentsOf(node).length || !hasOnlyChild(node, idOf(crest))
        || node.data.rels.spouses?.length !== 1 || node.data.rels.spouses[0] !== idOf(founders[1 - index]))) return;
  const children = childrenOf(jump).map(id => cardsById.get(id));
  if (children.length < 2 || children.some(node => !node || kindOf(node) !== 'person')) return;

  const childPositions = children.map(node => node[axis]);
  const center = (Math.min(...childPositions) + Math.max(...childPositions)) / 2;
  const founderCenter = (founders[0][axis] + founders[1][axis]) / 2;
  if (Math.max(Math.abs(jump[axis] - center), Math.abs(crest[axis] - jump[axis]), Math.abs(founderCenter - crest[axis]))
      < cardStepForAxis(axis) / 2) return;
  const moves = new Map([
    ...founders.map(node => [node, center - founderCenter]),
    [crest, center - crest[axis]],
    [jump, center - jump[axis]]
  ]);
  const stationary = nodes.filter(node => !moves.has(node)).map(node => cardRectangle(node));
  for (const [node, delta] of moves) {
    const newBounds = cardRectangle(node, axis, delta);
    if (stationary.some(bounds => rectanglesOverlap(newBounds, bounds, FAMILY_CHART_CARD_GAP))) return;
  }
  for (const [node, delta] of moves) shiftNodeAlongCrossAxis(node, axis, delta);
}
