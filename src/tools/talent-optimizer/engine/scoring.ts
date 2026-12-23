import {
  FAPI_CLASS_BY_ID,
  type FapiClassId,
  type TalentNodeDef,
  type TalentStatKey,
} from '../../../data/talentTree';
import type { OptimizationGoalPreset, TalentStatWeights } from '../types';

export const ALL_TALENT_STAT_KEYS: readonly TalentStatKey[] = [
  'reincarnation',
  'classExp',
  'classAttribute',
  'classUltimate',
  'allBonuses',
  'allStats',
  'potato',
  'fightingEfficiency',
  'deathPerk',
  'confectionExp',
  'dropChance',
  'critDamage',
  'wormQty',
  'wormChance',
  'larvaQty',
  'milkBonus',
  'petLevelExp',
  'brewExp',
  'residue',
  'str',
  'con',
  'dex',
  'agi',
  'lck',
];

function makeWeights(overrides: Partial<TalentStatWeights>): TalentStatWeights {
  const base: TalentStatWeights = {
    str: 1,
    con: 1,
    dex: 1,
    agi: 1,
    lck: 1,
    potato: 2,
    classExp: 4,
    fightingEfficiency: 2,
    deathPerk: 2,
    wormChance: 1,
    confectionExp: 2,
    wormQty: 2,
    larvaQty: 2,
    critDamage: 2,
    dropChance: 3,
    milkBonus: 3,
    petLevelExp: 4,
    brewExp: 3,
    residue: 3,
    reincarnation: 10,
    classAttribute: 6,
    allStats: 4,
    allBonuses: 6,
    classUltimate: 5,
  };
  return { ...base, ...overrides };
}

export function getPresetWeights(
  preset: OptimizationGoalPreset,
  classId: FapiClassId,
): TalentStatWeights {
  const cls = FAPI_CLASS_BY_ID[classId];
  switch (preset) {
    case 'reincarnation': {
      const weights = makeWeights({
        reincarnation: 15,
        classExp: 8,
        classAttribute: 7,
        allBonuses: 7,
        allStats: 4,
        petLevelExp: 5,
        milkBonus: 4,
        brewExp: 4,
        residue: 4,
        dropChance: 3,
      });
      weights[cls.primaryStat] = Math.max(weights[cls.primaryStat], 2);
      return weights;
    }

    case 'class_exp':
      return makeWeights({
        classExp: 15,
        reincarnation: 10,
        classAttribute: 8,
        allBonuses: 7,
        confectionExp: 6,
        petLevelExp: 6,
        brewExp: 5,
        potato: 3,
        str: 1,
        con: 1,
        dex: 1,
        agi: 1,
        lck: 1,
      });

    case 'farming': {
      const weights = makeWeights({
        reincarnation: 8,
        dropChance: 10,
        wormQty: 9,
        larvaQty: 9,
        milkBonus: 10,
        residue: 10,
        petLevelExp: 9,
        brewExp: 8,
        potato: 6,
        wormChance: 6,
        allBonuses: 8,
        classUltimate: 7,
      });
      weights[cls.secondaryStat] = 12;
      return weights;
    }

    case 'challenge': {
      const weights = makeWeights({
        reincarnation: 0,
        classExp: 1,
        classAttribute: 10,
        classUltimate: 10,
        allStats: 12,
        allBonuses: 8,
        fightingEfficiency: 11,
        critDamage: 9,
        str: 7,
        con: 7,
        dex: 7,
        agi: 7,
        lck: 5,
        potato: 4,
        deathPerk: 4,
        dropChance: 2,
        wormQty: 0,
        wormChance: 0,
        larvaQty: 0,
        milkBonus: 0,
        petLevelExp: 0,
        brewExp: 0,
        residue: 0,
        confectionExp: 1,
      });
      weights[cls.primaryStat] = 11;
      return weights;
    }

    case 'custom':
    default:
      return makeWeights({});
  }
}

/**
 * Normalizes a stat's raw value into comparable "tier units" so flat/percent/big/giant
 * nodes compare fairly when multiplied by user weights.
 */
function normalizeBonusMagnitude(
  stat: TalentStatKey,
  value: number,
  tier: TalentNodeDef['tier'],
): number {
  if (stat === 'classAttribute' || stat === 'classUltimate') {
    return value * 4;
  }
  if (stat === 'reincarnation') {
    return (value / 25) * 6;
  }
  if (stat === 'allStats' || stat === 'allBonuses') {
    return (value / 10) * 5;
  }
  if (stat === 'critDamage') {
    return (value / 90) * 3;
  }
  const tierScale = tier === 'giant' ? 1.35 : tier === 'big' ? 1.15 : 1.0;
  return (value / 5) * tierScale;
}

export function scoreNode(node: TalentNodeDef, weights: TalentStatWeights): number {
  let total = 0;
  for (const bonus of node.bonuses) {
    const w = weights[bonus.stat] ?? 0;
    if (w <= 0) continue;
    total += w * normalizeBonusMagnitude(bonus.stat, bonus.value, node.tier);
  }
  return total;
}
