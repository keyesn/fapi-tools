import { BigNum } from '../../../core/bignum/bigNum';
import { tryParseBigNumValue } from '../../../core/save/scanner';
import type { SaveImportSession } from '../../../core/save/types';
import { DEFAULT_UPGRADES } from '../../../data/upgrades';
import type { FrySplitterState } from '../types';
import { getEffectiveFormula } from './costFormula';

export interface SaveApplyResult {
  patch: Partial<FrySplitterState>;
  updatedCount: number;
  preservedOverrides: number;
  scaledOverrides: number;
  availableFriesStr: string;
}

/**
 * Pure extractor: maps a decoded global SaveImportSession into a FrySplitterState patch,
 * preserving or scaling existing manual cost overrides cleanly.
 */
export function extractFrySplitterFromSave(
  session: SaveImportSession,
  currentState: FrySplitterState,
): SaveApplyResult {
  const { rootObj, scan, mapping } = session;

  let availableFriesStr = currentState.availableFriesStr;
  const availObj = scan.fryCandidates.find((c) => c.path === mapping.availFryPath);
  if (availObj) {
    availableFriesStr = BigNum.format(availObj.bn);
  }

  const saveMeta = { ...currentState.saveMeta };
  const totalObj = scan.fryCandidates.find((c) => c.path === mapping.totalFryPath);
  if (totalObj) {
    saveMeta.totalFries = BigNum.format(totalObj.bn);
  }
  if (typeof rootObj.FarmingPrestigeDone === 'number') {
    saveMeta.farmingPrestiges = rootObj.FarmingPrestigeDone;
  }

  let mainGameBought = [...currentState.mainGameBought];
  const rawMg = rootObj.FarmingShopUniqueMainGame;
  if (Array.isArray(rawMg) && rawMg.length >= 133) {
    mainGameBought = rawMg.slice(0, 133).map((v) => (v ? 1 : 0));
  }

  const levels = { ...currentState.levels };
  const liveBonuses = { ...currentState.liveBonuses };
  const costOverrides = { ...currentState.costOverrides };

  let updatedCount = 0;
  let preservedOverrides = 0;
  let scaledOverrides = 0;

  for (const upg of DEFAULT_UPGRADES) {
    if (upg.bonusKey && rootObj[upg.bonusKey] !== undefined) {
      const bonusBn = tryParseBigNumValue(rootObj[upg.bonusKey]);
      if (bonusBn && BigNum.gt(bonusBn, BigNum.ZERO)) {
        liveBonuses[upg.id] = BigNum.formatMultiplier(bonusBn);
      }
    }

    const srcPath = upg.shop === 'unique' ? mapping.uniqSourcePath : mapping.regSourcePath;
    const src = scan.upgradeSources.find((s) => s.path === srcPath);
    const chosenKey = mapping.upgradeKeyMap[upg.id];
    if (src && chosenKey) {
      const entry = src.entries.find((e) => e.key === chosenKey);
      if (entry && typeof entry.level === 'number') {
        const prevLvl = currentState.levels[upg.id] ?? 0;
        let newLvl = Math.max(0, entry.level);
        if (upg.maxLevel !== null) newLvl = Math.min(upg.maxLevel, newLvl);

        const existingOverride = costOverrides[upg.id];
        if (existingOverride) {
          if (newLvl === prevLvl) {
            preservedOverrides++;
          } else if (newLvl > prevLvl) {
            const curOverride = BigNum.parse(existingOverride);
            if (BigNum.gt(curOverride, BigNum.ZERO)) {
              const { costMult } = getEffectiveFormula(upg, currentState);
              costOverrides[upg.id] = BigNum.format(
                BigNum.powScale(curOverride, costMult, newLvl - prevLvl),
              );
              scaledOverrides++;
            }
          } else {
            delete costOverrides[upg.id];
          }
        }

        levels[upg.id] = newLvl;
        updatedCount++;
      }
    }
  }

  return {
    patch: {
      availableFriesStr,
      saveMeta,
      mainGameBought,
      levels,
      liveBonuses,
      costOverrides,
      savedFieldMapping: structuredClone(mapping),
    },
    updatedCount,
    preservedOverrides,
    scaledOverrides,
    availableFriesStr,
  };
}
