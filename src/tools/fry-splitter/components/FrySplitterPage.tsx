import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, LayoutList, RotateCcw, Sliders, Sparkles, Store, Upload } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '../../../components/ui/Button';
import { useSaveStore } from '../../../stores/saveStore';
import { useToastStore } from '../../../stores/toastStore';
import { computeAllocationPlan } from '../engine/optimizer';
import { useFrySplitterStore } from '../store/frySplitterStore';
import { CalibrationDrawer } from './CalibrationDrawer';
import { ControlPanel } from './ControlPanel';
import { CostOverrideModal } from './CostOverrideModal';
import { MainGameCatalog } from './MainGameCatalog';
import { ProfileModal } from './ProfileModal';
import { ShopUpgradeList } from './ShopUpgradeList';
import { SplitSummaryCard } from './SplitSummaryCard';

type FrySplitterTab = 'recommendations' | 'shops' | 'catalog';

export function FrySplitterPage() {
  const planInput = useFrySplitterStore(
    useShallow((s) => ({
      availableFriesStr: s.availableFriesStr,
      strategy: s.strategy,
      uniqueCapPct: s.uniqueCapPct,
      saveForAscension: s.saveForAscension,
      prioritizeAutoPlot: s.prioritizeAutoPlot,
      levels: s.levels,
      mainGameBought: s.mainGameBought,
      mainGamePriorities: s.mainGamePriorities,
      uniqueWatchlist: s.uniqueWatchlist,
      customFormulas: s.customFormulas,
      costOverrides: s.costOverrides,
    })),
  );
  const applyGlobalSave = useFrySplitterStore((s) => s.applyGlobalSave);
  const resetToDefaults = useFrySplitterStore((s) => s.resetToDefaults);
  const activeSave = useSaveStore((s) => s.activeSave);
  const showToast = useToastStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState<FrySplitterTab>('recommendations');
  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [overrideId, setOverrideId] = useState<string | null>(null);
  const [profileModalMode, setProfileModalMode] = useState<'export' | 'import' | null>(null);

  const lastAppliedSaveAt = useRef<number>(0);

  // Subscribe to global save broadcasts from the AppShell
  useEffect(() => {
    if (!activeSave || activeSave.importedAt === lastAppliedSaveAt.current) return;
    lastAppliedSaveAt.current = activeSave.importedAt;
    const res = applyGlobalSave(activeSave);
    const note =
      res.preservedOverrides + res.scaledOverrides > 0
        ? ` (${res.preservedOverrides} overrides kept, ${res.scaledOverrides} scaled)`
        : '';
    showToast(
      `Synced Fry Splitter: ${res.updatedCount} upgrades & ${res.availableFriesStr} Fries${note}`,
      '🍟',
    );
  }, [activeSave, applyGlobalSave, showToast]);

  const plan = useMemo(() => computeAllocationPlan(planInput), [planInput]);
  const boughtMainGameCount = useMemo(
    () => planInput.mainGameBought.filter((v) => v === 1).length,
    [planInput.mainGameBought],
  );

  return (
    <div className="space-y-5">
      {/* Tool Header & Utility Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Fry Splitter Optimizer
          </h1>
          <p className="text-[13px] text-ink-muted mt-0.5">
            French Fry Corner vs. Unique Corner allocation • 250-card exact formulas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={() => setCalibrationOpen((v) => !v)}>
            <Sliders className="w-3.5 h-3.5" /> Calibrate
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setProfileModalMode('export')}>
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setProfileModalMode('import')}>
            <Upload className="w-3.5 h-3.5" /> Import
          </Button>
          <Button
            size="xs"
            variant="danger"
            onClick={() => {
              resetToDefaults();
              showToast('Reset Fry Splitter to default save values', '🔄');
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </Button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Fry Splitter views"
        className="flex flex-wrap items-center gap-1 border-b border-border pb-px"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'recommendations'}
          onClick={() => setActiveTab('recommendations')}
          className={`px-3.5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 border-b-2 -mb-px transition cursor-pointer ${
            activeTab === 'recommendations'
              ? 'border-accent text-ink'
              : 'border-transparent text-ink-muted hover:text-ink-secondary hover:border-border-strong'
          }`}
        >
          <Sparkles className="w-4 h-4 text-accent-text" />
          <span>Recommendations</span>
          {plan.steps.length > 0 && (
            <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-full bg-accent-soft text-accent-text border border-accent-border">
              {plan.steps.length}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'shops'}
          onClick={() => setActiveTab('shops')}
          className={`px-3.5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 border-b-2 -mb-px transition cursor-pointer ${
            activeTab === 'shops'
              ? 'border-accent text-ink'
              : 'border-transparent text-ink-muted hover:text-ink-secondary hover:border-border-strong'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Shop Levels</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'catalog'}
          onClick={() => setActiveTab('catalog')}
          className={`px-3.5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 border-b-2 -mb-px transition cursor-pointer ${
            activeTab === 'catalog'
              ? 'border-accent text-ink'
              : 'border-transparent text-ink-muted hover:text-ink-secondary hover:border-border-strong'
          }`}
        >
          <LayoutList className="w-4 h-4" />
          <span>Main Game Catalog</span>
          <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-full bg-surface-subtle text-ink-muted border border-border">
            {boughtMainGameCount}/133
          </span>
        </button>
      </div>

      {/* Collapsible Formula Calibration Drawer */}
      <CalibrationDrawer open={calibrationOpen} onToggle={() => setCalibrationOpen((v) => !v)} />

      {/* Active Tab Content */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">
          <ControlPanel />
          <SplitSummaryCard plan={plan} />
        </div>
      )}

      {activeTab === 'shops' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShopUpgradeList
            shop="regular"
            title="French Fry Corner"
            subtitle="Core repeatable upgrades using exact FAPI super-exponential formulas"
            plan={plan}
            onOpenCostOverride={setOverrideId}
          />
          <ShopUpgradeList
            shop="unique"
            title="Unique French Fry Corner"
            subtitle="Exact discrete tier tables (×2–×20 / POW) & Main Game catalog summary"
            plan={plan}
            onOpenCostOverride={setOverrideId}
          />
        </section>
      )}

      {activeTab === 'catalog' && <MainGameCatalog plan={plan} />}

      {/* Modals */}
      <CostOverrideModal upgradeId={overrideId} onClose={() => setOverrideId(null)} />
      <ProfileModal mode={profileModalMode} onClose={() => setProfileModalMode(null)} />
    </div>
  );
}
