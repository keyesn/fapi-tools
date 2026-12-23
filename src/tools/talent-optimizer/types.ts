import type {
  FapiClassId,
  TalentNodeId,
  TalentNodeTier,
  TalentSector,
  TalentStatKey,
} from '../../data/talentTree';

export type OptimizationGoalPreset =
  'reincarnation' | 'class_exp' | 'farming' | 'challenge' | 'custom';

export type PriorityMode = 'adaptive' | 'strict';
export type PlanBuildMode = 'fresh' | 'continue';

export type TalentStatWeights = Record<TalentStatKey, number>;

export type T2SectorUnlocks = Record<TalentSector, boolean>;

export interface TalentLoadoutSummary {
  readonly slot: 1 | 2;
  readonly name: string;
  readonly pointsUsed: number;
  readonly nodeCount: number;
}

export interface TalentSaveSnapshot {
  readonly currentClass: FapiClassId;
  readonly totalTalentPoints: number;
  readonly permaTalentPoints: number;
  readonly normalTalentPoints: number;
  readonly rewardTalentPoints: number;
  readonly talentPointsInvested: number;
  readonly currentTalentPoints: number;
  readonly t2Unlocks: T2SectorUnlocks;
  readonly ownedNodeIds: readonly TalentNodeId[];
  readonly ownedPoints: number;
  readonly loadoutsByClass: Readonly<Record<FapiClassId, readonly TalentLoadoutSummary[]>>;
  readonly importedAt: number;
}

export interface TalentOptimizerConfig {
  readonly classId: FapiClassId;
  readonly totalBudget: number;
  readonly permaPoints: number;
  readonly t2Unlocks: T2SectorUnlocks;
  readonly buildMode: PlanBuildMode;
  readonly priorityMode: PriorityMode;
  readonly preset: OptimizationGoalPreset;
  readonly weights: TalentStatWeights;
  readonly pinnedNodeIds: readonly TalentNodeId[];
  readonly excludedNodeIds: readonly TalentNodeId[];
  readonly saveOwnedNodeIds: readonly TalentNodeId[];
}

export type StepReason = 'start' | 'pinned' | 'target' | 'bridge' | 't2_gate_filler' | 'filler';

export interface BuyOrderStep {
  readonly stepNumber: number;
  readonly nodeId: TalentNodeId;
  readonly cost: number;
  readonly cumulativePoints: number;
  readonly nodeScore: number;
  readonly reason: StepReason;
  readonly isPermaCovered: boolean;
  readonly isAlreadyOwned: boolean;
}

export interface StatTotalSummary {
  readonly stat: TalentStatKey;
  readonly label: string;
  readonly plannedValue: number;
  readonly currentValue: number;
  readonly delta: number;
  readonly unit: 'flat' | 'percent';
}

export interface SaveDiffSummary {
  readonly keptCount: number;
  readonly addedCount: number;
  readonly removedCount: number;
  readonly requiresRespec: boolean;
}

export interface TalentPlanResult {
  readonly classId: FapiClassId;
  readonly steps: readonly BuyOrderStep[];
  readonly plannedNodeIds: readonly TalentNodeId[];
  readonly totalPointsSpent: number;
  readonly remainingPoints: number;
  readonly permaStepsCount: number;
  readonly tierCounts: Readonly<Record<TalentNodeTier, number>>;
  readonly t2Count: number;
  readonly statTotals: readonly StatTotalSummary[];
  readonly saveDiff: SaveDiffSummary;
}
