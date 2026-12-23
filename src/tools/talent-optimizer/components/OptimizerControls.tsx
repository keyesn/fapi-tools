import { ChevronDown, ChevronUp, RotateCcw, Sliders } from 'lucide-react';
import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import {
  FAPI_CLASSES,
  MAX_TALENT_POINTS_PER_CLASS,
  TALENT_STAT_LABELS,
} from '../../../data/talentTree';
import { ALL_TALENT_STAT_KEYS } from '../engine/scoring';
import { useTalentOptimizerStore } from '../store/talentOptimizerStore';
import type { OptimizationGoalPreset } from '../types';

const PRESET_OPTIONS: readonly {
  readonly id: OptimizationGoalPreset;
  readonly label: string;
  readonly hint: string;
}[] = [
  {
    id: 'reincarnation',
    label: 'Reincarnation Push',
    hint: 'Prioritize Reincarnation & Class EXP',
  },
  { id: 'class_exp', label: 'Class Leveling', hint: 'Maximize Class EXP & milestone nodes' },
  { id: 'farming', label: 'Resource Farming', hint: 'Worms, Milk, Residue, Pets & Drops' },
  { id: 'challenge', label: 'Challenge Stats', hint: 'Skip Reincarnation; stack combat stats' },
];

export function OptimizerControls() {
  const [weightsOpen, setWeightsOpen] = useState(false);
  const [t2Open, setT2Open] = useState(false);

  const {
    classId,
    totalBudget,
    permaPoints,
    t2Unlocks,
    buildMode,
    priorityMode,
    preset,
    weights,
    pinnedCount,
    excludedCount,
    saveSnapshot,
    setClassId,
    setTotalBudget,
    setPermaPoints,
    toggleT2Sector,
    setAllT2Unlocks,
    setBuildMode,
    setPriorityMode,
    setPreset,
    setStatWeight,
    clearConstraints,
    resetBudgetToSave,
  } = useTalentOptimizerStore(
    useShallow((s) => ({
      classId: s.classId,
      totalBudget: s.totalBudget,
      permaPoints: s.permaPoints,
      t2Unlocks: s.t2Unlocks,
      buildMode: s.buildMode,
      priorityMode: s.priorityMode,
      preset: s.preset,
      weights: s.weights,
      pinnedCount: s.pinnedNodeIds.length,
      excludedCount: s.excludedNodeIds.length,
      saveSnapshot: s.saveSnapshot,
      setClassId: s.setClassId,
      setTotalBudget: s.setTotalBudget,
      setPermaPoints: s.setPermaPoints,
      toggleT2Sector: s.toggleT2Sector,
      setAllT2Unlocks: s.setAllT2Unlocks,
      setBuildMode: s.setBuildMode,
      setPriorityMode: s.setPriorityMode,
      setPreset: s.setPreset,
      setStatWeight: s.setStatWeight,
      clearConstraints: s.clearConstraints,
      resetBudgetToSave: s.resetBudgetToSave,
    })),
  );

  const unlockedT2Count = Object.values(t2Unlocks).filter(Boolean).length;

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Optimizer Settings</h2>
        {saveSnapshot && (
          <Button size="xs" variant="ghost" onClick={resetBudgetToSave}>
            <RotateCcw className="w-3.5 h-3.5" />
            Sync from Save
          </Button>
        )}
      </div>

      {/* Class Selector */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Active Class
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {FAPI_CLASSES.map((cls) => {
            const active = cls.id === classId;
            const isSaveClass = saveSnapshot?.currentClass === cls.id;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => setClassId(cls.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer flex items-center justify-between gap-1 ${
                  active
                    ? 'bg-accent-soft text-accent-text border-accent-border'
                    : 'bg-surface-subtle text-ink-secondary border-border hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <span className="truncate">{cls.name}</span>
                {isSaveClass && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-positive-text shrink-0"
                    title="Active in imported save"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Budget & Perma Points */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="talent-budget-input"
            className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Total Points Budget
          </label>
          <input
            id="talent-budget-input"
            type="number"
            min={0}
            max={MAX_TALENT_POINTS_PER_CLASS}
            step={5}
            value={totalBudget}
            onChange={(e) => setTotalBudget(Number(e.target.value))}
            className="w-full rounded-lg border border-border-strong bg-surface-subtle px-2.5 py-1.5 text-sm font-mono text-ink focus:outline-none focus:border-accent-border"
          />
          <p className="text-[11px] text-ink-muted">Max per class: {MAX_TALENT_POINTS_PER_CLASS}</p>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="talent-perma-input"
            className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Perma Points Marker
          </label>
          <input
            id="talent-perma-input"
            type="number"
            min={0}
            max={MAX_TALENT_POINTS_PER_CLASS}
            step={5}
            value={permaPoints}
            onChange={(e) => setPermaPoints(Number(e.target.value))}
            className="w-full rounded-lg border border-border-strong bg-surface-subtle px-2.5 py-1.5 text-sm font-mono text-ink focus:outline-none focus:border-accent-border"
          />
          <p className="text-[11px] text-ink-muted">Auto-bought on reincarnation</p>
        </div>
      </div>

      {/* Build Mode & Priority Mode */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Planning Mode
          </span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-subtle p-1 border border-border">
            <button
              type="button"
              onClick={() => setBuildMode('fresh')}
              className={`rounded-lg py-1 text-xs font-medium transition cursor-pointer ${
                buildMode === 'fresh'
                  ? 'bg-accent text-accent-fg'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Fresh Respec
            </button>
            <button
              type="button"
              onClick={() => setBuildMode('continue')}
              disabled={!saveSnapshot}
              title={
                saveSnapshot
                  ? 'Keep your currently owned save nodes and optimize remaining points'
                  : 'Import a save file to use Continue mode'
              }
              className={`rounded-lg py-1 text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                buildMode === 'continue'
                  ? 'bg-accent text-accent-fg'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Continue Save
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Priority Mode
          </span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-subtle p-1 border border-border">
            <button
              type="button"
              onClick={() => setPriorityMode('adaptive')}
              className={`rounded-lg py-1 text-xs font-medium transition cursor-pointer ${
                priorityMode === 'adaptive'
                  ? 'bg-accent text-accent-fg'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Adaptive ROI
            </button>
            <button
              type="button"
              onClick={() => setPriorityMode('strict')}
              className={`rounded-lg py-1 text-xs font-medium transition cursor-pointer ${
                priorityMode === 'strict'
                  ? 'bg-accent text-accent-fg'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Strict Tiers
            </button>
          </div>
        </div>
      </div>

      {/* Goal Presets */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Goal Preset
          </span>
          {preset === 'custom' && <Badge color="purple">Custom Weights</Badge>}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {PRESET_OPTIONS.map((opt) => {
            const active = preset === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreset(opt.id)}
                className={`text-left px-2.5 py-2 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-accent-soft border-accent-border text-accent-text'
                    : 'bg-surface-subtle border-border text-ink-secondary hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <div className="text-xs font-semibold">{opt.label}</div>
                <div className="text-[10px] opacity-80 mt-0.5 leading-tight">{opt.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* T2 Sector Unlocks */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setT2Open((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
        >
          <span>Tier 2 Sector Unlocks ({unlockedT2Count}/6)</span>
          {t2Open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {t2Open && (
          <div className="mt-2.5 space-y-2">
            <div className="flex gap-1.5">
              <Button size="xs" variant="secondary" onClick={() => setAllT2Unlocks(true)}>
                Unlock All
              </Button>
              <Button size="xs" variant="ghost" onClick={() => setAllT2Unlocks(false)}>
                Lock All (T1 Only)
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {FAPI_CLASSES.map((cls) => {
                const enabled = t2Unlocks[cls.sector];
                return (
                  <button
                    key={cls.sector}
                    type="button"
                    onClick={() => toggleT2Sector(cls.sector)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      enabled
                        ? 'bg-positive-soft text-positive-text border-positive-border'
                        : 'bg-surface-subtle text-ink-muted border-border'
                    }`}
                  >
                    {cls.name} T2
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Custom Stat Weights */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setWeightsOpen((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            Custom Stat Weights
          </span>
          {weightsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {weightsOpen && (
          <div className="mt-2.5 max-h-64 overflow-y-auto pr-1 space-y-2">
            {ALL_TALENT_STAT_KEYS.map((stat) => {
              const val = weights[stat] ?? 0;
              return (
                <div key={stat} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-36 truncate text-ink-secondary"
                    title={TALENT_STAT_LABELS[stat]}
                  >
                    {TALENT_STAT_LABELS[stat]}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={val}
                    aria-label={`${TALENT_STAT_LABELS[stat]} weight`}
                    onChange={(e) => setStatWeight(stat, Number(e.target.value))}
                    className="flex-1 accent-amber-500 cursor-pointer"
                  />
                  <span className="w-6 text-right font-mono text-ink">{val}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Pin / Exclude Constraints */}
      {(pinnedCount > 0 || excludedCount > 0) && (
        <div className="border-t border-border pt-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {pinnedCount > 0 && <Badge color="emerald">{pinnedCount} Pinned</Badge>}
            {excludedCount > 0 && <Badge color="rose">{excludedCount} Excluded</Badge>}
          </div>
          <Button size="xs" variant="ghost" onClick={clearConstraints}>
            Clear All
          </Button>
        </div>
      )}
    </section>
  );
}
