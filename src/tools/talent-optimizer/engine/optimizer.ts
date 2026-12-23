import { TALENT_NODE_BY_ID, type TalentNodeId } from '../../../data/talentTree';
import type { StepReason, TalentOptimizerConfig, TalentPlanResult } from '../types';
import {
  buildEligibleGraph,
  computePointSpentRequired,
  computeShortestPaths,
  isNodeImmediatelyPurchasable,
  type EligibleGraph,
} from './graph';
import { scoreNode } from './scoring';
import { buildPlanResult, type RawPlannedStep } from './sequencer';

/**
 * Attempts to append a connected path of unowned nodes to the current state,
 * respecting the exact in-game T2 point-spent gate (`pointsInvested >= PointSpentRequired`).
 * Returns how many nodes from `path` were actually added.
 */
function applyPathLegally(
  path: readonly TalentNodeId[],
  targetReason: StepReason,
  graph: EligibleGraph,
  ownedIds: Set<TalentNodeId>,
  steps: RawPlannedStep[],
  budget: number,
  state: { pointsSpent: number },
  config: TalentOptimizerConfig,
): number {
  let added = 0;
  for (let i = 0; i < path.length; i++) {
    const nodeId = path[i]!;
    if (ownedIds.has(nodeId)) continue;
    const node = graph.nodes.get(nodeId);
    if (!node) break;
    if (state.pointsSpent + node.cost > budget) break;
    if (!isNodeImmediatelyPurchasable(node, ownedIds, state.pointsSpent, config.classId)) {
      break;
    }

    const isLast = i === path.length - 1;
    const isStart = steps.length === 0 && graph.startNodeIds.includes(nodeId);
    const reason: StepReason = isStart ? 'start' : isLast ? targetReason : 'bridge';

    ownedIds.add(nodeId);
    state.pointsSpent += node.cost;
    steps.push({
      nodeId,
      cost: node.cost,
      nodeScore: scoreNode(node, config.weights),
      reason,
      isAlreadyOwned: false,
    });
    added++;
  }
  return added;
}

/**
 * Runs the Main Class Talent Tree optimizer and returns a legally ordered Auto-Talent buy plan.
 */
export function optimizeTalentTree(config: TalentOptimizerConfig): TalentPlanResult {
  const excludedSet = new Set<TalentNodeId>(config.excludedNodeIds);
  const graph = buildEligibleGraph(config.classId, config.t2Unlocks, excludedSet);

  const ownedIds = new Set<TalentNodeId>();
  const steps: RawPlannedStep[] = [];
  const state = { pointsSpent: 0 };

  // In 'continue' mode, seed with currently owned eligible nodes from the imported save
  if (config.buildMode === 'continue') {
    for (const id of config.saveOwnedNodeIds) {
      const node = TALENT_NODE_BY_ID.get(id);
      if (!node) continue;
      if (node.classExclusive !== null && node.classExclusive !== config.classId) continue;
      ownedIds.add(id);
      state.pointsSpent += node.cost;
    }
  }

  const budget = Math.max(state.pointsSpent, Math.floor(config.totalBudget));

  // Precompute node scores
  const nodeScores = new Map<TalentNodeId, number>();
  for (const [id, node] of graph.nodes.entries()) {
    nodeScores.set(id, scoreNode(node, config.weights));
  }

  // Phase 1: Connect pinned nodes first (in user pin order)
  const pinnedQueue = config.pinnedNodeIds.filter((id) => graph.nodes.has(id) && !ownedIds.has(id));
  for (const pinId of pinnedQueue) {
    if (ownedIds.has(pinId)) continue;
    const pinNode = graph.nodes.get(pinId);
    if (!pinNode) continue;

    // If pin is T2 and gate isn't met yet, we'll revisit it naturally in the main loop
    const allowT2 = state.pointsSpent >= computePointSpentRequired(ownedIds);
    if (pinNode.tierGate === 2 && !allowT2) continue;

    const remaining = budget - state.pointsSpent;
    const paths = computeShortestPaths(graph, ownedIds, allowT2, remaining);
    const sp = paths.get(pinId);
    if (sp && sp.cost <= remaining) {
      applyPathLegally(sp.path, 'pinned', graph, ownedIds, steps, budget, state, config);
    }
  }

  // Build strict-mode priority tiers (descending unique positive weights)
  const strictTiers: number[] =
    config.priorityMode === 'strict'
      ? Array.from(new Set(Object.values(config.weights).filter((w) => w > 0))).sort(
          (a, b) => b - a,
        )
      : [];

  // Phase 2: Main iterative shortest-path Steiner heuristic
  const maxIterations = 500;
  for (let iter = 0; iter < maxIterations; iter++) {
    const remaining = budget - state.pointsSpent;
    if (remaining < 5) break;

    const t2GateMet = state.pointsSpent >= computePointSpentRequired(ownedIds);

    // Check if any pinned T2 node just became legally reachable
    let boughtPinnedT2 = false;
    if (t2GateMet) {
      for (const pinId of pinnedQueue) {
        if (ownedIds.has(pinId)) continue;
        const paths = computeShortestPaths(graph, ownedIds, true, remaining);
        const sp = paths.get(pinId);
        if (sp && sp.cost <= remaining) {
          const added = applyPathLegally(
            sp.path,
            'pinned',
            graph,
            ownedIds,
            steps,
            budget,
            state,
            config,
          );
          if (added > 0) {
            boughtPinnedT2 = true;
            break;
          }
        }
      }
      if (boughtPinnedT2) continue;
    }

    const paths = computeShortestPaths(graph, ownedIds, t2GateMet, remaining);
    if (paths.size === 0) break;

    let bestPath: readonly TalentNodeId[] | null = null;
    let bestReason: StepReason = 'target';

    if (config.priorityMode === 'strict' && strictTiers.length > 0) {
      // Strict mode: pick cheapest path to any node in the highest reachable weight tier
      for (const tierWeight of strictTiers) {
        let bestTierCost = Infinity;
        let bestTierScore = -1;
        for (const sp of paths.values()) {
          const targetNode = graph.nodes.get(sp.targetId);
          if (!targetNode) continue;
          const matchesTier = targetNode.bonuses.some(
            (b) => (config.weights[b.stat] ?? 0) === tierWeight,
          );
          if (!matchesTier) continue;
          const pathScore = sp.path.reduce((sum, id) => sum + (nodeScores.get(id) ?? 0), 0);
          if (sp.cost < bestTierCost || (sp.cost === bestTierCost && pathScore > bestTierScore)) {
            bestTierCost = sp.cost;
            bestTierScore = pathScore;
            bestPath = sp.path;
          }
        }
        if (bestPath) break;
      }
    } else {
      // Adaptive ROI mode: maximize (pathScore + neighborLookahead) / pathCost
      let bestMetric = 0;
      for (const sp of paths.values()) {
        if (sp.cost <= 0) continue;
        let pathScore = 0;
        for (const id of sp.path) {
          pathScore += nodeScores.get(id) ?? 0;
        }
        if (pathScore <= 0) continue;

        // Small 1-hop lookahead bonus for opening up valuable adjacent nodes
        let lookahead = 0;
        const targetNeighbors = graph.unlocks.get(sp.targetId);
        if (targetNeighbors) {
          for (const nId of targetNeighbors) {
            if (!ownedIds.has(nId)) {
              lookahead += (nodeScores.get(nId) ?? 0) * 0.12;
            }
          }
        }

        const metric = (pathScore + lookahead) / sp.cost;
        if (metric > bestMetric) {
          bestMetric = metric;
          bestPath = sp.path;
        }
      }
    }

    // Fallback: if no positive-score path is found (e.g. T2 gate needs filler T1 points),
    // pick the cheapest adjacent T1 node to unlock further progression
    if (!bestPath) {
      let cheapestCost = Infinity;
      for (const sp of paths.values()) {
        if (sp.path.length === 1 && sp.cost < cheapestCost) {
          cheapestCost = sp.cost;
          bestPath = sp.path;
          bestReason = !t2GateMet ? 't2_gate_filler' : 'filler';
        }
      }
    }

    if (!bestPath) break;

    const added = applyPathLegally(
      bestPath,
      bestReason,
      graph,
      ownedIds,
      steps,
      budget,
      state,
      config,
    );
    if (added === 0) break;
  }

  return buildPlanResult(config, ownedIds, steps, state.pointsSpent, budget);
}
