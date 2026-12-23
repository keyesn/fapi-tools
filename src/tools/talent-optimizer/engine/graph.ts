import {
  FAPI_CLASS_BY_ID,
  T2_GATE_BASE_POINTS,
  T2_GATE_PENALTY_BY_TIER,
  TALENT_NODES,
  TALENT_NODE_BY_ID,
  type FapiClassId,
  type TalentNodeDef,
  type TalentNodeId,
} from '../../../data/talentTree';
import type { T2SectorUnlocks } from '../types';

export interface ShortestPathResult {
  readonly targetId: TalentNodeId;
  readonly cost: number;
  /** Ordered list of unowned nodes to buy to reach targetId (inclusive of targetId). */
  readonly path: readonly TalentNodeId[];
}

export interface EligibleGraph {
  readonly nodes: ReadonlyMap<TalentNodeId, TalentNodeDef>;
  /** Directed unlock adjacency: unlockedBy.get(u) = list of nodes v where u is in v.prereqs. */
  readonly unlocks: ReadonlyMap<TalentNodeId, readonly TalentNodeId[]>;
  readonly startNodeIds: readonly TalentNodeId[];
}

/**
 * Exact in-game PointSpentRequiredCalc formula from BattleTalents.
 * Any T2 node requires `pointsInvested >= computePointSpentRequired(ownedIds)`.
 */
export function computePointSpentRequired(ownedIds: ReadonlySet<TalentNodeId>): number {
  let req = T2_GATE_BASE_POINTS;
  for (const id of ownedIds) {
    const node = TALENT_NODE_BY_ID.get(id);
    if (node && node.tierGate === 2) {
      req += T2_GATE_PENALTY_BY_TIER[node.tier];
    }
  }
  return req;
}

/**
 * Returns the subset of the 462-node graph eligible for the given class, T2 unlocks, and exclusions.
 */
export function buildEligibleGraph(
  classId: FapiClassId,
  t2Unlocks: T2SectorUnlocks,
  excludedIds: ReadonlySet<TalentNodeId>,
): EligibleGraph {
  const nodes = new Map<TalentNodeId, TalentNodeDef>();
  for (const node of TALENT_NODES) {
    if (excludedIds.has(node.id)) continue;
    if (node.classExclusive !== null && node.classExclusive !== classId) continue;
    if (node.tierGate === 2 && !t2Unlocks[node.sector]) continue;
    nodes.set(node.id, node);
  }

  const unlocksMutable = new Map<TalentNodeId, TalentNodeId[]>();
  for (const id of nodes.keys()) {
    unlocksMutable.set(id, []);
  }
  for (const node of nodes.values()) {
    for (const prereqId of node.prereqs) {
      const list = unlocksMutable.get(prereqId);
      if (list) list.push(node.id);
    }
  }

  const classDef = FAPI_CLASS_BY_ID[classId];
  const startNodeIds = classDef.startNodeIds.filter((id) => nodes.has(id));

  return {
    nodes,
    unlocks: unlocksMutable,
    startNodeIds,
  };
}

/**
 * Checks whether a single node is immediately purchasable given the current owned set and points spent.
 */
export function isNodeImmediatelyPurchasable(
  node: TalentNodeDef,
  ownedIds: ReadonlySet<TalentNodeId>,
  pointsInvested: number,
  classId: FapiClassId,
): boolean {
  if (ownedIds.has(node.id)) return false;
  if (node.classExclusive !== null && node.classExclusive !== classId) return false;
  if (node.tierGate === 2 && pointsInvested < computePointSpentRequired(ownedIds)) {
    return false;
  }
  const starts = FAPI_CLASS_BY_ID[classId].startNodeIds;
  if (starts.includes(node.id)) return true;
  return node.prereqs.some((p) => ownedIds.has(p));
}

/**
 * Multi-source Dijkstra from `ownedIds` (plus class starting anchors) to all reachable unowned nodes.
 * When `allowT2` is false, traversal refuses to step onto T2 nodes (used when T2 point gate isn't met).
 */
export function computeShortestPaths(
  graph: EligibleGraph,
  ownedIds: ReadonlySet<TalentNodeId>,
  allowT2: boolean,
  maxCost: number,
): ReadonlyMap<TalentNodeId, ShortestPathResult> {
  const dist = new Map<TalentNodeId, number>();
  const prev = new Map<TalentNodeId, TalentNodeId | null>();
  const visited = new Set<TalentNodeId>();

  // Simple binary-heap-free priority queue is fast for N <= 462 (O(V^2) worst case ~200k ops, < 0.5ms)
  const frontier: TalentNodeId[] = [];

  const relax = (id: TalentNodeId, cost: number, parent: TalentNodeId | null) => {
    if (cost > maxCost) return;
    const node = graph.nodes.get(id);
    if (!node) return;
    if (!allowT2 && node.tierGate === 2) return;
    const existing = dist.get(id);
    if (existing === undefined || cost < existing) {
      dist.set(id, cost);
      prev.set(id, parent);
      if (!visited.has(id)) frontier.push(id);
    }
  };

  // Seed with class starts (if unowned) and all direct unlocks of currently owned nodes
  for (const startId of graph.startNodeIds) {
    if (!ownedIds.has(startId)) {
      const node = graph.nodes.get(startId);
      if (node) relax(startId, node.cost, null);
    }
  }

  for (const ownedId of ownedIds) {
    const neighbors = graph.unlocks.get(ownedId);
    if (!neighbors) continue;
    for (const nextId of neighbors) {
      if (ownedIds.has(nextId)) continue;
      const node = graph.nodes.get(nextId);
      if (node) relax(nextId, node.cost, null);
    }
  }

  while (frontier.length > 0) {
    // Extract minimum-cost unvisited node
    let bestIdx = -1;
    let bestCost = Infinity;
    for (let i = 0; i < frontier.length; i++) {
      const id = frontier[i]!;
      if (visited.has(id)) continue;
      const c = dist.get(id) ?? Infinity;
      if (c < bestCost) {
        bestCost = c;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    const u = frontier[bestIdx]!;
    frontier.splice(bestIdx, 1);
    if (visited.has(u)) continue;
    visited.add(u);

    const neighbors = graph.unlocks.get(u);
    if (!neighbors) continue;
    for (const v of neighbors) {
      if (ownedIds.has(v) || visited.has(v)) continue;
      const vNode = graph.nodes.get(v);
      if (!vNode) continue;
      relax(v, bestCost + vNode.cost, u);
    }
  }

  const results = new Map<TalentNodeId, ShortestPathResult>();
  for (const [targetId, cost] of dist.entries()) {
    const chain: TalentNodeId[] = [];
    let cur: TalentNodeId | null | undefined = targetId;
    while (cur !== null && cur !== undefined) {
      chain.push(cur);
      cur = prev.get(cur);
    }
    chain.reverse();
    results.set(targetId, { targetId, cost, path: chain });
  }

  return results;
}
