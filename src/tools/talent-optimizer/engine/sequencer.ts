import {
  TALENT_NODE_BY_ID,
  TALENT_STAT_LABELS,
  type TalentNodeId,
  type TalentNodeTier,
  type TalentStatKey,
} from '../../../data/talentTree';
import type {
  BuyOrderStep,
  SaveDiffSummary,
  StatTotalSummary,
  StepReason,
  TalentOptimizerConfig,
  TalentPlanResult,
} from '../types';
import { ALL_TALENT_STAT_KEYS } from './scoring';

export interface RawPlannedStep {
  readonly nodeId: TalentNodeId;
  readonly cost: number;
  readonly nodeScore: number;
  readonly reason: StepReason;
  readonly isAlreadyOwned: boolean;
}

function aggregateStats(
  nodeIds: Iterable<TalentNodeId>,
): Map<TalentStatKey, { value: number; unit: 'flat' | 'percent' }> {
  const totals = new Map<TalentStatKey, { value: number; unit: 'flat' | 'percent' }>();
  for (const id of nodeIds) {
    const node = TALENT_NODE_BY_ID.get(id);
    if (!node) continue;
    for (const bonus of node.bonuses) {
      const existing = totals.get(bonus.stat);
      if (existing) {
        existing.value += bonus.value;
      } else {
        totals.set(bonus.stat, { value: bonus.value, unit: bonus.unit });
      }
    }
  }
  return totals;
}

/**
 * Formats raw optimizer steps into a numbered Auto-Talent buy sequence with
 * PermaTalentPoints markers, aggregated stat totals, and save diff summary.
 */
export function buildPlanResult(
  config: TalentOptimizerConfig,
  finalOwnedIds: ReadonlySet<TalentNodeId>,
  rawSteps: readonly RawPlannedStep[],
  totalPointsSpent: number,
  budget: number,
): TalentPlanResult {
  const saveOwnedSet = new Set<TalentNodeId>(config.saveOwnedNodeIds);
  const initialOwnedPoints =
    config.buildMode === 'continue'
      ? Array.from(finalOwnedIds)
          .filter((id) => !rawSteps.some((s) => s.nodeId === id))
          .reduce((sum, id) => sum + (TALENT_NODE_BY_ID.get(id)?.cost ?? 0), 0)
      : 0;

  let cumulative = initialOwnedPoints;
  let permaStepsCount = 0;

  const steps: BuyOrderStep[] = rawSteps.map((raw, idx) => {
    cumulative += raw.cost;
    const isPermaCovered = cumulative <= config.permaPoints;
    if (isPermaCovered) permaStepsCount++;
    return {
      stepNumber: idx + 1,
      nodeId: raw.nodeId,
      cost: raw.cost,
      cumulativePoints: cumulative,
      nodeScore: raw.nodeScore,
      reason: raw.reason,
      isPermaCovered,
      isAlreadyOwned: saveOwnedSet.has(raw.nodeId),
    };
  });

  const tierCounts: Record<TalentNodeTier, number> = { small: 0, big: 0, giant: 0 };
  let t2Count = 0;
  for (const id of finalOwnedIds) {
    const node = TALENT_NODE_BY_ID.get(id);
    if (!node) continue;
    tierCounts[node.tier]++;
    if (node.tierGate === 2) t2Count++;
  }

  const plannedStats = aggregateStats(finalOwnedIds);
  const currentStats = aggregateStats(saveOwnedSet);

  const statTotals: StatTotalSummary[] = [];
  for (const stat of ALL_TALENT_STAT_KEYS) {
    const p = plannedStats.get(stat);
    const c = currentStats.get(stat);
    const plannedValue = p?.value ?? 0;
    const currentValue = c?.value ?? 0;
    if (plannedValue === 0 && currentValue === 0) continue;
    statTotals.push({
      stat,
      label: TALENT_STAT_LABELS[stat],
      plannedValue,
      currentValue,
      delta: plannedValue - currentValue,
      unit: p?.unit ?? c?.unit ?? 'percent',
    });
  }

  let keptCount = 0;
  let addedCount = 0;
  for (const id of finalOwnedIds) {
    if (saveOwnedSet.has(id)) keptCount++;
    else addedCount++;
  }
  let removedCount = 0;
  for (const id of saveOwnedSet) {
    if (!finalOwnedIds.has(id)) removedCount++;
  }

  const saveDiff: SaveDiffSummary = {
    keptCount,
    addedCount,
    removedCount,
    requiresRespec: removedCount > 0,
  };

  return {
    classId: config.classId,
    steps,
    plannedNodeIds: Array.from(finalOwnedIds),
    totalPointsSpent,
    remainingPoints: Math.max(0, budget - totalPointsSpent),
    permaStepsCount,
    tierCounts,
    t2Count,
    statTotals,
    saveDiff,
  };
}
