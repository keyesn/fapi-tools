import type { BigNumValue } from '../../core/bignum/bigNum';
import type { SaveFieldMapping } from '../../core/save/types';
import type { WatchlistPriority } from '../../data/mainGameCards';
import type { ShopKind, StrategyMode } from '../../data/upgrades';

export interface CustomFormulaOverride {
  baseCost?: string;
  costMult?: number;
  weightOverride?: number;
}

export interface CustomWatchlistItem {
  id: string;
  name: string;
  costStr: string;
  priority: WatchlistPriority;
}

export type MainGameFilter = 'near' | 'unbought' | 'all';

export interface SaveMeta {
  totalFries: string;
  farmingPrestiges: number;
}

export interface FrySplitterState {
  availableFriesStr: string;
  strategy: StrategyMode;
  uniqueCapPct: number;
  saveForAscension: boolean;
  prioritizeAutoPlot: boolean;
  levels: Record<string, number>;
  liveBonuses: Record<string, string>;
  saveMeta: SaveMeta;
  mainGameBought: (0 | 1)[];
  mainGamePriorities: Record<number, WatchlistPriority>;
  mainGameFilter: MainGameFilter;
  mainGameSearch: string;
  uniqueWatchlist: CustomWatchlistItem[];
  customFormulas: Record<string, CustomFormulaOverride>;
  costOverrides: Record<string, string>;
  savedFieldMapping: SaveFieldMapping | null;
}

export interface PlanStep {
  id: string;
  shop: ShopKind;
  name: string;
  fromLevel: number;
  toLevel: number;
  count: number;
  cost: BigNumValue;
  reason: string;
  isMainGame?: boolean;
  mgIndex?: number;
  isWatchlist?: boolean;
  watchId?: string;
}

export interface AllocationPlan {
  totalFries: BigNumValue;
  spentRegular: BigNumValue;
  spentUnique: BigNumValue;
  remaining: BigNumValue;
  savedReason: string;
  steps: PlanStep[];
}
