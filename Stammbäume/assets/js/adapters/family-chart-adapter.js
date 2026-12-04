import {
  DEFAULT_RELATIONSHIP_COLORS,
  getFamilyRole
} from '../config/family-colors.js';
import { PORTRAIT_PLACEHOLDERS, resolvePortraitSource } from '../config/portrait-placeholders.js';
import { EXTINCT_LINE_FRAME, getCrestFrame, getPersonCardFrame, TIME_JUMP_FRAME } from '../config/chart-frames.js';
import { getPersonLineageRole } from '../config/person-lineage.js';
import {
  resolveAnchorGenerationDepth,
  resolveFamilyGenerationDepths
} from '../domain/family-generation-depth.js';
import { normalizeFamily } from '../domain/family-schema.js';
import { formatLifeLine } from '../domain/person-presentation.js';
import { earliestKnownBirthYear, latestKnownPersonYear } from '../domain/time-boundaries.js';
import {
  createFamilyChartCardHtml,
  FAMILY_CHART_CARD_LAYOUT
} from './family-chart-card-renderer.js';
import {
  createFamilyChartCyclePlan,
  detachFamilyChartParentLinks
} from './family-chart-cycle-router.js';
import { resolveFamilyChartViewDepths } from './family-chart-depth.js';
import { completeFamilyChartView, createFamilyChartOverview } from './family-chart-overview-policy.js';
import {
  createFamilyChartDescendantAlignmentPlan
} from './family-chart-descendant-alignment.js';
import { createFamilyChartLinkRenderer } from './family-chart-link-renderer.js';
import { createFamilyChartRelationshipFocus } from './family-chart-relationship-focus.js';
import { createFamilyChartCardImageLoader } from './family-chart-card-images.js';
import { locateFamilyChartPerson } from './family-chart-person-location.js';
import { changeFamilyChartZoom, fitFamilyChartViewport } from './family-chart-zoom.js';
import { createFamilyChartHouseOffshootRenderer } from './family-chart-house-offshoot-renderer.js';
import { applyFamilyChartLayoutPipeline } from './family-chart-layout-pipeline.js';
import {
  createFamilyChartPartnerAlignmentPlan
} from './family-chart-partner-alignment.js';
import {
  createFamilyChartAlignedParentageGroupPlan,
  createFamilyChartParentageGroupStyle,
  createFamilyChartParentageGroupPlan
} from './family-chart-parentage-group.js';
import { createFamilyChartPersonAppearancePlan } from './family-chart-person-appearance-router.js';
import { createFamilyChartAppearanceLayout } from './family-chart-appearance-layout.js';
import { anchorParentageAtMarriage, applyUnpartneredParentLayoutPairs } from './family-chart-parentage-layout.js';
import { completeFamilyChartPartnerTraversal } from './family-chart-partner-traversal.js';
import {
  insertTimeJumpAsSerialBarrier,
  resolveFamilyChartSerialPredecessorId
} from './family-chart-time-jump-router.js';

const ADAPTER_ID = 'family-chart';
const LIBRARY_VERSION = '0.9.0';
const CHART_TRANSITION_MS = 260;
const PARENTAGE_PRIORITY = Object.freeze({
  biological: 0,
  adoptive: 1,
  magical: 2,
  claimed: 3,
  foster: 4,
  step: 5
});

const CERTAINTY_PRIORITY = Object.freeze({
  confirmed: 0,
  probable: 1,
  rumored: 2,
  disputed: 3,
  unknown: 4
});

const CHART_PRIMARY_PARENTAGE_EXTENSION = 'chartPrimaryParentage';

const ROLE_LINE_COLORS = Object.freeze({
  bastard: '#62615e',
  affair: '#704485',
  forced: '#c7a974',
  ward: '#2f75a8',
  'ward-away': '#7eb4d7'
});

export function isPortraitCardEvent(event) {
  return Boolean(event?.target?.closest?.('.aleria-person-card__portrait-action'));
}

export function isPersonCrestCardEvent(event) {
  return Boolean(event?.target?.closest?.('.aleria-person-card__crest-link'));
}

function addUnique(target, value) {
  if (value && !target.includes(value)) target.push(value);
}

function createChartHouseIndex(family, options) {
  const referencedHouseIds = new Set([
    ...family.persons.map(person => person.houseId),
    ...family.cadetBranches.map(branch => branch.houseId),
    family.lineage?.houseId,
    family.lineage?.originHouse?.houseId
  ].filter(Boolean));
  const localHouseById = new Map(family.houses.map(house => [house.id, house]));

  return new Map([...referencedHouseIds].map(houseId => {
    const localHouse = localHouseById.get(houseId);
    const registeredHouse = localHouse?.name && localHouse?.emblem
      ? null
      : options.resolveHouse?.(houseId);
    const emblem = localHouse?.emblem
      || registeredHouse?.emblem
      || options.resolveHouseEmblem?.(houseId)
      || '';
    return [houseId, {
      ...(registeredHouse || {}),
      ...(localHouse || {}),
      id: houseId,
      name: localHouse?.name || registeredHouse?.name || '',
      emblem
    }];
  }));
}

function removeValue(target, value) {
  const index = target.indexOf(value);
  if (index >= 0) target.splice(index, 1);
}

function pairKey(firstId, secondId) {
  return [firstId, secondId].sort().join('\u001f');
}

function layoutGender(person, diagnostics) {
  if (person.sex === 'male') return 'M';
  if (person.sex === 'female') return 'F';
  diagnostics.push(Object.freeze({
    severity: 'info',
    code: 'LAYOUT_GENDER_FALLBACK',
    message: 'Family Chart benötigt für das Layout M oder F; unbekannt bleibt im Aleria-Modell erhalten.',
    details: Object.freeze({ personId: person.id, sex: person.sex })
  }));
  return 'F';
}

function selectPrimaryParentage(parentages, person) {
  const preferredType = person?.familyRole === 'ward' ? 'foster' : '';
  return [...parentages].sort((first, second) => (
    (first.extensions?.[CHART_PRIMARY_PARENTAGE_EXTENSION] === true ? -1 : 0)
      - (second.extensions?.[CHART_PRIMARY_PARENTAGE_EXTENSION] === true ? -1 : 0)
    ||
    (first.type === preferredType ? -1 : 0) - (second.type === preferredType ? -1 : 0)
    ||
    (PARENTAGE_PRIORITY[first.type] ?? 99) - (PARENTAGE_PRIORITY[second.type] ?? 99)
    || (CERTAINTY_PRIORITY[first.certainty] ?? 99) - (CERTAINTY_PRIORITY[second.certainty] ?? 99)
  ))[0];
}

function createChartPerson(person, house, diagnostics, legitimacy = 'unknown') {
  const role = getFamilyRole(person.familyRole);
  const lineageRole = getPersonLineageRole(person.lineageRole);
  const frame = getPersonCardFrame(role.id, lineageRole.id, legitimacy, person.extensions.cardFrameId || '');
  const cardHouseName = person.extensions.cardHouseName || house?.name || '';
  const cardHouseEmblem = person.extensions.cardHouseEmblem || house?.emblem || '';
  // Bastarde dürfen das Hauswappen nicht führen und tragen das neutrale Siegel –
  // außer sie wurden nachträglich legitimiert, dann gilt das Hauswappen wieder.
  const crest = role.id === 'bastard' && legitimacy !== 'legitimized'
    ? PORTRAIT_PLACEHOLDERS.crest
    : (cardHouseEmblem || PORTRAIT_PLACEHOLDERS.crest);
  return {
    id: person.id,
    data: {
      gender: layoutGender(person, diagnostics),
      name: person.name,
      title: person.title,
      house: cardHouseName,
      life: formatLifeLine(person),
      portrait: resolvePortraitSource(person),
      crest,
      framePalette: frame.palette,
      frameVariant: frame.variant,
      role: role.id,
      roleLabel: role.label,
      legitimacy,
      lineageRole: lineageRole.id,
      lineageRoleLabel: lineageRole.label,
      nodeKind: 'person',
      aleria: {
        personId: person.id,
        sex: person.sex,
        status: person.status,
        familyRole: person.familyRole,
        legitimacy,
        virtualType: ''
      }
    },
    rels: { parents: [], spouses: [], children: [] }
  };
}

function createChartPersonAppearance(sourceNode, appearance) {
  return {
    id: appearance.id,
    data: {
      ...sourceNode.data,
      nodeKind: 'person-appearance',
      aleria: {
        ...sourceNode.data.aleria,
        personId: appearance.personId,
        chartAppearanceId: appearance.id,
        chartAppearanceRole: appearance.role,
        sourcePartnershipId: appearance.partnershipId
      }
    },
    rels: { parents: [], spouses: [], children: [] }
  };
}

function createVirtualNode({
  id,
  name,
  title = '',
  house = '',
  portrait = '',
  nodeKind,
  targetFamilyId = '',
  cadetBranchId = '',
  lineageOriginId = '',
  timeJumpId = '',
  sourcePartnershipId = '',
  crestFrame = '',
  emblemScale = 0.86,
  frameScale = 1,
  frameAsset = '',
  fromYear = '',
  toYear = ''
}) {
  return {
    id,
    data: {
      gender: 'F',
      name,
      title,
      house,
      life: '',
      portrait,
      crestFrameAsset: crestFrame ? getCrestFrame(crestFrame).asset : '',
      emblemScale,
      frameScale,
      frameAsset,
      fromYear,
      toYear,
      role: 'core',
      roleLabel: '',
      nodeKind,
      aleria: {
        personId: '',
        virtualType: nodeKind,
        targetFamilyId,
        cadetBranchId,
        lineageOriginId,
        timeJumpId,
        sourcePartnershipId
      }
    },
    rels: { parents: [], spouses: [], children: [] }
  };
}

function createTimeJumpLayoutStage(nodeId) {
  return createVirtualNode({
    id: `${nodeId}--layout-stage`,
    name: '',
    nodeKind: 'time-jump-stage'
  });
}

function relationColor(family, relationType, fallback = '#8e2724') {
  return family.presentation.relationshipColors[relationType]
    || DEFAULT_RELATIONSHIP_COLORS[relationType]
    || fallback;
}

function applyLineageStructure({ family, chartById, selectedParentageByChild, parentageLines, houseById, personById }) {
  const partnershipId = family.lineage.founderPartnershipId;
  if (!partnershipId) return;
  const partnership = family.partnerships.find(item => item.id === partnershipId);
  if (!partnership) return;
  const founderIds = partnership.participantIds.filter(personId => chartById.has(personId)).slice(0, 2);
  if (!founderIds.length) return;
  const configuredCrestParentId = typeof family.extensions?.chartLineageCrestParentPersonId === 'string'
    ? family.extensions.chartLineageCrestParentPersonId.trim()
    : '';
  const crestParentIds = configuredCrestParentId && founderIds.includes(configuredCrestParentId)
    ? [configuredCrestParentId]
    : founderIds;
  const descendants = [...selectedParentageByChild.entries()]
    .filter(([, parentage]) => parentage.partnershipId === partnershipId)
    .map(([childId]) => childId)
    .filter(childId => chartById.has(childId));

  const house = houseById.get(family.lineage.houseId) || family.houses[0];
  const crestId = `__lineage-crest-${family.document.id}`;
  const crest = createVirtualNode({
    id: crestId,
    name: house?.name || family.document.title,
    title: family.lineage.crestSubtitle,
    portrait: house?.emblem || family.document.emblem || PORTRAIT_PLACEHOLDERS.crest,
    nodeKind: 'house-crest',
    sourcePartnershipId: partnershipId,
    crestFrame: family.lineage.crestFrame,
    emblemScale: family.lineage.crestEmblemScale,
    frameScale: family.lineage.crestFrameScale
  });
  // Manche Kadettenlinien besitzen einen eindeutig benannten Stammvater. In
  // diesem Opt-in-Fall trägt ausschließlich seine Karte die senkrechte
  // Wappenachse; die Gründerpartnerschaft selbst bleibt unverändert bestehen.
  crest.rels.parents = [...crestParentIds];
  crestParentIds.forEach(founderId => addUnique(chartById.get(founderId).rels.children, crestId));
  chartById.set(crestId, crest);
  parentageLines.set(crestId, {
    type: 'foundation',
    color: '#b88b37',
    dashed: false
  });

  descendants.forEach(childId => {
    const child = chartById.get(childId);
    founderIds.forEach(founderId => {
      removeValue(chartById.get(founderId).rels.children, childId);
      removeValue(child.rels.parents, founderId);
    });
  });

  if (family.lineage.timeGap.enabled) {
    const gap = family.lineage.timeGap;
    const gapId = `__lineage-gap-${family.document.id}`;
    const gapLabel = gap.label || (gap.years ? `${gap.years} Jahre später` : 'Die Linie setzt sich fort');
    const gapNode = createVirtualNode({
      id: gapId,
      name: gapLabel,
      title: gap.years ? `${gap.years} Jahre ohne lückenlose Überlieferung` : '',
      nodeKind: 'time-gap',
      sourcePartnershipId: partnershipId,
      frameAsset: TIME_JUMP_FRAME.asset,
      fromYear: gap.fromYear || latestKnownPersonYear(founderIds, personById),
      toYear: gap.toYear || earliestKnownBirthYear(descendants, personById)
    });
    gapNode.rels.parents = [crestId];
    gapNode.rels.children = [...descendants];
    crest.rels.children = [gapId];
    descendants.forEach(childId => {
      chartById.get(childId).rels.parents = [gapId];
      parentageLines.set(childId, {
        type: 'claimed',
        color: relationColor(family, 'claimed'),
        dashed: true
      });
    });
    chartById.set(gapId, gapNode);
    parentageLines.set(gapId, {
      type: 'time-gap',
      color: relationColor(family, 'claimed'),
      dashed: true
    });
  } else {
    crest.rels.children = [...descendants];
    descendants.forEach(childId => {
      chartById.get(childId).rels.parents = [crestId];
      parentageLines.set(childId, {
        type: 'claimed',
        color: relationColor(family, 'claimed'),
        dashed: true
      });
    });
  }
}

function createHouseLinkNode(branch, house) {
  return createVirtualNode({
    id: `__cadet-${branch.id}`,
    name: branch.name,
    title: branch.subtitle || (branch.linkType === 'married-away'
      ? 'Wegverheiratete Linie'
      : branch.linkType === 'linked-line'
        ? 'Fortgeführte Nebenlinie'
      : branch.linkType === 'ward-away'
        ? 'Als Mündel vermittelt'
        : branch.founded ? `Gegründet ${branch.founded}` : ''),
    house: house?.name || branch.name,
    portrait: branch.emblem || house?.emblem || PORTRAIT_PLACEHOLDERS.crest,
    nodeKind: 'cadet-house',
    targetFamilyId: branch.targetFamilyId,
    cadetBranchId: branch.id,
    crestFrame: branch.crestFrame,
    emblemScale: branch.emblemScale,
    frameScale: branch.frameScale
  });
}

function applyCadetBranches({
  family,
  chartById,
  parentageLines,
  houseById,
  appearancePlan,
  extraParentageLines
}) {
  family.cadetBranches.forEach(branch => {
    if (branch.linkType === 'migration-offshoot') return;
    const partnership = family.partnerships.find(item => item.id === branch.parentPartnershipId);
    const parentIds = partnership
      ? partnership.participantIds
        // Bei einer ausdrücklich gespiegelten, kinderlosen Paaransicht gehört
        // ein endender Hausknoten an genau diese Herkunftsstelle. Der normale
        // Wegverheiratet-Knoten bleibt dadurch paargebunden, ohne die fortführende
        // Kinderlinie oder einen Sonderrenderer zu benutzen.
        .map(personId => appearancePlan.resolvePartnerMirrorId(personId, partnership.id))
        .filter(personId => chartById.has(personId))
        .slice(0, 2)
      : branch.parentPersonId && chartById.has(branch.parentPersonId)
        ? [branch.parentPersonId]
        : [];
    if (!parentIds.length) return;
    if (branch.linkType === 'line-extinct') {
      const endNodeId = `__line-end-${branch.id}`;
      const endNode = createVirtualNode({
        id: endNodeId,
        name: branch.name || 'Ausgestorben',
        title: branch.subtitle,
        nodeKind: 'line-end',
        cadetBranchId: branch.id,
        frameAsset: EXTINCT_LINE_FRAME.asset
      });
      endNode.rels.parents = [...parentIds];
      parentIds.forEach(parentId => addUnique(chartById.get(parentId).rels.children, endNodeId));
      chartById.set(endNodeId, endNode);
      parentageLines.set(endNodeId, {
        type: 'line-extinct',
        color: '#5b544c',
        dashed: false
      });
      return;
    }
    const house = houseById.get(branch.houseId);
    const node = createHouseLinkNode(branch, house);
    const nodeId = node.id;
    const usesNativeSpousePair = parentIds.length === 2
      && chartById.get(parentIds[0])?.rels?.spouses?.includes(parentIds[1])
      && chartById.get(parentIds[1])?.rels?.spouses?.includes(parentIds[0]);
    // Family Chart duplicates a child node when it receives two parents that
    // are intentionally connected by an extra line instead of its native
    // spouse graph (for example related fiancés). Keep both semantic anchors
    // for Aleria's straight pair route, but give the layout library only one
    // structural parent so exactly one crest card is created.
    const layoutParentIds = parentIds.length === 2 && !usesNativeSpousePair
      ? [parentIds[0]]
      : parentIds;
    const lineMetadata = {
      type: branch.linkType === 'ward-away' ? 'ward-away' : 'cadet-house',
      color: branch.linkType === 'ward-away' ? ROLE_LINE_COLORS['ward-away'] : '#b88b37',
      dashed: branch.linkType === 'ward-away',
      // Paargebundene Hausverknotungen werden nach dem Layout aus den
      // aktuellen Kartenpositionen neu aufgebaut. Zusammen mit der
      // Hausknoten-Ausrichtung entsteht damit immer eine senkrechte Leitung
      // aus der Mitte beider Partner statt einer Eck- oder Zickzackroute.
      hidden: parentIds.length === 2
        && branch.linkType !== 'line-extinct'
    };
    node.data.aleria.relationshipParentIds = [...parentIds];
    node.rels.parents = [...layoutParentIds];
    layoutParentIds.forEach(parentId => addUnique(chartById.get(parentId).rels.children, nodeId));
    const continuationChildIds = (branch.childIds || [])
      .filter(childId => chartById.has(childId));
    continuationChildIds.forEach(childId => {
      const child = chartById.get(childId);
      [...child.rels.parents].forEach(parentId => {
        if (chartById.has(parentId)) removeValue(chartById.get(parentId).rels.children, childId);
      });
      child.rels.parents = [nodeId];
      addUnique(node.rels.children, childId);
      const inheritedLine = parentageLines.get(childId);
      parentageLines.set(childId, {
        type: inheritedLine?.type || 'biological',
        color: inheritedLine?.color || relationColor(family, 'biological'),
        dashed: inheritedLine?.dashed === true,
        hidden: false
      });
    });
    chartById.set(nodeId, node);
    parentageLines.set(nodeId, lineMetadata);
    if (lineMetadata.hidden) {
      extraParentageLines.push(Object.freeze({
        kind: 'parentage',
        parentIds: Object.freeze([...parentIds]),
        childId: nodeId,
        type: lineMetadata.type,
        color: lineMetadata.color,
        dashed: lineMetadata.dashed
      }));
    }
  });
}

function createHouseOffshoots({ family, chartById, houseById }) {
  return family.cadetBranches
    .filter(branch => (
      branch.linkType === 'migration-offshoot'
      && branch.parentPersonId
      && chartById.has(branch.parentPersonId)
    ))
    .map(branch => {
      const house = houseById.get(branch.houseId);
      return Object.freeze({
        id: `__house-offshoot-${branch.id}`,
        branchId: branch.id,
        anchorPersonId: branch.parentPersonId,
        targetFamilyId: branch.targetFamilyId,
        name: branch.name,
        subtitle: branch.subtitle || 'Ausgewanderte Hauslinie',
        nodeKind: 'house-offshoot',
        emblem: branch.emblem || house?.emblem || PORTRAIT_PLACEHOLDERS.crest,
        crestFrameAsset: getCrestFrame(branch.crestFrame).asset,
        emblemScale: branch.emblemScale,
        frameScale: branch.frameScale,
        preferredSide: branch.extensions?.offshootSide === 'after' ? 'after' : 'before',
        preferredPlacement: branch.extensions?.offshootPlacement === 'below' ? 'below' : 'side'
      });
    });
}

function applyOriginHouseStructure({ family, chartById, parentageLines, houseById, personById }) {
  const origin = family.lineage.originHouse;
  if (!origin?.enabled) return;

  const childIds = origin.childIds.filter(childId => chartById.has(childId));
  if (!childIds.length) return;

  const house = houseById.get(origin.houseId);
  const nodeId = `__origin-house-${family.document.id}-${origin.id}`;
  const node = createVirtualNode({
    id: nodeId,
    name: origin.name || house?.name || 'Ursprungshaus',
    title: origin.subtitle,
    house: house?.name || origin.name,
    portrait: origin.emblem || house?.emblem || PORTRAIT_PLACEHOLDERS.crest,
    nodeKind: 'house-origin',
    targetFamilyId: origin.targetFamilyId,
    lineageOriginId: origin.id,
    crestFrame: origin.crestFrame,
    emblemScale: origin.emblemScale,
    frameScale: origin.frameScale
  });
  const gap = origin.timeGap;
  const gapId = gap?.enabled
    ? `__origin-gap-${family.document.id}-${origin.id}`
    : '';
  node.rels.children = gapId ? [gapId] : [...childIds];

  childIds.forEach(childId => {
    const child = chartById.get(childId);
    child.rels.parents.forEach(parentId => removeValue(chartById.get(parentId)?.rels.children || [], childId));
    child.rels.parents = [gapId || nodeId];
    parentageLines.set(childId, {
      type: gapId ? 'claimed' : 'biological',
      color: relationColor(family, gapId ? 'claimed' : 'biological'),
      dashed: Boolean(gapId)
    });
  });

  chartById.set(nodeId, node);
  if (gapId) {
    const gapNode = createVirtualNode({
      id: gapId,
      name: gap.label || 'Nicht einzeln überlieferte Generationen',
      title: gap.years ? `${gap.years} Jahre ohne lückenlose Überlieferung` : 'Unbekannter Zeitraum',
      nodeKind: 'time-gap',
      frameAsset: TIME_JUMP_FRAME.asset,
      fromYear: gap.fromYear,
      toYear: gap.toYear || earliestKnownBirthYear(childIds, personById)
    });
    gapNode.rels.parents = [nodeId];
    gapNode.rels.children = [...childIds];
    chartById.set(gapId, gapNode);
    parentageLines.set(gapId, {
      type: 'time-gap',
      color: relationColor(family, 'claimed'),
      dashed: true
    });
  }
}

function applyTimeJumps({
  family,
  chartById,
  parentageLines,
  personById,
  diagnostics,
  extraParentageLines
}) {
  const partnershipById = new Map(family.partnerships.map(partnership => [partnership.id, partnership]));
  const generationDepths = resolveFamilyGenerationDepths(family);
  const occupiedBarrierDepths = new Map();
  const founderPartnership = partnershipById.get(family.lineage.founderPartnershipId);
  const founderGenerationDepth = resolveAnchorGenerationDepth(
    founderPartnership?.participantIds || [],
    generationDepths
  );
  if (family.lineage.timeGap.enabled) {
    const founderIds = (founderPartnership?.participantIds || []).filter(personId => chartById.has(personId)).slice(0, 2);
    const lineageGapNode = chartById.get(`__lineage-gap-${family.document.id}`);
    if (founderIds.length && lineageGapNode) {
      if (founderGenerationDepth !== null) {
        occupiedBarrierDepths.set(founderGenerationDepth, lineageGapNode.id);
      }
      const routed = insertTimeJumpAsSerialBarrier({
        chartById,
        timeJumpNode: lineageGapNode,
        layoutStageNode: createTimeJumpLayoutStage(lineageGapNode.id),
        parentIds: founderIds,
        sourcePartnershipId: founderPartnership.id,
        declaredChildIds: [...lineageGapNode.rels.children]
      });
      routed.continuationIds.forEach(childId => {
        parentageLines.set(childId, {
          type: 'claimed',
          color: relationColor(family, 'claimed'),
          dashed: true
        });
      });
      if (routed.stageId) {
        parentageLines.set(routed.stageId, {
          type: 'time-gap',
          color: relationColor(family, 'claimed'),
          dashed: true
        });
      }
    }
  }

  const orderedTimeJumps = family.timeJumps
    .map(timeJump => {
      const partnership = partnershipById.get(timeJump.parentPartnershipId);
      const anchorIds = partnership?.participantIds || (timeJump.parentPersonId ? [timeJump.parentPersonId] : []);
      return {
        timeJump,
        anchorGenerationDepth: resolveAnchorGenerationDepth(anchorIds, generationDepths)
      };
    })
    .sort((first, second) => (
      (first.anchorGenerationDepth ?? Number.MAX_SAFE_INTEGER)
      - (second.anchorGenerationDepth ?? Number.MAX_SAFE_INTEGER)
      || first.timeJump.id.localeCompare(second.timeJump.id, 'de')
    ));

  orderedTimeJumps.forEach(({ timeJump, anchorGenerationDepth }) => {
    const partnership = partnershipById.get(timeJump.parentPartnershipId);
    const anchorIds = partnership?.participantIds || (timeJump.parentPersonId ? [timeJump.parentPersonId] : []);
    const parentIds = anchorIds.filter(personId => chartById.has(personId)).slice(0, 2);
    if (!parentIds.length) return;
    const existingBarrierId = anchorGenerationDepth === null
      ? ''
      : occupiedBarrierDepths.get(anchorGenerationDepth);
    if (existingBarrierId) {
      diagnostics.push(Object.freeze({
        severity: 'error',
        code: 'PARALLEL_TIME_JUMP_GENERATION_SKIPPED',
        message: 'Ein zweiter Zeitsprung derselben Generation wurde nicht dargestellt. Zeitsprünge sind globale serielle Trenner und dürfen niemals parallel stehen.',
        details: Object.freeze({
          timeJumpId: timeJump.id,
          existingBarrierId,
          generationDepth: anchorGenerationDepth
        })
      }));
      return;
    }
    if (anchorGenerationDepth !== null) {
      occupiedBarrierDepths.set(anchorGenerationDepth, `__time-jump-${timeJump.id}`);
    }
    const nodeId = `__time-jump-${timeJump.id}`;
    const node = createVirtualNode({
      id: nodeId,
      name: timeJump.label,
      title: timeJump.years ? `${timeJump.years} Jahre später` : 'Später wieder belegte Linie',
      nodeKind: 'time-jump',
      timeJumpId: timeJump.id,
      frameAsset: TIME_JUMP_FRAME.asset,
      fromYear: timeJump.fromYear || latestKnownPersonYear(parentIds, personById),
      toYear: timeJump.toYear || earliestKnownBirthYear(timeJump.childIds, personById)
    });
    const founderPartnership = family.partnerships.find(item => item.id === family.lineage.founderPartnershipId);
    const sourcePartnershipId = timeJump.parentPartnershipId
      || (founderPartnership?.participantIds.includes(timeJump.parentPersonId) ? founderPartnership.id : '');
    const routed = insertTimeJumpAsSerialBarrier({
      chartById,
      timeJumpNode: node,
      layoutStageNode: createTimeJumpLayoutStage(node.id),
      parentIds,
      sourcePartnershipId,
      declaredChildIds: timeJump.childIds
    });

    routed.continuationIds.forEach(childId => {
      if (!chartById.has(childId)) return;
      parentageLines.set(childId, {
        type: 'claimed',
        color: relationColor(family, 'claimed'),
        dashed: true
      });
    });

    if (routed.stageId) {
      parentageLines.set(routed.stageId, {
        type: 'time-jump',
        color: relationColor(family, 'claimed'),
        dashed: true
      });
    }

    parentageLines.set(nodeId, {
      type: 'time-jump',
      color: relationColor(family, 'claimed'),
      dashed: true
    });

    timeJump.sharedParentPartnershipIds.forEach(sharedPartnershipId => {
      if (sharedPartnershipId === timeJump.parentPartnershipId) return;
      const sharedPartnership = partnershipById.get(sharedPartnershipId);
      const sharedParentIds = (sharedPartnership?.participantIds || [])
        .filter(personId => chartById.has(personId))
        .slice(0, 2);
      if (!sharedPartnership || !chartById.has(nodeId) || !sharedParentIds.length) return;
      const serialPredecessorId = resolveFamilyChartSerialPredecessorId({
        chartById,
        parentIds: sharedParentIds,
        sourcePartnershipId: sharedPartnershipId,
        includePairBoundBranches: true
      });
      const visualParentIds = serialPredecessorId
        ? [serialPredecessorId]
        : sharedParentIds;
      extraParentageLines.push(Object.freeze({
        kind: 'parentage',
        parentIds: Object.freeze([...visualParentIds]),
        childId: nodeId,
        type: 'time-jump',
        color: relationColor(family, 'claimed'),
        dashed: true,
        timeJumpId: timeJump.id,
        sourcePartnershipId: sharedPartnershipId
      }));
    });
  });
}

function prepareFamilyChart(input, options = {}) {
  const family = normalizeFamily(input);
  const diagnostics = [];
  const houseById = createChartHouseIndex(family, options);
  const personById = new Map(family.persons.map(person => [person.id, person]));
  const chartById = new Map();
  const pairMetadata = new Map();
  const parentageLines = new Map();
  const selectedParentageByChild = new Map();
  const parentagesByChild = new Map();
  const visiblePartnerships = family.partnerships.filter(partnership => (
    !options.publicOnly || partnership.visibility === 'public'
  ));
  const visibleParentages = family.parentages.filter(parentage => (
    !options.publicOnly || parentage.visibility === 'public'
  ));
  const visiblePartnershipById = new Map(visiblePartnerships.map(partnership => [partnership.id, partnership]));

  visibleParentages.forEach(parentage => {
    if (!parentagesByChild.has(parentage.childId)) parentagesByChild.set(parentage.childId, []);
    parentagesByChild.get(parentage.childId).push(parentage);
  });
  parentagesByChild.forEach((parentages, childId) => {
    const primary = selectPrimaryParentage(parentages, personById.get(childId));
    selectedParentageByChild.set(childId, anchorParentageAtMarriage(primary, visiblePartnershipById.get(primary.partnershipId)));
  });

  family.persons.forEach(person => {
    const primaryParentage = selectedParentageByChild.get(person.id);
    chartById.set(person.id, createChartPerson(
      person,
      houseById.get(person.houseId),
      diagnostics,
      primaryParentage?.legitimacy || 'unknown'
    ));
  });

  const appearancePlan = createFamilyChartPersonAppearancePlan({
    partnerships: visiblePartnerships,
    personById,
    parentages: [...selectedParentageByChild.values()],
    founderPartnershipId: family.lineage.founderPartnershipId
  });
  appearancePlan.appearances.forEach(appearance => {
    const sourceNode = chartById.get(appearance.personId);
    if (sourceNode) chartById.set(appearance.id, createChartPersonAppearance(sourceNode, appearance));
  });
  appearancePlan.invalidRequests.forEach(request => {
    diagnostics.push(Object.freeze({
      severity: 'warning',
      code: 'INVALID_PERSON_APPEARANCE_PARTNERSHIP',
      message: 'Eine zusätzliche Personenansicht verweist nicht auf eine Beteiligung dieser Person.',
      details: request
    }));
  });

  const layoutPersonById = new Map(personById);
  appearancePlan.appearances.forEach(appearance => {
    layoutPersonById.set(appearance.id, personById.get(appearance.personId));
  });
  const layoutPartnerships = visiblePartnerships.map(partnership => ({
    ...partnership,
    participantIds: partnership.participantIds.map(personId => (
      appearancePlan.resolveParticipantId(personId, partnership.id)
    ))
  }));
  const parentageGroupPlan = createFamilyChartParentageGroupPlan(selectedParentageByChild);
  const layoutSource = {
    ...family,
    partnerships: visiblePartnerships,
    parentages: visibleParentages.map(parentage => {
      const selected = selectedParentageByChild.get(parentage.childId);
      return selected.id === parentage.id ? selected : parentage;
    })
  };
  const appearanceLayout = createFamilyChartAppearanceLayout(layoutSource, appearancePlan);
  const conversionPartnerAlignmentPlan = createFamilyChartPartnerAlignmentPlan(appearanceLayout);
  const conversionDescendantAlignmentPlan = createFamilyChartDescendantAlignmentPlan(appearanceLayout);
  const alignedParentageGroupPlan = createFamilyChartAlignedParentageGroupPlan({
    selectedParentageByChild,
    explicitGroupPlan: parentageGroupPlan,
    partnerAlignmentPlan: conversionPartnerAlignmentPlan,
    descendantAlignmentPlan: conversionDescendantAlignmentPlan
  });
  parentageGroupPlan.invalidRequests.forEach(request => {
    diagnostics.push(Object.freeze({
      severity: 'warning',
      code: 'INVALID_CHART_PARENTAGE_GROUP',
      message: 'Eine sichtbare Elternschaftsgruppe ist unvollständig oder verwendet einen fremden Elternanker.',
      details: request
    }));
  });
  const layoutParentageByChild = new Map([...selectedParentageByChild].map(([childId, parentage]) => [
    childId,
    {
      ...parentage,
      parentIds: parentage.parentIds.map(parentId => (
        appearancePlan.resolveParticipantId(parentId, parentage.partnershipId)
      ))
    }
  ]));
  const cyclePlan = createFamilyChartCyclePlan({
    partnerships: layoutPartnerships,
    selectedParentageByChild: layoutParentageByChild,
    personById: layoutPersonById
  });
  const extraCoupleLines = [];
  const extraParentageLines = [];

  visiblePartnerships.forEach(partnership => {
    const validIds = partnership.participantIds
      .map(personId => appearancePlan.resolveParticipantId(personId, partnership.id))
      .filter(personId => chartById.has(personId));
    if (validIds.length < 2) return;
    if (validIds.length > 2) {
      diagnostics.push(Object.freeze({
        severity: 'info',
        code: 'MULTI_PARTNER_PAIRWISE_LAYOUT',
        message: 'Eine Mehrpersonenverbindung wird für Family Chart paarweise dargestellt.',
        details: Object.freeze({ partnershipId: partnership.id, participantIds: Object.freeze([...validIds]) })
      }));
    }
    for (let firstIndex = 0; firstIndex < validIds.length - 1; firstIndex += 1) {
      for (let secondIndex = firstIndex + 1; secondIndex < validIds.length; secondIndex += 1) {
        const firstId = validIds[firstIndex];
        const secondId = validIds[secondIndex];
        const metadata = Object.freeze({
          partnershipId: partnership.id,
          start: partnership.start, end: partnership.end, status: partnership.status,
          type: partnership.type,
          color: relationColor(family, partnership.type),
          dashed: partnership.type === 'affair' || partnership.type === 'forced'
        });
        pairMetadata.set(pairKey(firstId, secondId), metadata);
        const cycleDecision = cyclePlan.getDecision(firstId, secondId);
        if (cycleDecision?.mode === 'extra-partnership-line') {
          // Bereits über Abstammung verbundene Partner ohne gemeinsame Kinder würden
          // vom Layout dupliziert; ihre Linie zeichnet der Link-Renderer direkt.
          extraCoupleLines.push(Object.freeze({
            kind: 'partnership',
            firstId,
            secondId,
            routeSide: cycleDecision.sharedChildIds.length ? 'before' : 'after',
            routeMode: partnership.extensions?.chartCenteredPartnershipLine === true
              ? 'centered'
              : 'orthogonal',
            ...metadata
          }));
          diagnostics.push(Object.freeze({
            severity: 'info',
            code: cycleDecision.reason === 'related-partners'
              ? 'MULTI_PARTNER_ANCESTRY_EXTRA_LINE'
              : cycleDecision.siblingPair
                ? 'SIBLING_PARTNERSHIP_EXTRA_LINE'
                : 'RELATED_PARTNERSHIP_EXTRA_LINE',
            message: cycleDecision.reason === 'related-partners'
              ? 'Eine weitere Verbindung in bereits verwandte Partnerzweige wird als Zusatzlinie gezeichnet.'
              : cycleDecision.siblingPair
                ? 'Eine Verbindung innerhalb desselben Geschwisterblocks wird als Zusatzlinie gezeichnet.'
                : 'Eine Verbindung innerhalb derselben Abstammung wird als Zusatzlinie gezeichnet.',
            details: Object.freeze({ partnershipId: partnership.id, participantIds: Object.freeze([firstId, secondId]) })
          }));
          continue;
        }
        if (cycleDecision?.mode === 'detach-parentage') {
          diagnostics.push(Object.freeze({
            severity: 'info',
            code: 'RELATED_PARTNERSHIP_PARENTAGE_ROUTED',
            message: 'Eine verwandte Elternverbindung wird für das Layout zyklusfrei geführt.',
            details: Object.freeze({
              partnershipId: partnership.id,
              participantIds: Object.freeze([firstId, secondId]),
              detachedPersonId: cycleDecision.detachedPersonId,
              sharedChildIds: cycleDecision.sharedChildIds
            })
          }));
        }
        addUnique(chartById.get(firstId).rels.spouses, secondId);
        addUnique(chartById.get(secondId).rels.spouses, firstId);
      }
    }
  });

  appearancePlan.partnerMirrors.forEach(mirror => {
    const partnership = visiblePartnershipById.get(mirror.partnershipId);
    const mirrorNode = chartById.get(mirror.id);
    if (!partnership || !mirrorNode) return;

    const metadata = Object.freeze({
      partnershipId: partnership.id,
      start: partnership.start, end: partnership.end, status: partnership.status,
      type: partnership.type,
      color: relationColor(family, partnership.type),
      dashed: partnership.type === 'affair' || partnership.type === 'forced'
    });
    mirror.partnerIds.filter(partnerId => chartById.has(partnerId)).forEach(partnerId => {
      addUnique(mirrorNode.rels.spouses, partnerId);
      addUnique(chartById.get(partnerId).rels.spouses, mirror.id);
      pairMetadata.set(pairKey(mirror.id, partnerId), metadata);
    });
    diagnostics.push(Object.freeze({
      severity: 'info',
      code: 'PARTNERSHIP_PARTNER_MIRRORED',
      message: 'Eine zweite Partnerkarte zeigt die Verbindung am Herkunftszweig ohne erneute Nachkommenlinie.',
      details: Object.freeze({
        partnershipId: mirror.partnershipId,
        personId: mirror.personId,
        partnerIds: mirror.partnerIds
      })
    }));
  });

  cyclePlan.multiPartnerParentageRoutes.forEach(route => {
    diagnostics.push(Object.freeze({
      severity: 'info',
      code: 'MULTI_PARTNER_PARENTAGE_ROUTED',
      message: 'Mehrere Verbindungen in verwandte Zweige werden für das Layout zyklusfrei geführt.',
      details: route
    }));
  });

  parentagesByChild.forEach((parentages, childId) => {
    const child = chartById.get(childId);
    if (!child) return;
    const selected = selectedParentageByChild.get(childId);
    if (parentages.length > 1) {
      diagnostics.push(Object.freeze({
        severity: 'info',
        code: 'ALTERNATIVE_PARENTAGE_DOMAIN_ONLY',
        message: 'Alternative Abstammungen bleiben im Aleria-Modell erhalten; Family Chart zeigt die primäre Variante.',
        details: Object.freeze({ childId, selectedParentageId: selected.id })
      }));
    }
    selected.parentIds.slice(0, 2).map(parentId => (
      appearancePlan.resolveParticipantId(parentId, selected.partnershipId)
    )).forEach(parentId => {
      const parent = chartById.get(parentId);
      if (!parent || parentId === childId) return;
      addUnique(child.rels.parents, parentId);
      addUnique(parent.rels.children, childId);
    });
    const childRole = personById.get(childId)?.familyRole;
    const partnership = visiblePartnershipById.get(selected.partnershipId);
    const unassigned = appearancePlan.hasRepeatedPair(selected.parentIds) && !selected.parentIds.every(id => (
      partnership?.participantIds.includes(id)
    ));
    const metadata = {
      type: selected.type,
      partnershipId: unassigned ? '' : selected.partnershipId,
      color: ROLE_LINE_COLORS[childRole] || relationColor(family, selected.type),
      dashed: ['claimed', 'foster', 'step'].includes(selected.type) || Boolean(ROLE_LINE_COLORS[childRole])
    };
    parentageLines.set(childId, Object.freeze({
      ...metadata,
      hidden: unassigned || parentageGroupPlan.groupedChildIds.has(childId)
        || alignedParentageGroupPlan.groupedChildIds.has(childId)
    }));
    if (unassigned && !parentageGroupPlan.groupedChildIds.has(childId)) {
      selected.parentIds.forEach(parentId => extraParentageLines.push(Object.freeze({
        kind: 'parentage', parentIds: [parentId], childId, ...metadata
      })));
    }
    if (selected.parentIds.length > 2) {
      diagnostics.push(Object.freeze({
        severity: 'warning',
        code: 'PARENT_LIMIT',
        message: 'Family Chart stellt höchstens zwei Eltern pro Kind dar.',
        details: Object.freeze({ parentageId: selected.id, parentIds: Object.freeze([...selected.parentIds]) })
      }));
    }
  });

  diagnostics.push(...applyUnpartneredParentLayoutPairs({
    parentages: [...selectedParentageByChild.values()], chartById, pairMetadata, pairKey,
    parentageColor: type => relationColor(family, type),
    resolvePersonId: (personId, partnershipId) => appearancePlan.resolveParticipantId(personId, partnershipId)
  }));

  applyLineageStructure({ family, chartById, selectedParentageByChild, parentageLines, houseById, personById });
  applyCadetBranches({
    family,
    chartById,
    parentageLines,
    houseById,
    appearancePlan,
    extraParentageLines
  });
  applyOriginHouseStructure({ family, chartById, parentageLines, houseById, personById });
  applyTimeJumps({
    family,
    chartById,
    parentageLines,
    personById,
    diagnostics,
    extraParentageLines
  });
  const houseOffshoots = createHouseOffshoots({ family, chartById, houseById });

  cyclePlan.detachedPersonIds.forEach(childId => {
    const parentIds = detachFamilyChartParentLinks(chartById, childId);
    if (!parentIds.length) return;
    const metadata = parentageLines.get(childId) || Object.freeze({
      type: 'biological',
      color: relationColor(family, 'biological'),
      dashed: false
    });
    extraParentageLines.push(Object.freeze({
      kind: 'parentage',
      parentIds,
      childId,
      type: metadata.type,
      color: metadata.color,
      dashed: metadata.dashed
    }));
  });

  cyclePlan.multiPartnerParentageRoutes.forEach(route => {
    route.childIds.forEach(childId => {
      const parentIds = detachFamilyChartParentLinks(chartById, childId, [route.personId]);
      if (!parentIds.length) return;
      if (
        parentageGroupPlan.groupedChildIds.has(childId)
        || alignedParentageGroupPlan.groupedChildIds.has(childId)
      ) return;
      const metadata = parentageLines.get(childId) || Object.freeze({
        type: 'biological',
        color: relationColor(family, 'biological'),
        dashed: false
      });
      extraParentageLines.push(Object.freeze({
        kind: 'parentage',
        parentIds,
        childId,
        type: metadata.type,
        color: metadata.color,
        dashed: metadata.dashed
      }));
    });
  });

  parentageGroupPlan.groups.forEach(group => {
    extraParentageLines.push(Object.freeze({
      kind: 'parentage-group',
      parentId: group.anchorPersonId,
      childIds: group.childIds,
      ...createFamilyChartParentageGroupStyle(group.childIds, parentageLines, relationColor(family, 'biological'))
    }));
  });

  alignedParentageGroupPlan.groups.forEach(group => {
    extraParentageLines.push(Object.freeze({
      kind: 'parentage-group',
      partnershipId: group.partnershipId,
      ...(group.kind === 'parent-pair'
        ? {
            parentIds: group.parentIds.map(parentId => (
              appearancePlan.resolveParticipantId(parentId, group.partnershipId)
            ))
          }
        : {
            parentId: appearancePlan.resolveParticipantId(
              group.parentId,
              group.partnershipId
            )
          }),
      childIds: group.childIds,
      ...createFamilyChartParentageGroupStyle(group.childIds, parentageLines, relationColor(family, 'biological'))
    }));
  });

  return Object.freeze({
    data: Object.freeze([...chartById.values()]),
    preparedLayout: Object.freeze({
      family: appearanceLayout,
      appearancePlan,
      partnerPlan: conversionPartnerAlignmentPlan,
      descendantPlan: conversionDescendantAlignmentPlan
    }),
    diagnostics: Object.freeze(diagnostics),
    houseOffshoots: Object.freeze(houseOffshoots),
    extraCoupleLines: Object.freeze([...extraCoupleLines]),
    extraParentageLines: Object.freeze([...extraParentageLines]),
    getPartnershipLine(firstId, secondId) {
      return pairMetadata.get(pairKey(firstId, secondId)) || null;
    },
    getParentageLine(childId) {
      return parentageLines.get(childId) || null;
    }
  });
}

export function toFamilyChartData(input, options = {}) {
  const { preparedLayout, ...chartData } = prepareFamilyChart(input, options);
  return Object.freeze(chartData);
}

function hierarchyNodeId(node) {
  return node?.data?.id || node?.id || '';
}

function childIdFromLink(link) {
  if (Array.isArray(link?.source)) return hierarchyNodeId(link.target);
  if (Array.isArray(link?.target)) return hierarchyNodeId(link.source);
  return hierarchyNodeId(link?.target);
}

export function getFamilyChartAvailability(runtime = globalThis) {
  return Object.freeze({
    available: Boolean(runtime.f3?.createChart && runtime.d3),
    familyChartAvailable: Boolean(runtime.f3?.createChart),
    d3Available: Boolean(runtime.d3),
    adapterId: ADAPTER_ID,
    libraryVersion: LIBRARY_VERSION
  });
}

export function createFamilyChartSession(config) {
  const container = config?.container;
  if (!container) throw new Error('Für Family Chart fehlt der Zielcontainer.');
  const runtime = config.runtime || globalThis;
  const availability = getFamilyChartAvailability(runtime);
  if (!availability.available) {
    throw new Error('Family Chart 0.9.0 oder D3 7.9.0 ist nicht verfügbar.');
  }

  let family = normalizeFamily(config.family);
  let view = completeFamilyChartView({ ...family.view, ...(config.view || {}) });
  let converted = prepareFamilyChart(family, config.options);
  if (!converted.data.length) throw new Error('Der Stammbaum enthält keine darstellbare Person.');

  let overview = createFamilyChartOverview(family, converted.data);
  function resolveDefaultMainId() {
    return overview.rootId;
  }

  let rootPersonId = resolveDefaultMainId();
  let destroyed = false;
  container.classList.add('f3', 'f3-cont');
  const chart = runtime.f3.createChart(container, overview.data);
  const cardImages = config.deferImages ? createFamilyChartCardImageLoader({ container, runtime }) : null;

  function ensureActive() {
    if (destroyed) throw new Error('Die Family-Chart-Sitzung wurde bereits beendet.');
  }

  const relationshipFocus = createFamilyChartRelationshipFocus({
    container,
    scheduleFrame: runtime.requestAnimationFrame?.bind(runtime),
    cancelFrame: runtime.cancelAnimationFrame?.bind(runtime),
    onReferenceActivate(payload) {
      const datum = converted.data.find(person => person.id === payload.personId);
      config.onPersonClick?.({ ...payload, personId: datum?.data?.aleria?.personId || payload.personId });
    }
  });
  const linkRenderer = createFamilyChartLinkRenderer({
    container,
    resolveMetadata(link) {
      if (link?.spouse) {
        return converted.getPartnershipLine(hierarchyNodeId(link.source), hierarchyNodeId(link.target));
      }
      return converted.getParentageLine(childIdFromLink(link));
    },
    resolveExtraLinks() {
      return [...converted.extraCoupleLines, ...converted.extraParentageLines];
    },
    resolveOrientation() {
      return view.orientation;
    },
    resolveNativeNodes() {
      return chart.store?.getTree?.()?.data || [];
    },
    settleNativePath(path) {
      runtime.d3.select?.(path).interrupt('path');
      path.style.opacity = '1';
    },
    onRendered: relationshipFocus.refresh
  });
  const houseOffshootRenderer = createFamilyChartHouseOffshootRenderer({
    container,
    resolveOffshoots() {
      return converted.houseOffshoots;
    },
    resolveOrientation() {
      return view.orientation;
    },
    onActivate(payload) {
      config.onFamilyLinkClick?.(payload);
    }
  });

  function applyView(render = false) {
    const chartDepths = resolveFamilyChartViewDepths(overview.data, rootPersonId, view);
    chart.setTransitionTime?.(CHART_TRANSITION_MS);
    chart.setCardXSpacing?.(FAMILY_CHART_CARD_LAYOUT.horizontalSpacing);
    chart.setCardYSpacing?.(FAMILY_CHART_CARD_LAYOUT.verticalSpacing);
    chart.setShowSiblingsOfMain?.(view.showSiblings !== false);
    chart.setAncestryDepth?.(chartDepths.ancestorDepth);
    chart.setProgenyDepth?.(chartDepths.descendantDepth);
    chart.setSingleParentEmptyCard?.(false, { label: 'Unbekannt' });
    if (view.orientation === 'horizontal') chart.setOrientationHorizontal?.();
    else chart.setOrientationVertical?.();
    if (render) chart.updateTree?.({ initial: false, tree_position: 'fit' });
  }

  function configureCard() {
    const card = chart.setCardHtml?.();
    card?.setCardDim?.({
      width: FAMILY_CHART_CARD_LAYOUT.width,
      height: FAMILY_CHART_CARD_LAYOUT.height
    });
    card?.setCardInnerHtmlCreator?.(datum => createFamilyChartCardHtml(datum, {
      deferImages: Boolean(cardImages),
      portraitActionLabel: config.portraitActionLabel
    }));
    card?.setOnCardClick?.((event, datum) => {
      const metadata = datum?.data?.data?.aleria || datum?.data?.aleria || {};
      const chartNodeId = datum?.data?.id || datum?.id;
      const personId = metadata.personId || chartNodeId;
      if (metadata.virtualType === 'house-origin') {
        config.onLineageOriginClick?.({
          lineageOriginId: metadata.lineageOriginId,
          familyId: metadata.targetFamilyId,
          event
        });
        return;
      }
      if (metadata.virtualType === 'cadet-house' && metadata.targetFamilyId) {
        config.onFamilyLinkClick?.({
          familyId: metadata.targetFamilyId,
          branchId: metadata.cadetBranchId,
          event
        });
        return;
      }
      if (metadata.virtualType === 'time-jump' && metadata.timeJumpId) {
        config.onTimeJumpClick?.({ timeJumpId: metadata.timeJumpId, event });
        return;
      }
      if (metadata.virtualType === 'house-crest' && metadata.sourcePartnershipId) {
        config.onLineageCrestClick?.({ partnershipId: metadata.sourcePartnershipId, event });
        return;
      }
      if (metadata.virtualType === 'time-gap' && metadata.sourcePartnershipId) {
        config.onLineageTimeGapClick?.({ partnershipId: metadata.sourcePartnershipId, event });
        return;
      }
      if (metadata.virtualType) return;
      if (isPersonCrestCardEvent(event)) {
        const crestHandled = typeof config.onPersonCrestClick === 'function'
          && config.onPersonCrestClick({ personId, event }) === true;
        if (crestHandled) return;
      }
      if (isPortraitCardEvent(event)) {
        const portraitHandled = typeof config.onPortraitClick === 'function'
          && config.onPortraitClick({ personId, event }) === true;
        if (portraitHandled) return;
      }
      const handled = typeof config.onPersonClick === 'function'
        && config.onPersonClick({ personId, event }) === true;
      if (!handled) focus(chartNodeId, { fit: false });
    });
  }

  function update(nextFamily, nextView = nextFamily?.view) {
    ensureActive();
    const nextConverted = prepareFamilyChart(nextFamily, config.options);
    if (!nextConverted.data.length) return false;
    family = normalizeFamily(nextFamily);
    view = completeFamilyChartView({ ...family.view, ...(nextView || {}) });
    converted = nextConverted;
    overview = createFamilyChartOverview(family, converted.data);
    rootPersonId = resolveDefaultMainId();
    chart.updateData?.(overview.data);
    applyView(false);
    chart.updateMainId?.(rootPersonId);
    chart.updateTree?.({ initial: false, tree_position: 'inherit' });
    return true;
  }

  function focus(personId, options = {}) {
    ensureActive();
    const datum = converted.data.find(person => person.id === personId);
    if (!datum || datum.data.aleria.virtualType) return false;
    // Legacy callers may request navigation; the root and full family stay fixed.
    if (options.fit === true) fit();
    return true;
  }

  function fit() {
    ensureActive();
    const dimensions = chart.store?.getTree?.()?.dim;
    if (!fitFamilyChartViewport(container, runtime, dimensions, CHART_TRANSITION_MS)) {
      chart.updateTree?.({ initial: false, tree_position: 'fit' });
    }
  }

  function reset() {
    ensureActive();
    if (!rootPersonId) return false;
    fit();
    return true;
  }

  function setOrientation(orientation) {
    ensureActive();
    view.orientation = orientation === 'horizontal' ? 'horizontal' : 'vertical';
    applyView(true);
  }

  function destroy() {
    if (destroyed) return;
    cardImages?.destroy();
    linkRenderer.destroy();
    relationshipFocus.destroy();
    houseOffshootRenderer.destroy();
    container.replaceChildren();
    container.classList.remove('f3', 'f3-cont');
    destroyed = true;
  }

  configureCard();
  applyView(false);
  chart.setBeforeUpdate?.(() => {
    linkRenderer.prepareUpdate();
    const tree = chart.store?.getTree?.();
    completeFamilyChartPartnerTraversal({ tree, data: overview.data, orientation: view.orientation });
    const layout = applyFamilyChartLayoutPipeline({
      tree,
      family,
      preparedLayout: converted.preparedLayout,
      orientation: view.orientation,
      maximumSpacingScale: 1,
      alignPersonAppearances: true
    });
    container.dataset.layoutCollisionCount = String(layout.spacingGuard.remainingCollisions.length);
    container.dataset.layoutBranchCompactionCount = String(layout.branchCompaction.resolutions.length);
    container.dataset.layoutBranchCompactionDistanceSaved = String(layout.branchCompaction.resolutions.reduce(
      (total, resolution) => total + resolution.distanceBefore - resolution.distanceAfter, 0
    ));
    container.dataset.layoutSpacingScale = String(layout.spacingGuard.scale);
    container.dataset.layoutLocalResolutionCount = String(
      layout.spacingGuard.localResolutions.length
    );
    container.dataset.layoutLocalMaximumShift = String(
      Math.max(
        0,
        ...layout.spacingGuard.localResolutions.map(resolution => Math.abs(resolution.delta))
      )
    );
    container.dataset.layoutLocalResolutionRoots = layout.spacingGuard.localResolutions
      .map(resolution => `${resolution.rootPersonId}:${resolution.delta}`)
      .join(',');
    container.dataset.layoutAppearanceAlignmentCount = String(
      layout.appearanceAlignment.resolutions.length
    );
  });
  chart.setAfterUpdate?.(options => {
    cardImages?.refresh();
    linkRenderer.refresh(options?.transition_time);
    houseOffshootRenderer.refresh(options?.transition_time);
  });
  chart.updateMainId?.(rootPersonId);
  chart.updateTree?.({ initial: true, tree_position: 'fit', transition_time: 0 });

  return Object.freeze({
    update,
    focus,
    locate(personId, options) {
      ensureActive();
      return locateFamilyChartPerson(container, runtime, personId, options);
    },
    fit,
    zoom(factor) {
      ensureActive();
      return changeFamilyChartZoom(container, runtime, factor);
    },
    reset,
    setOrientation,
    destroy,
    getState() {
      ensureActive();
      return Object.freeze({
        focusPersonId: '',
        rootPersonId,
        orientation: view.orientation,
        diagnostics: converted.diagnostics
      });
    },
    getData() {
      ensureActive();
      return converted.data;
    }
  });
}
