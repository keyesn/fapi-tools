import { BigNum, type BigNumValue } from '../../../core/bignum/bigNum';
import { FAPI_EXACT_DATA } from '../../../data/formulas';
import {
  UNIQUE_MAIN_GAME_CATALOG,
  type MainGameCard,
  type WatchlistPriority,
} from '../../../data/mainGameCards';
import {
  DEFAULT_UPGRADES,
  WATCHLIST_PRIORITIES,
  type UpgradeDefinition,
} from '../../../data/upgrades';
import type { AllocationPlan, CustomWatchlistItem, FrySplitterState, PlanStep } from '../types';
import { getEffectiveFormula, getUpgradeNextCost, getUpgradeTierBonus } from './costFormula';

export function getMainGameCardPriority(
  card: MainGameCard,
  overrides: Record<number, WatchlistPriority>,
): WatchlistPriority {
  return overrides[card.index] ?? card.defaultPriority ?? 'standard';
}

export type OptimizerInputState = Pick<
  FrySplitterState,
  | 'availableFriesStr'
  | 'strategy'
  | 'uniqueCapPct'
  | 'saveForAscension'
  | 'prioritizeAutoPlot'
  | 'levels'
  | 'mainGameBought'
  | 'mainGamePriorities'
  | 'uniqueWatchlist'
  | 'customFormulas'
  | 'costOverrides'
>;

export function computeAllocationPlan(state: OptimizerInputState): AllocationPlan {
  const totalFries = BigNum.parse(state.availableFriesStr);
  let remaining: BigNumValue = { ...totalFries };

  const baseLevels: Record<string, number> = { ...state.levels };
  const simLevels: Record<string, number> = { ...state.levels };
  const simMainGameBought: (0 | 1)[] =
    Array.isArray(state.mainGameBought) && state.mainGameBought.length === 133
      ? [...state.mainGameBought]
      : [...FAPI_EXACT_DATA.mainGameDefaultBought];

  let spentRegular: BigNumValue = { ...BigNum.ZERO };
  let spentUnique: BigNumValue = { ...BigNum.ZERO };
  let savedReason = 'Remainder after affordable upgrades';

  const steps: PlanStep[] = [];

  const formulaCtx = {
    strategy: state.strategy,
    levels: baseLevels,
    customFormulas: state.customFormulas,
    costOverrides: state.costOverrides,
  };

  const recordBuy = (upg: UpgradeDefinition, cost: BigNumValue, reason = ''): void => {
    const curLvl = simLevels[upg.id] ?? 0;
    simLevels[upg.id] = curLvl + 1;
    remaining = BigNum.sub(remaining, cost);
    if (upg.shop === 'regular') {
      spentRegular = BigNum.add(spentRegular, cost);
    } else {
      spentUnique = BigNum.add(spentUnique, cost);
    }

    const existing = steps.find((s) => s.id === upg.id);
    if (existing) {
      existing.toLevel = curLvl + 1;
      existing.cost = BigNum.add(existing.cost, cost);
      existing.count += 1;
    } else {
      steps.push({
        id: upg.id,
        shop: upg.shop,
        name: upg.name,
        fromLevel: curLvl,
        toLevel: curLvl + 1,
        count: 1,
        cost: { ...cost },
        reason,
      });
    }
  };

  const recordMainGameBuy = (card: MainGameCard, reason = ''): void => {
    simMainGameBought[card.index] = 1;
    remaining = BigNum.sub(remaining, card.costBn);
    spentUnique = BigNum.add(spentUnique, card.costBn);
    steps.push({
      id: `mg_${card.index}`,
      shop: 'unique',
      isMainGame: true,
      mgIndex: card.index,
      name: card.name,
      fromLevel: 0,
      toLevel: 1,
      count: 1,
      cost: { ...card.costBn },
      reason,
    });
  };

  // Step 1: Automatic Breakpoint Exception for Extra Ascension Points
  if (state.saveForAscension) {
    const unboughtAsc = UNIQUE_MAIN_GAME_CATALOG.filter(
      (c) =>
        c.type === 'AscensionPoint' &&
        !simMainGameBought[c.index] &&
        getMainGameCardPriority(c, state.mainGamePriorities) !== 'skip',
    ).sort((a, b) => BigNum.compare(a.costBn, b.costBn));

    for (const ascCard of unboughtAsc) {
      if (BigNum.lte(ascCard.costBn, remaining)) {
        recordMainGameBuy(ascCard, 'Milestone breakpoint (+1 permanent Ascension Pt)');
      } else {
        const threshold75 = BigNum.mul(ascCard.costBn, BigNum.fromNumber(0.75));
        if (BigNum.gte(remaining, threshold75)) {
          savedReason = `Saving for ${ascCard.name} (${BigNum.format(ascCard.costBn)})`;
          return {
            totalFries,
            spentRegular,
            spentUnique,
            remaining,
            savedReason,
            steps,
          };
        }
        break;
      }
    }
  }

  // Step 1b: Auto Plot Priority
  const autoPlotUpg = DEFAULT_UPGRADES.find((u) => u.id === 'reg_auto_plot');
  if (autoPlotUpg && state.prioritizeAutoPlot) {
    for (let guard = 0; guard < 12; guard++) {
      const apCost = getUpgradeNextCost(
        autoPlotUpg,
        simLevels[autoPlotUpg.id] ?? 0,
        formulaCtx,
        baseLevels[autoPlotUpg.id] ?? 0,
      );
      if (!apCost || BigNum.gt(apCost, remaining)) break;
      recordBuy(autoPlotUpg, apCost, 'Top utility priority (full plot automation)');
    }
  }

  // Step 2: Unique French Fry Corner Soft Cap + 133 Main Game Cards + Custom Watchlist
  const uniqueBudgetCap = BigNum.mul(totalFries, BigNum.fromNumber(state.uniqueCapPct / 100));
  const uniqueUpgrades = DEFAULT_UPGRADES.filter(
    (u) => u.shop === 'unique' && u.id !== 'uniq_main_game',
  );
  const simBoughtWatchlist: Record<string, boolean> = {};

  type BestCandidate =
    | { kind: 'farm'; item: UpgradeDefinition; cost: BigNumValue; weight: number }
    | {
        kind: 'maingame';
        item: MainGameCard;
        cost: BigNumValue;
        weight: number;
        priority: WatchlistPriority;
        exceededCap: boolean;
      }
    | {
        kind: 'watchlist';
        item: CustomWatchlistItem;
        cost: BigNumValue;
        weight: number;
        priority: WatchlistPriority;
        exceededCap: boolean;
      };

  for (let guard = 0; guard < 300; guard++) {
    let best: BestCandidate | null = null;
    let bestScore = -Infinity;

    // 2a) Discrete Unique Farm tiers
    for (const upg of uniqueUpgrades) {
      const simLvl = simLevels[upg.id] ?? 0;
      const cost = getUpgradeNextCost(upg, simLvl, formulaCtx, baseLevels[upg.id] ?? 0);
      if (!cost || BigNum.gt(cost, remaining)) continue;

      const projectedUnique = BigNum.add(spentUnique, cost);
      if (BigNum.gt(projectedUnique, uniqueBudgetCap)) continue;

      const { weight } = getEffectiveFormula(upg, formulaCtx);
      const score = Math.log10(Math.max(weight, 1e-6)) - BigNum.log10(cost);
      if (score > bestScore) {
        bestScore = score;
        best = { kind: 'farm', item: upg, cost, weight };
      }
    }

    // 2b) All 133 Built-In Unique Main Game Cards
    for (const card of UNIQUE_MAIN_GAME_CATALOG) {
      if (simMainGameBought[card.index]) continue;
      const prio = getMainGameCardPriority(card, state.mainGamePriorities);
      if (prio === 'skip') continue;
      if (!BigNum.gt(card.costBn, BigNum.ZERO) || BigNum.gt(card.costBn, remaining)) continue;

      const projectedUnique = BigNum.add(spentUnique, card.costBn);
      const exceedsCap = BigNum.gt(projectedUnique, uniqueBudgetCap);
      const isMilestoneException = prio === 'milestone' && state.strategy === 'balanced';
      if (exceedsCap && !isMilestoneException) continue;

      const pMeta = WATCHLIST_PRIORITIES[prio];
      const weight = pMeta.weights[state.strategy] ?? pMeta.weights.balanced ?? 1.0;
      if (weight <= 0) continue;
      const score = Math.log10(Math.max(weight, 1e-6)) - BigNum.log10(card.costBn);
      if (score > bestScore) {
        bestScore = score;
        best = {
          kind: 'maingame',
          item: card,
          cost: card.costBn,
          weight,
          priority: prio,
          exceededCap: exceedsCap,
        };
      }
    }

    // 2c) Optional Custom Watchlist boxes
    for (const item of state.uniqueWatchlist ?? []) {
      if (simBoughtWatchlist[item.id]) continue;
      const cost = BigNum.parse(item.costStr);
      if (!BigNum.gt(cost, BigNum.ZERO) || BigNum.gt(cost, remaining)) continue;

      const projectedUnique = BigNum.add(spentUnique, cost);
      const exceedsCap = BigNum.gt(projectedUnique, uniqueBudgetCap);
      const isMilestoneException = item.priority === 'milestone' && state.strategy === 'balanced';
      if (exceedsCap && !isMilestoneException) continue;

      const pMeta = WATCHLIST_PRIORITIES[item.priority] ?? WATCHLIST_PRIORITIES.high;
      const weight = pMeta.weights[state.strategy] ?? pMeta.weights.balanced ?? 1.5;
      if (weight <= 0) continue;
      const score = Math.log10(Math.max(weight, 1e-6)) - BigNum.log10(cost);
      if (score > bestScore) {
        bestScore = score;
        best = {
          kind: 'watchlist',
          item,
          cost,
          weight,
          priority: item.priority,
          exceededCap: exceedsCap,
        };
      }
    }

    if (!best) break;

    if (best.kind === 'maingame') {
      const pLabel = WATCHLIST_PRIORITIES[best.priority].label;
      const effectSuffix = best.item.effect ? ` • ${best.item.effect}` : '';
      const mgReason = best.exceededCap
        ? `Main Game Milestone${effectSuffix} (exceeds ${state.uniqueCapPct}% cap in Balanced)`
        : `Main Game (${pLabel})${effectSuffix} • Under ${state.uniqueCapPct}% cap`;
      recordMainGameBuy(best.item, mgReason);
    } else if (best.kind === 'watchlist') {
      simBoughtWatchlist[best.item.id] = true;
      remaining = BigNum.sub(remaining, best.cost);
      spentUnique = BigNum.add(spentUnique, best.cost);
      const pLabel = WATCHLIST_PRIORITIES[best.priority].label;
      const watchReason = best.exceededCap
        ? `Custom Milestone (exceeds ${state.uniqueCapPct}% cap in Balanced mode)`
        : `Custom (${pLabel}) • Under ${state.uniqueCapPct}% Unique cap`;
      steps.push({
        id: best.item.id,
        shop: 'unique',
        isWatchlist: true,
        watchId: best.item.id,
        name: best.item.name,
        fromLevel: 0,
        toLevel: 1,
        count: 1,
        cost: { ...best.cost },
        reason: watchReason,
      });
    } else {
      const nextTierBonus = getUpgradeTierBonus(best.item, simLevels[best.item.id] ?? 0);
      const multNote =
        nextTierBonus === 'POW'
          ? ' • POW tier'
          : nextTierBonus
            ? ` • ×${nextTierBonus} tier`
            : ` • ${best.weight.toFixed(2)}× value`;
      recordBuy(best.item, best.cost, `Under ${state.uniqueCapPct}% Unique cap${multNote}`);
    }
  }

  // Step 3: Greedy Marginal ROI Loop for French Fry Corner
  const regularUpgrades = DEFAULT_UPGRADES.filter((u) => u.shop === 'regular');

  for (let guard = 0; guard < 600; guard++) {
    let bestReg: UpgradeDefinition | null = null;
    let bestRegCost: BigNumValue | null = null;
    let bestRegWeight = 1;
    let bestRegScore = -Infinity;

    for (const upg of regularUpgrades) {
      const cost = getUpgradeNextCost(
        upg,
        simLevels[upg.id] ?? 0,
        formulaCtx,
        baseLevels[upg.id] ?? 0,
      );
      if (!cost || BigNum.gt(cost, remaining)) continue;

      const { weight } = getEffectiveFormula(upg, formulaCtx);
      const score = Math.log10(Math.max(weight, 1e-6)) - BigNum.log10(cost);
      if (score > bestRegScore) {
        bestRegScore = score;
        bestReg = upg;
        bestRegCost = cost;
        bestRegWeight = weight;
      }
    }

    if (!bestReg || !bestRegCost) break;
    const regReason =
      bestRegWeight >= 2.0
        ? `Top Fry ROI (${bestRegWeight.toFixed(2)}× value weight)`
        : bestRegWeight <= 0.25
          ? `Cheap leftover ROI (${bestRegWeight.toFixed(2)}× low-priority weight)`
          : `Strong value vs cost (${bestRegWeight.toFixed(2)}× value weight)`;
    recordBuy(bestReg, bestRegCost, regReason);
  }

  return {
    totalFries,
    spentRegular,
    spentUnique,
    remaining,
    savedReason,
    steps,
  };
}
