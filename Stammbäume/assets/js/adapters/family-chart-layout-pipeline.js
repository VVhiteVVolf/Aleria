import {
  applyFamilyChartDescendantAlignmentPlan,
  createFamilyChartDescendantAlignmentPlan
} from './family-chart-descendant-alignment.js';
import {
  applyFamilyChartAppearanceAlignmentPlan,
  createFamilyChartAppearanceAlignmentPlan
} from './family-chart-appearance-alignment.js';
import {
  applyFamilyChartHouseLinkAlignmentPlan,
  createFamilyChartHouseLinkAlignmentPlan
} from './family-chart-house-link-alignment.js';
import {
  applyFamilyChartLineageOriginAlignment,
  applyFamilyChartPartnerAlignmentPlan,
  createFamilyChartPartnerAlignmentPlan
} from './family-chart-partner-alignment.js';
import { applyFamilyChartPairCompaction } from './family-chart-pair-compaction.js';
import {
  applyFamilyChartPairPlacementPlan,
  createFamilyChartPairPlacementPlan
} from './family-chart-pair-placement.js';
import { applyFamilyChartSpacingGuard } from './family-chart-spacing-guard.js';
import { updateFamilyChartLayoutBounds } from './family-chart-layout-bounds.js';
import { applyFamilyChartReferenceSpacing } from './family-chart-reference-spacing.js';
import { createFamilyChartAppearanceLayout } from './family-chart-appearance-layout.js';
import { applyFamilyChartBranchCompaction } from './family-chart-branch-compaction.js';
import { compactFamilyChartGaps } from './family-chart-gap-compaction.js';
import { alignFamilyChartFounderOriginHouse, alignFamilyChartSerialOrigin } from './family-chart-serial-origin-alignment.js';

/**
 * Owns the order of every post-library layout pass.
 *
 * Concrete partner occurrences are resolved before local alignment. The
 * lineage origin, collision guard and compaction follow. Label spacing and
 * fit bounds are measured last. This pipeline never changes the genealogical graph.
 */
export function applyFamilyChartLayoutPipeline({
  tree,
  family,
  preparedLayout,
  orientation = 'vertical',
  maximumSpacingScale = 2,
  alignPersonAppearances = true
}) {
  const appearancePlan = createFamilyChartAppearanceAlignmentPlan(family, preparedLayout?.appearancePlan);
  const layoutFamily = preparedLayout?.family || createFamilyChartAppearanceLayout(family);
  const partnerPlan = preparedLayout?.partnerPlan || createFamilyChartPartnerAlignmentPlan(layoutFamily);
  const descendantPlan = preparedLayout?.descendantPlan || createFamilyChartDescendantAlignmentPlan(layoutFamily);
  const houseLinkPlan = createFamilyChartHouseLinkAlignmentPlan(layoutFamily);
  const pairPlacementPlan = createFamilyChartPairPlacementPlan(layoutFamily);
  // Kopierte Karten interner Ehen müssen vor allen Zweigverschiebungen an
  // ihrer lokalen Paaransicht sitzen. Werden sie erst nachträglich in einen
  // fertigen Baum geschoben, interpretiert der Kollisionsschutz die neue
  // Überschneidung als ganzen zu versetzenden Familienzweig und erzeugt dabei
  // kilometerlange Elternlinien.
  const appearanceAlignment = alignPersonAppearances
    ? applyFamilyChartAppearanceAlignmentPlan({
        tree,
        plan: appearancePlan,
        orientation
      })
    : Object.freeze({ resolutions: Object.freeze([]) });
  const partnerAlignment = applyFamilyChartPartnerAlignmentPlan({
    tree,
    plan: partnerPlan,
    orientation,
    alignLineageOrigin: false
  });
  const descendantAlignment = applyFamilyChartDescendantAlignmentPlan({
    tree,
    plan: descendantPlan,
    orientation
  });
  const pairPlacement = applyFamilyChartPairPlacementPlan({
    tree,
    plan: pairPlacementPlan,
    orientation
  });
  const pairCompaction = applyFamilyChartPairCompaction({
    tree,
    family: layoutFamily,
    plan: houseLinkPlan,
    orientation
  });
  const houseLinkAlignment = applyFamilyChartHouseLinkAlignmentPlan({
    tree,
    plan: houseLinkPlan,
    orientation
  });
  const lineageOriginAlignment = applyFamilyChartLineageOriginAlignment({
    tree,
    route: partnerPlan.lineageOriginRoute,
    orientation
  });
  const spacingGuard = applyFamilyChartSpacingGuard({
    tree,
    family: layoutFamily,
    orientation,
    maximumScale: maximumSpacingScale
  });
  const branchCompaction = applyFamilyChartBranchCompaction({ tree, family: layoutFamily, orientation });
  const alignedGroups = [
    ...descendantAlignment.appliedRoutes.map(route => [route.parentPersonIds, [route.childPersonId]]),
    ...descendantAlignment.appliedChildGroupRoutes.map(route => [route.parentPersonIds, route.childPersonIds]),
    ...partnerAlignment.partnerOverChildren.map(route => [[route.partnerPersonId], route.childIds]),
    ...partnerAlignment.centeredPeople.map(route => [[route.centeredPersonId], route.partnerPersonIds || route.spousePersonIds || []])
  ];
  const gapCompaction = compactFamilyChartGaps({ tree, orientation, alignedGroups });
  if (!partnerPlan.lineageOriginRoute) alignFamilyChartSerialOrigin({ tree, family: layoutFamily, orientation });
  else if (lineageOriginAlignment) alignFamilyChartFounderOriginHouse({ tree, family: layoutFamily, orientation });
  const referenceSpacing = applyFamilyChartReferenceSpacing({ tree, family: layoutFamily, orientation });
  const bounds = updateFamilyChartLayoutBounds(tree);

  return Object.freeze({
    plans: Object.freeze({
      appearancePlan,
      partnerPlan,
      descendantPlan,
      pairPlacementPlan,
      houseLinkPlan
    }),
    appearanceAlignment,
    partnerAlignment,
    descendantAlignment,
    pairPlacement,
    pairCompaction,
    branchCompaction,
    gapCompaction,
    houseLinkAlignment,
    lineageOriginAlignment,
    bounds,
    referenceSpacing,
    spacingGuard
  });
}
