import { describe, expect, it } from 'vitest';
import { BigNum } from '../../../../src/core/bignum/bigNum';
import { FAPI_EXACT_DATA } from '../../../../src/data/formulas';
import { DEFAULT_UPGRADES } from '../../../../src/data/upgrades';
import { computeAllocationPlan } from '../../../../src/tools/fry-splitter/engine/optimizer';
import type { FrySplitterState } from '../../../../src/tools/fry-splitter/types';

function createDefaultTestState(overrides: Partial<FrySplitterState> = {}): FrySplitterState {
  const levels: Record<string, number> = {};
  const liveBonuses: Record<string, string> = {};
  for (const u of DEFAULT_UPGRADES) {
    levels[u.id] = u.defaultLevel;
    if (u.defaultBonus) liveBonuses[u.id] = u.defaultBonus;
  }
  return {
    availableFriesStr: '2.17e19',
    strategy: 'balanced',
    uniqueCapPct: 10,
    saveForAscension: true,
    prioritizeAutoPlot: true,
    levels,
    liveBonuses,
    saveMeta: { totalFries: '2.75e19', farmingPrestiges: 16 },
    mainGameBought: [...FAPI_EXACT_DATA.mainGameDefaultBought],
    mainGamePriorities: {},
    mainGameFilter: 'near',
    mainGameSearch: '',
    uniqueWatchlist: [],
    customFormulas: {},
    costOverrides: {},
    savedFieldMapping: null,
    ...overrides,
  };
}

describe('Fry Splitter optimizer engine', () => {
  it('produces a valid non-empty allocation plan for default 2.17e19 budget', () => {
    const state = createDefaultTestState();
    const plan = computeAllocationPlan(state);

    expect(plan.steps.length).toBeGreaterThan(0);
    const totalSpent = BigNum.add(plan.spentRegular, plan.spentUnique);
    expect(BigNum.lte(totalSpent, plan.totalFries)).toBe(true);
    expect(BigNum.gte(plan.remaining, BigNum.ZERO)).toBe(true);
  });

  it('respects the Unique Corner budget cap when no milestone override triggers', () => {
    const state = createDefaultTestState({
      strategy: 'farm',
      uniqueCapPct: 10,
      saveForAscension: false,
    });
    const plan = computeAllocationPlan(state);
    const cap = BigNum.mul(plan.totalFries, BigNum.fromNumber(0.1));
    expect(BigNum.lte(plan.spentUnique, cap)).toBe(true);
  });

  it('holds fries when within 75% of an unbought Extra Ascension Point', () => {
    const bought = [...FAPI_EXACT_DATA.mainGameDefaultBought];
    bought[17] = 0; // Ascension Point #2 costs 5e9
    const state = createDefaultTestState({
      availableFriesStr: '4e9', // 80% of 5e9
      saveForAscension: true,
      mainGameBought: bought,
    });
    const plan = computeAllocationPlan(state);
    expect(plan.steps).toHaveLength(0);
    expect(plan.savedReason).toContain('Extra Ascension Point');
  });
});
