import { BigNum, type BigNumValue } from '../../../core/bignum/bigNum';
import type { TierBonus } from '../../../data/formulas';
import type { StrategyMode, UpgradeDefinition } from '../../../data/upgrades';
import type { CustomFormulaOverride } from '../types';

export interface EffectiveFormula {
  baseCost: BigNumValue;
  costMult: number;
  weight: number;
  hasCustomCost: boolean;
}

export interface FormulaContext {
  strategy: StrategyMode;
  levels: Record<string, number>;
  customFormulas: Record<string, CustomFormulaOverride>;
  costOverrides: Record<string, string>;
}

export function getEffectiveFormula(
  upg: UpgradeDefinition,
  ctx: Pick<FormulaContext, 'strategy' | 'customFormulas'>,
): EffectiveFormula {
  const custom = ctx.customFormulas[upg.id] ?? {};
  const hasCustomCost = Boolean(custom.baseCost || (custom.costMult && custom.costMult > 1));
  const baseCost = BigNum.parse(custom.baseCost || upg.baseCost);
  const costMult = custom.costMult && custom.costMult > 1 ? Number(custom.costMult) : upg.costMult;
  const weight =
    custom.weightOverride && custom.weightOverride > 0
      ? Number(custom.weightOverride)
      : (upg.weights[ctx.strategy] ?? upg.weights.balanced ?? 1.0);
  return { baseCost, costMult, weight, hasCustomCost };
}

export function getUpgradeTierBonus(upg: UpgradeDefinition, level: number): TierBonus | null {
  if (!upg.tierBonuses || level < 0 || level >= upg.tierBonuses.length) return null;
  return upg.tierBonuses[level] ?? null;
}

export function getUpgradeNextCost(
  upg: UpgradeDefinition,
  simLevel: number,
  ctx: FormulaContext,
  baseLevel: number | null = null,
): BigNumValue | null {
  if (upg.maxLevel !== null && simLevel >= upg.maxLevel) return null;
  const { baseCost, costMult, hasCustomCost } = getEffectiveFormula(upg, ctx);
  const startLvl = baseLevel !== null ? baseLevel : (ctx.levels[upg.id] ?? 0);

  const overrideStr = ctx.costOverrides[upg.id];
  if (overrideStr && simLevel >= startLvl) {
    const overridden = BigNum.parse(overrideStr);
    if (BigNum.gt(overridden, BigNum.ZERO)) {
      const delta = simLevel - startLvl;
      return delta === 0 ? overridden : BigNum.powScale(overridden, costMult, delta);
    }
  }

  if (!hasCustomCost) {
    if (upg.costTable) {
      if (simLevel < 0 || simLevel >= upg.costTable.length) return null;
      const entry = upg.costTable[simLevel];
      return entry !== undefined ? BigNum.parse(entry) : null;
    }
    if (upg.costFormula) {
      const { c0, c1, r0, r1, flatOffset = 0 } = upg.costFormula;
      return BigNum.fapiPolyPow(c0, c1, r0, r1, simLevel, flatOffset);
    }
  }

  if (upg.manualCostOnly && !BigNum.gt(baseCost, BigNum.ZERO)) return null;
  if (!BigNum.gt(baseCost, BigNum.ZERO)) return null;
  return BigNum.powScale(baseCost, costMult, simLevel);
}
