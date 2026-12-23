import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RotateCcw, Sliders, Upload } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      {/* Tool Sub-Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            Fry Splitter Optimizer
          </h1>
          <p className="text-[13px] text-ink-muted mt-0.5">
            French Fry Corner vs. Unique French Fry Corner Allocation Optimizer • 250-Card Exact
            Formulas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs" onClick={() => setCalibrationOpen((v) => !v)}>
            <Sliders className="w-3.5 h-3.5" /> Calibrate
          </Button>
          <Button size="xs" onClick={() => setProfileModalMode('export')}>
            <Download className="w-3.5 h-3.5" /> Export JSON
          </Button>
          <Button size="xs" onClick={() => setProfileModalMode('import')}>
            <Upload className="w-3.5 h-3.5" /> Import JSON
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

      {/* Collapsible Formula Calibration Drawer */}
      <CalibrationDrawer open={calibrationOpen} onToggle={() => setCalibrationOpen((v) => !v)} />

      {/* Top Control Panel & Split Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ControlPanel />
        <SplitSummaryCard plan={plan} />
      </section>

      {/* Two-Column Shop Upgrade Editors */}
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

      {/* Full 133-Card Unique Main Game Catalog */}
      <MainGameCatalog plan={plan} />

      {/* Modals */}
      <CostOverrideModal upgradeId={overrideId} onClose={() => setOverrideId(null)} />
      <ProfileModal mode={profileModalMode} onClose={() => setProfileModalMode(null)} />
    </div>
  );
}
