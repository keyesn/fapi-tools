import { describe, expect, it } from 'vitest';
import {
  FAPI_CLASSES,
  T2_GATE_BASE_POINTS,
  TALENT_NODE_BY_ID,
  type TalentNodeId,
} from '../../../../src/data/talentTree';
import {
  buildEligibleGraph,
  computePointSpentRequired,
  computeShortestPaths,
  isNodeImmediatelyPurchasable,
} from '../../../../src/tools/talent-optimizer/engine/graph';
import { createDefaultT2Unlocks } from '../../../../src/tools/talent-optimizer/engine/saveExtractor';

describe('talent-optimizer graph utilities', () => {
  it('reaches all 452 eligible nodes for every class when all T2 sectors are unlocked', () => {
    const unlocks = createDefaultT2Unlocks(true);
    for (const cls of FAPI_CLASSES) {
      const graph = buildEligibleGraph(cls.id, unlocks, new Set());
      expect(graph.nodes.size).toBe(452);

      const paths = computeShortestPaths(graph, new Set(), true, 10_000);
      expect(paths.size).toBe(452);
    }
  });

  it('excludes locked T2 sectors from the eligible graph', () => {
    const unlocks = createDefaultT2Unlocks(false);
    const graph = buildEligibleGraph(1, unlocks, new Set());
    // 452 - 138 T2 nodes = 314 T1 nodes per class
    expect(graph.nodes.size).toBe(314);
    for (const node of graph.nodes.values()) {
      expect(node.tierGate).toBe(1);
    }
  });

  it('computes exact in-game PointSpentRequiredCalc T2 gate', () => {
    expect(computePointSpentRequired(new Set())).toBe(T2_GATE_BASE_POINTS);

    // S43 = T2 small (+15), B10 = T2 big (+30), G4 = T2 giant (+50)
    const owned = new Set<TalentNodeId>(['S1', 'S43', 'B10', 'G4']);
    expect(computePointSpentRequired(owned)).toBe(500 + 15 + 30 + 50);
  });

  it('blocks T2 node purchases until TalentPointsInvested >= PointSpentRequired', () => {
    const t2Node = TALENT_NODE_BY_ID.get('S43')!;
    // S26 is a direct prerequisite of S43
    const owned = new Set<TalentNodeId>(['S26']);
    expect(isNodeImmediatelyPurchasable(t2Node, owned, 495, 1)).toBe(false);
    expect(isNodeImmediatelyPurchasable(t2Node, owned, 500, 1)).toBe(true);
  });

  it('respects excluded nodes when computing shortest paths', () => {
    const unlocks = createDefaultT2Unlocks(true);
    const graph = buildEligibleGraph(1, unlocks, new Set<TalentNodeId>(['S1']));
    expect(graph.nodes.has('S1')).toBe(false);
    const paths = computeShortestPaths(graph, new Set(), true, 100);
    expect(paths.has('S1')).toBe(false);
    expect(paths.has('S2')).toBe(true);
  });
});
