import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MAX_TALENT_POINTS_PER_CLASS,
  type FapiClassId,
  type TalentNodeId,
  type TalentSector,
  type TalentStatKey,
} from '../../../data/talentTree';
import { createDefaultT2Unlocks } from '../engine/saveExtractor';
import { getPresetWeights } from '../engine/scoring';
import type {
  OptimizationGoalPreset,
  PlanBuildMode,
  PriorityMode,
  T2SectorUnlocks,
  TalentSaveSnapshot,
  TalentStatWeights,
} from '../types';

export const TALENT_OPTIMIZER_STORAGE_KEY = 'fapi_tools:talent_optimizer:v1';

interface TalentOptimizerState {
  classId: FapiClassId;
  totalBudget: number;
  permaPoints: number;
  t2Unlocks: T2SectorUnlocks;
  buildMode: PlanBuildMode;
  priorityMode: PriorityMode;
  preset: OptimizationGoalPreset;
  weights: TalentStatWeights;
  pinnedNodeIds: TalentNodeId[];
  excludedNodeIds: TalentNodeId[];
  completedNodeIds: TalentNodeId[];

  /** Transient snapshot from the most recently synced save (not persisted) */
  saveSnapshot: TalentSaveSnapshot | null;

  applySaveSnapshot: (snapshot: TalentSaveSnapshot) => void;
  setClassId: (classId: FapiClassId) => void;
  setTotalBudget: (budget: number) => void;
  setPermaPoints: (perma: number) => void;
  toggleT2Sector: (sector: TalentSector) => void;
  setAllT2Unlocks: (unlocked: boolean) => void;
  setBuildMode: (mode: PlanBuildMode) => void;
  setPriorityMode: (mode: PriorityMode) => void;
  setPreset: (preset: OptimizationGoalPreset) => void;
  setStatWeight: (stat: TalentStatKey, weight: number) => void;
  togglePinNode: (nodeId: TalentNodeId) => void;
  toggleExcludeNode: (nodeId: TalentNodeId) => void;
  clearConstraints: () => void;
  toggleStepCompleted: (nodeId: TalentNodeId) => void;
  resetCompletedSteps: () => void;
  resetBudgetToSave: () => void;
}

const DEFAULT_CLASS_ID: FapiClassId = 1;
const DEFAULT_PRESET: OptimizationGoalPreset = 'reincarnation';

export const useTalentOptimizerStore = create<TalentOptimizerState>()(
  persist(
    (set, get) => ({
      classId: DEFAULT_CLASS_ID,
      totalBudget: 500,
      permaPoints: 100,
      t2Unlocks: createDefaultT2Unlocks(true),
      buildMode: 'fresh',
      priorityMode: 'adaptive',
      preset: DEFAULT_PRESET,
      weights: getPresetWeights(DEFAULT_PRESET, DEFAULT_CLASS_ID),
      pinnedNodeIds: [],
      excludedNodeIds: [],
      completedNodeIds: [],
      saveSnapshot: null,

      applySaveSnapshot: (snapshot) =>
        set((state) => ({
          saveSnapshot: snapshot,
          classId: snapshot.currentClass,
          totalBudget: Math.min(MAX_TALENT_POINTS_PER_CLASS, snapshot.totalTalentPoints),
          permaPoints: snapshot.permaTalentPoints,
          t2Unlocks: { ...snapshot.t2Unlocks },
          weights:
            state.preset === 'custom'
              ? state.weights
              : getPresetWeights(state.preset, snapshot.currentClass),
        })),

      setClassId: (classId) =>
        set((state) => ({
          classId,
          weights:
            state.preset === 'custom' ? state.weights : getPresetWeights(state.preset, classId),
        })),

      setTotalBudget: (budget) =>
        set({
          totalBudget: Math.max(
            0,
            Math.min(MAX_TALENT_POINTS_PER_CLASS, Math.floor(Number.isFinite(budget) ? budget : 0)),
          ),
        }),

      setPermaPoints: (perma) =>
        set({
          permaPoints: Math.max(
            0,
            Math.min(MAX_TALENT_POINTS_PER_CLASS, Math.floor(Number.isFinite(perma) ? perma : 0)),
          ),
        }),

      toggleT2Sector: (sector) =>
        set((state) => ({
          t2Unlocks: { ...state.t2Unlocks, [sector]: !state.t2Unlocks[sector] },
        })),

      setAllT2Unlocks: (unlocked) => set({ t2Unlocks: createDefaultT2Unlocks(unlocked) }),

      setBuildMode: (buildMode) => set({ buildMode }),
      setPriorityMode: (priorityMode) => set({ priorityMode }),

      setPreset: (preset) =>
        set((state) => ({
          preset,
          weights: preset === 'custom' ? state.weights : getPresetWeights(preset, state.classId),
        })),

      setStatWeight: (stat, weight) =>
        set((state) => ({
          preset: 'custom',
          weights: {
            ...state.weights,
            [stat]: Math.max(0, Math.min(20, Math.round(weight))),
          },
        })),

      togglePinNode: (nodeId) =>
        set((state) => {
          const exists = state.pinnedNodeIds.includes(nodeId);
          return {
            pinnedNodeIds: exists
              ? state.pinnedNodeIds.filter((id) => id !== nodeId)
              : [...state.pinnedNodeIds, nodeId],
            excludedNodeIds: state.excludedNodeIds.filter((id) => id !== nodeId),
          };
        }),

      toggleExcludeNode: (nodeId) =>
        set((state) => {
          const exists = state.excludedNodeIds.includes(nodeId);
          return {
            excludedNodeIds: exists
              ? state.excludedNodeIds.filter((id) => id !== nodeId)
              : [...state.excludedNodeIds, nodeId],
            pinnedNodeIds: state.pinnedNodeIds.filter((id) => id !== nodeId),
          };
        }),

      clearConstraints: () => set({ pinnedNodeIds: [], excludedNodeIds: [] }),

      toggleStepCompleted: (nodeId) =>
        set((state) => {
          const exists = state.completedNodeIds.includes(nodeId);
          return {
            completedNodeIds: exists
              ? state.completedNodeIds.filter((id) => id !== nodeId)
              : [...state.completedNodeIds, nodeId],
          };
        }),

      resetCompletedSteps: () => set({ completedNodeIds: [] }),

      resetBudgetToSave: () => {
        const snap = get().saveSnapshot;
        if (!snap) return;
        set({
          classId: snap.currentClass,
          totalBudget: Math.min(MAX_TALENT_POINTS_PER_CLASS, snap.totalTalentPoints),
          permaPoints: snap.permaTalentPoints,
          t2Unlocks: { ...snap.t2Unlocks },
        });
      },
    }),
    {
      name: TALENT_OPTIMIZER_STORAGE_KEY,
      partialize: (state) => ({
        classId: state.classId,
        totalBudget: state.totalBudget,
        permaPoints: state.permaPoints,
        t2Unlocks: state.t2Unlocks,
        buildMode: state.buildMode,
        priorityMode: state.priorityMode,
        preset: state.preset,
        weights: state.weights,
        pinnedNodeIds: state.pinnedNodeIds,
        excludedNodeIds: state.excludedNodeIds,
        completedNodeIds: state.completedNodeIds,
      }),
    },
  ),
);
