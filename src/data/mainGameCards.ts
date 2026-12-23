import { BigNum, type BigNumValue } from '../core/bignum/bigNum';
import { FAPI_EXACT_DATA } from './formulas';

export type WatchlistPriority = 'milestone' | 'high' | 'standard' | 'skip';

export interface MainGameTypeMeta {
  readonly label: string;
  readonly effect: string;
  readonly defaultPriority: WatchlistPriority;
}

export interface MainGameCard {
  readonly index: number;
  readonly type: string;
  readonly costStr: string;
  readonly costBn: BigNumValue;
  readonly tierNum: number;
  readonly tierTotal: number;
  readonly name: string;
  readonly effect: string;
  readonly defaultPriority: WatchlistPriority;
}

export const MAIN_GAME_TYPES: Readonly<Record<string, MainGameTypeMeta>> = {
  AscensionPoint: {
    label: 'Extra Ascension Point',
    effect: '+1 permanent Ascension Pt',
    defaultPriority: 'milestone',
  },
  ExpeditionSlot: {
    label: 'Expedition Slot',
    effect: '+1 Expedition slot',
    defaultPriority: 'milestone',
  },
  OutpostLimit: {
    label: 'Outpost Limit',
    effect: '+1 Outpost limit',
    defaultPriority: 'milestone',
  },
  TownBuilder: {
    label: 'Town Builder',
    effect: '+1 Town Builder',
    defaultPriority: 'milestone',
  },
  MinimumRarity: {
    label: 'Minimum Item Rarity',
    effect: '+1 min item rarity',
    defaultPriority: 'high',
  },
  MinimumRating: {
    label: 'Minimum Item Rating',
    effect: '+1 min item rating',
    defaultPriority: 'high',
  },
  ReincarnationPtsBonus: {
    label: 'Reincarnation Pts Bonus',
    effect: '+10% Reincarnation Pts',
    defaultPriority: 'high',
  },
  PetDropChance: {
    label: 'Pet Drop Chance',
    effect: '+20% additive pet drop',
    defaultPriority: 'high',
  },
  CardPowerTransferReduction: {
    label: 'Card Power Transfer',
    effect: '-10% transfer loss',
    defaultPriority: 'high',
  },
  SweetPotato: {
    label: 'Sweet Potato Bonus',
    effect: 'Sweet Potato boost',
    defaultPriority: 'high',
  },
  SkullPowder: {
    label: 'Skull Powder Bonus',
    effect: 'Skull Powder boost',
    defaultPriority: 'high',
  },
  EnhancingBonus: {
    label: 'Enhancing Bonus',
    effect: 'Equipment enhance boost',
    defaultPriority: 'standard',
  },
  MaterialConversion: {
    label: 'Material Conversion',
    effect: 'Better material ratio',
    defaultPriority: 'standard',
  },
  ExpeditionTokenBonus: {
    label: 'Expedition Token Bonus',
    effect: '+5% Expedition tokens',
    defaultPriority: 'standard',
  },
  PetLoadout: {
    label: 'Pet Loadout Slot',
    effect: '+1 Pet Loadout preset',
    defaultPriority: 'standard',
  },
  ExpeditionLoadout: {
    label: 'Expedition Loadout Slot',
    effect: '+1 Expedition preset',
    defaultPriority: 'standard',
  },
  MineralChance: {
    label: 'Outpost Mineral Chance',
    effect: '+5% mineral chance',
    defaultPriority: 'standard',
  },
  BuildingTimeReduction: {
    label: 'Town Build Time',
    effect: '-10% build time',
    defaultPriority: 'standard',
  },
  OutpostDropChance: {
    label: 'Outpost Drop Chance',
    effect: '+0.05% drop chance',
    defaultPriority: 'standard',
  },
  ImprovedMining: {
    label: 'Improved Mining',
    effect: '-2% mining slowdown',
    defaultPriority: 'standard',
  },
  SweetPotatoReduction: {
    label: 'Sweet Potato Reduction',
    effect: 'Sweet Potato cost down',
    defaultPriority: 'standard',
  },
  SkullPowderReduction: {
    label: 'Skull Powder Reduction',
    effect: 'Skull Powder cost down',
    defaultPriority: 'standard',
  },
};

export const UNIQUE_MAIN_GAME_CATALOG: readonly MainGameCard[] = (() => {
  const totals: Record<string, number> = {};
  for (const [, type] of FAPI_EXACT_DATA.mainGameCatalog) {
    totals[type] = (totals[type] ?? 0) + 1;
  }
  const seen: Record<string, number> = {};
  return FAPI_EXACT_DATA.mainGameCatalog.map(([index, type, costStr]) => {
    const tierNum = (seen[type] ?? 0) + 1;
    seen[type] = tierNum;
    const meta = MAIN_GAME_TYPES[type] ?? {
      label: type,
      effect: '',
      defaultPriority: 'standard' as WatchlistPriority,
    };
    const tierTotal = totals[type] ?? 1;
    return {
      index,
      type,
      costStr,
      costBn: BigNum.parse(costStr),
      tierNum,
      tierTotal,
      name: tierTotal > 1 ? `${meta.label} #${tierNum}` : meta.label,
      effect: meta.effect,
      defaultPriority: meta.defaultPriority,
    };
  });
})();
