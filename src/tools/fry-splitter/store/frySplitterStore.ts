import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BigNum } from '../../../core/bignum/bigNum';
import type { SaveImportSession } from '../../../core/save/types';
import type { WatchlistPriority } from '../../../data/mainGameCards';
import { DEFAULT_UPGRADES, type StrategyMode } from '../../../data/upgrades';
import { extractFrySplitterFromSave, type SaveApplyResult } from '../engine/saveExtractor';
import type {
  AllocationPlan,
  CustomFormulaOverride,
  CustomWatchlistItem,
  FrySplitterState,
  MainGameFilter,
} from '../types';
import { createDefaultFrySplitterState, loadLegacyStateFromStorage } from './migrateLegacy';

export const FRY_SPLITTER_STORAGE_KEY = 'fapi_tools:fry_splitter:v1';

interface FrySplitterActions {
  setAvailableFriesStr: (val: string) => void;
  setStrategy: (strategy: StrategyMode) => void;
  setUniqueCapPct: (pct: number) => void;
  setSaveForAscension: (val: boolean) => void;
  setPrioritizeAutoPlot: (val: boolean) => void;
  setUpgradeLevel: (id: string, level: number) => void;
  setCostOverride: (id: string, costStr: string | null) => void;
  setCustomFormula: (id: string, patch: Partial<CustomFormulaOverride>) => void;
  resetCustomFormulas: () => void;
  toggleMainGameBought: (index: number) => void;
  setMainGamePriority: (index: number, priority: WatchlistPriority) => void;
  setMainGameFilter: (filter: MainGameFilter) => void;
  setMainGameSearch: (search: string) => void;
  addCustomWatchlistItem: (item: Omit<CustomWatchlistItem, 'id'>) => void;
  removeCustomWatchlistItem: (id: string) => void;
  applyAllocationPlan: (plan: AllocationPlan) => void;
  applyGlobalSave: (session: SaveImportSession) => SaveApplyResult;
  importProfileJson: (partial: Partial<FrySplitterState>) => void;
  resetToDefaults: () => void;
}

export type FrySplitterStore = FrySplitterState & FrySplitterActions;
export type PersistedFrySplitterState = Omit<FrySplitterState, 'mainGameSearch'>;

export function selectPersistedFrySplitterState(
  state: FrySplitterState,
): PersistedFrySplitterState {
  return {
    availableFriesStr: state.availableFriesStr,
    strategy: state.strategy,
    uniqueCapPct: state.uniqueCapPct,
    saveForAscension: state.saveForAscension,
    prioritizeAutoPlot: state.prioritizeAutoPlot,
    levels: state.levels,
    liveBonuses: state.liveBonuses,
    saveMeta: state.saveMeta,
    mainGameBought: state.mainGameBought,
    mainGamePriorities: state.mainGamePriorities,
    mainGameFilter: state.mainGameFilter,
    uniqueWatchlist: state.uniqueWatchlist,
    customFormulas: state.customFormulas,
    costOverrides: state.costOverrides,
    savedFieldMapping: state.savedFieldMapping,
  };
}

function getInitialState(): FrySplitterState {
  if (typeof window !== 'undefined' && !window.localStorage.getItem(FRY_SPLITTER_STORAGE_KEY)) {
    const legacy = loadLegacyStateFromStorage();
    if (legacy) return legacy;
  }
  return createDefaultFrySplitterState();
}

export const useFrySplitterStore = create<FrySplitterStore>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      setAvailableFriesStr: (availableFriesStr) => set({ availableFriesStr }),
      setStrategy: (strategy) => set({ strategy }),
      setUniqueCapPct: (uniqueCapPct) => set({ uniqueCapPct }),
      setSaveForAscension: (saveForAscension) => set({ saveForAscension }),
      setPrioritizeAutoPlot: (prioritizeAutoPlot) => set({ prioritizeAutoPlot }),

      setUpgradeLevel: (id, level) =>
        set((s) => {
          const upg = DEFAULT_UPGRADES.find((u) => u.id === id);
          let clamped = Math.max(0, Math.floor(level));
          if (upg && upg.maxLevel !== null) clamped = Math.min(upg.maxLevel, clamped);
          return { levels: { ...s.levels, [id]: clamped } };
        }),

      setCostOverride: (id, costStr) =>
        set((s) => {
          const next = { ...s.costOverrides };
          if (!costStr || !costStr.trim()) {
            delete next[id];
          } else {
            next[id] = costStr.trim();
          }
          return { costOverrides: next };
        }),

      setCustomFormula: (id, patch) =>
        set((s) => ({
          customFormulas: {
            ...s.customFormulas,
            [id]: { ...(s.customFormulas[id] ?? {}), ...patch },
          },
        })),

      resetCustomFormulas: () => set({ customFormulas: {}, costOverrides: {} }),

      toggleMainGameBought: (index) =>
        set((s) => {
          const next = [...s.mainGameBought];
          next[index] = next[index] ? 0 : 1;
          const boughtCount = next.filter((v) => v === 1).length;
          return {
            mainGameBought: next,
            levels: { ...s.levels, uniq_main_game: boughtCount },
          };
        }),

      setMainGamePriority: (index, priority) =>
        set((s) => ({
          mainGamePriorities: { ...s.mainGamePriorities, [index]: priority },
        })),

      setMainGameFilter: (mainGameFilter) => set({ mainGameFilter }),
      setMainGameSearch: (mainGameSearch) => set({ mainGameSearch }),

      addCustomWatchlistItem: (item) =>
        set((s) => ({
          uniqueWatchlist: [
            ...s.uniqueWatchlist,
            { ...item, id: `watch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
          ],
        })),

      removeCustomWatchlistItem: (id) =>
        set((s) => ({
          uniqueWatchlist: s.uniqueWatchlist.filter((w) => w.id !== id),
        })),

      applyAllocationPlan: (plan) =>
        set((s) => {
          const levels = { ...s.levels };
          const mainGameBought = [...s.mainGameBought];
          let uniqueWatchlist = [...s.uniqueWatchlist];

          for (const step of plan.steps) {
            if (step.isMainGame && step.mgIndex !== undefined) {
              mainGameBought[step.mgIndex] = 1;
            } else if (step.isWatchlist && step.watchId) {
              uniqueWatchlist = uniqueWatchlist.filter((w) => w.id !== step.watchId);
            } else {
              levels[step.id] = step.toLevel;
            }
          }
          levels.uniq_main_game = mainGameBought.filter((v) => v === 1).length;

          return {
            availableFriesStr: BigNum.format(plan.remaining),
            levels,
            mainGameBought,
            uniqueWatchlist,
          };
        }),

      applyGlobalSave: (session) => {
        const res = extractFrySplitterFromSave(session, get());
        set(res.patch);
        return res;
      },

      importProfileJson: (partial) => set((s) => ({ ...s, ...partial })),

      resetToDefaults: () => set(createDefaultFrySplitterState()),
    }),
    {
      name: FRY_SPLITTER_STORAGE_KEY,
      partialize: (state) => selectPersistedFrySplitterState(state),
    },
  ),
);
