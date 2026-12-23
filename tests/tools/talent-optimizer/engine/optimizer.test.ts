import { describe, expect, it } from 'vitest';
import {
  MAX_TALENT_POINTS_PER_CLASS,
  TALENT_NODE_BY_ID,
  type FapiClassId,
  type TalentNodeId,
} from '../../../../src/data/talentTree';
import { isNodeImmediatelyPurchasable } from '../../../../src/tools/talent-optimizer/engine/graph';
import { optimizeTalentTree } from '../../../../src/tools/talent-optimizer/engine/optimizer';
import { createDefaultT2Unlocks } from '../../../../src/tools/talent-optimizer/engine/saveExtractor';
import { getPresetWeights } from '../../../../src/tools/talent-optimizer/engine/scoring';
import type { TalentOptimizerConfig } from '../../../../src/tools/talent-optimizer/types';

function makeConfig(overrides: Partial<TalentOptimizerConfig> = {}): TalentOptimizerConfig {
  const classId: FapiClassId = overrides.classId ?? 5;
  const preset = overrides.preset ?? 'reincarnation';
  return {
    classId,
    totalBudget: 500,
    permaPoints: 100,
    t2Unlocks: createDefaultT2Unlocks(true),
    buildMode: 'fresh',
    priorityMode: 'adaptive',
    preset,
    weights: getPresetWeights(preset, classId),
    pinnedNodeIds: [],
    excludedNodeIds: [],
    saveOwnedNodeIds: [],
    ...overrides,
  };
}

describe('talent-optimizer engine', () => {
  it.each([0, 50, 250, 800, 2000, MAX_TALENT_POINTS_PER_CLASS])(
    'produces a strictly legal, connected, T2-gate-compliant buy order for budget %i',
    (budget) => {
      const config = makeConfig({ totalBudget: budget, permaPoints: Math.min(200, budget) });
      const plan = optimizeTalentTree(config);

      expect(plan.totalPointsSpent).toBeLessThanOrEqual(budget);
      expect(plan.totalPointsSpent + plan.remainingPoints).toBe(budget);

      // Replay every single step in order and verify exact in-game legality
      const owned = new Set<TalentNodeId>();
      let spent = 0;
      for (const step of plan.steps) {
        const node = TALENT_NODE_BY_ID.get(step.nodeId);
        expect(node).toBeDefined();
        expect(isNodeImmediatelyPurchasable(node!, owned, spent, config.classId)).toBe(true);
        owned.add(step.nodeId);
        spent += node!.cost;
        expect(step.cumulativePoints).toBe(spent);
      }
      expect(spent).toBe(plan.totalPointsSpent);
    },
  );

  it('prioritizes Reincarnation nodes in reincarnation preset and skips them in challenge preset', () => {
    const pushPlan = optimizeTalentTree(
      makeConfig({ totalBudget: 600, preset: 'reincarnation', classId: 1 }),
    );
    const challengePlan = optimizeTalentTree(
      makeConfig({ totalBudget: 600, preset: 'challenge', classId: 1 }),
    );

    const pushReinc =
      pushPlan.statTotals.find((s) => s.stat === 'reincarnation')?.plannedValue ?? 0;
    const chalReinc =
      challengePlan.statTotals.find((s) => s.stat === 'reincarnation')?.plannedValue ?? 0;

    expect(pushReinc).toBeGreaterThan(0);
    expect(pushReinc).toBeGreaterThan(chalReinc);
  });

  it('supports strict priority tier mode without violating legality', () => {
    const config = makeConfig({ totalBudget: 900, priorityMode: 'strict', classId: 2 });
    const plan = optimizeTalentTree(config);
    expect(plan.steps.length).toBeGreaterThan(0);
    expect(plan.totalPointsSpent).toBeLessThanOrEqual(900);

    const owned = new Set<TalentNodeId>();
    let spent = 0;
    for (const step of plan.steps) {
      const node = TALENT_NODE_BY_ID.get(step.nodeId)!;
      expect(isNodeImmediatelyPurchasable(node, owned, spent, config.classId)).toBe(true);
      owned.add(step.nodeId);
      spent += node.cost;
    }
  });

  it('honors pinned and excluded node constraints', () => {
    const plan = optimizeTalentTree(
      makeConfig({
        classId: 1,
        totalBudget: 400,
        pinnedNodeIds: ['G1'],
        excludedNodeIds: ['B1'],
      }),
    );
    expect(plan.plannedNodeIds).toContain('G1');
    expect(plan.plannedNodeIds).not.toContain('B1');
  });

  it('preserves currently owned save nodes in continue mode (no respec)', () => {
    const existing: TalentNodeId[] = ['S229', 'S233', 'S230'];
    const plan = optimizeTalentTree(
      makeConfig({
        classId: 5,
        totalBudget: 150,
        buildMode: 'continue',
        saveOwnedNodeIds: existing,
      }),
    );
    for (const id of existing) {
      expect(plan.plannedNodeIds).toContain(id);
    }
    expect(plan.saveDiff.requiresRespec).toBe(false);
    expect(plan.saveDiff.removedCount).toBe(0);
    expect(plan.saveDiff.addedCount).toBeGreaterThan(0);
  });
});
